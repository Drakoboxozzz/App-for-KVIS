import { GoogleGenAI, Type } from "@google/genai";
import { AIGradingResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const aiGradingService = {
  async gradeAnswer(
    question: string,
    modelSolution: string,
    userAnswer: string,
    subject: string,
    isBrutal: boolean = false
  ): Promise<AIGradingResult> {
    const prompt = `
      You are an expert ${subject} teacher grading a high-stakes entrance exam for a science-focused school (KVIS).
      Evaluate the student's answer based on the question and the provided model solution.
      
      ${isBrutal ? 'BRUTAL MODE ACTIVE: Be extremely strict. Award ZERO marks for correctness if the logic is flawed, even if the final answer is right. No partial credit for incomplete explanations.' : `
      Grading Philosophy:
      1. AWARD partial credit for correct methodology even if the final numeric answer is slightly off.
      2. NUMERIC TOLERANCE: For numeric answers, allow ±1-5% variance without penalty if the logic is clear.
      3. LOGIC over Phrasing: Do NOT require exact string matching. If the student demonstrates the correct scientific/mathematical logic, award full marks for clarity.
      4. BORDERLINE PASS: If an answer's score is 65-69%, it is a "Near Pass". Pass threshold is >= 70%.
      5. CONCEPTUAL FAILURE: If the student uses a completely incorrect formula or demonstrates a fundamental misunderstanding, set "is_conceptual_failure" to true.
      `}

      Question:
      ${question}
      
      Model Solution:
      ${modelSolution}
      
      Student's Answer:
      ${userAnswer}
      
      Rubric (Mandatory):
      - Correctness (0-50): Accuracy of the final result and key steps.
      - Method / Logic (0-30): Logical flow, use of appropriate formulas, and systematic approach.
      - Clarity (0-20): Explanation of steps and legible reasoning.
      
      Return a JSON object with the following structure:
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
        model: "gemini-3.1-pro-preview",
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

      if (!response.text) {
        throw new Error("No response from AI");
      }

      const grading = JSON.parse(response.text.trim());
      return {
        ...grading,
        // For Exam Mode, we manually enforce the logic-based correctness if needed, 
        // though the AI result now contains all required fields.
      } as AIGradingResult;
    } catch (error) {
      console.error("AI Grading Error:", error);
      // Fallback result in case of error
      return {
        score: 0,
        correctness: 0,
        method: 0,
        clarity: 0,
        is_pass: false,
        is_conceptual_failure: false,
        tolerance_applied: false,
        is_exact: false,
        mistakes: ["Internal error during AI grading"],
        feedback: "We encountered an error while grading your answer. Please try again later."
      } as AIGradingResult;
    }
  }
};
