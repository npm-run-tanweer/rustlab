import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Ferris } from '@/components/ui/Ferris';
import { TopNav } from '@/components/navigation/TopNav';
import { projectsData, type ProjectDifficulty, type ProjectItem } from '@/lib/content/projects';

export const metadata: Metadata = {
  title: 'Projects | RustLab',
  description:
    'Learn Rust by building 12 curated beginner, intermediate, and advanced systems projects.',
};

const groups: {
  difficulty: ProjectDifficulty;
  title: string;
  description: string;
  icon: string;
  badgeClass: string;
}[] = [
    {
      difficulty: 'beginner',
      title: 'Beginner Projects',
      description:
        'CLI fundamentals, pattern matching, ownership basics, and turn-based game loops.',
      icon: 'bookOpen',
      badgeClass: 'bg-success-light text-success',
    },
    {
      difficulty: 'intermediate',
      title: 'Intermediate Projects',
      description:
        'Build shells, terminal editors, async TCP services with Tokio, and zero-copy pipelines.',
      icon: 'folder',
      badgeClass: 'bg-warning-light text-warning',
    },
    {
      difficulty: 'advanced',
      title: 'Advanced Projects',
      description:
        'LSM-tree storage engines, vector databases, bare-metal RISC-V OS kernels, and Substrate blockchains.',
      icon: 'rocket',
      badgeClass: 'bg-accent-light text-accent-dark',
    },
  ];

function ProjectCard({
  project,
  badgeClass,
}: {
  project: ProjectItem;
  badgeClass: string;
}) {
  return (
    <article className="flex flex-col p-5 bg-bg-secondary border border-border-primary rounded-2xl hover:border-accent/50 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-semibold text-text-primary leading-snug">{project.title}</h3>
        <span className={`shrink-0 text-[11px] px-2.5 py-0.5 rounded-full font-medium capitalize ${badgeClass}`}>
          {project.difficulty}
        </span>
      </div>

      <p className="text-sm text-text-secondary mb-4 leading-relaxed">{project.summary}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {project.topics.map((topic) => (
          <span
            key={topic}
            className="text-[11px] px-2 py-0.5 bg-bg-tertiary border border-border-primary text-text-secondary rounded font-mono"
          >
            {topic}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-3 border-t border-border-primary space-y-3">
        <div className="flex items-center justify-between text-xs text-text-tertiary">
          <span className="inline-flex items-center gap-1 font-mono">
            <Icon name="clock" size={13} />
            {project.estimatedTime}
          </span>
          <a
            href={project.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-text-secondary hover:text-accent no-underline"
          >
            <span>Source: {project.sourceAuthor}</span>
            <Icon name="arrow-up-right" size={12} />
          </a>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Link href={`/projects/${project.id}`} className="flex-1">
            <Button size="sm" className="w-full justify-between">
              <span>Open Guide &amp; Starter Code</span>
              <Icon name="arrow-right" size={14} />
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <TopNav />

      <main className="max-w-[1120px] mx-auto px-4 py-8 lg:py-12">
        <header className="mb-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-border-primary pb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-2">
              Project-Based Learning
            </p>
            <h1
              className="text-4xl font-normal text-text-primary tracking-tight mb-3"
              style={{ fontFamily: 'var(--font-display-stack)' }}
            >
              Rust Projects
            </h1>
            <p className="text-base sm:text-lg text-text-secondary max-w-2xl">
              12 hands-on Rust builds segregated from beginner CLI tools to advanced storage
              engines, kernels, and blockchains—each with starter code, milestones, and source
              acknowledgement.
            </p>
          </div>
          <Ferris pose="gesture" size={92} className="shrink-0" />
        </header>

        {groups.map((group) => {
          const items = projectsData.filter((p) => p.difficulty === group.difficulty);
          return (
            <section key={group.difficulty} className="mb-14">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-accent-light rounded-xl flex items-center justify-center shrink-0">
                  <Icon name={group.icon} size={20} className="text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-text-primary">{group.title}</h2>
                  <p className="text-sm text-text-secondary">{group.description}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {items.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    badgeClass={group.badgeClass}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {/* Dedicated Resource Acknowledgements */}
        <section
          aria-labelledby="acknowledgements-title"
          className="mt-12 rounded-2xl border border-border-primary bg-bg-secondary p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Ferris pose="happy" size={36} />
            <div>
              <h2 id="acknowledgements-title" className="text-lg font-semibold text-text-primary">
                Resource Acknowledgements
              </h2>
              <p className="text-xs text-text-secondary">
                All project paths below credit their original authors and open tutorials.
              </p>
            </div>
          </div>

          <ul className="grid sm:grid-cols-2 gap-2.5 text-xs">
            {projectsData.map((project) => (
              <li
                key={project.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-primary bg-bg-primary px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="font-medium text-text-primary truncate">{project.sourceName}</div>
                  <div className="text-text-tertiary truncate">
                    {project.sourceAuthor} · <span className="capitalize">{project.difficulty}</span>
                  </div>
                </div>
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 font-medium text-accent no-underline hover:underline"
                >
                  Visit
                  <Icon name="arrow-up-right" size={12} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
