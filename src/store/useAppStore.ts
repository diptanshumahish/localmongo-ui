import { create } from 'zustand';
import type { Document } from '../types/api-generated';
import { api } from '../services/api-generated';
import { useToastStore } from './useToastStore';

const STORAGE_KEY = 'localmongo-storage';

const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const saveToStorage = (state: { selectedDb: string | null; selectedCollection: string | null; collections: Record<string, string[]> }) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      selectedDb: state.selectedDb,
      selectedCollection: state.selectedCollection,
      collections: state.collections,
    }));
  } catch {}
};

interface AppState {
  databases: string[];
  collections: Record<string, string[]>;
  selectedDb: string | null;
  selectedCollection: string | null;
  documents: Document[];
  loading: boolean;
  error: string | null;
  queryHistory: string[];
  setSelectedDb: (db: string) => void;
  setSelectedCollection: (collection: string) => void;
  setSelectedDbAndCollection: (db: string, collection: string) => void;
  loadDatabases: () => Promise<void>;
  loadCollections: (db: string) => Promise<void>;
  createDatabase: (name: string) => Promise<void>;
  createCollection: (db: string, name: string) => Promise<void>;
  renameCollection: (db: string, oldName: string, newName: string) => Promise<void>;
  deleteCollection: (db: string, name: string) => Promise<void>;
  loadDocuments: (db: string, collection: string, filter?: Document) => Promise<void>;
  insertDocument: (db: string, collection: string, doc: Document) => Promise<void>;
  updateDocument: (db: string, collection: string, filter: Document, update: Document) => Promise<void>;
  deleteDocument: (db: string, collection: string, filter: Document) => Promise<void>;
  addQueryToHistory: (query: string) => void;
  clearError: () => void;
}

const stored = loadFromStorage();

