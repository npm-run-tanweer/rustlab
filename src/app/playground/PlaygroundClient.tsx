'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon, MorphingIcon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Ferris } from '@/components/ui/Ferris';
import { TopNav } from '@/components/navigation/TopNav';
import {
  ALLOWLISTED_SANDBOX_CRATES,
  CURATED_WASI_EXAMPLES,
  SERVER_DOWNLOAD_TARGETS,
  matchCuratedWasiExample,
  type DownloadTargetOption,
} from '@/lib/playground/examples';
import {
  deleteSnippetFromDb,
  listSavedSnippets,
  saveSnippetToDb,
  type SavedSnippet,
} from '@/lib/playground/indexeddb';
import { parseRustDiagnostics } from '@/lib/playground/diagnostics';
import { runCuratedWasiInWorker, type WasiProgressUpdate } from '@/lib/playground/wasi-client';

const MonacoRustEditor = dynamic(
  () => import('@/components/playground/MonacoRustEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-2 bg-bg-code p-6 text-xs text-text-secondary">
        <div className="size-5 animate-spin rounded-full border-2 border-border-secondary border-t-accent" />
        <span>Lazy-loading Monaco Editor &amp; Rust grammar...</span>
      </div>
    ),
  },
);

type ExecutionMode = 'cloud' | 'wasi';

interface RunProvenance {
  kind: 'cloud-sandbox' | 'client-wasi';
  label: string;
  detail: string;
  durationMs: number;
  cached?: boolean;
}

const defaultCode = CURATED_WASI_EXAMPLES[0].code;

