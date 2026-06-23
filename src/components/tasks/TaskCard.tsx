import React from 'react';
import { Calendar, Trash2, Edit3, Paperclip, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export interface TaskType {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  tags: string[];
  assignedUser?: {
    _id: string;
    name: string;
    avatar?: string;
    email: string;
  } | null;
  createdBy: {
    _id: string;
    name: string;
    avatar?: string;
    email: string;
  };
  attachments: Array<{
    name: string;
    url: string;
    uploadedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface TaskCardProps {
  task: TaskType;
  onEdit: (task: TaskType) => void;
  onDelete: (id: string) => void;
  selected: boolean;
  onSelectToggle: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  selected,
  onSelectToggle
}) => {
  const { user } = useAuth();

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';
  const displayDate = new Date(task.dueDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high':
        return 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-900/30';
      case 'medium':
        return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30';
      default:
        return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/30';
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'completed':
        return 'text-emerald-500';
      case 'in_progress':
        return 'text-primary-500';
      default:
        return 'text-slate-400';
    }
  };

  // Drag handles
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
    // Add active dragging class visually
    const element = e.currentTarget as HTMLElement;
    element.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const element = e.currentTarget as HTMLElement;
    element.style.opacity = '1';
  };

  // Delete control authorization: only owner or admin can delete
  const canDelete = user?.role === 'admin' || task.createdBy._id === user?.id;

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`group bg-white dark:bg-dark-800 border rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 relative cursor-grab active:cursor-grabbing flex flex-col gap-3 glass-card ${
        selected 
          ? 'border-primary-500 ring-2 ring-primary-500/10' 
          : 'border-slate-100 dark:border-dark-700/80 hover:border-slate-200 dark:hover:border-dark-600'
      }`}
    >
      {/* Top controls: checkbox, priority, and actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {/* Multi selection checkbox */}
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelectToggle(task._id)}
            className="w-4.5 h-4.5 rounded-lg border-slate-200 dark:border-dark-700 text-primary-500 focus:ring-primary-500 cursor-pointer focus:ring-offset-0"
          />
          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
        </div>

        {/* Hover Action icons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors"
            title="Edit task"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          
          {canDelete && (
            <button
              onClick={() => onDelete(task._id)}
              className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
              title="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Task Info Body */}
      <div>
        <h4 className={`font-bold text-sm text-slate-800 dark:text-slate-100 group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors leading-tight ${
          task.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
        }`}>
          {task.title}
        </h4>
        <p className="text-slate-400 dark:text-slate-400 text-xs font-semibold mt-1.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      </div>

      {/* Tag Badges */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {task.tags.map((tag) => (
            <span
              key={tag}
              className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700/50 text-slate-400 dark:text-slate-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Divider */}
      <hr className="border-slate-50 dark:border-dark-700/40 my-1" />

      {/* Footer Info */}
      <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
        <div className="flex items-center gap-3">
          {/* Due date calendar badge */}
          <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-rose-500 font-extrabold' : ''}`}>
            {isOverdue ? <Clock className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
            <span className={isOverdue ? 'animate-pulse' : ''}>{displayDate}</span>
          </div>

          {/* Attachments attachment badge */}
          {task.attachments.length > 0 && (
            <div className="flex items-center gap-1.5" title={`${task.attachments.length} attachments`}>
              <Paperclip className="w-3.5 h-3.5" />
              <span>{task.attachments.length}</span>
            </div>
          )}
        </div>

        {/* Assigned User Avatar preview */}
        <div>
          {task.assignedUser ? (
            <div className="flex items-center gap-1" title={`Assigned to ${task.assignedUser.name}`}>
              <img
                src={task.assignedUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                alt={task.assignedUser.name}
                className="w-5.5 h-5.5 rounded-full object-cover border border-slate-100 dark:border-dark-700 shadow-sm"
              />
            </div>
          ) : (
            <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700/50 rounded px-1.5 py-0.5">
              UNASSIGNED
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
