import React from 'react';
import { 
  PlusCircle, 
  FileEdit, 
  Trash2, 
  RefreshCw,
  User
} from 'lucide-react';

export interface Activity {
  _id: string;
  userId: {
    name: string;
    avatar?: string;
    email: string;
  };
  taskId?: {
    title: string;
    status: string;
  } | null;
  action: 'created' | 'updated' | 'deleted' | 'status_changed';
  details: string;
  createdAt: string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <PlusCircle className="w-4 h-4 text-emerald-500" />;
      case 'updated':
        return <FileEdit className="w-4 h-4 text-primary-500" />;
      case 'deleted':
        return <Trash2 className="w-4 h-4 text-rose-500" />;
      case 'status_changed':
        return <RefreshCw className="w-4 h-4 text-amber-500" />;
      default:
        return <User className="w-4 h-4 text-slate-500" />;
    }
  };

  const getActionBg = (action: string) => {
    switch (action) {
      case 'created':
        return 'bg-emerald-50 dark:bg-emerald-950/20';
      case 'updated':
        return 'bg-primary-50 dark:bg-primary-950/20';
      case 'deleted':
        return 'bg-rose-50 dark:bg-rose-950/20';
      case 'status_changed':
        return 'bg-amber-50 dark:bg-amber-950/20';
      default:
        return 'bg-slate-50 dark:bg-dark-700';
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-md rounded-3xl p-6 glass-card">
      <div className="flex flex-col mb-4">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
          Audit Log
        </span>
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
          Team Activity Feed
        </h3>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto max-h-[300px] pr-1 no-scrollbar">
        {activities.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 font-semibold">
            No activities recorded yet
          </div>
        ) : (
          activities.map((item) => (
            <div key={item._id} className="flex gap-3 text-xs items-start">
              {/* User Avatar */}
              <img
                src={item.userId.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                alt={item.userId.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-100 dark:border-dark-700 flex-shrink-0"
              />

              <div className="flex-grow min-w-0">
                {/* Description */}
                <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">
                    {item.userId.name}
                  </span>{' '}
                  {item.details}
                </p>
                {/* Time */}
                <span className="text-[10px] text-slate-400 font-bold block mt-1">
                  {formatTime(item.createdAt)}
                </span>
              </div>

              {/* Action Badge */}
              <div className={`p-2 rounded-xl flex-shrink-0 flex items-center justify-center ${getActionBg(item.action)}`}>
                {getActionIcon(item.action)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
