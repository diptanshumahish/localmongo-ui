import { useEffect, useRef } from 'react';
import { useToastStore, type Toast } from '../../store/useToastStore';

const ToastItem = ({ toast }: { toast: Toast }) => {
  const removeToast = useToastStore((state) => state.removeToast);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      timeoutRef.current = setTimeout(() => {
        removeToast(toast.id);
      }, toast.duration);
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [toast.id, toast.duration, removeToast]);

  const handleClose = () => {
    removeToast(toast.id);
  };

  const borderLeftColor = {
    success: 'border-l-[#00c853]',
    error: 'border-l-[#e53935]',
    warning: 'border-l-[#ff9800]',
    info: 'border-l-[#2196f3]',
  }[toast.type];

  return (
    <div className={`min-w-[300px] max-w-[500px] bg-white dark:bg-[#1a1d23] rounded-lg shadow-lg pointer-events-auto animate-[slideIn_0.2s_ease-out] border border-gray-200 dark:border-[#2a2d35] ${borderLeftColor}`} style={{ borderLeftWidth: '3px' }}>
      <div className="flex items-center justify-between p-4 gap-2">
        <span className="flex-1 text-sm text-gray-900 dark:text-white leading-normal">{toast.message}</span>
        <button 
          className="bg-transparent border-none text-lg text-gray-400 dark:text-gray-500 cursor-pointer p-0 w-5 h-5 flex items-center justify-center flex-shrink-0 transition-colors rounded hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#25282f]"
          onClick={handleClose}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export const ToastContainer = () => {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <div className="fixed top-6 right-6 z-[10000] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
