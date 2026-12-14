'use client';

import { isValidElement, type ReactNode } from 'react';
import { CodeBlock } from '@/components/ui/CodeBlock';

function extractCodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractCodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractCodeText(node.props.children);
  }
  return '';
}

function detectCodeMeta(children: ReactNode): { lang: string; meta: string } {
  if (isValidElement<{ className?: string; 'data-meta'?: string }>(children)) {
    const cls = children.props.className ?? '';
    const match = /language-([\w-]+)/.exec(cls);
    const lang = match ? match[1].toLowerCase() : 'text';
    const meta = children.props['data-meta'] ?? '';
    return { lang, meta };
  }
  return { lang: 'text', meta: '' };
}

function parseFilenameFromMeta(meta: string): string | null {
  if (!meta) return null;
  const quoted = /(?:title|filename|file)=["']([^"']+)["']/.exec(meta);
  if (quoted) return quoted[1].trim();
  const bare = /(?:^|\s)([\w./-]+\.(?:rs|toml|sh|ps1|json|yaml|yml|txt|md))(?:\s|$)/.exec(meta);
  if (bare) return bare[1].trim();
  return null;
}

function inferFilenameFromContent(lang: string, codeText: string): string {
  const firstLine = codeText.split('\n')[0]?.trim() ?? '';
  // Match explicit path hints in leading comment like `// src/lib.rs` or `# Cargo.toml`
  const commentHint = /^(?:\/\/|#)\s*(?:file:\s*)?([\w./-]+\.(?:rs|toml|sh|ps1|json|yaml|yml))(?:\s|$)/.exec(
    firstLine,
  );
  if (commentHint) {
    return commentHint[1];
  }

  switch (lang) {
    case 'rust':
    case 'rs': {
      if (!codeText.includes('fn main') && (codeText.includes('pub ') || codeText.includes('#[cfg(test)]'))) {
        return 'src/lib.rs';
      }
      return 'src/main.rs';
    }
    case 'toml':
      return 'Cargo.toml';
    case 'bash':
    case 'sh':
    case 'shell':
    case 'zsh':
      return 'commands.sh';
    case 'powershell':
    case 'pwsh':
      return 'commands.ps1';
    case 'json':
      return 'config.json';
    case 'yaml':
    case 'yml':
      return 'config.yml';
    case 'text':
    case 'txt':
      return 'output.txt';
    default:
      return `${lang}.txt`;
  }
}

export function MdxPre({
  children,
  className = '',
}: React.HTMLAttributes<HTMLPreElement>) {
  const codeText = extractCodeText(children).replace(/\n+$/, '');
  const { lang, meta } = detectCodeMeta(children);
  const label = parseFilenameFromMeta(meta) ?? inferFilenameFromContent(lang, codeText);
  const isShell = ['bash', 'sh', 'shell', 'zsh', 'powershell', 'pwsh'].includes(lang);

  return (
    <div className={`my-5 ${className}`}>
      <CodeBlock
        code={codeText}
        language={lang}
        filename={label}
        lineNumbers={lang !== 'text' && !isShell}
      />
    </div>
  );
}
