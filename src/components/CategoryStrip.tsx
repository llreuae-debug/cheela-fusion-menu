import React, { useState, useEffect, useRef } from 'react';
import {
  CATEGORIES,
  CATEGORY_COVER_PHOTOS,
  CategoryId,
} from '../data/menuData';

interface CategoryStripProps {
  activeCategory: CategoryId | 'all';
  onSelectCategory: (cat: CategoryId) => void;
}

const CategoryThumb: React.FC<{ id: CategoryId; label: string; isActive: boolean }> = ({
  id,
  label,
  isActive,
}) => {
  const [loaded, setLoaded] = useState(false);
  const src = CATEGORY_COVER_PHOTOS[id];

  return (
    <div
      className={`relative w-8 h-8 rounded-full overflow-hidden shrink-0 border transition-transform duration-200 ${
        isActive
          ? 'border-[#FFD400]'
          : 'border-[#111111]/20 group-hover:scale-105'
      }`}
    >
      {!loaded && (
        <div className="absolute inset-0 glass-shimmer" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={`${label}`}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<CategoryId, HTMLButtonElement | null>>>({});
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (activeCategory === 'all') return;
    const container = containerRef.current;
    const el = tabRefs.current[activeCategory];
    if (container && el) {
      // Scroll ONLY horizontally inside the strip — never move window vertical scroll
      const targetLeft =
        el.offsetLeft - container.clientWidth / 2 + el.clientWidth / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }, [activeCategory]);

  return (
    <div
      ref={containerRef}
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 pt-0.5 snap-x"
      role="tablist"
      aria-label="Menu categories"
    >
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            ref={(el) => {
              tabRefs.current[cat.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(cat.id)}
            className={`group flex items-center gap-2 shrink-0 snap-start h-11 pl-1.5 pr-4 rounded-full border text-left transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0521f] ${
              isActive
                ? 'bg-[#111111] border-[#111111] text-[#FFD400] shadow-[2px_3px_0px_#5AA9E6]'
                : 'glass-pill text-[#111111] hover:bg-white/85'
            }`}
          >
            <CategoryThumb id={cat.id} label={cat.label} isActive={isActive} />
            <span
              className={`text-xs sm:text-[13px] whitespace-nowrap leading-none ${
                isActive ? 'text-[#FFD400] font-black' : 'text-[#111111] font-bold'
              }`}
            >
              {cat.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
