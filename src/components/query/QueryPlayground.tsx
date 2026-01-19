import { useState, useRef } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { JSONEditor } from '../ui/JSONEditor';
import { api } from '../../services/api-generated';
import { useToastStore } from '../../store/useToastStore';
import type { Document } from '../../types/api-generated';

interface QueryPlaygroundProps {
  db: string;
  collection: string;
}

interface QueryTab {
  id: string;
  query: string;
  results: Document[];
  loading: boolean;
  error: string | null;
}

export const QueryPlayground = ({ db, collection }: QueryPlaygroundProps) => {
  const [tabs, setTabs] = useState<QueryTab[]>([{ id: '1', query: '{}', results: [], loading: false, error: null }]);
  const [activeTabId, setActiveTabId] = useState('1');
  const tabCounterRef = useRef(1);
  const { addQueryToHistory, queryHistory } = useAppStore();
  const showToast = useToastStore((state) => state.showToast);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  const executeQuery = async (tabId: string) => {
    if (!db || !collection) {
      const errorMsg = 'Please select a database and collection';
      showToast(errorMsg, 'warning');
      setTabs(prev => prev.map(t => t.id === tabId ? { ...t, error: errorMsg } : t));
      return;
    }

    const tab = tabs.find(t => t.id === tabId);
    if (!tab) return;

    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, loading: true, error: null } : t));

    try {
      const filter = JSON.parse(tab.query);
      const response = await api.find(db, collection, { filter, limit: 100 });
      setTabs(prev => prev.map(t => 
        t.id === tabId 
          ? { ...t, results: response.documents, loading: false, error: null }
          : t
      ));
      addQueryToHistory(tab.query);
      showToast(`Query executed successfully. Found ${response.documents.length} document(s)`, 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Invalid query';
      setTabs(prev => prev.map(t => 
        t.id === tabId 
          ? { ...t, loading: false, error: errorMsg }
          : t
      ));
      showToast(errorMsg, 'error');
    }
  };

  const addNewTab = () => {
    tabCounterRef.current += 1;
    const newTab: QueryTab = {
      id: String(tabCounterRef.current),
      query: '{}',
      results: [],
      loading: false,
      error: null
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const removeTab = (tabId: string) => {
    if (tabs.length === 1) return;
    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    if (activeTabId === tabId) {
      setActiveTabId(newTabs[0].id);
    }
  };

  const updateQuery = (tabId: string, query: string) => {
    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, query } : t));
  };

  const loadHistoryQuery = (historyQuery: string) => {
    updateQuery(activeTabId, historyQuery);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="bg-white dark:bg-[#1a1d23] border-b border-gray-200 dark:border-[#2a2d35] px-4">
        <div className="flex items-end gap-1 overflow-x-auto">
          {tabs.map(tab => (
            <div
              key={tab.id}
              className={`flex items-center gap-1 p-0 bg-transparent border-none relative top-px ${
                activeTabId === tab.id ? 'border-b-2 border-b-[#0066ff]' : 'border-b-2 border-b-transparent'
              }`}
            >
              <button
                className="py-3 px-4 bg-transparent border-none cursor-pointer text-[13px] text-gray-600 dark:text-gray-400 font-medium transition-colors hover:text-gray-900 dark:hover:text-white"
                onClick={() => setActiveTabId(tab.id)}
              >
                Query {tab.id}
              </button>
              {tabs.length > 1 && (
                <button
                  className="p-1 bg-transparent border-none cursor-pointer text-base text-gray-400 dark:text-gray-500 leading-none rounded transition-all flex items-center justify-center w-5 h-5 hover:bg-gray-100 dark:hover:bg-[#25282f] hover:text-gray-900 dark:hover:text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTab(tab.id);
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button 
            className="py-3 px-4 bg-transparent border-none cursor-pointer text-lg text-gray-600 dark:text-gray-400 font-medium transition-all rounded ml-1 hover:bg-gray-100 dark:hover:bg-[#25282f] hover:text-[#0066ff]"
            onClick={addNewTab}
          >
            +
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4 p-4 overflow-auto">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <h3 className="m-0 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Query</h3>
            <button 
              onClick={() => executeQuery(activeTabId)} 
              disabled={activeTab.loading}
              className="py-1.5 px-3.5 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-xs font-medium transition-all hover:bg-[#0052cc] disabled:opacity-50"
            >
              {activeTab.loading ? 'Executing...' : 'Execute'}
            </button>
          </div>
          <JSONEditor 
            value={activeTab.query} 
            onChange={(value) => updateQuery(activeTabId, value)} 
            height="200px" 
          />
          {activeTab.error && <div className="p-2 bg-[#e53935] text-white rounded-md text-xs">{activeTab.error}</div>}
        </div>

        {queryHistory.length > 0 && (
          <div className="bg-gray-50 dark:bg-[#25282f] p-4 rounded-md border border-gray-200 dark:border-[#2a2d35]">
            <h4 className="m-0 mb-2 text-[11px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">History</h4>
            <ul className="list-none m-0 p-0">
              {queryHistory.slice(0, 10).map((q, idx) => (
                <li 
                  key={idx} 
                  onClick={() => loadHistoryQuery(q)}
                  className="py-1.5 px-2 cursor-pointer rounded text-xs font-mono mb-1 text-gray-600 dark:text-gray-400 transition-all hover:bg-white dark:hover:bg-[#1a1d23] hover:text-gray-900 dark:hover:text-white"
                >
                  {q.slice(0, 50)}...
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-2 flex-1">
          <h3 className="m-0 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Results ({activeTab.results.length})</h3>
          <div className="flex-1 min-h-[300px]">
            {activeTab.results.length === 0 ? (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-[#25282f] rounded-md">No results</div>
            ) : (
              <JSONEditor
                value={JSON.stringify(activeTab.results, null, 2)}
                onChange={() => {}}
                readOnly
                height="300px"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
