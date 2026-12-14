'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CodeBlock } from '@/components/ui/CodeBlock';

export type ProjectSlug =
  | 'cli-app'
  | 'file-parser'
  | 'http-server'
  | 'multithreaded-server'
  | 'kv-store';

interface VectorNode {
  id: string;
  label: string;
  sub: string;
  dataFlow: string;
  whyItWorks: string;
  howItBreaks: string;
}

const PROJECT_FLOWS: Record<
  ProjectSlug,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    vectorSummary: string;
    nodes: VectorNode[];
  }
> = {
  'cli-app': {
    eyebrow: 'Vector Data Flow · CLI Pipeline',
    title: 'grrs-lite: Args Iterator -> Config -> BufReader -> Locked Stdout',
    subtitle: 'Click any vector node below to inspect data types, buffering, and failure boundaries.',
    vectorSummary: 'env::args() (no upfront Vec allocation unless collected) streams into SearchConfig; BufReader reuses one internal Vec<u8>/String line buffer across gigabytes.',
    nodes: [
      {
        id: 'args',
        label: '1. Args Stream',
        sub: 'impl Iterator<Item = String>',
        dataFlow: 'Streams OS CLI tokens sequentially; skips argv[0] binary path without indexing args[1] blindly.',
        whyItWorks: 'Accepting an Iterator<Item = String> lets main pass std::env::args() while tests pass fake string arrays directly.',
        howItBreaks: 'Indexing args[1] directly panics with index-out-of-bounds if users pass zero arguments.',
      },
      {
        id: 'config',
        label: '2. SearchConfig',
        sub: 'Result<Config, CliError>',
        dataFlow: 'Validates flags (-i) and required pattern once upfront into an owned struct.',
        whyItWorks: 'Downstream search logic never sees empty/missing patterns ("parse, don\'t validate").',
        howItBreaks: 'Passing raw Vec<String> around every helper forces repeated bounds checks and hides Usage errors.',
      },
      {
        id: 'bufread',
        label: '3. BufReader<R>',
        sub: '8 KB Ring + Single Reusable String',
        dataFlow: 'Fills an 8 KB internal Vec<u8> chunk per OS read() syscall and clears one line String per line.',
        whyItWorks: 'Reusing line_buf.clear() keeps heap capacity constant (1 allocation for 10M lines!).',
        howItBreaks: 'Calling fs::read_to_string() loads the whole file into a giant Vec/String, OOM-crashing on multi-GB logs.',
      },
      {
        id: 'stdout',
        label: '4. Locked BufWriter',
        sub: 'BufWriter<StdoutLock>',
        dataFlow: 'Acquires stdout mutex ONCE and flushes buffered match lines in batches.',
        whyItWorks: 'Eliminates per-line mutex locking and write() syscall overhead in tight search loops.',
        howItBreaks: 'Calling println! per match locks/unlocks stdout every line and mixes errors if diagnostics aren\'t routed to eprintln!.',
      },
    ],
  },
  'file-parser': {
    eyebrow: 'Zero-Copy Vector Architecture · Parser Pipeline',
    title: "Config Parser: &'a str Buffer -> Line Tokens -> Vec<ConfigItem<'a>>",
    subtitle: 'Click each pipeline node to trace zero-allocation slice lifetimes and UTF-8 invariants.',
    vectorSummary: "Vec<ConfigItem<'a>> stores 16-byte (&'a str) fat pointers directly into the single source buffer instead of allocating Strings per field.",
    nodes: [
      {
        id: 'source',
        label: '1. Source Buffer',
        sub: "&'a str (Single Read)",
        dataFlow: 'One contiguous UTF-8 string backing every parsed token across the lifetime \'a.',
        whyItWorks: 'Every byte is already validated UTF-8 once at load time.',
        howItBreaks: 'Dropping or mutating the owning String while Vec<ConfigItem<\'a>> is alive triggers E0597 / E0502.',
      },
      {
        id: 'strip',
        label: '2. Comment & Trim',
        sub: 'split_once / strip_prefix',
        dataFlow: 'Produces sub-slices &str cleanly bounded on UTF-8 char boundaries.',
        whyItWorks: 'strip_prefix(\'[\') and strip_suffix(\']\') verify ASCII 1-byte boundaries without slicing arithmetic.',
        howItBreaks: 'Naive &line[1..line.len()-1] panics at runtime if line is multi-byte UTF-8 or length < 2.',
      },
      {
        id: 'ast',
        label: "3. Vec<ConfigItem<'a>>",
        sub: 'Typed Sum Enum Collection',
        dataFlow: 'Collects parsed Section and Pair { key, value: Value<\'a> } variants into a contiguous Vec.',
        whyItWorks: 'All enum variants sit densely inline in one Vec buffer with zero per-node heap boxing.',
        howItBreaks: 'Returning &str from a temporary String constructed inside the loop fails E0515 (dangling reference).',
      },
      {
        id: 'errors',
        label: '4. ParseError',
        sub: '1-Based Line + Diagnostic',
        dataFlow: 'Tracks exact line_no = idx + 1 via .enumerate() and stops at the first malformed line via Result.',
        whyItWorks: 'Separates syntactic failures (Result::Err) cleanly from valid items without panicking.',
        howItBreaks: 'Using .unwrap() on split_once(\'=\') crashes the tool on a single typo in user config.',
      },
    ],
  },
  'http-server': {
    eyebrow: 'Stream Framing Flow · HTTP/1.1 State Machine',
    title: 'TcpListener -> Read Stream -> Vec<Header> -> HTTP Response Frame',
    subtitle: 'Click each node in the vector pipeline to see how byte streams become typed HTTP responses.',
    vectorSummary: 'Incoming TCP octets buffer through BufReader into a header Vec/map, then serialize cleanly with exact byte Content-Length.',
    nodes: [
      {
        id: 'accept',
        label: '1. TCP Accept',
        sub: 'TcpStream : Read + Write',
        dataFlow: 'Accepts full-duplex kernel socket; abstracted behind generic <S: Read + Write> for unit tests.',
        whyItWorks: 'Tests inject in-memory Cursor + Vec<u8> sockets with zero OS port binds or race flakiness.',
        howItBreaks: 'Hardcoding TcpStream forces slow flaky localhost sockets for every parser unit test.',
      },
      {
        id: 'reqline',
        label: '2. Request Line',
        sub: 'METHOD + PATH + HTTP/1.1',
        dataFlow: 'Reads first CRLF line and splits whitespace tokens into a small Vec<&str>.',
        whyItWorks: 'Rejects truncated/empty disconnects (< 2 tokens) cleanly with InvalidData instead of panicking on index [1].',
        howItBreaks: 'Indexing parts[1] blindly panics when a health-check probe opens and closes a socket empty!',
      },
      {
        id: 'headers',
        label: '3. Header Vec/Drain',
        sub: 'Until Blank Line (\\r\\n)',
        dataFlow: 'Drains lines until empty separator, optionally normalizing header names lowercase into Vec<(String, String)>.',
        whyItWorks: 'Stops cleanly at header/body boundary (blank line) and catches EOF disconnect (`bytes == 0`).',
        howItBreaks: 'Skipping `bytes == 0` check spins in an infinite CPU loop if a client disconnects before sending CRLF.',
      },
      {
        id: 'resp',
        label: '4. HTTP Frame',
        sub: 'Status + Content-Length + Body',
        dataFlow: 'Formats HTTP/1.1 headers using body.len() (octets!) + \\r\\n\\r\\n + payload.',
        whyItWorks: 'body.len() matches UTF-8 byte count sent over wire, and Connection: close signals immediate EOF.',
        howItBreaks: 'Using body.chars().count() on emojis like "🦀" under-reports Content-Length (1 vs 4 bytes) and truncates bodies!',
      },
    ],
  },
  'multithreaded-server': {
    eyebrow: 'Bounded Pool Vector Flow · Work Queue Dispatch',
    title: 'Caller -> mpsc::Sender -> Arc<Mutex<Receiver>> -> Vec<Worker> Pool',
    subtitle: 'Inspect how ThreadPool manages bounded worker vectors, short lock scopes, and ordered Drop.',
    vectorSummary: 'Vec<Worker> stores pre-spawned OS threads holding cloned Arc<Mutex<Receiver>> handles so tasks dispatch in O(1) without unbounded thread spawning.',
    nodes: [
      {
        id: 'pool',
        label: '1. pool.execute(f)',
        sub: 'Box<dyn FnOnce + Send>',
        dataFlow: 'Wraps each closure into a heap trait object Job and sends ownership into mpsc channel.',
        whyItWorks: 'Bounding pool size (Vec::with_capacity(size)) prevents DoS floods from spawning 100k OS threads.',
        howItBreaks: 'Spawning thread::spawn per incoming socket crashes RAM/ulimit under traffic bursts.',
      },
      {
        id: 'queue',
        label: '2. Mutex<Receiver>',
        sub: 'Arc<Mutex<mpsc::Receiver>>',
        dataFlow: 'Multiple workers take turns locking Receiver, pulling ONE Job, and dropping MutexGuard immediately.',
        whyItWorks: 'Assigning `let msg = receiver.lock().unwrap().recv();` with `;` unlocks BEFORE `job()` executes!',
        howItBreaks: 'Using `while let Ok(job) = receiver.lock().unwrap().recv()` keeps the Mutex LOCKED while `job()` runs—destroying concurrency!',
      },
      {
        id: 'workers',
        label: '3. Vec<Worker>',
        sub: 'Option<JoinHandle<()>>',
        dataFlow: 'Pre-allocated vector of Worker structs each running a loop awaiting the next Job or channel close.',
        whyItWorks: 'Wrapping JoinHandle in Option lets Drop::drop(&mut self) move handles out with .take() to call .join().',
        howItBreaks: 'Storing raw JoinHandle without Option prevents calling consuming .join(self) inside &mut self Drop (E0507).',
      },
      {
        id: 'shutdown',
        label: '4. Drop Shutdown',
        sub: 'Drop Sender -> Join Workers',
        dataFlow: 'Step 1 drops self.sender (channel closes -> recv() returns Err); Step 2 joins every worker in Vec<Worker>.',
        whyItWorks: 'Workers cleanly exit their loop on Err and finish in-flight jobs before main exits.',
        howItBreaks: 'Joining workers BEFORE dropping sender deadlocks permanently: Drop waits on workers waiting on recv()!',
      },
    ],
  },
  'kv-store': {
    eyebrow: 'Storage Engine Vector Flow · WAL + MemTable',
    title: 'Mutation -> Framed Byte Vec -> Disk Append Log -> BTreeMap Index',
    subtitle: 'Trace append-only persistence frames, crash replay, and tombstones step by step.',
    vectorSummary: 'Serializes variable-length strings into little-endian byte frames (`Vec<u8>`) before flushing to disk and updating the sorted in-memory BTreeMap index.',
    nodes: [
      {
        id: 'encode',
        label: '1. Frame Encode',
        sub: '[op:u8][klen:u32][vlen:u32][bytes]',
        dataFlow: 'Packs operation tag (SET=1 / DEL=2) + little-endian u32 lengths + UTF-8 bytes sequentially.',
        whyItWorks: 'Explicit lengths avoid delimiter-escaping bugs when values contain newlines or binary data.',
        howItBreaks: 'Storing raw `key=val\\n` breaks immediately the moment a value contains `\\n` or `=`!',
      },
      {
        id: 'wal',
        label: '2. Append & Flush',
        sub: 'Sequential Write + Seek(End)',
        dataFlow: 'Appends framed Vec<u8> bytes sequentially to the log tail instead of overwriting files in-place.',
        whyItWorks: 'Sequential appends stay fast and never leave partial half-overwritten old records corrupting prior keys.',
        howItBreaks: 'Calling neither flush() nor sync_data() leaves writes buffered only in user space if process crashes.',
      },
      {
        id: 'tombstone',
        label: '3. Tombstone Delete',
        sub: 'OP_DEL Frame + Index Remove',
        dataFlow: 'Appends an O(1) OP_DEL frame instead of shifting gigabytes of earlier file bytes.',
        whyItWorks: 'Deletes execute in O(1) append time and cleanly remove old values during crash replay.',
        howItBreaks: 'Deleting only from BTreeMap in RAM without writing OP_DEL resurrects deleted keys on restart!',
      },
      {
        id: 'replay',
        label: '4. Crash Replay',
        sub: 'Seek(0) -> Loop -> BTreeMap',
        dataFlow: 'Reads frames sequentially from offset 0 into byte Vecs (`vec![0u8; len]`) to rebuild BTreeMap.',
        whyItWorks: 'Last frame wins cleanly on restart; handles EOF (`UnexpectedEof` on op tag) as normal replay completion.',
        howItBreaks: 'An unvalidated huge klen on corrupted bytes can trigger giant `vec![0u8; klen]` OOM unless length-checked first.',
      },
    ],
  },
};

