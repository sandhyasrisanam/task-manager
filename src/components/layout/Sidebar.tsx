import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  Calendar, 
  UserCog, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Kanban Board', icon: KanbanSquare },
    { id: 'calendar', label: 'Calendar View', icon: Calendar },
    { id: 'profile', label: 'Profile Settings', icon: UserCog }
  ];

  return (
    <aside
      className={`hidden md:flex flex-col h-screen bg-white dark:bg-dark-800 border-r border-slate-100 dark:border-dark-700 transition-all duration-300 relative z-30 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Logo */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-dark-700 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-primary-500/20 flex-shrink-0">
            <span className="text-white font-extrabold text-lg font-sans">V</span>
          </div>
          {!collapsed && (
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent font-sans">
              Vortex
            </span>
          )}
        </div>
      </div>

      {/* Collapse Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700 rounded-full w-6 h-6 flex items-center justify-center shadow-md hover:bg-slate-50 dark:hover:bg-dark-700 transition-all text-slate-400 hover:text-slate-700 dark:hover:text-white"
        aria-label="Toggle Sidebar"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Main Navigation Menu */}
      <nav className="flex-grow py-6 px-3 flex flex-col gap-2 overflow-y-auto no-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25 dark:shadow-primary-500/10'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-dark-700/50'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer Profile Box */}
      <div className="p-4 border-t border-slate-100 dark:border-dark-700 flex-shrink-0 bg-slate-50/50 dark:bg-dark-800/50">
        {!collapsed && user ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-slate-100 dark:border-dark-700"
              />
              <div className="flex-grow min-w-0">
                <p className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                <div className="flex items-center gap-1 mt-0.5 text-slate-400 dark:text-slate-400">
                  {user.role === 'admin' && <ShieldCheck className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />}
                  <span className="text-xs font-semibold capitalize tracking-wider">{user.role}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={logout}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors w-full justify-center border border-dashed border-rose-200 dark:border-rose-900/40"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="flex items-center justify-center p-3 rounded-2xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors w-full"
            title="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
