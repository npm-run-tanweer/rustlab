'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { TocItem } from '@/types/documentation';
import { Icon } from '@/components/ui/Icon';

interface TableOfContentsProps {
  items: TocItem[];
}

export function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0.1 },
    );

    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
      item.children?.forEach((child) => {
        const childElement = document.getElementById(child.id);
        if (childElement) observer.observe(childElement);
      });
    });

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <aside
      className="hidden lg:block w-48 shrink-0 sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto p-4 border-l border-border-primary/60"
      aria-label="Table of contents"
    >
      <div>
        <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">
          On this page
        </h3>
        <nav className="space-y-1" aria-label="Page sections">
          {items.map((item) => (
            <TocItemComponent key={item.id} item={item} activeId={activeId} level={0} />
          ))}
        </nav>

        <div className="mt-6 pt-4 border-t border-border-primary">
          <Link
            href="/playground"
            className="text-xs font-medium text-text-secondary hover:text-accent no-underline transition-colors flex items-center gap-2"
          >
            <Icon name="terminal" size={14} />
            Open in Playground
          </Link>
        </div>
      </div>
    </aside>
  );
}

const indentClasses = ['', 'pl-3', 'pl-6'];

function TocItemComponent({
  item,
  activeId,
  level,
}: {
  item: TocItem;
  activeId: string;
  level: number;
}) {
  const isActive = item.id === activeId;
  const indent = indentClasses[Math.min(level, indentClasses.length - 1)];

  return (
    <div className={indent}>
      <a
        href={`#${item.id}`}
        className={`block px-2 py-1 text-sm rounded no-underline transition-colors ${
          isActive
            ? 'text-accent font-medium bg-accent-light/50'
            : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
        }`}
        aria-current={isActive ? 'location' : undefined}
      >
        {item.title}
      </a>
      {item.children && item.children.length > 0 && (
        <div className="mt-1 space-y-0.5">
          {item.children.map((child) => (
            <TocItemComponent key={child.id} item={child} activeId={activeId} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
