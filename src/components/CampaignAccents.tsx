import React from 'react';

/**
 * Iconic Turmeric Yellow starburst price sticker inspired by the Cheela ad system.
 */
export const StarburstPrice: React.FC<{
  price: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: 'yellow' | 'blue';
  className?: string;
}> = ({ price, label = 'PKR', size = 'md', color = 'yellow', className = '' }) => {
  const fill = color === 'yellow' ? '#FFD400' : '#5AA9E6';
  const dim =
    size === 'sm'
      ? 'w-[70px] h-[70px]'
      : size === 'lg'
      ? 'w-[104px] h-[104px]'
      : 'w-[84px] h-[84px]';
  const numCls =
    size === 'sm'
      ? 'text-[14px]'
      : size === 'lg'
      ? 'text-[22px]'
      : 'text-[17px]';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${dim} ${className}`}
      aria-label={`${label} ${price.toLocaleString('en-PK')}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full drop-shadow-[2px_3px_0px_rgba(17,17,17,0.85)]"
        aria-hidden="true"
      >
        <path
          d="M60 4 L71 21 L91 12 L90 32 L111 36 L98 52 L114 68 L94 74 L98 95 L78 90 L70 110 L55 96 L38 109 L36 88 L15 91 L25 72 L7 62 L24 49 L14 30 L35 32 L38 11 L54 22 Z"
          fill={fill}
          stroke="#111111"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none text-[#111111] -rotate-6">
        <span className="text-[9px] font-black uppercase tracking-wider opacity-85">
          {label}
        </span>
        <span className={`font-black tabular-nums tracking-tight ${numCls}`}>
          {price.toLocaleString('en-PK')}
        </span>
      </div>
    </div>
  );
};

/** Playful hand-drawn splash droplets (yellow or sky blue) */
export const SplashDoodle: React.FC<{ className?: string }> = ({
  className = 'w-12 h-10 text-[#5AA9E6]',
}) => (
  <svg viewBox="0 0 64 52" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 44 C10 34, 6 24, 10 18 C14 14, 18 22, 18 42 Z"
      fill="currentColor"
    />
    <path
      d="M27 42 C28 24, 30 8, 35 6 C40 6, 39 24, 32 42 Z"
      fill="currentColor"
    />
    <path
      d="M40 44 C46 32, 54 24, 58 26 C60 30, 52 38, 43 45 Z"
      fill="currentColor"
    />
  </svg>
);

/** Playful hand-drawn zigzag squiggle */
export const SquiggleDoodle: React.FC<{ className?: string }> = ({
  className = 'w-20 h-4 text-[#111111]',
}) => (
  <svg viewBox="0 0 120 18" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 12 L11 4 L19 12 L27 4 L35 12 L43 4 L51 12 L59 4 L67 12 L75 4 L83 12 L91 4 L99 12 L107 4 L117 12"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Hand-drawn curved arrow pointing toward food photography */
export const CurvedArrowDoodle: React.FC<{ className?: string }> = ({
  className = 'w-20 h-14 text-[#111111]',
}) => (
  <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 14 C22 46, 56 54, 86 32"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeDasharray="1 0"
    />
    <path
      d="M72 28 L88 30 L82 46"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** 4-point editorial sparkle doodle */
export const SparkleDoodle: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8 text-[#FFD400]',
}) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path
      d="M20 2 L24 15 L38 20 L24 25 L20 38 L16 25 L2 20 L16 15 Z"
      fill="currentColor"
      stroke="#111111"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);
