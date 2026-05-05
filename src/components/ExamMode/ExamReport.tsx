import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Target, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Brain,
  Lightbulb,
  Zap,
  ChevronRight
} from 'lucide-react';
import { ExamSession } from '../../types';
import { AIDisclaimer } from '../Legal/AIDisclaimer';

interface Props {
  session: ExamSession;
  onBack: () => void;
}

export default function ExamReport({ session, onBack }: Props) {
  const getSubjectColor = (subject: string) => {
    switch (subject.toLowerCase()) {
      case 'mathematics': return 'bg-blue-500';
      case 'physics': return 'bg-indigo-500';
      case 'chemistry': return 'bg-orange-500';
      case 'biology': return 'bg-green-500';
      default: return 'bg-slate-500';
    }
  };

  const getKVISLevel = (score: number) => {
    if (score >= 90) return { label: 'Elite (Top 1%)', desc: 'World-class mastery. Ready for KVIS/MWIT admission.' };
    if (score >= 80) return { label: 'KVIS Quality', desc: 'High standard. Strong candidate for competitive entry.' };
    if (score >= 70) return { label: 'Academic Advanced', desc: 'Solid competitive performance. Target is >= 80% for elite status.' };
    if (score >= 60) return { label: 'Intermediate', desc: 'Basic stability. Significant improvement needed for top schools.' };
    return { label: 'Foundation Level', desc: 'Requires intensive focus on fundamental concepts and exam strategy.' };
  };

  const level = getKVISLevel(session.totalScore);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold font-sans">Examination Report</h1>
          <p className="text-slate-500 text-sm font-sans">KVIS Entry Level Evaluation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Score Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Hero Score Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 rounded-3xl p-10 text-white relative overflow-hidden shadow-2xl"
          >
            <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 font-mono uppercase tracking-[0.2em] text-xs">Total Score</p>
                  <h2 className="text-8xl font-black font-sans leading-none mt-2">{session.totalScore}%</h2>
                </div>
                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-sm font-bold font-sans flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Estimated Level: {level.label}
                </div>
              </div>
              <p className="text-slate-400 max-w-md font-sans italic opacity-80">
                “{level.desc} Performance tracked across {Object.keys(session.subjectBreakdown).length} key science disciplines.”
              </p>
            </div>
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <CheckCircle2 className="w-64 h-64" />
            </div>
          </motion.div>

          {/* Subject Breakdown */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-6 shadow-sm">
            <h3 className="text-xl font-bold font-sans flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" /> Subject Breakdown
            </h3>
            <div className="space-y-6">
              {Object.entries(session.subjectBreakdown).map(([subject, score]) => (
                <div key={subject} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold font-sans">
                    <span className="text-slate-700">{subject}</span>
                    <span className="text-slate-900">{score}%</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      className={`h-full rounded-full ${getSubjectColor(subject)}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold font-sans">Critical Feedback</h3>
              <AIDisclaimer />
            </div>
            <div className="grid grid-cols-1 gap-4">
              {Object.values(session.results).map((res, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 hover:border-blue-200 transition-colors">
                   <div className="flex justify-between items-start">
                     <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold font-mono text-sm ${res.score >= 70 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          #{i+1}
                        </span>
                        <div className="text-sm font-bold font-sans text-slate-800">
                          Question {i+1} Review
                        </div>
                     </div>
                     <div className="text-right">
                        <div className="text-sm font-bold font-mono">{res.score}/100</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Feedback Score</div>
                     </div>
                   </div>

                   {/* Rubric Breakdown for Exam */}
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

                   <p className="text-slate-600 text-sm font-sans line-clamp-3 italic">“{res.feedback}”</p>
                   {res.mistakes.length > 0 && (
                     <div className="flex flex-wrap gap-2">
                       {res.mistakes.map((m, idx) => (
                         <span key={idx} className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded font-bold font-sans uppercase tracking-tight">
                           {m}
                         </span>
                       ))}
                     </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-6">
          <div className="bg-blue-600 text-white rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <h3 className="text-lg font-bold font-sans flex items-center gap-2">
                <Target className="w-5 h-5" /> Weak Areas
              </h3>
              <div className="space-y-3">
                {session.weakAreas.length > 0 ? (
                  session.weakAreas.map(topic => (
                    <div key={topic} className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10 text-sm font-medium font-sans">
                      {topic.split('-')[1].replace(/-/g, ' ')}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-blue-100 italic">No significant weaknesses detected. Strong performance.</p>
                )}
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-10">
              <Brain className="w-24 h-24 rotate-12" />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-6 shadow-sm">
            <h3 className="text-lg font-bold font-sans flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" /> Improvement Plan
            </h3>
            <ul className="space-y-4">
              <li className="flex gap-3 text-sm font-sans text-slate-600">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                Review model solutions for questions with score below 70.
              </li>
              <li className="flex gap-3 text-sm font-sans text-slate-600">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                Practice multi-step algebraic derivations in Brutal mode.
              </li>
              <li className="flex gap-3 text-sm font-sans text-slate-600">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                Connect weak topics to Active Recall missions.
              </li>
            </ul>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onBack}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-black transition-all"
          >
            RETURN TO DASHBOARD
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
