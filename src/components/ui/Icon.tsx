'use client';

import { forwardRef, type ForwardedRef, type Ref, type CSSProperties } from 'react';
import { MorphIcon, type IconInput, type MorphHandle } from 'morphicons/react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookBookmark,
  Bookmark,
  Box,
  Braces,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleQuestionMark,
  Clock,
  Code,
  CodeXml,
  Copy,
  DraftingCompass,
  Eye,
  File,
  FilePen,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  Layers2,
  Link as LinkIconRune,
  Lock,
  LockOpen,
  Menu,
  Moon,
  Package,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Settings,
  SlidersHorizontal,
  Sparkles,
  SquareArrowOutUpRight,
  Sun,
  Terminal,
  Volume2,
  VolumeOff,
  X,
  Zap,
} from 'runeicons-react';

// Morphicons IconInput geometry (compatible with 24x24 viewBox) for morphing pairs & specialized icons
const morphInputs = {
  copy: [
    [
      'path',
      {
        d: 'M4 16C2.9 16 2 15.1 2 14V4C2 2.9 2.9 2 4 2H14C15.1 2 16 2.9 16 4M10 8H20C21.1 8 22 8.9 22 10V20C22 21.1 21.1 22 20 22H10C8.9 22 8 21.1 8 20V10C8 8.9 8.9 8 10 8Z',
      },
    ],
  ] as IconInput,
  check: [['path', { d: 'M20 6L9 17L4 12' }]] as IconInput,
  play: [
    [
      'path',
      {
        d: 'M6 4.75A1.75 1.75 0 0 1 8.63 3.24L19.63 9.74A1.75 1.75 0 0 1 19.63 12.76L8.63 19.26A1.75 1.75 0 0 1 6 17.75V4.75Z',
      },
    ],
  ] as IconInput,
  pause: [
    ['rect', { x: 5, y: 4, width: 4.5, height: 16, rx: 1 }],
    ['rect', { x: 14.5, y: 4, width: 4.5, height: 16, rx: 1 }],
  ] as IconInput,
  sun: [
    ['circle', { cx: 12, cy: 12, r: 4 }],
    [
      'path',
      {
        d: 'M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M6.34 17.66L4.93 19.07M19.07 4.93L17.66 6.34',
      },
    ],
  ] as IconInput,
  moon: [
    [
      'path',
      {
        d: 'M20.985 12.486A9 9 0 1 1 11.512 3.014A7 7 0 0 0 20.985 12.486Z',
      },
    ],
  ] as IconInput,
  menu: [
    ['path', { d: 'M4 6H20M4 12H20M4 18H20' }],
  ] as IconInput,
  x: [
    ['path', { d: 'M18 6L6 18M6 6L18 18' }],
  ] as IconInput,
  plus: [
    ['path', { d: 'M12 5V19M5 12H19' }],
  ] as IconInput,
  chevronRight: [
    ['path', { d: 'M9 18L15 12L9 6' }],
  ] as IconInput,
  chevronDown: [
    ['path', { d: 'M6 9L12 15L18 9' }],
  ] as IconInput,
  volume2: [
    ['path', { d: 'M11 5L6 9H3V15H6L11 19V5Z' }],
    ['path', { d: 'M15.54 8.46A5 5 0 0 1 15.54 15.54' }],
    ['path', { d: 'M19.07 4.93A10 10 0 0 1 19.07 19.07' }],
  ] as IconInput,
  volumeOff: [
    ['path', { d: 'M11 5L6 9H3V15H6L11 19V5Z' }],
    ['path', { d: 'M22 9L16 15M16 9L22 15' }],
  ] as IconInput,
  lightbulb: [
    ['path', { d: 'M15 14C15.2 13 15.7 12.3 16.5 11.5C17.5 10.6 18 9.3 18 8A6 6 0 0 0 6 8C6 9.3 6.5 10.6 7.5 11.5C8.3 12.3 8.8 13 9 14' }],
    ['path', { d: 'M9 18H15' }],
    ['path', { d: 'M10 22H14' }],
  ] as IconInput,
  flask: [
    ['path', { d: 'M10 2V7.31L4.72 17.5A2 2 0 0 0 6.49 20.5H17.51A2 2 0 0 0 19.28 17.5L14 7.31V2' }],
    ['path', { d: 'M8.5 2H15.5' }],
    ['path', { d: 'M7 14H17' }],
  ] as IconInput,
  rocket: [
    ['path', { d: 'M4.5 16.5C3 17.76 2.5 21.5 2.5 21.5S6.24 21 7.5 19.5C8.21 18.66 8.2 17.37 7.41 16.59C6.63 15.8 5.34 15.79 4.5 16.5Z' }],
    ['path', { d: 'M12 15L9 12A22 22 0 0 1 22 2A22 22 0 0 1 12 15Z' }],
    ['path', { d: 'M9 12H4S4.55 8.97 6 8C7.62 6.92 11 8 11 8' }],
    ['path', { d: 'M12 15V20S15.03 19.45 16 18C17.08 16.38 16 13 16 13' }],
  ] as IconInput,
  cpu: [
    ['rect', { x: 5, y: 5, width: 14, height: 14, rx: 2 }],
    ['rect', { x: 9, y: 9, width: 6, height: 6 }],
    ['path', { d: 'M9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22' }],
  ] as IconInput,
  hash: [
    ['path', { d: 'M4 9H20M4 15H20M10 3L8 21M16 3L14 21' }],
  ] as IconInput,
  info: [
    ['circle', { cx: 12, cy: 12, r: 10 }],
    ['path', { d: 'M12 16V12M12 8H12.01' }],
  ] as IconInput,
  contrast: [
    ['circle', { cx: 12, cy: 12, r: 9 }],
    ['path', { d: 'M12 3V21M12 9L16.65 4.35M12 14.3L19.37 6.93M12 19.6L20.85 10.75' }],
  ] as IconInput,
  github: [
    [
      'path',
      {
        d: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.04 11.04 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
        fill: 'currentColor',
        stroke: 'none',
      },
    ],
  ] as IconInput,
};

