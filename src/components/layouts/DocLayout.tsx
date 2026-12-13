'use client';

import { useState, type ReactNode } from 'react';
import { TopNav } from '@/components/navigation/TopNav';
import { DocSidebar } from '@/components/navigation/DocSidebar';
import { Breadcrumbs } from '@/components/documentation/Breadcrumbs';
import { TableOfContents } from '@/components/documentation/TableOfContents';
import { ChapterNavigation } from '@/components/documentation/ChapterNavigation';
import type { TocItem } from '@/types/documentation';

interface DocLayoutProps {
  children: ReactNode;
  currentSlug?: string;
  tocItems?: TocItem[];
  title?: string;
  description?: string;
  learningObjectives?: string[];
}

export function DocLayout({
  children,
  currentSlug,
  tocItems = [],
  title,
  description,
  learningObjectives,
}: DocLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-primary">
      <TopNav
        sidebarOpen={sidebarOpen}
        onMenuToggle={() => setSidebarOpen((v) => !v)}
      />

      <div className="mx-auto flex max-w-[1120px]">
        <DocSidebar
          currentSlug={currentSlug}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0">
          <div className="px-4 py-8 lg:px-8 lg:py-10">
            <Breadcrumbs currentSlug={currentSlug} />

            {title && (
              <header className="mt-6 mb-8">
                <h1 className="text-3xl sm:text-4xl font-semibold text-text-primary tracking-tight">
                  {title}
                </h1>
                {description && (
                  <p className="mt-3 text-lg text-text-secondary">{description}</p>
                )}
              </header>
            )}

            {learningObjectives && learningObjectives.length > 0 && (
              <div className="mb-8 rounded-xl border border-accent/25 bg-accent-light/60 p-4">
                <h2 className="text-sm font-semibold text-accent-dark mb-2">
                  Learning Objectives
                </h2>
                <ul className="space-y-1.5 text-sm text-text-secondary">
                  {learningObjectives.map((objective, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <article className="prose max-w-none">{children}</article>

            <div className="mt-12">
              <ChapterNavigation currentSlug={currentSlug || ''} />
            </div>
          </div>
        </main>

        {tocItems.length > 0 && <TableOfContents items={tocItems} />}
      </div>
    </div>
  );
}
