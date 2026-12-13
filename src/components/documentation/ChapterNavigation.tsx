'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { getPreviousNextSlugs, getSidebarData } from '@/lib/content/sidebar';

interface ChapterNavigationProps {
  currentSlug: string;
}

export function ChapterNavigation({ currentSlug }: ChapterNavigationProps) {
  const { previous, next } = getPreviousNextSlugs(currentSlug);
  const sidebarData = getSidebarData();

  const getChapterTitle = (slug: string) => {
    for (const category of sidebarData) {
      const item = category.items.find((i) => i.slug === slug);
      if (item) return item.title;
    }
    return slug;
  };

  if (!previous && !next) return null;

  return (
    <nav className="flex items-center justify-between gap-4 py-6 border-t border-border-primary" aria-label="Chapter navigation">
      {previous ? (
        <Link
          href={`/docs/${previous}`}
          className="flex items-center gap-2 text-sm text-text-secondary no-underline hover:text-text-primary transition-colors group max-w-[240px]"
        >
          <Icon name="chevron-left" size={16} className="group-hover:-translate-x-1 transition-transform" />
          <div className="min-w-0 text-left">
            <span className="block text-xs text-text-tertiary">Previous</span>
            <span className="block truncate font-medium">{getChapterTitle(previous)}</span>
          </div>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          href={`/docs/${next}`}
          className="flex items-center gap-2 text-sm text-text-secondary no-underline hover:text-text-primary transition-colors group max-w-[240px] ml-auto"
        >
          <div className="min-w-0 text-right">
            <span className="block text-xs text-text-tertiary">Next</span>
            <span className="block truncate font-medium">{getChapterTitle(next)}</span>
          </div>
          <Icon name="chevron-right" size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}
