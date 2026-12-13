'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

export type ConcurrencyDiagramKind =
  | 'thread-join'
  | 'channel-mpsc'
  | 'arc-mutex'
  | 'deadlock'
  | 'async-future'
  | 'atomic-ordering';

export function ConcurrencyDiagram({ kind = 'thread-join' }: { kind?: ConcurrencyDiagramKind }) {
  const models: Record<
    ConcurrencyDiagramKind,
    {
      title: string;
      lanes: { actor: string; events: string[] }[];
      caption: string;
    }
  > = {
    'thread-join': {
      title: 'OS Thread Execution & Join Synchronization',
      lanes: [
        { actor: 'main thread', events: ['thread::spawn(move || ...)', 'concurrent local work', 'handle.join().unwrap() [blocks]', 'continues after worker finishes'] },
        { actor: 'worker thread', events: ['receives moved data (Send)', 'independent OS scheduling', 'returns T -> Drop runs', 'joins main'] },
      ],
      caption: 'OS thread interleaving between spawn and `join()` is non-deterministic; `.join()` establishes a happens-before barrier.',
    },
    'channel-mpsc': {
      title: 'mpsc Channel: Transferring Value Ownership Between Threads',
      lanes: [
        { actor: 'Sender (tx)', events: ['allocates String("job")', 'tx.send(msg) -> MOVED', 'cannot use msg afterward'] },
        { actor: 'Receiver (rx)', events: ['rx.recv() waits safely', 'receives sole ownership of "job"', 'processes & frees cleanly'] },
      ],
      caption: 'Channels enforce single-ownership handoff at compile time, preventing shared-buffer data races.',
    },
    'arc-mutex': {
      title: 'Shared State: Arc<Mutex<T>> Lock Acquisition & RAII Guard',
      lanes: [
        { actor: 'Thread A', events: ['arc.clone() (refcnt=2)', 'lock() acquires MutexGuard', 'mutates *guard += 1', 'guard drops -> unlocks'] },
        { actor: 'Thread B', events: ['arc.clone() (refcnt=3)', 'lock() waits until A unlocks', 'acquires exclusive &mut T', 'mutates & unlocks'] },
      ],
      caption: '`Arc<T>` shares ownership across threads while `Mutex<T>` serializes `&mut T` access cleanly.',
    },
    deadlock: {
      title: 'Lock Ordering Hazard: AB-BA Deadlock (Safe Rust Can Still Deadlock)',
      lanes: [
        { actor: 'Thread 1', events: ['locks Mutex A', 'requests Mutex B (waits on T2)', 'blocked forever'] },
        { actor: 'Thread 2', events: ['locks Mutex B', 'requests Mutex A (waits on T1)', 'blocked forever'] },
      ],
      caption: 'Rust prevents data races, not logic deadlocks. Prevent lock-order cycles by acquiring locks in consistent global order.',
    },
    'async-future': {
      title: 'Async State Machine: Future::poll & Waker Lifecycle',
      lanes: [
        { actor: 'Executor (e.g. Tokio)', events: ['calls future.poll(cx)', 'yields thread to other tasks on Pending', 'receives Waker::wake() from reactor', 're-polls -> Poll::Ready(out)'] },
        { actor: 'I/O Reactor', events: ['registers socket readiness', 'OS signals event ready', 'fires Waker to reschedule task', 'task completes cleanly'] },
      ],
      caption: 'Futures do nothing until polled; cooperative `.await` points allow thousands of tasks per OS thread.',
    },
    'atomic-ordering': {
      title: 'Atomic Memory Ordering Constraints',
      lanes: [
        { actor: 'Producer Thread', events: ['writes payload data', 'flag.store(true, Ordering::Release)', 'publishes prior writes safely'] },
        { actor: 'Consumer Thread', events: ['while !flag.load(Ordering::Acquire)', 'guaranteed to observe payload', 'Relaxed / AcqRel / SeqCst trade fences vs speed'] },
      ],
      caption: 'Atomics guarantee lock-free single-word safety; `Acquire`/`Release` establish cross-thread memory visibility.',
    },
  };

  const d = models[kind];
  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-0.5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
        Concurrent Execution &amp; Synchronization Model
      </p>
      <h4 className="m-0 mb-3 text-sm font-semibold text-text-primary">{d.title}</h4>
      <div className="space-y-2.5 font-mono text-xs">
        {d.lanes.map((lane) => (
          <div key={lane.actor} className="rounded-lg border border-border-primary bg-bg-primary p-3">
            <span className="mb-1.5 inline-block font-semibold text-accent">{lane.actor}</span>
            <div className="grid gap-1.5 sm:grid-cols-4">
              {lane.events.map((ev, i) => (
                <div
                  key={i}
                  className="rounded border border-border-primary bg-bg-secondary px-2 py-1.5 text-[11px] text-text-primary"
                >
                  {ev}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-xs leading-relaxed text-text-secondary">
        {d.caption} (Timelines show synchronization invariants, not fixed OS scheduler timing.)
      </figcaption>
    </figure>
  );
}

export function ConcurrencyExplorer({
  preset = 'mutex-contention',
}: {
  preset?: 'mpsc-transfer' | 'mutex-contention' | 'async-poll';
}) {
  const traces = {
    'mutex-contention': {
      title: 'Interactive Trace: Arc<Mutex<i32>> Lock Handoff',
      steps: [
        { actor: 'Main', state: 'Arc strong=1, Mutex unlocked (0)', note: 'Main creates shared counter inside `Arc::new(Mutex::new(0))`.' },
        { actor: 'Thread 1', state: 'Arc strong=2, T1 holds MutexGuard', note: 'Thread 1 acquires lock; Thread 2 blocks if scheduled concurrently.' },
        { actor: 'Thread 1', state: '*guard += 1 -> guard dropped', note: 'Unlock happens deterministically when `MutexGuard` leaves scope (`Drop`).' },
        { actor: 'Thread 2', state: 'T2 acquires lock -> reads 1 -> writes 2', note: 'Exclusive access guarantees zero torn writes or data races.' },
      ],
    },
    'mpsc-transfer': {
      title: 'Interactive Trace: Channel Ownership Move',
      steps: [
        { actor: 'Producer', state: 'Owns String("packet")', note: 'Value created on producer thread stack/heap.' },
        { actor: 'Channel', state: 'tx.send(val) -> moved into queue', note: 'Producer loses compile-time access immediately.' },
        { actor: 'Consumer', state: 'rx.recv() -> Consumer owns val', note: 'Single owner preserved across thread boundary with zero Mutex lock.' },
      ],
    },
    'async-poll': {
      title: 'Interactive Trace: Cooperative Async Poll',
      steps: [
        { actor: 'Executor', state: 'Polls task -> Poll::Pending', note: 'I/O socket not ready; task yields without blocking OS thread.' },
        { actor: 'Reactor', state: 'Socket readable -> calls waker.wake()', note: 'Executor pushes task ID back onto runnable queue.' },
        { actor: 'Executor', state: 'Re-polls task -> Poll::Ready(data)', note: 'Task resumes right after `.await` point.' },
      ],
    },
  };

  const t = traces[preset];
  const [idx, setIdx] = useState(0);
  const current = t.steps[idx] ?? t.steps[0];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Conceptual Concurrency Trace
          </span>
          <h4 className="m-0 text-sm font-semibold text-text-primary">{t.title}</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
          >
            Prev
          </Button>
          <span className="px-2 font-mono text-xs text-text-secondary">
            {idx + 1}/{t.steps.length}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={idx === t.steps.length - 1}
            onClick={() => setIdx((i) => Math.min(t.steps.length - 1, i + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-border-primary bg-bg-primary p-3 text-xs space-y-1.5">
        <div className="flex items-center justify-between border-b border-border-primary pb-1.5">
          <span className="font-mono font-semibold text-accent">Active: {current.actor}</span>
          <span className="font-mono text-text-primary">{current.state}</span>
        </div>
        <p className="m-0 text-text-secondary leading-relaxed">{current.note}</p>
      </div>
    </figure>
  );
}
