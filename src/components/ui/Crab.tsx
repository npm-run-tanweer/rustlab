'use client';

import { Ferris, type FerrisPose } from './Ferris';

interface CrabProps {
  size?: number;
  className?: string;
  pose?: FerrisPose;
}

export function Crab({ size = 28, className = '', pose = 'cuddly' }: CrabProps) {
  return <Ferris pose={pose} size={size} className={className} decorative />;
}

export function CrabSimple({ size = 24, className = '', pose = 'happy' }: CrabProps) {
  return <Ferris pose={pose} size={size} className={className} decorative />;
}
