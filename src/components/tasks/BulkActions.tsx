import React from 'react';
import { X, CheckCircle2, AlertTriangle, Trash2, ShieldAlert } from 'lucide-react';

interface BulkActionsProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkAction: (action: 'delete' | 'status' | 'priority', value?: string) => Promise<void>;
}

export const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  onClearSelection,
  onBulkAction
}) => {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white rounded-2xl shadow-2xl py-3.5 px-6 flex items-center gap-6 z-40 border border-slate-800 animate-slide-up max-w-lg w-[calc(100%-2rem)]">
      {/* Selected indicator count */}
      <div className="flex items-center gap-3 border-r border-slate-800 pr-4">
        <button
          onClick={onClearSelection}
          className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
          title="Deselect all"
        >
          <X className="w-4 h-4" />
        </button>
        <span className="text-xs font-black tracking-tight text-slate-350">
          {selectedCount} Selected
        </span>
      </div>

      {/* Action controls */}
      <div className="flex items-center gap-2 flex-grow justify-end">
        {/* Status Dropdown */}
        <select
          onChange={async (e) => {
            if (e.target.value) {
              await onBulkAction('status', e.target.value);
              e.target.value = '';
            }
          }}
          className="bg-slate-800 border-none rounded-xl text-[10px] font-black uppercase tracking-wider py-1.5 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-200 cursor-pointer"
        >
          <option value="">Set Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        {/* Priority Dropdown */}
        <select
          onChange={async (e) => {
            if (e.target.value) {
              await onBulkAction('priority', e.target.value);
              e.target.value = '';
            }
          }}
          className="bg-slate-800 border-none rounded-xl text-[10px] font-black uppercase tracking-wider py-1.5 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-200 cursor-pointer"
        >
          <option value="">Set Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        {/* Delete Trigger */}
        <button
          onClick={() => onBulkAction('delete')}
          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-all shadow-sm flex items-center justify-center"
          title="Delete selected tasks"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Add slide-up animation CSS
const style = document.createElement('style');
style.innerHTML = `
  @keyframes slideUp {
    from {
      transform: translate(-50%, 2rem);
      opacity: 0;
    }
    to {
      transform: translate(-50%, 0);
      opacity: 1;
    }
  }
  .animate-slide-up {
    animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
`;
document.head.appendChild(style);

export default BulkActions;
