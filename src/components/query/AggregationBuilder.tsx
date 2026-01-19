import { useState } from 'react';
import { JSONEditor } from '../ui/JSONEditor';
import { api } from '../../services/api-generated';
import { useToastStore } from '../../store/useToastStore';
import type { Document } from '../../types/api-generated';

interface AggregationBuilderProps {
  db: string;
  collection: string;
}

export const AggregationBuilder = ({ db, collection }: AggregationBuilderProps) => {
  const [pipeline, setPipeline] = useState('[\n  { "$match": {} }\n]');
  const [results, setResults] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'json' | 'table'>('json');
  const showToast = useToastStore((state) => state.showToast);

  const executePipeline = async () => {
    if (!db || !collection) {
      const errorMsg = 'Please select a database and collection';
      setError(errorMsg);
      showToast(errorMsg, 'warning');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const pipelineArray = JSON.parse(pipeline);
      const response = await api.aggregate(db, collection, { pipeline: pipelineArray });
      setResults(response.documents);
      showToast(`Aggregation executed successfully. Found ${response.documents.length} document(s)`, 'success');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Invalid pipeline';
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-auto">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <h3 className="m-0 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Aggregation Pipeline</h3>
          <button 
            onClick={executePipeline} 
            disabled={loading}
            className="py-1.5 px-3.5 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-xs font-medium transition-all hover:bg-[#0052cc] disabled:opacity-50"
          >
            {loading ? 'Executing...' : 'Execute'}
          </button>
        </div>
        <JSONEditor value={pipeline} onChange={setPipeline} height="250px" />
        {error && <div className="p-2 bg-[#e53935] text-white rounded-md text-xs">{error}</div>}
      </div>

      <div className="flex flex-col gap-2 flex-1">
        <div className="flex justify-between items-center">
          <h3 className="m-0 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Results ({results.length})</h3>
          <div className="flex gap-1">
            <button
              className={`px-3 py-1 bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded cursor-pointer text-xs font-medium transition-all ${
                viewMode === 'json' 
                  ? 'bg-[#0066ff] text-white border-[#0066ff]' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#25282f] hover:text-gray-900 dark:hover:text-white'
              }`}
              onClick={() => setViewMode('json')}
            >
              JSON
            </button>
            <button
              className={`px-3 py-1 bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded cursor-pointer text-xs font-medium transition-all ${
                viewMode === 'table' 
                  ? 'bg-[#0066ff] text-white border-[#0066ff]' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#25282f] hover:text-gray-900 dark:hover:text-white'
              }`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>
        <div className="flex-1 min-h-[400px]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-[#25282f] rounded-md">No results</div>
          ) : viewMode === 'json' ? (
            <JSONEditor
              value={JSON.stringify(results, null, 2)}
              onChange={() => {}}
              readOnly
              height="400px"
            />
          ) : (
            <div className="overflow-auto bg-white dark:bg-[#1a1d23] rounded-md border border-gray-200 dark:border-[#2a2d35]">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {Object.keys(results[0] || {}).map((key) => (
                      <th key={key} className="bg-white dark:bg-[#1a1d23] py-2.5 px-4 text-left font-semibold text-[11px] uppercase text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-[#2a2d35] sticky top-0 tracking-wide">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((doc, idx) => (
                    <tr key={idx} className="transition-colors hover:bg-gray-50 dark:hover:bg-[#25282f]">
                      {Object.values(doc).map((val, vIdx) => (
                        <td key={vIdx} className="py-2.5 px-4 border-b border-gray-100 dark:border-[#2a2d35] text-xs text-gray-900 dark:text-white max-w-[300px] overflow-hidden text-ellipsis whitespace-nowrap">
                          {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
