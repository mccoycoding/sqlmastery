import { useEffect, useRef } from 'react';
import Editor, { type OnMount, type Monaco } from '@monaco-editor/react';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Monaco wrapped for SQL, themed to match the app's tokens rather than shipping
 * VS Code's default palette. Defines two themes (sqlmastery-dark/-light) once,
 * then switches between them with the app theme. Cmd/Ctrl+Enter runs via onRun.
 */
interface Props {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  height?: number | string;
  readOnly?: boolean;
}

let themesDefined = false;
function defineThemes(monaco: Monaco) {
  if (themesDefined) return;
  themesDefined = true;

  const rules = [
    { token: 'keyword.sql', foreground: '2dd4bf', fontStyle: 'bold' },
    { token: 'operator.sql', foreground: '94a1b9' },
    { token: 'string.sql', foreground: '4ade80' },
    { token: 'number.sql', foreground: 'f87171' },
    { token: 'comment.sql', foreground: '63708a', fontStyle: 'italic' },
    { token: 'predefined.sql', foreground: 'facc15' },
  ];

  monaco.editor.defineTheme('sqlmastery-dark', {
    base: 'vs-dark', inherit: true, rules,
    colors: {
      'editor.background': '#0d111a',
      'editor.foreground': '#e2e8f4',
      'editorLineNumber.foreground': '#3a4256',
      'editorLineNumber.activeForeground': '#94a1b9',
      'editor.selectionBackground': '#2dd4bf33',
      'editor.lineHighlightBackground': '#131925',
      'editorCursor.foreground': '#2dd4bf',
      'editorIndentGuide.background1': '#232c3e',
    },
  });

  monaco.editor.defineTheme('sqlmastery-light', {
    base: 'vs', inherit: true,
    rules: rules.map((r) =>
      r.token === 'keyword.sql' ? { ...r, foreground: '0d9488' } : r,
    ),
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#182030',
      'editorLineNumber.foreground': '#c3cee0',
      'editor.selectionBackground': '#0d948822',
      'editor.lineHighlightBackground': '#f1f5fa',
      'editorCursor.foreground': '#0d9488',
    },
  });
}

export function SqlEditor({ value, onChange, onRun, height = 200, readOnly }: Props) {
  const { theme } = useTheme();
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  const monacoRef = useRef<Monaco | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    defineThemes(monaco);
    monaco.editor.setTheme(theme === 'dark' ? 'sqlmastery-dark' : 'sqlmastery-light');
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current?.();
    });
  };

  useEffect(() => {
    monacoRef.current?.editor.setTheme(
      theme === 'dark' ? 'sqlmastery-dark' : 'sqlmastery-light',
    );
  }, [theme]);

  return (
    <Editor
      height={height}
      language="sql"
      value={value}
      onChange={(v) => onChange(v ?? '')}
      beforeMount={(m) => { monacoRef.current = m; defineThemes(m); }}
      onMount={handleMount}
      options={{
        readOnly,
        fontSize: 13,
        fontFamily: '"JetBrains Mono", monospace',
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        lineNumbersMinChars: 3,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: 'line',
        automaticLayout: true,
        tabSize: 2,
        wordWrap: 'on',
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
        overviewRulerLanes: 0,
      }}
    />
  );
}
