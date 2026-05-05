import { GoogleGenAI, Type } from "@google/genai";
import { db, auth } from './firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  setDoc, 
  updateDoc, 
  Timestamp,
  increment
} from 'firebase/firestore';
import { 
  GradeTopic, 
  LessonContent, 
  GradeQuizQuestion, 
  AIGradingResult, 
  GradeProgress, 
  OperationType,
  GradeQuizResult
} from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const gradeLearningService = {
  async getSubtopics(topic: GradeTopic): Promise<Subtopic[]> {
    const prompt = `
      Break down the curriculum topic "${topic.title}" (Grade ${topic.grade} ${topic.subject}) into exactly 6 granular subtopics.
      Each subtopic must be a distinct, self-contained concept that can be taught individually.
      The order should represent a logical learning progression.

      Return a JSON array of objects:
      [
        { "id": "string (slug)", "title": "string", "order": number }
      ]
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                order: { type: Type.NUMBER }
              },
              required: ["id", "title", "order"]
            }
          }
        }
      });
      const subtopics = JSON.parse(response.text.trim());
      return subtopics.map((s: any) => ({ ...s, chapterId: topic.id }));
    } catch (error) {
      console.error("Subtopic generation error:", error);
      return [
        { id: 'intro', chapterId: topic.id, title: 'Introduction to ' + topic.title, order: 1 },
        { id: 'concepts', chapterId: topic.id, title: 'Core Concepts', order: 2 },
        { id: 'application', chapterId: topic.id, title: 'Practical Applications', order: 3 },
        { id: 'problems', chapterId: topic.id, title: 'Complex Problem Solving', order: 4 },
        { id: 'summary', chapterId: topic.id, title: 'Summary and Review', order: 5 },
        { id: 'advanced', chapterId: topic.id, title: 'Advanced Exam Logic', order: 6 },
      ];
    }
  },

  async generateLesson(topic: GradeTopic, subtopic?: Subtopic, recoveryNote?: string): Promise<LessonContent> {
    const context = subtopic 
      ? `subtopic "${subtopic.title}" within the chapter "${topic.title}"`
      : `chapter "${topic.title}"`;

    const prompt = `
      You are an expert teacher specialized in Grade ${topic.grade} ${topic.subject}.
      Create a focused, clear, and structured lesson on the ${context}.
      
      ${recoveryNote ? `IMPORTANT: The student failed a previous test. RE-EXPLAIN ONLY the weak parts based on this context: "${recoveryNote}". Make it shorter and clearer than the original.` : ''}

      Requirements:
      - Explanation: Targeted, high-impact, limited to ONE key concept per subtopic to avoid overload.
      - Formulas: Exactly the key formulas or concepts related to THIS concept.
      - Examples: 1-2 focused examples with step-by-step solutions.
      - Tone: Academic, encouraging, and clear.
      
      Return a JSON object:
      {
        "title": "string",
        "explanation": "string",
        "formulas": ["string"],
        "examples": [
          {
            "problem": "string",
            "steps": ["string"],
            "result": "string"
          }
        ]
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              explanation: { type: Type.STRING },
              formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    problem: { type: Type.STRING },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    result: { type: Type.STRING }
                  },
                  required: ["problem", "steps", "result"]
                }
              }
            },
            required: ["title", "explanation", "formulas", "examples"]
          }
        }
      });
      const data = JSON.parse(response.text.trim());
      return { ...data, isRecovery: !!recoveryNote };
    } catch (error) {
      console.error("Lesson generation error:", error);
      throw error;
    }
  },

  async generateQuiz(topic: GradeTopic, subtopic?: Subtopic, isRetry: boolean = false, failureSeverity: number = 0): Promise<GradeQuizQuestion[]> {
    const target = subtopic ? `subtopic: "${subtopic.title}"` : `chapter final review: "${topic.title}"`;
    const count = subtopic ? 5 : 10;
    
    // Adaptive difficulty for retries
    const difficultyAdjust = isRetry ? (failureSeverity > 50 ? "slightly lowered values for clarity, but same conceptual depth" : "varied phrasing and values to ensure no memorization") : "standard academic rigour";

    const prompt = `
      Generate exactly ${count} distinct quiz questions for the ${target} (Grade ${topic.grade} ${topic.subject}).
      
      Progressive Difficulty Rules:
      ${subtopic ? `
      - Question 1: Easy (Foundational understanding)
      - Question 2: Easy/Medium (Basic application)
      - Question 3: Medium (Standard classroom level)
      - Question 4: Hard (Exam level / analytical)
      - Question 5: Challenge (KVIS-level / Multi-step reasoning / Integrative)
      ` : `
      - 30% Easy (Fundamentals)
      - 40% Medium (Application)
      - 20% Hard (Analytical)
      - 10% Challenge (Elite Exam Rigor)
      `}

      Constraint:
      - NO multiple choice.
      - Mix of: numeric answers and short conceptual explanations.
      - Difficulty: ${difficultyAdjust}.
      - IMPORTANT: If this is a retry (isRetry is true), you MUST NOT repeat the same numbers or exact phrasing from a previous standard set. Vary the variables while keeping the concept identical.
      
      Return a JSON array of objects:
      [
        {
          "id": "string (unique)",
          "prompt": "string",
          "type": "short-answer" | "numeric" | "explanation",
          "difficulty": "easy" | "medium" | "hard" | "challenge",
          "modelSolution": "string"
        }
      ]
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                prompt: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["short-answer", "numeric", "explanation"] },
                difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard", "challenge"] },
                modelSolution: { type: Type.STRING }
              },
              required: ["id", "prompt", "type", "difficulty", "modelSolution"]
            }
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (error) {
      console.error("Quiz generation error:", error);
      throw error;
    }
  },

  async getSubtopicProgress(userId: string, topicId: string): Promise<Record<string, SubtopicProgress>> {
    const q = query(collection(db, 'subtopicProgress'), where('userId', '==', userId), where('topicId', '==', topicId));
    const snap = await getDocs(q);
    const progress: Record<string, SubtopicProgress> = {};
    snap.forEach(d => {
      const data = d.data() as SubtopicProgress;
      progress[data.subtopicId] = data;
    });
    return progress;
  },

  async updateSubtopicProgress(subtopicId: string, topicId: string, score: number, passed: boolean, gradingResults: GradeQuizResult[]) {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const progressId = `${userId}_${subtopicId}`;
    const progressRef = doc(db, 'subtopicProgress', progressId);
    
    let recoveryNote = "";
    if (!passed) {
      // Generate AI recovery note for next re-explanation
      const failureContext = gradingResults.map(r => `Error in ${r.questionId}: ${r.mistakes.join(', ')}`).join('. ');
      const recoveryPrompt = `Analyze these mistakes from a student test: "${failureContext}". Provide a short (2 sentence) pedagogical recovery instruction for a teacher to re-explain this specific concept more effectively.`;
      const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: recoveryPrompt });
      recoveryNote = response.text || "Focus on the fundamental definitions and the exact steps of the provided formulas.";
    }

    let status: TopicStatus = passed ? 'completed' : 'in-progress';
    if (!passed && score >= 65) status = 'near-mastery';

    await setDoc(progressRef, {
      userId,
      topicId,
      subtopicId,
      status,
      lastScore: score,
      attempts: increment(1),
      lastUpdatedAt: Timestamp.now(),
      recoveryNote
    }, { merge: true });

    // KRI v2: Recalculate benchmark after quiz
    try {
      const { benchmarkService } = await import('./benchmarkService');
      await benchmarkService.calculateReadiness();
    } catch (e) {
      console.error("KRI sync error:", e);
    }

    // Handle Streak for meaningful activity
    try {
      const { StudyService } = await import('./studyService');
      await StudyService.handleStreak(userId);
    } catch (e) {
      console.error("Streak sync error:", e);
    }

    // Update Chapter Progress - check if all subtopics passed
    if (passed) {
      const chapterProgressId = `${userId}_${topicId}`;
      const chapterRef = doc(db, 'gradeProgress', chapterProgressId);
      const snap = await getDoc(chapterRef);
      const currentPassed = snap.exists() ? (snap.data().completedSubtopics || []) : [];
      
      if (!currentPassed.includes(subtopicId)) {
        const newPassed = [...currentPassed, subtopicId];
        await setDoc(chapterRef, {
          userId,
          topicId,
          completedSubtopics: newPassed,
          lastUpdatedAt: Timestamp.now()
        }, { merge: true });
      }
    }
  },

  async evaluateAnswer(
    question: GradeQuizQuestion, 
    userAnswer: string,
    topic: GradeTopic,
    isSubtopic: boolean = true
  ): Promise<GradeQuizResult> {
    const level = isSubtopic ? "Foundational (Subtopic)" : "Integrative (Chapter Final)";
    const adaptiveStrictness = topic.grade === '7' ? "Leniency: Relaxed. Focus on intent." : topic.grade === '8' ? "Leniency: Balanced." : "Leniency: Strict for high-stakes accuracy.";

    const prompt = `
      You are an intelligent AI grader for a Grade ${topic.grade} ${topic.subject} ${level} test.
      
      Grading Philosophy:
      1. AWARD partial credit for correct methodology even if the final numeric answer is slightly off.
      2. NUMERIC TOLERANCE: For numeric answers, allow ±5% variance without penalty if the logic is clear.
      3. LOGIC over Phrasing: Do NOT require exact string matching. If the student demonstrates the correct scientific/mathematical logic in their words, award full marks for clarity.
      4. BORDERLINE PASS: If an answer's score is roughly 65-69%, it should be considered a "Near Pass". Standard PASS for a question to be accepted is >= 70%.
      5. CONCEPTUAL FAILURE: If the student uses a completely incorrect formula or demonstrates a fundamental misunderstanding of the topic (e.g., using A=L+W instead of A=L*W), set "is_conceptual_failure" to true even if they got the answer right by pure chance (guessing).
      6. ADAPTIVE STRICTNESS: ${adaptiveStrictness}
      
      Rubric (Mandatory):
      - Correctness (0-50): Final result and core accuracy.
      - Method / Logic (0-30): Correct use of formulas, logical steps, or physical reasoning.
      - Clarity (0-20): Quality of reasoning and pedagogical soundness.
      
      Question: ${question.prompt}
      Difficulty: ${question.difficulty}
      Model Solution: ${question.modelSolution}
      Student Answer: ${userAnswer}
      
      Return JSON:
      {
        "score": number (total 0-100),
        "correctness": number (0-50),
        "method": number (0-30),
        "clarity": number (0-20),
        "tolerance_applied": boolean,
        "is_exact": boolean,
        "is_pass": boolean,
        "is_conceptual_failure": boolean,
        "mistakes": ["detailed list of error types"],
        "feedback": "constructive, encouraging feedback focusing on the method"
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              correctness: { type: Type.NUMBER },
              method: { type: Type.NUMBER },
              clarity: { type: Type.NUMBER },
              tolerance_applied: { type: Type.BOOLEAN },
              is_exact: { type: Type.BOOLEAN },
              is_pass: { type: Type.BOOLEAN },
              is_conceptual_failure: { type: Type.BOOLEAN },
              mistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
              feedback: { type: Type.STRING }
            },
            required: ["score", "correctness", "method", "clarity", "tolerance_applied", "is_exact", "is_pass", "is_conceptual_failure", "mistakes", "feedback"]
          }
        }
      });
      const grading = JSON.parse(response.text.trim());
      return {
        ...grading,
        isCorrect: grading.score >= 70 && !grading.is_conceptual_failure, 
        questionId: question.id,
        userAnswer
      };
    } catch (error) {
      console.error("Answer evaluation error:", error);
      throw error;
    }
  },

  async updateProgress(topicId: string, score: number, passed: boolean) {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const progressId = `${userId}_${topicId}`;
    const progressRef = doc(db, 'gradeProgress', progressId);
    
    let status: TopicStatus = passed ? 'completed' : 'in-progress';
    if (!passed && score >= 65) status = 'near-mastery';
    
    await setDoc(progressRef, {
      userId,
      topicId,
      status,
      lastQuizScore: score,
      attempts: increment(1),
      lastUpdatedAt: Timestamp.now()
    }, { merge: true });

    // KRI v2: Recalculate benchmark after quiz
    try {
      const { benchmarkService } = await import('./benchmarkService');
      await benchmarkService.calculateReadiness();
    } catch (e) {
      console.error("KRI sync error:", e);
    }

    // Handle Streak for meaningful activity
    try {
      const { StudyService } = await import('./studyService');
      await StudyService.handleStreak(userId);
    } catch (e) {
      console.error("Streak sync error:", e);
    }

    // Sync with main Mastery system
    const masteryRef = doc(db, 'mastery', progressId);
    if (passed) {
      await setDoc(masteryRef, {
        userId,
        topicId,
        subject: topicId.split('-')[1], 
        mastery: increment(10), // Gradual mastery increase for passing grade curriculum
        lastReviewedAt: Timestamp.now()
      }, { merge: true });
    } else {
      // If failed, ensure it's marked as weak (e.g., 15%) so it appears in daily missions
      await setDoc(masteryRef, {
        userId,
        topicId,
        subject: topicId.split('-')[1],
        mastery: 15,
        lastReviewedAt: Timestamp.now()
      }, { merge: true });
    }

    // Update UserStats
    const statsRef = doc(db, 'userStats', userId);
    await updateDoc(statsRef, {
      totalMastery: increment(passed ? 10 : 0)
    });
  },

  async getProgress(userId: string): Promise<Record<string, GradeProgress>> {
    const q = query(collection(db, 'gradeProgress'), where('userId', '==', userId));
    const snap = await getDocs(q);
    const progress: Record<string, GradeProgress> = {};
    snap.forEach(d => {
      const data = d.data() as GradeProgress;
      progress[data.topicId] = data;
    });
    return progress;
  }
};
