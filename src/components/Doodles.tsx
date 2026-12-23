import React, { useState, useEffect, useRef } from 'react';
import {
  BRAND_LOGO_URL,
  ImageCropPosition,
  ImageSurface,
} from '../data/menuData';

/* ==================== BRAND LOGO ==================== */
export const CheelaLogo: React.FC<{
  className?: string;
  compact?: boolean;
  onLight?: boolean;
}> = ({ className = '', compact = false }) => (
  <div className={`inline-flex items-center justify-center select-none ${className}`}>
    <img
      src={BRAND_LOGO_URL}
      alt="Cheela Fusion — Handcrafted Pizzas, Meltz & Loaded Sides"
      className={
        compact
          ? 'h-10 w-auto object-contain drop-shadow-[0_2px_4px_rgba(17,17,17,0.55)]'
          : 'h-10 md:h-[48px] w-auto object-contain drop-shadow-[0_2px_5px_rgba(17,17,17,0.55)]'
      }
      draggable={false}
    />
  </div>
);

export const HeroWaveDivider: React.FC = () => (
  <div className="relative w-full h-3 pointer-events-none select-none z-10 overflow-hidden" aria-hidden="true">
    <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.48)] to-transparent" />
  </div>
);

/* ==================== HAND-DRAWN CULINARY DOODLES (SUBTLE SUPPORTING ACCENTS) ==================== */
export const HeroDoodleBackdrop: React.FC = () => (
  <div
    className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
    aria-hidden="true"
  >
    {/* Top-left delicate hand-drawn noodle bowl & chopsticks sketch */}
    <svg
      viewBox="0 0 140 120"
      fill="none"
      className="hidden md:block absolute top-6 left-4 lg:left-8 w-28 lg:w-32 text-[#e0521f]/25 animate-doodle-sway"
    >
      <path
        d="M28 66 C30 92, 54 102, 70 102 C86 102, 110 92, 112 66 Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 103 L56 111 L84 111 L88 103"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M42 64 C46 54, 58 54, 62 63 C66 53, 78 54, 82 63 C86 55, 96 56, 100 64"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M66 58 L114 20 M76 60 L122 30"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Gentle rising steam curls */}
      <path
        d="M48 44 C44 37, 52 31, 48 24 M64 40 C60 33, 68 27, 64 20"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>

    {/* Bottom-left delicate chili pepper & sparkle doodle */}
    <svg
      viewBox="0 0 110 90"
      fill="none"
      className="hidden lg:block absolute bottom-10 left-[38%] w-20 text-[#5c534d]/20 animate-float-delayed"
    >
      <path
        d="M28 56 C38 38, 62 28, 84 36 C74 56, 52 70, 28 62 C25 60, 26 58, 28 56 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 36 C89 30, 94 28, 98 30"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M18 28 L18 36 M14 32 L22 32"
        stroke="#e0521f"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>

    {/* Top-right delicate hand-drawn pizza slice outline */}
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className="hidden xl:block absolute top-8 right-6 w-24 text-[#e0521f]/22 animate-float-slow"
    >
      <path
        d="M24 34 C48 22, 76 24, 96 38 L56 98 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 42 C49 32, 72 34, 90 45"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="52" cy="54" r="5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="69" cy="58" r="4.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="58" cy="74" r="4" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  </div>
);

