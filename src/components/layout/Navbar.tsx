import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Check, 
  Menu, 
  ShieldAlert,
  Inbox,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications, Notification } from '../../context/NotificationContext';
import ThemeToggle from '../common/ThemeToggle';

interface NavbarProps {
  currentTab: string;
  onSearchChange: (query: string) => void;
  searchQuery: string;
  setMobileMenuOpen?: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentTab, 
  onSearchChange, 
  searchQuery,
  setMobileMenuOpen
}) => {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Format headers
  const getTabTitle = () => {
    switch (currentTab) {
      case 'dashboard':
        return 'Overview Dashboard';
      case 'tasks':
        return 'Project Workspace';
      case 'calendar':
        return 'Task Calendar';
      case 'profile':
        return 'Account Settings';
      default:
        return 'Vortex Workspace';
    }
  };

  // Simple relative time helper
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
    <header className="h-16 border-b border-slate-100 dark:border-dark-700 bg-white/70 dark:bg-dark-800/70 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger menu */}
        <button
          onClick={() => setMobileMenuOpen && setMobileMenuOpen(true)}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-700 md:hidden text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          aria-label="Open Mobile Drawer"
        >
          <Menu className="w-5.5 h-5.5" />
        </button>
        
        <h2 className="font-extrabold text-lg sm:text-xl text-slate-800 dark:text-slate-100 font-sans tracking-tight">
          {getTabTitle()}
        </h2>
      </div>

      {/* Center Search bar (for dashboards/kanbans) */}
      <div className="hidden sm:flex items-center max-w-xs w-full relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search items..."
          className="w-full bg-slate-50 hover:bg-slate-100/70 dark:bg-dark-900 dark:hover:bg-dark-900/70 border border-slate-100 dark:border-dark-700 rounded-xl py-2 pl-9 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-900 transition-all text-slate-700 dark:text-slate-200 placeholder-slate-400"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        <ThemeToggle />

        {/* Notification bell dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-dark-800 transition-all duration-200 relative focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Open notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-primary-500 text-white rounded-full text-[10px] font-black h-4 w-4 flex items-center justify-center border-2 border-white dark:border-dark-800 shadow-md">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown Card */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-dark-700 shadow-2xl z-50 glass-card p-4 flex flex-col max-h-[420px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-dark-700 flex-shrink-0">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Inbox Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 text-[11px] font-bold text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 hover:underline"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Clear all</span>
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="overflow-y-auto py-2 flex-grow no-scrollbar flex flex-col gap-1.5 min-h-[150px]">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Inbox className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-xs text-slate-400 font-medium">Your inbox is clean</p>
                  </div>
                ) : (
                  notifications.map((item: Notification) => (
                    <button
                      key={item._id}
                      onClick={() => {
                        if (!item.readStatus) markAsRead(item._id);
                      }}
                      className={`text-left p-3 rounded-xl border transition-all text-xs flex flex-col gap-1 ${
                        item.readStatus
                          ? 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-dark-700/30'
                          : 'bg-primary-50/50 dark:bg-primary-950/10 border-primary-100/30 dark:border-primary-950/20 hover:bg-primary-50 dark:hover:bg-primary-950/20'
                      }`}
                    >
                      <span className="font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                        {item.message}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium mt-0.5">
                        {formatTime(item.createdAt)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Mini Profile */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-100 dark:border-dark-700">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-dark-600"
            />
            <span className="hidden md:block text-xs font-bold text-slate-700 dark:text-slate-300 max-w-[80px] truncate">
              {user.name.split(' ')[0]}
            </span>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
