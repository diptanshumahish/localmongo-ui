import { useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useThemeStore } from '../../store/useThemeStore';

interface JSONEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  height?: string;
}

const defineThemes = (monaco: any) => {
  monaco.editor.defineTheme('app-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'delimiter.bracket.json', foreground: 'd1d5db' },
      { token: 'delimiter.colon.json', foreground: 'd1d5db' },
      { token: 'delimiter.comma.json', foreground: 'd1d5db' },
      { token: 'string.value.json', foreground: 'ffffff' },
      { token: 'string.key.json', foreground: '#0066ff' },
      { token: 'number.json', foreground: 'ffffff' },
      { token: 'keyword.json', foreground: 'ffffff' },
    ],
    colors: {
      'editor.background': '#1a1d23',
      'editor.foreground': '#ffffff',
      'editorLineNumber.foreground': '#9ca3af',
      'editorLineNumber.activeForeground': '#d1d5db',
      'editor.selectionBackground': '#0066ff40',
      'editor.lineHighlightBackground': '#25282f',
      'editorCursor.foreground': '#0066ff',
    },
  });

  monaco.editor.defineTheme('app-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'delimiter.bracket.json', foreground: '1a1d23' },
      { token: 'delimiter.colon.json', foreground: '1a1d23' },
      { token: 'delimiter.comma.json', foreground: '1a1d23' },
      { token: 'string.value.json', foreground: '1a1d23' },
      { token: 'string.key.json', foreground: '#0066ff' },
      { token: 'number.json', foreground: '1a1d23' },
      { token: 'keyword.json', foreground: '1a1d23' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#1a1d23',
      'editorLineNumber.foreground': '#8b92a3',
      'editorLineNumber.activeForeground': '#5a5f6d',
      'editor.selectionBackground': '#0066ff20',
      'editor.lineHighlightBackground': '#f5f6f8',
      'editorCursor.foreground': '#0066ff',
    },
  });
};

export const JSONEditor = ({
  value,
  onChange,
  readOnly = false,
  height = '400px',
}: JSONEditorProps) => {
  const editorRef = useRef<any>(null);
  const theme = useThemeStore((state) => state.theme);

  const handleEditorWillMount = (monaco: any) => {
    defineThemes(monaco);
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(value);
      const formatted = JSON.stringify(parsed, null, 2);
      onChange(formatted);
    } catch (err) {
      console.error('Invalid JSON:', err);
    }
  };

  return (
    <div className="flex flex-col border border-gray-200 dark:border-[#2a2d35] rounded-md overflow-hidden">
      <div className="bg-gray-50 dark:bg-[#25282f] p-2 border-b border-gray-200 dark:border-[#2a2d35] flex gap-2">
        <button 
          onClick={formatJSON}
          className="px-3 py-1 bg-[#0066ff] text-white border-none rounded cursor-pointer text-xs font-medium transition-all hover:bg-[#0052cc]"
        >
          Format
        </button>
      </div>
      <Editor
        height={height}
        defaultLanguage="json"
        value={value}
        onChange={(val) => onChange(val || '')}
        beforeMount={handleEditorWillMount}
        onMount={handleEditorDidMount}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
        }}
        theme={theme === 'dark' ? 'app-dark' : 'app-light'}
      />
    </div>
  );
};
