import { GoogleGenAI, Type } from "@google/genai";
import { db, auth } from './firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { TopicMastery } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface AIStudyQuestion {
  question: string;
  answer: string;
}

export const aiStudyService = {
  async generateQuestion(topicId: string, subject: string, topicTitle: string): Promise<AIStudyQuestion> {
    const userId = auth.currentUser?.uid;
    let seenQuestions: string[] = [];

    if (userId) {
      const masteryRef = doc(db, 'mastery', `${userId}_${topicId}`);
      const snap = await getDoc(masteryRef);
      if (snap.exists()) {
        const data = snap.data() as TopicMastery;
        seenQuestions = data.seenQuestions || [];
      }
    }

    const prompt = `
      You are an elite professor preparing students for the KVIS (Kamnoetvidya Science Academy) entrance exam.
      Your task is to generate a high-difficulty, conceptually deep, and challenging active recall question for the topic: "${topicTitle}" in the subject: "${subject}".

      ${seenQuestions.length > 0 ? `To ensure variety, DO NOT repeat these previously asked questions:\n- ${seenQuestions.join('\n- ')}` : ''}

      Requirements:
      - The question should test deep understanding, not just rote memorization.
      - Use "Active Recall" style: ask for a derivation, a multi-step problem, or a deep conceptual contrast.
      - The "answer" should be a high-quality model solution that a top-tier student would provide.
      - Ensure the question is novel, creative, and different from standard textbook placeholders.

      Return a JSON object:
      {
        "question": "string",
        "answer": "string"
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
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        }
      });

      if (!response.text) {
        throw new Error("No response from AI");
      }

      const result = JSON.parse(response.text.trim()) as AIStudyQuestion;

      // Update seen questions in background
      if (userId) {
        const masteryRef = doc(db, 'mastery', `${userId}_${topicId}`);
        const newSeen = [result.question, ...seenQuestions].slice(0, 10);
        updateDoc(masteryRef, { seenQuestions: newSeen }).catch(console.error);
      }

      return result;
    } catch (error) {
      console.error("AI Question Generation Error:", error);
      return {
        question: `Explain the fundamental concepts of ${topicTitle}.`,
        answer: `Recall key definitions, formulas, and common applications for ${topicTitle}. Compare your response to your textbook material.`
      };
    }
  }
};
