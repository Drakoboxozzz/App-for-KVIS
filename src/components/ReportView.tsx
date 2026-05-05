import { useStudy } from '../context/StudyContext';
import { AlertCircle, TrendingDown, Target, BrainCircuit } from 'lucide-react';

export function ReportView() {
  const { mastery } = useStudy();

  const weakTopics = [...mastery]
    .filter(m => m.mastery > 0 && m.mastery < 50)
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 5);

  const highestMistakes = [...mastery]
    .filter(m => m.mistakeCount > 0)
    .sort((a, b) => b.mistakeCount - a.mistakeCount)
    .slice(0, 5);

  const neglectedTopics = [...mastery]
    .filter(m => m.lastReviewedAt)
    .sort((a, b) => {
      const aTime = a.lastReviewedAt?.toMillis() || 0;
      const bTime = b.lastReviewedAt?.toMillis() || 0;
      return aTime - bTime;
    })
    .slice(0, 5);

  return (
    <div className="space-y-16">
      <header className="mb-12">
        <h2 className="text-4xl font-black tracking-tight uppercase">Weakness Analysis</h2>
        <p className="text-neutral-500 uppercase text-sm font-bold tracking-widest">Diagnostic data and system vulnerabilities</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <ReportCard 
          title="Critical Gaps" 
          description="Lowest mastery detected in sector"
          icon={<AlertCircle className="text-red-700" size={20} />}
          items={weakTopics.map(m => ({ 
            label: m.topicId.split('-').slice(1).join(' '), 
            value: `${Math.round(m.mastery)}%` 
          }))}
        />
        
        <ReportCard 
          title="Mistake Patterns" 
          description="Frequent recall failures"
          icon={<Target className="text-black" size={20} />}
          items={highestMistakes.map(m => ({ 
            label: m.topicId.split('-').slice(1).join(' '), 
            value: `${m.mistakeCount} ERR` 
          }))}
        />

        <ReportCard 
          title="Neglected Sectors" 
          description="High risk of neuro-decay"
          icon={<TrendingDown className="text-amber-700" size={20} />}
          items={neglectedTopics.map(m => {
            const days = Math.floor((Date.now() - (m.lastReviewedAt?.toMillis() || 0)) / (1000 * 60 * 60 * 24));
            return { 
              label: m.topicId.split('-').slice(1).join(' '), 
              value: `${days}D_SIL` 
            };
          })}
        />
      </div>

      <div className="border-4 border-black bg-white p-10 space-y-8 brutalist-shadow">
        <div className="flex items-center gap-3">
          <BrainCircuit size={24} />
          <h3 className="text-2xl font-black uppercase italic tracking-tight underline underline-offset-8">Diagnostic Summary</h3>
        </div>
        <p className="text-sm font-medium text-neutral-600 max-w-3xl leading-relaxed">
          The system indicates that your cognitive load is currently concentrated in {mastery.filter(m => m.mastery > 70).length} stable sectors. 
          Remaining sectors require immediate intervention. Failure to act will result in accelerated decay coefficients. 
        </p>
        <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-12">
          <div className="space-y-2">
            <div className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Mastery Ratio</div>
            <div className="text-4xl font-black font-mono">
              {Math.round((mastery.filter(m => m.mastery > 80).length / (mastery.length || 1)) * 100)}%
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em]">Total Errors</div>
            <div className="text-4xl font-black font-mono">
              {mastery.reduce((acc, m) => acc + m.mistakeCount, 0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportCard({ title, description, icon, items }: { title: string, description: string, icon: React.ReactNode, items: { label: string, value: string }[] }) {
  return (
    <div className="border-2 border-black p-8 bg-white space-y-8 hover:bg-neutral-50 transition-colors">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black uppercase italic tracking-tighter">{title}</h3>
          {icon}
        </div>
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">{description}</p>
      </div>

      <div className="space-y-4">
        {items.length > 0 ? items.map((item, i) => (
          <div key={i} className="flex justify-between items-end border-b-2 border-black/5 pb-2">
            <span className="text-[10px] font-black uppercase tracking-widest truncate pr-4">{item.label}</span>
            <span className="text-lg font-black font-mono text-right shrink-0">{item.value}</span>
          </div>
        )) : (
          <div className="text-[10px] italic font-mono opacity-20 uppercase tracking-[0.4em] py-12 text-center border-4 border-dashed border-black/5">
            // No Data Found
          </div>
        )}
      </div>
    </div>
  );
}
