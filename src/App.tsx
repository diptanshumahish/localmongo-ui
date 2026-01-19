import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Folder, FileText, Plus } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { MainPanel } from './components/documents/MainPanel';
import { QueryPlayground } from './components/query/QueryPlayground';
import { AggregationBuilder } from './components/query/AggregationBuilder';
import { Stats } from './components/stats/Stats';
import { Schema } from './components/schema/Schema';
import { SettingsPage } from './components/settings/SettingsPage';
import { LoginPage } from './components/auth/LoginPage';
import { ToastContainer } from './components/ui/Toast';
import { DatabaseModal } from './components/database/DatabaseModal';
import { CollectionModal } from './components/collection/CollectionModal';
import { useAppStore } from './store/useAppStore';
import { useAuthStore } from './store/useAuthStore';
import { useToastStore } from './store/useToastStore';

type Tab = 'documents' | 'query' | 'aggregate' | 'stats' | 'schema';

function AppContent() {
  const { selectedDb, selectedCollection, error, clearError, databases, createDatabase, createCollection } = useAppStore();
  const showToast = useToastStore((state) => state.showToast);
  const [activeTab, setActiveTab] = useState<Tab>('documents');
  const sidebarCollapsedRef = useRef(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [databaseModalOpen, setDatabaseModalOpen] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);

  useEffect(() => {
    if (error) {
      showToast(error, 'error', 5000);
      const timer = setTimeout(() => clearError(), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError, showToast]);

  const toggleSidebar = () => {
    sidebarCollapsedRef.current = !sidebarCollapsedRef.current;
    setIsSidebarCollapsed(sidebarCollapsedRef.current);
  };

  const handleCreateDatabase = async (name: string) => {
    await createDatabase(name);
    setDatabaseModalOpen(false);
  };

  const handleCreateCollection = async (name: string) => {
    if (selectedDb) {
      await createCollection(selectedDb, name);
      setCollectionModalOpen(false);
    }
  };

  const renderContent = () => {
    if (!selectedDb || !selectedCollection) {
      return (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md w-full text-center">
            {!selectedDb ? (
              <>
                <div className="mb-6 flex justify-center">
                  <div className="w-20 h-20 rounded-full bg-[#0066ff]/10 dark:bg-[#0066ff]/20 flex items-center justify-center">
                    <Folder className="w-10 h-10 text-[#0066ff]" />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">No Database Selected</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {databases.length === 0
                    ? 'Get started by creating your first database'
                    : 'Select a database from the sidebar or create a new one'}
                </p>
                <button
                  onClick={() => setDatabaseModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0066ff] text-white rounded-md font-medium transition-all hover:bg-[#0052cc] hover:shadow-lg"
                >
                  <Plus size={18} />
                  Create Database
                </button>
              </>
            ) : (
              <>
                <div className="mb-6 flex  justify-center">
                  <div className="w-20 h-20 rounded-full bg-[#0066ff]/10 dark:bg-[#0066ff]/20 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-[#0066ff]" />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">No Collection Selected</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Select a collection from the sidebar or create a new one in database "{selectedDb}"
                </p>
                <button
                  onClick={() => setCollectionModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0066ff] text-white rounded-md font-medium transition-all hover:bg-[#0052cc] hover:shadow-lg"
                >
                  <Plus size={18} />
                  Create Collection
                </button>
              </>
            )}
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'documents':
        return <MainPanel db={selectedDb} collection={selectedCollection} />;
      case 'query':
        return <QueryPlayground db={selectedDb} collection={selectedCollection} />;
      case 'aggregate':
        return <AggregationBuilder db={selectedDb} collection={selectedCollection} />;
      case 'stats':
        return <Stats db={selectedDb} collection={selectedCollection} />;
      case 'schema':
        return <Schema db={selectedDb} collection={selectedCollection} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#0a0a0a]">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
      <Routes>
        <Route
          path="/settings"
          element={
            <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1d23] border-l border-gray-200 dark:border-[#2a2d35]">
              <SettingsPage />
            </div>
          }
        />
        <Route
          path="/*"
          element={
            <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1d23] border-l border-gray-200 dark:border-[#2a2d35]">
              {selectedDb && selectedCollection && (
                <div className="flex gap-0 bg-white dark:bg-[#1a1d23] border-b border-gray-200 dark:border-[#2a2d35] px-6">
                  <button
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'documents' 
                        ? 'text-[#0066ff] bg-gray-50 dark:bg-[#25282f] border-b-[#0066ff]' 
                        : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#25282f]'
                    }`}
                    onClick={() => setActiveTab('documents')}
                  >
                    Documents
                  </button>
                  <button
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'query' 
                        ? 'text-[#0066ff] bg-gray-50 dark:bg-[#25282f] border-b-[#0066ff]' 
                        : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#25282f]'
                    }`}
                    onClick={() => setActiveTab('query')}
                  >
                    Query
                  </button>
                  <button
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'aggregate' 
                        ? 'text-[#0066ff] bg-gray-50 dark:bg-[#25282f] border-b-[#0066ff]' 
                        : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#25282f]'
                    }`}
                    onClick={() => setActiveTab('aggregate')}
                  >
                    Aggregate
                  </button>
                  <button
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'stats' 
                        ? 'text-[#0066ff] bg-gray-50 dark:bg-[#25282f] border-b-[#0066ff]' 
                        : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#25282f]'
                    }`}
                    onClick={() => setActiveTab('stats')}
                  >
                    Stats
                  </button>
                  <button
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                      activeTab === 'schema' 
                        ? 'text-[#0066ff] bg-gray-50 dark:bg-[#25282f] border-b-[#0066ff]' 
                        : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#25282f]'
                    }`}
                    onClick={() => setActiveTab('schema')}
                  >
                    Schema
                  </button>
                </div>
              )}
              {error && (
                <div 
                  className="bg-[#e53935] text-white py-3 px-6 cursor-pointer hover:bg-[#c62828] transition-colors"
                  onClick={clearError}
                >
                  {error}
                </div>
              )}
              <div className="flex-1 overflow-auto">{renderContent()}</div>
            </div>
          }
        />
      </Routes>
      <DatabaseModal
        isOpen={databaseModalOpen}
        onClose={() => setDatabaseModalOpen(false)}
        onConfirm={handleCreateDatabase}
      />
      <CollectionModal
        isOpen={collectionModalOpen}
        onClose={() => setCollectionModalOpen(false)}
        type="create"
        db={selectedDb || ''}
        onConfirm={handleCreateCollection}
      />
      <ToastContainer />
    </div>
  );
}

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
