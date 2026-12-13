'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Ferris } from '@/components/ui/Ferris';
import { Icon } from '@/components/ui/Icon';

type ScenarioId = 'move' | 'borrow' | 'drop';

interface Scenario {
  id: ScenarioId;
  label: string;
  code: string[];
  stack: { name: string; type: string; status: 'active' | 'moved' | 'borrowed'; detail: string }[];
  heap: { addr: string; value: string; bytes: string[]; owner: string } | null;
  note: string;
}

const scenarios: Scenario[] = [
  {
    id: 'move',
    label: 'Ownership Move',
    code: [
      'let s1 = String::from("Ferris");',
      'let s2 = s1; // ownership moves',
      '// println!("{s1}"); // compile error: value borrowed after move',
      'println!("{s2}"); // valid: s2 owns the heap buffer',
    ],
    stack: [
      { name: 's1', type: 'String', status: 'moved', detail: 'moved to s2 (invalidated)' },
      { name: 's2', type: 'String', status: 'active', detail: 'ptr: 0x7f1a, len: 6, cap: 6' },
    ],
    heap: {
      addr: '0x7f1a',
      value: '"Ferris"',
      bytes: ['F', 'e', 'r', 'r', 'i', 's'],
      owner: 's2',
    },
    note: 'Rust copies only the 24-byte stack header and invalidates s1 — zero heap duplication, zero double-free.',
  },
  {
    id: 'borrow',
    label: 'Mutable Borrow',
    code: [
      'let mut title = String::from("Rust");',
      'let r = &mut title; // exclusive mutable borrow',
      'r.push_str("Lab");',
      'println!("{title}"); // r ends before title is read',
    ],
    stack: [
      { name: 'title', type: 'String', status: 'active', detail: 'ptr: 0x8b40, len: 7, cap: 8' },
      { name: 'r', type: '&mut String', status: 'borrowed', detail: 'exclusive ref -> title' },
    ],
    heap: {
      addr: '0x8b40',
      value: '"RustLab"',
      bytes: ['R', 'u', 's', 't', 'L', 'a', 'b'],
      owner: 'title (via r)',
    },
    note: 'Non-lexical lifetimes release r right after its last use, allowing title to be read cleanly on the next line.',
  },
  {
    id: 'drop',
    label: 'RAII Drop',
    code: [
      '{',
      '    let buf = Vec::from([1, 2, 3]);',
      '    // buf lives until closing brace',
      '} // Drop::drop(&mut buf) frees heap automatically',
    ],
    stack: [
      { name: 'buf', type: 'Vec<i32>', status: 'moved', detail: 'out of scope -> dropped' },
    ],
    heap: null,
    note: 'Deterministic cleanup at compile time: no garbage collector pause, no manual free().',
  },
];

export function LaboratoryPreview() {
  const [selected, setSelected] = useState<ScenarioId>('move');
  const active = scenarios.find((s) => s.id === selected) ?? scenarios[0];

  return (
    <div id="demo" className="lab-dot-surround rounded-2xl border border-[var(--landing-lab-border)] p-1.5 sm:p-3">
      <div className="overflow-hidden rounded-xl border border-border-primary bg-bg-primary shadow-sm">
        <div className="grid min-h-[400px] lg:grid-cols-[210px_1fr]">
          <aside className="flex flex-col justify-between border-b border-border-primary bg-bg-secondary p-4 lg:border-r lg:border-b-0">
            <div>
              <div className="mb-4 flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <Ferris pose="cuddly" size={24} />
                  <span className="font-mono text-sm font-semibold text-text-primary">rustlab</span>
                </div>
                <span className="rounded bg-accent-light px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent-dark">
                  2024 ed.
                </span>
              </div>

              <div className="space-y-1">
                <p className="px-2 pt-1 pb-1 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
                  Scenarios
                </p>
                {scenarios.map((item) => {
                  const isCurrent = item.id === selected;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(item.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-bg-primary text-accent shadow-xs ring-1 ring-border-primary'
                          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                      }`}
                    >
                      <span>{item.label}</span>
                      <Icon name="chevron-right" size={13} className="opacity-60" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-1">
                <p className="px-2 pb-1 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
                  Workspace
                </p>
                <Link
                  href="/playground"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-text-secondary no-underline hover:bg-bg-hover hover:text-text-primary"
                >
                  <Icon name="terminal" size={14} />
                  Scratch playground
                </Link>
                <Link
                  href="/learn"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-text-secondary no-underline hover:bg-bg-hover hover:text-text-primary"
                >
                  <Icon name="bookOpen" size={14} />
                  12-module roadmap
                </Link>
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-border-primary bg-bg-primary p-2.5 text-[11px] text-text-secondary">
              <div className="flex items-center gap-2 font-medium text-text-primary">
                <Ferris pose="happy" size={18} />
                Browser workbench
              </div>
              <p className="mt-1 leading-snug text-text-tertiary">
                Compile snippets live via the Rust Playground API.
              </p>
            </div>
          </aside>

          <div className="flex flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-primary pb-4">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-text-primary">
                    {active.label}
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Inspect stack headers, heap buffers, and borrow lifetimes in one view.
                  </p>
                </div>
                <Link
                  href="/lab"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-white no-underline transition-colors hover:bg-accent-hover"
                >
                  Open full lab
                  <Icon name="arrow-right" size={13} />
                </Link>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-[1.15fr_1fr]">
                <div className="rounded-xl border border-border-primary bg-bg-code p-4 font-mono text-xs leading-6 overflow-x-auto">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-text-tertiary">
                    <span>src/main.rs</span>
                    <span>rustc check: ok</span>
                  </div>
                  {active.code.map((lineText, idx) => (
                    <div key={idx} className="flex gap-3">
                      <span className="w-4 select-none text-right text-text-tertiary">{idx + 1}</span>
                      <span
                        className={
                          lineText.trim().startsWith('//')
                            ? 'text-text-tertiary'
                            : 'text-text-primary'
                        }
                      >
                        {lineText}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-border-primary bg-bg-secondary p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-accent">
                      <Icon name="hash" size={14} />
                      Stack Frame
                    </div>
                    <div className="space-y-2 font-mono text-xs">
                      {active.stack.map((v) => (
                        <div
                          key={v.name}
                          className={`rounded-lg border px-2.5 py-1.5 ${
                            v.status === 'moved'
                              ? 'border-border-primary bg-bg-tertiary text-text-tertiary line-through'
                              : v.status === 'borrowed'
                                ? 'border-warning/40 bg-warning-light/40 text-text-primary'
                                : 'border-accent/30 bg-bg-primary text-text-primary'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{v.name}</span>
                            <span className="text-[11px] text-accent">{v.type}</span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-text-secondary">
                            {v.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border-primary bg-bg-secondary p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-accent">
                      <Icon name="layers" size={14} />
                      Heap Allocation
                    </div>
                    {active.heap ? (
                      <div className="font-mono text-xs">
                        <div className="flex items-center justify-between text-[11px] text-text-secondary">
                          <span>{active.heap.addr}</span>
                          <span>owner: {active.heap.owner}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {active.heap.bytes.map((ch, i) => (
                            <span
                              key={i}
                              className="inline-flex size-6 items-center justify-center rounded border border-accent/30 bg-accent-light/50 text-[11px] font-medium text-accent-dark"
                            >
                              {ch}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="font-mono text-xs text-text-tertiary">
                        (freed — 0 bytes remaining on heap)
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl border border-border-primary bg-bg-secondary px-4 py-3 text-xs text-text-secondary">
              <Ferris pose="gesture" size={28} />
              <span>{active.note}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
