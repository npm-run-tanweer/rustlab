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
  const downloadName = filename ?? `snippet.${defaultExtension(language)}`;

  return (
    <ShadcnCodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <Icon
            name={isShell ? 'terminal' : 'file-text'}
            size={14}
            className={isShell ? 'text-accent' : 'text-text-tertiary'}
          />
          <span className="truncate">{filename ?? language}</span>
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
