import React, { useMemo, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { MenuItem, PHOTO_ASSETS } from '../../data/menuData';

interface CinematicCraftShowcaseProps {
  menuItems: MenuItem[];
  onOpenDetail: (item: MenuItem, variantId?: string) => void;
}

const STATEMENT_LINES = [
  'Hand-stretched dough.',
  'High-flame Asian wok.',
  'Molten Italian comfort.',
];

interface ParallaxTile {
  dishId: string;
  eyebrow: string;
  fallbackTitle: string;
  fallbackImg: string;
}

const PARALLAX_TILES: ParallaxTile[] = [
  {
    dishId: 'four-cheese',
    eyebrow: 'Stone-Baked Stretch',
    fallbackTitle: 'Four Cheese',
    fallbackImg: PHOTO_ASSETS.hero_pizza,
  },
  {
    dishId: 'malai-melt',
    eyebrow: 'Desi Fusion Craft',
    fallbackTitle: 'Malai Melt',
    fallbackImg: PHOTO_ASSETS.pizza_malai,
  },
  {
    dishId: 'lava-cake-1-pc',
    eyebrow: 'Molten Finale',
    fallbackTitle: 'Lava Cake, 1 pc',
    fallbackImg: PHOTO_ASSETS.dessert_lava,
  },
];

function minPriceLabel(item?: MenuItem): string {
  if (!item || !item.variants.length) return '';
  const min = Math.min(...item.variants.map((v) => v.price));
  return item.variants.length > 1
    ? `From Rs. ${min.toLocaleString('en-PK')}`
    : `Rs. ${min.toLocaleString('en-PK')}`;
}

export const CinematicCraftShowcase: React.FC<CinematicCraftShowcaseProps> = ({
  menuItems,
  onOpenDetail,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // GPU-only parallax & subtle cinematic zoom transforms
  const leftY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [56, -64]);
  const centerScale = useTransform(
    scrollYProgress,
    [0.1, 0.55, 0.95],
    prefersReduced ? [1, 1, 1] : [0.94, 1.04, 0.98]
  );
  const rightY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-48, 68]);

  const resolvedTiles = useMemo(() => {
    const byId = new Map(menuItems.map((i) => [i.id, i]));
    return PARALLAX_TILES.map((t) => ({
      ...t,
      item: byId.get(t.dishId),
    }));
  }, [menuItems]);

  const leftTile = resolvedTiles[0];
  const centerTile = resolvedTiles[1];
  const rightTile = resolvedTiles[2];

  return (
    <section
      ref={sectionRef}
      aria-label="Cheela Culinary Craft & Parallax Showcase"
      className="relative w-full bg-[#FFFFFF] text-[#0A0A0B] overflow-hidden py-24 sm:py-32 lg:py-40"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-10">
        {/* Oversized Apple-Style Staggered Text Reveal */}
        <div className="max-w-4xl mb-16 sm:mb-24">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-xs font-bold uppercase tracking-[0.24em] text-[#E8451E] mb-5"
          >
            CHEELA — FUSION OF TASTE
          </motion.p>

          <div className="space-y-1 sm:space-y-2">
            {STATEMENT_LINES.map((line, i) => (
              <div key={line} className="overflow-hidden">
                <motion.h2
                  initial={prefersReduced ? false : { opacity: 0, y: '100%' }}
                  whileInView={{ opacity: 1, y: '0%' }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{
                    duration: 0.85,
                    delay: i * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-display font-black tracking-[-0.045em] leading-[0.98]"
                  style={{
                    fontSize: 'clamp(2.35rem, 6.2vw, 5.4rem)',
                    color: i === 2 ? '#0066FF' : '#0A0A0B',
                  }}
                >
                  {line}
                </motion.h2>
              </div>
            ))}
          </div>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.75, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 text-[16px] sm:text-[19px] text-[#3f3a36] max-w-2xl leading-relaxed"
          >
            Every crust is fermented fresh daily, every sauce is balanced in-house, and every order
            leaves our Faisalabad kitchen steaming hot — for Dine In, Takeaway, or Home Delivery.
          </motion.p>
        </div>

        {/* Layered 3-Column Cinematic Parallax Photography */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Floating Parallax Frame */}
          <motion.button
            type="button"
            style={{ y: leftY }}
            onClick={() =>
              leftTile.item &&
              onOpenDetail(leftTile.item, leftTile.item.defaultVariantId)
            }
            className="md:col-span-4 group text-left rounded-[28px] overflow-hidden bg-[#0A0A0B] shadow-[0_24px_60px_rgba(10,10,11,0.14)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] will-change-transform"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={leftTile.item?.image || leftTile.fallbackImg}
                alt={leftTile.item?.name || leftTile.fallbackTitle}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD400]">
                    {leftTile.eyebrow}
                  </p>
                  <p className="font-display font-bold text-xl mt-0.5">
                    {leftTile.item?.name || leftTile.fallbackTitle}
                  </p>
                  <p className="text-sm font-semibold text-white/80 tabular-nums mt-0.5">
                    {minPriceLabel(leftTile.item)}
                  </p>
                </div>
                <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </motion.button>

          {/* Center Hero Zoom-In Frame */}
          <motion.button
            type="button"
            style={{ scale: centerScale }}
            onClick={() =>
              centerTile.item &&
              onOpenDetail(centerTile.item, centerTile.item.defaultVariantId)
            }
            className="md:col-span-4 group text-left rounded-[32px] overflow-hidden bg-[#0A0A0B] shadow-[0_30px_80px_rgba(10,10,11,0.2)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] will-change-transform"
          >
            <div className="relative aspect-[4/5.2] overflow-hidden">
              <img
                src={centerTile.item?.image || centerTile.fallbackImg}
                alt={centerTile.item?.name || centerTile.fallbackTitle}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5AA9E6]">
                    {centerTile.eyebrow}
                  </p>
                  <p className="font-display font-bold text-2xl mt-0.5">
                    {centerTile.item?.name || centerTile.fallbackTitle}
                  </p>
                  <p className="text-sm font-semibold text-white/80 tabular-nums mt-0.5">
                    {minPriceLabel(centerTile.item)}
                  </p>
                </div>
                <span className="w-10 h-10 rounded-full bg-[#FFD400] text-[#0A0A0B] flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                </span>
              </div>
            </div>
          </motion.button>

          {/* Right Counter-Parallax Frame */}
          <motion.button
            type="button"
            style={{ y: rightY }}
            onClick={() =>
              rightTile.item &&
              onOpenDetail(rightTile.item, rightTile.item.defaultVariantId)
            }
            className="md:col-span-4 group text-left rounded-[28px] overflow-hidden bg-[#0A0A0B] shadow-[0_24px_60px_rgba(10,10,11,0.14)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] will-change-transform"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={rightTile.item?.image || rightTile.fallbackImg}
                alt={rightTile.item?.name || rightTile.fallbackTitle}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E8451E]">
                    {rightTile.eyebrow}
                  </p>
                  <p className="font-display font-bold text-xl mt-0.5">
                    {rightTile.item?.name || rightTile.fallbackTitle}
                  </p>
                  <p className="text-sm font-semibold text-white/80 tabular-nums mt-0.5">
                    {minPriceLabel(rightTile.item)}
                  </p>
                </div>
                <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </motion.button>
        </div>
      </div>
    </section>
  );
};