export const HandDrawnUnderline: React.FC<{ className?: string }> = ({
  className = 'w-32 h-3 text-[#FFD400]',
}) => (
  <svg
    viewBox="0 0 180 14"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3 10.5 C48 3.5, 126 3, 177 8.5"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

export const SubtleSectionDoodle: React.FC<{
  variant?: 'steam' | 'sparkle' | 'utensils';
  className?: string;
}> = ({ variant = 'steam', className = 'w-14 h-14 text-[#FFD400]/20' }) => {
  if (variant === 'sparkle') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M32 8 C34 22, 42 30, 56 32 C42 34, 34 42, 32 56 C30 42, 22 34, 8 32 C22 30, 30 22, 32 8 Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="52" cy="14" r="2.2" fill="currentColor" />
      </svg>
    );
  }
  if (variant === 'utensils') {
    return (
      <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
        <path
          d="M22 14 L22 30 C22 35, 29 35, 29 30 L29 14 M25.5 14 L25.5 58"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M48 14 C54 20, 54 32, 48 38 L48 58 M48 14 L48 38"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 40 C12 31, 24 23, 18 14 M36 38 C30 28, 42 20, 36 10 M54 40 C48 31, 60 23, 54 14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

const OBJECT_POS_CLASS: Record<ImageCropPosition, string> = {
  center: 'object-center',
  top: 'object-top',
  bottom: 'object-bottom',
};

function getArtAccent(artKey: string): { glow: string; label: string } {
  if (artKey.startsWith('chinese-')) {
    return { glow: 'rgba(240, 65, 36, 0.24)', label: 'Wok Special' };
  }
  if (artKey.startsWith('pizza-')) {
    return { glow: 'rgba(255, 212, 0, 0.24)', label: 'Stone-Baked' };
  }
  if (artKey.startsWith('starter-')) {
    return { glow: 'rgba(249, 115, 22, 0.24)', label: 'Golden Crisp' };
  }
  if (artKey.startsWith('wrap-')) {
    return { glow: 'rgba(16, 185, 129, 0.22)', label: 'Toasted Wrap' };
  }
  if (artKey.startsWith('burger-')) {
    return { glow: 'rgba(255, 212, 0, 0.24)', label: 'Handcrafted' };
  }
  if (artKey.startsWith('soup-')) {
    return { glow: 'rgba(255, 107, 26, 0.22)', label: 'Served Hot' };
  }
  if (artKey.startsWith('pasta-')) {
    return { glow: 'rgba(240, 65, 36, 0.22)', label: 'Italian Bowl' };
  }
  if (artKey.startsWith('fries-')) {
    return { glow: 'rgba(250, 204, 21, 0.24)', label: 'Fresh Cut' };
  }
  if (artKey.startsWith('bev-')) {
    return { glow: 'rgba(37, 99, 235, 0.24)', label: 'Chilled Drink' };
  }
  if (artKey.startsWith('tea-')) {
    return { glow: 'rgba(245, 158, 11, 0.24)', label: 'Fresh Brew' };
  }
  if (artKey.startsWith('deal-')) {
    return { glow: 'rgba(240, 65, 36, 0.26)', label: 'Value Combo' };
  }
  return { glow: 'rgba(255, 212, 0, 0.22)', label: 'Cheela Fusion' };
}

/* ==================== PHOTOREALISTIC DISH FRAME ==================== */
export const DishArtwork: React.FC<{
  image?: string;
  artKey: string;
  name: string;
  className?: string;
  imagePosition?: ImageCropPosition;
  imageSurface?: ImageSurface;
  compact?: boolean;
}> = ({
  image,
  artKey,
  name,
  className = 'w-full h-full',
  imagePosition = 'center',
  imageSurface,
  compact = false,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [image]);

  if (image && !imgError) {
    const isLightCutout = imageSurface === 'light';
    return (
      <div
        className={`relative overflow-hidden ${
          isLightCutout ? 'bg-[#F8F6F2]' : 'bg-[#14171E]'
        } ${className}`}
      >
        {!loaded && (
          <div
            className="absolute inset-0 glass-shimmer"
            aria-hidden="true"
          />
        )}
        <img
          ref={imgRef}
          key={image}
          src={image}
          alt={`Cheela Fusion ${name} served fresh in Faisalabad`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setImgError(true)}
          className={`w-full h-full ${
            isLightCutout ? 'object-cover scale-[1.06]' : 'object-cover'
          } ${OBJECT_POS_CLASS[imagePosition]} transition-all duration-300 group-hover:scale-105 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  return (
    <EditorialDishFallback
      artKey={artKey}
      name={name}
      className={className}
      compact={compact}
    />
  );
};

const EditorialDishFallback: React.FC<{
  artKey: string;
  name: string;
  className?: string;
  compact?: boolean;
}> = ({ artKey, name, className = 'w-full h-full', compact = false }) => {
  const accent = getArtAccent(artKey);

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center text-center select-none bg-[#14171E] ${className}`}
      role="img"
      aria-label={`Cheela Fusion ${name} served fresh in Faisalabad`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 38%, ${accent.glow} 0%, rgba(14, 16, 20, 0) 72%)`,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 border border-white/10 rounded-[inherit]"
        aria-hidden="true"
      />

      {compact ? (
        <img
          src={BRAND_LOGO_URL}
          alt=""
          aria-hidden="true"
          className="relative z-10 w-8 h-8 object-contain opacity-90 rounded-md"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="relative z-10 px-3 py-2 flex flex-col items-center gap-2">
          <img
            src={BRAND_LOGO_URL}
            alt=""
            aria-hidden="true"
            className="h-8 w-auto object-contain opacity-95 rounded-md drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            loading="lazy"
            decoding="async"
          />
          <div className="space-y-0.5 max-w-[150px]">
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFD400]/90">
              {accent.label}
            </span>
            <span className="block font-display font-semibold text-sm leading-tight text-[#FAF8F5]/95 line-clamp-2">
              {name}
            </span>
          </div>
          <span className="text-[9px] font-semibold uppercase tracking-widest text-[#B8C0CC]/60">
            Made Fresh to Order
          </span>
        </div>
      )}
    </div>
  );
};
