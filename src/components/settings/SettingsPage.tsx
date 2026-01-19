import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';
import { useToastStore } from '../../store/useToastStore';
import { api } from '../../services/api-generated';
import { Modal } from '../ui/Modal';

export const SettingsPage = () => {
  const authState = useAuthStore();
  const { method, username, password, connectionString, setMethod, setCredentials, setConnectionString } = authState;
  const loggedInUsername = authState.username;
  const loggedInConnectionString = authState.connectionString;
  const { loadDatabases, setSelectedDb, setSelectedCollection } = useAppStore();
  const showToast = useToastStore((state) => state.showToast);
  const [localUsername, setLocalUsername] = useState(username);
  const [localPassword, setLocalPassword] = useState(password);
  const [localConnectionString, setLocalConnectionString] = useState(connectionString);
  const [showWipeModal, setShowWipeModal] = useState(false);
  const [isWiping, setIsWiping] = useState(false);

  useEffect(() => {
    setLocalUsername(username);
    setLocalPassword(password);
    setLocalConnectionString(connectionString);
  }, [username, password, connectionString]);

  const handleSaveBasic = () => {
    setCredentials(localUsername, localPassword);
    setMethod('basic');
    showToast('Authentication settings saved', 'success');
  };

  const handleSaveConnectionString = () => {
    setConnectionString(localConnectionString);
    setMethod('connectionString');
    showToast('Connection string saved', 'success');
  };

  const handleDisable = () => {
    setMethod('none');
    showToast('Authentication disabled', 'success');
  };

  const handleWipeAllData = async () => {
    setIsWiping(true);
    try {
      const response = await api.wipeAllData({});
      if (response.success) {
        const STORAGE_KEY = 'localmongo-storage';
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {}
        setSelectedDb(null);
        setSelectedCollection(null);
        useAppStore.setState({
          databases: [],
          collections: {},
          selectedDb: null,
          selectedCollection: null,
          documents: [],
        });
        await loadDatabases();
        showToast(`Successfully deleted ${response.databases_deleted} database(s)`, 'success');
        setShowWipeModal(false);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to wipe all data';
      showToast(errorMsg, 'error');
    } finally {
      setIsWiping(false);
    }
  };

  return (
    <div className="h-screen overflow-auto bg-white dark:bg-[#0a0a0a]">
      <div className="max-w-4xl mx-auto p-8">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-white mb-8">Settings</h1>
        
        <div className="space-y-6">
          <div className="bg-[#1a1d23] dark:bg-[#1a1d23] rounded-lg p-6">
            <h3 className="text-sm uppercase text-gray-400 mb-4 font-semibold tracking-wide">User Information</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Logged in as</label>
                <div className="text-sm text-gray-300 font-mono bg-[#25282f] border border-[#2a2d35] rounded-md py-2 px-3">
                  {loggedInUsername || 'Not logged in'}
                </div>
              </div>
              {loggedInConnectionString && (
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Connection String</label>
                  <div className="text-xs text-gray-300 font-mono bg-[#25282f] border border-[#2a2d35] rounded-md py-2 px-3 break-all">
                    {loggedInConnectionString}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#1a1d23] dark:bg-[#1a1d23] rounded-lg p-6">
            <h3 className="text-sm uppercase text-gray-400 mb-4 font-semibold tracking-wide">Authentication</h3>
            <div className="flex flex-col gap-4">
              <div className="flex gap-1">
                <button
                  className={`flex-1 py-2 px-3 bg-[#25282f] border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all ${
                    method === 'none' ? 'bg-[#0066ff] border-[#0066ff] text-white' : 'hover:bg-[#2d3139] hover:border-[#0066ff]'
                  }`}
                  onClick={() => setMethod('none')}
                >
                  None
                </button>
                <button
                  className={`flex-1 py-2 px-3 bg-[#25282f] border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all ${
                    method === 'basic' ? 'bg-[#0066ff] border-[#0066ff] text-white' : 'hover:bg-[#2d3139] hover:border-[#0066ff]'
                  }`}
                  onClick={() => setMethod('basic')}
                >
                  Basic
                </button>
                <button
                  className={`flex-1 py-2 px-3 bg-[#25282f] border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all ${
                    method === 'connectionString' ? 'bg-[#0066ff] border-[#0066ff] text-white' : 'hover:bg-[#2d3139] hover:border-[#0066ff]'
                  }`}
                  onClick={() => setMethod('connectionString')}
                >
                  Connection String
                </button>
              </div>
              {method === 'basic' && (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Username"
                    value={localUsername}
                    onChange={(e) => setLocalUsername(e.target.value)}
                    className="w-full py-2 px-3 border border-[#2a2d35] bg-[#25282f] text-gray-300 rounded-md text-xs transition-all font-mono focus:outline-none focus:border-[#0066ff] focus:bg-[#2d3139] focus:shadow-[0_0_0_3px_rgba(0,102,255,0.1)] placeholder:text-gray-500"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={localPassword}
                    onChange={(e) => setLocalPassword(e.target.value)}
                    className="w-full py-2 px-3 border border-[#2a2d35] bg-[#25282f] text-gray-300 rounded-md text-xs transition-all font-mono focus:outline-none focus:border-[#0066ff] focus:bg-[#2d3139] focus:shadow-[0_0_0_3px_rgba(0,102,255,0.1)] placeholder:text-gray-500"
                  />
                  <button 
                    onClick={handleSaveBasic} 
                    className="py-2 px-3 bg-[#0066ff] border border-[#0066ff] text-white cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#0052cc] hover:border-[#0052cc]"
                  >
                    Save
                  </button>
                </div>
              )}
              {method === 'connectionString' && (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="mongodb://username:password@host:port/database?authSource=admin"
                    value={localConnectionString}
                    onChange={(e) => setLocalConnectionString(e.target.value)}
                    className="w-full py-2 px-3 border border-[#2a2d35] bg-[#25282f] text-gray-300 rounded-md text-xs transition-all font-mono focus:outline-none focus:border-[#0066ff] focus:bg-[#2d3139] focus:shadow-[0_0_0_3px_rgba(0,102,255,0.1)] placeholder:text-gray-500"
                  />
                  <button 
                    onClick={handleSaveConnectionString} 
                    className="py-2 px-3 bg-[#0066ff] border border-[#0066ff] text-white cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#0052cc] hover:border-[#0052cc]"
                  >
                    Save
                  </button>
                </div>
              )}
              {method !== 'none' && (
                <button 
                  onClick={handleDisable} 
                  className="py-2 px-3 bg-transparent border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#25282f] hover:border-[#3a3d45]"
                >
                  Disable Auth
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#1a1d23] dark:bg-[#1a1d23] rounded-lg p-6 border border-[#e53935]/20">
            <h3 className="text-sm uppercase text-red-400 mb-4 font-semibold tracking-wide">Danger Zone</h3>
            <div className="space-y-3">
              <p className="text-xs text-gray-400">
                This will permanently delete all databases and collections. This action cannot be undone.
              </p>
              <button
                onClick={() => setShowWipeModal(true)}
                disabled={isWiping}
                className="py-2 px-4 bg-[#e53935] border border-[#e53935] text-white cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#c62828] hover:border-[#c62828] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isWiping ? 'Deleting...' : 'Delete All Data'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showWipeModal}
        onClose={() => setShowWipeModal(false)}
        title="Delete All Data"
        message="Are you sure you want to delete ALL databases and collections? This action is IRREVERSIBLE and will permanently delete all your data. This cannot be undone."
        type="confirm"
        onConfirm={handleWipeAllData}
        confirmText="Delete Everything"
        cancelText="Cancel"
      />
    </div>
  );
};
