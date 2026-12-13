'use client';

import { useEffect, useRef, useState } from 'react';
import {
  allocOutputs,
  buildPlan,
  interpPolar,
  resampleIcon,
  serialize,
  type MorphPlan,
} from 'morphicons';
import { svgToIcon } from 'morphicons/adapters';
import { useTheme } from '@/hooks/useTheme';
import { MorphingIcon } from './Icon';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CANVAS_SIZE = 192;
const EYE_WHITE = 225;
const EYE_DENSITY = 0.78;
const PUPIL_REACH = 14;

type LayerRole = 'shell' | 'dark' | 'white';

interface MorphLayerSet {
  plan: MorphPlan;
  out: Float64Array[];
  closed: boolean[];
}

function classifyFill(el: Element): LayerRole {
  const styleAttr = el.getAttribute('style') ?? '';
  const fillAttr = el.getAttribute('fill') ?? '';
  const match = /fill\s*:\s*([^;]+)/i.exec(styleAttr);
  const raw = (match?.[1] ?? fillAttr).trim().toLowerCase();

  if (raw === 'white' || raw === '#fff' || raw === '#ffffff' || raw === 'rgb(255,255,255)') {
    return 'white';
  }
  if (
    raw === '' ||
    raw === 'black' ||
    raw === '#000' ||
    raw === '#000000' ||
    raw === 'rgb(3,4,4)' ||
    raw === 'rgb(0,0,0)'
  ) {
    return 'dark';
  }
  return 'shell';
}

function splitSvgByRole(svgMarkup: string): Record<LayerRole, string | null> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const root = doc.documentElement;
  const viewBox = root.getAttribute('viewBox') ?? '0 0 1200 800';

  const result: Record<LayerRole, string | null> = {
    shell: null,
    dark: null,
    white: null,
  };

  (['shell', 'dark', 'white'] as LayerRole[]).forEach((role) => {
    const clone = root.cloneNode(true) as Element;
    const paths = Array.from(clone.querySelectorAll('path, ellipse, circle, rect, polygon'));
    let kept = 0;
    for (const node of paths) {
      if (classifyFill(node) !== role) {
        node.remove();
      } else {
        kept++;
      }
    }
    if (kept > 0) {
      clone.setAttribute('viewBox', viewBox);
      result[role] = new XMLSerializer().serializeToString(clone);
    }
  });

  return result;
}

function buildLayerPlan(svgA: string | null, svgB: string | null): MorphLayerSet | null {
  if (!svgA || !svgB) return null;
  const iconA = svgToIcon(svgA);
  const iconB = svgToIcon(svgB);
  const plan = buildPlan(resampleIcon(iconA), resampleIcon(iconB));
  return {
    plan,
    out: allocOutputs(plan),
    closed: plan.items.map((item) => item.closed),
  };
}

function enclosedByWhite(white: Uint8Array, width: number, height: number) {
  const left = new Int32Array(width * height);
  const right = new Int32Array(width * height);
  const up = new Int32Array(width * height);
  const down = new Int32Array(width * height);

  for (let y = 0; y < height; y++) {
    let seen = -1e6;
    for (let x = 0; x < width; x++) {
      if (white[y * width + x]) seen = x;
      left[y * width + x] = seen;
    }
    seen = 1e6;
    for (let x = width - 1; x >= 0; x--) {
      if (white[y * width + x]) seen = x;
      right[y * width + x] = seen;
    }
  }

  for (let x = 0; x < width; x++) {
    let seen = -1e6;
    for (let y = 0; y < height; y++) {
      if (white[y * width + x]) seen = y;
      up[y * width + x] = seen;
    }
    seen = 1e6;
    for (let y = height - 1; y >= 0; y--) {
      if (white[y * width + x]) seen = y;
      down[y * width + x] = seen;
    }
  }

  const enclosed = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      enclosed[i] = Number(
        !white[i] &&
          x - left[i] <= PUPIL_REACH &&
          right[i] - x <= PUPIL_REACH &&
          y - up[i] <= PUPIL_REACH &&
          down[i] - y <= PUPIL_REACH,
      );
    }
  }
  return enclosed;
}

