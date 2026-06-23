import React, { useState } from 'react';
import { Mail, HelpCircle, Loader2, ArrowLeft, Send } from 'lucide-react';
import api from '../../services/api';

interface ForgotPasswordProps {
  onToggleView: (view: 'login') => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onToggleView }) => {
  const [email, setEmail] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await api.post('/auth/forgot-password', { email });
      if (response.data.success) {
        setSuccessMsg(response.data.message || 'Recovery email sent! Check console logs.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-white dark:bg-dark-800 rounded-3xl border border-slate-100 dark:border-dark-700/80 shadow-2xl glass-card flex flex-col">
      {/* Back button */}
      <button
        onClick={() => onToggleView('login')}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-6 transition-colors self-start"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to login</span>
      </button>

      {/* Header */}
      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-amber-500 flex items-center justify-center mb-3">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white font-sans tracking-tight">
          Recover Password
        </h1>
        <p className="text-sm text-slate-400 font-semibold mt-1">
          Enter email to print reset instructions to the terminal console
        </p>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-2xl">
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/40 text-rose-500 dark:text-rose-400 text-xs font-bold rounded-2xl">
          <span>{errorMsg}</span>
        </div>
      )}

      {!successMsg && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="e.g. alice@vortex.com"
                className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-900 transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full bg-primary-500 text-white font-extrabold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-600 active:transform active:scale-[0.98] shadow-lg shadow-primary-500/20 disabled:opacity-50 transition-all duration-200"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Send recovery link</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
