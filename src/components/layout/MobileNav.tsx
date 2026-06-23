import React from 'react';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  Calendar, 
  UserCog,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface MobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'tasks', label: 'Kanban', icon: KanbanSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'profile', label: 'Account', icon: UserCog }
  ];

  if (!user) return null;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-dark-800 border-t border-slate-100 dark:border-dark-700/80 z-40 px-6 flex items-center justify-between shadow-[0_-4px_24px_rgba(0,0,0,0.04)] glass-card">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => setCurrentTab(item.id)}
            className={`flex flex-col items-center justify-center gap-1.5 flex-1 py-1 transition-all ${
              isActive 
                ? 'text-primary-500 font-bold' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-semibold">{item.label}</span>
          </button>
        );
      })}
      
      {/* Mini Logout on mobile nav */}
      <button
        onClick={logout}
        className="flex flex-col items-center justify-center gap-1.5 flex-1 py-1 text-rose-400 hover:text-rose-600"
        title="Log out"
      >
        <LogOut className="w-5 h-5" />
        <span className="text-[10px] font-semibold">Exit</span>
      </button>
    </nav>
  );
};

export default MobileNav;
