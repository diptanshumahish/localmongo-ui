import { useState, useImperativeHandle, forwardRef } from 'react';
import { Plus, Trash2, ChevronRight, ChevronDown } from 'lucide-react';
import type { Document } from '../../types/api-generated';

type FieldType = 'string' | 'number' | 'boolean' | 'null' | 'object' | 'array';

interface Field {
  id: string;
  key: string;
  type: FieldType;
  value: any;
  children?: Field[];
  parentId?: string;
  level: number;
}

interface DocumentFormProps {
  initialValue?: Document;
  onSubmit: (doc: Document) => void;
  onCancel: () => void;
  loading?: boolean;
  hideHeader?: boolean;
}

export interface DocumentFormRef {
  submit: () => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const convertFieldsToDocument = (fields: Field[]): Document => {
  const doc: Document = {};
  
  fields.forEach(field => {
    if (!field.parentId) {
      doc[field.key] = convertFieldValue(field);
    }
  });
  
  return doc;
};

const convertFieldValue = (field: Field): any => {
  switch (field.type) {
    case 'string':
      return field.value || '';
    case 'number':
      const num = parseFloat(field.value);
      return isNaN(num) ? 0 : num;
    case 'boolean':
      return field.value === true || field.value === 'true';
    case 'null':
      return null;
    case 'array':
      if (field.children && field.children.length > 0) {
        return field.children.map(child => convertFieldValue(child));
      }
      return [];
    case 'object':
      if (field.children && field.children.length > 0) {
        const obj: Document = {};
        field.children.forEach(child => {
          obj[child.key] = convertFieldValue(child);
        });
        return obj;
      }
      return {};
    default:
      return field.value;
  }
};

const convertDocumentToFields = (doc: Document, level: number = 0, parentId?: string): Field[] => {
  const fields: Field[] = [];
  
  Object.entries(doc).forEach(([key, value]) => {
    const fieldId = generateId();
    let type: FieldType = 'string';
    let fieldValue: any = value;
    let children: Field[] | undefined;
    
    if (value === null) {
      type = 'null';
    } else if (typeof value === 'boolean') {
      type = 'boolean';
    } else if (typeof value === 'number') {
      type = 'number';
    } else if (Array.isArray(value)) {
      type = 'array';
      children = value.map((item, index) => {
        const itemId = generateId();
        let itemType: FieldType = 'string';
        let itemValue: any = item;
        let itemChildren: Field[] | undefined;
        
        if (item === null) {
          itemType = 'null';
        } else if (typeof item === 'boolean') {
          itemType = 'boolean';
        } else if (typeof item === 'number') {
          itemType = 'number';
        } else if (Array.isArray(item)) {
          itemType = 'array';
          itemChildren = item.map((subItem, subIndex) => {
            const subItemId = generateId();
            return {
              id: subItemId,
              key: subIndex.toString(),
              type: typeof subItem === 'object' && subItem !== null ? 'object' : typeof subItem as FieldType,
              value: subItem,
              parentId: itemId,
              level: level + 2,
            };
          });
        } else if (typeof item === 'object' && item !== null) {
          itemType = 'object';
          itemChildren = convertDocumentToFields(item as Document, level + 2, itemId);
        }
        
        return {
          id: itemId,
          key: index.toString(),
          type: itemType,
          value: itemValue,
          children: itemChildren,
          parentId: fieldId,
          level: level + 1,
        };
      });
    } else if (typeof value === 'object' && value !== null) {
      type = 'object';
      children = convertDocumentToFields(value as Document, level + 1, fieldId);
    }
    
    fields.push({
      id: fieldId,
      key,
      type,
      value: fieldValue,
      children,
      parentId,
      level,
    });
  });
  
  return fields;
};

export const DocumentForm = forwardRef<DocumentFormRef, DocumentFormProps>(
  ({ initialValue, onSubmit, onCancel, loading, hideHeader = false }, ref) => {
  const [fields, setFields] = useState<Field[]>(() => {
    if (initialValue) {
      return convertDocumentToFields(initialValue);
    }
    return [];
  });
  const [expandedFields, setExpandedFields] = useState<Set<string>>(new Set());

  const findFieldById = (fieldList: Field[], id: string): Field | null => {
    for (const f of fieldList) {
      if (f.id === id) return f;
      if (f.children) {
        const found = findFieldById(f.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const addField = (parentId?: string) => {
    let key = '';
    if (parentId) {
      const parent = findFieldById(fields, parentId);
      if (parent?.type === 'array') {
        const currentCount = parent.children?.length || 0;
        key = currentCount.toString();
      }
    }
    
    const newField: Field = {
      id: generateId(),
      key,
      type: 'string',
      value: '',
      parentId,
      level: parentId ? (findFieldById(fields, parentId)?.level || 0) + 1 : 0,
    };
    
    if (parentId) {
      setFields(prev => {
        const updateFieldRecursive = (fieldList: Field[]): Field[] => {
          return fieldList.map(f => {
            if (f.id === parentId) {
              return { ...f, children: [...(f.children || []), newField] };
            }
            if (f.children) {
              return { ...f, children: updateFieldRecursive(f.children) };
            }
            return f;
          });
        };
        return updateFieldRecursive(prev);
      });
    } else {
      setFields(prev => [...prev, newField]);
    }
  };

  const removeField = (id: string) => {
    setFields(prev => {
      const removeFieldAndChildren = (fieldList: Field[]): Field[] => {
        return fieldList
          .filter(f => f.id !== id)
          .map(f => ({
            ...f,
            children: f.children ? removeFieldAndChildren(f.children) : undefined,
          }));
      };
      return removeFieldAndChildren(prev);
    });
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    setFields(prev => {
      const updateFieldRecursive = (fieldList: Field[]): Field[] => {
        return fieldList.map(f => {
          if (f.id === id) {
            const updated = { ...f, ...updates };
            if (updates.type === 'object' || updates.type === 'array') {
              if (!updated.children) {
                updated.children = [];
              }
            } else {
              updated.children = undefined;
            }
            return updated;
          }
          if (f.children) {
            return { ...f, children: updateFieldRecursive(f.children) };
          }
          return f;
        });
      };
      return updateFieldRecursive(prev);
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedFields(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSubmit = () => {
    const doc = convertFieldsToDocument(fields);
    onSubmit(doc);
  };

  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  const isArrayItem = (field: Field): boolean => {
    if (!field.parentId) return false;
    const findParent = (fieldList: Field[]): Field | null => {
      for (const f of fieldList) {
        if (f.id === field.parentId) return f;
        if (f.children) {
          const found = findParent(f.children);
          if (found) return found;
        }
      }
      return null;
    };
    const parent = findParent(fields);
    return parent?.type === 'array';
  };

  const renderField = (field: Field) => {
    const isExpanded = expandedFields.has(field.id);
    const canHaveChildren = field.type === 'object' || field.type === 'array';
    const hasChildren = field.children && field.children.length > 0;
    const isItem = isArrayItem(field);

    return (
      <div key={field.id} className="mb-2" style={{ marginLeft: `${field.level * 24}px` }}>
        <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-[#25282f] rounded border border-gray-200 dark:border-[#2a2d35]">
          {canHaveChildren && (
            <button
              onClick={() => toggleExpand(field.id)}
              className="p-1 hover:bg-gray-200 dark:hover:bg-[#1a1d23] rounded transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              )}
            </button>
          )}
          {!canHaveChildren && <div className="w-6" />}
          
          {isItem ? (
            <div className="flex-1 py-1.5 px-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#1a1d23] rounded border border-gray-200 dark:border-[#2a2d35]">
              Index: {field.key}
            </div>
          ) : (
            <input
              type="text"
              placeholder="Field name"
              value={field.key}
              onChange={(e) => updateField(field.id, { key: e.target.value })}
              className="flex-1 py-1.5 px-2 border border-gray-200 dark:border-[#2a2d35] rounded text-sm bg-white dark:bg-[#1a1d23] text-gray-900 dark:text-white focus:outline-none focus:border-[#0066ff]"
            />
          )}
          
          <select
            value={field.type}
            onChange={(e) => {
              const newType = e.target.value as FieldType;
              updateField(field.id, { type: newType, value: newType === 'array' || newType === 'object' ? undefined : '' });
              if (newType === 'object' || newType === 'array') {
                setExpandedFields(prev => new Set(prev).add(field.id));
              }
            }}
            className="py-1.5 px-2 border border-gray-200 dark:border-[#2a2d35] rounded text-sm bg-white dark:bg-[#1a1d23] text-gray-900 dark:text-white focus:outline-none focus:border-[#0066ff]"
          >
            <option value="string">string</option>
            <option value="number">number</option>
            <option value="boolean">boolean</option>
            <option value="null">null</option>
            <option value="object">object</option>
            <option value="array">array</option>
          </select>
          
          {field.type === 'string' && (
            <input
              type="text"
              placeholder="Value"
              value={field.value || ''}
              onChange={(e) => updateField(field.id, { value: e.target.value })}
              className="flex-1 py-1.5 px-2 border border-gray-200 dark:border-[#2a2d35] rounded text-sm bg-white dark:bg-[#1a1d23] text-gray-900 dark:text-white focus:outline-none focus:border-[#0066ff]"
            />
          )}
          
          {field.type === 'number' && (
            <input
              type="number"
              placeholder="Value"
              value={field.value || ''}
              onChange={(e) => updateField(field.id, { value: e.target.value })}
              className="flex-1 py-1.5 px-2 border border-gray-200 dark:border-[#2a2d35] rounded text-sm bg-white dark:bg-[#1a1d23] text-gray-900 dark:text-white focus:outline-none focus:border-[#0066ff]"
            />
          )}
          
          {field.type === 'boolean' && (
            <select
              value={String(field.value)}
              onChange={(e) => updateField(field.id, { value: e.target.value === 'true' })}
              className="flex-1 py-1.5 px-2 border border-gray-200 dark:border-[#2a2d35] rounded text-sm bg-white dark:bg-[#1a1d23] text-gray-900 dark:text-white focus:outline-none focus:border-[#0066ff]"
            >
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          )}
          
          {field.type === 'null' && (
            <div className="flex-1 py-1.5 px-2 text-sm text-gray-500 dark:text-gray-400 italic">
              null
            </div>
          )}
          
          {field.type === 'object' && (
            <div className="flex-1 py-1.5 px-2 text-sm text-gray-500 dark:text-gray-400">
              {hasChildren ? `${field.children?.length} fields` : 'empty object'}
            </div>
          )}
          
          {field.type === 'array' && (
            <div className="flex-1 py-1.5 px-2 text-sm text-gray-500 dark:text-gray-400">
              {hasChildren ? `${field.children?.length} items` : 'empty array'}
            </div>
          )}
          
          <button
            onClick={() => removeField(field.id)}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors text-red-600 dark:text-red-400"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        
        {canHaveChildren && isExpanded && (
          <div className="mt-2">
            {field.children?.map(child => renderField(child))}
            <button
              onClick={() => addField(field.id)}
              className="mt-2 flex items-center gap-2 px-3 py-1.5 text-sm text-[#0066ff] hover:bg-[#e6f0ff] dark:hover:bg-[#1e3a5f] rounded transition-colors"
              style={{ marginLeft: `${(field.level + 1) * 24}px` }}
            >
              <Plus className="w-4 h-4" />
              Add {field.type === 'array' ? 'item' : 'field'}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1d23] overflow-hidden">
      {!hideHeader && (
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight m-0">
            {initialValue ? 'Edit Document' : 'Insert Document'}
          </h2>
          <div className="flex gap-2">
            <button 
              onClick={onCancel}
              className="px-4 py-2 border border-gray-200 dark:border-[#2a2d35] bg-white dark:bg-[#1a1d23] rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-gray-50 dark:hover:bg-[#25282f] hover:border-gray-200 dark:hover:border-[#3a3d45] text-gray-600 dark:text-gray-400"
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={loading}
              className="px-4 py-2 border-none bg-[#0066ff] text-white rounded-md cursor-pointer text-sm font-medium transition-all hover:bg-[#0052cc] disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      )}
      <div className="flex-1 overflow-auto p-6">
        {fields.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No fields added yet</p>
            <button
              onClick={() => addField()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0066ff] text-white rounded-md font-medium transition-all hover:bg-[#0052cc]"
            >
              <Plus className="w-4 h-4" />
              Add Field
            </button>
          </div>
        ) : (
          <div>
            {fields.map(field => renderField(field))}
            <button
              onClick={() => addField()}
              className="mt-4 flex items-center gap-2 px-4 py-2 text-sm text-[#0066ff] hover:bg-[#e6f0ff] dark:hover:bg-[#1e3a5f] rounded transition-colors border border-[#0066ff]"
            >
              <Plus className="w-4 h-4" />
              Add Field
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

DocumentForm.displayName = 'DocumentForm';