export function FerrisDither() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const lastChirpRef = useRef(0);
  const targetHoverRef = useRef(0);
  const currentHoverRef = useRef(0);
  const playingRef = useRef(true);

  const dark = useTheme().resolvedTheme === 'dark';
  const [sound, setSound] = useState(false);
  const [soundError, setSoundError] = useState('');
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    playingRef.current = !paused && !reduced;
  }, [paused, reduced]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    return () => {
      void audioRef.current?.close();
      audioRef.current = null;
    };
  }, []);

  async function chirp(enabled = sound) {
    if (!enabled || document.hidden || Date.now() - lastChirpRef.current < 500) return;
    lastChirpRef.current = Date.now();
    try {
      const ctx = audioRef.current ?? new AudioContext();
      audioRef.current = ctx;
      await ctx.resume();
      if (ctx.state !== 'running') return;
      const start = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, start);
      osc.frequency.exponentialRampToValueAtTime(920, start + 0.07);
      osc.frequency.exponentialRampToValueAtTime(640, start + 0.16);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.04, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
        if (ctx.state !== 'closed') void ctx.suspend();
      };
      setSoundError('');
    } catch {
      setSound(false);
      setSoundError('Audio unavailable in this browser.');
    }
  }

  useEffect(() => {
    const target = canvasRef.current;
    if (!target) return;
    const context = target.getContext('2d');
    if (!context) return;

    target.width = CANVAS_SIZE;
    target.height = CANVAS_SIZE;

    const accentRaw = getComputedStyle(target)
      .getPropertyValue('--landing-accent-rgb')
      .trim();
    const accent = accentRaw
      ? accentRaw.split(',').map((n) => Number(n.trim()))
      : dark
        ? [249, 115, 22]
        : [224, 72, 25];

    const tone = dark ? 235 : 34;
    const paper = dark ? 17 : 250;
    const eyeTint = accent.map((c) => Math.round(c * 0.35 + tone * 0.65));

    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_SIZE;
    offscreen.height = CANVAS_SIZE;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    let cancelled = false;
    let rafId = 0;
    let visible = true;
    let startTime = performance.now();

    let shellMorph: MorphLayerSet | null = null;
    let darkMorph: MorphLayerSet | null = null;
    let whiteMorph: MorphLayerSet | null = null;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(target);

    function drawLayer(layer: MorphLayerSet | null, t: number, fillStyle: string) {
      if (!layer || !offCtx) return;
      interpPolar(layer.plan, t, layer.out);
      const d = serialize(layer.out, layer.closed);
      if (!d) return;
      offCtx.fillStyle = fillStyle;
      offCtx.fill(new Path2D(d));
    }

    function render(now: number) {
      if (cancelled || !offCtx || !context) return;

      // Smooth spring-like interpolation toward targetHoverRef (0 = cuddly, 1 = happy)
      const targetT = targetHoverRef.current;
      const diff = targetT - currentHoverRef.current;
      if (reduced) {
        currentHoverRef.current = targetT;
      } else if (Math.abs(diff) > 0.002) {
        currentHoverRef.current += diff * 0.14;
      } else {
        currentHoverRef.current = targetT;
      }

      const morphT = Math.max(0, Math.min(1, currentHoverRef.current));
      const elapsed = (now - startTime) / 1000;
      const bobY = playingRef.current ? Math.sin(elapsed * 2.8) * 3 : 0;
      const angle = playingRef.current ? Math.sin(elapsed * 2.0) * 0.04 : 0;

      if (visible && !document.hidden && shellMorph) {
        offCtx.setTransform(1, 0, 0, 1, 0, 0);
        offCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        // Morphicons fits paths onto a 24x24 grid; scale cleanly to fill circular stage
        const scale = (CANVAS_SIZE * 0.78) / 24;
        offCtx.save();
        offCtx.translate(CANVAS_SIZE / 2, CANVAS_SIZE / 2 + bobY);
        offCtx.rotate(angle);
        offCtx.scale(scale, scale);
        offCtx.translate(-12, -12);

        drawLayer(shellMorph, morphT, '#c84a18');
        drawLayer(darkMorph, morphT, '#111111');
        drawLayer(whiteMorph, morphT, '#ffffff');
        offCtx.restore();

        const output = offCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        const { width, height, data } = output;
        const lum = new Float32Array(width * height);
        const white = new Uint8Array(width * height);

        for (let i = 0; i < width * height; i++) {
          const alpha = data[i * 4 + 3] / 255;
          lum[i] =
            (data[i * 4] * 0.2126 + data[i * 4 + 1] * 0.7152 + data[i * 4 + 2] * 0.0722) * alpha +
            255 * (1 - alpha);
          white[i] = Number(alpha > 0.5 && lum[i] > EYE_WHITE);
        }

        const pupil = dark ? enclosedByWhite(white, width, height) : undefined;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const i = y * width + x;
            const level = dark ? Math.min(1, (lum[i] / 255) * 1.1) : lum[i] / 255;
            const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
            const dithered = level < threshold;
            const eye = white[i] && threshold > 1 - EYE_DENSITY;
            const ink = pupil ? (eye || (!white[i] && dithered)) && !pupil[i] : dithered;

            const isTintable = morphT > 0.01 && lum[i] > 55;
            const r = isTintable ? Math.round(tone + (accent[0] - tone) * morphT) : tone;
            const g = isTintable ? Math.round(tone + (accent[1] - tone) * morphT) : tone;
            const b = isTintable ? Math.round(tone + (accent[2] - tone) * morphT) : tone;

            const er = dark && white[i] && isTintable ? Math.round(tone + (eyeTint[0] - tone) * morphT) : r;
            const eg = dark && white[i] && isTintable ? Math.round(tone + (eyeTint[1] - tone) * morphT) : g;
            const eb = dark && white[i] && isTintable ? Math.round(tone + (eyeTint[2] - tone) * morphT) : b;

            data[i * 4] = ink ? er : paper;
            data[i * 4 + 1] = ink ? eg : paper;
            data[i * 4 + 2] = ink ? eb : paper;
            data[i * 4 + 3] = 255;
          }
        }

        context.putImageData(output, 0, 0);
      }

      rafId = requestAnimationFrame(render);
    }

    Promise.all([
      fetch('/mascot/cuddlyferris.svg').then((r) => r.text()),
      fetch('/mascot/rustacean-flat-happy.svg').then((r) => r.text()),
    ])
      .then(([cuddlyText, happyText]) => {
        if (cancelled) return;
        const cuddlyLayers = splitSvgByRole(cuddlyText);
        const happyLayers = splitSvgByRole(happyText);
        shellMorph = buildLayerPlan(cuddlyLayers.shell, happyLayers.shell);
        darkMorph = buildLayerPlan(cuddlyLayers.dark, happyLayers.dark);
        whiteMorph = buildLayerPlan(cuddlyLayers.white, happyLayers.white);
        startTime = performance.now();
        rafId = requestAnimationFrame(render);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [dark, reduced]);

  return (
    <div>
      <button
        type="button"
        className="grid aspect-square w-full place-items-center overflow-hidden rounded-full border border-border-primary bg-bg-secondary p-0 cursor-pointer transition-shadow duration-200 hover:shadow-md"
        aria-label="Morph and say hello to Ferris the Rust crab"
        disabled={failed}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') {
            targetHoverRef.current = 1;
            void chirp();
          }
        }}
        onPointerLeave={() => {
          targetHoverRef.current = 0;
        }}
        onFocus={() => {
          targetHoverRef.current = 1;
        }}
        onBlur={() => {
          targetHoverRef.current = 0;
        }}
        onClick={() => {
          targetHoverRef.current = targetHoverRef.current > 0.5 ? 0 : 1;
          void chirp();
        }}
      >
        {failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/mascot/cuddlyferris.svg"
            alt="Ferris the Rust crab mascot"
            className="w-3/4 h-auto object-contain"
          />
        ) : (
          <canvas
            ref={canvasRef}
            aria-label="Animated Ferris the Rust crab morphing smoothly in Bayer dithering"
            role="img"
            className="block size-full [image-rendering:pixelated]"
          />
        )}
      </button>

      <div className="mt-3 flex items-center justify-center gap-3 text-xs text-text-tertiary">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={reduced || failed}
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? 'Play Ferris animation' : 'Pause Ferris animation'}
            title={paused ? 'Play animation' : 'Pause animation'}
            className="inline-flex size-10 items-center justify-center rounded-lg text-text-tertiary cursor-pointer transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-50"
          >
            <MorphingIcon active={paused || reduced} from="pause" to="play" size={14} spring="snappy" />
          </button>

          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              const next = !sound;
              setSound(next);
              if (next) void chirp(true);
              else void audioRef.current?.suspend();
            }}
            aria-label={sound ? 'Mute Ferris sound' : 'Enable Ferris sound'}
            title={sound ? 'Mute sound' : 'Enable sound'}
            className={`inline-flex size-10 items-center justify-center rounded-lg cursor-pointer transition-colors hover:bg-bg-hover ${
              sound ? 'text-accent' : 'text-text-tertiary hover:text-text-primary'
            }`}
          >
            <MorphingIcon active={sound} from="volumeOff" to="volume2" size={14} spring="snappy" />
          </button>
        </div>
      </div>

      {soundError && (
        <p className="mt-1 text-center text-xs text-text-secondary" role="status">
          {soundError}
        </p>
      )}
    </div>
  );
}
