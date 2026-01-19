import { useState, useRef, useMemo } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { DocumentTable } from './DocumentTable';
import { DocumentForm, type DocumentFormRef } from './DocumentForm';
import { JSONEditor } from '../ui/JSONEditor';
import { Modal } from '../ui/Modal';
import type { Document } from '../../types/api-generated';

interface MainPanelProps {
  db: string;
  collection: string;
}

type ViewMode = 'table' | 'insert' | 'edit';
type InsertMode = 'form' | 'json';

export const MainPanel = ({ db, collection }: MainPanelProps) => {
  const { documents, insertDocument, updateDocument, deleteDocument, loading, loadDocuments } = useAppStore();
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [insertMode, setInsertMode] = useState<InsertMode>('form');
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [jsonValue, setJsonValue] = useState('{}');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; doc: Document | null }>({ isOpen: false, doc: null });
  const [errorModal, setErrorModal] = useState<{ isOpen: boolean; message: string }>({ isOpen: false, message: '' });
  const [searchText, setSearchText] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [filterQuery, setFilterQuery] = useState('{}');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<DocumentFormRef>(null);

  const handleInsert = () => {
    setEditingDoc(null);
    setJsonValue('{}');
    setInsertMode('form');
    setViewMode('insert');
  };

  const handleEdit = (doc: Document) => {
    setEditingDoc(doc);
    setJsonValue(JSON.stringify(doc, null, 2));
    setViewMode('edit');
  };

  const handleDelete = (doc: Document) => {
    setDeleteModal({ isOpen: true, doc });
  };

  const confirmDelete = async () => {
    if (deleteModal.doc) {
      const filter = { _id: deleteModal.doc._id };
      await deleteDocument(db, collection, filter);
    }
    setDeleteModal({ isOpen: false, doc: null });
  };

  const handleSave = async () => {
    try {
      const parsed = JSON.parse(jsonValue);
      
      if (viewMode === 'insert') {
        await insertDocument(db, collection, parsed);
      } else if (viewMode === 'edit' && editingDoc) {
        const filter = { _id: editingDoc._id };
        const update = { $set: parsed };
        await updateDocument(db, collection, filter, update);
      }
      
      setViewMode('table');
      setEditingDoc(null);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setErrorModal({ isOpen: true, message: `Invalid JSON: ${errorMsg}` });
    }
  };

  const handleCancel = () => {
    setViewMode('table');
    setEditingDoc(null);
    setJsonValue('{}');
  };

  const filteredDocuments = useMemo(() => {
    if (!searchText.trim()) return documents;
    const searchLower = searchText.toLowerCase();
    return documents.filter(doc => {
      const docString = JSON.stringify(doc).toLowerCase();
      return docString.includes(searchLower);
    });
  }, [documents, searchText]);

  const applyFilter = async () => {
    try {
      const filter = JSON.parse(filterQuery);
      await loadDocuments(db, collection, filter);
      setShowFilter(false);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Invalid filter query';
      setErrorModal({ isOpen: true, message: errorMsg });
    }
  };

  const clearFilter = async () => {
    setFilterQuery('{}');
    await loadDocuments(db, collection);
    setShowFilter(false);
  };

  if (viewMode === 'insert') {
    return (
      <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1d23] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23]">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight m-0">Insert Document</h2>
            <div className="flex gap-1 bg-gray-100 dark:bg-[#25282f] p-1 rounded-md">
              <button
                onClick={() => setInsertMode('form')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  insertMode === 'form'
                    ? 'bg-[#0066ff] text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Form
              </button>
              <button
                onClick={() => setInsertMode('json')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  insertMode === 'json'
                    ? 'bg-[#0066ff] text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                JSON
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23] rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-gray-50 dark:hover:bg-[#25282f] hover:border-gray-200 dark:hover:border-[#3a3d45] text-gray-600 dark:text-gray-400"
            >
              Cancel
            </button>
            <button 
              onClick={insertMode === 'json' ? handleSave : () => formRef.current?.submit()}
              disabled={loading}
              className="px-4 py-2 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-[#0052cc] disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          {insertMode === 'form' ? (
            <DocumentForm
              ref={formRef}
              onSubmit={async (doc) => {
                await insertDocument(db, collection, doc);
                setViewMode('table');
              }}
              onCancel={handleCancel}
              loading={loading}
              hideHeader={true}
            />
          ) : (
            <div className="p-6">
              <JSONEditor value={jsonValue} onChange={setJsonValue} height="calc(100vh - 120px)" />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (viewMode === 'edit') {
    return (
      <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1d23] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight m-0">Edit Document</h2>
          <div className="flex gap-2">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23] rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-gray-50 dark:hover:bg-[#25282f] hover:border-gray-200 dark:hover:border-[#3a3d45] text-gray-600 dark:text-gray-400"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave} 
              disabled={loading}
              className="px-4 py-2 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-[#0052cc] disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-6">
          <JSONEditor value={jsonValue} onChange={setJsonValue} height="calc(100vh - 120px)" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1d23] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23]">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
              <span className="text-gray-600 dark:text-gray-400 font-medium">{db}</span>
              <span className="text-gray-400 dark:text-gray-500">/</span>
              <span className="text-gray-600 dark:text-gray-400 font-medium">{collection || 'Select a collection'}</span>
            </div>
            {collection && (
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight m-0">{collection}</h2>
            )}
          </div>
          {collection && (
            <div className="flex gap-2">
              <button 
                onClick={() => setShowFilter(!showFilter)} 
                className="px-4 py-2 border border-[#0066ff] bg-white dark:bg-[#1a1d23] rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-[#e6f0ff] dark:hover:bg-[#1e3a5f] hover:border-[#0066ff] text-[#0066ff]"
              >
                Filter
              </button>
              <button 
                onClick={handleInsert} 
                className="px-[18px] py-2 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-[#0052cc] hover:border-[#0052cc]"
              >
                Insert Document
              </button>
            </div>
          )}
        </div>
        {collection && (
          <div className="flex items-center gap-2 py-4 px-6 bg-white dark:bg-[#1a1d23] border-b border-gray-200 dark:border-[#2a2d35]">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search documents..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="flex-1 py-2 px-3 border border-gray-200 dark:border-[#2a2d35] rounded-md text-[13px] bg-white dark:bg-[#25282f] transition-all text-gray-900 dark:text-white focus:outline-none focus:border-[#0066ff] focus:shadow-[0_0_0_3px_#e6f0ff] dark:focus:shadow-[0_0_0_3px_rgba(0,102,255,0.2)] placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            {searchText && (
              <button
                onClick={() => setSearchText('')}
                className="p-1 bg-transparent border-none cursor-pointer text-lg text-gray-400 dark:text-gray-500 leading-none rounded transition-all w-6 h-6 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-[#25282f] hover:text-gray-900 dark:hover:text-white"
              >
                ×
              </button>
            )}
            {filteredDocuments.length !== documents.length && (
              <span className="text-xs text-gray-600 dark:text-gray-400 py-1 px-2.5 bg-gray-100 dark:bg-[#25282f] rounded font-medium">
                {filteredDocuments.length} of {documents.length}
              </span>
            )}
          </div>
        )}
        {showFilter && collection && (
          <div className="bg-gray-50 dark:bg-[#25282f] border-b border-gray-200 dark:border-[#2a2d35] py-4 px-6">
            <div className="flex justify-between items-center mb-2">
              <h3 className="m-0 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Filter Query</h3>
              <div className="flex gap-2">
                <button 
                  onClick={clearFilter} 
                  className="py-1.5 px-3.5 border border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23] rounded-md cursor-pointer text-xs font-medium transition-all hover:bg-white dark:hover:bg-[#1a1d23] hover:border-gray-200 dark:hover:border-[#3a3d45] text-gray-600 dark:text-gray-400"
                >
                  Clear
                </button>
                <button 
                  onClick={applyFilter} 
                  className="py-1.5 px-3.5 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-xs font-medium transition-all hover:bg-[#0052cc] hover:border-[#0052cc] disabled:opacity-50"
                  disabled={loading}
                >
                  Apply
                </button>
              </div>
            </div>
            <JSONEditor value={filterQuery} onChange={setFilterQuery} height="150px" />
          </div>
        )}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400 dark:text-gray-500 text-sm">Loading...</div>
          ) : (
            <DocumentTable
              documents={filteredDocuments}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, doc: null })}
        title="Delete Document"
        message="Are you sure you want to delete this document? This action cannot be undone."
        type="confirm"
        onConfirm={confirmDelete}
        confirmText="Delete"
        cancelText="Cancel"
      />
      <Modal
        isOpen={errorModal.isOpen}
        onClose={() => setErrorModal({ isOpen: false, message: '' })}
        title="Error"
        message={errorModal.message}
        type="error"
      />
    </>
  );
};
