'use client';

import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { useTheme } from '@/hooks/useTheme';
import type { RustDiagnostic } from '@/lib/playground/diagnostics';

interface MonacoRustEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRun?: () => void;
  diagnostics: RustDiagnostic[];
  focusLine?: number | null;
}

function registerRustLanguageAndThemes(monaco: typeof Monaco) {
  if (!monaco.languages.getLanguages().some((lang) => lang.id === 'rust')) {
    monaco.languages.register({ id: 'rust' });
  }

  monaco.languages.setMonarchTokensProvider('rust', {
    keywords: [
      'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn',
      'else', 'enum', 'extern', 'false', 'fn', 'for', 'if', 'impl', 'in',
      'let', 'loop', 'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return',
      'self', 'Self', 'static', 'struct', 'super', 'trait', 'true', 'type',
      'unsafe', 'use', 'where', 'while',
    ],
    typeKeywords: [
      'bool', 'char', 'str', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize',
      'i8', 'i16', 'i32', 'i64', 'i128', 'isize', 'f32', 'f64',
      'String', 'Vec', 'Option', 'Result', 'Box', 'Rc', 'Arc', 'Mutex',
    ],
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/\/\*/, 'comment', '@comment'],
        [/#!?\[[^\]]*\]/, 'annotation'],
        [/[a-zA-Z_][\w$]*!/, 'macro'],
        [/'[a-zA-Z_]\w*/, 'type.identifier'],
        [/[a-zA-Z_][\w$]*/, {
          cases: {
            '@keywords': 'keyword',
            '@typeKeywords': 'type.identifier',
            '@default': 'identifier',
          },
        }],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/0[xob][0-9a-fA-F_]+/, 'number'],
        [/\d[\d_]*(\.\d[\d_]*)?/, 'number'],
        [/[{}()\[\]]/, '@brackets'],
        [/[+\-*/%&|^!<>=]+/, 'operator'],
      ],
      comment: [
        [/[^/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[/*]/, 'comment'],
      ],
    },
  });

  monaco.editor.defineTheme('rustlab-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'c93b10', fontStyle: 'bold' },
      { token: 'type.identifier', foreground: '0f766e' },
      { token: 'macro', foreground: '9a2c0c' },
      { token: 'string', foreground: '059669' },
      { token: 'number', foreground: 'b45309' },
      { token: 'comment', foreground: '737b8c', fontStyle: 'italic' },
      { token: 'annotation', foreground: '64748b' },
    ],
    colors: {
      'editor.background': '#f8f9fa',
      'editor.foreground': '#17191c',
      'editorLineNumber.foreground': '#9ca3af',
      'editorLineNumber.activeForeground': '#e04819',
      'editor.lineHighlightBackground': '#fff1eb55',
      'editorCursor.foreground': '#e04819',
      'editor.selectionBackground': '#fed7aa88',
    },
  });

  monaco.editor.defineTheme('rustlab-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'fb923c', fontStyle: 'bold' },
      { token: 'type.identifier', foreground: '2dd4bf' },
      { token: 'macro', foreground: 'fdba74' },
      { token: 'string', foreground: '34d399' },
      { token: 'number', foreground: 'fbbf24' },
      { token: 'comment', foreground: '737373', fontStyle: 'italic' },
      { token: 'annotation', foreground: 'a3a3a3' },
    ],
    colors: {
      'editor.background': '#141416',
      'editor.foreground': '#ededed',
      'editorLineNumber.foreground': '#52525b',
      'editorLineNumber.activeForeground': '#f97316',
      'editor.lineHighlightBackground': '#2d140a66',
      'editorCursor.foreground': '#f97316',
      'editor.selectionBackground': '#9a341288',
    },
  });
}

export default function MonacoRustEditor({
  value,
  onChange,
  onRun,
  diagnostics,
  focusLine,
}: MonacoRustEditorProps) {
  const { resolvedTheme } = useTheme();
  const monacoRef = useRef<typeof Monaco | null>(null);
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const onRunRef = useRef(onRun);

  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    registerRustLanguageAndThemes(monaco);
    monaco.editor.setTheme(resolvedTheme === 'dark' ? 'rustlab-dark' : 'rustlab-light');

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current?.();
    });
    editor.focus();
  };

  useEffect(() => {
    if (!monacoRef.current || !editorRef.current) return;
    const monaco = monacoRef.current;
    const model = editorRef.current.getModel();
    if (!model) return;

    const markers: Monaco.editor.IMarkerData[] = diagnostics.map((d) => ({
      severity:
        d.severity === 'warning'
          ? monaco.MarkerSeverity.Warning
          : monaco.MarkerSeverity.Error,
      message: d.code ? `[${d.code}] ${d.message}` : d.message,
      startLineNumber: d.line,
      startColumn: d.column,
      endLineNumber: d.line,
      endColumn: Math.max(d.endColumn, d.column + 1),
    }));

    monaco.editor.setModelMarkers(model, 'rustc', markers);
  }, [diagnostics]);

  useEffect(() => {
    if (!focusLine || !editorRef.current) return;
    editorRef.current.revealLineInCenter(focusLine);
    editorRef.current.setPosition({ lineNumber: focusLine, column: 1 });
    editorRef.current.focus();
  }, [focusLine]);

  return (
    <Editor
      height="100%"
      defaultLanguage="rust"
      language="rust"
      value={value}
      onChange={(next) => onChange(next ?? '')}
      onMount={handleMount}
      theme={resolvedTheme === 'dark' ? 'rustlab-dark' : 'rustlab-light'}
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        lineHeight: 22,
        fontFamily: 'Geist Mono, Consolas, monospace',
        fontLigatures: true,
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        scrollBeyondLastLine: false,
        padding: { top: 14, bottom: 14 },
        roundedSelection: true,
        renderLineHighlight: 'line',
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      }}
    />
  );
}
