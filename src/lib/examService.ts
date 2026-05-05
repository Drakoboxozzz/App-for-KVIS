import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  query, 
  where, 
  Timestamp,
  getDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { 
  ExamQuestion, 
  ExamSession, 
  ExamType, 
  ExamQuestionResult, 
  OperationType,
  FirestoreErrorInfo
} from '../types';
import { KVIS_INITIAL_QUESTIONS } from '../data/questions';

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

export const examService = {
  async getQuestions(limit: number = 5): Promise<ExamQuestion[]> {
    const qCol = collection(db, 'questions');
    try {
      const snapshot = await getDocs(qCol);
      
      let questions: ExamQuestion[] = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ExamQuestion));
      
      // If no questions in DB, use seed data and potentially upload it
      if (questions.length === 0) {
        console.log("No questions found in Firestore, using seed data.");
        // In a real app we might want to seed once. For this demo we'll return seed data.
        return KVIS_INITIAL_QUESTIONS.map((q, i) => ({ id: `seed-${i}`, ...q } as ExamQuestion)).slice(0, limit);
      }
      
      // Randomize and limit
      return questions.sort(() => 0.5 - Math.random()).slice(0, limit);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'questions');
      return [];
    }
  },

  async seedQuestions() {
    const qCol = collection(db, 'questions');
    try {
      const snapshot = await getDocs(qCol);
      if (snapshot.empty) {
        for (const q of KVIS_INITIAL_QUESTIONS) {
          await addDoc(qCol, q);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'questions');
    }
  },

  async createSession(type: ExamType, isBrutal: boolean): Promise<string> {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error("Not authenticated");

    const questions = await this.getQuestions(type === ExamType.FULL ? 10 : 3);
    const session: Omit<ExamSession, 'id'> = {
      userId,
      type,
      isBrutal,
      startTime: Timestamp.now(),
      endTime: null,
      questions: questions.map(q => q.id),
      results: {},
      totalScore: 0,
      subjectBreakdown: {},
      weakAreas: [],
      estimatedLevel: 0
    };

    try {
      const docRef = await addDoc(collection(db, 'examSessions'), session);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'examSessions');
      return '';
    }
  },

  async getSession(sessionId: string): Promise<ExamSession | null> {
    const docPath = `examSessions/${sessionId}`;
    try {
      const docRef = doc(db, 'examSessions', sessionId);
      const snap = await getDoc(docRef);
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() } as ExamSession;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, docPath);
      return null;
    }
  },

  async submitAnswer(sessionId: string, questionId: string, result: ExamQuestionResult) {
    const docPath = `examSessions/${sessionId}`;
    try {
      const docRef = doc(db, 'examSessions', sessionId);
      const session = await this.getSession(sessionId);
      if (!session) return;

      const newResults = { ...session.results, [questionId]: result };
      
      await setDoc(docRef, { results: newResults }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  },

  async completeExam(sessionId: string, questions: ExamQuestion[]): Promise<ExamSession | null> {
    const docPath = `examSessions/${sessionId}`;
    try {
      const docRef = doc(db, 'examSessions', sessionId);
      const session = await this.getSession(sessionId);
      if (!session) return null;

      const results = Object.values(session.results);
      const totalScore = Math.round(results.reduce((acc, r) => acc + r.score, 0) / (session.questions.length || 1));
      
      // Breakdown by subject
      const subjectScores: Record<string, { total: number, count: number }> = {};
      const topicResults: Record<string, { total: number, count: number }> = {};

      questions.forEach(q => {
        const res = session.results[q.id];
        if (res) {
          if (!subjectScores[q.subject]) subjectScores[q.subject] = { total: 0, count: 0 };
          subjectScores[q.subject].total += res.score;
          subjectScores[q.subject].count++;

          if (!topicResults[q.topicId]) topicResults[q.topicId] = { total: 0, count: 0 };
          topicResults[q.topicId].total += res.score;
          topicResults[q.topicId].count++;
        }
      });

      const breakdown: Record<string, number> = {};
      Object.entries(subjectScores).forEach(([subject, val]) => {
        breakdown[subject] = Math.round(val.total / val.count);
      });

      const weakAreas = Object.entries(topicResults)
        .filter(([topic, val]) => (val.total / val.count) < 60)
        .map(([topic]) => topic);

      const updatedSession: Partial<ExamSession> = {
        endTime: Timestamp.now(),
        totalScore,
        subjectBreakdown: breakdown,
        weakAreas,
        estimatedLevel: totalScore // Simplified estimated level
      };

      await setDoc(docRef, updatedSession, { merge: true });

      // KRI v2: Recalculate benchmark after exam
      try {
        const { benchmarkService } = await import('./benchmarkService');
        await benchmarkService.calculateReadiness();
      } catch (e) {
        console.error("KRI sync error:", e);
      }

      // Handle Streak for meaningful activity
      try {
        const { StudyService } = await import('./studyService');
        await StudyService.handleStreak(session.userId);
      } catch (e) {
        console.error("Streak sync error:", e);
      }

      return { ...session, ...updatedSession } as ExamSession;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
      return null;
    }
  },

  async getHistory(userId: string): Promise<ExamSession[]> {
    try {
      const q = query(
        collection(db, 'examSessions'), 
        where('userId', '==', userId)
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as ExamSession))
        .sort((a, b) => b.startTime.toMillis() - a.startTime.toMillis());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'examSessions');
      return [];
    }
  }
};
