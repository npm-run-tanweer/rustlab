'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon, MorphingIcon } from '@/components/ui/Icon';

const cliCommands = `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
cargo new rustlab-demo
cd rustlab-demo
cargo run`;

const playgroundSnippet = `fn main() {
    let mascot = String::from("Ferris");
    let greeting = borrow_name(&mascot);
    println!("{greeting}"); // Ferris is still owned here!
}

fn borrow_name(name: &str) -> String {
    format!("Hello from {name}!")
}`;

export function InstallLabSection() {
  const [mode, setMode] = useState<'playground' | 'cli'>('playground');
  const [copied, setCopied] = useState(false);

  const activeCode = mode === 'playground' ? playgroundSnippet : cliCommands;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section
      className="grid items-center gap-8 border-t border-border-primary bg-bg-secondary/60 px-5 py-12 sm:px-11 sm:py-16 md:grid-cols-[2fr_3fr] md:gap-14"
      id="local"
      aria-labelledby="local-title"
    >
      <div>
        <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-text-tertiary">
          Quick start
        </p>
        <h2 id="local-title" className="mb-4 text-3xl font-medium tracking-tight text-text-primary">
          Run your first crate.
        </h2>
        <p className="mb-4 text-[15px] leading-relaxed text-text-secondary">
          Try a snippet directly in the browser playground, or install{' '}
          <code className="font-mono text-xs bg-bg-tertiary px-1 py-0.5 rounded">rustup</code> and{' '}
          <code className="font-mono text-xs bg-bg-tertiary px-1 py-0.5 rounded">cargo</code> via{' '}
          <a
            href="https://rust-lang.org/tools/install/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline underline-offset-2"
          >
            rust-lang.org/tools/install
          </a>{' '}
          to build locally.
        </p>
        <Link
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent no-underline hover:underline underline-offset-4"
          href="/docs/getting-started/installation"
        >
          Installation guide <Icon name="arrow-up-right" size={15} />
        </Link>
      </div>

      <div className="min-w-0">
        <fieldset className="mb-3 flex gap-4 border-0 p-0" aria-label="Choose setup commands">
          <button
            type="button"
            aria-pressed={mode === 'playground'}
            onClick={() => {
              setMode('playground');
              setCopied(false);
            }}
            className={`border-b-2 py-1.5 text-sm font-medium cursor-pointer transition-colors ${
              mode === 'playground'
                ? 'border-accent text-accent'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            Browser playground
          </button>
          <button
            type="button"
            aria-pressed={mode === 'cli'}
            onClick={() => {
              setMode('cli');
              setCopied(false);
            }}
            className={`border-b-2 py-1.5 text-sm font-medium cursor-pointer transition-colors ${
              mode === 'cli'
                ? 'border-accent text-accent'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            Local Cargo CLI
          </button>
        </fieldset>

        <div className="overflow-hidden rounded-[10px] border border-border-primary bg-bg-primary shadow-sm">
          <div className="flex h-11 items-center justify-between border-b border-border-primary bg-bg-tertiary px-4">
            <span className="font-mono text-xs text-text-secondary">
              {mode === 'playground' ? 'src/main.rs' : 'Shell'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Copied' : 'Copy snippet'}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border-primary bg-bg-primary px-2.5 text-xs font-medium text-text-primary cursor-pointer transition-colors hover:bg-bg-hover"
            >
              <MorphingIcon active={copied} from="copy" to="check" size={14} spring="bouncy" />
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-[1.75] text-text-primary bg-bg-code">
            <code>{activeCode}</code>
          </pre>
        </div>

        <p className="mt-3 text-[13px] text-text-secondary">
          {mode === 'playground' ? (
            <>
              Open the{' '}
              <Link href="/playground" className="text-accent underline underline-offset-2">
                interactive playground
              </Link>{' '}
              to edit and execute right away.
            </>
          ) : (
            <>
              Once Cargo builds your binary, run{' '}
              <code className="font-mono text-xs bg-bg-tertiary px-1 py-0.5 rounded">cargo test</code>{' '}
              or explore chapters in{' '}
              <Link href="/learn" className="text-accent underline underline-offset-2">
                Learn
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </section>
  );
}
