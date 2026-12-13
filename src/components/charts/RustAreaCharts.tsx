'use client';

import type { ChartConfig } from '@/components/evilcharts/ui/recharts-chart';
import { EvilAreaChart } from '@/components/evilcharts/charts/recharts-area-chart';

const learningCurveData = [
  { phase: 'Week 1', rust: 18, go: 46 },
  { phase: 'Week 2', rust: 28, go: 64 },
  { phase: 'Week 4', rust: 45, go: 72 },
  { phase: 'Month 2', rust: 68, go: 76 },
  { phase: 'Month 4', rust: 84, go: 78 },
  { phase: 'Month 6', rust: 93, go: 79 },
  { phase: 'Year 1+', rust: 97, go: 80 },
];

const learningCurveConfig = {
  rust: {
    label: 'Rust (upfront compiler guarantees)',
    colors: {
      light: ['#e04819'],
      dark: ['#f97316'],
    },
  },
  go: {
    label: 'GC Systems / Go (fast initial ramp)',
    colors: {
      light: ['#64748b'],
      dark: ['#94a3b8'],
    },
  },
} satisfies ChartConfig;

export function LearningCurveChart() {
  return (
    <figure className="my-6 rounded-2xl border border-border-primary bg-bg-secondary p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Productivity vs Time
          </p>
          <h3 className="text-base font-semibold text-text-primary mt-0.5">
            The Learning Curve &amp; Long-Term Payoff
          </h3>
        </div>
        <span className="rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[11px] text-accent-dark">
          EvilCharts Area Graph
        </span>
      </div>

      <EvilAreaChart
        config={learningCurveConfig}
        data={learningCurveData}
        curveType="monotone"
        className="h-64 w-full"
      >
        <EvilAreaChart.Grid vertical={false} strokeDasharray="3 3" />
        <EvilAreaChart.XAxis dataKey="phase" tickLine={false} axisLine={false} />
        <EvilAreaChart.YAxis
          tickLine={false}
          axisLine={false}
          width={36}
          tickFormatter={(v) => `${v}%`}
        />
        <EvilAreaChart.Tooltip />
        <EvilAreaChart.Area
          dataKey="go"
          variant="gradient"
          strokeVariant="dashed"
          strokeWidth={2}
          isClickable
        />
        <EvilAreaChart.Area
          dataKey="rust"
          variant="gradient"
          strokeVariant="solid"
          strokeWidth={2.5}
          isClickable
        />
        <EvilAreaChart.Legend variant="rounded-square" isClickable />
      </EvilAreaChart>

      <figcaption className="mt-3 text-xs text-text-secondary">
        Rust asks for borrow-checker discipline early on; once ownership clicks, refactoring
        confidence and zero-cost correctness keep climbing.
      </figcaption>
    </figure>
  );
}

const latencyProfileData = [
  { step: '0ms', rustAlloc: 24, gcAlloc: 32 },
  { step: '10ms', rustAlloc: 26, gcAlloc: 48 },
  { step: '20ms', rustAlloc: 24, gcAlloc: 74 },
  { step: '30ms', rustAlloc: 25, gcAlloc: 138 },
  { step: '40ms', rustAlloc: 24, gcAlloc: 42 },
  { step: '50ms', rustAlloc: 26, gcAlloc: 68 },
  { step: '60ms', rustAlloc: 24, gcAlloc: 152 },
  { step: '70ms', rustAlloc: 24, gcAlloc: 39 },
];

const latencyProfileConfig = {
  rustAlloc: {
    label: 'Rust RAII / Drop (KB)',
    colors: {
      light: ['#e04819'],
      dark: ['#f97316'],
    },
  },
  gcAlloc: {
    label: 'Tracing GC Heap (KB)',
    colors: {
      light: ['#71717a'],
      dark: ['#a1a1aa'],
    },
  },
} satisfies ChartConfig;

export function MemoryFootprintAreaChart() {
  return (
    <figure className="rounded-2xl border border-border-primary bg-bg-secondary p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Deterministic Deallocation
          </p>
          <h3 className="text-lg font-semibold text-text-primary mt-0.5">
            Heap Footprint Over Execution Scope
          </h3>
        </div>
        <span className="font-mono text-xs text-text-tertiary">RAII Drop vs Tracing GC</span>
      </div>

      <EvilAreaChart
        config={latencyProfileConfig}
        data={latencyProfileData}
        curveType="monotone"
        className="h-60 w-full"
      >
        <EvilAreaChart.Grid vertical={false} strokeDasharray="3 3" />
        <EvilAreaChart.XAxis dataKey="step" tickLine={false} axisLine={false} />
        <EvilAreaChart.YAxis
          tickLine={false}
          axisLine={false}
          width={42}
          tickFormatter={(v) => `${v}K`}
        />
        <EvilAreaChart.Tooltip />
        <EvilAreaChart.Area
          dataKey="gcAlloc"
          variant="dotted"
          strokeVariant="dashed"
          strokeWidth={2}
          isClickable
        />
        <EvilAreaChart.Area
          dataKey="rustAlloc"
          variant="gradient"
          strokeVariant="solid"
          strokeWidth={2.5}
          isClickable
        />
        <EvilAreaChart.Legend variant="rounded-square" isClickable />
      </EvilAreaChart>

      <figcaption className="mt-3 text-xs text-text-secondary">
        Rust frees values deterministically the moment their owning scope ends, avoiding sawtooth
        heap growth and stop-the-world collection spikes.
      </figcaption>
    </figure>
  );
}
