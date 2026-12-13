'use client';

export type ControlFlowKind =
  | 'if-else'
  | 'match'
  | 'loop-while-for'
  | 'result-option'
  | 'question-mark'
  | 'panic-unwind';

const FLOW_MODELS: Record<
  ControlFlowKind,
  {
    title: string;
    stages: { node: string; branchA: string; branchB: string; outcome: string };
    caption: string;
  }
> = {
  'if-else': {
    title: 'if / else Expression Control Flow',
    stages: {
      node: 'Evaluate bool condition',
      branchA: 'true -> execute if block (yields T)',
      branchB: 'false -> execute else block (must also yield T)',
      outcome: 'Both branches unify to same static type when assigning',
    },
    caption: '`if` in Rust is an expression: both branches must evaluate to compatible types without implicit truthy casts.',
  },
  match: {
    title: 'Exhaustive Pattern Matching Flow',
    stages: {
      node: 'Inspect discriminant / value top-to-bottom',
      branchA: 'Arm 1 matches + guard true -> run arm expression',
      branchB: 'Remaining arms checked in source order',
      outcome: 'Compiler rejects missing arms (non-exhaustive error E0004)',
    },
    caption: 'Every possible value of the matched type must be handled statically.',
  },
  'loop-while-for': {
    title: 'Loop Constructs & Value Return',
    stages: {
      node: 'loop (infinite) / while (cond) / for (Iterator::next)',
      branchA: 'continue -> skip to next iteration',
      branchB: 'break expr -> exit loop (can return value from `loop`)',
      outcome: '`for` desugars cleanly to calling `.into_iter()` and `.next()`',
    },
    caption: '`for item in collection` avoids off-by-one indexing bugs and eliminates bounds-check branches where proven.',
  },
  'result-option': {
    title: 'Option<T> & Result<T, E> Explicit Error Paths',
    stages: {
      node: 'Call fallible operation returning Result<T, E>',
      branchA: 'Ok(value) -> extract T and continue happy path',
      branchB: 'Err(error) -> match, transform, or map_err',
      outcome: 'Compiler warns (`#[must_use]`) if Result is ignored silently',
    },
    caption: 'Errors are first-class values in the type system rather than hidden exceptions.',
  },
  'question-mark': {
    title: 'The `?` Propagation Operator Flow',
    stages: {
      node: 'Evaluate `expr?` inside function returning Result<T, E>',
      branchA: 'Ok(v) -> unwraps `v` and continues in caller body',
      branchB: 'Err(e) -> converts via From::from(e) & returns early',
      outcome: 'Works on Option<T> (None early return) & ControlFlow too',
    },
    caption: 'Turns deeply nested error matching into a linear happy path while preserving typed error conversions.',
  },
  'panic-unwind': {
    title: 'panic! Unrecoverable Failure Behavior',
    stages: {
      node: 'Broken invariant detected (`panic!`, OOB index, `.unwrap()` on None)',
      branchA: 'Default (`unwind`): walks thread stack & runs Drop destructors',
      branchB: '`panic = "abort"` (Cargo.toml): OS terminates immediately (smaller binary)',
      outcome: 'Use Result for expected failures; panic for unrecoverable bugs',
    },
    caption: 'Unwinding cleans up Rust values along the crashing thread stack without corrupting memory.',
  },
};

export function ControlFlowDiagram({ kind = 'question-mark' }: { kind?: ControlFlowKind }) {
  const m = FLOW_MODELS[kind];
  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Control Flow Architecture
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">{m.title}</h4>

      <div className="space-y-2 font-mono text-xs">
        <div className="rounded-lg border border-accent/45 bg-accent-light/40 px-3 py-2 text-center font-semibold text-text-primary">
          {m.stages.node}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-success/45 bg-bg-primary px-3 py-2 text-text-primary">
            <span className="block text-[10px] uppercase text-success">Path A</span>
            {m.stages.branchA}
          </div>
          <div className="rounded-lg border border-border-primary bg-bg-primary px-3 py-2 text-text-primary">
            <span className="block text-[10px] uppercase text-accent">Path B</span>
            {m.stages.branchB}
          </div>
        </div>
        <div className="rounded-lg border border-border-primary bg-bg-tertiary/70 px-3 py-2 text-center text-text-secondary">
          {m.stages.outcome}
        </div>
      </div>

      <figcaption className="mt-3 text-xs leading-relaxed text-text-secondary">{m.caption}</figcaption>
    </figure>
  );
}

