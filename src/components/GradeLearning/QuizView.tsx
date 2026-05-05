import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Loader2, 
  ChevronRight, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Brain,
  Timer,
  ArrowLeft,
  Zap,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { GradeTopic, GradeQuizQuestion, GradeQuizResult, Subtopic } from '../../types';
import { gradeLearningService } from '../../lib/gradeLearningService';

import { AIDisclaimer } from '../Legal/AIDisclaimer';

interface QuizViewProps {
  topic: GradeTopic;
  subtopic?: Subtopic;
  isRetry?: boolean;
  failureSeverity?: number;
  onBack: () => void;
  onComplete?: () => void;
}

export default function QuizView({ topic, subtopic, isRetry = false, failureSeverity = 0, onBack, onComplete }: QuizViewProps) {
  const [questions, setQuestions] = useState<GradeQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<GradeQuizResult[]>([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    async function initQuiz() {
      setLoading(true);
      try {
        const q = await gradeLearningService.generateQuiz(topic, subtopic, isRetry, failureSeverity);
        setQuestions(q);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    initQuiz();
  }, [topic, subtopic, isRetry, failureSeverity]);

  const submitAnswer = async () => {
    if (!userAnswer.trim() || isEvaluating) return;

    setIsEvaluating(true);
    try {
      const evaluation = await gradeLearningService.evaluateAnswer(questions[currentIndex], userAnswer, topic, !!subtopic);
      const updatedResults = [...results, evaluation];
      setResults(updatedResults);
      
      if (currentIndex < questions.length - 1) {
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
          setUserAnswer('');
          setIsEvaluating(false);
        }, 1200);
      } else {
        setTimeout(() => {
          finishQuiz(updatedResults);
        }, 1200);
      }
    } catch (error) {
      console.error(error);
      setIsEvaluating(false);
    }
  };

  const finishQuiz = async (finalResults: GradeQuizResult[]) => {
    const totalScore = Math.round(finalResults.reduce((acc, r) => acc + r.score, 0) / finalResults.length);
    const correctCount = finalResults.filter(r => r.isCorrect).length;
    const correctPercentage = correctCount / finalResults.length;
    const hasConceptualFailure = finalResults.some(r => r.is_conceptual_failure);

    let passed = false;
    let isNearPass = false;

    if (subtopic) {
      passed = correctPercentage >= 0.8;
      isNearPass = !passed && totalScore >= 65;
    } else {
      passed = totalScore >= 70 && !hasConceptualFailure;
      isNearPass = !passed && totalScore >= 65;
    }
    
    // We update progress with 'passed' but we'll handle the status labels in the service/component
    if (subtopic) {
      await gradeLearningService.updateSubtopicProgress(subtopic.id, topic.id, totalScore, passed, finalResults);
    } else {
      await gradeLearningService.updateProgress(topic.id, totalScore, passed);
    }
    setShowResult(true);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-slate-500 font-sans">Generating topic verification assessment...</p>
      </div>
    );
  }

  if (showResult) {
    const totalScore = Math.round(results.reduce((acc, r) => acc + r.score, 0) / results.length);
    const passed = totalScore >= 60;

    return (
      <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8 pb-32">
        <div className={`rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden ${passed ? 'bg-green-600' : 'bg-red-600'}`}>
           <div className="relative z-10 space-y-4">
              <div className="flex justify-between items-start">
                 <div>
                    <h2 className="text-sm font-black uppercase tracking-[0.3em] font-sans opacity-70">
                      Assessment Outcome
                    </h2>
                    <h1 className="text-7xl font-black font-sans leading-none mt-2">
                       {passed ? 'PASSED' : 'FAILED'}
                    </h1>
                 </div>
                 <div className="text-right">
                    <div className="text-5xl font-black font-mono leading-none">{totalScore}%</div>
                    <div className="text-[10px] font-black tracking-widest mt-1 opacity-70 uppercase">Combined Accuracy</div>
                 </div>
              </div>
              <p className="text-white/80 max-w-md font-sans italic">
                 {passed 
                  ? "Excellant performance. You've demonstrated sufficient mastery of fundamentals to progress."
                  : "You didn't reach the mastery threshold. We recommend reviewing the lesson and trying again."
                 }
              </p>
              <div className="pt-4 flex gap-4">
                 <button 
                  onClick={onBack}
                  className="px-8 py-3 bg-white text-slate-900 rounded-xl font-bold font-sans shadow-lg hover:shadow-xl transition-all"
                 >
                   BACK TO CURRICULUM
                 </button>
                 {!passed && (
                   <button 
                    onClick={() => onComplete?.()} 
                    className="px-8 py-3 bg-white/20 backdrop-blur-md text-white border border-white/20 rounded-xl font-bold font-sans hover:bg-white/30 transition-all flex items-center gap-2"
                   >
                     <RotateCcw className="w-4 h-4" /> RETRY ASSESSMENT
                   </button>
                 )}
              </div>
           </div>
           <div className="absolute top-0 right-0 p-10 opacity-10">
              {passed ? <CheckCircle2 className="w-48 h-48" /> : <XCircle className="w-48 h-48" />}
           </div>
        </div>

        <div className="space-y-4">
           <div className="flex items-center justify-between px-2">
              <h3 className="font-bold font-sans text-slate-900 uppercase tracking-widest text-xs flex items-center gap-2">
                <Zap className={`w-4 h-4 ${passed ? 'text-green-500' : 'text-red-500'}`} /> Analysis Table
              </h3>
              {passed && (
                <button
                  onClick={onComplete}
                  className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-tight"
                >
                  Confirm and Continue →
                </button>
              )}
           </div>
           <div className="space-y-3">
              {results.map((res, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                   <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                         <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold font-mono text-sm ${res.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            #{i+1}
                         </div>
                         <div className="text-sm font-bold font-sans text-slate-800">Question {i+1} Review</div>
                      </div>
                      <div className="text-right">
                         <div className="text-sm font-bold font-mono">{res.score}/100</div>
                         <div className="text-[10px] text-slate-400 font-mono">SCORE</div>
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-50">
                      <div className="text-center">
                         <div className="text-xs font-black text-slate-900 font-mono">{res.correctness}/50</div>
                         <div className="text-[8px] text-slate-400 uppercase tracking-tighter">Correctness</div>
                      </div>
                      <div className="text-center border-x border-slate-100">
                         <div className="text-xs font-black text-slate-900 font-mono">{res.method}/30</div>
                         <div className="text-[8px] text-slate-400 uppercase tracking-tighter">Method</div>
                      </div>
                      <div className="text-center">
                         <div className="text-xs font-black text-slate-900 font-mono">{res.clarity}/20</div>
                         <div className="text-[8px] text-slate-400 uppercase tracking-tighter">Clarity</div>
                      </div>
                   </div>

                   <p className="text-slate-600 text-sm italic font-sans">“{res.feedback}”</p>
                   
                   <div className="flex flex-wrap gap-2">
                      {res.tolerance_applied && (
                        <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-1 rounded uppercase tracking-[0.1em] flex items-center gap-1">
                          <Brain className="w-3 h-3" /> Tolerance Applied
                        </span>
                      )}
                      {res.is_exact && (
                        <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded uppercase tracking-[0.1em]">
                          Exact Match
                        </span>
                      )}
                      {res.mistakes.map((m, idx) => (
                        <span key={idx} className="bg-red-50 text-red-600 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-tight">
                          {m}
                        </span>
                      ))}
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const lastResult = results[currentIndex];
  const isCorrect = lastResult?.isCorrect;

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8 pb-32">
      {/* HUD */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm sticky top-4 z-20">
         <div className="flex items-center gap-4">
            <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Progress</div>
            <div className="flex gap-1.5">
               {questions.map((_, idx) => (
                 <div 
                   key={idx} 
                   className={`h-2 w-8 rounded-full transition-all ${
                     idx < currentIndex ? 'bg-green-500' : idx === currentIndex ? 'bg-blue-600' : 'bg-slate-100'
                   }`} 
                 />
               ))}
            </div>
         </div>
         <button onClick={onBack} className="text-slate-400 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
         </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-8"
        >
          {/* Question Card */}
          <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6 relative overflow-hidden">
             <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-black uppercase tracking-widest">
                  Question {currentIndex + 1}
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">{currentQuestion.type.replace('-', ' ')}</span>
                <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                   currentQuestion.difficulty === 'challenge' ? 'border-purple-200 bg-purple-50 text-purple-600' :
                   currentQuestion.difficulty === 'hard' ? 'border-red-200 bg-red-50 text-red-600' :
                   currentQuestion.difficulty === 'medium' ? 'border-blue-200 bg-blue-50 text-blue-600' :
                   'border-green-200 bg-green-50 text-green-600'
                }`}>
                   {currentQuestion.difficulty}
                </div>
             </div>
             <div className="text-2xl md:text-3xl font-black text-slate-900 font-sans leading-tight">
                {currentQuestion.prompt}
             </div>
             {/* Background Decoration */}
             <div className="absolute top-0 right-0 p-8 opacity-5">
                <Brain className="w-32 h-32" />
             </div>
          </div>

          {/* Feedback Overlay */}
          {isEvaluating && lastResult && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-6 rounded-2xl border-2 flex items-center gap-4 ${
                lastResult.isCorrect ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
               {lastResult.isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
               <div>
                  <div className="font-bold text-sm uppercase tracking-widest">{lastResult.isCorrect ? 'Correct Submission' : 'Analysis Detected Errors'}</div>
                  <div className="text-xs opacity-80">{lastResult.feedback}</div>
               </div>
            </motion.div>
          )}

          {/* Submission Card */}
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 space-y-4">
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Evidence</div>
             <textarea
               value={userAnswer}
               onChange={(e) => setUserAnswer(e.target.value)}
               disabled={isEvaluating}
               placeholder="Synthesize your answer... (e.g., '15' or 'A cell is the basic unit...')"
               className="w-full min-h-[140px] p-6 bg-white rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-xl font-sans resize-none shadow-inner"
             />
             <div className="flex justify-end pt-4">
                <button
                  onClick={submitAnswer}
                  disabled={!userAnswer.trim() || isEvaluating}
                  className={`px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all flex items-center gap-2 shadow-xl ${
                    isEvaluating 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-slate-900 text-white hover:bg-black hover:scale-[1.02] active:scale-95'
                  }`}
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      EVALUATING...
                    </>
                  ) : (
                    <>
                      {currentIndex === questions.length - 1 ? 'FINALIZE ASSESSMENT' : 'COMMIT RESPONSE'}
                      <Send className="w-4 h-4 ml-1" />
                    </>
                  )}
                </button>
             </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase tracking-[0.4em] pt-4">
         <div>Grade {topic.grade} Standard</div>
         <div>AI Assessment Platform</div>
      </div>
    </div>
  );
}
