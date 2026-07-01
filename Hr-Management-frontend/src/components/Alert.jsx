import React from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

const Alert = ({ type = 'info', message, onClose }) => {
  const styles = {
    success: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30',
    error: 'bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-400 border-red-200 dark:border-red-900/30',
    warning: 'bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-900/30',
    info: 'bg-sky-50 dark:bg-sky-950/20 text-sky-800 dark:text-sky-400 border-sky-200 dark:border-sky-900/30',
  };

  const Icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
  };

  const Icon = Icons[type] || Info;

  if (!message) return null;

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm font-medium transition-colors ${styles[type]}`}>
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <div className="flex-1 text-left">{message}</div>
      {onClose && (
        <button 
          onClick={onClose}
          className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/5 text-current"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default Alert;
