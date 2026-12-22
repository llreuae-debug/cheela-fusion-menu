import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, MessageCircle, Plus } from 'lucide-react';
import { MenuItem, RESTAURANT_INFO } from '../../data/menuData';

interface CinematicFrameStageProps {
  menuItems: MenuItem[];
  onOpenDetail: (item: MenuItem, variantId?: string) => void;
  onExploreMenu: () => void;
  onOrderWhatsApp: () => void;
}

interface StoryChapter {
  id: string;
  indexLabel: string;
  categoryTag: string;
  headline: string;
  subcopy: string;
  from: number;
  to: number;
  targetMid: number;
  dishId: string;
  fallbackName: string;
  accentColor: string;
}

const FRAME_COUNT = 75;
const framePath = (i: number) => `/frames/frame_${String(i).padStart(3, '0')}.jpg`;

const CHAPTERS: StoryChapter[] = [
  {
    id: 'oven-pizza',
    indexLabel: '01',
    categoryTag: 'Hand-Stretched Pizza',
    headline: 'Bubbling, golden, straight from the oven.',
    subcopy:
      'Hand-fermented dough, stretched mozzarella, and bold fusion toppings blistered to a crisp char.',
    from: 0.03,
    to: 0.25,
    targetMid: 0.12,
    dishId: 'pepperoni-passion',
    fallbackName: 'Pepperoni Passion',
    accentColor: '#FFD400',
  },
  {
    id: 'glazed-rolls',
    indexLabel: '02',
    categoryTag: 'Warm Baked Rolls & Bites',
    headline: 'Warm, glazed, and swirled.',
    subcopy:
      'Fresh out of the bake, pillowy layers and rich fillings made to pull apart while still steaming.',
    from: 0.27,
    to: 0.49,
    targetMid: 0.37,
    dishId: 'choco-crunchy-fold',
    fallbackName: 'Choco Crunchy Fold',
    accentColor: '#FFD400',
  },
  {
    id: 'crispy-meltz',
    indexLabel: '03',
    categoryTag: 'Crispy Folded Meltz',
    headline: 'Stretch, pull, repeat.',
    subcopy:
      'Golden thin-crust pockets folded around smoky chicken and molten cheese that pulls in long strands.',
    from: 0.51,
    to: 0.73,
    targetMid: 0.62,
    dishId: 'meltz-alfredo',
    fallbackName: 'Meltz Alfredo',
    accentColor: '#5AA9E6',
  },
  {
    id: 'lava-cake',
    indexLabel: '04',
    categoryTag: 'Molten Lava Cake',
    headline: 'Break it open. Let it flow.',
    subcopy:
      'Warm dark chocolate sponge dusted in sugar, hiding a rich, flowing molten chocolate centre.',
    from: 0.75,
    to: 0.99,
    targetMid: 0.88,
    dishId: 'lava-cake-1-pc',
    fallbackName: 'Lava Cake, 1 pc',
    accentColor: '#E8451E',
  },
];

function formatPrice(item?: MenuItem): string {
  if (!item || !item.variants.length) return '';
  const minPrice = Math.min(...item.variants.map((v) => v.price));
  const prefix = item.variants.length > 1 ? 'From Rs. ' : 'Rs. ';
  return `${prefix}${minPrice.toLocaleString('en-PK')}`;
}

