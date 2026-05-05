import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  History, 
  Award, 
  Zap, 
  Clock, 
  ChevronRight, 
  Target,
  AlertCircle
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';
import { examService } from '../../lib/examService';
import { ExamSession, ExamType } from '../../types';
import ExamSessionComponent from './ExamSession';
import ExamReport from './ExamReport';

export default function ExamMode() {
  const { user } = useStudy();
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [completedSession, setCompletedSession] = useState<ExamSession | null>(null);
  const [isBrutal, setIsBrutal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await examService.seedQuestions();
      const history = await examService.getHistory(user.uid);
      setSessions(history);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startExam = async (type: ExamType) => {
    setLoading(true);
    try {
      const id = await examService.createSession(type, isBrutal);
      setActiveSessionId(id);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onExamComplete = (session: ExamSession) => {
    setActiveSessionId(null);
    setCompletedSession(session);
    loadHistory();
  };

  if (activeSessionId) {
    return <ExamSessionComponent sessionId={activeSessionId} onComplete={onExamComplete} />;
  }

  if (completedSession) {
    return <ExamReport session={completedSession} onBack={() => setCompletedSession(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">KVIS Exam Mode</h1>
          <p className="text-slate-500 mt-1">High-difficulty simulation for elite science school entrance.</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-100 p-1 rounded-full border border-slate-200">
          <button 
            onClick={() => setIsBrutal(false)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!isBrutal ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
          >
            Standard
          </button>
          <button 
            onClick={() => setIsBrutal(true)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${isBrutal ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500'}`}
          >
            Brutal Mode
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Action Cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startExam(ExamType.FULL)}
              className={`p-8 rounded-2xl border text-left space-y-4 transition-colors ${
                isBrutal 
                ? 'bg-slate-900 border-slate-800 text-white' 
                : 'bg-white border-slate-200 hover:border-blue-500 shadow-sm'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isBrutal ? 'bg-red-600' : 'bg-blue-600'}`}>
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Full Exam</h3>
                <p className={isBrutal ? 'text-slate-400' : 'text-slate-500'}>
                  90 minutes. 10 advanced problems. Full AI subject evaluation.
                </p>
              </div>
              <div className="flex items-center text-sm font-medium">
                Start Session <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startExam(ExamType.MINI)}
              className="p-8 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 shadow-sm text-left space-y-4 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-sans">Mini Sprint</h3>
                <p className="text-slate-500 font-sans">
                  20 minutes. 3 targeted problems. Perfect for quick evaluation.
                </p>
              </div>
              <div className="flex items-center text-sm font-medium text-blue-600">
                Start Sprint <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.button>
          </div>

          {/* History List */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-bottom border-slate-100 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <History className="w-4 h-4" /> Past Results
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {sessions.length === 0 ? (
                <div className="p-8 text-center text-slate-500 font-sans">
                  No exam history yet. Challenge yourself with a session!
                </div>
              ) : (
                sessions.map((session) => (
                  <div key={session.id} className="p-4 hover:bg-slate-50 flex items-center justify-between group transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        session.isBrutal ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {session.type === ExamType.FULL ? <Award className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="font-bold flex items-center gap-2 font-sans">
                          {session.type === ExamType.FULL ? 'Full Exam' : 'Mini Sprint'}
                          {session.isBrutal && <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-black tracking-tighter">BRUTAL</span>}
                        </div>
                        <div className="text-xs text-slate-500 font-sans">
                          {session.startTime.toDate().toLocaleDateString()} • {session.isBrutal ? 'Brutal' : 'Standard'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="font-mono text-lg font-bold">{session.totalScore}%</div>
                        <div className="text-[10px] text-slate-400 font-mono tracking-tighter">SCORE</div>
                      </div>
                      <button 
                        onClick={() => setCompletedSession(session)}
                        className="p-2 rounded-lg hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all"
                      >
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Performance */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-24 h-24" />
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-400 text-sm font-mono uppercase tracking-widest">KVIS Readiness</p>
              <h2 className="text-5xl font-black font-sans leading-none">
                {sessions.length > 0 ? sessions[0].estimatedLevel : 0}%
              </h2>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-800">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Target Range</span>
                <span className="font-bold">75%+</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                  style={{ width: `${sessions.length > 0 ? sessions[0].estimatedLevel : 0}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 italic">
                “Evaluation based on consistency and difficulty scaling.”
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <Target className="w-4 h-4 text-red-500" /> Focus Needed
            </h3>
            <div className="space-y-3">
              {sessions.length > 0 && sessions[0].weakAreas.length > 0 ? (
                sessions[0].weakAreas.map(topic => (
                  <div key={topic} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100 font-sans">
                    <AlertCircle className="w-4 h-4 text-slate-400" />
                    {topic.split('-')[1].replace(/-/g, ' ')}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 font-sans">Complete an exam to see targeted weak areas.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
