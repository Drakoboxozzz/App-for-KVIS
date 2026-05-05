import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Search, 
  Zap, 
  Brain, 
  AlertCircle,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Compass,
  RotateCcw
} from 'lucide-react';
import { benchmarkService } from '../../lib/benchmarkService';
import { KVISBenchmark } from '../../types';

const BenchmarkView: React.FC = () => {
  const [benchmark, setBenchmark] = useState<KVISBenchmark | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await benchmarkService.getBenchmark();
    setBenchmark(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Activity className="w-10 h-10 text-slate-200 animate-pulse" />
        <p className="text-slate-400 font-mono text-xs uppercase tracking-widest animate-pulse">Calculating Readiness Index...</p>
      </div>
    );
  }

  const getTierColor = (tier: KVISBenchmark['tier']) => {
    switch (tier) {
      case 'kvis-ready': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'near-kvis': return 'text-purple-600 bg-purple-50 border-purple-100';
      case 'strong': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'competitive': return 'text-green-600 bg-green-50 border-green-100';
      case 'developing': return 'text-orange-600 bg-orange-50 border-orange-100';
      default: return 'text-red-600 bg-red-50 border-red-100';
    }
  };

  const getTierLabel = (tier: KVISBenchmark['tier']) => {
    switch (tier) {
      case 'kvis-ready': return '👑 Top 1% (KVIS Ready)';
      case 'near-kvis': return '🧠 Near KVIS';
      case 'strong': return '🔥 Strong Candidate';
      case 'competitive': return '👍 Competitive';
      case 'developing': return '⚠️ Developing';
      default: return '❌ Below Standard';
    }
  };

  return (
    <div className="space-y-8 pb-32">
      {/* Header Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Readiness Score */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 right-0 p-12 opacity-10">
             <Target className="w-64 h-64" />
          </div>
          
          <div className="relative z-10">
             <div className="flex items-center gap-3 mb-6">
                <div className="px-3 py-1 rounded-full border border-white/20 bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-300">
                   KVIS Readiness Index v2
                </div>
                {benchmark && (
                  <div className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getTierColor(benchmark.tier)}`}>
                    {getTierLabel(benchmark.tier)}
                  </div>
                )}
                <button 
                   onClick={loadData}
                   className="ml-auto p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white"
                   title="Recalculate Index"
                >
                   <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
             </div>
             
             <div className="flex items-baseline gap-4 mb-2">
                <h1 className="text-8xl md:text-9xl font-black font-sans leading-none italic uppercase tracking-tighter">
                   {benchmark?.readinessIndex || 0}
                </h1>
                <span className="text-slate-400 font-mono text-xl">IDX</span>
             </div>
             <p className="text-slate-400 text-sm max-w-sm mb-8 italic">
                “Your performance suggests you are currently within the <strong>{benchmark?.percentile}% percentile</strong> of competitive candidates.”
             </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 md:grid-cols-5 gap-4 mt-auto">
             {[
               { label: 'Mastery', val: benchmark?.masteryScore },
               { label: 'Exam', val: benchmark?.examScore },
               { label: 'Difficulty', val: benchmark?.difficultyScore },
               { label: 'Consistency', val: benchmark?.consistencyScore },
               { label: 'Stability', val: benchmark?.stabilityScore }
             ].map((stat, i) => (
                <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-3xl">
                   <div className="text-[10px] text-slate-400 font-mono mb-1 uppercase">{stat.label}</div>
                   <div className="text-2xl font-black tracking-tight">{stat.val}%</div>
                </div>
             ))}
          </div>
        </motion.div>

        {/* Estimation Disclaimer & Trend Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-[2.5rem] p-8 border-2 border-slate-100 flex flex-col"
        >
          <div className="flex items-center justify-between mb-8">
             <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                <Trophy className="w-6 h-6" />
             </div>
             <div className="text-right">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Growth Trend</div>
                <div className="text-green-500 font-black flex items-center justify-end">
                   +12% <ArrowUpRight className="w-4 h-4" />
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 relative overflow-hidden group">
                <div className="flex items-center gap-3 mb-2">
                   <ShieldCheck className="w-5 h-5 text-slate-900" />
                   <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">KVIS Simulation</h3>
                </div>
                <p className="text-slate-600 text-sm">
                   Based on your current metrics, you have an <span className="font-black text-slate-900 italic">82% probability</span> of passing the initial academic screening.
                </p>
             </div>

             <div className="space-y-2">
                <h3 className="font-black text-slate-900 uppercase text-[10px] tracking-widest px-1">Percentile Estimation</h3>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${100 - (benchmark?.percentile || 100)}%` }}
                    className="h-full bg-slate-900" 
                   />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                   <span>AVERAGE</span>
                   <span className="text-slate-900 font-bold uppercase">Candidate Ranking: TOP {benchmark?.percentile}%</span>
                </div>
             </div>
          </div>

          <div className="mt-auto pt-8 flex items-start gap-3 opacity-50">
             <AlertCircle className="w-4 h-4 text-slate-400" />
             <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                KRI is an AI-based simulation using internal session data. Not an official prediction of school admission results.
             </p>
          </div>
        </motion.div>
      </div>

      {/* Gap Analysis & Action Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <motion.div 
           initial={{ opacity: 0, x: -20 }}
           whileInView={{ opacity: 1, x: 0 }}
           className="bg-white rounded-[2.5rem] p-8 border-2 border-slate-100"
         >
            <div className="flex items-center gap-3 mb-8">
               <Zap className="w-6 h-6 text-orange-500 fill-orange-500" />
               <h2 className="text-2xl font-black text-slate-900 font-sans italic uppercase tracking-tighter">Weakness Gap Analysis</h2>
            </div>
            
            <div className="space-y-4">
               {benchmark?.gapAnalysis.map((gap, idx) => (
                  <div key={idx} className="p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors group">
                     <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 text-slate-900 font-black text-xs">
                              {gap.subject[0]}
                           </div>
                           <div>
                              <div className="text-sm font-black text-slate-900">{gap.subject}</div>
                               <div className="text-[10px] text-slate-400 font-mono">{gap.component}: -{gap.gap.toFixed(1)}% Gap</div>
                           </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                     </div>
                     <p className="text-sm text-slate-600 font-sans italic">“{gap.action}”</p>
                  </div>
               ))}
            </div>
         </motion.div>

         <motion.div 
           initial={{ opacity: 0, x: 20 }}
           whileInView={{ opacity: 1, x: 0 }}
           className="bg-slate-900 rounded-[2.5rem] p-8 text-white"
         >
            <div className="flex items-center gap-3 mb-8">
               <Compass className="w-6 h-6 text-white" />
               <h2 className="text-2xl font-black font-sans italic uppercase tracking-tighter">Daily Target System</h2>
            </div>

            <div className="space-y-4">
               {[
                 { title: "Complete 1 Hard Physics Subtopic", score: 85, pts: 15 },
                 { title: "Master Algebraic Equations Test", score: 70, pts: 10 },
                 { title: "Exam Mode Challenge (Set 4)", score: 90, pts: 25 }
               ].map((task, idx) => (
                  <div key={idx} className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <div className="w-6 h-6 rounded-full border-2 border-white/20 flex items-center justify-center">
                           <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                        </div>
                        <div>
                           <div className="text-sm font-bold text-white">{task.title}</div>
                           <div className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Target: ≥{task.score}% Score</div>
                        </div>
                     </div>
                     <div className="text-right">
                        <div className="text-lg font-black text-white">+{task.pts}</div>
                        <div className="text-[8px] text-blue-400 font-black uppercase tracking-widest">KRI BOOST</div>
                     </div>
                  </div>
               ))}
            </div>

            <div className="mt-8 p-6 bg-blue-600 rounded-3xl text-center">
               <p className="text-white font-black uppercase text-xs tracking-[0.2em] mb-2">Weekly Goal Progress</p>
               <div className="text-4xl font-black italic">680 / 1200</div>
               <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white w-[56%]" />
               </div>
            </div>
         </motion.div>
      </div>

      {/* Strength Comparison */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[3rem] p-12 border-2 border-slate-100"
      >
         <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
            <div className="max-w-md">
               <h2 className="text-4xl font-black text-slate-900 italic uppercase tracking-tighter mb-4 leading-none">Strength vs Competitive Average</h2>
               <p className="text-slate-500 font-sans italic text-sm">Compare your current mastery against the benchmarks of successful KVIS candidates from the past simulation data.</p>
            </div>
            <Activity className="w-24 h-24 text-slate-100" />
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Analytical Thinking', you: 88, avg: 72 },
              { label: 'Formula Recall', you: 65, avg: 78 },
              { label: 'Computation Speed', you: 92, avg: 81 },
              { label: 'Pattern Recognition', you: 78, avg: 85 }
            ].map((stat, idx) => (
               <div key={idx} className="space-y-4">
                  <div className="flex justify-between items-end">
                     <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{stat.label}</span>
                     <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Top Reach: 95</span>
                  </div>
                  <div className="space-y-1">
                     <div className="h-6 bg-slate-50 rounded-lg overflow-hidden relative border border-slate-100">
                        <div className="h-full bg-blue-500" style={{ width: `${stat.you}%` }} />
                        <div className="absolute inset-y-0 right-2 flex items-center">
                           <span className="text-[10px] font-black text-white">{stat.you}%</span>
                        </div>
                     </div>
                     <div className="h-4 bg-slate-50 rounded-lg overflow-hidden relative">
                        <div className="h-full bg-slate-200" style={{ width: `${stat.avg}%` }} />
                        <div className="absolute inset-y-0 right-2 flex items-center">
                           <span className="text-[8px] font-bold text-slate-400">AVG: {stat.avg}%</span>
                        </div>
                     </div>
                  </div>
               </div>
            ))}
         </div>
      </motion.div>
    </div>
  );
};

export default BenchmarkView;
