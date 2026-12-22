import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Flame, Plus, Sparkles } from 'lucide-react';
import { MenuItem, PHOTO_ASSETS } from '../../data/menuData';

interface StickyDishStoryProps {
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem, variantId: string, qty: number) => void;
  onOpenDetail: (item: MenuItem, variantId?: string) => void;
}

interface StoryBeat {
  id: string;
  dishId: string;
  chapterLabel: string;
  headline: string;
  story: string;
  themeBg: string;
  themeText: string;
  themeMuted: string;
  accentBg: string;
  accentText: string;
  pillBorder: string;
  fallbackImage: string;
}

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'story-alfredo',
    dishId: 'creamy-chicken-alfredo-pasta',
    chapterLabel: 'Chapter 01 · Signature Pasta',
    headline: 'Velvety garlic cream. Char-grilled perfection.',
    story:
      'Penne folded through rich roasted-garlic parmesan cream with tender grilled chicken and cracked black pepper — baked until bubbling at the edges.',
    themeBg: '#FFD400',
    themeText: '#0A0A0B',
    themeMuted: 'rgba(10, 10, 11, 0.72)',
    accentBg: '#0A0A0B',
    accentText: '#FFD400',
    pillBorder: 'rgba(10, 10, 11, 0.18)',
    fallbackImage: PHOTO_ASSETS.pasta_alfredo,
  },
  {
    id: 'story-pepperoni',
    dishId: 'pepperoni-passion',
    chapterLabel: 'Chapter 02 · Premium Pizza',
    headline: 'Double pepperoni. Stretched mozzarella.',
    story:
      'Hand-tossed dough layered with crisp beef pepperoni that cups and crisps in high heat, locking in molten mozzarella in every single slice.',
    themeBg: '#0066FF',
    themeText: '#FFFFFF',
    themeMuted: 'rgba(255, 255, 255, 0.80)',
    accentBg: '#FFD400',
    accentText: '#0A0A0B',
    pillBorder: 'rgba(255, 255, 255, 0.24)',
    fallbackImage: PHOTO_ASSETS.pizza_pepperoni,
  },
  {
    id: 'story-meltz',
    dishId: 'meltz-alfredo',
    chapterLabel: 'Chapter 03 · Crispy Meltz',
    headline: 'Crisp on the fold. Molten inside.',
    story:
      'Our thin-crust golden pocket baked to a shattering crunch, packed edge-to-edge with creamy Alfredo chicken, melted cheese, and house dipping sauce.',
    themeBg: '#E8451E',
    themeText: '#FFFFFF',
    themeMuted: 'rgba(255, 255, 255, 0.82)',
    accentBg: '#FFFFFF',
    accentText: '#0A0A0B',
    pillBorder: 'rgba(255, 255, 255, 0.26)',
    fallbackImage: PHOTO_ASSETS.meltz_fold,
  },
  {
    id: 'story-wings',
    dishId: '6-pcs-chicken-wings',
    chapterLabel: 'Chapter 04 · Chicken Corner',
    headline: 'Smoky glaze. Crisp finish.',
    story:
      'Oven-roasted chicken wings coated in Cheela’s bold spiced glaze — juicy inside, caramelized outside, built to share around the table.',
    themeBg: '#0A0A0B',
    themeText: '#FFFFFF',
    themeMuted: 'rgba(255, 255, 255, 0.72)',
    accentBg: '#FFD400',
    accentText: '#0A0A0B',
    pillBorder: 'rgba(255, 255, 255, 0.18)',
    fallbackImage: PHOTO_ASSETS.starter_wings,
  },
];

function getPriceDisplay(item?: MenuItem): string {
  if (!item || !item.variants.length) return '';
  const prices = item.variants.map((v) => v.price);
  const min = Math.min(...prices);
  return item.variants.length > 1
    ? `From Rs. ${min.toLocaleString('en-PK')}`
    : `Rs. ${min.toLocaleString('en-PK')}`;
}

