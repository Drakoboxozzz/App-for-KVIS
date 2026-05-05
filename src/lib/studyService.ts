import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  Timestamp,
  increment
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { 
  UserStats, 
  TopicMastery, 
  StudySession, 
  OperationType, 
  FirestoreErrorInfo 
} from '../types';
import { differenceInDays } from 'date-fns';
import { KVIS_TOPICS, DEFAULT_DECAY_RATE } from '../constants';

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const StudyService = {
  async getUserStats(userId: string): Promise<UserStats | null> {
    const path = `userStats/${userId}`;
    try {
      const snap = await getDoc(doc(db, path));
      if (snap.exists()) return snap.data() as UserStats;
      
      // Initialize if not exists
      const initial: UserStats = {
        userId,
        streak: 0,
        lastStudyDate: null,
        streakFreezes: 3,
        examReadiness: 0,
        totalMastery: 0,
        lastStreakIncrementAt: null,
        cooldownEndAt: null,
        gracePeriodEndAt: null,
      };
      try {
        await setDoc(doc(db, path), initial);
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, path);
      }
      return initial;
    } catch (e) {
      if (e instanceof Error && e.message.includes('{')) throw e; // Already handled
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async getAllMastery(userId: string): Promise<TopicMastery[]> {
    const path = 'mastery';
    let snaps;
    try {
      const q = query(collection(db, path), where('userId', '==', userId));
      snaps = await getDocs(q);
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
      return [];
    }

    const masteryMap = new Map<string, TopicMastery>();
    snaps.forEach(s => masteryMap.set(s.data().topicId, s.data() as TopicMastery));

    // Ensure all preloaded topics exist
    const all: TopicMastery[] = [];
    
    for (const topic of KVIS_TOPICS) {
      if (masteryMap.has(topic.id)) {
        all.push(masteryMap.get(topic.id)!);
      } else {
        const initial: TopicMastery = {
          userId,
          topicId: topic.id,
          subject: topic.subject,
          mastery: 0,
          lastReviewedAt: null,
          decayRate: DEFAULT_DECAY_RATE,
          mistakeCount: 0,
        };
        const docPath = `mastery/${userId}_${topic.id}`;
        try {
          await setDoc(doc(db, 'mastery', `${userId}_${topic.id}`), initial);
        } catch (e) {
          handleFirestoreError(e, OperationType.CREATE, docPath);
        }
        all.push(initial);
      }
    }
    return all;
  },

  async updateMastery(userId: string, topicId: string, rating: 'none' | 'partial' | 'mastered') {
    const path = `mastery/${userId}_${topicId}`;
    try {
      const docRef = doc(db, path);
      const snap = await getDoc(docRef);
      if (!snap.exists()) return;

      const current = snap.data() as TopicMastery;
      let change = 0;
      let mistakeIncrement = 0;

      if (rating === 'none') {
        change = -15;
        mistakeIncrement = 1;
      } else if (rating === 'partial') {
        change = 5;
      } else if (rating === 'mastered') {
        change = 12;
      }

      const newMastery = Math.min(100, Math.max(0, current.mastery + change));
      
      // Reinforcement learning: if they mastered it, decay slows down. 
      // If they failed, decay speeds up.
      let newDecayRate = current.decayRate;
      if (rating === 'mastered') newDecayRate = Math.max(0.1, current.decayRate * 0.9);
      if (rating === 'none') newDecayRate = Math.min(2.0, current.decayRate * 1.2);

      await updateDoc(docRef, {
        mastery: newMastery,
        lastReviewedAt: Timestamp.now(),
        mistakeCount: increment(mistakeIncrement),
        decayRate: newDecayRate
      });

      await this.updateExamReadiness(userId);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  },

  async updateExamReadiness(userId: string) {
    // Basic algorithm: average mastery
    const mastery = await this.getAllMastery(userId);
    const avg = mastery.reduce((acc, m) => acc + m.mastery, 0) / (mastery.length || 1);
    
    const docPath = `userStats/${userId}`;
    try {
      await setDoc(doc(db, docPath), {
        examReadiness: Math.round(avg),
        totalMastery: mastery.reduce((acc, m) => acc + m.mastery, 0)
      }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, docPath);
    }
  },

  async applyDecay(userId: string) {
    const mastery = await this.getAllMastery(userId);
    const now = new Date();
    
    for (const m of mastery) {
      if (!m.lastReviewedAt) continue;
      
      const lastReview = m.lastReviewedAt.toDate();
      const days = differenceInDays(now, lastReview);
      
      if (days > 0) {
        const decayAmount = m.decayRate * days;
        const newMastery = Math.max(0, m.mastery - decayAmount);
        
        if (newMastery !== m.mastery) {
          await updateDoc(doc(db, `mastery/${userId}_${m.topicId}`), {
            mastery: newMastery
          });
        }
      }
    }
    await this.updateExamReadiness(userId);
  },

  async handleStreak(userId: string) {
    const stats = await this.getUserStats(userId);
    if (!stats) return;

    const docPath = `userStats/${userId}`;
    const now = new Date();
    const nowTs = Timestamp.fromDate(now);

    // Initialization for existing users without advanced streak fields
    let lastStreak = stats.lastStreakIncrementAt?.toDate() || stats.lastStudyDate?.toDate() || null;
    let cooldownEnd = stats.cooldownEndAt?.toDate() || null;
    let graceEnd = stats.gracePeriodEndAt?.toDate() || null;

    if (!lastStreak) {
      // First time ever
      const firstCooldown = new Date(now.getTime() + 18 * 60 * 60 * 1000);
      const firstGrace = new Date(firstCooldown.getTime() + 36 * 60 * 60 * 1000);
      
      await setDoc(doc(db, docPath), {
        streak: 1,
        lastStudyDate: nowTs,
        lastStreakIncrementAt: nowTs,
        cooldownEndAt: Timestamp.fromDate(firstCooldown),
        gracePeriodEndAt: Timestamp.fromDate(firstGrace)
      }, { merge: true });
      return;
    }

    // Check for Grace Period Missed (before anything else)
    if (graceEnd && now > graceEnd) {
      // Check if we can use a freeze
      if (stats.streakFreezes > 0) {
        // Use a freeze: push the grace period forward from the point of failure
        // Effectively, we "consumed" the freeze to prevent the break.
        // We set the new grace period as if they had just completed an activity, 
        // but without incrementing the streak.
        const nextCooldown = new Date(now.getTime() + 18 * 60 * 60 * 1000);
        const nextGrace = new Date(nextCooldown.getTime() + 36 * 60 * 60 * 1000);
        
        await setDoc(doc(db, docPath), {
          streakFreezes: increment(-1),
          // lastStreakIncrementAt stays the same
          cooldownEndAt: Timestamp.fromDate(nextCooldown),
          gracePeriodEndAt: Timestamp.fromDate(nextGrace)
        }, { merge: true });
        
        // After consuming freeze, we are now in cooldown or new grace. 
        // Let's re-sync local variables for the next check if needed, 
        // but typically one activity = one event.
        return;
      } else {
        // Streak broken
        const nextCooldown = new Date(now.getTime() + 18 * 60 * 60 * 1000);
        const nextGrace = new Date(nextCooldown.getTime() + 36 * 60 * 60 * 1000);
        
        await setDoc(doc(db, docPath), {
          streak: 1,
          lastStudyDate: nowTs,
          lastStreakIncrementAt: nowTs,
          cooldownEndAt: Timestamp.fromDate(nextCooldown),
          gracePeriodEndAt: Timestamp.fromDate(nextGrace),
          // We don't reset freezes to 3 here, they lost their streak.
        }, { merge: true });
        return;
      }
    }

    // Check if in Cooldown
    if (cooldownEnd && now < cooldownEnd) {
      // Just update last study date, but no streak increment
      await setDoc(doc(db, docPath), {
        lastStudyDate: nowTs
      }, { merge: true });
      return;
    }

    // If we are here, we are in the Grace Period (now >= cooldownEnd && now <= graceEnd)
    const newStreak = stats.streak + 1;
    let freezeBonus = 0;
    if (newStreak === 7) freezeBonus = 1;
    if (newStreak === 14) freezeBonus = 1;
    if (newStreak === 30) freezeBonus = 2;

    const nextCooldown = new Date(now.getTime() + 18 * 60 * 60 * 1000);
    const nextGrace = new Date(nextCooldown.getTime() + 36 * 60 * 60 * 1000);

    await setDoc(doc(db, docPath), {
      streak: newStreak,
      streakFreezes: increment(freezeBonus),
      lastStudyDate: nowTs,
      lastStreakIncrementAt: nowTs,
      cooldownEndAt: Timestamp.fromDate(nextCooldown),
      gracePeriodEndAt: Timestamp.fromDate(nextGrace)
    }, { merge: true });
  },

  async generateDailyMission(userId: string): Promise<string[]> {
    const stats = await this.getUserStats(userId);
    const mastery = await this.getAllMastery(userId);
    
    // Calculate workload factor: more topics if skipped days
    let topicsToPick = 5;
    if (stats?.lastStudyDate) {
      const daysSince = differenceInDays(new Date(), stats.lastStudyDate.toDate());
      if (daysSince > 1) {
        topicsToPick = Math.min(10, 5 + (daysSince - 1));
      }
    }
    
    // Pick topics
    // 50% weak (mastery < 40)
    // 30% medium (40 <= mastery < 80)
    // 20% high/new (mastery >= 80 or 0)
    
    const weak = mastery.filter(m => m.mastery > 0 && m.mastery < 40).sort(() => Math.random() - 0.5);
    const medium = mastery.filter(m => m.mastery >= 40 && m.mastery < 80).sort(() => Math.random() - 0.5);
    const strongOrNew = mastery.filter(m => m.mastery >= 80 || m.mastery === 0).sort(() => Math.random() - 0.5);

    const missionTopics: string[] = [];
    
    // simplified picking with scaled buckets
    const weakCount = Math.ceil(topicsToPick * 0.5);
    const mediumCount = Math.ceil(topicsToPick * 0.3);
    const strongCount = topicsToPick - weakCount - mediumCount;

    missionTopics.push(...weak.slice(0, weakCount).map(m => m.topicId));
    missionTopics.push(...medium.slice(0, mediumCount).map(m => m.topicId));
    missionTopics.push(...strongOrNew.slice(0, strongCount).map(m => m.topicId));

    // Fill up to topicsToPick if needed
    if (missionTopics.length < topicsToPick) {
      const remaining = mastery.filter(m => !missionTopics.includes(m.topicId)).sort(() => Math.random() - 0.5);
      missionTopics.push(...remaining.slice(0, topicsToPick - missionTopics.length).map(m => m.topicId));
    }

    return missionTopics.slice(0, topicsToPick);
  }
};
