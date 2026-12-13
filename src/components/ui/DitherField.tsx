'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from '@/hooks/useTheme';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function DitherField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useTheme().resolvedTheme === 'dark';

  useEffect(() => {
    const element = canvasRef.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;

    const draw = () => {
      const columns = Math.max(1, Math.ceil(element.clientWidth / 4));
      const rows = Math.max(1, Math.ceil(element.clientHeight / 4));
      element.width = columns;
      element.height = rows;

      const accent = getComputedStyle(element).getPropertyValue('--landing-accent-rgb').trim();
      const rgb = accent || (dark ? '249, 115, 22' : '224, 72, 25');

      context.fillStyle = dark ? '#1f0d06' : '#ffe8de';
      context.fillRect(0, 0, columns, rows);
      context.fillStyle = `rgb(${rgb})`;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const depth = (1 - y / rows) * 0.75 + Math.sin(x / 9 + y / 14) * 0.06;
          if (depth > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16) {
            context.fillRect(x, y, 1, 1);
          }
        }
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [dark]);

  return (
    <div aria-hidden="true" className="absolute inset-0 opacity-60 dark:opacity-30 pointer-events-none">
      <canvas ref={canvasRef} className="size-full [image-rendering:pixelated]" />
    </div>
  );
}
