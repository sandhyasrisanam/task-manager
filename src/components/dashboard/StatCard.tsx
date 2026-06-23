import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  colorClass: string; // Tailwind colors (e.g. 'text-indigo-500 bg-indigo-50')
  description?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  colorClass,
  description
}) => {
  return (
    <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-md rounded-3xl p-5 flex items-center justify-between transition-all duration-300 hover:shadow-xl hover:translate-y-[-2px] glass-card relative overflow-hidden group">
      {/* Decorative background pulse on hover */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-slate-500/5 group-hover:scale-150 transition-transform duration-500" />
      
      <div className="flex-grow min-w-0">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block mb-1">
          {title}
        </span>
        <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white font-sans tracking-tight leading-none">
          {value}
        </h3>
        {description && (
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 block mt-2">
            {description}
          </span>
        )}
      </div>

      <div className={`p-3.5 rounded-2xl flex-shrink-0 flex items-center justify-center transition-transform group-hover:scale-115 ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};

export default StatCard;
