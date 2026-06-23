import React from 'react';
import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useNotifications, ToastMessage } from '../../context/NotificationContext';

export const Toast: React.FC = () => {
  const { toasts, removeToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => {
        const { id, message, type } = toast;

        // Styles based on toast type
        let bgStyle = 'bg-white dark:bg-dark-800 border-l-4 border-primary-500';
        let textStyle = 'text-slate-800 dark:text-slate-200';
        let Icon = Info;

        if (type === 'success') {
          bgStyle = 'bg-white dark:bg-dark-800 border-l-4 border-emerald-500';
          Icon = CheckCircle;
        } else if (type === 'warning') {
          bgStyle = 'bg-white dark:bg-dark-800 border-l-4 border-amber-500';
          Icon = AlertTriangle;
        } else if (type === 'error') {
          bgStyle = 'bg-white dark:bg-dark-800 border-l-4 border-rose-500';
          Icon = XCircle;
        }

        return (
          <div
            key={id}
            className={`flex items-center justify-between p-4 rounded-xl shadow-lg border border-slate-100 dark:border-dark-700 animate-slide-in ${bgStyle} glass-card`}
            role="alert"
          >
            <div className="flex items-center gap-3">
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  type === 'success'
                    ? 'text-emerald-500'
                    : type === 'warning'
                    ? 'text-amber-500'
                    : type === 'error'
                    ? 'text-rose-500'
                    : 'text-primary-500'
                }`}
              />
              <p className={`text-sm font-medium ${textStyle}`}>{message}</p>
            </div>
            <button
              onClick={() => removeToast(id)}
              className="ml-4 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

// Add slide-in animation classes if not already compiled by Tailwind
const style = document.createElement('style');
style.innerHTML = `
  @keyframes slideIn {
    from {
      transform: translateY(1rem);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
  .animate-slide-in {
    animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
`;
document.head.appendChild(style);

export default Toast;
