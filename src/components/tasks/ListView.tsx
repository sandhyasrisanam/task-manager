import React from 'react';
import { Calendar, AlertTriangle, Paperclip, ChevronLeft, ChevronRight, Edit3, Trash2 } from 'lucide-react';
import { TaskType } from './TaskCard';
import { useAuth } from '../../context/AuthContext';

interface ListViewProps {
  tasks: TaskType[];
  onEdit: (task: TaskType) => void;
  onDelete: (id: string) => void;
  selectedIds: string[];
  onSelectToggle: (id: string) => void;
  onSelectAllToggle: (tasksOnPage: TaskType[]) => void;
  pagination: {
    totalTasks: number;
    totalPages: number;
    currentPage: number;
  };
  onPageChange: (page: number) => void;
}

export const ListView: React.FC<ListViewProps> = ({
  tasks,
  onEdit,
  onDelete,
  selectedIds,
  onSelectToggle,
  onSelectAllToggle,
  pagination,
  onPageChange
}) => {
  const { user } = useAuth();
  
  const allSelected = tasks.length > 0 && tasks.every(t => selectedIds.includes(t._id));

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'high':
        return 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200/30';
      case 'medium':
        return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200/30';
      default:
        return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/30';
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'completed':
        return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/10 border-emerald-200/20';
      case 'in_progress':
        return 'text-primary-500 bg-primary-50 dark:bg-primary-950/10 border-primary-200/20';
      default:
        return 'text-slate-500 bg-slate-50 dark:bg-dark-900 border-slate-200/30';
    }
  };

  return (
    <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-md rounded-3xl overflow-hidden glass-card flex flex-col mt-2">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-dark-700/80 bg-slate-50/50 dark:bg-dark-800/20 text-[10px] font-black text-slate-400 uppercase tracking-wider">
              <th className="py-4 px-6 w-12">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAllToggle(tasks)}
                  className="w-4.5 h-4.5 rounded-lg border-slate-200 dark:border-dark-700 text-primary-500 focus:ring-primary-500 cursor-pointer focus:ring-offset-0"
                />
              </th>
              <th className="py-4 px-4">Task Name</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4">Priority</th>
              <th className="py-4 px-4">Assignee</th>
              <th className="py-4 px-4">Due Date</th>
              <th className="py-4 px-4">Tags</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-dark-700/40 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-bold uppercase tracking-wider">
                  No tasks found matches your filter criteria
                </td>
              </tr>
            ) : (
              tasks.map((task) => {
                const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';
                const canDelete = user?.role === 'admin' || task.createdBy._id === user?.id;

                return (
                  <tr
                    key={task._id}
                    className={`hover:bg-slate-50/50 dark:hover:bg-dark-700/20 transition-colors ${
                      selectedIds.includes(task._id) ? 'bg-primary-50/20 dark:bg-primary-950/5' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-3 px-6">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(task._id)}
                        onChange={() => onSelectToggle(task._id)}
                        className="w-4.5 h-4.5 rounded-lg border-slate-200 dark:border-dark-700 text-primary-500 focus:ring-primary-500 cursor-pointer focus:ring-offset-0"
                      />
                    </td>

                    {/* Title */}
                    <td className="py-3 px-4 max-w-xs truncate">
                      <span className={`font-bold text-slate-800 dark:text-slate-200 block truncate ${
                        task.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                      }`}>
                        {task.title}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate mt-0.5 max-w-[200px]">
                        {task.description}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${getStatusBadge(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-lg border text-[9px] font-black uppercase tracking-wider ${getPriorityBadge(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>

                    {/* Assignee */}
                    <td className="py-3 px-4">
                      {task.assignedUser ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={task.assignedUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                            alt={task.assignedUser.name}
                            className="w-6 h-6 rounded-full object-cover border border-slate-100 dark:border-dark-700 shadow-sm"
                          />
                          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            {task.assignedUser.name.split(' ')[0]}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Unassigned</span>
                      )}
                    </td>

                    {/* Due Date */}
                    <td className="py-3 px-4">
                      <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-rose-500 font-extrabold animate-pulse' : ''}`}>
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {new Date(task.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Tags */}
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[150px]">
                        {task.tags.map(t => (
                          <span key={t} className="text-[9px] font-bold text-slate-400 dark:text-slate-400 bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700/50 rounded px-1.5 py-0.5">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        
                        {canDelete && (
                          <button
                            onClick={() => onDelete(task._id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination.totalPages > 1 && (
        <div className="py-4 px-6 border-t border-slate-100 dark:border-dark-700 flex items-center justify-between bg-slate-50/30 dark:bg-dark-800/10 flex-shrink-0">
          <span className="text-xs text-slate-400 font-bold">
            Showing Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalTasks} total tasks)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="p-2 rounded-xl border border-slate-100 dark:border-dark-700 bg-white dark:bg-dark-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-40 transition-colors shadow-sm disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="p-2 rounded-xl border border-slate-100 dark:border-dark-700 bg-white dark:bg-dark-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-40 transition-colors shadow-sm disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListView;
