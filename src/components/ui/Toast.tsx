import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} role="alert">
          {t.type === 'success' && <CheckCircle2 size={16} color="#5EE0A8" />}
          {t.type === 'error' && <XCircle size={16} color="#FF8080" />}
          {t.type === 'warning' && <AlertTriangle size={16} color="#F7C46C" />}
          {t.type === 'info' && <Info size={16} color="#7AC6F5" />}
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            className="icon-btn"
            style={{ width: 24, height: 24, color: '#FFFFFF' }}
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
