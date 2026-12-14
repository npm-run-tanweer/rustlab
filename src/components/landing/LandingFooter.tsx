'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PixelCrabWalking } from '@/components/ui/PixelCrabWalking';
import { Icon, MorphingIcon } from '@/components/ui/Icon';

export function LandingFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);
  const travelTimeRef = useRef(0);

  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  const running = visible && !paused && !reduced;
  const runningRef = useRef(running);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (footerRef.current) observer.observe(footerRef.current);

    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const mascot = mascotRef.current;
    if (!track || !mascot) return;

    const DURATION = 14500;
    const HALF_W = 29; // half of 58px mascot width
    let disposed = false;

    const buildAnimation = () => {
      if (disposed) return;
      if (animRef.current) {
        travelTimeRef.current = Number(animRef.current.currentTime ?? 0);
        animRef.current.cancel();
      }

      const span = Math.max(track.clientWidth, 240);
      const pose = (
        ratio: number,
        y: number,
        deg: number,
        scale: number,
        opacity: number,
        offset: number,
        easing?: string,
      ): Keyframe => ({
        transform: `translate3d(${(span * ratio - HALF_W).toFixed(2)}px, ${y}px, 0) rotate(${deg}deg) scale(${scale})`,
        opacity,
        offset,
        ...(easing ? { easing } : {}),
      });

      const keyframes: Keyframe[] = [
        // Emerge sideways from left burrow hole
        pose(0.02, 26, -28, 0.78, 0, 0, 'ease-out'),
        pose(0.04, 10, -18, 0.9, 1, 0.045, 'ease-out'),
        pose(0.08, 0, 0, 1, 1, 0.1, 'linear'),
        // Silky GPU-composited sideways glide left -> right
        pose(0.92, 0, 0, 1, 1, 0.4, 'ease-in'),
        // Tilt right-side down and slip sideways into right hole
        pose(0.96, 10, 18, 0.9, 1, 0.455, 'ease-in'),
        pose(0.98, 26, 28, 0.78, 0, 0.5, 'linear'),
        // Brief pause hidden inside right hole
        pose(0.98, 26, 28, 0.78, 0, 0.54, 'ease-out'),
        // Emerge sideways back out of right hole
        pose(0.96, 10, 18, 0.9, 1, 0.585, 'ease-out'),
        pose(0.92, 0, 0, 1, 1, 0.64, 'linear'),
        // Silky GPU-composited sideways glide right -> left
        pose(0.08, 0, 0, 1, 1, 0.9, 'ease-in'),
        // Tilt left-side down and slip sideways back into left hole
        pose(0.04, 10, -18, 0.9, 1, 0.955, 'ease-in'),
        pose(0.02, 26, -28, 0.78, 0, 1),
      ];

      const anim = mascot.animate(keyframes, {
        duration: DURATION,
        iterations: Infinity,
      });

      animRef.current = anim;
      if (reduced) {
        anim.currentTime = DURATION * 0.25;
        anim.pause();
      } else {
        anim.currentTime = travelTimeRef.current;
        if (!runningRef.current) anim.pause();
      }
    };

    buildAnimation();
    const ro = new ResizeObserver(buildAnimation);
    ro.observe(track);

    return () => {
      disposed = true;
      ro.disconnect();
      if (animRef.current) {
        travelTimeRef.current = Number(animRef.current.currentTime ?? 0);
        animRef.current.cancel();
        animRef.current = null;
      }
    };
  }, [reduced]);

  useEffect(() => {
    const anim = animRef.current;
    if (!anim) return;
    if (running) anim.play();
    else anim.pause();
  }, [running]);

  return (
    <footer
      id="footer"
      ref={footerRef}
      className="border-t border-border-primary bg-bg-primary px-5 pt-10 pb-6 sm:px-11 sm:pt-12 sm:pb-7"
    >
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
        <div>
          <p className="m-0 mb-3 text-2xl font-medium leading-[1.3] tracking-[-0.025em] text-text-primary">
            Stay curious.
            <br />
            Build fearless systems.
          </p>
          <p className="m-0 text-sm leading-relaxed text-text-secondary">
            An interactive Rust documentation and ownership laboratory.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-10 gap-y-6">
          <div className="flex flex-col items-start">
            <span className="mb-2 text-xs text-text-tertiary">Explore</span>
            <Link href="/learn" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Learning Roadmap
            </Link>
            <Link href="/lab" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Rust Lab
            </Link>
            <Link href="/projects" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Projects
            </Link>
            <Link href="/playground" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Playground
            </Link>
          </div>
          <div className="flex flex-col items-start">
            <span className="mb-2 text-xs text-text-tertiary">Documentation</span>
            <Link href="/docs/getting-started/introduction" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Introduction
            </Link>
            <Link href="/docs/getting-started/installation" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Installation
            </Link>
            <Link href="/docs/getting-started/cargo" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Cargo Guide
            </Link>
            <Link href="/docs/ownership/what-is-ownership" className="py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4">
              Ownership
            </Link>
          </div>
          <div className="flex flex-col items-start">
            <span className="mb-2 text-xs text-text-tertiary">Resources</span>
            <a
              href="https://doc.rust-lang.org/book/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              The Rust Book <Icon name="arrow-up-right" size={13} />
            </a>
            <a
              href="https://rust-lang.org/tools/install/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              Install Rust <Icon name="arrow-up-right" size={13} />
            </a>
            <a
              href="https://rustacean.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              Ferris the Crab <Icon name="arrow-up-right" size={13} />
            </a>
          </div>
          <div className="flex flex-col items-start">
            <span className="mb-2 text-xs text-text-tertiary">Support</span>
            <a
              href="https://buymeacoffee.com/tanweerjamal"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              Buy me a coffee <Icon name="arrow-up-right" size={13} />
            </a>
            <a
              href="https://github.com/npm-run-tanweer/rustlab"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1 text-[13px] text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              GitHub <Icon name="arrow-up-right" size={13} />
            </a>
          </div>
        </nav>
      </div>

      {/* Giant pixel wordmark with left & right crab burrow holes */}
      <div className="relative mt-10 mb-6 select-none">
        {/* Wordmark */}
        <div
          role="img"
          aria-label="rustlab.rs"
          className="text-center font-normal leading-[1.1] tracking-[-0.055em] whitespace-nowrap pt-4 pb-10 text-[clamp(44px,13.5vw,132px)]"
          style={{ fontFamily: 'var(--font-display-stack)' }}
        >
          <span>rustlab</span>
          <span className="text-accent">.rs</span>
        </div>

        {/* Burrow track at wordmark baseline */}
        <div ref={trackRef} className="relative h-10 overflow-hidden" aria-hidden="true">
          {/* Left burrow hole */}
          <div className="absolute bottom-0 left-0 z-10 h-4 w-12 rounded-full bg-neutral-900 dark:bg-neutral-950 ring-2 ring-border-secondary shadow-inner" />
          {/* Right burrow hole */}
          <div className="absolute bottom-0 right-0 z-10 h-4 w-12 rounded-full bg-neutral-900 dark:bg-neutral-950 ring-2 ring-border-secondary shadow-inner" />
          {/* Ground line */}
          <div className="absolute inset-x-4 bottom-2 h-px bg-border-primary" />

          {/* Pixelated walking Ferris */}
          <div
            ref={mascotRef}
            className="absolute bottom-2 left-0 z-20 w-[58px] h-[39px] pointer-events-none will-change-transform"
          >
            <PixelCrabWalking size={58} walking={running} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-primary pt-5 text-xs text-text-tertiary">
        <div className="flex flex-col gap-0.5">
          <span className="text-text-secondary">
            Developed by{' '}
            <a
              href="https://github.com/npm-run-tanweer"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              Tanweer Jamal
            </a>
          </span>
          <span>© {new Date().getFullYear()} All Rights Reserved · MIT Licensed</span>
          <span className="text-text-secondary">
            Design by{' '}
            <a
              href="https://x.com/AtharvaXDevs"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-text-primary no-underline hover:text-accent hover:underline underline-offset-4"
            >
              Atharva Mhaske
            </a>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://buymeacoffee.com/tanweerjamal"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-[9px] border border-border-primary bg-bg-primary px-3.5 text-[13px] font-medium text-text-primary no-underline shadow-xs transition-colors hover:bg-bg-hover"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-accent shrink-0"
            >
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" x2="6" y1="2" y2="4" />
              <line x1="10" x2="10" y1="2" y2="4" />
              <line x1="14" x2="14" y1="2" y2="4" />
            </svg>
            <span>Buy me a coffee</span>
          </a>

          <button
            type="button"
            disabled={reduced}
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume Ferris burrow animation' : 'Pause Ferris burrow animation'}
            title={paused ? 'Play Ferris animation' : 'Pause Ferris animation'}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-[9px] border border-border-primary bg-bg-primary text-text-secondary cursor-pointer shadow-xs transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-50"
          >
            <MorphingIcon active={paused || reduced} from="pause" to="play" size={15} spring="snappy" />
          </button>
        </div>
      </div>
    </footer>
  );
}
