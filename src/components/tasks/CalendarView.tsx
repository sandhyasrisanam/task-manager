import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { TaskType } from './TaskCard';

interface CalendarViewProps {
  tasks: TaskType[];
  onEdit: (task: TaskType) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onEdit }) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get name of the month
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Get number of days in the month
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Get day of the week that the month starts on
  const firstDayIndex = new Date(year, month, 1).getDay();

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Generate calendar days array
  const generateDays = () => {
    const days = [];
    
    // Fill empty offset boxes for previous month's tail end
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }

    // Fill days of active month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const calendarDays = generateDays();

  // Check if a task is due on a specific day
  const getTasksForDay = (date: Date) => {
    return tasks.filter((task) => {
      const taskDate = new Date(task.dueDate);
      return (
        taskDate.getDate() === date.getDate() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-md rounded-3xl p-6 glass-card mt-2">
      {/* Calendar Header Controls */}
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <div className="flex items-center gap-2 text-slate-800 dark:text-white">
          <CalendarIcon className="w-5 h-5 text-primary-500" />
          <h3 className="text-lg font-bold font-sans tracking-tight">{monthName}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl border border-slate-100 dark:border-dark-700 bg-white dark:bg-dark-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl border border-slate-100 dark:border-dark-700 bg-white dark:bg-dark-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 shadow-sm"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[10px] font-black text-slate-400 uppercase tracking-wider">
        {weekDays.map((day) => (
          <div key={day} className="py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Monthly grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((date, idx) => {
          if (!date) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-[100px] bg-slate-50/20 dark:bg-dark-900/10 rounded-2xl border border-dashed border-slate-100/50 dark:border-dark-800/20"
              />
            );
          }

          const dayTasks = getTasksForDay(date);
          const isToday =
            new Date().getDate() === date.getDate() &&
            new Date().getMonth() === date.getMonth() &&
            new Date().getFullYear() === date.getFullYear();

          return (
            <div
              key={date.toISOString()}
              className={`min-h-[100px] p-2 rounded-2xl border flex flex-col gap-1.5 transition-all ${
                isToday
                  ? 'border-primary-500 bg-primary-50/10 dark:bg-primary-950/5 ring-1 ring-primary-500/10'
                  : 'border-slate-100 dark:border-dark-750 bg-slate-50/50 dark:bg-dark-900/10'
              }`}
            >
              {/* Day Number */}
              <span
                className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                  isToday
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'text-slate-700 dark:text-slate-350'
                }`}
              >
                {date.getDate()}
              </span>

              {/* Tasks plotted for day */}
              <div className="flex flex-col gap-1 overflow-y-auto no-scrollbar flex-grow max-h-[80px]">
                {dayTasks.map((task) => {
                  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';
                  let statusBg = 'bg-primary-500/10 hover:bg-primary-500/20 text-primary-600 dark:text-primary-400';
                  
                  if (task.status === 'completed') {
                    statusBg = 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 line-through';
                  } else if (isOverdue) {
                    statusBg = 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-extrabold';
                  }

                  return (
                    <button
                      key={task._id}
                      onClick={() => onEdit(task)}
                      className={`text-left text-[10px] p-1.5 rounded-lg border border-transparent font-bold truncate transition-colors flex items-center gap-1 ${statusBg}`}
                    >
                      {isOverdue && task.status !== 'completed' && <Clock className="w-2.5 h-2.5 flex-shrink-0" />}
                      <span className="truncate">{task.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
