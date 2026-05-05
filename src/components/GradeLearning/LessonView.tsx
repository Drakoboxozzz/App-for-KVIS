import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpen, Zap, CheckCircle2, ChevronRight, Loader2, Lightbulb, FileText, RotateCcw, AlertTriangle } from 'lucide-react';
import { GradeTopic, LessonContent, Subtopic } from '../../types';
import { gradeLearningService } from '../../lib/gradeLearningService';
import { auth } from '../../lib/firebase';
import { StudyService } from '../../lib/studyService';

interface LessonViewProps {
  topic: GradeTopic;
  subtopic?: Subtopic;
  recoveryNote?: string;
  onBack: () => void;
  onStartQuiz: () => void;
}

export default function LessonView({ topic, subtopic, recoveryNote, onBack, onStartQuiz }: LessonViewProps) {
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLesson() {
      setLoading(true);
      try {
        const content = await gradeLearningService.generateLesson(topic, subtopic, recoveryNote);
        setLesson(content);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadLesson();
  }, [topic, subtopic, recoveryNote]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-slate-500 font-sans animate-pulse">Structuring curriculum for {topic.title}...</p>
      </div>
    );
  }

  if (!lesson) return null;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 pb-32">
      {/* Navigation */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-bold text-sm uppercase tracking-tight"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Grade {topic.grade}
      </button>

      {/* Hero Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
           <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
             {topic.subject}
           </span>
           <span className="text-slate-400 font-mono text-xs">UNIT: {topic.id.toUpperCase()}</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 font-sans leading-tight">
          {lesson.title}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-10">
          {recoveryNote && (
            <div className="bg-orange-50 border-2 border-orange-200 p-8 rounded-3xl space-y-3 shadow-sm">
               <div className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] flex items-center gap-2">
                 <AlertTriangle className="w-3 h-3" /> Recovery Insights
               </div>
               <p className="text-orange-900 font-medium font-sans text-lg italic leading-relaxed">
                 “{recoveryNote}”
               </p>
               <div className="text-xs text-orange-600/70 font-mono">
                 AI analysis detected weak integration in your previous attempt. Reviewing the updated explanation below will clarify these specific logic gaps.
               </div>
            </div>
          )}
          {/* Explanation Section */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2 font-sans border-b-2 border-slate-100 pb-2">
              <BookOpen className="w-5 h-5 text-blue-500" /> Explanation
            </h2>
            <div className="text-lg text-slate-700 leading-relaxed font-sans prose prose-slate">
              {lesson.explanation}
            </div>
          </section>

          {/* Formulas Section */}
          <section className="bg-slate-50 rounded-3xl p-8 border border-slate-100 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 font-sans text-slate-900">
              <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" /> Key Concepts & Formulas
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lesson.formulas.map((formula, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm font-mono text-sm flex items-center gap-3">
                   <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[10px] font-black">
                     {idx + 1}
                   </div>
                   {formula}
                </div>
              ))}
            </div>
          </section>

          {/* Examples Section */}
          <section className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2 font-sans border-b-2 border-slate-100 pb-2">
              <Lightbulb className="w-5 h-5 text-orange-500" /> Worked Examples
            </h2>
            <div className="space-y-6">
              {lesson.examples.map((ex, idx) => (
                <div key={idx} className="space-y-4">
                  <div className="font-bold text-slate-900 font-sans">
                    Example {idx + 1}: <span className="font-normal text-slate-600">{ex.problem}</span>
                  </div>
                  <div className="border-l-4 border-slate-200 pl-6 py-2 space-y-3">
                    {ex.steps.map((step, sIdx) => (
                      <div key={sIdx} className="text-sm text-slate-600 font-sans flex gap-3">
                         <span className="text-slate-400 font-mono tracking-tighter shrink-0">{sIdx + 1}.</span>
                         {step}
                      </div>
                    ))}
                    <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm font-bold border border-green-100 inline-block font-sans">
                      Result: {ex.result}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <div className="sticky top-8 space-y-6">
            <div className="bg-slate-900 text-white rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden">
               <h3 className="text-xl font-black font-sans relative z-10 leading-tight">Ready to verify?</h3>
               <p className="text-slate-400 text-sm font-sans relative z-10">
                 Complete the topic quiz to demonstrate mastery.
               </p>
               <button
                 onClick={() => {
                   const userId = auth.currentUser?.uid;
                   if (userId) StudyService.handleStreak(userId);
                   onStartQuiz();
                 }}
                 className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 relative z-10"
               >
                 TAKE QUIZ <ChevronRight className="w-4 h-4" />
               </button>
               <div className="absolute top-0 right-0 p-8 opacity-5">
                 <Zap className="w-24 h-24" />
               </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
               <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Mastery Status</div>
               <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-slate-100 text-slate-500">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-bold text-slate-900 font-sans">Draft Phase</div>
               </div>
               <p className="text-[10px] text-slate-400 leading-relaxed italic">
                 “Instructional material generated via AI pedagogical core. Focused on Grade {topic.grade} standards.”
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
