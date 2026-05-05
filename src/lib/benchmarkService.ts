import { db, auth } from './firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  limit, 
  doc, 
  setDoc, 
  getDoc,
  Timestamp 
} from 'firebase/firestore';
import { KVISBenchmark, GradeProgress, ExamSession, SubtopicProgress, UserStats } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const benchmarkService = {
  async calculateReadiness(): Promise<KVISBenchmark | null> {
    const user = auth.currentUser;
    if (!user) return null;

    try {
      // 1. Fetch Grade Progress (Mastery Score - M: 35%)
      const gradeQuery = query(collection(db, 'gradeProgress'), where('userId', '==', user.uid));
      const gradeSnap = await getDocs(gradeQuery);
      const progressData = gradeSnap.docs.map(d => d.data() as GradeProgress);
      
      let masteryScore = 0;
      if (progressData.length > 0) {
        // Simple subject mapping from topicId prefixes or similar
        // For now, we calculate a weighted average assuming ids might contain subject keys
        let totalWeightedScore = 0;
        let totalWeight = 0;

        progressData.forEach(p => {
          let weight = 1.0;
          const tid = p.topicId.toLowerCase();
          if (tid.includes('math')) weight = 1.3;
          else if (tid.includes('phys')) weight = 1.3;
          else if (tid.includes('chem')) weight = 1.0;
          else if (tid.includes('bio')) weight = 0.9;

          totalWeightedScore += p.lastQuizScore * weight;
          totalWeight += weight;
        });

        masteryScore = totalWeightedScore / Math.max(1, totalWeight);
      }

      // 2. Fetch Exam Performance (E: 35%) - Last 5 exam mode attempts
      const examQuery = query(
        collection(db, 'examSessions'), 
        where('userId', '==', user.uid),
        orderBy('startTime', 'desc'),
        limit(5)
      );
      const examSnap = await getDocs(examQuery);
      const exams = examSnap.docs.map(d => d.data() as ExamSession);
      
      let examScore = 0;
      if (exams.length > 0) {
        let weightedExams = 0;
        exams.forEach(e => {
          let eScore = e.totalScore;
          // Apply penalty if fail (<70%)
          if (eScore < 70) eScore -= 5;
          weightedExams += Math.max(0, eScore);
        });
        examScore = weightedExams / exams.length;
      }

      // 3. Difficulty Handling (D: 15%) - Count correct hard (diff >= 4)
      const subtopicSnap = await getDocs(query(collection(db, 'subtopicProgress'), where('userId', '==', user.uid)));
      const subData = subtopicSnap.docs.map(d => d.data() as SubtopicProgress);
      
      let difficultyScore = 0;
      if (subData.length > 0) {
        // We assume high scores on subtopics reflect difficulty handling
        // KRI v2 logic: (correct_hard / total_hard) * 100
        const highPerformance = subData.filter(s => s.lastScore >= 80).length;
        difficultyScore = Math.min(100, (highPerformance / Math.max(1, subData.length/2)) * 100);
      }

      // 4. Consistency Score (C: 10%)
      const statsSnap = await getDoc(doc(db, 'userStats', user.uid));
      const stats = statsSnap.data() as UserStats;
      let consistencyScore = 0;
      let stabilityPenalty = 0;

      if (stats) {
        consistencyScore = Math.min(100, stats.streak * 2);
        
        const lastStudy = stats.lastStudyDate?.toDate();
        const daysSinceLastStudy = lastStudy ? (new Date().getTime() - lastStudy.getTime()) / (24 * 60 * 60 * 1000) : 7;
        
        // Bonus +10 if active in last 24h
        if (daysSinceLastStudy < 1) {
          consistencyScore = Math.min(100, consistencyScore + 10);
        }
        
        // Drop Detection / Stagnation Penalty
        if (daysSinceLastStudy > 3) {
          const decay = Math.floor(daysSinceLastStudy * 2);
          consistencyScore = Math.max(0, consistencyScore - decay);
          stabilityPenalty = 15; // Stability takes a hit if not regular
        }
      }

      // 5. Stability Score (S: 5%) - Std Dev of last 10 scores
      const allScores = [...progressData.map(p => p.lastQuizScore), ...exams.map(e => e.totalScore)].slice(-10);
      let stabilityScore = 60; // baseline
      if (allScores.length > 1) {
        const mean = allScores.reduce((a, b) => a + b, 0) / allScores.length;
        const variance = allScores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / allScores.length;
        const stdDev = Math.sqrt(variance);
        stabilityScore = Math.max(40, 100 - (stdDev * 2) - stabilityPenalty);
      }

      // Calculate KRI v2
      const readinessIndex = Math.round(
        (masteryScore * 0.35) + 
        (examScore * 0.35) + 
        (difficultyScore * 0.15) + 
        (consistencyScore * 0.10) + 
        (stabilityScore * 0.05)
      );

      // Improved Percentile Model (Logistic approximation)
      const k = readinessIndex;
      const percentile = Math.round(100 / (1 + Math.exp(-0.08 * (k - 70))));

      // Fetch history for trends (KRI v2 Smart Feature)
      const historySnap = await getDocs(query(
        collection(db, `benchmarks/${user.uid}/history`),
        orderBy('timestamp', 'desc'),
        limit(7)
      ));
      const historyItems = historySnap.docs.map(d => d.data().readinessIndex as number);
      const movingAverage = historyItems.length > 0 
        ? Math.round(historyItems.reduce((a, b) => a + b, 0) / historyItems.length)
        : readinessIndex;

      // Tier Mapping v2 (Expanded thresholds for precision)
      let tier: KVISBenchmark['tier'] = 'below-standard';
      if (readinessIndex >= 93) tier = 'kvis-ready';
      else if (readinessIndex >= 85) tier = 'near-kvis';
      else if (readinessIndex >= 75) tier = 'strong';
      else if (readinessIndex >= 65) tier = 'competitive';
      else if (readinessIndex >= 50) tier = 'developing';

      const benchmark: KVISBenchmark = {
        userId: user.uid,
        readinessIndex: Math.min(100, Math.max(0, readinessIndex)),
        tier,
        percentile,
        masteryScore: Math.round(masteryScore),
        examScore: Math.round(examScore),
        consistencyScore: Math.round(consistencyScore),
        difficultyScore: Math.round(difficultyScore),
        stabilityScore: Math.round(stabilityScore),
        lastUpdatedAt: Timestamp.now(),
        strengths: progressData.filter(p => p.lastQuizScore >= 85).map(p => p.topicId),
        weaknesses: progressData.filter(p => p.lastQuizScore < 70).map(p => p.topicId),
        trendData: {
          dailyKri: [readinessIndex, ...historyItems],
          movingAverage
        },
        gapAnalysis: [
          { 
            subject: 'Academic Mastery', 
            component: 'Mastery', 
            gap: Math.round(100 - masteryScore), 
            action: masteryScore < 80 ? 'Weight on Math/Phys is high. Prioritize core topics.' : 'Excellent foundations.' 
          },
          { 
            subject: 'Mental Resilience', 
            component: 'Stability', 
            gap: Math.round(100 - stabilityScore), 
            action: stabilityScore < 70 ? 'Your scores are erratic. Focus on consistent, distraction-free testing.' : 'Stable performance under pressure.' 
          },
          { 
            subject: 'Exam Preparedness', 
            component: 'Exam', 
            gap: Math.round(100 - examScore), 
            action: examScore < 75 ? 'Take more timed full-length exams to build stamina.' : 'Exam performance is strong.' 
          }
        ]
      };

      // Save to Firestore
      await setDoc(doc(db, 'benchmarks', user.uid), benchmark);

      // Save historical snapshot
      const historyRef = doc(collection(db, 'benchmarks', user.uid, 'history'));
      await setDoc(historyRef, {
        readinessIndex,
        timestamp: Timestamp.now()
      });

      return benchmark;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `benchmarks/${user.uid}`);
      return null;
    }
  },

  async getBenchmark(): Promise<KVISBenchmark | null> {
    const user = auth.currentUser;
    if (!user) return null;
    try {
      const snap = await getDoc(doc(db, 'benchmarks', user.uid));
      return snap.exists() ? (snap.data() as KVISBenchmark) : this.calculateReadiness();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `benchmarks/${user.uid}`);
      return null;
    }
  }
};

