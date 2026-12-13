'use client';

interface PixelCrabWalkingProps {
  size?: number;
  walking?: boolean;
  className?: string;
}

/**
 * Pixelated SVG crab mascot (Ferris) with alternating tripod leg animation
 * so each leg steps back and forth in discrete retro pixel frames.
 */
export function PixelCrabWalking({
  size = 48,
  walking = true,
  className = '',
}: PixelCrabWalkingProps) {
  const height = Math.round(size * (20 / 28));

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 28 20"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`inline-block shrink-0 select-none overflow-visible ${className}`}
    >
      {/* Shell + claws + eyes do a subtle 1px stepped bob on every stride */}
      <g className={walking ? 'animate-[crab-body-step_320ms_steps(1,end)_infinite]' : ''}>
        {/* Left pincer claw */}
        <g className={walking ? 'animate-[crab-claw-left_640ms_steps(1,end)_infinite]' : ''}>
          <rect x="2" y="4" width="2" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="5" y="4" width="1" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="1" y="5" width="3" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="4" y="5" width="2" height="2" className="fill-[#fb923c]" />
          <rect x="2" y="7" width="3" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="4" y="9" width="3" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        </g>

        {/* Right pincer claw */}
        <g className={walking ? 'animate-[crab-claw-right_640ms_steps(1,end)_infinite]' : ''}>
          <rect x="22" y="4" width="1" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="24" y="4" width="2" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="22" y="5" width="2" height="2" className="fill-[#fb923c]" />
          <rect x="24" y="5" width="3" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="23" y="7" width="3" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
          <rect x="21" y="9" width="3" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        </g>

        {/* Spiky top shell crest */}
        <rect x="9" y="3" width="2" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="13" y="3" width="2" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="17" y="3" width="2" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />

        <rect x="8" y="4" width="12" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="7" y="5" width="14" height="1" className="fill-[#fb923c]" />
        <rect x="6" y="6" width="16" height="6" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="7" y="12" width="14" height="1" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="8" y="13" width="12" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />

        {/* Subtle shell highlight pixels */}
        <rect x="11" y="6" width="2" height="1" className="fill-[#fdba74]" />
        <rect x="15" y="6" width="2" height="1" className="fill-[#fdba74]" />

        {/* Pixel eyes + catchlight */}
        <rect x="10" y="8" width="2" height="2" className="fill-[#17191c]" />
        <rect x="10" y="8" width="1" height="1" className="fill-white" />
        <rect x="16" y="8" width="2" height="2" className="fill-[#17191c]" />
        <rect x="16" y="8" width="1" height="1" className="fill-white" />

        {/* Pixel smile */}
        <rect x="13" y="11" width="2" height="1" className="fill-[#17191c]" />
      </g>

      {/* Legs Tripod A: Left Outer (L1), Right Mid (R2), Left Inner (L3) */}
      <g
        className={walking ? 'animate-[crab-leg-a_320ms_steps(1,end)_infinite]' : ''}
        style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
      >
        {/* L1 */}
        <rect x="7" y="14" width="2" height="2" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        <rect x="5" y="16" width="2" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="4" y="18" width="2" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />

        {/* L3 */}
        <rect x="12" y="14" width="1" height="2" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        <rect x="11" y="16" width="2" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="10" y="18" width="2" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />

        {/* R2 */}
        <rect x="17" y="14" width="2" height="2" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        <rect x="18" y="16" width="2" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="19" y="18" width="2" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
      </g>

      {/* Legs Tripod B (opposite phase): Left Mid (L2), Right Inner (R1), Right Outer (R3) */}
      <g
        className={walking ? 'animate-[crab-leg-b_320ms_steps(1,end)_infinite]' : ''}
        style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
      >
        {/* L2 */}
        <rect x="9" y="14" width="2" height="2" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        <rect x="8" y="16" width="2" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="7" y="18" width="2" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />

        {/* R1 */}
        <rect x="15" y="14" width="1" height="2" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        <rect x="15" y="16" width="2" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="16" y="18" width="2" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />

        {/* R3 */}
        <rect x="19" y="14" width="2" height="2" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
        <rect x="21" y="16" width="2" height="2" className="fill-[#e04819] dark:fill-[#f97316]" />
        <rect x="22" y="18" width="2" height="1" className="fill-[#9a2c0c] dark:fill-[#c2410c]" />
      </g>
    </svg>
  );
}