export type TraitDiagramKind =
  | 'monomorphization'
  | 'trait-object-vtable'
  | 'bounds-where'
  | 'closure-capture'
  | 'iterator-pipeline';

export function TraitAndGenericDiagram({ kind = 'monomorphization' }: { kind?: TraitDiagramKind }) {
  const models: Record<
    TraitDiagramKind,
    { title: string; cols: { head: string; body: string }[]; caption: string }
  > = {
    monomorphization: {
      title: 'Static Dispatch: Monomorphization at Compile Time',
      cols: [
        { head: 'Generic Source', body: 'fn add<T: Add>(a: T, b: T)' },
        { head: 'Compiler Specializes', body: 'add_i32(...) & add_f64(...)' },
        { head: 'Runtime Cost', body: 'Zero vtable lookup; fully inlinable' },
      ],
      caption: 'Generics produce dedicated machine code per concrete type, trading binary size for peak speed.',
    },
    'trait-object-vtable': {
      title: 'Dynamic Dispatch: `&dyn Trait` Fat Pointer + Vtable',
      cols: [
        { head: 'Stack Fat Pointer (16 B)', body: 'data_ptr -> Concrete Struct | vtable_ptr ->' },
        { head: 'Static Vtable', body: 'drop_in_place, size, align, method_ptr()' },
        { head: 'Tradeoff', body: 'Heterogeneous collections (`Vec<Box<dyn Draw>>`) vs indirect call' },
      ],
      caption: '`dyn Trait` erases concrete type sizes behind a fat pointer carrying the method lookup table.',
    },
    'bounds-where': {
      title: 'Trait Bounds & `where` Clause Resolution',
      cols: [
        { head: 'fn notify<T>(item: &T)', body: 'where T: Display + Clone' },
        { head: 'Call Site Check', body: 'Compiler verifies concrete type implements all required traits' },
        { head: 'Benefit', body: 'Errors surface at generic call boundaries cleanly' },
      ],
      caption: 'Trait bounds restrict generic type parameters to capabilities the function body relies on.',
    },
    'closure-capture': {
      title: 'Closure Capture Modes & Trait Hierarchy',
      cols: [
        { head: 'Fn (&self)', body: 'Borrows environment immutably; callable repeatedly & concurrently' },
        { head: 'FnMut (&mut self)', body: 'Mutates captured bindings across calls' },
        { head: 'FnOnce (self)', body: 'Moves ownership out of captured variables; runs at most once' },
      ],
      caption: 'The compiler automatically chooses the least restrictive capture mode needed unless `move` forces ownership transfer.',
    },
    'iterator-pipeline': {
      title: 'Lazy Zero-Allocation Iterator Pipeline',
      cols: [
        { head: 'vec.iter()', body: 'Yields `&T` lazily without moving elements' },
        { head: '.filter().map()', body: 'Adapters do zero work until pulled' },
        { head: '.collect()', body: 'Consuming adapter drives loop -> compiled tight machine loop' },
      ],
      caption: 'Chained iterator adapters fuse into a single loop in release builds instead of allocating intermediate vectors.',
    },
  };

  const m = models[kind];
  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Abstraction &amp; Dispatch Mechanism
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">{m.title}</h4>
      <div className="grid gap-2.5 md:grid-cols-3 font-mono text-xs">
        {m.cols.map((col) => (
          <div key={col.head} className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <div className="font-semibold text-accent mb-1">{col.head}</div>
            <div className="text-text-secondary text-[11px] leading-relaxed">{col.body}</div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-xs text-text-secondary">{m.caption}</figcaption>
    </figure>
  );
}

export function CompilationPipeline({ step = 'all' }: { step?: 'all' | 'borrow-checker' | 'macros' | 'cargo-build' }) {
  const stages = [
    { name: 'Source (.rs)', desc: 'UTF-8 tokens & crates' },
    { name: 'Macros -> AST', desc: 'Token trees expand pre-typecheck' },
    { name: 'HIR (Types & Traits)', desc: 'Type inference & generics' },
    { name: 'MIR (Borrow Check)', desc: 'Move / borrow / NLL checks' },
    { name: 'LLVM / Codegen -> Linker', desc: 'Native binary or .wasm' },
  ];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Compiler Architecture
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">
        From Rust Source to Verified Machine Code (`rustc`)
      </h4>
      <div className="grid gap-2 sm:grid-cols-5 font-mono text-xs">
        {stages.map((st, idx) => {
          const highlight =
            (step === 'borrow-checker' && idx === 3) ||
            (step === 'macros' && idx === 1) ||
            (step === 'cargo-build' && idx === 4);
          return (
            <div
              key={st.name}
              className={`rounded-lg border p-2.5 ${
                highlight
                  ? 'border-accent bg-accent-light/55'
                  : 'border-border-primary bg-bg-primary'
              }`}
            >
              <div className="font-semibold text-text-primary text-[11px]">{st.name}</div>
              <div className="mt-1 text-[10px] text-text-secondary">{st.desc}</div>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-3 text-xs text-text-secondary">
        Language rules (ownership, types, drop order) are guaranteed by Rust semantics; internal IR
        passes (HIR/MIR/LLVM) may evolve across compiler releases.
      </figcaption>
    </figure>
  );
}

export function CargoArchitectureDiagram({
  kind = 'workspace',
}: {
  kind?: 'workspace' | 'dependency-graph' | 'testing';
}) {
  const items: Record<
    'workspace' | 'dependency-graph' | 'testing',
    { title: string; blocks: { name: string; role: string }[]; caption: string }
  > = {
    workspace: {
      title: 'Cargo Multi-Crate Workspace Layout',
      blocks: [
        { name: 'Cargo.toml [workspace]', role: 'Shared Cargo.lock & target/ build cache' },
        { name: 'crates/core (lib)', role: 'Reusable domain library crate' },
        { name: 'crates/cli (bin)', role: 'Binary crate depending on local core path' },
      ],
      caption: 'Workspaces unify dependency versions via a single `Cargo.lock` and prevent duplicate builds.',
    },
    'dependency-graph': {
      title: 'SemVer Resolution & Cargo.lock Determinism',
      blocks: [
        { name: 'Cargo.toml', role: 'Author declares compatible ranges (e.g. serde = "1.0")' },
        { name: 'Resolver v2', role: 'Unifies features per host/target cleanly' },
        { name: 'Cargo.lock', role: 'Pins exact cryptographic versions for reproducible builds' },
      ],
      caption: 'Commit `Cargo.lock` for executables/services; libraries allow downstream consumers to resolve compatible versions.',
    },
    testing: {
      title: 'Cargo Three-Tier Testing Organization',
      blocks: [
        { name: 'Unit Tests (#[cfg(test)])', role: 'Compiled in-module; can test private helpers' },
        { name: 'Integration Tests (tests/)', role: 'Compiled as separate external crates testing public API' },
        { name: 'Doc-Tests (/// ```rust)', role: 'Code examples compiled & run by `cargo test`' },
      ],
      caption: 'Doc-tests ensure documentation snippets never drift out of sync with actual library behavior.',
    },
  };
  const d = items[kind];
  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Cargo Build Graph
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">{d.title}</h4>
      <div className="grid gap-2.5 md:grid-cols-3 font-mono text-xs">
        {d.blocks.map((b) => (
          <div key={b.name} className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <div className="font-semibold text-accent">{b.name}</div>
            <div className="mt-1 text-[11px] text-text-secondary">{b.role}</div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-xs text-text-secondary">{d.caption}</figcaption>
    </figure>
  );
}
