/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { StudyProvider, useStudy } from './context/StudyContext';
import { Dashboard } from './components/Dashboard';
import { StudySessionView } from './components/StudySessionView';
import { TopicList } from './components/TopicList';
import { ReportView } from './components/ReportView';
import ExamMode from './components/ExamMode/ExamMode';
import GradeLearning from './components/GradeLearning/GradeLearning';
import BenchmarkView from './components/GradeLearning/BenchmarkView';
import { Settings } from './components/Settings';
import { PrivacyPolicy } from './components/Legal/PrivacyPolicy';
import { StreakStatus } from './components/StreakStatus';
import { LogIn, Info, BarChart3, BookOpen, LayoutDashboard, LogOut, Award, GraduationCap, Compass, Settings as SettingsIcon, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { user, loading, login, logout, stats } = useStudy();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'topics' | 'report' | 'session' | 'exam' | 'grade' | 'benchmark' | 'settings' | 'privacy'>('dashboard');
  const [sessionTopics, setSessionTopics] = useState<string[]>([]);
  const [kri, setKri] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      import('./lib/benchmarkService').then(({ benchmarkService }) => {
        benchmarkService.getBenchmark().then(b => b && setKri(b.readinessIndex));
      });
    }
  }, [user, activeTab]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center font-mono">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-1 bg-black animate-bounce" />
          <span className="text-xs font-bold tracking-[0.3em]">INITIALIZING SYSTEM...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 font-sans selection:bg-black selection:text-white border-[16px] border-black">
        <div className="max-w-xl w-full space-y-12">
          <div className="space-y-4 border-l-8 border-black pl-8">
            <h1 className="text-6xl font-black tracking-tighter uppercase leading-none">KVIS PREP<br/>MASTER</h1>
            <p className="text-sm font-bold opacity-60 uppercase tracking-widest leading-relaxed">
              Advanced Performance Analytics / KVIS-Prep Protocol / AI Grading Systems
            </p>
          </div>
          
          <button 
            onClick={login}
            className="w-full bg-black text-white px-8 py-6 flex items-center justify-center gap-4 hover:bg-neutral-800 transition-all brutalist-shadow"
          >
            <LogIn size={24} />
            <span className="uppercase tracking-[0.3em] text-sm font-black text-white">Authenticate with Google</span>
          </button>

          <button 
            onClick={() => setActiveTab('privacy')}
            className="w-full text-[10px] font-black uppercase text-neutral-400 hover:text-black tracking-widest flex items-center justify-center gap-2"
          >
            <ShieldCheck size={12} />
            Privacy Policy & Data Security
          </button>
          
          <div className="pt-24 text-[10px] font-mono opacity-40 uppercase tracking-[0.4em] text-center">
            Professional Grade • High Intensity • Academic Focus • Version 2.0.4
          </div>
        </div>
      </div>
    );
  }

  const startSession = (topics: string[]) => {
    setSessionTopics(topics);
    setActiveTab('session');
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white flex flex-col border-8 border-black max-w-[1600px] mx-auto overflow-hidden">
      {/* Global Header */}
      <header className="border-b-2 border-black p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter uppercase">KVIS PREP MASTER / v2.1</h1>
          <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
            Session ID: {new Date().toISOString().slice(0, 10).toUpperCase()} | AI Compliance Active
          </p>
        </div>
        <div className="flex gap-8 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right">
            <div className="text-[10px] font-bold uppercase text-neutral-400 tracking-widest">KVIS Readiness Index</div>
            <div className="text-3xl font-black">{kri !== null ? kri : '...'}%</div>
          </div>
          <StreakStatus stats={stats} isCompact />
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden h-[calc(100vh-140px)]">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r-2 border-black p-6 bg-neutral-50 flex flex-col justify-between overflow-y-auto">
          <nav className="space-y-10">
            <div>
              <h2 className="text-[10px] font-black uppercase text-neutral-400 mb-4 tracking-widest">Navigation</h2>
              <div className="space-y-1">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'DASHBOARD' },
                  { id: 'benchmark', icon: Compass, label: 'KVIS BENCHMARK' },
                  { id: 'topics', icon: BookOpen, label: 'SUBJECTS' },
                  { id: 'grade', icon: GraduationCap, label: 'GRADE LEARNING' },
                  { id: 'exam', icon: Award, label: 'KVIS EXAM MODE' },
                  { id: 'report', icon: BarChart3, label: 'WEAKNESS REPORT' },
                  { id: 'settings', icon: SettingsIcon, label: 'SETTINGS' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-3 py-3 text-xs font-bold tracking-widest transition-all border-2 ${
                      activeTab === item.id 
                        ? 'bg-black text-white border-black' 
                        : 'bg-transparent text-black border-transparent hover:border-black'
                    }`}
                  >
                    <item.icon size={14} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-[10px] font-black uppercase text-neutral-400 mb-4 tracking-widest flex items-center gap-2">
                <Info size={12} /> System Alerts
              </h2>
              <div className="space-y-3">
                <div className="border-l-4 border-black pl-3 py-1 bg-white p-2">
                  <p className="text-[10px] font-bold uppercase">Decay Protocol</p>
                  <p className="text-[9px] text-neutral-500 italic font-mono transition-colors">ACTIVE: ANALYZING...</p>
                </div>
                {stats && stats.examReadiness < 50 && (
                  <div className="border-l-4 border-black pl-3 py-1 bg-white p-2">
                    <p className="text-[10px] font-bold uppercase">Low Readiness</p>
                    <p className="text-[9px] text-red-600 italic font-mono">CRITICAL: ACTION REQ</p>
                  </div>
                )}
              </div>
            </div>
          </nav>

          <button 
            onClick={logout}
            className="mt-10 flex items-center gap-2 px-3 py-3 text-[10px] font-black opacity-30 hover:opacity-100 transition-opacity uppercase tracking-[0.2em] w-full"
          >
            <LogOut size={14} />
            Terminate Session
          </button>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 flex flex-col p-8 md:p-12 overflow-y-auto bg-white">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-5xl mx-auto w-full"
              >
                <Dashboard onStartMission={startSession} />
              </motion.div>
            )}

            {activeTab === 'benchmark' && (
              <motion.div
                key="benchmark"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-6xl mx-auto w-full"
              >
                <BenchmarkView />
              </motion.div>
            )}

            {activeTab === 'topics' && (
              <motion.div
                key="topics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-5xl mx-auto w-full"
              >
                <TopicList />
              </motion.div>
            )}

            {activeTab === 'report' && (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-5xl mx-auto w-full"
              >
                <ReportView />
              </motion.div>
            )}

            {activeTab === 'exam' && (
              <motion.div
                key="exam"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-6xl mx-auto w-full"
              >
                <ExamMode />
              </motion.div>
            )}

            {activeTab === 'grade' && (
              <motion.div
                key="grade"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-6xl mx-auto w-full"
              >
                <GradeLearning />
              </motion.div>
            )}

            {activeTab === 'session' && (
              <motion.div
                key="session"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto w-full"
              >
                <StudySessionView topics={sessionTopics} onComplete={() => setActiveTab('dashboard')} />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto w-full"
              >
                <Settings onShowPrivacy={() => setActiveTab('privacy')} />
              </motion.div>
            )}

            {activeTab === 'privacy' && (
              <motion.div
                key="privacy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-white overflow-y-auto"
              >
                <PrivacyPolicy onBack={() => user ? setActiveTab('settings') : setActiveTab('dashboard')} />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Global Footer */}
      <footer className="border-t-2 border-black p-4 flex flex-col md:flex-row justify-between text-[10px] font-mono uppercase text-neutral-400 gap-2">
        <div className="flex gap-4">
          <span>STATUS: NO_THREATS_DETECTED</span>
          <span className="opacity-20">|</span>
          <span>PROTOCOL: KVIS_004</span>
        </div>
        <div>TARGET: ELITE_ACADEMIC_PERFORMANCE</div>
        <div className="flex gap-4">
          <span>USER: {user.email?.split('@')[0].toUpperCase()}</span>
          <span className="hidden md:inline opacity-30">|</span>
          <span className="hidden md:inline">SYSTEM: ACTIVE</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <StudyProvider>
      <AppContent />
    </StudyProvider>
  );
}

