import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Modal } from '../ui/Modal';

interface DatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string) => Promise<void>;
}

export const DatabaseModal = ({
  isOpen,
  onClose,
  onConfirm,
}: DatabaseModalProps) => {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setError('');
      if (inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Database name cannot be empty');
      return;
    }

    setLoading(true);
    try {
      await onConfirm(trimmedName);
      onClose();
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create database');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-[10001] animate-[fadeIn_0.15s_ease-out]" onClick={onClose}>
      <div className="bg-white dark:bg-[#1a1d23] rounded-lg shadow-lg min-w-[420px] max-w-[500px] max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-[#2a2d35] animate-[slideUp_0.2s_ease-out]" style={{ borderTopColor: '#0066ff', borderTopWidth: '3px' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#2a2d35]">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight m-0">Create Database</h3>
          <button className="bg-transparent border-none text-xl text-gray-400 dark:text-gray-500 cursor-pointer p-0 w-7 h-7 flex items-center justify-center rounded transition-all hover:bg-gray-100 dark:hover:bg-[#25282f] hover:text-gray-900 dark:hover:text-white" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 flex-1 overflow-y-auto">
            <p className="m-0 mb-4 text-[13px] text-gray-600 dark:text-gray-400 leading-normal">Enter a name for the new database</p>
            <div className="flex flex-col gap-1">
              <label htmlFor="database-name" className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Database Name</label>
              <input
                ref={inputRef}
                id="database-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter database name..."
                className="w-full py-2.5 px-4 border border-gray-200 dark:border-[#2a2d35] rounded-md text-[13px] bg-white dark:bg-[#25282f] text-gray-900 dark:text-white transition-all focus:outline-none focus:border-[#0066ff] focus:shadow-[0_0_0_3px_#e6f0ff] dark:focus:shadow-[0_0_0_3px_rgba(0,102,255,0.2)] disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={loading}
              />
            </div>
            {error && <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-[#e53935] rounded text-[#e53935] text-xs">{error}</div>}
          </div>
          <div className="flex gap-2 justify-end p-4 px-6 border-t border-gray-200 dark:border-[#2a2d35] bg-gray-50 dark:bg-[#25282f]">
            <button
              type="button"
              className="px-[18px] py-2 border border-gray-200 dark:border-[#2a2d35] rounded-md text-sm font-medium cursor-pointer transition-all min-w-[80px] bg-white dark:bg-[#1a1d23] text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-[#1a1d23] hover:border-gray-200 dark:hover:border-[#3a3d45] hover:text-gray-900 dark:hover:text-white disabled:opacity-50"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-[18px] py-2 border-none rounded-md text-sm font-medium cursor-pointer transition-all min-w-[80px] bg-[#0066ff] text-white hover:bg-[#0052cc] disabled:opacity-50"
              disabled={loading || !name.trim()}
            >
              {loading ? 'Processing...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
