'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Ferris } from '@/components/ui/Ferris';
import { MdxPre } from '@/components/ui/MdxPre';
import { TopNav } from '@/components/navigation/TopNav';
import { LaboratoryPreview } from '@/components/landing/LaboratoryPreview';
import { MemoryFootprintAreaChart } from '@/components/charts/RustAreaCharts';

const visualizers = [
  {
    id: 'ownership',
    title: 'Ownership Visualizer',
    description:
      'Step through move semantics, clone operations, and scope-based cleanup. See how ownership transfers between variables.',
    icon: 'code',
    status: 'ready' as const,
  },
  {
    id: 'borrowing',
    title: 'Borrow Checker Visualizer',
    description:
      'Visualize immutable and mutable borrows, borrow scopes, and the rules that prevent data races at compile time.',
    icon: 'link',
    status: 'ready' as const,
  },
  {
    id: 'stack-heap',
    title: 'Stack & Heap Visualizer',
    description:
      'Side-by-side representation of stack variables and heap allocations as code executes.',
    icon: 'folder',
    status: 'ready' as const,
  },
  {
    id: 'lifetimes',
    title: 'Lifetime Visualizer',
    description:
      'Demonstrate reference lifetimes, scope relationships, lifetime annotations, and valid/invalid reference patterns.',
    icon: 'clock',
    status: 'planned' as const,
  },
  {
    id: 'concurrency',
    title: 'Concurrency Visualizer',
    description:
      'Thread creation, mutex locking, channel communication, and Send/Sync guarantees.',
    icon: 'flaskConical',
    status: 'planned' as const,
  },
];

const predictExercises = [
  {
    id: 'move-error',
    title: 'Move Error Prediction',
    code: `fn main() {
    let x = String::from("Hello");
    let y = x;
    println!("{}", x);
}`,
    question: 'What happens when this program is compiled?',
    options: [
      'Compiles successfully, prints "Hello"',
      'Compiler reports a move error (E0382)',
      'Runtime panic when printing x',
      'Prints "Hello" twice',
    ],
    answer: 1,
    explanation:
      'Ownership of the String moves from x to y. Using x after the move is a compile-time error (borrow of moved value).',
  },
  {
    id: 'clone-fix',
    title: 'Clone vs Move',
    code: `fn main() {
    let x = String::from("Hello");
    let y = x.clone();
    println!("{}, {}", x, y);
}`,
    question: 'What does this program print?',
    options: [
      'Compiler error',
      'Hello, Hello',
      'Hello, (empty)',
      'Runtime panic',
    ],
    answer: 1,
    explanation:
      '.clone() allocates an independent copy of the heap buffer, so both x and y own valid Strings.',
  },
  {
    id: 'borrow-nll',
    title: 'Non-Lexical Lifetimes',
    code: `fn main() {
    let mut s = String::from("Rust");
    let r1 = &s;
    println!("{r1}");
    let r2 = &mut s;
    r2.push_str("Lab");
    println!("{r2}");
}`,
    question: 'Does this compile under modern Rust (2021/2024)?',
    options: [
      'No — cannot borrow s as mutable while immutable borrow exists',
      'Yes — r1 is never used again after println!("{r1}")',
      'Compiles with a runtime warning',
      'Runtime panic on push_str',
    ],
    answer: 1,
    explanation:
      'Non-lexical lifetimes (NLL) end r1 right after its last use on line 4, so creating &mut s on line 5 is completely valid.',
  },
];

