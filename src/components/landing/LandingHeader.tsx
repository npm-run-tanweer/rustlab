'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Ferris } from '@/components/ui/Ferris';
import { Icon, MorphingIcon } from '@/components/ui/Icon';
import { GitHubStarLink } from '@/components/navigation/GitHubStarLink';
import { ThemeToggleButton } from './ThemeToggleButton';

const navLinks = [
  { href: '/learn', label: 'Learn' },
  { href: '/docs/getting-started/introduction', label: 'Docs' },
  { href: '/lab', label: 'Rust Lab' },
  { href: '/projects', label: 'Projects' },
  { href: '/playground', label: 'Playground' },
];

export function LandingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border-primary bg-bg-primary/95 backdrop-blur supports-[backdrop-filter]:bg-bg-primary/85">
      <div className="mx-auto flex h-[70px] max-w-[1120px] items-center justify-between gap-4 px-5 sm:px-11">
        <Link
          className="flex items-center gap-2 whitespace-nowrap text-text-primary no-underline"
          href="/"
          aria-label="rustlab.rs home"
        >
          <Ferris pose="cuddly" size={32} />
          <span
            className="text-[22px] font-normal tracking-[-0.8px] leading-none"
            style={{ fontFamily: 'var(--font-display-stack)' }}
          >
            rustlab<span className="text-accent max-[380px]:hidden">.rs</span>
          </span>
        </Link>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-text-secondary no-underline transition-colors hover:bg-bg-hover hover:text-text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton className="hidden md:inline-flex" />
          <GitHubStarLink />
          <Link
            href="/lab"
            className="hidden md:inline-flex h-[40px] items-center gap-1.5 rounded-[10px] border border-[#b93810] bg-accent px-3.5 text-[13px] font-medium text-white no-underline shadow-[inset_0_1px_0_#ffffff33,0_1px_2px_#43140730] transition-transform duration-150 hover:bg-accent-hover active:scale-[0.97]"
          >
            <span>Open lab</span>
            <Icon name="arrow-up-right" size={14} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex size-[40px] items-center justify-center rounded-[10px] border border-border-primary bg-bg-primary text-text-primary cursor-pointer hover:bg-bg-hover"
          >
            <MorphingIcon active={mobileOpen} from="menu" to="x" size={18} spring="snappy" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-border-primary bg-bg-primary px-5 py-3 flex flex-col gap-1"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary no-underline hover:bg-bg-hover hover:text-text-primary"
            >
              {item.label}
            </Link>
          ))}

          <div className="mt-2 pt-3 border-t border-border-primary flex items-center gap-2.5">
            <ThemeToggleButton />
            <Link
              href="/lab"
              onClick={() => setMobileOpen(false)}
              className="flex-1 inline-flex h-[40px] items-center justify-center gap-1.5 rounded-[10px] border border-[#b93810] bg-accent px-3.5 text-[13px] font-medium text-white no-underline shadow-[inset_0_1px_0_#ffffff33,0_1px_2px_#43140730] transition-transform duration-150 hover:bg-accent-hover active:scale-[0.97]"
            >
              <span>Open lab</span>
              <Icon name="arrow-up-right" size={14} />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
