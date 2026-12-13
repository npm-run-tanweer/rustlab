'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';

export interface KnowledgeCheckProps {
  question: string;
  code?: string;
  options: string[];
  answer: number;
  explanation: string;
  conceptLink?: string;
  conceptLabel?: string;
}

export function KnowledgeCheck({
  question,
  code,
  options = [],
  answer = 0,
  explanation,
  conceptLink,
  conceptLabel = 'Review section above',
}: KnowledgeCheckProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const isCorrect = selected === answer;

  return (
    <section
      className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5"
      aria-label="Knowledge check"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-accent">
          <Icon name="check-circle" size={14} />
          Check Your Understanding
        </span>
        {revealed && (
          <span
            className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
              isCorrect
                ? 'bg-success-light/60 text-success'
                : 'bg-warning-light/60 text-warning'
            }`}
          >
            {isCorrect ? 'Correct' : 'Review rationale'}
          </span>
        )}
      </div>

      <p className="m-0 mb-3 text-sm font-medium text-text-primary">{question}</p>

      {code && (
        <pre className="mb-3 overflow-x-auto rounded-lg border border-border-primary bg-bg-code p-3 font-mono text-xs leading-relaxed text-text-primary">
          <code>{code}</code>
        </pre>
      )}

      <div className="space-y-2">
        {options.map((opt, idx) => {
          const picked = selected === idx;
          const showCorrect = revealed && idx === answer;
          const showWrong = revealed && picked && idx !== answer;

          return (
            <label
              key={idx}
              className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                showCorrect
                  ? 'border-success bg-success-light/35 text-text-primary'
                  : showWrong
                    ? 'border-error bg-error-light/35 text-text-primary'
                    : picked
                      ? 'border-accent bg-accent-light/40 text-text-primary'
                      : 'border-border-primary bg-bg-primary text-text-secondary hover:bg-bg-hover'
              }`}
            >
              <input
                type="radio"
                name={`kc-${question.slice(0, 24)}`}
                checked={picked}
                onChange={() => {
                  setSelected(idx);
                  setRevealed(false);
                }}
                className="mt-1 accent-[var(--color-accent-primary)]"
              />
              <span>{opt}</span>
            </label>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          disabled={selected === null}
          onClick={() => setRevealed(true)}
        >
          Verify Answer
        </Button>
        {revealed && conceptLink && (
          <Link
            href={conceptLink}
            className="text-xs font-medium text-accent no-underline hover:underline"
          >
            {conceptLabel}
          </Link>
        )}
      </div>

      {revealed && (
        <div className="mt-3 rounded-lg border border-border-primary bg-bg-primary p-3 text-xs leading-relaxed text-text-secondary">
          <strong className="text-text-primary">
            {isCorrect ? 'Why this is right: ' : 'Why: '}
          </strong>
          {explanation}
        </div>
      )}
    </section>
  );
}

export interface CodeComparisonProps {
  leftTitle: string;
  leftCode: string;
  leftStatus?: 'error' | 'neutral';
  rightTitle: string;
  rightCode: string;
  rightStatus?: 'ok' | 'neutral';
  caption?: string;
}

export function CodeComparison({
  leftTitle,
  leftCode,
  leftStatus = 'error',
  rightTitle,
  rightCode,
  rightStatus = 'ok',
  caption,
}: CodeComparisonProps) {
  return (
    <figure className="not-prose my-6">
      <div className="grid gap-3 md:grid-cols-2">
        <div
          className={`overflow-hidden rounded-xl border ${
            leftStatus === 'error'
              ? 'border-error/45 bg-bg-secondary'
              : 'border-border-primary bg-bg-secondary'
          }`}
        >
          <div className="flex items-center justify-between border-b border-border-primary px-3.5 py-2 text-xs font-medium">
            <span className={leftStatus === 'error' ? 'text-error' : 'text-text-primary'}>
              {leftTitle}
            </span>
            {leftStatus === 'error' && (
              <span className="rounded bg-error-light/60 px-1.5 py-0.5 font-mono text-[10px] text-error">
                Compile Error
              </span>
            )}
          </div>
          <pre className="m-0 overflow-x-auto bg-bg-code p-3.5 font-mono text-xs leading-relaxed text-text-primary">
            <code>{leftCode}</code>
          </pre>
        </div>

        <div
          className={`overflow-hidden rounded-xl border ${
            rightStatus === 'ok'
              ? 'border-success/45 bg-bg-secondary'
              : 'border-border-primary bg-bg-secondary'
          }`}
        >
          <div className="flex items-center justify-between border-b border-border-primary px-3.5 py-2 text-xs font-medium">
            <span className={rightStatus === 'ok' ? 'text-success' : 'text-text-primary'}>
              {rightTitle}
            </span>
            {rightStatus === 'ok' && (
              <span className="rounded bg-success-light/60 px-1.5 py-0.5 font-mono text-[10px] text-success">
                Compiles
              </span>
            )}
          </div>
          <pre className="m-0 overflow-x-auto bg-bg-code p-3.5 font-mono text-xs leading-relaxed text-text-primary">
            <code>{rightCode}</code>
          </pre>
        </div>
      </div>
      {caption && <figcaption className="mt-2 text-xs text-text-secondary">{caption}</figcaption>}
    </figure>
  );
}

export interface TraceStep {
  line: string;
  state: string;
  explanation: string;
}

export function StepByStepExample({
  title,
  codeLines,
  steps,
}: {
  title: string;
  codeLines: string[];
  steps: TraceStep[];
}) {
  const [idx, setIdx] = useState(0);
  const current = steps[idx] ?? steps[0];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Conceptual Step-by-Step Trace
          </span>
          <h4 className="m-0 text-sm font-semibold text-text-primary">{title}</h4>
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
            {idx + 1}/{steps.length}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={idx === steps.length - 1}
            onClick={() => setIdx((i) => Math.min(steps.length - 1, i + 1))}
          >
            Next
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIdx(0)}>
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <pre className="m-0 overflow-x-auto rounded-lg border border-border-primary bg-bg-code p-3 font-mono text-xs leading-relaxed text-text-primary">
          {codeLines.map((line, lineIdx) => {
            const active = current?.line.includes(`L${lineIdx + 1}`);
            return (
              <div
                key={lineIdx}
                className={`px-1.5 rounded ${
                  active ? 'bg-accent-light/75 text-accent-dark font-medium' : ''
                }`}
              >
                <span className="mr-2 select-none text-text-tertiary">{lineIdx + 1}</span>
                {line}
              </div>
            );
          })}
        </pre>

        <div className="flex flex-col justify-between gap-2 rounded-lg border border-border-primary bg-bg-primary p-3 text-xs">
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-accent">
              State Snapshot
            </p>
            <p className="mt-1 font-mono text-text-primary">{current?.state}</p>
          </div>
          <p className="m-0 text-text-secondary leading-relaxed">{current?.explanation}</p>
        </div>
      </div>
    </figure>
  );
}

export function KeyTakeaways({ items = [] }: { items?: string[] }) {
  return (
    <aside className="not-prose my-6 rounded-xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <p className="m-0 mb-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-accent">
        <Icon name="layers" size={14} />
        Key Takeaways
      </p>
      <ul className="m-0 space-y-1.5 pl-4 text-sm text-text-secondary list-disc">
        {items.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </aside>
  );
}
