'use client';

import { useState } from 'react';
import { Icon, MorphingIcon } from './Icon';
import { Button } from './Button';
import {
  ShadcnCodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockWrapButton,
  CodeBlockDownloadButton,
  CodeBlockContent,
  CodeBlockLine,
  CodeBlockFooter,
} from './shadcn-code-block';
import { useHighlightedCode } from '@/hooks/use-highlighted-code';

const SHELL_LANGS = new Set(['bash', 'sh', 'shell', 'zsh', 'powershell', 'pwsh', 'cmd', 'console']);

function defaultExtension(lang: string) {
  switch (lang.toLowerCase()) {
    case 'rust':
    case 'rs':
      return 'rs';
    case 'toml':
      return 'toml';
    case 'bash':
    case 'sh':
    case 'shell':
    case 'zsh':
      return 'sh';
    case 'powershell':
    case 'pwsh':
      return 'ps1';
    case 'typescript':
    case 'ts':
      return 'ts';
    case 'tsx':
      return 'tsx';
    case 'javascript':
    case 'js':
      return 'js';
    case 'json':
      return 'json';
    default:
      return 'txt';
  }
}

function resolveDownloadName(filename: string | undefined, language: string): string {
  const ext = defaultExtension(language);
  const base = (filename ?? '').trim();
  if (!base) return `snippet.${ext}`;
  const leaf = base.split('/').pop() || base;
  if (/\.[a-z0-9]+$/i.test(leaf)) {
    return leaf;
  }
  const normalized = SHELL_LANGS.has(leaf.toLowerCase()) ? 'commands' : leaf;
  return `${normalized}.${ext}`;
}

function LanguageFileIcon({ language, filename }: { language: string; filename?: string }) {
  const lang = language.toLowerCase();
  const ext = filename?.split('.').pop()?.toLowerCase();

  if (lang === 'rust' || lang === 'rs' || ext === 'rs') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-accent"
      >
        {/* Stylized Rust cog + core ring */}
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  if (SHELL_LANGS.has(lang) || ext === 'sh' || ext === 'ps1') {
    return <Icon name="terminal" size={14} className="text-accent" />;
  }

  if (lang === 'toml' || ext === 'toml') {
    return <Icon name="package" size={14} className="text-amber-600 dark:text-amber-400" />;
  }

  if (lang === 'json' || ext === 'json') {
    return <Icon name="braces" size={14} className="text-info" />;
  }

  return <Icon name="file-text" size={14} className="text-text-tertiary" />;
}
interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
  editable?: boolean;
  highlightLines?: number[];
  output?: string;
  onRun?: () => void;
  onFormat?: () => void;
  onReset?: () => void;
  running?: boolean;
  lineNumbers?: boolean;
}

export function CodeBlock({
  code,
  filename,
  language = 'rust',
  editable = false,
  highlightLines = [],
  output,
  onRun,
  onFormat,
  onReset,
  running = false,
  lineNumbers,
}: CodeBlockProps) {
  const [wrapped, setWrapped] = useState(false);
  const cleanCode = code.replace(/\n+$/, '');
  const lines = useHighlightedCode(cleanCode, language);
  const isShell = SHELL_LANGS.has(language.toLowerCase());
  const showNumbers = lineNumbers ?? (lines.length > 1 || !isShell);
  const downloadName = resolveDownloadName(filename, language);

  return (
    <ShadcnCodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <LanguageFileIcon language={language} filename={filename} />
          <span className="truncate font-mono text-xs">{filename ?? language}</span>
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockWrapButton wrapped={wrapped} onToggle={() => setWrapped((w) => !w)} />
          <CodeBlockDownloadButton value={cleanCode} filename={downloadName} />
          <CodeBlockCopyButton value={cleanCode} />
          {editable && onRun && (
            <Button
              variant="primary"
              size="sm"
              onClick={onRun}
              disabled={running}
              loading={running}
              className="ml-1 h-7 gap-1 px-2.5 text-xs"
            >
              <MorphingIcon active={running} from="play" to="pause" size={12} />
              <span className="hidden sm:inline">Run</span>
            </Button>
          )}
          {editable && onFormat && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onFormat}
              className="h-7 w-7 p-0"
              aria-label="Format code"
            >
              <Icon name="code" size={13} />
            </Button>
          )}
          {editable && onReset && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-7 w-7 p-0"
              aria-label="Reset code"
            >
              <Icon name="reset" size={13} />
            </Button>
          )}
        </CodeBlockActions>
      </CodeBlockHeader>

      <CodeBlockContent lineNumbers={showNumbers} wrap={wrapped}>
        {lines.map((line, index) => (
          <CodeBlockLine
            key={index}
            variant={highlightLines.includes(index + 1) ? 'highlighted' : 'default'}
          >
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>

      {output && (
        <CodeBlockFooter className="flex-col items-stretch gap-1.5 bg-bg-tertiary/70 py-3">
          <span className="text-xs font-medium text-text-secondary">Output</span>
          <pre className="m-0 font-mono text-xs whitespace-pre-wrap text-text-secondary">
            {output}
          </pre>
        </CodeBlockFooter>
      )}
    </ShadcnCodeBlock>
  );
}

interface CodeTabsProps {
  tabs: { label: string; code: string; filename?: string; language?: string }[];
  defaultTab?: number;
}

export function CodeTabs({ tabs, defaultTab = 0 }: CodeTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border-primary bg-bg-secondary/60">
      <div className="flex border-b border-border-primary bg-bg-tertiary/60" role="tablist">
        {tabs.map((tab, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActiveTab(index)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
              activeTab === index
                ? 'border-accent text-text-primary bg-bg-primary'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
            role="tab"
            aria-selected={activeTab === index}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="[&_[data-slot=code-block]]:border-0 [&_[data-slot=code-block]]:rounded-none">
        <CodeBlock
          code={tabs[activeTab].code}
          filename={tabs[activeTab].filename}
          language={tabs[activeTab].language}
        />
      </div>
    </div>
  );
}