type RuneComponent = React.ComponentType<{ size?: number }>;

type IconEntry =
  | { kind: 'rune'; component: RuneComponent }
  | { kind: 'morph'; iconData: IconInput };

const iconMap: Record<string, IconEntry> = {
  // Primary runeicons-react icons
  activity: { kind: 'rune', component: Activity },
  'arrow-down': { kind: 'rune', component: ArrowDown },
  'arrow-left': { kind: 'rune', component: ArrowLeft },
  'arrow-right': { kind: 'rune', component: ArrowRight },
  arrowRight: { kind: 'rune', component: ArrowRight },
  'arrow-up': { kind: 'rune', component: ArrowUp },
  'arrow-up-right': { kind: 'rune', component: ArrowUpRight },
  arrowUpRight: { kind: 'rune', component: ArrowUpRight },
  book: { kind: 'rune', component: BookBookmark },
  bookOpen: { kind: 'rune', component: BookBookmark },
  bookmark: { kind: 'rune', component: Bookmark },
  box: { kind: 'rune', component: Box },
  braces: { kind: 'rune', component: Braces },
  check: { kind: 'rune', component: Check },
  'chevron-down': { kind: 'rune', component: ChevronDown },
  chevronDown: { kind: 'rune', component: ChevronDown },
  'chevron-left': { kind: 'rune', component: ChevronLeft },
  chevronLeft: { kind: 'rune', component: ChevronLeft },
  'chevron-right': { kind: 'rune', component: ChevronRight },
  chevronRight: { kind: 'rune', component: ChevronRight },
  alert: { kind: 'rune', component: CircleAlert },
  'alert-circle': { kind: 'rune', component: CircleAlert },
  alertCircle: { kind: 'rune', component: CircleAlert },
  'circle-check': { kind: 'rune', component: CircleCheck },
  question: { kind: 'rune', component: CircleQuestionMark },
  clock: { kind: 'rune', component: Clock },
  code: { kind: 'rune', component: Code },
  codeXml: { kind: 'rune', component: CodeXml },
  copy: { kind: 'rune', component: Copy },
  compass: { kind: 'rune', component: DraftingCompass },
  eye: { kind: 'rune', component: Eye },
  file: { kind: 'rune', component: File },
  'file-pen': { kind: 'rune', component: FilePen },
  'file-text': { kind: 'rune', component: FileText },
  folder: { kind: 'rune', component: Folder },
  'folder-open': { kind: 'rune', component: FolderOpen },
  'git-branch': { kind: 'rune', component: GitBranch },
  layers: { kind: 'rune', component: Layers2 },
  link: { kind: 'rune', component: LinkIconRune },
  lock: { kind: 'rune', component: Lock },
  lockOpen: { kind: 'rune', component: LockOpen },
  menu: { kind: 'rune', component: Menu },
  moon: { kind: 'rune', component: Moon },
  package: { kind: 'rune', component: Package },
  pause: { kind: 'rune', component: Pause },
  play: { kind: 'rune', component: Play },
  plus: { kind: 'rune', component: Plus },
  refresh: { kind: 'rune', component: RefreshCw },
  reset: { kind: 'rune', component: RotateCcw },
  search: { kind: 'rune', component: Search },
  server: { kind: 'rune', component: Server },
  settings: { kind: 'rune', component: Settings },
  sliders: { kind: 'rune', component: SlidersHorizontal },
  sparkles: { kind: 'rune', component: Sparkles },
  'external-link': { kind: 'rune', component: SquareArrowOutUpRight },
  externalLink: { kind: 'rune', component: SquareArrowOutUpRight },
  sun: { kind: 'rune', component: Sun },
  terminal: { kind: 'rune', component: Terminal },
  volume2: { kind: 'rune', component: Volume2 },
  volumeOff: { kind: 'rune', component: VolumeOff },
  x: { kind: 'rune', component: X },
  zap: { kind: 'rune', component: Zap },

  // Morphicons-backed geometry
  github: { kind: 'morph', iconData: morphInputs.github },
  lightbulb: { kind: 'morph', iconData: morphInputs.lightbulb },
  flask: { kind: 'morph', iconData: morphInputs.flask },
  flaskConical: { kind: 'morph', iconData: morphInputs.flask },
  rocket: { kind: 'morph', iconData: morphInputs.rocket },
  cpu: { kind: 'morph', iconData: morphInputs.cpu },
  hash: { kind: 'morph', iconData: morphInputs.hash },
  info: { kind: 'morph', iconData: morphInputs.info },
  contrast: { kind: 'morph', iconData: morphInputs.contrast },
};

