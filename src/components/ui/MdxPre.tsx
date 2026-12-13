'use client';

import { isValidElement, useState, type ReactNode } from 'react';
import { Icon, MorphingIcon } from '@/components/ui/Icon';

function extractCodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractCodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractCodeText(node.props.children);
  }
  return '';
}

function detectLanguage(children: ReactNode): string | null {
  if (isValidElement<{ className?: string }>(children)) {
    const cls = children.props.className ?? '';
    const match = /language-([\w-]+)/.exec(cls);
    if (match) return match[1];
  }
  return null;
}

const SHELL_LANGS = new Set(['bash', 'sh', 'shell', 'zsh', 'powershell', 'pwsh', 'cmd', 'console']);

export function MdxPre({
  children,
  className = '',
  ...props
}: React.HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = useState(false);

  const codeText = extractCodeText(children).replace(/\n+$/, '');
  const lang = detectLanguage(children);
  const isShell = lang ? SHELL_LANGS.has(lang.toLowerCase()) : false;

  const handleCopy = async () => {
    if (!codeText) return;
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border-primary bg-bg-code">
      <div className="flex items-center justify-between border-b border-border-primary bg-bg-tertiary/70 px-3.5 py-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
          {isShell && <Icon name="terminal" size={12} className="text-accent" />}
          <span>{lang ?? 'output'}</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied command' : 'Copy command or code'}
          className="inline-flex items-center gap-1.5 rounded-md border border-border-primary bg-bg-primary px-2.5 py-1 text-xs font-medium text-text-secondary cursor-pointer transition-colors hover:border-border-secondary hover:text-text-primary"
        >
          <MorphingIcon
            active={copied}
            from="copy"
            to="check"
            size={13}
            spring="bouncy"
            className={copied ? 'text-success' : ''}
          />
          <span className={copied ? 'text-success' : ''}>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre
        {...props}
        className={`m-0 overflow-x-auto p-4 font-mono text-[13px] leading-[1.7] text-text-primary [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit [&_code]:rounded-none ${className}`}
      >
        {children}
      </pre>
    </div>
  );
}
