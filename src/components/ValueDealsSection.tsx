import React from 'react';
import { Plus, Check, Users } from 'lucide-react';
import { DealItem, PHOTO_ASSETS, VALUE_DEALS } from '../data/menuData';
import { formatPKR } from '../utils/whatsapp';
import { DishArtwork } from './Doodles';

interface ValueDealsSectionProps {
  deals?: DealItem[];
  onSelectDeal: (deal: DealItem) => void;
  recentlyAddedDealId?: string | null;
  layout?: 'compact' | 'expanded';
}

function getDealImage(deal: DealItem): string | undefined {
  if (deal.image) return deal.image;
  return PHOTO_ASSETS.deal_family;
}

export const ValueDealsSection: React.FC<ValueDealsSectionProps> = ({
  deals = VALUE_DEALS,
  onSelectDeal,
  recentlyAddedDealId = null,
  layout = 'compact',
}) => {
  return (
    <section
      id="value-deals"
      className={layout === 'compact' ? 'mt-14 scroll-mt-24' : 'mt-2'}
      aria-labelledby="value-deals-heading"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e0521f]">
            Special Deals · Value Combos
          </p>
          <h2
            id="value-deals-heading"
            className="font-display font-bold text-[1.95rem] sm:text-[2.35rem] leading-tight text-[#181412]"
          >
            Built for Cravings &amp; Sharing
          </h2>
          <p className="text-[13.5px] text-[#5c534d] max-w-xl">
            Hand-picked pizza &amp; sides bundles for solo meals, WE-BOX sharing, and family feasts in Faisalabad.
          </p>
        </div>
      </div>

      {/* Uniform 3-Column Glass Promotional Deal Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {deals.map((deal) => {
          const savings =
            deal.originalWorth > deal.price
              ? deal.originalWorth - deal.price
              : 0;
          const isAdded = recentlyAddedDealId === deal.id;
          const servingsLabel = deal.subtitle
            ? deal.subtitle.replace(/[()]/g, '')
            : '1 Person · Solo Combo';

          return (
            <article
              key={deal.id}
              className="group glass-card sketch-card-yellow flex flex-col justify-between h-full text-left"
            >
              <div>
                {/* Full-bleed 4:3 Photography */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/50 bg-[#efe4d4]">
                  <DishArtwork
                    image={getDealImage(deal)}
                    artKey={deal.artKey}
                    name={deal.title}
                    imagePosition={deal.imagePosition}
                    imageSurface={deal.imageSurface}
                    className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#181412]/85 via-[#181412]/38 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute top-3 left-3 bg-[#FFD400] text-[#111111] border-[1.5px] border-[#111111] text-[10px] font-black uppercase tracking-[0.12em] px-2.5 py-1 rounded-full leading-none shadow-[2px_2px_0px_#111111]">
                    Deal {deal.dealNumber}
                  </span>
                  {savings > 0 && (
                    <span className="absolute top-3 right-3 bg-[#5AA9E6] text-[#111111] border-[1.5px] border-[#111111] text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full leading-none tabular-nums shadow-[2px_2px_0px_#111111]">
                      Save {formatPKR(savings)}
                    </span>
                  )}
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="font-display font-bold text-xl leading-snug text-[#ffffff]">
                      {deal.title}
                    </h3>
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#fde68a] mt-0.5">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{servingsLabel}</span>
                    </p>
                  </div>
                </div>

                {/* Included Items */}
                <div className="p-4 pb-0">
                  <ul className="space-y-1.5 text-[13px] text-[#181412]/88">
                    {deal.itemsIncluded.map((line, i) => (
                      <li key={i} className="flex items-start gap-2 leading-snug">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#e0521f] mt-1.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Price Baseline & Order Action */}
              <div className="p-4 pt-4 mt-4 border-t border-white/55 flex items-end justify-between gap-3">
                <div className="space-y-0.5">
                  {savings > 0 && (
                    <p className="text-xs font-medium text-[#82766e] line-through tabular-nums">
                      {formatPKR(deal.originalWorth)}
                    </p>
                  )}
                  <p className="text-xl font-extrabold text-[#181412] tabular-nums leading-none">
                    {formatPKR(deal.price)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDeal(deal)}
                  className={`shrink-0 h-10 px-4 sm:px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isAdded ? 'btn-green' : 'btn-red'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2.8} />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" strokeWidth={2.6} />
                      <span>
                        {deal.pizzaSlots || deal.drinkSlot
                          ? 'Customize'
                          : 'Order Deal'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
