'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Ferris } from '@/components/ui/Ferris';
import { Icon, MorphingIcon } from '@/components/ui/Icon';
import { TopNav } from '@/components/navigation/TopNav';
import type { ProjectItem } from '@/lib/content/projects';

const milestoneListeners = new Set<() => void>();

function subscribeMilestones(cb: () => void) {
  milestoneListeners.add(cb);
  if (typeof window === 'undefined') return () => milestoneListeners.delete(cb);
  window.addEventListener('storage', cb);
  return () => {
    milestoneListeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}

export function ProjectDetailClient({ project }: { project: ProjectItem }) {
  const router = useRouter();
  const storageKey = `rustlab:project-milestones:${project.id}`;
  const [copied, setCopied] = useState(false);

  const rawSaved = useSyncExternalStore(
    subscribeMilestones,
    () => {
      try {
        return localStorage.getItem(storageKey) ?? '';
      } catch {
        return '';
      }
    },
    () => '',
  );

  const completed: boolean[] = (() => {
    if (rawSaved) {
      try {
        const parsed = JSON.parse(rawSaved) as boolean[];
        if (Array.isArray(parsed) && parsed.length === project.milestones.length) {
          return parsed;
        }
      } catch {
        // Fallback below
      }
    }
    return project.milestones.map(() => false);
  })();

  const toggleMilestone = (idx: number) => {
    const next = completed.map((v, i) => (i === idx ? !v : v));
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    milestoneListeners.forEach((cb) => cb());
  };

  const openInPlayground = () => {
    try {
      sessionStorage.setItem('rustlab:playground-code', project.starterCode);
    } catch {
      // Ignore storage errors
    }
    router.push('/playground');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(project.starterCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const doneCount = completed.filter(Boolean).length;

  return (
    <div className="min-h-screen bg-bg-primary">
      <TopNav />

      <main className="max-w-[936px] mx-auto px-4 py-8 lg:py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary" aria-label="Breadcrumb">
          <Link href="/projects" className="no-underline hover:text-text-primary">
            Projects
          </Link>
          <Icon name="chevron-right" size={14} className="text-text-tertiary" />
          <span className="capitalize text-text-secondary">{project.difficulty}</span>
          <Icon name="chevron-right" size={14} className="text-text-tertiary" />
          <span className="text-text-primary font-medium truncate">{project.title}</span>
        </nav>

        <header className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 border-b border-border-primary pb-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium capitalize text-accent-dark">
                {project.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-text-tertiary">
                <Icon name="clock" size={13} />
                {project.estimatedTime}
              </span>
            </div>
            <h1
              className="text-3xl sm:text-4xl font-normal tracking-tight text-text-primary"
              style={{ fontFamily: 'var(--font-display-stack)' }}
            >
              {project.title}
            </h1>
            <p className="text-base text-text-secondary max-w-2xl leading-relaxed">
              {project.overview}
            </p>
          </div>
          <Ferris
            pose={project.difficulty === 'beginner' ? 'happy' : project.difficulty === 'intermediate' ? 'gesture' : 'cuddly'}
            size={84}
            className="shrink-0"
          />
        </header>

        {/* Source Attribution Banner */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/25 bg-accent-light/50 p-4">
          <div className="text-sm">
            <span className="font-medium text-text-primary">Original Resource Attribution: </span>
            <span className="text-text-secondary">
              {project.sourceName} by {project.sourceAuthor}
            </span>
          </div>
          <a
            href={project.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-white no-underline hover:bg-accent-hover transition-colors"
          >
            Read Full Guide
            <Icon name="arrow-up-right" size={14} />
          </a>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <section className="rounded-2xl border border-border-primary bg-bg-secondary p-5">
            <h2 className="text-base font-semibold text-text-primary mb-3">Learning Objectives</h2>
            <ul className="space-y-2 text-sm text-text-secondary">
              {project.learningObjectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <Icon name="check" size={15} className="text-accent mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-border-primary bg-bg-secondary p-5">
            <h2 className="text-base font-semibold text-text-primary mb-3">Suggested Architecture</h2>
            <ul className="space-y-2 text-sm text-text-secondary font-mono text-xs">
              {project.architecture.map((arch) => (
                <li key={arch} className="rounded-lg bg-bg-primary border border-border-primary px-3 py-2">
                  {arch}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Interactive Milestones */}
        <section className="mb-8 rounded-2xl border border-border-primary bg-bg-secondary p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-semibold text-text-primary">Implementation Milestones</h2>
            <span className="font-mono text-xs text-text-tertiary">
              {doneCount} / {project.milestones.length} completed
            </span>
          </div>
          <div className="space-y-2">
            {project.milestones.map((step, idx) => (
              <label
                key={step}
                className="flex items-center gap-3 rounded-xl border border-border-primary bg-bg-primary p-3 cursor-pointer hover:bg-bg-hover transition-colors"
              >
                <input
                  type="checkbox"
                  checked={completed[idx] ?? false}
                  onChange={() => toggleMilestone(idx)}
                  className="size-4 accent-[var(--color-accent-primary)]"
                />
                <span
                  className={`text-sm ${
                    completed[idx] ? 'line-through text-text-tertiary' : 'text-text-primary'
                  }`}
                >
                  {step}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Starter Code */}
        <section className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 className="text-base font-semibold text-text-primary">
              Starter Playground Code
            </h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <MorphingIcon active={copied} from="copy" to="check" size={14} spring="bouncy" />
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </Button>
              <Button size="sm" onClick={openInPlayground}>
                <Icon name="terminal" size={14} />
                Open in Playground
              </Button>
            </div>
          </div>
          <pre className="rounded-2xl border border-border-primary bg-bg-code p-4 overflow-x-auto font-mono text-[13px] leading-[1.65] text-text-primary">
            <code>{project.starterCode}</code>
          </pre>
        </section>

        <div className="flex items-center justify-between border-t border-border-primary pt-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary no-underline hover:text-text-primary"
          >
            <Icon name="arrow-left" size={15} />
            Back to all projects
          </Link>
          <a
            href={project.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-accent no-underline hover:underline"
          >
            Continue with {project.sourceName}
            <Icon name="arrow-up-right" size={14} />
          </a>
        </div>
      </main>
    </div>
  );
}
