import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function StatusNotice({ type = 'info', title, message, onDismiss }) {
  if (!message) return null;

  const styles = {
    error: {
      box: 'bg-rose-50 border-rose-200 text-rose-900',
      Icon: AlertCircle,
      iconClass: 'text-rose-700',
    },
    success: {
      box: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      Icon: CheckCircle2,
      iconClass: 'text-emerald-700',
    },
    info: {
      box: 'bg-[#F7F3FA] border-[#EADFF0] text-[#24192C]',
      Icon: Info,
      iconClass: 'text-[#7C5BA6]',
    },
  }[type] || {
    box: 'bg-[#F7F3FA] border-[#EADFF0] text-[#24192C]',
    Icon: Info,
    iconClass: 'text-[#7C5BA6]',
  };

  const { Icon } = styles;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${styles.box}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${styles.iconClass}`} aria-hidden="true" />
        <div>
          {title ? <p className="font-semibold">{title}</p> : null}
          <p className="leading-relaxed">{message}</p>
        </div>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-medium underline underline-offset-2 opacity-75 hover:opacity-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
