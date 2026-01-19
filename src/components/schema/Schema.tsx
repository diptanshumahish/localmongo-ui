import { useEffect, useState } from 'react';
import { api } from '../../services/api-generated';
import { JSONEditor } from '../ui/JSONEditor';

interface SchemaProps {
  db: string;
  collection: string;
}

export const Schema = ({ db, collection }: SchemaProps) => {
  const [schema, setSchema] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db || !collection) return;

    const loadSchema = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await api.schema(db, collection);
        setSchema(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load schema');
      } finally {
        setLoading(false);
      }
    };

    loadSchema();
  }, [db, collection]);

  if (loading) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading schema...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-[#e53935]">{error}</div>
      </div>
    );
  }

  if (!schema) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">No schema available</div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="mb-6">
        <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm">
          <h3 className="m-0 mb-2 text-[11px] font-semibold uppercase text-gray-600 dark:text-gray-400 tracking-wide">Document Count</h3>
          <div className="text-[28px] font-bold text-[#0066ff] tracking-tight">{schema.document_count.toLocaleString()}</div>
        </div>
      </div>
      <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm">
        <h3 className="m-0 mb-4 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Collection Schema</h3>
        <JSONEditor
          value={JSON.stringify(schema.schema, null, 2)}
          onChange={() => {}}
          readOnly={true}
          height="calc(100vh - 300px)"
        />
      </div>
    </div>
  );
};
