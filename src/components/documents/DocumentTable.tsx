import { useState, Fragment } from 'react';
import type { Document } from '../../types/api-generated';

interface DocumentTableProps {
  documents: Document[];
  onEdit: (doc: Document) => void;
  onDelete: (doc: Document) => void;
}

export const DocumentTable = ({ documents, onEdit, onDelete }: DocumentTableProps) => {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const toggleRow = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  const formatValue = (value: any): string => {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'object') {
      if (value.$oid) return value.$oid;
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  const formatId = (id: any): string => {
    if (!id) return 'N/A';
    if (typeof id === 'object' && id.$oid) return id.$oid;
    return String(id);
  };

  return (
    <div className="flex-1 overflow-auto bg-white dark:bg-[#1a1d23]">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="w-10 bg-white dark:bg-[#1a1d23] py-3 px-4 text-left font-semibold text-[11px] uppercase text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-[#2a2d35] sticky top-0 z-[1] tracking-wide"></th>
            <th className="bg-white dark:bg-[#1a1d23] py-3 px-4 text-left font-semibold text-[11px] uppercase text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-[#2a2d35] sticky top-0 z-[1] tracking-wide">_id</th>
            <th className="bg-white dark:bg-[#1a1d23] py-3 px-4 text-left font-semibold text-[11px] uppercase text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-[#2a2d35] sticky top-0 z-[1] tracking-wide">Preview</th>
            <th className="w-[120px] bg-white dark:bg-[#1a1d23] py-3 px-4 text-left font-semibold text-[11px] uppercase text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-[#2a2d35] sticky top-0 z-[1] tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody>
          {documents.length === 0 ? (
            <tr>
              <td colSpan={4} className="text-center p-8 text-gray-500 dark:text-gray-500 text-sm">
                No documents found
              </td>
            </tr>
          ) : (
            documents.map((doc, index) => {
              const isExpanded = expandedRows.has(index);
              const preview = Object.entries(doc)
                .slice(0, 3)
                .map(([key, value]) => `${key}: ${formatValue(value).slice(0, 30)}`)
                .join(', ');

              return (
                <Fragment key={index}>
                  <tr className="transition-colors hover:bg-gray-50 dark:hover:bg-[#25282f]">
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-[#2a2d35] text-[13px] text-gray-900 dark:text-white">
                      <button
                        className="bg-[#0066ff] text-white border-none w-6 h-6 rounded cursor-pointer text-sm font-semibold transition-all flex items-center justify-center p-0 hover:bg-[#0052cc]"
                        onClick={() => toggleRow(index)}
                      >
                        {isExpanded ? '−' : '+'}
                      </button>
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-[#2a2d35] text-xs font-mono text-[#0066ff] max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">{formatId(doc._id)}</td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-[#2a2d35] text-[13px] text-gray-600 dark:text-gray-400 max-w-[500px] overflow-hidden text-ellipsis whitespace-nowrap">{preview}</td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-[#2a2d35]">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onEdit(doc)}
                          className="py-1.5 px-3 border border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23] rounded cursor-pointer text-xs font-medium transition-all hover:bg-gray-50 dark:hover:bg-[#25282f] hover:border-gray-200 dark:hover:border-[#3a3d45] text-[#0066ff] border-[#0066ff] hover:bg-[#e6f0ff] dark:hover:bg-[#1e3a5f] hover:border-[#0066ff]"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => onDelete(doc)}
                          className="py-1.5 px-3 border border-[#e53935] bg-white dark:bg-[#1a1d23] rounded cursor-pointer text-xs font-medium transition-all hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-[#e53935] text-[#e53935]"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={4} className="bg-gray-50 dark:bg-[#25282f] p-6">
                        <pre className="m-0 text-xs text-gray-900 dark:text-white whitespace-pre-wrap break-words font-mono leading-relaxed">{JSON.stringify(doc, null, 2)}</pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
