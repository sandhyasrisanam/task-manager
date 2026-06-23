import React from 'react';
import { Filter, X, ArrowDownAZ, AlertCircle, User as UserIcon } from 'lucide-react';
import { UserProfile } from '../../context/AuthContext';

export interface FilterState {
  status: string;
  priority: string;
  sortBy: string;
  assignedUser: string;
  tag: string;
}

interface FilterBarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  usersList: UserProfile[];
  availableTags: string[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  setFilters,
  usersList,
  availableTags
}) => {
  const handleReset = () => {
    setFilters({
      status: '',
      priority: '',
      sortBy: 'newest',
      assignedUser: '',
      tag: ''
    });
  };

  const updateFilter = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-sm rounded-3xl p-4 flex flex-col gap-4 glass-card">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Filter className="w-4 h-4 text-primary-500" />
          <span className="font-extrabold text-sm tracking-tight">Advanced Filters</span>
        </div>
        
        {/* Reset Filters button */}
        {(filters.status || filters.priority || filters.assignedUser || filters.tag || filters.sortBy !== 'newest') && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-[11px] font-black text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Status Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase pl-1">Status</label>
          <select
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
            className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-600 dark:text-slate-300"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase pl-1">Priority</label>
          <select
            value={filters.priority}
            onChange={(e) => updateFilter('priority', e.target.value)}
            className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-600 dark:text-slate-300"
          >
            <option value="">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        {/* Assigned User Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase pl-1">Assignee</label>
          <select
            value={filters.assignedUser}
            onChange={(e) => updateFilter('assignedUser', e.target.value)}
            className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-600 dark:text-slate-300"
          >
            <option value="">All Assignees</option>
            <option value="null">Unassigned</option>
            {usersList.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        {/* Tags Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase pl-1">Tags</label>
          <select
            value={filters.tag}
            onChange={(e) => updateFilter('tag', e.target.value)}
            className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-600 dark:text-slate-300"
          >
            <option value="">All Tags</option>
            {availableTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By Filter */}
        <div className="flex flex-col gap-1.5 col-span-2 md:col-span-1">
          <label className="text-[10px] font-black text-slate-400 uppercase pl-1">Sort Order</label>
          <select
            value={filters.sortBy}
            onChange={(e) => updateFilter('sortBy', e.target.value)}
            className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-600 dark:text-slate-300"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
