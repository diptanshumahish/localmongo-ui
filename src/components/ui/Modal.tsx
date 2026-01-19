import { useEffect, useRef } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'warning' | 'error' | 'info' | 'confirm';
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}

export const Modal = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  onConfirm,
  confirmText = 'OK',
  cancelText = 'Cancel',
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      const firstFocusable = modalRef.current?.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as HTMLElement;
      firstFocusable?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };


  const borderTopColor = {
    warning: 'border-t-warning',
    error: 'border-t-error',
    info: 'border-t-info',
    confirm: 'border-t-accent',
  }[type];

  return (
    <div 
      className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-[10001] animate-[fadeIn_0.15s_ease-out]"
      onClick={handleBackdropClick}
    >
      <div 
        className={`bg-white dark:bg-[#1a1d23] rounded-lg shadow-lg min-w-[400px] max-w-[500px] max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-[#2a2d35] animate-[slideUp_0.2s_ease-out] ${borderTopColor}`}
        style={{ borderTopWidth: '3px' }}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#2a2d35]">
          <h3 id="modal-title" className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight m-0">
            {title}
          </h3>
          <button 
            className="bg-transparent border-none text-xl text-gray-400 dark:text-gray-500 cursor-pointer p-0 w-7 h-7 flex items-center justify-center rounded transition-all hover:bg-gray-100 dark:hover:bg-[#25282f] hover:text-gray-900 dark:hover:text-white"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="p-6 flex-1 overflow-y-auto">
          <p className="m-0 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-2 justify-end p-4 px-6 border-t border-gray-200 dark:border-[#2a2d35] bg-gray-50 dark:bg-[#25282f]">
          {type === 'confirm' ? (
            <>
              <button 
                className="px-[18px] py-2 border border-gray-200 dark:border-[#2a2d35] rounded-md text-sm font-medium cursor-pointer transition-all min-w-[80px] bg-white dark:bg-[#1a1d23] text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-[#1a1d23] hover:border-gray-200 dark:hover:border-[#3a3d45] hover:text-gray-900 dark:hover:text-white"
                onClick={onClose}
              >
                {cancelText}
              </button>
              <button 
                className="px-[18px] py-2 border-none rounded-md text-sm font-medium cursor-pointer transition-all min-w-[80px] bg-[#0066ff] text-white hover:bg-[#0052cc]"
                onClick={handleConfirm}
              >
                {confirmText}
              </button>
            </>
          ) : (
            <button 
              className="px-[18px] py-2 border-none rounded-md text-sm font-medium cursor-pointer transition-all min-w-[80px] bg-[#0066ff] text-white hover:bg-[#0052cc]"
              onClick={onClose}
            >
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
