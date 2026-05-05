import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Lock, 
  CheckCircle2, 
  Play, 
  ChevronRight, 
  Loader2, 
  ShieldCheck,
  Zap,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { GradeTopic, Subtopic, SubtopicProgress } from '../../types';
import { gradeLearningService } from '../../lib/gradeLearningService';
import { useStudy } from '../../context/StudyContext';

interface SubtopicListViewProps {
  topic: GradeTopic;
  onBack: () => void;
  onStartSubtopic: (subtopic: Subtopic, recoveryNote?: string) => void;
  onStartChapterTest: () => void;
}

export default function SubtopicListView({ topic, onBack, onStartSubtopic, onStartChapterTest }: SubtopicListViewProps) {
  const { user } = useStudy();
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [progress, setProgress] = useState<Record<string, SubtopicProgress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      setLoading(true);
      try {
        const [subs, prog] = await Promise.all([
          gradeLearningService.getSubtopics(topic),
          gradeLearningService.getSubtopicProgress(user.uid, topic.id)
        ]);
        setSubtopics(subs.sort((a, b) => a.order - b.order));
        setProgress(prog);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [topic, user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-slate-500 font-sans animate-pulse">Generating curriculum structure...</p>
      </div>
    );
  }

  const allPassed = subtopics.length > 0 && subtopics.every(s => progress[s.id]?.status === 'passed');
  const masteryPercentage = Math.round((subtopics.filter(s => progress[s.id]?.status === 'passed').length / subtopics.length) * 100);

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-10 pb-32">
      {/* Header */}
      <div className="space-y-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-bold text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Grade {topic.grade}
        </button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
           <div className="space-y-2">
              <div className="flex items-center gap-3">
                 <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                   {topic.subject} CHAPTER
                 </span>
              </div>
              <h1 className="text-4xl font-black text-slate-900 font-sans uppercase italic tracking-tight">
                {topic.title}
              </h1>
           </div>
           
           <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center gap-4 border border-slate-800 shadow-xl">
              <div className="text-right">
                 <div className="text-2xl font-black font-mono leading-none">{masteryPercentage}%</div>
                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Syllabus Mastery</div>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-blue-500/30 flex items-center justify-center relative">
                 <div 
                   className="absolute inset-0 rounded-full border-4 border-blue-500" 
                   style={{ clipPath: `polygon(50% 50%, 50% 0%, ${masteryPercentage > 50 ? '100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%' : '100% 0%, 100% 100%, 50% 100%'})` }}
                 />
                 <Activity className="w-5 h-5 text-blue-400" />
              </div>
           </div>
        </div>
      </div>

      {/* Subtopics List */}
      <div className="space-y-4">
        {subtopics.map((sub, idx) => {
          const subProgress = progress[sub.id];
          const isPassed = subProgress?.status === 'completed';
          const isFailed = subProgress?.status === 'in-progress' || subProgress?.status === 'near-mastery';
          const isNearPass = subProgress?.status === 'near-mastery';
          const isUnlocked = idx === 0 || progress[subtopics[idx - 1].id]?.status === 'completed';
          const isLocked = !isUnlocked;

          return (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={`bg-white rounded-3xl border-2 transition-all overflow-hidden ${
                isLocked ? 'border-slate-50 opacity-60' : isPassed ? 'border-green-100 bg-green-50/10' : isNearPass ? 'border-orange-100 bg-orange-50/10' : isFailed ? 'border-red-100 bg-red-50/10' : 'border-slate-100 hover:border-blue-200'
              }`}
            >
              <div className="p-6 md:p-8 flex items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors ${
                    isLocked ? 'bg-slate-100 text-slate-400' : isPassed ? 'bg-green-600 text-white shadow-lg shadow-green-200' : isNearPass ? 'bg-orange-500 text-white' : isFailed ? 'bg-red-600 text-white' : 'bg-slate-900 text-white'
                  }`}>
                    {isLocked ? <Lock className="w-5 h-5" /> : isPassed ? <CheckCircle2 className="w-6 h-6" /> : isNearPass ? <Activity className="w-6 h-6" /> : isFailed ? <AlertTriangle className="w-6 h-6" /> : <Play className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className={`text-xl font-bold font-sans ${isLocked ? 'text-slate-400' : 'text-slate-900'}`}>{sub.title}</h3>
                    <div className="flex items-center gap-3 mt-1 uppercase font-black text-[10px] tracking-widest">
                       {isLocked ? (
                         <span className="text-slate-300 italic">Locked Content</span>
                       ) : isPassed ? (
                         <span className="text-green-600">Mastered (KVIS Standard) - {subProgress.lastScore}%</span>
                       ) : isNearPass ? (
                         <span className="text-orange-600 font-bold flex items-center gap-1">⚠️ Near Mastery - {subProgress.lastScore}%</span>
                       ) : isFailed ? (
                         <span className="text-red-500">Recovery Needed - {subProgress.lastScore}%</span>
                       ) : subProgress?.attempts && subProgress.attempts > 0 ? (
                         <span className="text-blue-500">In Progress</span>
                       ) : (
                         <span className="text-blue-500">Available Now</span>
                       )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {!isLocked && (
                    <button
                      onClick={() => onStartSubtopic(sub, subProgress?.recoveryNote)}
                      className={`px-6 py-3 rounded-xl font-bold font-sans text-xs uppercase tracking-widest transition-all ${
                        isPassed ? 'bg-green-100 text-green-700 hover:bg-green-200' : isFailed ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-200' : 'bg-slate-900 text-white hover:bg-black shadow-xl'
                      }`}
                    >
                      {isPassed ? 'Review' : isFailed ? 'Start Recovery' : 'Begin'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Chapter Final Test */}
      <div className={`mt-12 p-8 rounded-3xl border-2 transition-all ${
        allPassed ? 'bg-blue-600 border-blue-400 text-white shadow-2xl scale-105' : 'bg-slate-50 border-slate-100 text-slate-400 opacity-50'
      }`}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
           <div className="space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[10px] font-black uppercase tracking-widest opacity-80">
                <ShieldCheck className="w-4 h-4" /> Integrity Final
              </div>
              <h2 className="text-3xl font-black font-sans uppercase">Complete Chapter Evaluation</h2>
              <p className="text-sm opacity-70 font-sans max-w-sm">
                Unlock the final assessment by demonstrating mastery in all {subtopics.length} preceding subtopics.
              </p>
           </div>
           
           <button
             disabled={!allPassed}
             onClick={onStartChapterTest}
             className={`px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${
               allPassed ? 'bg-white text-blue-600 hover:scale-105 shadow-xl' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
             }`}
           >
             START FINAL TEST <ChevronRight className="w-5 h-5" />
           </button>
        </div>
      </div>
    </div>
  );
}