export type MorphIconName = keyof typeof morphInputs;

export interface IconProps {
  name: string;
  size?: number;
  className?: string;
  'aria-label'?: string;
  onClick?: () => void;
  style?: CSSProperties;
  spring?: 'snappy' | 'smooth' | 'bouncy' | { stiffness: number; damping: number };
  reducedMotion?: 'never' | 'user' | 'always';
}

export const Icon = forwardRef<HTMLElement, IconProps>(
  (
    {
      name,
      size = 16,
      className = '',
      'aria-label': ariaLabel,
      onClick,
      style,
      spring = 'snappy',
      reducedMotion = 'user',
    },
    ref: ForwardedRef<HTMLElement>,
  ) => {
    const entry = iconMap[name];
    if (!entry) return null;

    if (entry.kind === 'morph') {
      return (
        <MorphIcon
          ref={ref as Ref<MorphHandle>}
          icon={entry.iconData}
          size={size}
          spring={spring}
          reducedMotion={reducedMotion}
          label={ariaLabel}
          className={`shrink-0 ${className}`}
          onClick={onClick}
          style={{ width: size, height: size, flexShrink: 0, ...style }}
          aria-hidden={!ariaLabel}
        />
      );
    }

    const RuneComponent = entry.component;
    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-hidden={!ariaLabel}
        role={onClick ? 'button' : undefined}
        style={{ width: size, height: size, ...style }}
      >
        <RuneComponent size={size} />
      </span>
    );
  },
);

Icon.displayName = 'Icon';

/**
 * Stateful icon powered by morphicons/react that springs smoothly between two icon shapes.
 */
export function MorphingIcon({
  active,
  from,
  to,
  size = 16,
  className = '',
  'aria-label': ariaLabel,
  spring = 'snappy',
  reducedMotion = 'user',
  strokeWidth = 2,
  style,
}: {
  active?: boolean;
  from: MorphIconName;
  to: MorphIconName;
  size?: number;
  className?: string;
  'aria-label'?: string;
  spring?: 'snappy' | 'smooth' | 'bouncy' | { stiffness: number; damping: number };
  reducedMotion?: 'never' | 'user' | 'always';
  strokeWidth?: number;
  style?: CSSProperties;
}) {
  const current = active ? morphInputs[to] : morphInputs[from];
  return (
    <MorphIcon
      icon={current}
      size={size}
      strokeWidth={strokeWidth}
      spring={spring}
      reducedMotion={reducedMotion}
      label={ariaLabel}
      className={`shrink-0 ${className}`}
      style={{ width: size, height: size, flexShrink: 0, ...style }}
      aria-hidden={!ariaLabel}
    />
  );
}
