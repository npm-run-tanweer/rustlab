'use client';

import type { CSSProperties } from 'react';

export type FerrisPose = 'cuddly' | 'happy' | 'gesture';

const poseSources: Record<FerrisPose, string> = {
  cuddly: '/mascot/cuddlyferris.svg',
  happy: '/mascot/rustacean-flat-happy.svg',
  gesture: '/mascot/rustacean-flat-gesture.svg',
};

const poseAlt: Record<FerrisPose, string> = {
  cuddly: 'Ferris the Rust crab mascot',
  happy: 'Happy Ferris the Rust crab mascot',
  gesture: 'Ferris the Rust crab gesturing',
};

export interface FerrisProps {
  pose?: FerrisPose;
  size?: number;
  className?: string;
  decorative?: boolean;
  alt?: string;
  style?: CSSProperties;
}

export function Ferris({
  pose = 'cuddly',
  size = 28,
  className = '',
  decorative = true,
  alt,
  style,
}: FerrisProps) {
  // cuddlyferris is 4417x3259 (~1.355:1); flat poses are 1200x800 (1.5:1)
  const height = Math.round(size * (pose === 'cuddly' ? 0.74 : 0.67));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={poseSources[pose]}
      width={size}
      height={height}
      alt={decorative ? '' : (alt ?? poseAlt[pose])}
      aria-hidden={decorative || undefined}
      className={`inline-block shrink-0 object-contain select-none ${className}`}
      style={{ width: size, height, ...style }}
    />
  );
}