export const StickyDishStory: React.FC<StickyDishStoryProps> = ({
  menuItems,
  onAddToCart,
  onOpenDetail,
}) => {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const resolvedBeats = useMemo(() => {
    const byId = new Map(menuItems.map((i) => [i.id, i]));
    return STORY_BEATS.map((beat) => ({
      ...beat,
      item: byId.get(beat.dishId),
    }));
  }, [menuItems]);

  useEffect(() => {
    const nodes = stepRefs.current.filter((n): n is HTMLDivElement => Boolean(n));
    if (nodes.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIndex);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      {
        rootMargin: '-38% 0px -38% 0px',
        threshold: 0.05,
      }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const currentBeat = resolvedBeats[activeIndex] || resolvedBeats[0];

  return (
    <section
      aria-label="Signature Dish Storytelling"
      className="relative w-full transition-colors duration-700 ease-out"
      style={{
        backgroundColor: currentBeat.themeBg,
        color: currentBeat.themeText,
      }}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-10 py-16 sm:py-24 lg:py-28">
        {/* Section Intro Header */}
        <div className="max-w-3xl mb-12 lg:mb-16">
          <p
            className="text-xs font-bold uppercase tracking-[0.22em] mb-3 transition-colors duration-500"
            style={{ color: currentBeat.themeMuted }}
          >
            Crafted To Order · Scroll Each Chapter
          </p>
          <h2
            className="font-display font-black tracking-[-0.04em] leading-[0.96]"
            style={{ fontSize: 'clamp(2.4rem, 5.8vw, 4.75rem)' }}
          >
            Four icons. One unmistakable kitchen.
          </h2>
        </div>

        {/* Sticky Split Storytelling Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Scrolling Narrative Beats */}
          <div className="lg:col-span-5 space-y-12 lg:space-y-0">
            {resolvedBeats.map((beat, idx) => {
              const isActive = idx === activeIndex;
              const dish = beat.item;
              const priceText = getPriceDisplay(dish);

              return (
                <div
                  key={beat.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  data-step-index={idx}
                  className={`lg:min-h-[76vh] flex flex-col justify-center transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-85 lg:opacity-35'
                    }`}
                >
                  {/* Mobile Inline Dish Image */}
                  <div className="lg:hidden mb-6 rounded-[24px] overflow-hidden aspect-[4/3] shadow-[0_20px_50px_rgba(0,0,0,0.22)]">
                    <img
                      src={dish?.image || beat.fallbackImage}
                      alt={dish?.name || beat.headline}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div
                    className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] mb-5 border"
                    style={{
                      borderColor: currentBeat.pillBorder,
                      color: currentBeat.themeText,
                    }}
                  >
                    {idx === 1 ? (
                      <Flame className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{beat.chapterLabel}</span>
                  </div>

                  <h3
                    className="font-display font-black tracking-[-0.035em] leading-[1.02]"
                    style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3.1rem)' }}
                  >
                    {beat.headline}
                  </h3>

                  <p
                    className="mt-4 text-[15.5px] sm:text-[17px] leading-relaxed max-w-[44ch]"
                    style={{ color: currentBeat.themeMuted }}
                  >
                    {beat.story}
                  </p>

                  {dish && (
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <div className="pr-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-70">
                          {dish.name}
                        </p>
                        <p className="text-xl font-black tabular-nums tracking-tight">
                          {priceText}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onAddToCart(dish, dish.defaultVariantId, 1)
                        }
                        className="h-11 px-5 rounded-full font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-transform hover:scale-[1.03] cursor-pointer shadow-md"
                        style={{
                          backgroundColor: currentBeat.accentBg,
                          color: currentBeat.accentText,
                        }}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.6} />
                        <span>Add to Order</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDetail(dish, dish.defaultVariantId)}
                        className="h-11 px-4 rounded-full font-semibold text-xs inline-flex items-center gap-1.5 border transition-opacity hover:opacity-80 cursor-pointer"
                        style={{
                          borderColor: currentBeat.pillBorder,
                          color: currentBeat.themeText,
                        }}
                      >
                        <span>Customize</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* RIGHT: Sticky Layered Food Photography Stage (Desktop) */}
          <div className="hidden lg:block lg:col-span-7 sticky top-24">
            <div className="relative w-full aspect-[4/3.6] max-h-[76vh] rounded-[34px] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.32)] bg-[#111111]">
              {resolvedBeats.map((beat, idx) => {
                const isActive = idx === activeIndex;
                const imgSrc = beat.item?.image || beat.fallbackImage;
                return (
                  <motion.div
                    key={beat.id}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: prefersReduced ? 1 : isActive ? 1.0 : 1.09,
                    }}
                    transition={{
                      opacity: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                      scale: { duration: 1.15, ease: [0.16, 1, 0.3, 1] },
                    }}
                    className="absolute inset-0 will-change-transform"
                    style={{ zIndex: isActive ? 2 : 1 }}
                  >
                    <img
                      src={imgSrc}
                      alt={beat.item?.name || beat.headline}
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15"
                    />
                  </motion.div>
                );
              })}

              {/* Floating Caption Overlay on Sticky Photograph */}
              <div className="absolute bottom-0 inset-x-0 z-10 p-7 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400]">
                    {currentBeat.chapterLabel}
                  </p>
                  <p className="font-display font-bold text-2xl tracking-tight mt-1">
                    {currentBeat.item?.name || currentBeat.headline}
                  </p>
                </div>

                {/* Chapter Indicator Dots */}
                <div className="flex items-center gap-2 shrink-0">
                  {resolvedBeats.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setActiveIndex(i);
                        stepRefs.current[i]?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        });
                      }}
                      aria-label={`View ${b.item?.name || b.chapterLabel}`}
                      className={`h-2 rounded-full transition-all duration-400 cursor-pointer ${i === activeIndex
                        ? 'w-7 bg-[#FFD400]'
                        : 'w-2 bg-white/40 hover:bg-white/75'
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

