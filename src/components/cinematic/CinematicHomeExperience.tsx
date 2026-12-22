import React from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import {
  CategoryId,
  DealItem,
  MenuItem,
} from '../../data/menuData';
import { CinematicFrameStage } from './CinematicFrameStage';
import { StickyDishStory } from './StickyDishStory';
import { CinematicCraftShowcase } from './CinematicCraftShowcase';
import { HorizontalProductReel } from './HorizontalProductReel';

interface CinematicHomeExperienceProps {
  menuItems: MenuItem[];
  deals: DealItem[];
  recentlyAddedDealId: string | null;
  onAddToCart: (item: MenuItem, variantId: string, qty: number) => void;
  onOpenDetail: (item: MenuItem, variantId?: string) => void;
  onSelectDeal: (deal: DealItem) => void;
  onSelectCategory: (cat: CategoryId) => void;
  onViewFullMenu: () => void;
  onOrderWhatsApp: () => void;
}

export const CinematicHomeExperience: React.FC<CinematicHomeExperienceProps> = ({
  menuItems,
  deals,
  recentlyAddedDealId,
  onAddToCart,
  onOpenDetail,
  onSelectDeal,
  onViewFullMenu,
  onOrderWhatsApp,
}) => {
  return (
    <div className="w-full">
      {/* 1. Full-Screen 75-Frame Kitchen Counter Scroll Cinema (Obsidian Black) */}
      <CinematicFrameStage
        menuItems={menuItems}
        onOpenDetail={onOpenDetail}
        onExploreMenu={onViewFullMenu}
        onOrderWhatsApp={onOrderWhatsApp}
      />

      {/* 2. Sticky Image Storytelling with Dynamic Background Transitions (Yellow → Electric Blue → Orange-Red → Black) */}
      <StickyDishStory
        menuItems={menuItems}
        onAddToCart={onAddToCart}
        onOpenDetail={onOpenDetail}
      />

      {/* 3. Animated Oversized Typography + Layered Parallax Photography (Apple Gallery White) */}
      <CinematicCraftShowcase
        menuItems={menuItems}
        onOpenDetail={onOpenDetail}
      />

      {/* 4. Horizontal Product Storytelling Reel (Soft Studio Grey → White) */}
      <HorizontalProductReel
        menuItems={menuItems}
        onAddToCart={onAddToCart}
        onOpenDetail={onOpenDetail}
        onViewFullMenu={onViewFullMenu}
      />

      {/* 5. Signature Orange-Red Value Deals Chapter (Dynamic Band Transition) */}
      <section
        id="value-deals"
        aria-labelledby="cinematic-deals-heading"
        className="relative w-full bg-[#E8451E] text-white py-20 sm:py-28 scroll-mt-20"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl text-left">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFD400] mb-3 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sharing Bundles · Honest PKR Value</span>
              </p>
              <h2
                id="cinematic-deals-heading"
                className="font-display font-black tracking-[-0.04em] leading-[0.98]"
                style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.4rem)' }}
              >
                Built for the whole table.
              </h2>
            </div>

            <button
              type="button"
              onClick={onViewFullMenu}
              className="h-12 px-6 rounded-full bg-[#FFD400] text-[#0A0A0B] hover:bg-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>See Full Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {deals.map((deal) => {
              const justAdded = recentlyAddedDealId === deal.id;
              return (
                <article
                  key={deal.id}
                  className="rounded-[28px] bg-[#0A0A0B] text-white border border-white/12 overflow-hidden flex flex-col justify-between shadow-[0_24px_60px_rgba(0,0,0,0.28)] group"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#18181b]">
                      <img
                        src={deal.image}
                        alt={deal.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                      />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#FFD400] text-[#0A0A0B] text-[10.5px] font-black uppercase tracking-wider">
                        Deal {deal.dealNumber}
                      </span>
                    </div>

                    <div className="p-6 text-left">
                      <h3 className="font-display font-bold text-2xl tracking-tight">
                        {deal.title}
                      </h3>
                      {deal.subtitle && (
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFD400] mt-1">
                          {deal.subtitle}
                        </p>
                      )}
                      <p className="mt-3 text-sm text-white/75 leading-relaxed">
                        {deal.description}
                      </p>

                      <ul className="mt-4 space-y-1.5 text-xs text-white/85">
                        {deal.itemsIncluded.map((line) => (
                          <li key={line} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD400] shrink-0" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-white/55">
                        Bundle Price
                      </p>
                      <p className="text-2xl font-black text-[#FFD400] tabular-nums">
                        Rs. {deal.price.toLocaleString('en-PK')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectDeal(deal)}
                      className={`h-11 px-5 rounded-full font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        justAdded
                          ? 'bg-[#16a34a] text-white'
                          : 'bg-white text-[#0A0A0B] hover:bg-[#FFD400]'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4" strokeWidth={2.8} />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <span>{deal.pizzaSlots ? 'Customize' : 'Order Deal'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