export const CinematicFrameStage: React.FC<CinematicFrameStageProps> = ({
  menuItems,
  onOpenDetail,
  onExploreMenu,
  onOrderWhatsApp,
}) => {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(FRAME_COUNT).fill(null));
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const drawnFrameRef = useRef(-1);
  const rafRef = useRef<number | null>(null);

  const [loadPct, setLoadPct] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(-1);
  const [introOpacity, setIntroOpacity] = useState(1);
  const [progressValue, setProgressValue] = useState(0);

  const menuById = useMemo(
    () => new Map(menuItems.map((item) => [item.id, item])),
    [menuItems]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const drawFrame = (index: number, zoomProgress: number, force = false) => {
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
      let img = framesRef.current[clamped];

      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < FRAME_COUNT; offset++) {
          const prev = framesRef.current[clamped - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = framesRef.current[clamped + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      if (clamped === drawnFrameRef.current && !force && prefersReduced) return;
      drawnFrameRef.current = clamped;

      const cw = window.innerWidth;
      const ch = window.innerHeight;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const zoom = prefersReduced ? 1 : 1.01 + zoomProgress * 0.065;
      const baseScale = Math.max(cw / iw, ch / ih);
      const scale = baseScale * zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.fillStyle = '#0A0A0B';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const idx = Math.min(
        FRAME_COUNT - 1,
        Math.floor(smoothProgressRef.current * FRAME_COUNT)
      );
      drawFrame(idx, smoothProgressRef.current, true);
    };

    let loadedCount = 0;
    const loadImageAt = (zeroIdx: number) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[zeroIdx] = img;
        loadedCount++;
        setLoadPct(Math.round((loadedCount / FRAME_COUNT) * 100));
        if (zeroIdx === 0) {
          setFirstFrameReady(true);
          drawFrame(0, smoothProgressRef.current, true);
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        loadedCount++;
        setLoadPct(Math.round((loadedCount / FRAME_COUNT) * 100));
      };
      img.src = framePath(zeroIdx + 1);
    };

    loadImageAt(0);
    const remaining: number[] = [];
    for (let i = 3; i < FRAME_COUNT; i += 3) remaining.push(i);
    for (let i = 1; i < FRAME_COUNT; i++) {
      if (i % 3 !== 0) remaining.push(i);
    }
    remaining.forEach((idx) => loadImageAt(idx));

    const computeScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const total = track.offsetHeight - window.innerHeight;
      if (total <= 0) {
        targetProgressRef.current = 0;
        return;
      }
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      targetProgressRef.current = scrolled / total;
    };

    let lastUiSync = 0;
    const tick = (now: number) => {
      if (cancelled) return;
      const target = targetProgressRef.current;
      const current = smoothProgressRef.current;
      const next = prefersReduced ? target : current + (target - current) * 0.14;
      const settled = Math.abs(target - next) < 0.0004;
      smoothProgressRef.current = settled ? target : next;

      const idx = Math.min(
        FRAME_COUNT - 1,
        Math.floor(smoothProgressRef.current * (FRAME_COUNT - 1))
      );
      drawFrame(idx, smoothProgressRef.current, true);

      if (now - lastUiSync > 32 || settled) {
        lastUiSync = now;
        const p = smoothProgressRef.current;
        setProgressValue(p);
        setIntroOpacity(Math.max(0, 1 - p * 11));

        let found = -1;
        for (let i = 0; i < CHAPTERS.length; i++) {
          if (p >= CHAPTERS[i].from && p <= CHAPTERS[i].to) {
            found = i;
            break;
          }
        }
        setActiveChapterIdx(found);
      }

      if (!settled) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const onScroll = () => {
      computeScrollTarget();
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    resize();
    computeScrollTarget();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const scrollToProgress = (targetProgress: number) => {
    const track = trackRef.current;
    if (!track) return;
    const total = track.offsetHeight - window.innerHeight;
    const top = track.offsetTop + total * targetProgress;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section
      ref={trackRef}
      aria-label="Cheela Fusion Cinematic Kitchen Showcase"
      className="relative w-full h-[380vh] sm:h-[420vh] bg-[#0A0A0B] text-white -mt-[78px] sm:-mt-[86px]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0A0A0B]">
        {/* Full-bleed DPR Canvas */}
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full block transition-opacity duration-700 ${firstFrameReady ? 'opacity-100' : 'opacity-0'
            }`}
        />

        {/* Subtle Cinematic Vignette for Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(10,10,11,0.08) 28%, rgba(10,10,11,0.68) 100%), linear-gradient(to bottom, rgba(10,10,11,0.58) 0%, transparent 26%, transparent 56%, rgba(10,10,11,0.88) 100%)',
          }}
        />

        {/* Thin Non-Blocking Frame Stream Indicator */}
        {loadPct < 100 && (
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-[2px] bg-white/10 z-30"
          >
            <div
              className="h-full bg-[#FFD400] transition-all duration-150"
              style={{ width: `${loadPct}%` }}
            />
          </div>
        )}

        {/* Opening Apple-Style Full-Screen Hero Title (scrolls away cleanly) */}
        <div
          className="absolute inset-x-0 top-[14vh] sm:top-[16vh] z-20 px-6 text-center transition-transform duration-300"
          style={{
            opacity: introOpacity,
            transform: `translate3d(0, ${(1 - introOpacity) * -28}px, 0)`,
            pointerEvents: introOpacity > 0.15 ? 'auto' : 'none',
          }}
        >
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#FFD400] mb-3">
            CHEELA — FUSION OF TASTE · FAISALABAD
          </p>
          <h1
            className="font-display font-black text-white tracking-[-0.04em] leading-[0.95] max-w-[14ch] mx-auto drop-shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
            style={{ fontSize: 'clamp(2.85rem, 7.6vw, 6.4rem)' }}
          >
            Fresh from the counter.
          </h1>
          <p className="mt-4 sm:mt-5 text-[15px] sm:text-[18px] text-white/80 max-w-xl mx-auto font-normal leading-relaxed">
            Hand-stretched pizzas, crispy folded Meltz, loaded rolls, and molten chocolate —
            crafted to order every day from {RESTAURANT_INFO.hours.replace('Daily: ', '')}.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onExploreMenu}
              className="h-12 px-7 rounded-full bg-[#FFD400] hover:bg-[#ffe03d] text-[#0A0A0B] font-bold text-sm tracking-tight inline-flex items-center gap-2 transition-transform hover:scale-[1.02] cursor-pointer shadow-[0_12px_30px_rgba(255,212,0,0.28)]"
            >
              <span>Explore Full Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOrderWhatsApp}
              className="h-12 px-6 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#22c55e]" />
              <span>Order on WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Scroll Cue at Bottom of Frame 0 */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none"
          style={{ opacity: Math.max(0, 1 - progressValue * 14) }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/70">
            Scroll to experience
          </span>
          <ArrowDown className="w-4 h-4 text-[#FFD400] animate-bounce" />
        </div>

        {/* Synchronized 4-Beat Story Captions */}
        {CHAPTERS.map((chapter, idx) => {
          const isActive = activeChapterIdx === idx;
          const matchedDish = menuById.get(chapter.dishId);
          const priceLabel = formatPrice(matchedDish);

          return (
            <div
              key={chapter.id}
              aria-hidden={!isActive}
              className={`absolute inset-x-0 bottom-[8vh] sm:bottom-[10vh] z-20 px-6 sm:px-10 md:px-14 transition-all duration-700 ease-out ${isActive
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-6 pointer-events-none'
                }`}
            >
              <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl text-left">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="text-xs font-bold tracking-[0.24em] uppercase"
                      style={{ color: chapter.accentColor }}
                    >
                      {chapter.indexLabel} · {chapter.categoryTag}
                    </span>
                  </div>
                  <h2
                    className="font-display font-bold text-white tracking-[-0.035em] leading-[1.02]"
                    style={{ fontSize: 'clamp(2.1rem, 5.4vw, 4.6rem)' }}
                  >
                    {chapter.headline}
                  </h2>
                  <p className="mt-3 sm:mt-4 text-[15px] sm:text-[18px] text-white/78 max-w-[44ch] leading-relaxed">
                    {chapter.subcopy}
                  </p>
                </div>

                {/* Live Dish Action Card linked to real CHEELA MenuItem */}
                {matchedDish && (
                  <div className="shrink-0 bg-[#0A0A0B]/70 backdrop-blur-xl border border-white/18 rounded-2xl p-4 sm:p-5 flex items-center gap-4 max-w-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                    <div className="min-w-0 text-left">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
                        Featured Dish
                      </p>
                      <p className="font-bold text-base text-white truncate mt-0.5">
                        {matchedDish.name}
                      </p>
                      <p className="text-sm font-bold text-[#FFD400] tabular-nums mt-0.5">
                        {priceLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenDetail(matchedDish, matchedDish.defaultVariantId)
                      }
                      className="shrink-0 h-11 px-4 rounded-full bg-white text-[#0A0A0B] hover:bg-[#FFD400] font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
                      <span>Order</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Right-Edge Apple-Style Chapter Progress Rail */}
        <nav
          aria-label="Counter showcase chapters"
          className="hidden md:flex flex-col items-center gap-3 absolute right-6 lg:right-8 top-1/2 -translate-y-1/2 z-30"
        >
          {CHAPTERS.map((chapter, idx) => {
            const active = activeChapterIdx === idx;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => scrollToProgress(chapter.targetMid)}
                aria-label={`Jump to ${chapter.categoryTag}`}
                title={chapter.categoryTag}
                className="group p-1.5 cursor-pointer focus:outline-none"
              >
                <span
                  className={`block w-1.5 rounded-full transition-all duration-400 ${active
                    ? 'h-7 bg-[#FFD400]'
                    : 'h-1.5 bg-white/30 group-hover:bg-white/70'
                    }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Bottom Hairline Scroll Progress */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 z-20"
        >
          <div
            className="h-full bg-[#FFD400]"
            style={{ width: `${Math.round(progressValue * 100)}%` }}
          />
        </div>
      </div>
    </section>
  );
};

