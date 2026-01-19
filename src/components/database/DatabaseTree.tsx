import { useState, useEffect, useMemo } from 'react';
import { Search, Folder, FileText, Plus, Pencil, Trash2 } from 'lucide-react';
import { DatabaseModal } from './DatabaseModal';
import { CollectionModal } from '../collection/CollectionModal';


interface DatabaseTreeProps {
  databases: string[];
  collections: Record<string, string[]>;
  selectedDb: string | null;
  selectedCollection: string | null;
  onSelectDb: (db: string) => void;
  onSelectCollection: (collection: string) => void;
  onSelectDbAndCollection?: (db: string, collection: string) => void;
  onCreateDatabase: (name: string) => Promise<void>;
  onCreateCollection: (db: string, name: string) => Promise<void>;
  onRenameCollection: (db: string, oldName: string, newName: string) => Promise<void>;
  onDeleteCollection: (db: string, name: string) => Promise<void>;
}

export const DatabaseTree = ({
  databases,
  collections,
  selectedDb,
  selectedCollection,
  onSelectDb,
  onSelectCollection,
  onSelectDbAndCollection,
  onCreateDatabase,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
}: DatabaseTreeProps) => {
  const [expandedDbs, setExpandedDbs] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [databaseModalOpen, setDatabaseModalOpen] = useState(false);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'create' | 'rename' | 'delete';
    db: string;
    collection?: string;
  }>({ isOpen: false, type: 'create', db: '' });

  useEffect(() => {
    if (selectedDb) {
      setExpandedDbs((prev) => {
        if (!prev.has(selectedDb)) {
          return new Set([...prev, selectedDb]);
        }
        return prev;
      });
    }
  }, [selectedDb]);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) {
      return { databases, collections };
    }
    const query = searchQuery.toLowerCase();
    const filteredDbs = databases.filter(db => db.toLowerCase().includes(query));
    const filteredCollections: Record<string, string[]> = {};
    
    filteredDbs.forEach(db => {
      const dbCols = collections[db] || [];
      const filteredCols = dbCols.filter(col => col.toLowerCase().includes(query));
      if (filteredCols.length > 0 || db.toLowerCase().includes(query)) {
        filteredCollections[db] = filteredCols;
      }
    });
    
    return { databases: filteredDbs, collections: filteredCollections };
  }, [databases, collections, searchQuery]);

  const toggleDb = (db: string) => {
    const newExpanded = new Set(expandedDbs);
    if (newExpanded.has(db)) {
      newExpanded.delete(db);
    } else {
      newExpanded.add(db);
    }
    setExpandedDbs(newExpanded);
  };

  const handleCreateCollection = async (name: string) => {
    await onCreateCollection(modalState.db, name);
    if (!expandedDbs.has(modalState.db)) {
      setExpandedDbs(new Set([...expandedDbs, modalState.db]));
    }
  };

  const handleRenameCollection = async (name: string) => {
    if (modalState.collection) {
      await onRenameCollection(modalState.db, modalState.collection, name);
    }
  };

  const handleDeleteCollection = async () => {
    if (modalState.collection) {
      await onDeleteCollection(modalState.db, modalState.collection);
    }
  };

  const handleCreateDatabase = async (name: string) => {
    await onCreateDatabase(name);
  };

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="relative mb-4 px-2 flex items-center gap-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search databases and collections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 py-2.5 px-4 pl-9 border-none bg-transparent text-gray-300 dark:text-gray-300 rounded-md text-[13px] transition-all focus:outline-none focus:bg-transparent placeholder:text-gray-500 dark:placeholder:text-gray-500"
          />
          <button
            className="bg-transparent border border-gray-200 dark:border-[#2a2d35] p-2 cursor-pointer text-gray-400 dark:text-gray-500 rounded transition-all flex-shrink-0 flex items-center justify-center hover:text-[#0066ff] dark:hover:text-[#0066ff] hover:border-[#0066ff] dark:hover:border-[#0066ff]"
            onClick={() => setDatabaseModalOpen(true)}
            title="Create database"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2">
          {filteredData.databases.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#0066ff]/10 dark:bg-[#0066ff]/20 flex items-center justify-center mb-4">
                <Folder className="w-8 h-8 text-[#0066ff]" />
              </div>
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
                {searchQuery ? 'No databases found' : 'No databases yet'}
              </p>
              {!searchQuery && (
                <button
                  onClick={() => setDatabaseModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0066ff] text-white rounded-md text-xs font-medium transition-all hover:bg-[#0052cc]"
                >
                  <Plus size={14} />
                  Create Database
                </button>
              )}
            </div>
          ) : (
            filteredData.databases.map((db) => {
              const isExpanded = expandedDbs.has(db);
              const isDbSelected = selectedDb === db && !selectedCollection;
              const dbCollections = filteredData.collections[db] || [];
              const hasSelectedCollection = selectedDb === db && selectedCollection;

              return (
                <div key={db} className="flex flex-col mb-0.5">
                  <div
                    className={`flex items-center gap-2 py-2 px-2 rounded cursor-pointer transition-all relative select-none min-h-[32px] ${
                      isDbSelected ? 'text-[#0066ff]' : ''
                    } ${hasSelectedCollection ? '' : ''}`}
                    onClick={() => {
                      onSelectDb(db);
                      if (!isExpanded) {
                        toggleDb(db);
                      }
                    }}
                  >
                    <button
                      className="bg-transparent border-none p-0 cursor-pointer text-gray-400 dark:text-gray-500 flex items-center justify-center w-[18px] h-[18px] text-sm font-semibold transition-all flex-shrink-0 hover:text-gray-300 dark:hover:text-gray-400"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDb(db);
                      }}
                    >
                      {isExpanded ? '−' : '+'}
                    </button>
                    <Folder size={16} className={`flex-shrink-0 transition-colors ${isDbSelected || hasSelectedCollection ? 'text-[#0066ff]' : 'text-gray-400 dark:text-gray-500'}`} />
                    <span className={`flex-1 text-[13px] font-medium overflow-hidden text-ellipsis whitespace-nowrap ${isDbSelected ? 'text-[#0066ff] font-semibold' : 'text-gray-300 dark:text-gray-300'}`}>{db}</span>
                    <div className="flex items-center gap-1 opacity-0 transition-opacity hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="bg-none border-none p-1 cursor-pointer text-gray-400 dark:text-gray-500 rounded transition-all flex items-center justify-center hover:text-gray-300 dark:hover:text-gray-400"
                        onClick={() => {
                          setModalState({ isOpen: true, type: 'create', db });
                          onSelectDb(db);
                          if (!isExpanded) {
                            toggleDb(db);
                          }
                        }}
                        title="Create collection"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="flex flex-col relative ml-[18px] pl-2 before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-px before:bg-[#3a3d45] dark:before:bg-[#3a3d45]">
                      {dbCollections.length === 0 ? (
                        <div className="ml-4 p-3 flex flex-col items-start gap-2">
                          <p className="text-xs text-gray-500 dark:text-gray-500">No collections</p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalState({ isOpen: true, type: 'create', db });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0066ff] text-white rounded text-xs font-medium transition-all hover:bg-[#0052cc]"
                          >
                            <Plus size={12} />
                            Create Collection
                          </button>
                        </div>
                      ) : (
                        dbCollections.map((col, index) => {
                          const isColSelected = selectedCollection === col && selectedDb === db;
                          const isLast = index === dbCollections.length - 1;
                          return (
                            <div key={col} className="relative flex items-start">
                              <div className={`absolute -left-2 top-4 w-2 h-px bg-[#3a3d45] z-[1] ${isLast ? 'after:content-[\'\'] after:absolute after:-left-2 after:top-[17px] after:w-px after:bg-[#1a1d23] after:z-[2]' : ''} ${isColSelected ? '' : ''}`} />
                              <div
                                className={`flex items-center gap-2 py-2 pl-4 relative w-full bg-transparent border-none outline-none shadow-none cursor-pointer ${
                                  isColSelected ? 'text-[#0066ff]' : 'text-gray-300 dark:text-gray-300'
                                }`}
                                onClick={() => {
                                  if (onSelectDbAndCollection) {
                                    onSelectDbAndCollection(db, col);
                                  } else {
                                    if (selectedDb !== db) {
                                      onSelectDb(db);
                                    }
                                    onSelectCollection(col);
                                  }
                                }}
                              >
                                <FileText size={14} className={`flex-shrink-0 transition-colors ${isColSelected ? 'text-[#0066ff]' : 'text-gray-400 dark:text-gray-500'}`} />
                                <span className={`flex-1 text-[13px] font-normal overflow-hidden text-ellipsis whitespace-nowrap ${isColSelected ? 'text-[#0066ff] font-semibold' : ''}`}>{col}</span>
                                <div className="flex items-center gap-1 opacity-0 transition-opacity hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    className="bg-none border-none p-1 cursor-pointer text-gray-400 dark:text-gray-500 rounded transition-all flex items-center justify-center hover:text-gray-300 dark:hover:text-gray-400"
                                    onClick={() => {
                                      setModalState({ isOpen: true, type: 'rename', db, collection: col });
                                    }}
                                    title="Rename collection"
                                  >
                                    <Pencil size={12} />
                                  </button>
                                  <button
                                    className="bg-none border-none p-1 cursor-pointer text-gray-400 dark:text-gray-500 rounded transition-all flex items-center justify-center hover:text-[#e53935] dark:hover:text-[#e53935]"
                                    onClick={() => {
                                      setModalState({ isOpen: true, type: 'delete', db, collection: col });
                                    }}
                                    title="Delete collection"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      <CollectionModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ ...modalState, isOpen: false })}
        type={modalState.type}
        db={modalState.db}
        collection={modalState.collection}
        onConfirm={
          modalState.type === 'create'
            ? handleCreateCollection
            : modalState.type === 'rename'
            ? handleRenameCollection
            : handleDeleteCollection
        }
      />
      <DatabaseModal
        isOpen={databaseModalOpen}
        onClose={() => setDatabaseModalOpen(false)}
        onConfirm={handleCreateDatabase}
      />
    </>
  );
};