export function ProjectFlowDiagram({ project }: { project: ProjectSlug }) {
  const flow = PROJECT_FLOWS[project];
  const [activeIdx, setActiveIdx] = useState(0);
  const current = flow.nodes[activeIdx];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-accent">
            {flow.eyebrow}
          </p>
          <h4 className="m-0 mt-0.5 text-sm font-semibold text-text-primary">{flow.title}</h4>
          <p className="m-0 mt-1 text-xs text-text-secondary">{flow.subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            disabled={activeIdx === 0}
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
          >
            Prev Stage
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={activeIdx === flow.nodes.length - 1}
            onClick={() => setActiveIdx((i) => Math.min(flow.nodes.length - 1, i + 1))}
          >
            Next Stage
          </Button>
        </div>
      </div>

      {/* Interactive SVG Vector Flowchart */}
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 840 124"
          className="w-full min-w-[600px] h-auto"
          role="img"
          aria-label={flow.title}
        >
          <defs>
            <marker
              id={`arrow-${project}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="currentColor" className="text-accent" />
            </marker>
          </defs>

          {flow.nodes.map((node, i) => {
            const x = 10 + i * 212;
            const selected = i === activeIdx;
            return (
              <g key={node.id}>
                {i < flow.nodes.length - 1 && (
                  <line
                    x1={x + 184}
                    y1={56}
                    x2={x + 210}
                    y2={56}
                    stroke="currentColor"
                    strokeWidth="2"
                    markerEnd={`url(#arrow-${project})`}
                    className={selected ? 'text-accent' : 'text-border-secondary'}
                  />
                )}
                <g
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveIdx(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIdx(i);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={x}
                    y={16}
                    width={182}
                    height={80}
                    rx={12}
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth={selected ? 2 : 1}
                    className={
                      selected
                        ? 'text-bg-primary stroke-accent'
                        : 'text-bg-primary/90 stroke-border-primary hover:stroke-accent/60'
                    }
                  />
                  <rect
                    x={x}
                    y={16}
                    width={182}
                    height={6}
                    rx={3}
                    fill="currentColor"
                    className={selected ? 'text-accent' : 'text-border-primary'}
                  />
                  <text
                    x={x + 12}
                    y={44}
                    fontSize="12.5"
                    fontWeight="600"
                    fill="currentColor"
                    className="text-text-primary font-sans"
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + 12}
                    y={66}
                    fontSize="10.5"
                    fill="currentColor"
                    className="text-text-secondary font-mono"
                  >
                    {node.sub.length > 26 ? `${node.sub.slice(0, 25)}…` : node.sub}
                  </text>
                  <text
                    x={x + 12}
                    y={84}
                    fontSize="9.5"
                    fill="currentColor"
                    className={selected ? 'text-accent font-mono' : 'text-text-tertiary font-mono'}
                  >
                    {selected ? '● Inspecting' : 'Click to inspect'}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Stage Details Panel */}
      <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-info">
            <Icon name="arrow-right" size={12} />
            Vector / Data State
          </div>
          <p className="m-0 leading-relaxed text-text-secondary">{current.dataFlow}</p>
        </div>

        <div className="rounded-lg border border-success/40 bg-bg-primary p-3">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-success">
            <Icon name="check-circle" size={12} />
            Why It Works
          </div>
          <p className="m-0 leading-relaxed text-text-secondary">{current.whyItWorks}</p>
        </div>

        <div className="rounded-lg border border-error/40 bg-bg-primary p-3">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-error">
            <Icon name="warning" size={12} />
            How It Breaks
          </div>
          <p className="m-0 leading-relaxed text-text-secondary">{current.howItBreaks}</p>
        </div>
      </div>

      <figcaption className="mt-3 rounded-lg border border-border-primary/70 bg-bg-primary/60 px-3 py-2 text-xs text-text-secondary">
        <strong className="text-text-primary">Vector Flow Summary: </strong>
        {flow.vectorSummary}
      </figcaption>
    </figure>
  );
}

