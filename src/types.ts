import { Timestamp } from 'firebase/firestore';

export enum MasteryRating {
  NONE = 'none',
  PARTIAL = 'partial',
  MASTERED = 'mastered'
}

export interface UserStats {
  userId: string;
  streak: number;
  lastStudyDate: Timestamp | null;
  streakFreezes: number;
  examReadiness: number;
  totalMastery: number;
  // Advanced Streak System
  lastStreakIncrementAt: Timestamp | null;
  cooldownEndAt: Timestamp | null;
  gracePeriodEndAt: Timestamp | null;
}

export interface TopicMastery {
  userId: string;
  topicId: string;
  subject: string;
  mastery: number; // 0-100
  lastReviewedAt: Timestamp | null;
  decayRate: number;
  mistakeCount: number;
  seenQuestions?: string[]; // array of last 10 question prompts to avoid repeats
}

export interface StudySession {
  id?: string;
  userId: string;
  date: Timestamp;
  isCompleted: boolean;
  topics: string[]; // array of topicIds
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export enum ExamType {
  FULL = 'full',
  MINI = 'mini'
}

export interface ExamQuestion {
  id: string;
  subject: string;
  topicId: string;
  difficulty: number; // 1-5
  prompt: string;
  modelSolution: string;
  correctAnswer?: string; // Optional numeric or short string
  isBrutalOnly?: boolean;
}

export interface AIGradingResult {
  score: number;
  correctness: number;
  method: number;
  clarity: number;
  is_pass: boolean;
  is_conceptual_failure: boolean;
  tolerance_applied: boolean;
  is_exact: boolean;
  mistakes: string[];
  feedback: string;
}

export interface ExamQuestionResult extends AIGradingResult {
  questionId: string;
  userAnswer: string;
}

export interface ExamSession {
  id?: string;
  userId: string;
  type: ExamType;
  isBrutal: boolean;
  startTime: Timestamp;
  endTime: Timestamp | null;
  questions: string[]; // questionIds
  results: Record<string, ExamQuestionResult>; // questionId -> result
  totalScore: number;
  subjectBreakdown: Record<string, number>;
  weakAreas: string[]; // topicIds
  estimatedLevel: number; // percentage
}

export enum GradeLevel {
  G7 = '7',
  G8 = '8',
  G9 = '9'
}

export interface GradeTopic {
  id: string;
  grade: GradeLevel;
  subject: string;
  title: string;
  subtopics?: string[]; // array of subtopic titles or IDs
  status?: 'not-started' | 'in-progress' | 'completed';
}

export interface Subtopic {
  id: string;
  chapterId: string;
  title: string;
  order: number;
}

export interface SubtopicProgress {
  userId: string;
  topicId: string; // chapterId
  subtopicId: string;
  status: TopicStatus | 'locked' | 'unlocked';
  attempts: number;
  lastScore: number;
  lastUpdatedAt: Timestamp;
  recoveryNote?: string; // AI generated re-explanation if failed
}

export interface LessonContent {
  title: string;
  explanation: string;
  formulas: string[];
  examples: {
    problem: string;
    steps: string[];
    result: string;
  }[];
  isRecovery?: boolean;
}

export interface GradeQuizQuestion {
  id: string;
  prompt: string;
  type: 'short-answer' | 'numeric' | 'explanation';
  difficulty: 'easy' | 'medium' | 'hard' | 'challenge';
  modelSolution: string;
}

export interface GradeQuizResult extends AIGradingResult {
  isCorrect: boolean;
  is_pass: boolean;
  is_conceptual_failure: boolean;
  tolerance_applied: boolean;
  is_exact: boolean;
  questionId: string;
  userAnswer: string;
}

export type TopicStatus = 'not-started' | 'in-progress' | 'near-mastery' | 'completed';

export interface KVISBenchmark {
  userId: string;
  readinessIndex: number; // 0-100
  tier: 'below-standard' | 'developing' | 'competitive' | 'strong' | 'near-kvis' | 'kvis-ready';
  percentile: number; // estimated
  masteryScore: number;
  examScore: number;
  consistencyScore: number;
  difficultyScore: number;
  stabilityScore: number;
  lastUpdatedAt: Timestamp;
  strengths: string[];
  weaknesses: string[];
  gapAnalysis: {
    subject: string;
    component: string;
    gap: number;
    action: string;
  }[];
  trendData?: {
    dailyKri: number[];
    movingAverage: number;
  };
}

export interface DailyTarget {
  id: string;
  title: string;
  type: 'subtopic' | 'challenge' | 'exam';
  isCompleted: boolean;
  points: number;
}

export interface GradeProgress {
  userId: string;
  topicId: string; // chapterId
  status: TopicStatus;
  lastQuizScore: number;
  attempts: number;
  lastUpdatedAt: Timestamp;
  completedSubtopics: string[]; // array of passed subtopic IDs
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
