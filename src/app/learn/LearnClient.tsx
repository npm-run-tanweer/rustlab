'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Ferris } from '@/components/ui/Ferris';
import { TopNav } from '@/components/navigation/TopNav';
import { DocSidebar } from '@/components/navigation/DocSidebar';
import type { SidebarCategory } from '@/types/documentation';

const levelDescriptions: Record<string, string> = {
  'Getting Started': 'Install Rust, set up your environment, and write your first program.',
  Fundamentals: 'Variables, data types, functions, and control flow basics.',
  Ownership: "Rust's unique memory management: moves, borrows, and lifetimes.",
  'Data Structures': 'Structs, enums, pattern matching, and standard collections.',
  'Error Handling': 'Result, Option, the ? operator, and custom error types.',
  'Generics, Traits & Lifetimes': 'Polymorphism, trait bounds, and advanced lifetime relationships.',
  'Advanced Rust': 'Smart pointers, closures, iterators, macros, and unsafe Rust.',
  Concurrency: 'Threads, channels, async/await, and the Tokio runtime.',
  'Cargo & Ecosystem': 'Package management, testing, workspaces, and publishing.',
  'Systems Programming': 'Memory layout, FFI, profiling, embedded, and WebAssembly.',
  Projects: 'Guided real-world projects from CLI tools to HTTP servers.',
  Reference: 'Standard library, language reference, and compiler errors.',
};

export function LearnClient({ categories }: { categories: SidebarCategory[] }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-primary">
      <TopNav
        sidebarOpen={sidebarOpen}
        onMenuToggle={() => setSidebarOpen((v) => !v)}
      />

      <div className="mx-auto flex max-w-[1120px]">
        <DocSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 min-w-0">
          <div className="px-4 py-8 lg:px-8 lg:py-10">
            <header className="mb-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-border-primary pb-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-accent mb-2">
                  Curriculum
                </p>
                <h1
                  className="text-4xl font-normal text-text-primary tracking-tight mb-3"
                  style={{ fontFamily: 'var(--font-display-stack)' }}
                >
                  Learn Rust
                </h1>
                <p className="text-lg text-text-secondary max-w-2xl">
                  A structured path from your first{' '}
                  <code className="font-mono text-accent-dark bg-accent-light px-1.5 py-0.5 rounded">
                    fn main()
                  </code>{' '}
                  to production systems programming.
                </p>
              </div>
              <Ferris pose="happy" size={88} className="shrink-0" />
            </header>

            <div className="space-y-10">
              {categories.map((category, catIndex) => (
                <section key={category.title}>
                  <div className="flex items-baseline justify-between gap-4 mb-4">
                    <div>
                      <h2 className="text-xl font-semibold text-text-primary">
                        {category.title}
                      </h2>
                      <p className="text-sm text-text-secondary mt-0.5">
                        {levelDescriptions[category.title] || 'Explore this Rust module.'}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-text-tertiary">
                      {category.items.length} chapters
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {category.items.map((item, itemIndex) => (
                      <Link
                        key={item.slug || item.title}
                        href={item.slug ? `/docs/${item.slug}` : '#'}
                        className="group p-4 bg-bg-secondary border border-border-primary rounded-xl no-underline hover:border-accent/50 hover:bg-bg-primary transition-all duration-150"
                        aria-label={item.slug ? `Read ${item.title}` : undefined}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-accent-light flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                            <span className="text-xs font-mono text-accent-dark font-medium">
                              {catIndex + 1}.{itemIndex + 1}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-sm text-text-primary group-hover:text-accent transition-colors truncate">
                              {item.title}
                            </h3>
                            <p className="text-xs text-text-tertiary mt-0.5 truncate">
                              {category.title}
                            </p>
                          </div>
                          {item.slug && (
                            <Icon
                              name="chevronRight"
                              size={16}
                              className="text-text-tertiary group-hover:text-accent transition-transform group-hover:translate-x-0.5 flex-shrink-0"
                            />
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-14 pt-8 border-t border-border-primary flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Ferris pose="gesture" size={40} />
                <p className="text-sm text-text-secondary">
                  Ready to dive in? Start with Introduction or jump to any topic.
                </p>
              </div>
              <Link
                href="/docs/getting-started/introduction"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-white text-sm font-medium rounded-xl no-underline hover:bg-accent-hover transition-colors shrink-0"
              >
                <Icon name="bookOpen" size={16} />
                Start Learning
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
