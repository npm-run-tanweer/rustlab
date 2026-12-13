'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { DitherField } from '@/components/ui/DitherField';
import { Icon } from '@/components/ui/Icon';

const ink = 'var(--color-diagram-ink)';
const line = 'var(--color-diagram-line)';
const fill = 'var(--color-diagram-fill)';
const node = { fill: 'var(--color-bg-primary)', stroke: ink, strokeWidth: 1.5 };

function pin(x: number, y: number) {
  return (
    <rect
      x={x - 3}
      y={y - 3}
      width="6"
      height="6"
      rx="1.5"
      fill="var(--color-bg-primary)"
      stroke={ink}
      strokeWidth="1.2"
    />
  );
}

const lane = (y: number) => (
  <line key={y} x1="36" x2="208" y1={y} y2={y} stroke={line} strokeDasharray="3 4" />
);

const bar = (x: number, y: number, width: number, faded = false) => (
  <rect x={x} y={y - 6} width={width} height="12" rx="4" fill={ink} opacity={faded ? 0.35 : 1} />
);

const arrow = (x: number, y: number) => (
  <path
    d={`m${x - 6} ${y - 5} 6 5-6 5`}
    stroke={ink}
    strokeWidth="1.5"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const march = 'motion-safe:animate-[diagram-march_2.4s_linear_infinite]';

const travel = (path: string, begin = 0, extra?: { keyPoints: string; keyTimes: string }) => (
  <circle
    r="3.5"
    fill={ink}
    stroke="var(--color-bg-primary)"
    strokeWidth="1.5"
    className="motion-reduce:hidden"
  >
    <animateMotion
      path={path}
      dur="4.8s"
      begin={`${begin}s`}
      repeatCount="indefinite"
      calcMode="linear"
      {...extra}
    />
  </circle>
);

type DiagramItem = {
  name: string;
  copy: string;
  href: string;
  art: ReactNode;
};

const labs: DiagramItem[] = [
  {
    name: 'Ownership & Moves',
    copy: 'What happens to x after let y = x?',
    href: '/docs/ownership/move-semantics',
    art: (
      <>
        {[34, 84].map(lane)}
        <rect x="38" y="22" width="44" height="24" rx="6" {...node} />
        <text x="60" y="38" textAnchor="middle" fill={ink} fontSize="10" fontFamily="monospace">
          x
        </text>
        <rect x="156" y="72" width="44" height="24" rx="6" {...node} />
        <text x="178" y="88" textAnchor="middle" fill={ink} fontSize="10" fontFamily="monospace">
          y
        </text>
        <path
          d="M82 34 C 122 34, 116 84, 156 84"
          stroke={ink}
          strokeWidth="1.5"
          strokeDasharray="4 4"
          fill="none"
          className={march}
        />
        {pin(82, 34)}
        {pin(156, 84)}
        {travel('M82 34 C 122 34, 116 84, 156 84')}
      </>
    ),
  },
  {
    name: 'Borrowing & &mut',
    copy: 'Can an immutable and mutable reference overlap?',
    href: '/docs/ownership/borrowing-rules',
    art: (
      <>
        {[30, 60, 90].map(lane)}
        {bar(40, 30, 148)}
        <path
          d="M72 30 C 84 30, 82 60, 94 60 M72 30 C 84 30, 82 90, 94 90"
          stroke={line}
          strokeWidth="1.5"
          fill="none"
        />
        {bar(94, 60, 52, true)}
        {bar(154, 90, 48, true)}
        <line x1="150" x2="150" y1="16" y2="104" stroke={ink} strokeWidth="1.5" strokeDasharray="4 3" />
        {pin(150, 16)}
        {travel('M72 30 C 84 30, 82 60, 94 60 H146')}
      </>
    ),
  },
  {
    name: 'Stack & Heap',
    copy: 'Where do ptr, len, cap, and bytes actually live?',
    href: '/docs/ownership/stack-heap',
    art: (
      <>
        <rect x="38" y="26" width="54" height="66" rx="8" {...node} />
        {[38, 54, 70].map((y) => (
          <rect key={y} x="46" y={y} width="38" height="10" rx="3" fill={fill} stroke={line} />
        ))}
        {pin(92, 43)}
        <path
          d="M92 43 C 120 43, 120 59, 148 59"
          stroke={ink}
          strokeWidth="1.5"
          strokeDasharray="4 4"
          fill="none"
          className={march}
        />
        <rect x="148" y="34" width="56" height="50" rx="8" {...node} />
        {[156, 170, 184].map((x) => (
          <rect key={x} x={x} y="47" width="11" height="24" rx="2.5" fill={fill} stroke={ink} strokeWidth="1.2" />
        ))}
        {travel('M92 43 C 120 43, 120 59, 148 59')}
      </>
    ),
  },
  {
    name: 'Lifetimes',
    copy: 'Why does the returned reference need an explicit lifetime?',
    href: '/docs/ownership/lifetimes',
    art: (
      <>
        {[40, 78].map(lane)}
        {bar(38, 40, 134)}
        {bar(68, 78, 66, true)}
        <line x1="134" x2="134" y1="22" y2="96" stroke={ink} strokeWidth="1.5" />
        <circle cx="134" cy="20" r="8" {...node} />
        <path d="m130 17 8 6m0-6-8 6" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M134 78 H204"
          stroke={ink}
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity="0.45"
          className={march}
        />
      </>
    ),
  },
  {
    name: 'Threads & Channels',
    copy: 'How does Send move ownership across OS threads?',
    href: '/docs/concurrency/message-passing',
    art: (
      <>
        {[28, 59, 90].map((y) => (
          <path
            key={y}
            d={`M92 59 C 112 59, 108 ${y}, 128 ${y}`}
            stroke={line}
            strokeWidth="1.5"
            fill="none"
          />
        ))}
        <rect x="40" y="27" width="52" height="64" rx="8" {...node} stroke={line} />
        {[37, 53, 69].map((y) => (
          <rect key={y} x="49" y={y} width="34" height="10" rx="3" fill={fill} stroke={line} />
        ))}
        {pin(92, 59)}
        {[28, 59, 90].map((y, idx) => (
          <g key={y}>
            {travel(`M92 59 C 112 59, 108 ${y}, 128 ${y}`, idx * 1.5)}
            <rect x="128" y={y - 11} width="22" height="22" rx="6" {...node} />
            <rect x="133" y={y - 2} width="12" height="4" rx="2" fill={ink} />
            <path d={`M150 ${y} H180`} stroke={line} strokeWidth="1.5" />
          </g>
        ))}
        <rect x="180" y="40" width="22" height="38" rx="6" fill={fill} stroke={ink} strokeWidth="1.5" />
        {arrow(178, 59)}
      </>
    ),
  },
  {
    name: 'Error Propagation',
    copy: 'Where does ? unwrap Ok(val) or return Err early?',
    href: '/docs/error-handling/question-mark',
    art: (
      <>
        <path
          d="M84 59 H156"
          stroke={ink}
          strokeWidth="1.5"
          strokeDasharray="4 4"
          fill="none"
          className={march}
        />
        <rect x="44" y="39" width="40" height="40" rx="10" {...node} />
        <rect x="156" y="39" width="40" height="40" rx="10" {...node} />
        {pin(84, 59)}
        {pin(156, 59)}
        <path d="M58 59 h12 M64 53 v12" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M170 59 h12" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="120" cy="59" r="9" fill={fill} stroke={ink} strokeWidth="1.5" />
        {travel('M84 59 H156', 0, { keyPoints: '0;0.5;0.5;1', keyTimes: '0;0.35;0.65;1' })}
      </>
    ),
  },
];

export function DiagramGridSection() {
  return (
    <section
      className="border-t border-border-primary px-5 py-12 sm:px-11 sm:py-16"
      id="learn"
      aria-labelledby="learn-title"
    >
      <div className="relative overflow-hidden rounded-3xl px-3 py-8 sm:p-10">
        <DitherField />
        <div className="relative rounded-2xl bg-bg-primary p-5 shadow-[0_8px_30px_#9a34121f] sm:p-8 dark:shadow-none dark:ring-1 dark:ring-white/10">
          <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-text-tertiary">
            Learn Rust systems
          </p>
          <h2
            id="learn-title"
            className="mb-3 text-balance text-3xl font-medium tracking-tight text-text-primary"
          >
            Predict it, run it, then read the memory.
          </h2>
          <p className="mb-7 max-w-xl text-sm sm:text-base text-text-secondary leading-relaxed">
            From ownership moves to async channels. Each lab asks one concrete question, then answers
            it with stack, heap, and borrow traces.
          </p>

          <ul className="m-0 grid list-none gap-px overflow-hidden rounded-2xl border border-border-primary bg-border-primary p-0 sm:grid-cols-2 lg:grid-cols-3">
            {labs.map(({ name, copy, href, art }) => (
              <li key={name} className="bg-bg-primary">
                <Link href={href} className="group block h-full no-underline">
                  <svg
                    viewBox="0 0 240 118"
                    aria-hidden="true"
                    className="block h-auto max-h-32 w-full border-b border-border-primary bg-[#fffbf9] bg-[linear-gradient(#f8ebe4_1px,transparent_1px),linear-gradient(90deg,#f8ebe4_1px,transparent_1px)] bg-[size:14px_14px] dark:bg-[#120d0b] dark:bg-[linear-gradient(#241712_1px,transparent_1px),linear-gradient(90deg,#241712_1px,transparent_1px)] sm:max-h-none"
                  >
                    <g className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out group-hover:-translate-y-[3px]">
                      {art}
                    </g>
                  </svg>
                  <span className="block p-4 sm:p-5">
                    <span className="block text-[14px] font-medium text-text-primary transition-colors duration-150 group-hover:text-accent">
                      {name}
                    </span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-text-secondary">
                      {copy}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <Link
              className="inline-flex items-center gap-1 text-[13px] font-medium text-accent no-underline hover:underline underline-offset-4"
              href="/learn"
            >
              All 12 modules <Icon name="arrow-up-right" size={15} />
            </Link>
            <Link
              className="inline-flex items-center gap-1 text-[13px] font-medium text-accent no-underline hover:underline underline-offset-4"
              href="/projects"
            >
              Guided Rust projects <Icon name="arrow-up-right" size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
