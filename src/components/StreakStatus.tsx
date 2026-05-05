import React, { useEffect, useState } from 'react';
import { Flame, Clock, Shield, AlertTriangle, Snowflake } from 'lucide-react';
import { UserStats } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface StreakStatusProps {
  stats: UserStats | null;
  className?: string;
  isCompact?: boolean;
}

export const StreakStatus: React.FC<StreakStatusProps> = ({ stats, className = "", isCompact = false }) => {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [status, setStatus] = useState<'active' | 'cooldown' | 'grace' | 'freeze' | 'broken'>('active');

  useEffect(() => {
    const timer = setInterval(() => {
      if (!stats) return;

      const now = new Date();
      const cooldownEnd = stats.cooldownEndAt?.toDate();
      const graceEnd = stats.gracePeriodEndAt?.toDate();

      if (cooldownEnd && now < cooldownEnd) {
        setStatus('cooldown');
        setTimeLeft(formatDistanceToNow(cooldownEnd, { addSuffix: false }));
      } else if (graceEnd && now <= graceEnd) {
        setStatus('grace');
        setTimeLeft(formatDistanceToNow(graceEnd, { addSuffix: false }));
      } else if (graceEnd && now > graceEnd) {
        setStatus('broken');
      } else {
        setStatus('active');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [stats]);

  if (!stats) return null;

  const getStatusConfig = () => {
    switch (status) {
      case 'cooldown':
        return {
          icon: <Clock className="text-blue-500" size={isCompact ? 16 : 20} />,
          label: 'COOLING DOWN',
          sub: `Next streak in ${timeLeft}`,
          color: 'text-blue-500'
        };
      case 'grace':
        return {
          icon: <AlertTriangle className="text-orange-500 animate-pulse" size={isCompact ? 16 : 20} />,
          label: 'GRACE PERIOD',
          sub: `Expires in ${timeLeft}`,
          color: 'text-orange-500'
        };
      case 'broken':
        return {
          icon: <AlertTriangle className="text-red-600" size={isCompact ? 16 : 20} />,
          label: 'STREAK RISK',
          sub: 'Risk of break detected',
          color: 'text-red-600'
        };
      default:
        return {
          icon: <Flame className="text-orange-600" size={isCompact ? 16 : 20} />,
          label: 'ACTIVE',
          sub: 'Streak secured',
          color: 'text-orange-600'
        };
    }
  };

  const config = getStatusConfig();

  if (isCompact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {config.icon}
        <div className="text-right">
          <div className="text-[10px] font-bold uppercase text-neutral-400 tracking-widest">{config.label}</div>
          <div className="text-2xl font-black">{stats.streak}<span className="text-xs">D</span></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`border-2 border-black p-6 bg-white space-y-4 hover:bg-neutral-50 transition-colors ${className}`}>
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.2em]">Knowledge Streak</span>
        <Flame className={status === 'cooldown' ? 'text-blue-400' : 'text-orange-600'} size={20} />
      </div>
      
      <div className="flex items-baseline gap-2">
        <div className="text-5xl font-black tracking-tighter uppercase">{stats.streak}D</div>
        <div className={`text-[10px] font-black uppercase tracking-widest ${config.color}`}>{config.label}</div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest opacity-60">
          {config.icon}
          {config.sub}
        </div>
        
        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest opacity-60">
          <Snowflake className="text-blue-300" size={14} />
          {stats.streakFreezes} FREEZES AVAILABLE
        </div>
      </div>

      {status === 'grace' && (
        <div className="bg-orange-50 p-3 border-l-4 border-orange-500">
           <p className="text-[9px] font-bold text-orange-800 uppercase tracking-widest">
             CRITICAL: Complete activity now to preserve your streak!
           </p>
        </div>
      )}
    </div>
  );
};