export interface ProjectBlockStep {
  title: string;
  filename: string;
  workingCode: string;
  brokenCode: string;
  whyItWorks: string;
  howItBreaks: string;
  vectorTrace: string;
}

export function ProjectCodeWalkthrough({
  title,
  blocks = [],
}: {
  title: string;
  blocks?: ProjectBlockStep[];
}) {
  const [blockIdx, setBlockIdx] = useState(0);
  const [mode, setMode] = useState<'working' | 'broken'>('working');

  if (blocks.length === 0) return null;
  const active = blocks[blockIdx];

  return (
    <section
      className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5"
      aria-label={title}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-accent">
            Interactive Block-by-Block Lab
          </p>
          <h4 className="m-0 mt-0.5 text-sm font-semibold text-text-primary">{title}</h4>
        </div>

        <div className="inline-flex rounded-lg border border-border-primary bg-bg-primary p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('working')}
            className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
              mode === 'working'
                ? 'bg-success-light/60 text-success'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Why It Works
          </button>
          <button
            type="button"
            onClick={() => setMode('broken')}
            className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
              mode === 'broken'
                ? 'bg-error-light/60 text-error'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            How It Breaks
          </button>
        </div>
      </div>

      {/* Block selector tabs */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {blocks.map((b, i) => (
          <button
            key={b.title}
            type="button"
            onClick={() => setBlockIdx(i)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              i === blockIdx
                ? 'border-accent bg-accent-light/50 text-accent-dark'
                : 'border-border-primary bg-bg-primary text-text-secondary hover:bg-bg-hover'
            }`}
          >
            {i + 1}. {b.title}
          </button>
        ))}
      </div>

      <CodeBlock
        code={mode === 'working' ? active.workingCode : active.brokenCode}
        filename={active.filename}
        language="rust"
        lineNumbers
      />

      <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
        <div
          className={`rounded-lg border p-3 bg-bg-primary ${
            mode === 'working' ? 'border-success/50' : 'border-error/50'
          }`}
        >
          <p
            className={`m-0 mb-1 font-mono text-[11px] uppercase tracking-wider ${
              mode === 'working' ? 'text-success' : 'text-error'
            }`}
          >
            {mode === 'working' ? 'Why This Implementation Works' : 'Failure Mode & Compiler / Runtime Trap'}
          </p>
          <p className="m-0 leading-relaxed text-text-secondary">
            {mode === 'working' ? active.whyItWorks : active.howItBreaks}
          </p>
        </div>

        <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
          <p className="m-0 mb-1 font-mono text-[11px] uppercase tracking-wider text-info">
            Vector &amp; Memory Trace
          </p>
          <p className="m-0 leading-relaxed text-text-secondary">{active.vectorTrace}</p>
        </div>
      </div>
    </section>
  );
}
