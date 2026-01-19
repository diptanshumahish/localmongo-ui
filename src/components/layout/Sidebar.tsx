import { useEffect } from 'react';
import { LogOut, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { DatabaseTree } from '../database/DatabaseTree';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const Sidebar = ({ isCollapsed, onToggle }: SidebarProps) => {
  const {
    databases,
    collections,
    selectedDb,
    selectedCollection,
    setSelectedDb,
    setSelectedCollection,
    setSelectedDbAndCollection,
    loadDatabases,
    loadCollections,
    createDatabase,
    createCollection,
    renameCollection,
    deleteCollection,
  } = useAppStore();
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadDatabases();
  }, [loadDatabases]);

  useEffect(() => {
    if (selectedDb) {
      loadCollections(selectedDb);
    }
  }, [selectedDb, loadCollections]);

  const handleCreateCollection = async (db: string, name: string) => {
    await createCollection(db, name);
    await loadCollections(db);
    setSelectedCollection(name);
    if (location.pathname === '/settings') {
      navigate('/');
    }
  };

  const handleRenameCollection = async (db: string, oldName: string, newName: string) => {
    await renameCollection(db, oldName, newName);
    await loadCollections(db);
    if (selectedCollection === oldName) {
      setSelectedCollection(newName);
    }
  };

  const handleDeleteCollection = async (db: string, name: string) => {
    await deleteCollection(db, name);
    await loadCollections(db);
    if (selectedCollection === name) {
      setSelectedCollection(null);
    }
  };

  const handleCreateDatabase = async (name: string) => {
    await createDatabase(name);
    await loadDatabases();
    setSelectedDb(name);
    if (location.pathname === '/settings') {
      navigate('/');
    }
  };

  return (
    <div className={`bg-[#1a1d23] dark:bg-[#1a1d23] text-gray-300 dark:text-gray-300 flex flex-col border-r border-[#2a2d35] dark:border-[#2a2d35] transition-all duration-300 ${isCollapsed ? 'w-[60px]' : 'w-[300px]'}`}>
      <div className={`p-6 border-b border-[#2a2d35] dark:border-[#2a2d35] flex ${isCollapsed ? 'flex-col gap-3 items-center' : 'justify-between items-center'}`}>
        {!isCollapsed && <h2 className="m-0 text-lg font-semibold text-white dark:text-white tracking-tight">LocalMongo</h2>}
        <div className={`flex ${isCollapsed ? 'flex-col gap-2' : 'gap-2'}`}>
          <ThemeSwitcher />
          <button 
            onClick={() => navigate('/settings')}
            className={`p-1.5 bg-[#25282f] dark:bg-[#25282f] border border-[#2a2d35] dark:border-[#2a2d35] text-gray-300 dark:text-gray-300 cursor-pointer rounded-md transition-all flex items-center justify-center hover:bg-[#2d3139] dark:hover:bg-[#2d3139] hover:border-[#0066ff] dark:hover:border-[#0066ff] hover:text-white dark:hover:text-white ${location.pathname === '/settings' ? 'bg-[#0066ff] dark:bg-[#0066ff] border-[#0066ff] dark:border-[#0066ff] text-white dark:text-white' : ''}`}
            title="Settings"
          >
            <Settings size={16} />
          </button>
          <button 
            onClick={logout} 
            className="p-1.5 bg-[#25282f] dark:bg-[#25282f] border border-[#2a2d35] dark:border-[#2a2d35] text-gray-300 dark:text-gray-300 cursor-pointer rounded-md transition-all flex items-center justify-center hover:bg-[#2d3139] dark:hover:bg-[#2d3139] hover:border-[#0066ff] dark:hover:border-[#0066ff] hover:text-white dark:hover:text-white"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-4">
          <DatabaseTree
            databases={databases}
            collections={collections}
            selectedDb={selectedDb}
            selectedCollection={selectedCollection}
            onSelectDb={(db) => {
              setSelectedDb(db);
              if (location.pathname === '/settings') {
                navigate('/');
              }
            }}
            onSelectCollection={(collection) => {
              setSelectedCollection(collection);
              if (location.pathname === '/settings') {
                navigate('/');
              }
            }}
            onSelectDbAndCollection={(db, collection) => {
              setSelectedDbAndCollection(db, collection);
              if (location.pathname === '/settings') {
                navigate('/');
              }
            }}
            onCreateDatabase={handleCreateDatabase}
            onCreateCollection={handleCreateCollection}
            onRenameCollection={handleRenameCollection}
            onDeleteCollection={handleDeleteCollection}
          />
        </div>
      )}
      <div className="p-2 border-t border-[#2a2d35] dark:border-[#2a2d35]">
        <button
          onClick={onToggle}
          className="w-full p-2 bg-[#25282f] dark:bg-[#25282f] border border-[#2a2d35] dark:border-[#2a2d35] text-gray-300 dark:text-gray-300 cursor-pointer rounded-md transition-all flex items-center justify-center hover:bg-[#2d3139] dark:hover:bg-[#2d3139] hover:border-[#0066ff] dark:hover:border-[#0066ff] hover:text-white dark:hover:text-white"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </div>
  );
};
