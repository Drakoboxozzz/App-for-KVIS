import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Timer, 
  Send, 
  ChevronRight, 
  Loader2, 
  AlertTriangle,
  Brain,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { examService } from '../../lib/examService';
import { aiGradingService } from '../../lib/aiGradingService';
import { ExamQuestion, ExamSession, ExamType, ExamQuestionResult } from '../../types';

interface Props {
  sessionId: string;
  onComplete: (session: ExamSession) => void;
}

export default function ExamSessionComponent({ sessionId, onComplete }: Props) {
  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isGrading, setIsGrading] = useState(false);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadSession();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionId]);

  const loadSession = async () => {
    const s = await examService.getSession(sessionId);
    if (!s) return;
    
    setSession(s);
    
    // Fetch actual question data
    const allQuestions = await examService.getQuestions(20); // Get enough to find ours
    const sessionQuestions = s.questions.map(id => 
      allQuestions.find(q => q.id === id) || allQuestions[0]
    );
    
    // Fallback if question bank is seeded differently
    setQuestions(sessionQuestions);
    
    const duration = s.type === ExamType.FULL ? 90 * 60 : 20 * 60;
    setTimeLeft(duration);
    startTimer();
    setLoading(false);
  };

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const submitAnswer = async () => {
    if (!userAnswer.trim() || !session || isGrading) return;
    
    setIsGrading(true);
    const currentQuestion = questions[currentIndex];
    
    try {
      const grading = await aiGradingService.gradeAnswer(
        currentQuestion.prompt,
        currentQuestion.modelSolution,
        userAnswer,
        currentQuestion.subject,
        session.isBrutal
      );

      const result: ExamQuestionResult = {
        ...grading,
        questionId: currentQuestion.id,
        userAnswer
      };

      await examService.submitAnswer(sessionId, currentQuestion.id, result);
      
      // Move to next or finish
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setUserAnswer('');
      } else {
        await finishExam();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGrading(false);
    }
  };

  const finishExam = async () => {
    if (!session) return;
    const finalSession = await examService.completeExam(sessionId, questions);
    if (finalSession) {
      onComplete(finalSession);
    }
  };

  if (loading || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-slate-500 font-sans">Preparing examination paper...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  // Calculate progress
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
      {/* HUD */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm sticky top-4 z-10">
        <div className="flex items-center gap-4">
          <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Progress</div>
          <div className="flex gap-1">
            {questions.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 w-6 rounded-full transition-all ${
                  idx < currentIndex ? 'bg-green-500' : idx === currentIndex ? 'bg-blue-600' : 'bg-slate-200'
                }`} 
              />
            ))}
          </div>
        </div>
        
        <div className={`flex items-center gap-2 font-mono text-xl font-bold ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-slate-900'}`}>
          <Timer className="w-5 h-5" />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            {/* Question Card */}
            <div className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded bg-slate-100 text-slate-600 text-xs font-bold font-sans tracking-wide uppercase">
                  {currentQuestion.subject} • {currentQuestion.topicId.split('-')[1].replace(/-/g, ' ')}
                </span>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-2 h-2 rounded-full ${i < currentQuestion.difficulty ? 'bg-red-500' : 'bg-slate-200'}`} 
                    />
                  ))}
                </div>
              </div>

              <div className="text-2xl md:text-3xl font-bold font-sans text-slate-900 leading-tight">
                {currentQuestion.prompt}
              </div>
            </div>

            {/* Input Card */}
            <div className="bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-center text-sm font-sans font-bold text-slate-500">
                <span>YOUR SOLUTION</span>
                <span>FREE RESPONSE MODE</span>
              </div>
              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={isGrading}
                placeholder="Show your logic and final answer... (e.g., 'Let x be the distance... Therefore, x = 15m')"
                className="w-full min-h-[220px] p-6 bg-white rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-lg font-sans resize-none"
              />
              <div className="flex justify-end pt-4">
                <button
                  onClick={submitAnswer}
                  disabled={!userAnswer.trim() || isGrading}
                  className={`group px-8 py-4 rounded-xl font-bold transition-all flex items-center gap-2 ${
                    isGrading 
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed' 
                    : 'bg-slate-900 text-white hover:bg-black hover:shadow-xl'
                  }`}
                >
                  {isGrading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      AI EVALUATING...
                    </>
                  ) : (
                    <>
                      {currentIndex === questions.length - 1 ? 'SUBMIT EXAM' : 'NEXT QUESTION'}
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {session.isBrutal && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-sm text-red-700 font-sans">
              <span className="font-bold">BRUTAL MODE ACTIVE:</span> No partial credit for incomplete reasoning. Grading is significantly stricter. Efficiency and clarity are paramount.
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex justify-between text-xs text-slate-400 font-mono uppercase tracking-widest pt-4">
        <div>System Version: KVIS-SIM-2.0</div>
        <div>Evaluation: AI-Assisted Grading</div>
      </div>
    </div>
  );
}
