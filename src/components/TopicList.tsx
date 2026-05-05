import { useStudy } from '../context/StudyContext';
import { KVIS_SUBJECTS } from '../constants';
import { motion } from 'motion/react';

export function TopicList() {
  const { mastery } = useStudy();

  return (
    <div className="space-y-16">
      <header className="mb-12">
        <h2 className="text-4xl font-black tracking-tight uppercase">Knowledge Inventory</h2>
        <p className="text-neutral-500 uppercase text-sm font-bold tracking-widest">Sectored Analysis and Decay tracking</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {Object.keys(KVIS_SUBJECTS).map((subject) => (
          <div key={subject} className="space-y-8">
            <h3 className="text-xl font-black uppercase tracking-tighter border-b-4 border-black pb-4 flex justify-between items-end">
              <span>{subject}</span>
              <span className="text-[10px] font-mono opacity-30 italic uppercase">Sector_{subject.slice(0, 3).toUpperCase()}</span>
            </h3>
            
            <div className="space-y-10">
              {mastery
                .filter((m) => m.subject === subject)
                .map((m) => {
                  const daysSince = m.lastReviewedAt 
                    ? Math.floor((Date.now() - m.lastReviewedAt.toMillis()) / (1000 * 60 * 60 * 24))
                    : '∞';
                  
                  return (
                    <div key={m.topicId} className="space-y-3 group border-b border-black/5 pb-6">
                      <div className="flex justify-between items-end">
                        <span className="text-sm font-black uppercase tracking-tight group-hover:italic transition-all">
                          {m.topicId.split('-').slice(1).join(' ').replace(/-/g, ' ')}
                        </span>
                        <div className="text-right">
                          <span className="text-[10px] font-black text-neutral-400 mr-2 uppercase tracking-[0.2em]">
                            Mastery
                          </span>
                          <span className="text-xl font-black font-mono">
                            {Math.round(m.mastery)}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="h-2 bg-neutral-100 border border-black p-0 relative overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${m.mastery}%` }}
                          className={`h-full ${m.mastery < 30 ? 'bg-red-600' : 'bg-black'}`}
                        />
                      </div>
                      
                      <div className="flex justify-between text-[8px] font-mono font-bold opacity-30 uppercase tracking-[0.2em]">
                        <span>Last Review: {daysSince}D_AGO</span>
                        <span>Decay: {m.decayRate.toFixed(1)}P/D</span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
