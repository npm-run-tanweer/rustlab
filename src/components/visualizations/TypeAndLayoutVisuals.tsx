'use client';

export type LifetimeVariant = 'basic' | 'elision' | 'struct-ref' | 'dangling' | 'static';

const LIFETIME_CONFIGS: Record<
  LifetimeVariant,
  {
    title: string;
    bars: { label: string; start: number; width: number; color: 'owner' | 'borrow' | 'error'; note: string }[];
    caption: string;
  }
> = {
  basic: {
    title: "Lifetime Constraint: 'a Must Outlive Borrow Scope",
    bars: [
      { label: "owner `text` ('a)", start: 8, width: 84, color: 'owner', note: 'valid entire outer scope' },
      { label: "borrow `r` (&'a str)", start: 20, width: 48, color: 'borrow', note: 'NLL ends at last use' },
    ],
    caption:
      'Inferred borrow-checker region for `r` sits strictly inside owner `text` lifetime `\'a`. Reference validity is guaranteed at zero runtime cost.',
  },
  dangling: {
    title: 'Lifetime Violation (E0597): Reference Outlives Owner',
    bars: [
      { label: 'outer `r` expects valid &i32', start: 8, width: 82, color: 'borrow', note: 'used at end of outer block' },
      { label: 'inner `x` dropped early', start: 22, width: 28, color: 'error', note: 'freed at inner } -> E0597!' },
    ],
    caption:
      'Lexical scope of inner `x` ends before outer `r` uses it. The borrow checker rejects compilation rather than allowing a dangling pointer.',
  },
  elision: {
    title: 'Function Lifetime Elision: Input -> Output Connection',
    bars: [
      { label: "input slice `s: &'a str`", start: 6, width: 86, color: 'owner', note: "ties return lifetime to 'a" },
      { label: "return `&'a str` slice", start: 34, width: 48, color: 'borrow', note: 'guaranteed subset of input' },
    ],
    caption:
      'Elision rules infer a single input lifetime `\'a` onto the returned reference, avoiding manual `\'a` syntax in common signatures.',
  },
  'struct-ref': {
    title: "Struct Holding Reference: Excerpt<'a> Tied to Buffer",
    bars: [
      { label: "source `novel: String` ('a)", start: 6, width: 88, color: 'owner', note: 'heap string outlives struct' },
      { label: "struct `Excerpt<'a>`", start: 26, width: 52, color: 'borrow', note: 'cannot outlive `novel`' },
    ],
    caption:
      "Annotating `struct Excerpt<'a>` instructs the compiler that no instance may survive after the borrowed `String` is dropped.",
  },
  static: {
    title: "'static Lifetime: Embedded Binary ROData vs Heap Drop",
    bars: [
      { label: 'const / &"literal" (&\'static str)', start: 4, width: 92, color: 'owner', note: 'valid entire program duration' },
      { label: 'local `String` heap buffer', start: 22, width: 38, color: 'borrow', note: 'scoped to owning stack frame' },
    ],
    caption:
      'String literals bake directly into the binary read-only data segment, valid for the entire program (`\'static`).',
  },
};

export function LifetimeTimeline({ variant = 'basic' }: { variant?: LifetimeVariant }) {
  const cfg = LIFETIME_CONFIGS[variant];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Scope &amp; Validity Timeline
      </p>
      <h4 className="m-0 mb-4 text-sm font-semibold text-text-primary">{cfg.title}</h4>

      <div className="space-y-3 rounded-lg border border-border-primary bg-bg-primary p-3.5">
        {cfg.bars.map((bar) => (
          <div key={bar.label} className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-medium text-text-primary">{bar.label}</span>
              <span className="font-mono text-[11px] text-text-tertiary">{bar.note}</span>
            </div>
            <div className="relative h-5 w-full rounded bg-bg-tertiary">
              <div
                className={`absolute inset-y-0.5 rounded transition-all ${
                  bar.color === 'owner'
                    ? 'bg-accent/80'
                    : bar.color === 'error'
                      ? 'bg-error/80'
                      : 'bg-info/75'
                }`}
                style={{ left: `${bar.start}%`, width: `${bar.width}%` }}
              />
            </div>
          </div>
        ))}
        <div className="flex justify-between border-t border-border-primary pt-1.5 font-mono text-[10px] text-text-tertiary">
          <span>scope enter</span>
          <span>execution progress -&gt;</span>
          <span>scope exit (`Drop`)</span>
        </div>
      </div>

      <figcaption className="mt-3 text-xs leading-relaxed text-text-secondary">{cfg.caption}</figcaption>
    </figure>
  );
}

