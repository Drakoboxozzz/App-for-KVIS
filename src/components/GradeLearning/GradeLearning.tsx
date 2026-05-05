import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  GraduationCap, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Play,
  RotateCcw,
  Sigma,
  Beaker,
  ChevronDown,
  LayoutGrid,
  List
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import { GRADE_CURRICULUM } from '../../constants';
import { GradeLevel, GradeTopic, GradeProgress } from '../../types';
import { gradeLearningService } from '../../lib/gradeLearningService';
import LessonView from './LessonView';
import QuizView from './QuizView';
import SubtopicListView from './SubtopicListView';

const SUBJECTS = [
  { id: 'Math', icon: Sigma, color: 'blue' },
  { id: 'Science', icon: Beaker, color: 'indigo' }
];

export default function GradeLearning() {
  const { user } = useStudy();
  const [progress, setProgress] = useState<Record<string, GradeProgress>>({});
  const [activeTopic, setActiveTopic] = useState<GradeTopic | null>(null);
  const [activeSubtopic, setActiveSubtopic] = useState<Subtopic | null>(null);
  const [recoveryNote, setRecoveryNote] = useState<string | undefined>();
  const [mode, setMode] = useState<'browse' | 'subtopics' | 'lesson' | 'quiz'>('browse');
  const [loading, setLoading] = useState(true);
  const [expandedGrades, setExpandedGrades] = useState<Record<string, boolean>>({
    'Math-7': true,
    'Math-8': false,
    'Math-9': false,
    'Science-7': true,
    'Science-8': false,
    'Science-9': false,
  });

  useEffect(() => {
    if (user) {
      loadProgress();
    }
  }, [user]);

  const loadProgress = async () => {
    if (!user) return;
    setLoading(true);
    const p = await gradeLearningService.getProgress(user.uid);
    setProgress(p);
    setLoading(false);
  };

  const toggleGrade = (subject: string, grade: string) => {
    const key = `${subject}-${grade}`;
    setExpandedGrades(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const openChapter = (topic: GradeTopic) => {
    setActiveTopic(topic);
    setActiveSubtopic(null);
    setRecoveryNote(undefined);
    setMode('subtopics');
  };

  if (mode === 'subtopics' && activeTopic) {
    return (
      <SubtopicListView 
        topic={activeTopic} 
        onBack={() => { 
          setMode('browse'); 
          loadProgress(); 
          setActiveTopic(null);
          setActiveSubtopic(null);
          setRecoveryNote(undefined);
        }} 
        onStartSubtopic={(sub, note) => {
          setActiveSubtopic(sub);
          setRecoveryNote(note);
          setMode('lesson');
        }}
        onStartChapterTest={() => {
          setActiveSubtopic(null);
          setMode('quiz');
        }}
      />
    );
  }

  if (mode === 'lesson' && activeTopic) {
    return (
      <LessonView 
        topic={activeTopic} 
        subtopic={activeSubtopic || undefined}
        recoveryNote={recoveryNote}
        onBack={() => setMode('subtopics')} 
        onStartQuiz={() => setMode('quiz')} 
      />
    );
  }

  if (mode === 'quiz' && activeTopic) {
    return (
      <QuizView 
        topic={activeTopic} 
        subtopic={activeSubtopic || undefined}
        isRetry={!!recoveryNote}
        onBack={() => setMode('subtopics')} 
        onComplete={() => {
          setMode('subtopics');
          loadProgress();
        }}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-10 pb-32">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-slate-100 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-600 text-white rounded-lg">
                <GraduationCap className="w-6 h-6" />
             </div>
             <h1 className="text-4xl font-black tracking-tight text-slate-900 font-sans uppercase italic">Grade Curriculum</h1>
          </div>
          <p className="text-slate-500 font-sans font-medium">Structured fundamental mastery for Grades 7–9. Preparation for KVIS logic.</p>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-mono font-bold text-slate-400">
           <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> COMPLETED
           </div>
           <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" /> IN PROGRESS
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {SUBJECTS.map((sub) => {
          const SubIcon = sub.icon;
          return (
            <div key={sub.id} className="space-y-8">
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className={`p-3 rounded-xl bg-${sub.color}-100 text-${sub.color}-600`}>
                  <SubIcon className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 font-sans uppercase tracking-tight">{sub.id} Curriculum</h2>
              </div>

              <div className="space-y-6">
                {[GradeLevel.G7, GradeLevel.G8, GradeLevel.G9].map((g) => {
                  const key = `${sub.id}-${g}`;
                  const isExpanded = expandedGrades[key];
                  const gradeTopics = GRADE_CURRICULUM.filter(t => t.grade === g && t.subject === sub.id);
                  const completedInGrade = gradeTopics.filter(t => progress[t.id]?.status === 'completed').length;

                  return (
                    <div key={key} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden transition-all">
                      <button 
                        onClick={() => toggleGrade(sub.id, g)}
                        className={`w-full flex items-center justify-between p-6 hover:bg-slate-50 transition-colors ${isExpanded ? 'border-b border-slate-50' : ''}`}
                      >
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-sm">
                             G{g}
                           </div>
                           <div className="text-left">
                              <h3 className="font-bold text-slate-900 font-sans">Grade {g} Syllabus</h3>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                {completedInGrade} / {gradeTopics.length} Chapters Mastered
                              </p>
                           </div>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-white"
                          >
                            <div className="p-2 space-y-1">
                               {gradeTopics.map((topic) => {
                                 const topicProgress = progress[topic.id];
                                 const isCompleted = topicProgress?.status === 'completed';
                                 const isNearMastery = topicProgress?.status === 'near-mastery';
                                 const isInProgress = topicProgress?.status === 'in-progress';

                                 return (
                                   <div 
                                      key={topic.id}
                                      className="group flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
                                   >
                                     <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-lg transition-colors ${
                                          isCompleted ? 'bg-green-100 text-green-600' : isNearMastery ? 'bg-orange-100 text-orange-600' : isInProgress ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
                                        }`}>
                                          {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : isNearMastery ? <AlertCircle className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        </div>
                                        <div className="max-w-[200px] md:max-w-xs">
                                           <div className="text-sm font-bold text-slate-900 font-sans leading-snug">{topic.title}</div>
                                           {topicProgress && (
                                             <div className="flex items-center gap-2 mt-1">
                                                <div className="h-1 w-12 bg-slate-100 rounded-full overflow-hidden">
                                                   <div className="h-full bg-blue-500" style={{ width: `${topicProgress.lastQuizScore}%` }} />
                                                </div>
                                                <span className="text-[9px] font-black text-slate-400 font-mono tracking-tighter">ACCURACY: {topicProgress.lastQuizScore}%</span>
                                             </div>
                                           )}
                                        </div>
                                     </div>

                                     <button
                                       onClick={() => openChapter(topic)}
                                       className="opacity-0 group-hover:opacity-100 p-2 bg-slate-900 text-white rounded-lg transition-all transform translate-x-2 group-hover:translate-x-0"
                                     >
                                       <ChevronRight className="w-4 h-4" />
                                     </button>
                                   </div>
                                 );
                               })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {loading && (
        <div className="fixed bottom-12 right-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
