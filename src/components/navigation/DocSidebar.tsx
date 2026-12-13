'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Ferris } from '@/components/ui/Ferris';
import { Icon, MorphingIcon } from '@/components/ui/Icon';
import { getSidebarData } from '@/lib/content/sidebar';

interface DocSidebarProps {
  currentSlug?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function DocSidebar({ currentSlug, isOpen = false, onClose }: DocSidebarProps) {
  const sidebarData = getSidebarData();

  const activeCategoryTitle =
    sidebarData.find((cat) => cat.items.some((item) => item.slug === currentSlug))?.title ??
    sidebarData[0]?.title;

  const [rootExpanded, setRootExpanded] = useState(true);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() =>
    activeCategoryTitle ? { [activeCategoryTitle]: true } : {},
  );

  const isCategoryExpanded = (title: string) =>
    title in expandedMap ? expandedMap[title] : title === activeCategoryTitle;

  const toggleCategory = (title: string) => {
    setExpandedMap((prev) => {
      const current = title in prev ? prev[title] : title === activeCategoryTitle;
      return { ...prev, [title]: !current };
    });
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-border-primary bg-bg-primary transition-transform duration-200 lg:sticky lg:top-14 lg:z-10 lg:h-[calc(100dvh-3.5rem)] lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Documentation sidebar"
      >
        <div className="flex h-full flex-col overflow-y-auto scrollbar-thin p-3.5 lg:p-4">
          <nav className="flex-1 select-none" aria-label="Documentation tree">
            {/* Root folder */}
            <button
              type="button"
              onClick={() => setRootExpanded((v) => !v)}
              aria-expanded={rootExpanded}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13.5px] font-medium transition-colors cursor-pointer ${
                rootExpanded
                  ? 'bg-bg-hover/80 text-text-primary'
                  : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
            >
              <MorphingIcon
                active={rootExpanded}
                from="chevronRight"
                to="chevronDown"
                size={13}
                className="text-text-tertiary"
              />
              <Icon
                name={rootExpanded ? 'folder-open' : 'folder'}
                size={15}
                className="text-text-tertiary"
              />
              <span className="truncate">RustLab Docs</span>
            </button>

            {rootExpanded && (
              <ul className="relative ml-3.5 pl-4 mt-0.5 space-y-0.5" role="tree">
                {sidebarData.map((category, catIdx) => {
                  const isLastCategory = catIdx === sidebarData.length - 1;
                  const expanded = isCategoryExpanded(category.title);
                  const containsActive = category.items.some((item) => item.slug === currentSlug);

                  return (
                    <li
                      key={category.title}
                      className="relative"
                      role="treeitem"
                      aria-expanded={expanded}
                      aria-selected={containsActive}
                    >
                      {/* Continuation vertical trunk for non-last categories */}
                      {!isLastCategory && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-3.5 top-3 bottom-0 w-px bg-border-primary"
                        />
                      )}
                      {/* Curved branch elbow to this folder row */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-3.5 top-0 h-[17px] w-3 rounded-bl-[6px] border-l border-b border-border-primary"
                      />

                      <button
                        type="button"
                        onClick={() => toggleCategory(category.title)}
                        className={`flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                          containsActive
                            ? 'bg-bg-hover/90 font-medium text-text-primary'
                            : 'font-medium text-text-secondary hover:bg-bg-hover/70 hover:text-text-primary'
                        }`}
                      >
                        <MorphingIcon
                          active={expanded}
                          from="chevronRight"
                          to="chevronDown"
                          size={12}
                          className="text-text-tertiary"
                        />
                        <Icon
                          name={expanded ? 'folder-open' : 'folder'}
                          size={14}
                          className={containsActive ? 'text-accent' : 'text-text-tertiary'}
                        />
                        <span className="truncate">{category.title}</span>
                      </button>

                      {expanded && (
                        <ul className="relative ml-3 pl-4 mt-0.5 space-y-0.5" role="group">
                          {category.items.map((item, itemIdx) => {
                            if (!item.slug) return null;
                            const isLastItem = itemIdx === category.items.length - 1;
                            const isActive = item.slug === currentSlug;

                            return (
                              <li
                                key={item.slug}
                                className="relative"
                                role="treeitem"
                                aria-selected={isActive}
                              >
                                {!isLastItem && (
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -left-3.5 top-3 bottom-0 w-px bg-border-primary"
                                  />
                                )}
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -left-3.5 top-0 h-[16px] w-3 rounded-bl-[6px] border-l border-b border-border-primary"
                                />

                                <Link
                                  href={`/docs/${item.slug}`}
                                  onClick={onClose}
                                  aria-current={isActive ? 'page' : undefined}
                                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] no-underline transition-colors ${
                                    isActive
                                      ? 'bg-accent-light/70 text-accent-dark font-medium'
                                      : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                                  }`}
                                >
                                  <Icon
                                    name="file"
                                    size={14}
                                    className={isActive ? 'text-accent' : 'text-text-tertiary'}
                                  />
                                  <span className="truncate">{item.title}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>

          <div className="mt-6 flex items-center gap-2.5 border-t border-border-primary pt-4">
            <Ferris pose="happy" size={24} />
            <p className="text-xs text-text-tertiary">RustLab · Guided by Ferris</p>
          </div>
        </div>
      </aside>
    </>
  );
}
