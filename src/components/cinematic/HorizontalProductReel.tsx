import React, { useMemo, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Plus } from 'lucide-react';
import { MenuItem } from '../../data/menuData';

interface HorizontalProductReelProps {
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem, variantId: string, qty: number) => void;
  onOpenDetail: (item: MenuItem, variantId?: string) => void;
  onViewFullMenu: () => void;
}

const FEATURED_REEL_IDS = [
  'creamy-chicken-alfredo-pasta',
  'tex-mex',
  'pepperoni-passion',
  'malai-melt',
  'meltz-smokey-chicken-tikka',
  '6-pcs-chicken-wings',
  'potato-wedges',
  'lava-cake-1-pc',
];

function formatStartingPrice(item: MenuItem): string {
  const min = Math.min(...item.variants.map((v) => v.price));
  return item.variants.length > 1
    ? `From Rs. ${min.toLocaleString('en-PK')}`
    : `Rs. ${min.toLocaleString('en-PK')}`;
}

export const HorizontalProductReel: React.FC<HorizontalProductReelProps> = ({
  menuItems,
  onAddToCart,
  onOpenDetail,
  onViewFullMenu,
}) => {
  const trackRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const reelItems = useMemo(() => {
    const byId = new Map(menuItems.map((item) => [item.id, item]));
    const picked = FEATURED_REEL_IDS.map((id) => byId.get(id)).filter(
      (i): i is MenuItem => Boolean(i)
    );
    return picked.length >= 6 ? picked : menuItems.slice(0, 8);
  }, [menuItems]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Smoothly glides the product cards horizontally across the sticky viewport on desktop
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ['0%', '0%'] : ['0%', '-62%']
  );

  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  return (
    <section
      ref={trackRef}
      aria-label="Horizontal Product Storytelling"
      className="relative w-full bg-[#F5F5F7] text-[#0A0A0B] lg:h-[290vh]"
    >
      <div className="lg:sticky lg:top-0 lg:h-[100svh] flex flex-col justify-center overflow-hidden py-20 lg:py-0">
        {/* Header Row */}
        <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 md:px-10 mb-8 lg:mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="text-left">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0066FF] mb-2">
              Signature Lineup · Scroll Horizontally
            </p>
            <h2
              className="font-display font-black tracking-[-0.04em] leading-[0.98] text-[#0A0A0B]"
              style={{ fontSize: 'clamp(2.1rem, 4.8vw, 4rem)' }}
            >
              Every dish. Built to crave.
            </h2>
          </div>

          <button
            type="button"
            onClick={onViewFullMenu}
            className="h-11 px-5 rounded-full bg-[#0A0A0B] text-white hover:bg-[#E8451E] font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Browse All {menuItems.length} Items</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Scroll-Linked Horizontal Track */}
        <div className="hidden lg:block w-full pl-[max(2.5rem,calc((100vw-1280px)/2+2.5rem))]">
          <motion.div
            style={{ x }}
            className="flex items-stretch gap-6 will-change-transform pr-24"
          >
            {reelItems.map((item, idx) => (
              <article
                key={item.id}
                className="w-[340px] xl:w-[370px] shrink-0 rounded-[28px] bg-white border border-black/8 shadow-[0_18px_48px_rgba(10,10,11,0.08)] overflow-hidden flex flex-col group"
              >
                <button
                  type="button"
                  onClick={() => onOpenDetail(item, item.defaultVariantId)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#111111] cursor-pointer text-left focus:outline-none"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-107"
                  />
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#0A0A0B]/75 backdrop-blur-md text-white text-[10.5px] font-bold uppercase tracking-[0.14em]">
                    0{idx + 1}
                  </span>
                  {item.badge && (
                    <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-[#FFD400] text-[#0A0A0B] text-[10.5px] font-black uppercase tracking-wider">
                      {item.badge}
                    </span>
                  )}
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4 text-left">
                  <div>
                    <h3 className="font-display font-bold text-xl text-[#0A0A0B] tracking-tight leading-snug">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-[13.5px] text-[#5c534d] leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-black/8 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b615a]">
                        Price
                      </p>
                      <p className="text-lg font-black text-[#0A0A0B] tabular-nums">
                        {formatStartingPrice(item)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart(item, item.defaultVariantId, 1)}
                      className="h-10 px-4 rounded-full bg-[#0A0A0B] hover:bg-[#FFD400] text-white hover:text-[#0A0A0B] font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </motion.div>
        </div>

        {/* Mobile / Tablet Native Snap Horizontal Carousel */}
        <div className="lg:hidden flex items-stretch gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory px-5 sm:px-8 pb-2">
          {reelItems.map((item, idx) => (
            <article
              key={item.id}
              className="w-[290px] sm:w-[320px] shrink-0 snap-start rounded-[24px] bg-white border border-black/10 shadow-[0_14px_34px_rgba(10,10,11,0.08)] overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onOpenDetail(item, item.defaultVariantId)}
                className="relative aspect-[4/3] w-full overflow-hidden bg-[#111111] cursor-pointer text-left"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#0A0A0B]/75 text-white text-[10px] font-bold">
                  0{idx + 1}
                </span>
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3 text-left">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#0A0A0B] leading-snug">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#5c534d] leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-black/8 flex items-center justify-between">
                  <span className="font-black text-base text-[#0A0A0B] tabular-nums">
                    {formatStartingPrice(item)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item, item.defaultVariantId, 1)}
                    className="h-9 px-3.5 rounded-full bg-[#0A0A0B] text-white font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2.6} />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop Hairline Horizontal Progress Bar */}
        <div className="hidden lg:block max-w-[1280px] w-full mx-auto px-10 mt-10">
          <div className="h-[3px] w-full rounded-full bg-black/10 overflow-hidden">
            <motion.div
              style={{ scaleX: progressScaleX, transformOrigin: '0% 50%' }}
              className="h-full w-full bg-[#0A0A0B] rounded-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
