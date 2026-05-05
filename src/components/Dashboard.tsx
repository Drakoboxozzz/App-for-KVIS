import React, { useState, useEffect } from 'react';
import { useStudy } from '../context/StudyContext';
import { StudyService } from '../lib/studyService';
import { Zap, Target, TrendingUp, Flame } from 'lucide-react';
import { benchmarkService } from '../lib/benchmarkService';
import { StreakStatus } from './StreakStatus';

interface DashboardProps {
  onStartMission: (topics: string[]) => void;
}

export function Dashboard({ onStartMission }: DashboardProps) {
  const { stats, user } = useStudy();
  const [kri, setKri] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      benchmarkService.getBenchmark().then(b => b && setKri(b.readinessIndex));
    }
  }, [user]);

  const handleStartMission = async () => {
    if (!user) return;
    const topics = await StudyService.generateDailyMission(user.uid);
    onStartMission(topics);
  };

  return (
    <div className="space-y-16">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black tracking-tight uppercase">Dashboard</h2>
          <p className="text-neutral-500 uppercase text-sm font-bold tracking-widest">High-Performance Mode Active</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StreakStatus stats={stats} />
        <StatCard 
          label="KVIS Readiness Index" 
          value={kri !== null ? `${kri}` : '...'} 
          icon={<Target className="text-black" size={20} />} 
          subValue={kri && kri > 75 ? "ELITE LEVEL REACHED" : "INCREASE INTENSITY"}
        />
        <StatCard 
          label="Total Mastery" 
          value={`${Math.round(stats?.totalMastery || 0)}`} 
          icon={<TrendingUp className="text-black" size={20} />} 
          subValue="CUMULATIVE LOAD"
        />
        <StatCard 
          label="Decay Status" 
          value="ACTIVE" 
          icon={<Zap className="text-black" size={20} />} 
          subValue="PROTOCOL: STANDBY"
        />
      </div>

      <section className="border-4 border-black p-10 space-y-8 bg-white brutalist-shadow relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none uppercase text-8xl font-black italic h-full flex items-center pr-20">
          MISSION 001
        </div>
        
        <div className="space-y-4 max-w-2xl relative z-10">
          <div className="inline-block bg-black text-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.3em] mb-4">
            Directives Assigned
          </div>
          <h3 className="text-3xl font-black uppercase tracking-tighter leading-none">Execute Daily Mission</h3>
          <p className="text-sm text-neutral-600 font-medium leading-relaxed">
            System analysis complete. Optimal neural reinforcement path generated based on recent mastery fluctuations and decay patterns. 
            Expect high-intensity active recall.
          </p>
        </div>

        <button 
          onClick={handleStartMission}
          className="bg-black text-white px-12 py-6 text-sm font-black uppercase tracking-[0.4em] hover:bg-neutral-800 transition-all hover:translate-x-1 active:translate-y-1 relative z-10"
        >
          Begin Execution
        </button>
      </section>
    </div>
  );
}

function StatCard({ label, value, icon, subValue }: { label: string; value: string; icon: React.ReactNode; subValue: string }) {
  return (
    <div className="border-2 border-black p-6 bg-white space-y-6 flex flex-col justify-between hover:bg-neutral-50 transition-colors">
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.2em]">{label}</span>
        {icon}
      </div>
      <div className="space-y-1">
        <div className="text-4xl font-black tracking-tighter uppercase">{value}</div>
        <div className="text-[9px] font-bold opacity-30 uppercase tracking-[0.1em] font-mono">{subValue}</div>
      </div>
    </div>
  );
}
