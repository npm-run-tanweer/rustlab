'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const REPOSITORY_URL = 'https://github.com/npm-run-tanweer/rustlab';
const REPOSITORY_API = 'https://api.github.com/repos/npm-run-tanweer/rustlab';
const STARS_CACHE_KEY = 'rustlab-stars';
const STARS_MAX_AGE = 60 * 60 * 1000;

function readCachedStars(): { count: number; at: number } | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = JSON.parse(localStorage.getItem(STARS_CACHE_KEY) ?? 'null');
    return Number.isSafeInteger(raw?.count) ? raw : undefined;
  } catch {
    return undefined;
  }
}

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.04 11.04 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 800" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M305.105 180.279C347.327 104.538 368.437 66.6667 400 66.6667C431.563 66.6667 452.673 104.537 494.893 180.279L505.817 199.874C517.817 221.398 523.813 232.16 533.17 239.26C542.523 246.361 554.17 248.997 577.47 254.268L598.683 259.068C680.67 277.619 721.667 286.894 731.42 318.258C741.173 349.62 713.227 382.303 657.33 447.663L642.87 464.573C626.987 483.147 619.043 492.433 615.47 503.923C611.9 515.413 613.1 527.803 615.5 552.587L617.687 575.147C626.137 662.353 630.363 705.957 604.83 725.34C579.293 744.723 540.91 727.05 464.143 691.707L444.283 682.56C422.47 672.517 411.563 667.493 400 667.493C388.437 667.493 377.53 672.517 355.717 682.56L335.857 691.707C259.089 727.05 220.706 744.723 195.172 725.34C169.637 705.957 173.863 662.353 182.313 575.147L184.499 552.587C186.901 527.803 188.102 515.413 184.529 503.923C180.956 492.433 173.014 483.147 157.131 464.573L142.67 447.663C86.7749 382.303 58.8272 349.62 68.5806 318.258C78.3339 286.894 119.329 277.619 201.318 259.068L222.53 254.268C245.828 248.997 257.478 246.361 266.831 239.26C276.185 232.16 282.184 221.398 294.182 199.874L305.105 180.279Z" />
    </svg>
  );
}

function SparkleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5L12 0z" />
    </svg>
  );
}

const morphSpring = { type: 'spring', stiffness: 250, damping: 24 } as const;
const popSpring = { type: 'spring', stiffness: 320, damping: 15 } as const;
const fade = { duration: 0.3, ease: 'easeOut' } as const;
const morphTransition = { scale: morphSpring, rotate: morphSpring, opacity: fade, filter: fade };
const popTransition = { scale: popSpring, rotate: popSpring, opacity: fade, filter: fade };
const sparkleIn = (delay: number) => ({
  scale: { ...popSpring, delay },
  rotate: { ...popSpring, delay },
  opacity: { ...fade, delay },
});

interface GitHubStarLinkProps {
  compact?: boolean;
}

/**
 * GitHub repository button modeled after gofunc/web:
 * - Below 100 stars: shows the Star icon + "Star"
 * - Above 100 stars: shows the count + GitHub mark that morphs to a golden Star with sparkles on hover
 */
export function GitHubStarLink({ compact = false }: GitHubStarLinkProps) {
  const [stars, setStars] = useState<number | undefined>(undefined);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const cached = readCachedStars();
    if (cached) {
      queueMicrotask(() => setStars(cached.count));
      if (Date.now() - cached.at < STARS_MAX_AGE) return;
    }

    const controller = new AbortController();
    async function loadStars() {
      const response = await fetch(REPOSITORY_API, { signal: controller.signal });
      if (!response.ok) return;
      const { stargazers_count: count } = (await response.json()) as { stargazers_count?: number };
      if (!Number.isSafeInteger(count) || (count as number) < 0) return;
      setStars(count);
      try {
        localStorage.setItem(STARS_CACHE_KEY, JSON.stringify({ count, at: Date.now() }));
      } catch {
        // Ignore restricted storage
      }
    }

    void loadStars().catch(() => {});
    return () => controller.abort();
  }, []);

  const hasMilestone = stars !== undefined && stars >= 100;
  const instant = { duration: 0 };

  return (
    <a
      href={REPOSITORY_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        hasMilestone ? `Star RustLab on GitHub (${stars} stars)` : 'Star RustLab on GitHub'
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={`inline-flex shrink-0 items-center justify-center rounded-[10px] border border-border-primary bg-bg-primary text-[13px] font-medium text-text-primary no-underline shadow-[0_1px_2px_#0000000d] transition-colors hover:bg-bg-hover active:scale-[0.97] ${
        compact ? 'h-9 px-0' : 'h-[40px] px-0'
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative grid shrink-0 place-items-center ${compact ? 'size-9' : 'size-[38px]'}`}
      >
        {hasMilestone ? (
          <>
            <motion.span
              initial={false}
              animate={{
                scale: hovered ? 0.25 : 1,
                opacity: hovered ? 0 : 1,
                rotate: reduceMotion ? 0 : hovered ? -60 : 0,
                filter: hovered ? 'blur(4px)' : 'blur(0px)',
              }}
              transition={reduceMotion ? instant : morphTransition}
              className="grid place-items-center"
            >
              <GitHubMark className="size-5 text-text-primary" />
            </motion.span>
            <motion.span
              initial={false}
              animate={{
                scale: hovered ? 1 : 0.25,
                opacity: hovered ? 1 : 0,
                rotate: reduceMotion ? 0 : hovered ? 0 : -150,
                filter: hovered ? 'blur(0px)' : 'blur(4px)',
              }}
              transition={reduceMotion ? instant : hovered ? popTransition : morphTransition}
              className="absolute inset-0 grid place-items-center text-[#ffc83d]"
            >
              <StarMark className="size-5" />
            </motion.span>
          </>
        ) : (
          <motion.span
            initial={false}
            animate={{
              scale: hovered && !reduceMotion ? 1.15 : 1,
              rotate: reduceMotion ? 0 : hovered ? -12 : 0,
            }}
            transition={reduceMotion ? instant : popSpring}
            className={`grid place-items-center transition-colors ${
              hovered ? 'text-[#ffc83d]' : 'text-amber-500 dark:text-[#ffc83d]'
            }`}
          >
            <StarMark className="size-4.5" />
          </motion.span>
        )}

        <motion.span
          initial={false}
          animate={{
            scale: hovered && !reduceMotion ? 1 : 0,
            opacity: hovered ? 1 : 0,
            rotate: reduceMotion ? 0 : hovered ? 0 : -90,
          }}
          transition={reduceMotion ? instant : hovered ? sparkleIn(0.1) : { duration: 0.15 }}
          className="absolute top-1.5 right-1.5 text-[#ffe9a8]"
        >
          <SparkleMark className="size-2" />
        </motion.span>
        <motion.span
          initial={false}
          animate={{
            scale: hovered && !reduceMotion ? 1 : 0,
            opacity: hovered ? 1 : 0,
            rotate: reduceMotion ? 0 : hovered ? 0 : 90,
          }}
          transition={reduceMotion ? instant : hovered ? sparkleIn(0.18) : { duration: 0.15 }}
          className="absolute bottom-2 left-1.5 text-[#ffe9a8]"
        >
          <SparkleMark className="size-1.5" />
        </motion.span>
      </span>

      <span className="pr-3 tabular-nums max-[420px]:hidden">
        {hasMilestone ? (stars as number).toLocaleString() : 'Star'}
      </span>
    </a>
  );
}