export type StructureKind =
  | 'vec'
  | 'string-vs-str'
  | 'hashmap'
  | 'struct-layout'
  | 'enum-niche'
  | 'array-vs-tuple'
  | 'alignment';

export function DataStructureDiagram({ kind = 'string-vs-str' }: { kind?: StructureKind }) {
  if (kind === 'string-vs-str') {
    return (
      <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
        <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
          Type Representation
        </p>
        <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
          String (Owned, 24 B) vs. &amp;str (Borrowed Slice, 16 B)
        </h4>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-accent/40 bg-bg-primary p-3 font-mono text-xs">
            <p className="m-0 mb-2 font-semibold text-accent">String (Owner)</p>
            <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
              <div className="rounded border border-border-primary bg-bg-secondary p-1.5">ptr -&gt; heap</div>
              <div className="rounded border border-border-primary bg-bg-secondary p-1.5">len: 5</div>
              <div className="rounded border border-border-primary bg-bg-secondary p-1.5">cap: 8</div>
            </div>
            <p className="m-0 mt-2 text-[11px] text-text-secondary">
              Growable UTF-8 buffer; frees heap allocation when dropped.
            </p>
          </div>
          <div className="rounded-lg border border-info/45 bg-bg-primary p-3 font-mono text-xs">
            <p className="m-0 mb-2 font-semibold text-info">&amp;str (Borrowed View)</p>
            <div className="grid grid-cols-2 gap-1.5 text-center text-[11px]">
              <div className="rounded border border-border-primary bg-bg-secondary p-1.5">ptr -&gt; UTF-8</div>
              <div className="rounded border border-border-primary bg-bg-secondary p-1.5">len: 5</div>
            </div>
            <p className="m-0 mt-2 text-[11px] text-text-secondary">
              Non-owning fat pointer (no capacity field); views String, slice, or binary ROData.
            </p>
          </div>
        </div>
      </figure>
    );
  }

  if (kind === 'enum-niche') {
    return (
      <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
        <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
          Memory Optimization
        </p>
        <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
          Enum Tagged Union &amp; Niche Optimization (`Option&lt;&amp;T&gt;`)
        </h4>
        <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
          <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <p className="m-0 mb-2 font-semibold text-text-primary">Standard Tagged Enum (e.g. IpAddr)</p>
            <div className="flex gap-1.5 text-[11px]">
              <span className="rounded bg-accent-light px-2 py-1 text-accent-dark">tag (discriminant)</span>
              <span className="flex-1 rounded border border-border-primary bg-bg-secondary px-2 py-1 text-center">
                largest variant payload bytes
              </span>
            </div>
          </div>
          <div className="rounded-lg border border-success/40 bg-bg-primary p-3">
            <p className="m-0 mb-2 font-semibold text-success">Niche Optimization: Option&lt;&amp;T&gt; = 8 B</p>
            <div className="flex gap-1.5 text-[11px]">
              <span className="flex-1 rounded border border-border-primary bg-bg-secondary px-2 py-1 text-center">
                0x0000... = None | non-null ptr = Some(&amp;T)
              </span>
            </div>
          </div>
        </div>
        <figcaption className="mt-3 text-xs text-text-secondary">
          Note: Exact `repr(Rust)` enum discriminant encoding is a compiler optimization rather than
          a stable ABI layout guarantee (use `#[repr(C)]` for FFI).
        </figcaption>
      </figure>
    );
  }

  if (kind === 'struct-layout' || kind === 'alignment') {
    return (
      <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
        <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
          Field Alignment &amp; Padding
        </p>
        <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
          `repr(C)` Explicit Padding vs. `repr(Rust)` Compiler Field Reordering
        </h4>
        <div className="space-y-2.5 font-mono text-xs">
          <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <p className="m-0 mb-1.5 text-text-secondary">#[repr(C)] struct Example &#123; a: u8, b: u32, c: u8 &#125; -&gt; 12 bytes</p>
            <div className="grid grid-cols-12 gap-0.5 text-center text-[10px]">
              <div className="col-span-1 rounded bg-accent-light py-1 text-accent-dark">a</div>
              <div className="col-span-3 rounded border border-dashed border-border-secondary py-1 text-text-tertiary">pad (3B)</div>
              <div className="col-span-4 rounded bg-info-light py-1 text-text-primary">b: u32</div>
              <div className="col-span-1 rounded bg-accent-light py-1 text-accent-dark">c</div>
              <div className="col-span-3 rounded border border-dashed border-border-secondary py-1 text-text-tertiary">pad (3B)</div>
            </div>
          </div>
          <div className="rounded-lg border border-success/40 bg-bg-primary p-3">
            <p className="m-0 mb-1.5 text-success">Default repr(Rust) reorders fields -&gt; 8 bytes (no middle waste)</p>
            <div className="grid grid-cols-8 gap-0.5 text-center text-[10px]">
              <div className="col-span-4 rounded bg-info-light py-1 text-text-primary">b: u32 (align 4)</div>
              <div className="col-span-1 rounded bg-accent-light py-1 text-accent-dark">a</div>
              <div className="col-span-1 rounded bg-accent-light py-1 text-accent-dark">c</div>
              <div className="col-span-2 rounded border border-dashed border-border-secondary py-1 text-text-tertiary">pad (2B)</div>
            </div>
          </div>
        </div>
      </figure>
    );
  }

  if (kind === 'hashmap') {
    return (
      <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
        <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
          Associative Heap Lookup
        </p>
        <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
          HashMap&lt;K, V&gt;: Key Hashing -&gt; Bucket Slot -&gt; Owned Entry
        </h4>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
          <div className="rounded-lg border border-border-primary bg-bg-primary p-2.5">
            Key &quot;rust&quot; -&gt; Hasher (SipHash)
          </div>
          <div className="rounded-lg border border-accent/40 bg-accent-light/40 p-2.5">
            Bucket Slot #4 (ctrl byte match)
          </div>
          <div className="rounded-lg border border-border-primary bg-bg-primary p-2.5">
            Heap Entry (&quot;rust&quot;, 99)
          </div>
        </div>
        <figcaption className="mt-2.5 text-xs text-text-secondary">
          HashMap owns its keys and values on the heap and defaults to SipHash-1-3 (HashDoS
          resistance).
        </figcaption>
      </figure>
    );
  }

  if (kind === 'array-vs-tuple') {
    return (
      <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
        <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
          Compound Stack Types
        </p>
        <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
          Tuple (Heterogeneous) vs. Array [T; N] (Homogeneous Fixed Length)
        </h4>
        <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
          <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <p className="m-0 mb-2 font-semibold text-text-primary">Tuple: (i32, bool, &amp;str)</p>
            <div className="flex gap-1.5 text-[11px]">
              <span className="rounded bg-accent-light px-2 py-1 text-accent-dark">.0: 42</span>
              <span className="rounded bg-info-light px-2 py-1 text-text-primary">.1: true</span>
              <span className="rounded bg-bg-tertiary px-2 py-1">.2: &quot;ok&quot;</span>
            </div>
          </div>
          <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <p className="m-0 mb-2 font-semibold text-text-primary">Array: [i32; 4]</p>
            <div className="grid grid-cols-4 gap-1 text-center text-[11px]">
              {[10, 20, 30, 40].map((v, i) => (
                <span key={i} className="rounded border border-border-primary bg-bg-secondary py-1">
                  [{i}]={v}
                </span>
              ))}
            </div>
          </div>
        </div>
      </figure>
    );
  }

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Dynamic Contiguous Buffer
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
        Vec&lt;T&gt; Metadata vs. Heap Capacity Growth
      </h4>
      <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
        <div className="rounded-lg border border-accent/40 bg-bg-primary p-3">
          Stack: &#123; ptr: 0x9000, cap: 4, len: 3 &#125;
        </div>
        <div className="rounded-lg border border-border-primary bg-bg-primary p-3 flex gap-1.5">
          {['A', 'B', 'C', 'spare'].map((x) => (
            <span
              key={x}
              className={`flex-1 rounded border py-1 text-center text-[11px] ${
                x === 'spare' ? 'border-dashed text-text-tertiary' : 'bg-bg-secondary'
              }`}
            >
              {x}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

export type SmartPointerKind = 'box' | 'rc' | 'arc' | 'refcell' | 'cycle-weak';

export function SmartPointerDiagram({ kind = 'rc' }: { kind?: SmartPointerKind }) {
  const details: Record<
    SmartPointerKind,
    { title: string; nodes: { label: string; sub: string }[]; caption: string }
  > = {
    box: {
      title: 'Box<T>: Unique Stack Pointer Owning Heap Value',
      nodes: [
        { label: 'stack: b (Box<Node>)', sub: '8 B ptr' },
        { label: '->', sub: 'unique ownership' },
        { label: 'heap: Node { val, next }', sub: 'freed when b drops' },
      ],
      caption: 'Zero overhead beyond single heap allocation; enables recursive types with known stack size.',
    },
    rc: {
      title: 'Rc<T>: Single-Threaded Shared Ownership Control Block',
      nodes: [
        { label: 'stack: a (Rc) + b (Rc)', sub: '2 pointers' },
        { label: '->', sub: 'increments strong count' },
        { label: 'heap: { strong: 2, weak: 0, T }', sub: 'freed when strong == 0' },
      ],
      caption: '`Rc::clone(&a)` increments `strong` without copying `T`; intentionally `!Send` (non-atomic counter).',
    },
    arc: {
      title: 'Arc<T>: Thread-Safe Atomic Shared Ownership',
      nodes: [
        { label: 'Thread 1 + Thread 2', sub: 'separate Arc clones' },
        { label: '->', sub: 'atomic fetch_add / fetch_sub' },
        { label: 'heap: { atomic_strong: 2, T }', sub: 'requires T: Send + Sync' },
      ],
      caption: 'Uses atomic CPU instructions so multiple OS threads safely co-own immutable or synchronized data.',
    },
    refcell: {
      title: 'RefCell<T>: Borrow Rules Enforced at Runtime Instead of Compile Time',
      nodes: [
        { label: 'borrow_flag: isize = 0', sub: '0=unborrowed, >0=readers, -1=writer' },
        { label: '.borrow() / .borrow_mut()', sub: 'checked on call' },
        { label: 'Violation -> panic!()', sub: 'preserves memory safety dynamically' },
      ],
      caption: '`RefCell<T>` tracks active `Ref` and `RefMut` guards dynamically inside a single thread.',
    },
    'cycle-weak': {
      title: 'Breaking Reference Cycles With Weak<T>',
      nodes: [
        { label: 'Parent --Rc--> Child', sub: 'strong: 1 (owns child)' },
        { label: 'Child --Weak--> Parent', sub: 'weak: 1 (non-owning)' },
        { label: 'weak.upgrade() -> Option<Rc>', sub: 'prevents memory leaks' },
      ],
      caption: '`Weak<T>` observes data without keeping `strong > 0`, ensuring Parent drops cleanly.',
    },
  };

  const d = details[kind];
  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Smart Pointer &amp; Indirection Model
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">{d.title}</h4>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 font-mono text-xs">
        {d.nodes.map((n, i) => (
          <div
            key={i}
            className={`flex-1 rounded-lg border p-3 text-center ${
              n.label === '->'
                ? 'border-dashed border-accent/40 bg-accent-light/30'
                : 'border-border-primary bg-bg-primary'
            }`}
          >
            <div className="font-semibold text-text-primary">{n.label}</div>
            <div className="mt-1 text-[11px] text-text-secondary">{n.sub}</div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-xs text-text-secondary">{d.caption}</figcaption>
    </figure>
  );
}
