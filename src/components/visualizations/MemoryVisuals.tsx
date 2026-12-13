'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

export type MemoryPreset = 'string-basic' | 'move' | 'clone' | 'slice' | 'box' | 'vec';

interface StackSlot {
  name: string;
  fields: { k: string; v: string }[];
  status?: 'active' | 'moved' | 'borrowed';
  pointsTo?: string;
}

interface HeapBlock {
  id: string;
  label: string;
  cells: string[];
  dropped?: boolean;
}

const MEMORY_PRESETS: Record<
  MemoryPreset,
  {
    title: string;
    caption: string;
    code: string;
    stack: StackSlot[];
    heap: HeapBlock[];
  }
> = {
  'string-basic': {
    title: 'Stack Header vs. Heap Buffer (String::from)',
    caption:
      'Conceptual model: x lives completely inline on the stack (4 bytes). A String places its 24-byte fat metadata header on the stack and owns a UTF-8 buffer on the heap.',
    code: `let x: i32 = 10;\nlet name = String::from("Rust");`,
    stack: [
      { name: 'x: i32', fields: [{ k: 'val', v: '10' }], status: 'active' },
      {
        name: 'name: String',
        fields: [
          { k: 'ptr', v: '0x6010' },
          { k: 'len', v: '4' },
          { k: 'cap', v: '4' },
        ],
        status: 'active',
        pointsTo: '0x6010',
      },
    ],
    heap: [{ id: '0x6010', label: '0x6010 · UTF-8 bytes', cells: ['R', 'u', 's', 't'] }],
  },
  move: {
    title: 'Move Semantics: Ownership Transfers Without Copying Heap Bytes',
    caption:
      'Assigning second = first copies the 24-byte stack header (O(1)) and marks `first` moved/uninitialized at compile time. Only `second` drops the heap buffer.',
    code: `let first = String::from("Rust");\nlet second = first; // first is moved`,
    stack: [
      {
        name: 'first (moved)',
        fields: [{ k: 'status', v: 'invalidated' }],
        status: 'moved',
      },
      {
        name: 'second: String (owner)',
        fields: [
          { k: 'ptr', v: '0x6010' },
          { k: 'len', v: '4' },
          { k: 'cap', v: '4' },
        ],
        status: 'active',
        pointsTo: '0x6010',
      },
    ],
    heap: [{ id: '0x6010', label: '0x6010 · single owner: second', cells: ['R', 'u', 's', 't'] }],
  },
  clone: {
    title: 'Explicit Clone: Deep Heap Duplication',
    caption:
      '`.clone()` allocates a fresh heap buffer (`0x8240`) so `s1` and `s2` own independent allocations that drop cleanly when scope ends.',
    code: `let s1 = String::from("Rust");\nlet s2 = s1.clone();`,
    stack: [
      {
        name: 's1: String',
        fields: [
          { k: 'ptr', v: '0x6010' },
          { k: 'len', v: '4' },
          { k: 'cap', v: '4' },
        ],
        status: 'active',
        pointsTo: '0x6010',
      },
      {
        name: 's2: String',
        fields: [
          { k: 'ptr', v: '0x8240' },
          { k: 'len', v: '4' },
          { k: 'cap', v: '4' },
        ],
        status: 'active',
        pointsTo: '0x8240',
      },
    ],
    heap: [
      { id: '0x6010', label: '0x6010 (owned by s1)', cells: ['R', 'u', 's', 't'] },
      { id: '0x8240', label: '0x8240 (owned by s2)', cells: ['R', 'u', 's', 't'] },
    ],
  },
  slice: {
    title: 'String Slice (&str): Non-Owning Fat Pointer Into Existing Data',
    caption:
      '`word` is a 16-byte stack slice (`ptr` + `len` without `cap`). It borrows indices 0..4 of `s` without owning or freeing heap memory.',
    code: `let s = String::from("RustLab");\nlet word: &str = &s[0..4];`,
    stack: [
      {
        name: 's: String (owner)',
        fields: [
          { k: 'ptr', v: '0x6010' },
          { k: 'len', v: '7' },
          { k: 'cap', v: '7' },
        ],
        status: 'active',
        pointsTo: '0x6010',
      },
      {
        name: 'word: &str (borrow)',
        fields: [
          { k: 'ptr', v: '0x6010' },
          { k: 'len', v: '4' },
        ],
        status: 'borrowed',
        pointsTo: '0x6010',
      },
    ],
    heap: [{ id: '0x6010', label: '0x6010 · shared borrow of s[0..4]', cells: ['R', 'u', 's', 't', 'L', 'a', 'b'] }],
  },
  box: {
    title: 'Box<T>: Single Stack Pointer Owning Heap Value',
    caption:
      '`Box<T>` stores an 8-byte pointer (plus optional vtable/len if unsized) on the stack pointing to an owned heap allocation.',
    code: `let b = Box::new(42_i32);`,
    stack: [
      {
        name: 'b: Box<i32>',
        fields: [{ k: 'ptr', v: '0x7100' }],
        status: 'active',
        pointsTo: '0x7100',
      },
    ],
    heap: [{ id: '0x7100', label: '0x7100 · heap i32 (4 bytes)', cells: ['42'] }],
  },
  vec: {
    title: 'Vec<T>: Growable Contiguous Heap Buffer',
    caption:
      '`Vec<T>` tracks length (`3`) separately from allocated capacity (`4`) so pushes avoid reallocating until `len == cap`.',
    code: `let mut v = Vec::with_capacity(4);\nv.extend([10, 20, 30]);`,
    stack: [
      {
        name: 'v: Vec<i32>',
        fields: [
          { k: 'ptr', v: '0x9000' },
          { k: 'cap', v: '4' },
          { k: 'len', v: '3' },
        ],
        status: 'active',
        pointsTo: '0x9000',
      },
    ],
    heap: [{ id: '0x9000', label: '0x9000 · contiguous buffer (1 spare slot)', cells: ['10', '20', '30', '_'] }],
  },
};