export default function PlaygroundClient() {
  const [code, setCode] = useState(defaultCode);
  const [edition, setEdition] = useState<'2021' | '2024'>('2021');
  const [execMode, setExecMode] = useState<ExecutionMode>('cloud');
  const [monacoActive, setMonacoActive] = useState(false);

  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [statusLabel, setStatusLabel] = useState('ready');
  const [hasSucceeded, setHasSucceeded] = useState<boolean | null>(null);
  const [running, setRunning] = useState(false);
  const [tab, setTab] = useState<'output' | 'error'>('output');
  const [provenance, setProvenance] = useState<RunProvenance | null>(null);
  const [wasiProgress, setWasiProgress] = useState<WasiProgressUpdate | null>(null);
  const [focusLine, setFocusLine] = useState<number | null>(null);

  const [savedSnippets, setSavedSnippets] = useState<SavedSnippet[]>([]);
  const [snippetTitle, setSnippetTitle] = useState('');
  const [selectedTarget, setSelectedTarget] = useState<DownloadTargetOption['triple']>(
    'x86_64-unknown-linux-gnu',
  );
  const [downloadStatus, setDownloadStatus] = useState<string>('');
  const [downloadingBin, setDownloadingBin] = useState(false);

  const matchedWasi = useMemo(() => matchCuratedWasiExample(code), [code]);
  const diagnostics = useMemo(() => parseRustDiagnostics(error), [error]);

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('rustlab:playground-code');
      if (pending) {
        sessionStorage.removeItem('rustlab:playground-code');
        queueMicrotask(() => {
          setCode(pending);
          setMonacoActive(true);
        });
      }
    } catch {
      // Ignore restricted sessionStorage
    }
    void listSavedSnippets().then(setSavedSnippets);
  }, []);

  const runInCloudSandbox = useCallback(async () => {
    setRunning(true);
    setOutput('');
    setError('');
    setWasiProgress(null);
    setStatusLabel('compiling in sandbox...');
    setHasSucceeded(null);

    try {
      const response = await fetch('/api/playground', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, edition, mode: 'debug', channel: 'stable' }),
      });

      const data = (await response.json()) as {
        stdout?: string;
        stderr?: string;
        error?: string;
        success?: boolean;
        sandboxProvider?: string;
        durationMs?: number;
        constraints?: { timeoutSeconds: number; memoryLimitMb: number };
      };

      const stdout = data.stdout ?? '';
      const stderr = data.stderr ?? data.error ?? '';

      setOutput(stdout);
      setError(stderr);
      setProvenance({
        kind: 'cloud-sandbox',
        label: 'Executed in Sandboxed Cloud Environment',
        detail: `${data.sandboxProvider ?? 'Isolated Sandbox'} · No network · ${data.constraints?.timeoutSeconds ?? 10}s limit · ${data.constraints?.memoryLimitMb ?? 256}MB RAM`,
        durationMs: data.durationMs ?? 0,
      });

      if (!response.ok || data.success === false) {
        setHasSucceeded(false);
        setStatusLabel('compile/run error');
        setTab('error');
      } else {
        setHasSucceeded(true);
        setStatusLabel(`exited 0 · ${data.durationMs ?? 0}ms`);
        setTab(stdout || !stderr ? 'output' : 'error');
      }
    } catch {
      setHasSucceeded(false);
      setStatusLabel('network error');
      setError('Failed to reach sandboxed compilation service. Please try again.');
      setTab('error');
    } finally {
      setRunning(false);
    }
  }, [code, edition]);

  const runInClientWasi = useCallback(async () => {
    if (!matchedWasi) {
      setHasSucceeded(false);
      setStatusLabel('cloud compile required');
      setError(
        'Code differs from precompiled WASI examples. Full rustc does not run in-browser — switch to Sandboxed Cloud to compile arbitrary Rust edits.',
      );
      setTab('error');
      return;
    }

    setRunning(true);
    setOutput('');
    setError('');
    setStatusLabel('loading wasm32-wasi...');
    setHasSucceeded(null);

    try {
      const result = await runCuratedWasiInWorker(matchedWasi, {
        onProgress: setWasiProgress,
      });
      setWasiProgress(null);
      setOutput(result.stdout);
      setError(result.stderr);
      setHasSucceeded(result.success);
      setStatusLabel(
        result.success
          ? `wasi exited ${result.exitCode} · ${result.durationMs}ms`
          : `wasi error (${result.exitCode})`,
      );
      setProvenance({
        kind: 'client-wasi',
        label: 'Executed Client-Side as Precompiled WASM Module (Web Worker)',
        detail: `${matchedWasi.id}.wasm (${result.artifactBytes} B) · ${result.fromIndexedDbCache ? 'IndexedDB Cache' : 'Fresh Download'
          } · 5s Worker timeout`,
        durationMs: result.durationMs,
        cached: result.fromIndexedDbCache,
      });
      setTab(result.stdout || result.success ? 'output' : 'error');
    } catch (err) {
      setWasiProgress(null);
      setHasSucceeded(false);
      setStatusLabel('worker error');
      setError(err instanceof Error ? err.message : 'WASI worker failed');
      setTab('error');
    } finally {
      setRunning(false);
    }
  }, [matchedWasi]);

  const handleRun = useCallback(() => {
    if (!monacoActive) setMonacoActive(true);
    if (execMode === 'wasi') {
      void runInClientWasi();
    } else {
      void runInCloudSandbox();
    }
  }, [execMode, monacoActive, runInClientWasi, runInCloudSandbox]);

  const handleFormat = async () => {
    if (!monacoActive) setMonacoActive(true);
    try {
      const response = await fetch('/api/format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, edition }),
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
    setProvenance(null);
    setWasiProgress(null);
    setTab('output');
  };

  const handleSaveSnippet = async () => {
    const title = snippetTitle.trim() || `Snippet ${savedSnippets.length + 1}`;
    const entry: SavedSnippet = {
      id: `snip-${Date.now()}`,
      title,
      code,
      edition,
      updatedAt: Date.now(),
    };
    await saveSnippetToDb(entry);
    setSnippetTitle('');
    setSavedSnippets(await listSavedSnippets());
  };

  const handleDeleteSnippet = async (id: string) => {
    await deleteSnippetFromDb(id);
    setSavedSnippets(await listSavedSnippets());
  };

  const handleDownloadBinary = async () => {
    setDownloadingBin(true);
    setDownloadStatus('');
    try {
      const res = await fetch('/api/playground/artifact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, target: selectedTarget, edition }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setDownloadStatus(data.error || `Server artifact build returned HTTP ${res.status}`);
        return;
      }

      const blob = await res.blob();
      const targetMeta = SERVER_DOWNLOAD_TARGETS.find((t) => t.triple === selectedTarget);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rustlab-${selectedTarget}${targetMeta?.ext ?? ''}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloadStatus(`Downloaded rustlab-${selectedTarget} — run locally on your machine.`);
    } catch {
      setDownloadStatus('Failed to request compiled binary artifact from server sandbox.');
    } finally {
      setDownloadingBin(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <TopNav />

      <main className="flex-1 flex flex-col p-4 lg:py-8 max-w-[1120px] mx-auto w-full">
        <header className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-accent mb-1">
              Isolated Execution Architecture
            </p>
            <h1
              className="text-3xl font-normal text-text-primary tracking-tight mb-1"
              style={{ fontFamily: 'var(--font-display-stack)' }}
            >
              Rust Playground
            </h1>
            <p className="text-text-secondary text-sm">
              Lazy-loaded Monaco editor with sandboxed server compilation and optional precompiled
              client-side WASI execution.
            </p>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-text-secondary bg-bg-secondary border border-border-primary rounded-xl px-3 py-2 shrink-0">
            <Ferris pose="happy" size={26} />
            <span>Press Ctrl+Enter in editor to run</span>
          </div>
        </header>

        {/* Execution Mode Switcher (Primary Cloud Sandbox vs Secondary Client-Side WASI) */}
        <section
          aria-label="Execution runtime selection"
          className="mb-4 grid gap-3 sm:grid-cols-2"
        >
          <button
            type="button"
            onClick={() => setExecMode('cloud')}
            className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${execMode === 'cloud'
                ? 'border-accent bg-accent-light/50'
                : 'border-border-primary bg-bg-secondary hover:bg-bg-hover'
              }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                <Icon name="server" size={14} className="text-accent" />
                Sandboxed Cloud (`rustc`)
              </span>
              <span className="rounded bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] border border-border-primary text-text-secondary">
                Primary
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed m-0">
              Full `rustc`, inline compiler diagnostics, vetted crates, 10s CPU limit, 256MB RAM,
              no network, destroyed after each run.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setExecMode('wasi')}
            className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${execMode === 'wasi'
                ? 'border-accent bg-accent-light/50'
                : 'border-border-primary bg-bg-secondary hover:bg-bg-hover'
              }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                <Icon name="cpu" size={14} className="text-accent" />
                Client-Side Precompiled WASI (`.wasm`)
              </span>
              <span className="rounded bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] border border-border-primary text-text-secondary">
                Web Worker
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed m-0">
              Runs curated precompiled `wasm32-wasi` examples offline via IndexedDB cache. Does not
              compile arbitrary Rust in-browser.
            </p>
          </button>
        </section>

        {/* Honest notice when WASI mode is active on customized code */}
        {execMode === 'wasi' && !matchedWasi && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning-light/40 px-4 py-2.5 text-xs text-text-primary">
            <span>
              <strong>Edited code detected:</strong> Client-side WASI executes precompiled
              curated examples only. Use Sandboxed Cloud to compile custom code.
            </span>
            <Button size="sm" variant="outline" onClick={() => setExecMode('cloud')}>
              Switch to Sandboxed Cloud
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-4 items-stretch">
          {/* Left: Lazy Monaco Editor */}
          <div className="flex flex-col min-w-0 h-[420px] max-h-[420px] lg:h-[480px] lg:max-h-[480px] bg-bg-secondary border border-border-primary rounded-2xl overflow-hidden">
            <div className="flex h-[50px] shrink-0 items-center justify-between gap-2 px-3.5 bg-bg-tertiary border-b border-border-primary">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs sm:text-sm font-mono text-text-secondary truncate">
                  src/main.rs
                </span>
                <Select
                  value={edition}
                  onValueChange={(v) => setEdition(v === '2024' ? '2024' : '2021')}
                >
                  <SelectTrigger size="sm" aria-label="Rust edition" className="font-mono text-accent-dark">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2021" className="font-mono">
                      Rust 2021
                    </SelectItem>
                    <SelectItem value="2024" className="font-mono">
                      Rust 2024
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!monacoActive && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setMonacoActive(true)}
                    className="whitespace-nowrap"
                  >
                    <Icon name="code" size={14} />
                    <span className="hidden sm:inline">Monaco</span>
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={handleFormat} aria-label="Format code" className="whitespace-nowrap">
                  <Icon name="sparkles" size={14} />
                  <span className="hidden sm:inline">Format</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={handleReset} aria-label="Reset to default" className="whitespace-nowrap">
                  <Icon name="reset" size={14} />
                  <span className="hidden sm:inline">Reset</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleRun}
                  disabled={running}
                  loading={running}
                  className="min-w-[84px] justify-center gap-1.5 whitespace-nowrap"
                >
                  <MorphingIcon active={running} from="play" to="pause" size={14} />
                  <span>{running ? 'Running' : execMode === 'wasi' ? 'WASM' : 'Run'}</span>
                </Button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden bg-bg-code">
              {monacoActive ? (
                <MonacoRustEditor
                  value={code}
                  onChange={setCode}
                  onRun={handleRun}
                  diagnostics={diagnostics}
                  focusLine={focusLine}
                />
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setMonacoActive(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setMonacoActive(true);
                    }
                  }}
                  aria-label="Click to load interactive Monaco Rust editor"
                  className="group relative flex h-full w-full flex-col justify-between p-4 font-mono text-[13px] leading-[1.65] text-text-primary cursor-text hover:bg-bg-hover/30 transition-colors overflow-y-auto scrollbar-thin"
                >
                  <pre className="m-0 overflow-x-auto whitespace-pre text-text-primary">
                    <code>{code}</code>
                  </pre>
                  <div className="mt-4 flex items-center justify-between border-t border-border-primary pt-3 font-sans text-xs text-text-secondary shrink-0">
                    <span>
                      Monaco is deferred on initial page mount to preserve SEO &amp; Core Web Vitals.
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-accent group-hover:underline shrink-0">
                      Click to activate Monaco <Icon name="arrow-right" size={13} />
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Provenance + Stdout / Diagnostics Panel */}
          <div className="flex flex-col min-w-0 h-[420px] max-h-[420px] lg:h-[480px] lg:max-h-[480px] bg-bg-secondary border border-border-primary rounded-2xl overflow-hidden">
            <div className="flex h-[50px] shrink-0 items-center justify-between gap-2 px-3.5 bg-bg-tertiary border-b border-border-primary">
              <div className="flex items-center gap-1" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'output'}
                  onClick={() => setTab('output')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${tab === 'output'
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${tab === 'error'
                      ? 'bg-bg-primary text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                    }`}
                >
                  <Icon name="alertCircle" size={14} />
                  <span>
                    Diagnostics{diagnostics.length > 0 ? ` (${diagnostics.length})` : ''}
                  </span>
                </button>
              </div>
              <span
                className={`text-[11px] font-mono truncate ${hasSucceeded === true
                    ? 'text-success'
                    : hasSucceeded === false
                      ? 'text-error'
                      : 'text-text-tertiary'
                  }`}
              >
                {statusLabel}
              </span>
            </div>

            {/* WASI lazy download progress bar */}
            {wasiProgress && (
              <div className="border-b border-border-primary bg-bg-primary px-4 py-2.5">
                <div className="flex items-center justify-between text-[11px] text-text-secondary mb-1.5">
                  <span>{wasiProgress.label}</span>
                  <span className="font-mono">{wasiProgress.percent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-tertiary">
                  <div
                    className="h-full bg-accent transition-all duration-200"
                    style={{ width: `${wasiProgress.percent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Clear per-run Provenance Banner (Requirement 6) */}
            {provenance && (
              <div
                className={`border-b border-border-primary px-4 py-2.5 text-[11px] ${provenance.kind === 'cloud-sandbox'
                    ? 'bg-accent-light/40 text-text-primary'
                    : 'bg-success-light/30 text-text-primary'
                  }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  <Icon
                    name={provenance.kind === 'cloud-sandbox' ? 'server' : 'cpu'}
                    size={13}
                    className={provenance.kind === 'cloud-sandbox' ? 'text-accent' : 'text-success'}
                  />
                  <span>{provenance.label}</span>
                </div>
                <p className="mt-0.5 text-text-secondary m-0">{provenance.detail}</p>
              </div>
            )}

            <div className="flex-1 min-h-0 p-4 overflow-y-auto scrollbar-thin font-mono text-[13px] leading-[1.6]">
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
                <div className="space-y-3">
                  {diagnostics.length > 0 && (
                    <div className="space-y-1.5">
                      {diagnostics.map((d, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setMonacoActive(true);
                            setFocusLine(d.line);
                          }}
                          className="w-full text-left rounded-lg border border-border-primary bg-bg-primary p-2 text-xs hover:border-accent transition-colors cursor-pointer"
                        >
                          <span
                            className={`font-semibold ${d.severity === 'warning' ? 'text-warning' : 'text-error'
                              }`}
                          >
                            {d.severity}
                            {d.code ? `[${d.code}]` : ''} line {d.line}:{d.column}
                          </span>
                          <p className="mt-0.5 text-text-secondary m-0">{d.message}</p>
                        </button>
                      ))}
                    </div>
                  )}
                  <pre
                    className={`whitespace-pre-wrap m-0 ${hasSucceeded === false ? 'text-error' : 'text-text-secondary'
                      }`}
                  >
                    {error || <span className="text-text-tertiary">(no compiler diagnostics)</span>}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Lower Tools Row: Curated WASI Examples, IndexedDB Snippets, Binary Downloads & Vetted Crates */}
        <div className="mt-6 grid md:grid-cols-3 gap-4">
          <section className="p-4 bg-bg-secondary border border-border-primary rounded-2xl">
            <h2 className="font-medium text-text-primary mb-2 flex items-center gap-2 text-sm">
              <Icon name="code" size={16} className="text-accent" />
              Curated WASI Examples
            </h2>
            <p className="text-xs text-text-secondary mb-3">
              Available for both Sandboxed Cloud compilation and Client-Side Precompiled WASI runs.
            </p>
            <div className="grid grid-cols-1 gap-2">
              {CURATED_WASI_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setCode(ex.code);
                    setOutput('');
                    setError('');
                    setProvenance(null);
                    setStatusLabel('ready');
                    setHasSucceeded(null);
                    setTab('output');
                  }}
                  className="px-3 py-2 text-left text-xs bg-bg-primary border border-border-primary rounded-lg hover:border-accent transition-colors cursor-pointer"
                >
                  <div className="font-medium text-text-primary">{ex.label}</div>
                  <div className="text-[11px] text-text-tertiary">{ex.description}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="p-4 bg-bg-secondary border border-border-primary rounded-2xl">
            <h2 className="font-medium text-text-primary mb-2 flex items-center gap-2 text-sm">
              <Icon name="folder" size={16} className="text-accent" />
              IndexedDB Saved Snippets
            </h2>
            <p className="text-xs text-text-secondary mb-3">
              Snippets and fetched `.wasm` binaries persist locally in IndexedDB.
            </p>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={snippetTitle}
                onChange={(e) => setSnippetTitle(e.target.value)}
                placeholder="Snippet name..."
                className="flex-1 min-w-0 rounded-lg border border-border-primary bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary"
              />
              <Button size="sm" variant="outline" onClick={() => void handleSaveSnippet()}>
                Save
              </Button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {savedSnippets.length === 0 ? (
                <p className="text-xs text-text-tertiary">No snippets saved in IndexedDB yet.</p>
              ) : (
                savedSnippets.map((snip) => (
                  <div
                    key={snip.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border-primary bg-bg-primary px-2.5 py-1.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCode(snip.code);
                        setEdition(snip.edition);
                        setMonacoActive(true);
                      }}
                      className="truncate text-left font-medium text-text-primary hover:text-accent cursor-pointer"
                    >
                      {snip.title}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${snip.title}`}
                      onClick={() => void handleDeleteSnippet(snip.id)}
                      className="text-text-tertiary hover:text-error cursor-pointer"
                    >
                      <Icon name="x" size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="p-4 bg-bg-secondary border border-border-primary rounded-2xl flex flex-col justify-between gap-3">
            <div>
              <h2 className="font-medium text-text-primary mb-2 flex items-center gap-2 text-sm">
                <Icon name="package" size={16} className="text-accent" />
                Target Binary Download &amp; Crates
              </h2>
              <p className="text-xs text-text-secondary mb-2.5">
                Native targets are compiled inside the server sandbox to download and run locally —
                never cross-compiled in the browser.
              </p>
              <div className="flex flex-col gap-2">
                <Select
                  value={selectedTarget}
                  onValueChange={(value) =>
                    setSelectedTarget(value as DownloadTargetOption['triple'])
                  }
                >
                  <SelectTrigger
                    aria-label="Target triple for local download"
                    className="w-full font-mono text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVER_DOWNLOAD_TARGETS.map((t) => (
                      <SelectItem key={t.triple} value={t.triple} className="font-mono">
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="outline"
                  loading={downloadingBin}
                  onClick={() => void handleDownloadBinary()}
                >
                  <Icon name="arrow-down" size={14} />
                  Download &amp; run locally
                </Button>
                {downloadStatus && (
                  <p className="text-[11px] text-text-secondary m-0">{downloadStatus}</p>
                )}
              </div>
            </div>

            <div className="border-t border-border-primary pt-3">
              <p className="text-[11px] font-medium text-text-primary mb-1.5">
                Vetted Server Sandbox Crates (server-side only):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ALLOWLISTED_SANDBOX_CRATES.map((crate) => (
                  <span
                    key={crate.name}
                    title={crate.note}
                    className="rounded bg-bg-primary border border-border-primary px-1.5 py-0.5 font-mono text-[10px] text-text-secondary"
                  >
                    {crate.name}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
