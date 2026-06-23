import React, { useState } from 'react';
import { User, ShieldCheck, Mail, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const ProfileSettings: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useNotifications();
  const [name, setName] = useState<string>(user?.name || '');
  const [avatar, setAvatar] = useState<string>(user?.avatar || '');
  const [loading, setLoading] = useState<boolean>(false);

  // List of pre-configured avatar images for easy selection
  const avatarOptions = [
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80', // Female 1
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80', // Male 1
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80', // Female 2
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80', // Male 2
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80', // Male 3
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80'  // Female 3
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setLoading(true);
    try {
      await updateProfile(name, avatar);
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto py-4">
      <div className="bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 shadow-xl rounded-3xl p-6 glass-card">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
          Profile Settings
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Avatar selector */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Select Avatar
            </span>
            
            <div className="flex items-center gap-4 flex-wrap">
              {/* Active avatar preview */}
              <img
                src={avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                alt="Profile Preview"
                className="w-16 h-16 rounded-full object-cover border-4 border-primary-500/20 shadow-md flex-shrink-0"
              />

              <div className="flex items-center gap-2.5 flex-wrap">
                {avatarOptions.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(opt)}
                    className={`relative rounded-full overflow-hidden border-2 w-11 h-11 transition-all ${
                      avatar === opt 
                        ? 'border-primary-500 scale-105 shadow-md' 
                        : 'border-transparent hover:scale-105 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <img src={opt} alt={`Option ${i}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            
            {/* Custom avatar input */}
            <div className="flex flex-col gap-1.5 mt-2">
              <span className="text-[11px] font-bold text-slate-400 pl-1">Or paste custom image URL:</span>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://example.com/avatar.png"
                className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-2 px-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-900 transition-all text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <hr className="border-slate-100 dark:border-dark-700" />

          {/* Account Details */}
          <div className="flex flex-col gap-4">
            {/* Name Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                Display Name
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 pl-11 pr-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-900 transition-all text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Email (Read-Only) */}
            <div className="flex flex-col gap-1.5 opacity-70">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="flex items-center gap-1 text-[10px] font-black text-emerald-500">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>VERIFIED</span>
                </div>
              </div>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full bg-slate-100 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 pl-11 pr-4 text-sm font-semibold cursor-not-allowed text-slate-500 dark:text-slate-400"
                />
              </div>
            </div>

            {/* Role (Read-Only) */}
            <div className="flex flex-col gap-1.5 opacity-70">
              <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                User Role Type
              </label>
              <input
                type="text"
                value={user.role.toUpperCase()}
                disabled
                className="w-full bg-slate-100 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 px-4 text-sm font-semibold cursor-not-allowed text-slate-500 dark:text-slate-400 capitalize"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full bg-primary-500 text-white font-extrabold text-sm py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-600 active:transform active:scale-[0.98] shadow-lg shadow-primary-500/20 disabled:opacity-50 transition-all duration-200"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
