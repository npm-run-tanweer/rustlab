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

function detectLanguage(children: ReactNode): string {
  if (isValidElement<{ className?: string }>(children)) {
    const cls = children.props.className ?? '';
    const match = /language-([\w-]+)/.exec(cls);
    if (match) return match[1];
  }
  return 'text';
}

export function MdxPre({
  children,
  className = '',
}: React.HTMLAttributes<HTMLPreElement>) {
  const codeText = extractCodeText(children).replace(/\n+$/, '');
  const lang = detectLanguage(children);
  const label =
    lang === 'text'
      ? 'output'
      : lang === 'rust'
        ? 'main.rs'
        : lang === 'toml'
          ? 'Cargo.toml'
          : lang;

  return (
    <div className={`my-5 ${className}`}>
      <CodeBlock
        code={codeText}
        language={lang}
        filename={label}
        lineNumbers={lang !== 'text'}
      />
    </div>
  );
}
