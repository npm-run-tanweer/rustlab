import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { FerrisDither } from '@/components/ui/FerrisDither';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { LaboratoryPreview } from '@/components/landing/LaboratoryPreview';
import { DiagramGridSection } from '@/components/landing/DiagramGrid';
import { InstallLabSection } from '@/components/landing/InstallLabSection';
import { LandingFAQ } from '@/components/landing/LandingFAQ';
import { LandingFooter } from '@/components/landing/LandingFooter';

const outcomeCards = [
  {
    icon: 'activity',
    color: 'text-orange-700 dark:text-orange-300',
    surface:
      'border-orange-200/80 bg-orange-50/80 dark:border-orange-400/20 dark:bg-orange-500/10',
    title: 'Trace the move',
    copy: 'Follow when ownership transfers between bindings and exactly where Drop frees memory.',
    detail: 'let s2 = s1 · ownership move',
    visual: (
      <div className="flex h-4 gap-1" aria-hidden="true">
        <i className="w-1/4 rounded bg-orange-400" />
        <i className="w-1/2 rounded bg-amber-300 dark:bg-amber-400/70" />
        <i className="flex-1 rounded bg-orange-500" />
      </div>
    ),
  },
  {
    icon: 'layers',
    color: 'text-amber-700 dark:text-amber-300',
    surface:
      'border-amber-200/80 bg-amber-50/80 dark:border-amber-400/20 dark:bg-amber-500/10',
    title: 'Inspect stack & heap',
    copy: 'See how a 24-byte String header on the stack points to its UTF-8 buffer on the heap.',
    detail: 'String { ptr, len, cap }',
    visual: (
      <div className="space-y-1 font-mono text-xs">
        <div className="w-3/4 rounded bg-amber-200/80 dark:bg-amber-500/25 px-2 py-0.5 text-amber-950 dark:text-amber-100">
          stack: 0x7f1a (24 B)
        </div>
        <div className="rounded bg-orange-100 dark:bg-orange-500/20 px-2 py-0.5 text-orange-950 dark:text-orange-100">
          heap: &quot;Hello, Rust!&quot;
        </div>
      </div>
    ),
  },
  {
    icon: 'sliders',
    color: 'text-rose-700 dark:text-rose-300',
    surface:
      'border-rose-200/80 bg-rose-50/80 dark:border-rose-400/20 dark:bg-rose-500/10',
    title: 'Test your prediction',
    copy: 'Compare move vs. clone vs. mutable borrow before rustc checks your code.',
    detail: 'Borrow checker · compile-time',
    visual: (
      <div className="space-y-1.5 font-mono text-xs">
        {[
          { label: '&T', width: 'w-2/3', note: 'shared', bar: 'bg-rose-400' },
          { label: '&mut T', width: 'w-1/3', note: 'exclusive', bar: 'bg-rose-300 dark:bg-rose-400/70' },
        ].map((row) => (
          <div className="flex items-center gap-2" key={row.label}>
            <span className="w-12 shrink-0 text-text-secondary">{row.label}</span>
            <i className={`h-2 ${row.width} rounded ${row.bar}`} />
            <span className="text-text-tertiary">{row.note}</span>
          </div>
        ))}
      </div>
    ),
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-bg-primary px-4 sm:px-8 text-text-primary">
      <div className="wave-frame relative mx-auto max-w-[1120px] border-x border-border-primary bg-bg-primary">
        <LandingHeader />

        <main>
          <section className="px-5 py-12 sm:px-11 sm:py-16">
            <div className="grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr] md:gap-10">
              <div className="min-w-0">
                <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-text-tertiary">
                  Understand Rust. Don&apos;t just write it.
                </p>
                <h1
                  className="mb-4 text-[clamp(36px,4.8vw,56px)] font-normal leading-[1.1] tracking-[-1.8px] text-text-primary"
                  style={{ fontFamily: 'var(--font-display-stack)' }}
                >
                  Rust <span className="hero-highlight">ownership</span>.
                  <br />
                  Made <span className="hero-highlight">visible</span>.
                </h1>
                <p className="mb-6 max-w-[52ch] text-[16px] leading-[1.75] text-text-secondary text-pretty">
                  Which variable still owns that heap allocation? Step through interactive Rust
                  examples, inspect stack and heap frames, and build borrow-checker intuition
                  before the compiler stops you.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-[#b93810] bg-accent px-4.5 py-2.5 text-sm font-medium text-white no-underline shadow-[inset_0_2px_1px_#ffffff40,inset_0_-3px_1px_#00000018,0_0_0_4px_#23232308,0_2px_3px_#17213a18] transition-all duration-150 hover:bg-accent-hover active:scale-[0.97]"
                    href="/lab"
                  >
                    <span>Open laboratory</span>
                    <Icon name="arrow-right" size={16} />
                  </Link>
                  <Link
                    className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-border-secondary bg-bg-hover px-4.5 py-2.5 text-sm font-medium text-text-primary no-underline shadow-[inset_0_2px_1px_#ffffff40,inset_0_-2px_1px_#0000000d,0_0_0_4px_#23232306] transition-all duration-150 hover:bg-bg-active active:scale-[0.97]"
                    href="/playground"
                  >
                    <Icon name="terminal" size={16} />
                    <span>Open playground</span>
                  </Link>
                </div>
                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-tertiary">
                  <span>12 structured modules</span>
                  <span>Interactive stack &amp; heap lab</span>
                  <span>MIT open source</span>
                </div>
              </div>

              <div className="mx-auto w-full max-w-[260px] md:max-w-none">
                <FerrisDither />
              </div>
            </div>
          </section>

          <section
            className="border-t border-border-primary px-5 py-12 sm:px-11 sm:py-16"
            id="inside"
            aria-labelledby="dashboard-title"
          >
            <header className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="dashboard-title" className="m-0 text-3xl font-medium tracking-tight text-text-primary">
                Inside the laboratory
              </h2>
              <Link
                className="inline-flex items-center gap-1 text-[13px] font-medium text-accent no-underline hover:underline underline-offset-4"
                href="/learn"
              >
                Explore the 12-module roadmap <Icon name="arrow-up-right" size={15} />
              </Link>
            </header>

            <LaboratoryPreview />

            <div id="features" className="mt-12 sm:mt-14">
              <h2 className="max-w-2xl text-balance text-2xl font-medium tracking-tight text-text-primary sm:text-4xl">
                See where Rust moves, what it borrows, and when it drops.
              </h2>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {outcomeCards.map((card) => (
                  <article
                    key={card.title}
                    className={`flex min-w-0 flex-col rounded-2xl border p-5 ${card.surface}`}
                  >
                    <Icon name={card.icon} size={22} className={card.color} />
                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-text-primary">
                      {card.title}
                    </h3>
                    <p className="mt-2 mb-5 text-sm leading-relaxed text-text-secondary">
                      {card.copy}
                    </p>
                    <figure className="mt-auto rounded-xl bg-bg-primary p-3 ring-1 ring-black/5 dark:ring-white/10">
                      <figcaption className="mb-3 text-xs font-medium text-text-secondary">
                        {card.detail}
                      </figcaption>
                      {card.visual}
                    </figure>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <DiagramGridSection />

          <InstallLabSection />

          <LandingFAQ />
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}