export default function LabClient() {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  return (
    <div className="min-h-screen bg-bg-primary">
      <TopNav />

      <main className="max-w-[1120px] mx-auto px-4 py-8 lg:py-12">
        <header className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-border-primary pb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-2">
              Interactive Workbench
            </p>
            <h1
              className="text-4xl font-normal text-text-primary tracking-tight mb-3"
              style={{ fontFamily: 'var(--font-display-stack)' }}
            >
              Rust Lab
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl">
              Step through execution, observe stack and heap changes, and test your mental model
              against the borrow checker.
            </p>
          </div>
          <Ferris pose="cuddly" size={96} className="shrink-0" />
        </header>

        <section className="mb-14">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-2xl font-semibold text-text-primary">
              Interactive Memory Workbench
            </h2>
            <Link
              href="/playground"
              className="text-sm font-medium text-accent no-underline hover:underline inline-flex items-center gap-1"
            >
              Open full code editor
              <Icon name="arrowRight" size={14} />
            </Link>
          </div>
          <LaboratoryPreview />
          <div className="mt-6">
            <MemoryFootprintAreaChart />
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-semibold text-text-primary mb-6">Visualizers</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visualizers.map((viz) => (
              <article
                key={viz.id}
                className={`p-6 bg-bg-secondary border border-border-primary rounded-2xl transition-all duration-150 ${
                  viz.status === 'planned' ? 'opacity-65' : 'hover:border-accent/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-accent-light flex items-center justify-center">
                    <Icon name={viz.icon} size={22} className="text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h3 className="font-medium text-text-primary">{viz.title}</h3>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                          viz.status === 'ready'
                            ? 'bg-success-light text-success'
                            : 'bg-warning-light text-warning'
                        }`}
                      >
                        {viz.status === 'ready' ? 'Interactive' : 'Coming Soon'}
                      </span>
                    </div>
                    <p className="text-text-secondary text-sm mb-3">{viz.description}</p>
                    {viz.status === 'ready' && (
                      <a
                        href="#demo"
                        className="inline-flex items-center gap-1 text-sm font-medium text-accent no-underline hover:underline"
                      >
                        Explore above
                        <Icon name="arrow-up" size={13} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text-primary mb-2">
              Predict-First Exercises
            </h2>
            <p className="text-text-secondary max-w-2xl">
              Before compiling, predict what each program does. Pick an option and check your
              intuition.
            </p>
          </div>

          <div className="space-y-6">
            {predictExercises.map((exercise) => {
              const choice = selectedAnswers[exercise.id];
              const isChecked = Boolean(checked[exercise.id]);
              const isCorrect = choice === exercise.answer;

              return (
                <article
                  key={exercise.id}
                  className="bg-bg-secondary border border-border-primary rounded-2xl overflow-hidden p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h3 className="font-semibold text-text-primary">{exercise.title}</h3>
                    <Link href="/playground">
                      <Button variant="outline" size="sm">
                        <Icon name="terminal" size={14} />
                        Run in Playground
                      </Button>
                    </Link>
                  </div>

                  <MdxPre className="mb-4">
                    <code className="language-rust font-mono text-sm text-text-primary">{exercise.code}</code>
                  </MdxPre>

                  <p className="text-sm font-medium text-text-primary mb-3">{exercise.question}</p>

                  <div className="space-y-2 mb-4">
                    {exercise.options.map((option, optIndex) => {
                      const picked = choice === optIndex;
                      const showRight = isChecked && optIndex === exercise.answer;
                      const showWrong = isChecked && picked && optIndex !== exercise.answer;

                      return (
                        <label
                          key={optIndex}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                            showRight
                              ? 'border-success bg-success-light/40'
                              : showWrong
                                ? 'border-error bg-error-light/40'
                                : picked
                                  ? 'border-accent bg-accent-light/40'
                                  : 'border-border-primary bg-bg-primary hover:bg-bg-hover'
                          }`}
                        >
                          <input
                            type="radio"
                            name={exercise.id}
                            checked={picked}
                            onChange={() => {
                              setSelectedAnswers((prev) => ({ ...prev, [exercise.id]: optIndex }));
                              setChecked((prev) => ({ ...prev, [exercise.id]: false }));
                            }}
                            className="accent-[var(--color-accent-primary)]"
                          />
                          <span className="text-sm text-text-primary">{option}</span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="sm"
                      disabled={choice === undefined}
                      onClick={() =>
                        setChecked((prev) => ({ ...prev, [exercise.id]: true }))
                      }
                    >
                      Check Prediction
                    </Button>
                  </div>

                  {isChecked && (
                    <div
                      className={`mt-4 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                        isCorrect
                          ? 'border-success/40 bg-success-light/30 text-text-primary'
                          : 'border-accent/40 bg-accent-light/50 text-text-primary'
                      }`}
                    >
                      <Ferris pose={isCorrect ? 'happy' : 'gesture'} size={34} />
                      <div>
                        <p className="font-semibold mb-1">
                          {isCorrect ? 'Spot on!' : 'Not quite — here is why:'}
                        </p>
                        <p className="text-text-secondary">{exercise.explanation}</p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
