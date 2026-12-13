'use client';

import { useState } from 'react';
import { Icon, MorphingIcon } from './Icon';
import { Button } from './Button';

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
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const lines = code.split('\n');

  return (
    <div className="relative group rounded-lg border border-border-primary overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-bg-tertiary border-b border-border-primary">
        <span className="text-sm text-text-tertiary font-mono">{filename ?? language}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-tertiary uppercase">{language}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            aria-label={copied ? 'Copied' : 'Copy code'}
            className="h-8 w-8 p-0"
          >
            <MorphingIcon active={copied} from="copy" to="check" size={14} spring="bouncy" />
          </Button>
          {editable && onRun && (
            <Button
              variant="primary"
              size="sm"
              onClick={onRun}
              disabled={running}
              loading={running}
              className="h-8 gap-1.5"
            >
              <MorphingIcon active={running} from="play" to="pause" size={14} />
              <span className="hidden sm:inline">Run</span>
            </Button>
          )}
          {editable && onFormat && (
            <Button variant="ghost" size="sm" onClick={onFormat} className="h-8 w-8 p-0" aria-label="Format code">
              <Icon name="code" size={14} />
            </Button>
          )}
          {editable && onReset && (
            <Button variant="ghost" size="sm" onClick={onReset} className="h-8 w-8 p-0" aria-label="Reset code">
              <Icon name="reset" size={14} />
            </Button>
          )}
        </div>
      </div>
      <pre className="bg-bg-code p-4 overflow-x-auto m-0" style={{ fontFamily: 'var(--font-mono-stack)', fontSize: '0.875rem', lineHeight: '1.7' }}>
        <code className={`language-${language}`}>
          {lines.map((line, index) => (
            <div
              key={index}
              className={`relative ${highlightLines.includes(index + 1) ? 'bg-accent-light/50' : ''}`}
              style={{ minWidth: 'min-content' }}
            >
              <span className="inline-block w-8 text-right text-text-tertiary pr-3 select-none" aria-hidden="true">
                {index + 1}
              </span>
              <span className="inline-block">{line}</span>
              <br />
            </div>
          ))}
        </code>
      </pre>
      {output && (
        <div className="p-4 bg-bg-tertiary border-t border-border-primary">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-text-secondary">Output</span>
          </div>
          <pre className="font-mono text-sm whitespace-pre-wrap text-text-secondary m-0">{output}</pre>
        </div>
      )}
    </div>
  );
}

interface CodeTabsProps {
  tabs: { label: string; code: string; filename?: string; language?: string }[];
  defaultTab?: number;
}

export function CodeTabs({ tabs, defaultTab = 0 }: CodeTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div className="border border-border-primary rounded-lg overflow-hidden">
      <div className="flex border-b border-border-primary bg-bg-tertiary" role="tablist">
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
      <div className="p-0">
        <CodeBlock
          code={tabs[activeTab].code}
          filename={tabs[activeTab].filename}
          language={tabs[activeTab].language}
        />
      </div>
    </div>
  );
}