export function StackHeapDiagram({ preset = 'string-basic' }: { preset?: MemoryPreset }) {
  const data = MEMORY_PRESETS[preset];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Stack &amp; Heap Memory Model
          </span>
          <h4 className="m-0 text-sm font-semibold text-text-primary">{data.title}</h4>
        </div>
      </div>

      <pre className="mb-4 overflow-x-auto rounded-lg border border-border-primary bg-bg-code p-3 font-mono text-xs text-text-primary">
        <code>{data.code}</code>
      </pre>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Stack Frame (LIFO)
          </p>
          <div className="space-y-2">
            {data.stack.map((slot) => (
              <div
                key={slot.name}
                className={`rounded-lg border p-2.5 font-mono text-xs ${
                  slot.status === 'moved'
                    ? 'border-error/40 bg-error-light/30 opacity-75'
                    : slot.status === 'borrowed'
                      ? 'border-info/50 bg-info-light/35'
                      : 'border-accent/40 bg-accent-light/40'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span
                    className={`font-semibold ${
                      slot.status === 'moved' ? 'line-through text-error' : 'text-text-primary'
                    }`}
                  >
                    {slot.name}
                  </span>
                  {slot.pointsTo && (
                    <span className="text-[10px] text-accent">-&gt; {slot.pointsTo}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-text-secondary">
                  {slot.fields.map((f) => (
                    <span key={f.k} className="rounded bg-bg-secondary px-1.5 py-0.5 border border-border-primary">
                      {f.k}: <strong className="text-text-primary">{f.v}</strong>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border-primary bg-bg-primary p-3">
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Heap Allocations
          </p>
          <div className="space-y-2.5">
            {data.heap.map((block) => (
              <div key={block.id} className="rounded-lg border border-border-primary bg-bg-secondary p-2.5">
                <p className="m-0 mb-2 font-mono text-[11px] text-text-secondary">{block.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {block.cells.map((cell, idx) => (
                    <div
                      key={idx}
                      className={`min-w-8 rounded border px-2 py-1 text-center font-mono text-xs ${
                        cell === '_'
                          ? 'border-dashed border-border-secondary text-text-tertiary'
                          : 'border-border-primary bg-bg-primary text-text-primary font-medium'
                      }`}
                    >
                      {cell}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <figcaption className="mt-3 text-xs leading-relaxed text-text-secondary">
        {data.caption}
      </figcaption>
    </figure>
  );
}

export type OwnershipPreset = 'move-string' | 'function-transfer' | 'return-ownership' | 'copy-vs-move';

const OWNERSHIP_TRACES: Record<
  OwnershipPreset,
  {
    title: string;
    code: string[];
    steps: {
      activeLine: number;
      owner: string;
      stackNote: string;
      heapNote: string;
      detail: string;
    }[];
  }
> = {
  'move-string': {
    title: 'Interactive Ownership Move & Scope Drop',
    code: [
      'fn main() {',
      '    let first = String::from("Rust");',
      '    let second = first;',
      '    println!("{second}");',
      '} // second goes out of scope -> Drop runs once',
    ],
    steps: [
      {
        activeLine: 1,
        owner: 'first',
        stackNote: 'first: { ptr: 0x6010, len: 4, cap: 4 }',
        heapNote: '0x6010: "Rust" (allocated)',
        detail: '`first` is declared and owns the newly allocated heap string.',
      },
      {
        activeLine: 2,
        owner: 'second (first invalidated)',
        stackNote: 'first: MOVED | second: { ptr: 0x6010, len: 4, cap: 4 }',
        heapNote: '0x6010: "Rust" (untouched)',
        detail:
          'Only the 24-byte stack metadata moves to `second`. `first` can no longer be read (prevents double-free).',
      },
      {
        activeLine: 3,
        owner: 'second',
        stackNote: 'second borrowed briefly by println!',
        heapNote: '0x6010: "Rust"',
        detail: '`println!("{second}")` reads through `second` safely.',
      },
      {
        activeLine: 4,
        owner: 'none (dropped)',
        stackNote: 'stack frame popped',
        heapNote: '0x6010 freed cleanly via Drop::drop',
        detail: 'At `}`, `second` leaves scope and Rust frees `0x6010` once.',
      },
    ],
  },
  'function-transfer': {
    title: 'Moving Ownership Into a Function Parameter',
    code: [
      'fn consume(s: String) { println!("{s}"); }',
      'fn main() {',
      '    let msg = String::from("hi");',
      '    consume(msg);',
      '    // println!("{msg}"); // compile error E0382!',
      '}',
    ],
    steps: [
      {
        activeLine: 2,
        owner: 'main::msg',
        stackNote: 'msg: { ptr: 0x4100, len: 2, cap: 2 }',
        heapNote: '0x4100: "hi"',
        detail: '`main` owns `msg`.',
      },
      {
        activeLine: 3,
        owner: 'consume::s',
        stackNote: 'msg: MOVED -> consume::s',
        heapNote: '0x4100: "hi"',
        detail: 'Passing `msg` by value moves ownership into `consume`.',
      },
      {
        activeLine: 0,
        owner: 'none (dropped in consume)',
        stackNote: 'consume stack frame pops at `}`',
        heapNote: '0x4100 freed inside consume!',
        detail: 'Because `consume` owns `s`, `s` is dropped when `consume` returns.',
      },
      {
        activeLine: 4,
        owner: 'compiler rejects read of msg',
        stackNote: 'msg is uninitialized',
        heapNote: 'already freed',
        detail: 'Using `msg` back in `main` is rejected with `E0382`: borrow of moved value.',
      },
    ],
  },
  'return-ownership': {
    title: 'Returning Ownership Out of a Helper Function',
    code: [
      'fn make_tag() -> String {',
      '    let tag = String::from("v1.0");',
      '    tag // ownership moved to caller',
      '}',
      'fn main() { let t = make_tag(); }',
    ],
    steps: [
      {
        activeLine: 1,
        owner: 'make_tag::tag',
        stackNote: 'tag: { ptr: 0x5200, len: 4, cap: 4 }',
        heapNote: '0x5200: "v1.0"',
        detail: 'Helper allocates `tag` on the heap.',
      },
      {
        activeLine: 2,
        owner: 'main::t',
        stackNote: 'tag moved into return slot -> main::t',
        heapNote: '0x5200: "v1.0" (not freed on helper return)',
        detail: 'Returning `tag` moves ownership out; Drop does NOT run on `tag`.',
      },
      {
        activeLine: 4,
        owner: 'main::t -> freed at main `}`',
        stackNote: 't owns 0x5200 until end of main',
        heapNote: '0x5200 freed when t leaves scope',
        detail: '`main::t` is now responsible for freeing `0x5200`.',
      },
    ],
  },
  'copy-vs-move': {
    title: 'Copy Types (i32) vs. Move Types (String)',
    code: [
      'fn main() {',
      '    let a: i32 = 42;',
      '    let b = a; // Copy (both valid)',
      '    let s = String::from("rust");',
      '    let t = s; // Move (only t valid)',
      '}',
    ],
    steps: [
      {
        activeLine: 1,
        owner: 'a = 42',
        stackNote: 'a: 42',
        heapNote: 'no heap allocation',
        detail: '`i32` implements `Copy`: cheap bitwise stack copy, no `Drop`.',
      },
      {
        activeLine: 2,
        owner: 'a = 42, b = 42',
        stackNote: 'a: 42 | b: 42 (both active)',
        heapNote: 'no heap allocation',
        detail: 'Both `a` and `b` stay completely valid after `let b = a`.',
      },
      {
        activeLine: 4,
        owner: 't (s invalidated)',
        stackNote: 's: MOVED | t: { ptr: 0x7000, len: 4, cap: 4 }',
        heapNote: '0x7000: "rust"',
        detail: '`String` owns heap memory and implements `Drop`, so Rust forbids `Copy`.',
      },
    ],
  },
};

export function OwnershipExplorer({ preset = 'move-string' }: { preset?: OwnershipPreset }) {
  const trace = OWNERSHIP_TRACES[preset];
  const [stepIdx, setStepIdx] = useState(0);
  const current = trace.steps[stepIdx] ?? trace.steps[0];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Illustrative Ownership Trace
          </span>
          <h4 className="m-0 text-sm font-semibold text-text-primary">{trace.title}</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
          >
            Prev
          </Button>
          <span className="px-2 font-mono text-xs text-text-secondary">
            {stepIdx + 1}/{trace.steps.length}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={stepIdx === trace.steps.length - 1}
            onClick={() => setStepIdx((s) => Math.min(trace.steps.length - 1, s + 1))}
          >
            Next
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setStepIdx(0)}>
            Restart
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <pre className="m-0 overflow-x-auto rounded-lg border border-border-primary bg-bg-code p-3 font-mono text-xs leading-relaxed text-text-primary">
          {trace.code.map((line, i) => (
            <div
              key={i}
              className={`rounded px-1.5 ${
                i === current.activeLine
                  ? 'bg-accent-light/80 text-accent-dark font-medium'
                  : ''
              }`}
            >
              <span className="mr-2 select-none text-text-tertiary">{i + 1}</span>
              {line}
            </div>
          ))}
        </pre>

        <div className="space-y-2 rounded-lg border border-border-primary bg-bg-primary p-3 text-xs">
          <div className="flex items-center justify-between border-b border-border-primary pb-1.5">
            <span className="text-text-tertiary">Current Owner</span>
            <span className="font-mono font-semibold text-accent">{current.owner}</span>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-text-tertiary">Stack:</span>
            <p className="m-0 font-mono text-text-primary">{current.stackNote}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-text-tertiary">Heap:</span>
            <p className="m-0 font-mono text-text-secondary">{current.heapNote}</p>
          </div>
          <p className="m-0 border-t border-border-primary pt-2 text-text-secondary leading-relaxed">
            {current.detail}
          </p>
        </div>
      </div>
    </figure>
  );
}

export type BorrowPreset = 'shared-vs-mut' | 'nll-scope' | 'dangling-prevention' | 'reborrow';

const BORROW_TRACES: Record<
  BorrowPreset,
  {
    title: string;
    code: string[];
    steps: {
      line: number;
      readers: string;
      writer: string;
      status: 'ok' | 'error';
      note: string;
    }[];
  }
> = {
  'shared-vs-mut': {
    title: 'Borrowing Relationships: Shared Readers (&T) vs. Exclusive Writer (&mut T)',
    code: [
      'let mut score = String::from("100");',
      'let r1 = &score;',
      'let r2 = &score; // multiple &T allowed',
      'println!("{r1} {r2}"); // last use of r1 & r2',
      'let w = &mut score; // exclusive &mut T OK now',
      'w.push_str(" pts");',
    ],
    steps: [
      {
        line: 0,
        readers: 'none',
        writer: 'none',
        status: 'ok',
        note: '`score` owns `"100"`. Neither shared nor mutable borrows are active.',
      },
      {
        line: 2,
        readers: 'r1 (&score), r2 (&score)',
        writer: 'forbidden while readers active',
        status: 'ok',
        note: 'References point to `score` without transferring ownership. Multiple `&T` readers may coexist.',
      },
      {
        line: 4,
        readers: 'ended (last used line 4)',
        writer: 'w (&mut score)',
        status: 'ok',
        note: 'Because `r1` and `r2` are never used after line 4 (NLL), `w` can take an exclusive `&mut` borrow.',
      },
    ],
  },
  'nll-scope': {
    title: 'Non-Lexical Lifetimes (NLL): Borrows End at Last Use',
    code: [
      'let mut s = String::from("hi");',
      'let r = &s;',
      'println!("{r}"); // last use of r',
      'let m = &mut s;  // valid since Rust 2018 NLL!',
      'm.push_str("!");',
    ],
    steps: [
      {
        line: 1,
        readers: 'r active',
        writer: 'blocked',
        status: 'ok',
        note: '`r` starts an immutable borrow of `s`.',
      },
      {
        line: 2,
        readers: 'r expires after println!',
        writer: 'unblocked',
        status: 'ok',
        note: 'Borrow checker computes region end at line 3 rather than waiting for `}`.',
      },
      {
        line: 3,
        readers: 'none',
        writer: 'm (&mut s)',
        status: 'ok',
        note: '`m` gains exclusive mutable access cleanly with zero aliasing.',
      },
    ],
  },
  'dangling-prevention': {
    title: 'Dangling Reference Rejection (E0597)',
    code: [
      'fn main() {',
      '    let r;',
      '    {',
      '        let x = 5;',
      '        r = &x;',
      '    } // x dropped here',
      '    println!("{r}"); // ERROR: borrowed value does not live long enough',
      '}',
    ],
    steps: [
      {
        line: 4,
        readers: 'r borrows inner `x`',
        writer: 'none',
        status: 'ok',
        note: '`r` receives a reference whose lifetime must remain valid until line 7.',
      },
      {
        line: 5,
        readers: 'r still needs &x on line 7',
        writer: 'none',
        status: 'error',
        note: 'Inner `x` ends at line 6, shorter than outer `r`. Compiler rejects with E0597.',
      },
    ],
  },
  reborrow: {
    title: 'Mutable Reborrowing (&mut *r)',
    code: [
      'fn bump(n: &mut i32) { *n += 1; }',
      'fn main() {',
      '    let mut count = 0;',
      '    let r = &mut count;',
      '    bump(r); // implicit reborrow &mut *r',
      '    println!("{r}"); // r still usable after bump returns!',
      '}',
    ],
    steps: [
      {
        line: 3,
        readers: 'none',
        writer: 'r (&mut count)',
        status: 'ok',
        note: '`r` holds exclusive mutable borrow over `count`.',
      },
      {
        line: 4,
        readers: 'none',
        writer: 'reborrowed -> bump::n (temporarily)',
        status: 'ok',
        note: 'Passing `r` to `fn(&mut i32)` reborrows `*r` for the call duration.',
      },
      {
        line: 5,
        readers: 'none',
        writer: 'r restored cleanly',
        status: 'ok',
        note: 'Once `bump` returns, `r` regains access without violating exclusivity.',
      },
    ],
  },
};

export function BorrowingExplorer({ preset = 'shared-vs-mut' }: { preset?: BorrowPreset }) {
  const trace = BORROW_TRACES[preset];
  const [stepIdx, setStepIdx] = useState(0);
  const current = trace.steps[stepIdx] ?? trace.steps[0];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Borrow Checker Relationship Explorer
          </span>
          <h4 className="m-0 text-sm font-semibold text-text-primary">{trace.title}</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
          >
            Prev
          </Button>
          <span className="px-2 font-mono text-xs text-text-secondary">
            {stepIdx + 1}/{trace.steps.length}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={stepIdx === trace.steps.length - 1}
            onClick={() => setStepIdx((s) => Math.min(trace.steps.length - 1, s + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <pre className="m-0 overflow-x-auto rounded-lg border border-border-primary bg-bg-code p-3 font-mono text-xs leading-relaxed text-text-primary">
          {trace.code.map((line, i) => (
            <div
              key={i}
              className={`rounded px-1.5 ${
                i === current.line
                  ? current.status === 'error'
                    ? 'bg-error-light/60 text-error font-medium'
                    : 'bg-accent-light/75 text-accent-dark font-medium'
                  : ''
              }`}
            >
              <span className="mr-2 select-none text-text-tertiary">{i + 1}</span>
              {line}
            </div>
          ))}
        </pre>

        <div className="space-y-2 rounded-lg border border-border-primary bg-bg-primary p-3 text-xs">
          <div className="flex items-center justify-between border-b border-border-primary pb-1.5">
            <span className="text-text-tertiary">Owner unchanged</span>
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                current.status === 'error'
                  ? 'bg-error-light text-error'
                  : 'bg-success-light text-success'
              }`}
            >
              {current.status === 'error' ? 'Rejected' : 'Valid'}
            </span>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-text-tertiary">
              Shared Borrows (&amp;T):
            </span>
            <p className="m-0 font-mono text-text-primary">{current.readers}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-text-tertiary">
              Exclusive Borrow (&amp;mut T):
            </span>
            <p className="m-0 font-mono text-accent">{current.writer}</p>
          </div>
          <p className="m-0 border-t border-border-primary pt-2 text-text-secondary leading-relaxed">
            {current.note}
          </p>
        </div>
      </div>
    </figure>
  );
}
