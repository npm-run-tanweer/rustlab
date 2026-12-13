'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { getChapterMetadata, getSidebarData } from '@/lib/content/sidebar';

interface BreadcrumbsProps {
  currentSlug?: string;
  customItems?: { label: string; href?: string }[];
}

export function Breadcrumbs({ currentSlug, customItems }: BreadcrumbsProps) {
  const pathname = usePathname();
  const sidebarData = getSidebarData();

  const buildBreadcrumbs = () => {
    if (customItems && customItems.length > 0) {
      return customItems;
    }

    if (!currentSlug) {
      const pathParts = pathname.split('/').filter(Boolean);
      return pathParts.map((part, index) => {
        const href = '/' + pathParts.slice(0, index + 1).join('/');
        return {
          label: part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' '),
          href: index === pathParts.length - 1 ? undefined : href,
        };
      });
    }

    const chapterMeta = getChapterMetadata(currentSlug);
    if (!chapterMeta) return [];

    const category = sidebarData.find((c) => c.title === chapterMeta.category);
    if (!category) return [];

    return [
      { label: 'Learn', href: '/learn' },
      { label: chapterMeta.category, href: '/learn' },
      { label: chapterMeta.title, href: undefined },
    ];
  };

  const breadcrumbs = buildBreadcrumbs();

  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm text-text-secondary" aria-label="Breadcrumb">
      {breadcrumbs.map((item, index) => (
        <span key={index} className="inline-flex items-center gap-2">
          {index > 0 && <Icon name="chevron-right" size={14} className="text-text-tertiary" />}
          {item.href ? (
            <Link
              href={item.href}
              className="no-underline hover:text-text-primary transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-text-primary font-medium" aria-current="page">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
