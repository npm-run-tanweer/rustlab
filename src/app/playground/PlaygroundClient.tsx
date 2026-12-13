'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon, MorphingIcon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Ferris } from '@/components/ui/Ferris';
import { TopNav } from '@/components/navigation/TopNav';

const exampleSnippets: { label: string; code: string }[] = [
  {
    label: 'Hello World',
    code: `fn main() {
    let message = String::from("Hello, Ferris!");
    println!("{message}");
}`,
  },
  {
    label: 'Variables & Mutability',
    code: `fn main() {
    let mut counter = 0;
    for step in 1..=5 {
        counter += step;
    }
    println!("Sum 1..=5 = {counter}");
}`,
  },
  {
    label: 'Ownership & Moves',
    code: `fn greet(name: String) {
    println!("Welcome to RustLab, {name}!");
}

fn main() {
    let mascot = String::from("Ferris");
    greet(mascot.clone()); // try removing .clone() to see the move error!
    println!("Still owned: {mascot}");
}`,
  },
  {
    label: 'Vectors & Iterators',
    code: `fn main() {
    let numbers = vec![1, 2, 3, 4, 5];
    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("Doubled: {doubled:?}");
}`,
  },
];

const defaultCode = exampleSnippets[0].code;

export default function PlaygroundClient() {
  const [code, setCode] = useState(defaultCode);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [statusLabel, setStatusLabel] = useState('ready');
  const [hasSucceeded, setHasSucceeded] = useState<boolean | null>(null);
  const [running, setRunning] = useState(false);
  const [tab, setTab] = useState<'output' | 'error'>('output');
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('rustlab:playground-code');
      if (pending) {
        sessionStorage.removeItem('rustlab:playground-code');
        queueMicrotask(() => setCode(pending));
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setOutput('');
    setError('');
    setStatusLabel('compiling...');
    setHasSucceeded(null);

    try {
      const response = await fetch('/api/playground', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const data = (await response.json()) as {
        stdout?: string;
        stderr?: string;
        error?: string;
        success?: boolean;
        runner?: string;
      };

      const stdout = data.stdout ?? '';
      const stderr = data.stderr ?? data.error ?? '';

      setOutput(stdout);
      setError(stderr);

      if (!response.ok || data.success === false) {
        setHasSucceeded(false);
        setStatusLabel('error');
        setTab('error');
      } else {
        setHasSucceeded(true);
        setStatusLabel(data.runner === 'local-rustc' ? 'exited 0 (local)' : 'exited 0');
        setTab(stdout || !stderr ? 'output' : 'error');
      }
    } catch {
      setHasSucceeded(false);
      setStatusLabel('network error');
      setError('Failed to reach execution service. Please try again.');
      setTab('error');
    } finally {
      setRunning(false);
    }
  };

  const handleFormat = async () => {
    try {
      const response = await fetch('/api/format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = (await response.json()) as { formatted?: string };
      if (data.formatted) setCode(data.formatted);
    } catch {
      // Ignore format errors
    }
  };

  const handleReset = () => {
    setCode(defaultCode);
    setOutput('');
    setError('');
    setStatusLabel('ready');
    setHasSucceeded(null);
    setTab('output');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editorRef.current?.selectionStart || 0;
      const end = editorRef.current?.selectionEnd || 0;
      setCode((prev) => prev.slice(0, start) + '    ' + prev.slice(end));
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <TopNav />

      <main className="flex-1 flex flex-col p-4 lg:py-8 max-w-[1120px] mx-auto w-full">
        <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1
              className="text-3xl font-normal text-text-primary tracking-tight mb-1"
              style={{ fontFamily: 'var(--font-display-stack)' }}
            >
              Rust Playground
            </h1>
            <p className="text-text-secondary text-sm">
              Write, format, and execute Rust code directly in your browser.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-secondary bg-bg-secondary border border-border-primary rounded-xl px-3 py-2">
            <Ferris pose="happy" size={26} />
            <span>Press Ctrl+Enter to compile &amp; run</span>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-[420px]">
          <div className="flex-1 flex flex-col min-w-0 bg-bg-secondary border border-border-primary rounded-2xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-bg-tertiary border-b border-border-primary">
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono text-text-secondary">main.rs</span>
                <span className="px-2 py-0.5 text-xs bg-accent-light text-accent-dark rounded font-mono">
                  Rust 2021
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleFormat} aria-label="Format code">
                  <Icon name="code" size={14} />
                  Format
                </Button>
                <Button variant="ghost" size="sm" onClick={handleReset} aria-label="Reset to default">
                  <Icon name="reset" size={14} />
                  Reset
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleRun}
                  disabled={running}
                  loading={running}
                  className="gap-1.5"
                >
                  <MorphingIcon active={running} from="play" to="pause" size={14} />
                  <span>{running ? 'Running' : 'Run'}</span>
                </Button>
              </div>
            </div>

            <textarea
              ref={editorRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 min-h-[320px] p-4 font-mono text-[13px] leading-[1.65] resize-none bg-bg-code text-text-primary placeholder-text-tertiary focus:outline-none"
              style={{ tabSize: 4 }}
              placeholder="// Start typing Rust code..."
              spellCheck={false}
              aria-label="Rust code editor"
            />
          </div>

          <div className="w-full lg:w-[370px] flex flex-col min-w-0 bg-bg-secondary border border-border-primary rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-4 py-3 bg-bg-tertiary border-b border-border-primary">
              <div className="flex items-center gap-1" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'output'}
                  onClick={() => setTab('output')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    tab === 'output'
                      ? 'bg-bg-primary text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon name="terminal" size={14} />
                  Output
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'error'}
                  onClick={() => setTab('error')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    tab === 'error'
                      ? 'bg-bg-primary text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon name="alertCircle" size={14} />
                  Compiler
                </button>
              </div>
              <span
                className={`text-[11px] font-mono ${
                  hasSucceeded === true
                    ? 'text-success'
                    : hasSucceeded === false
                      ? 'text-error'
                      : 'text-text-tertiary'
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto font-mono text-[13px] leading-[1.6]">
              {tab === 'output' ? (
                <pre className="text-text-primary whitespace-pre-wrap m-0">
                  {output || (
                    <span className="text-text-tertiary">
                      {hasSucceeded === true
                        ? '(program exited with no stdout)'
                        : '(no output yet — click Run or press Ctrl+Enter)'}
                    </span>
                  )}
                </pre>
              ) : (
                <pre
                  className={`whitespace-pre-wrap m-0 ${
                    hasSucceeded === false ? 'text-error' : 'text-text-secondary'
                  }`}
                >
                  {error || <span className="text-text-tertiary">(no compiler diagnostics)</span>}
                </pre>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-bg-secondary border border-border-primary rounded-2xl">
            <h2 className="font-medium text-text-primary mb-3 flex items-center gap-2 text-sm">
              <Icon name="lightbulb" size={17} className="text-accent" />
              Shortcuts
            </h2>
            <ul className="text-sm text-text-secondary space-y-2">
              <li>
                Press <kbd className="px-1.5 py-0.5 bg-bg-tertiary border border-border-primary rounded text-xs font-mono">Ctrl+Enter</kbd> to run
              </li>
              <li>
                Use <kbd className="px-1.5 py-0.5 bg-bg-tertiary border border-border-primary rounded text-xs font-mono">Tab</kbd> for 4-space indent
              </li>
              <li>Click Format to run rustfmt</li>
            </ul>
          </div>

          <div className="p-4 bg-bg-secondary border border-border-primary rounded-2xl">
            <h2 className="font-medium text-text-primary mb-3 flex items-center gap-2 text-sm">
              <Icon name="code" size={17} className="text-accent" />
              Load Example
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {exampleSnippets.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setCode(ex.code);
                    setOutput('');
                    setError('');
                    setStatusLabel('ready');
                    setHasSucceeded(null);
                    setTab('output');
                  }}
                  className="text-xs font-medium text-left px-2.5 py-1.5 rounded-lg border border-border-primary bg-bg-primary text-text-primary hover:border-accent/60 hover:text-accent cursor-pointer transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-bg-secondary border border-border-primary rounded-2xl">
            <h2 className="font-medium text-text-primary mb-3 flex items-center gap-2 text-sm">
              <Icon name="externalLink" size={17} className="text-accent" />
              Resources
            </h2>
            <ul className="text-sm text-text-secondary space-y-2">
              <li>
                <a href="https://doc.rust-lang.org/book/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                  The Rust Book
                </a>
              </li>
              <li>
                <a href="https://doc.rust-lang.org/rust-by-example/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                  Rust by Example
                </a>
              </li>
              <li>
                <a href="https://play.rust-lang.org/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                  Official Playground
                </a>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
