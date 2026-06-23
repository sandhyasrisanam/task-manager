import React, { useState } from 'react';
import { Kanban, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import TaskCard, { TaskType } from './TaskCard';

interface KanbanBoardProps {
  tasks: TaskType[];
  onUpdateStatus: (id: string, status: 'pending' | 'in_progress' | 'completed') => Promise<void>;
  onEdit: (task: TaskType) => void;
  onDelete: (id: string) => void;
  selectedIds: string[];
  onSelectToggle: (id: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onUpdateStatus,
  onEdit,
  onDelete,
  selectedIds,
  onSelectToggle
}) => {
  // Local state to track which column is currently hovered over by a drag
  const [activeDragCol, setActiveDragCol] = useState<string | null>(null);

  const columns = [
    { id: 'pending', title: 'Pending Tasks', icon: AlertCircle, color: 'text-slate-400', border: 'border-slate-100 dark:border-dark-700/80 bg-slate-50/50 dark:bg-dark-800/10' },
    { id: 'in_progress', title: 'In Progress', icon: Clock, color: 'text-primary-500', border: 'border-primary-100/50 dark:border-primary-950/20 bg-primary-50/10 dark:bg-primary-950/5' },
    { id: 'completed', title: 'Completed', icon: CheckCircle2, color: 'text-emerald-500', border: 'border-emerald-100/50 dark:border-emerald-950/20 bg-emerald-50/10 dark:bg-emerald-950/5' }
  ];

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    if (activeDragCol !== colId) {
      setActiveDragCol(colId);
    }
  };

  const handleDragLeave = () => {
    setActiveDragCol(null);
  };

  const handleDrop = async (e: React.DragEvent, targetColId: 'pending' | 'in_progress' | 'completed') => {
    e.preventDefault();
    setActiveDragCol(null);
    const taskId = e.dataTransfer.getData('text/plain');
    
    if (!taskId) return;

    // Find the task and verify if status changed
    const task = tasks.find(t => t._id === taskId);
    if (task && task.status !== targetColId) {
      await onUpdateStatus(taskId, targetColId);
    }
  };

  const getColumnTasks = (colId: string) => {
    return tasks.filter((t) => t.status === colId);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-2">
      {columns.map((col) => {
        const Icon = col.icon;
        const colTasks = getColumnTasks(col.id);
        const isColumnActive = activeDragCol === col.id;

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id as any)}
            className={`flex flex-col rounded-3xl border p-4 transition-all duration-300 ${col.border} ${
              isColumnActive 
                ? 'ring-2 ring-primary-500/20 border-primary-500 scale-[1.01]' 
                : ''
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-4 px-1 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Icon className={`w-5 h-5 ${col.color}`} />
                <span className="font-extrabold text-sm text-slate-700 dark:text-slate-200 tracking-tight">
                  {col.title}
                </span>
              </div>
              <span className="bg-slate-100 dark:bg-dark-900 border border-slate-200/50 dark:border-dark-700/50 text-slate-500 dark:text-slate-400 text-xs font-black px-2 py-0.5 rounded-lg shadow-sm">
                {colTasks.length}
              </span>
            </div>

            {/* Column Body - Task Stack */}
            <div className="flex flex-col gap-4 overflow-y-auto kanban-column no-scrollbar pb-20">
              {colTasks.length === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-slate-100 dark:border-dark-800/80 rounded-2xl p-8 text-center min-h-[180px] bg-slate-50/20 dark:bg-transparent">
                  <Kanban className="w-8 h-8 text-slate-200 dark:text-slate-700 mb-2" />
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Drop tasks here</p>
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    selected={selectedIds.includes(task._id)}
                    onSelectToggle={onSelectToggle}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
