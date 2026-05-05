import { useState, useEffect } from 'react';
import { useStudy } from '../context/StudyContext';
import { StudyService } from '../lib/studyService';
import { aiStudyService, AIStudyQuestion } from '../lib/aiStudyService';
import { KVIS_TOPICS } from '../constants';
import { Check, AlertTriangle, X, ChevronRight, Info, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudySessionViewProps {
  topics: string[];
  onComplete: () => void;
}

export function StudySessionView({ topics, onComplete }: StudySessionViewProps) {
  const { user, refreshData } = useStudy();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [answerInput, setAnswerInput] = useState('');
  const [sessionFinished, setSessionFinished] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<AIStudyQuestion | null>(null);
  const [loadingQuestion, setLoadingQuestion] = useState(true);

  const topicId = topics[currentIndex];
  const topic = KVIS_TOPICS.find(t => t.id === topicId);

  useEffect(() => {
    async function loadQuestion() {
      if (!topic) return;
      setLoadingQuestion(true);
      const question = await aiStudyService.generateQuestion(topic.id, topic.subject, topic.title);
      setCurrentQuestion(question);
      setLoadingQuestion(false);
    }
    
    setAnswerInput('');
    setShowAnswer(false);
    loadQuestion();
  }, [currentIndex, topic]);

  const handleRating = async (rating: 'none' | 'partial' | 'mastered') => {
    if (!user) return;
    await StudyService.updateMastery(user.uid, topicId, rating);
    
    if (currentIndex < topics.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setSessionFinished(true);
      await refreshData();
    }
  };

  if (sessionFinished) {
    return (
      <div className="max-w-xl mx-auto py-32 text-center space-y-12">
        <div className="space-y-2">
          <div className="inline-block bg-black text-white px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.5em] mb-4">Post-Analysis Complete</div>
          <h2 className="text-5xl font-black uppercase italic tracking-tighter">Mission Accomplished</h2>
          <p className="text-xs font-mono opacity-40 uppercase tracking-[0.3em]">Knowledge State Re-indexed</p>
        </div>
        <button 
          onClick={onComplete}
          className="bg-black text-white px-16 py-6 text-sm font-black uppercase tracking-[0.4em] brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
        >
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <header className="flex justify-between items-end border-b-2 border-black pb-6">
        <div>
          <div className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.3em] mb-1">Active Recall Phase</div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">{topic?.title}</h2>
          <div className="text-[10px] font-mono opacity-60 uppercase tracking-widest">{topic?.subject} / SECTOR_{topic?.subject.toUpperCase()}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.3em] mb-1">Progress</div>
          <div className="text-4xl font-black font-mono">{(currentIndex + 1).toString().padStart(2, '0')}<span className="text-sm opacity-20">/</span><span className="text-sm opacity-40">{topics.length.toString().padStart(2, '0')}</span></div>
        </div>
      </header>

      <div className="flex-1 border-4 border-black p-10 bg-white brutalist-shadow flex flex-col min-h-[500px]">
        <div className="mb-8 uppercase text-[10px] font-black bg-black text-white inline-block px-3 py-1 self-start tracking-widest">
          Active Recall Prompt
        </div>

        <div className="flex-1 space-y-10">
          {loadingQuestion ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
              <Loader2 className="w-8 h-8 animate-spin" />
              <div className="text-[10px] font-black uppercase tracking-[0.4em]">Synthesizing Challenge...</div>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-bold tracking-tight leading-tight italic border-l-4 border-black pl-8 py-2"
            >
              {currentQuestion?.question}
            </motion.div>
          )}

          <textarea
            value={answerInput}
            onChange={(e) => setAnswerInput(e.target.value)}
            disabled={showAnswer || loadingQuestion}
            placeholder={loadingQuestion ? "Awaiting mission data..." : "Construct your rigorous response here..."}
            className="w-full bg-neutral-50 border-2 border-neutral-100 p-8 font-mono text-sm focus:outline-none focus:border-black transition-all resize-none disabled:opacity-30 min-h-[16rem]"
          />
        </div>

        <div className="mt-12 h-auto">
          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              disabled={!answerInput.trim() || loadingQuestion}
              className="w-full bg-black text-white px-8 py-6 text-sm font-black uppercase tracking-[0.5em] hover:bg-neutral-800 transition-colors disabled:opacity-10"
            >
              Expose Model Answer
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }} 
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="bg-neutral-50 border-2 border-black p-10 text-sm leading-relaxed border-l-[16px]">
                <div className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.3em] mb-4 flex items-center gap-2">
                  <Info size={12} /> Model Reference Protocol
                </div>
                <div className="font-medium text-neutral-800 italic text-lg leading-relaxed">
                  {currentQuestion?.answer}
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-[10px] font-black uppercase text-center tracking-[0.5em] opacity-40">Post-Recall Assessment</div>
                <div className="grid grid-cols-3 gap-6">
                  <RatingBtn 
                    label="FAILURE" 
                    icon={<X size={20} />} 
                    desc="Complete recall gap"
                    color="hover:bg-red-50 hover:text-red-700 hover:border-red-700" 
                    onClick={() => handleRating('none')}
                  />
                  <RatingBtn 
                    label="PARTIAL" 
                    icon={<AlertTriangle size={20} />} 
                    desc="Incomplete or slow"
                    color="hover:bg-amber-50 hover:text-amber-700 hover:border-amber-700" 
                    onClick={() => handleRating('partial')}
                  />
                  <RatingBtn 
                    label="MASTERED" 
                    icon={<Check size={20} />} 
                    desc="Instant, accurate recall"
                    color="hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-700" 
                    onClick={() => handleRating('mastered')}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="pt-8 flex justify-between items-center text-[9px] font-mono uppercase tracking-[0.4em] opacity-30">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-black rounded-full animate-pulse" />
          <span>STRICT_EVALUATION: ENGAGED</span>
        </div>
        <span>DO NOT SELF-CHEAT</span>
      </div>
    </div>
  );
}

function RatingBtn({ label, icon, desc, color, onClick }: { label: string; icon: React.ReactNode; desc: string; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-3 p-6 border-2 border-black transition-all hover:scale-[1.02] active:scale-[0.98] group ${color}`}
    >
      <div className="mb-1">{icon}</div>
      <div className="text-xs font-black tracking-[0.2em] uppercase">{label}</div>
      <div className="text-[8px] font-bold opacity-0 group-hover:opacity-40 uppercase tracking-widest">{desc}</div>
    </button>
  );
}

function RatingButton({ label, icon, color, onClick }: { label: string; icon: React.ReactNode; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 p-4 border transition-all hover:scale-[1.02] active:scale-[0.98] ${color}`}
    >
      {icon}
      <span className="text-[10px] font-bold tracking-widest uppercase">{label}</span>
    </button>
  );
}
