'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Ferris } from '@/components/ui/Ferris';
import { Icon, MorphingIcon } from '@/components/ui/Icon';
import { ThemeToggleButton } from '@/components/landing/ThemeToggleButton';
import { getSidebarData } from '@/lib/content/sidebar';

const navItems = [
  { href: '/learn', label: 'Learn' },
  { href: '/docs/getting-started/introduction', match: '/docs', label: 'Documentation' },
  { href: '/lab', label: 'Rust Lab' },
  { href: '/projects', label: 'Projects' },
  { href: '/playground', label: 'Playground' },
];

interface TopNavProps {
  onMenuToggle?: () => void;
  sidebarOpen?: boolean;
}

export function TopNav({ onMenuToggle, sidebarOpen }: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const allChapters = useMemo(() => {
    return getSidebarData().flatMap((cat) =>
      cat.items
        .filter((item) => Boolean(item.slug))
        .map((item) => ({
          title: item.title,
          slug: item.slug!,
          category: cat.title,
        })),
    );
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allChapters.slice(0, 8);
    return allChapters
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q),
      )
      .slice(0, 10);
  }, [allChapters, query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border-primary bg-bg-primary/95 backdrop-blur supports-[backdrop-filter]:bg-bg-primary/85">
        <nav
          className="mx-auto flex h-14 max-w-[936px] items-center justify-between gap-4 px-4"
          aria-label="Main navigation"
        >
          <div className="flex items-center gap-3 md:gap-7">
            {onMenuToggle && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onMenuToggle}
                aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                aria-expanded={sidebarOpen}
                className="lg:hidden h-9 w-9 p-0"
              >
                <MorphingIcon active={sidebarOpen} from="menu" to="x" size={18} />
              </Button>
            )}

            <Link href="/" className="flex items-center gap-2 no-underline" aria-label="RustLab Home">
              <Ferris pose="cuddly" size={28} />
              <span
                className="text-lg font-normal tracking-tight text-text-primary"
                style={{ fontFamily: 'var(--font-display-stack)' }}
              >
                rustlab<span className="text-accent">.rs</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1" role="navigation" aria-label="Primary">
              {navItems.map((item) => {
                const prefix = item.match ?? item.href;
                const active = pathname.startsWith(prefix);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg no-underline transition-colors ${
                      active
                        ? 'bg-accent-light text-accent-dark'
                        : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search documentation"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-primary bg-bg-secondary px-2.5 text-xs text-text-secondary cursor-pointer transition-colors hover:bg-bg-hover hover:text-text-primary"
            >
              <Icon name="search" size={15} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline rounded bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] border border-border-primary">
                ⌘K
              </kbd>
            </button>

            <ThemeToggleButton className="size-9 rounded-lg" />

            <a
              href="https://github.com/rust-lang/rust"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Rust GitHub Repository"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border-primary bg-bg-primary text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors"
            >
              <Icon name="github" size={18} />
            </a>
          </div>
        </nav>
      </header>

      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Search chapters"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border-primary bg-bg-primary shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-border-primary px-4 py-3">
              <Icon name="search" size={16} className="text-text-tertiary" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Rust chapters (e.g. Ownership, Cargo, Lifetimes)..."
                className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-md p-1 text-text-tertiary hover:bg-bg-hover hover:text-text-primary cursor-pointer"
              >
                <Icon name="x" size={16} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-text-secondary">
                  <Ferris pose="gesture" size={38} />
                  <span>No chapters match &quot;{query}&quot;</span>
                </div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      router.push(`/docs/${item.slug}`);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm cursor-pointer transition-colors hover:bg-bg-hover"
                  >
                    <div>
                      <div className="font-medium text-text-primary">{item.title}</div>
                      <div className="text-xs text-text-tertiary">{item.category}</div>
                    </div>
                    <Icon name="chevron-right" size={14} className="text-text-tertiary" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
