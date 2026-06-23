import React, { useState } from 'react';
import { Mail, Lock, LogIn, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LoginProps {
  onToggleView: (view: 'register' | 'forgot') => void;
}

export const Login: React.FC<LoginProps> = ({ onToggleView }) => {
  const { login, error, clearError } = useAuth();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-white dark:bg-dark-800 rounded-3xl border border-slate-100 dark:border-dark-700/80 shadow-2xl glass-card flex flex-col">
      {/* Brand logo / header */}
      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-3">
          <span className="text-white font-extrabold text-2xl font-sans">V</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white font-sans tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-slate-400 font-semibold mt-1">
          Access your collaborative team dashboard
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/40 text-rose-500 dark:text-rose-400 text-xs font-bold rounded-2xl flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Email Input */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
            Email Address
          </label>
          <div className="relative flex items-center">
            <Mail className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) clearError();
              }}
              required
              placeholder="e.g. alice@vortex.com"
              className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-900 transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center px-1">
            <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Password
            </label>
            <button
              type="button"
              onClick={() => onToggleView('forgot')}
              className="text-xs font-bold text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 hover:underline"
            >
              Forgot?
            </button>
          </div>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) clearError();
              }}
              required
              placeholder="••••••••"
              className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-900 transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full bg-primary-500 text-white font-extrabold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-600 active:transform active:scale-[0.98] shadow-lg shadow-primary-500/20 disabled:opacity-50 transition-all duration-200"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Log in to Vortex</span>
              <LogIn className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Switch View Toggle */}
      <div className="mt-8 text-center border-t border-slate-100 dark:border-dark-700 pt-6">
        <span className="text-xs text-slate-400 font-semibold">New to Vortex? </span>
        <button
          onClick={() => onToggleView('register')}
          className="text-xs font-bold text-primary-500 hover:text-primary-600 hover:underline inline-flex items-center gap-0.5"
        >
          <span>Create an account</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Login;
