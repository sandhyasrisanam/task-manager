import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface AnalyticsChartsProps {
  priorityDistribution: Array<{ name: string; value: number; color: string }>;
  weeklyProductivity: Array<{ date: string; day: string; completed: number }>;
  completionStats: { completed: number; total: number };
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  priorityDistribution,
  weeklyProductivity,
  completionStats
}) => {
  // Check if priority distribution has any values
  const hasPriorityData = priorityDistribution.some(p => p.value > 0);

  // Completion percentage calculation
  const completionPercentage = completionStats.total > 0 
    ? Math.round((completionStats.completed / completionStats.total) * 100)
    : 0;

  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700 p-3 rounded-xl shadow-lg text-xs font-semibold">
          <p className="text-slate-500 dark:text-slate-400">{payload[0].payload.date}</p>
          <p className="text-primary-500 mt-1">Completed: {payload[0].value} tasks</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Weekly Productivity Area Chart */}
      <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-md rounded-3xl p-6 glass-card lg:col-span-2">
        <div className="flex flex-col mb-4">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
            Analytics
          </span>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Weekly Productivity Trend
          </h3>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyProductivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f75ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f75ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" className="opacity-20 dark:opacity-5" />
              <XAxis 
                dataKey="day" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} 
              />
              <YAxis 
                allowDecimals={false} 
                tickLine={false} 
                axisLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="completed" 
                stroke="#4f75ff" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorCompleted)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Tasks by Priority Pie Chart */}
      <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-md rounded-3xl p-6 glass-card">
        <div className="flex flex-col mb-4">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
            Segmentation
          </span>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Tasks by Priority
          </h3>
        </div>

        <div className="h-44 w-full relative flex items-center justify-center">
          {hasPriorityData ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {priorityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-xs text-slate-400 font-semibold">No priority data logged</div>
          )}

          {/* Center Completion percentage indicator */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-slate-800 dark:text-white">{completionPercentage}%</span>
            <span className="text-[9px] font-bold text-slate-400 uppercase">Complete</span>
          </div>
        </div>

        {/* Customized Legend */}
        <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
          {priorityDistribution.map((entry, index) => (
            <div key={index} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span>{entry.name}: {entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