export const useAppStore = create<AppState>((set, get) => ({
  databases: [],
  collections: stored?.collections || {},
  selectedDb: stored?.selectedDb || null,
  selectedCollection: stored?.selectedCollection || null,
  documents: [],
  loading: false,
  error: null,
  queryHistory: [],

  setSelectedDb: (db: string) => {
    const state = get();
    if (state.selectedDb === db) return;
    set({ selectedDb: db, selectedCollection: null, documents: [] });
    saveToStorage({ selectedDb: db, selectedCollection: null, collections: state.collections });
    get().loadCollections(db);
  },

  setSelectedCollection: (collection: string) => {
    const state = get();
    const { selectedDb } = state;
    if (!selectedDb) {
      useToastStore.getState().showToast('Please select a database first', 'warning');
      return;
    }
    if (state.selectedCollection === collection && state.selectedDb === selectedDb) {
      return;
    }
    set({ selectedCollection: collection, documents: [] });
    const updatedCollections = { ...state.collections };
    if (!updatedCollections[selectedDb]?.includes(collection)) {
      updatedCollections[selectedDb] = [...(updatedCollections[selectedDb] || []), collection];
    }
    set({ collections: updatedCollections });
    saveToStorage({ selectedDb, selectedCollection: collection, collections: updatedCollections });
    get().loadDocuments(selectedDb, collection);
  },

  setSelectedDbAndCollection: (db: string, collection: string) => {
    const state = get();
    const updatedCollections = { ...state.collections };
    if (!updatedCollections[db]?.includes(collection)) {
      updatedCollections[db] = [...(updatedCollections[db] || []), collection];
    }
    set({ 
      selectedDb: db, 
      selectedCollection: collection, 
      documents: [],
      collections: updatedCollections
    });
    saveToStorage({ selectedDb: db, selectedCollection: collection, collections: updatedCollections });
    get().loadCollections(db);
    get().loadDocuments(db, collection);
  },

  loadDatabases: async () => {
    set({ loading: true, error: null });
    try {
      const dbs = ['localmongo'];
      set({ databases: dbs, loading: false });
      const state = get();
      if (dbs.length > 0 && !state.selectedDb) {
        get().setSelectedDb(dbs[0]);
      } else if (state.selectedDb && state.selectedCollection) {
        get().loadDocuments(state.selectedDb, state.selectedCollection);
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to load databases', loading: false });
    }
  },

  loadCollections: async (db: string) => {
    set({ loading: false, error: null });
    const state = get();
    if (!state.collections[db]) {
      set((state) => ({
        collections: { ...state.collections, [db]: [] },
      }));
    }
  },

  createDatabase: async (name: string) => {
    set({ loading: true, error: null });
    try {
      await api.createDatabase({ name });
      const state = get();
      if (!state.databases.includes(name)) {
        set({ databases: [...state.databases, name], loading: false });
      } else {
        set({ loading: false });
      }
      useToastStore.getState().showToast(`Database "${name}" created`, 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create database';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
      throw err;
    }
  },

  createCollection: async (db: string, name: string) => {
    set({ loading: true, error: null });
    try {
      await api.insert(db, name, { documents: [{ _temp: true }] });
      const state = get();
      const updatedCollections = { ...state.collections };
      if (!updatedCollections[db]?.includes(name)) {
        updatedCollections[db] = [...(updatedCollections[db] || []), name];
      }
      set({ collections: updatedCollections, loading: false });
      saveToStorage({ selectedDb: state.selectedDb, selectedCollection: state.selectedCollection, collections: updatedCollections });
      useToastStore.getState().showToast(`Collection "${name}" created`, 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create collection';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
      throw err;
    }
  },

  renameCollection: async (db: string, oldName: string, newName: string) => {
    set({ loading: true, error: null });
    try {
      await api.renameCollection(db, oldName, { new_name: newName });
      const state = get();
      const updatedCollections = { ...state.collections };
      if (updatedCollections[db]) {
        updatedCollections[db] = updatedCollections[db].map((col) => (col === oldName ? newName : col));
      }
      set({ collections: updatedCollections, loading: false });
      saveToStorage({ selectedDb: state.selectedDb, selectedCollection: state.selectedCollection === oldName ? newName : state.selectedCollection, collections: updatedCollections });
      useToastStore.getState().showToast(`Collection renamed to "${newName}"`, 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to rename collection';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
      throw err;
    }
  },

  deleteCollection: async (db: string, name: string) => {
    set({ loading: true, error: null });
    try {
      await api.dropCollection(db, name);
      const state = get();
      const updatedCollections = { ...state.collections };
      if (updatedCollections[db]) {
        updatedCollections[db] = updatedCollections[db].filter((col) => col !== name);
      }
      set({ collections: updatedCollections, loading: false });
      saveToStorage({ selectedDb: state.selectedDb, selectedCollection: state.selectedCollection === name ? null : state.selectedCollection, collections: updatedCollections });
      useToastStore.getState().showToast(`Collection "${name}" deleted`, 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete collection';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
      throw err;
    }
  },

  loadDocuments: async (db: string, collection: string, filter?: Document) => {
    set({ loading: true, error: null });
    try {
      const result = await api.find(db, collection, { filter: filter || {}, limit: 100 });
      set({ documents: result.documents, loading: false });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load documents';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
    }
  },

  insertDocument: async (db: string, collection: string, doc: Document) => {
    set({ loading: true, error: null });
    try {
      await api.insert(db, collection, { documents: [doc] });
      await get().loadDocuments(db, collection);
      useToastStore.getState().showToast('Document inserted successfully', 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to insert document';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
    }
  },

  updateDocument: async (db: string, collection: string, filter: Document, update: Document) => {
    set({ loading: true, error: null });
    try {
      await api.update(db, collection, { filter, update });
      await get().loadDocuments(db, collection);
      useToastStore.getState().showToast('Document updated successfully', 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update document';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
    }
  },

  deleteDocument: async (db: string, collection: string, filter: Document) => {
    set({ loading: true, error: null });
    try {
      await api.delete(db, collection, { filter });
      await get().loadDocuments(db, collection);
      useToastStore.getState().showToast('Document deleted successfully', 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete document';
      set({ error: errorMsg, loading: false });
      useToastStore.getState().showToast(errorMsg, 'error');
    }
  },

  addQueryToHistory: (query: string) => {
    set((state) => ({
      queryHistory: [query, ...state.queryHistory.slice(0, 49)],
    }));
  },

  clearError: () => set({ error: null }),
}));
