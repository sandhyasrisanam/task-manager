import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'card' | 'circle' | 'list';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'text' }) => {
  const baseClass = 'bg-slate-200 dark:bg-dark-800 animate-pulse rounded';

  if (variant === 'circle') {
    return <div className={`${baseClass} rounded-full ${className}`} />;
  }

  if (variant === 'card') {
    return (
      <div className={`p-5 rounded-2xl border border-slate-100 dark:border-dark-800 ${baseClass} ${className}`}>
        <div className="h-4 bg-slate-300 dark:bg-dark-700 w-1/3 rounded mb-4" />
        <div className="h-6 bg-slate-300 dark:bg-dark-700 w-2/3 rounded mb-3" />
        <div className="h-4 bg-slate-300 dark:bg-dark-700 w-full rounded mb-2" />
        <div className="h-4 bg-slate-300 dark:bg-dark-700 w-3/4 rounded" />
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className={`flex flex-col gap-3 ${className}`}>
        {[1, 2, 3].map((i) => (
          <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-800`}>
            <div className="w-10 h-10 bg-slate-200 dark:bg-dark-700 rounded-full animate-pulse" />
            <div className="flex-1">
              <div className="h-4 bg-slate-200 dark:bg-dark-700 w-1/4 rounded mb-2 animate-pulse" />
              <div className="h-3 bg-slate-200 dark:bg-dark-700 w-1/2 rounded animate-pulse" />
            </div>
            <div className="w-12 h-6 bg-slate-200 dark:bg-dark-700 rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return <div className={`${baseClass} h-4 w-full ${className}`} />;
};

export default Skeleton;
