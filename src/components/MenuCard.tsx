import React, { useState } from 'react';
import { ShoppingBag, Plus, Minus, Check, Flame, Leaf, Users } from 'lucide-react';
import { ItemBadge, MenuItem } from '../data/menuData';
import { calculatePersonsPrice, getPricePerPerson } from '../utils/personsPricing';
import { formatPKR } from '../utils/whatsapp';
import { DishArtwork } from './Doodles';
import { StarburstPrice } from './CampaignAccents';
import { KineticButtonLabel, KineticPrice } from './KineticText';

interface MenuCardProps {
  item: MenuItem;
  cartQuantity?: number;
  getVariantCartQty?: (itemId: string, variantId: string) => number;
  onAddToCart: (
    item: MenuItem,
    variantId: string,
    quantity: number,
    selectedPersons?: number
  ) => void;
  onUpdateCartQuantity?: (item: MenuItem, variantId: string, delta: number) => void;
  onOpenDetail: (item: MenuItem, variantId: string) => void;
}

const BADGE_STYLES: Record<
  ItemBadge,
  { label: string; className: string }
> = {
  new: {
    label: 'New',
    className: 'bg-[#2563EB] text-white border-[#111111]',
  },
  hot: {
    label: 'Hot',
    className: 'bg-[#DC2626] text-white border-[#111111]',
  },
  best_seller: {
    label: 'Best Seller',
    className: 'bg-[#FFD400] text-[#111111] border-[#111111]',
  },
  vegetarian: {
    label: 'Vegetarian',
    className: 'bg-[#059669] text-white border-[#111111]',
  },
};

export const MenuCard: React.FC<MenuCardProps> = ({
  item,
  cartQuantity = 0,
  getVariantCartQty,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenDetail,
}) => {
  const personsConfig = item.personsPricing?.enabled ? item.personsPricing : null;
  const minPersons = personsConfig?.minPersons ?? 1;
  const maxPersons = personsConfig?.maxPersons ?? 6;

  const [selectedVariantId, setSelectedVariantId] = useState(
    item.defaultVariantId
  );
  // Always default to 1 person (never 2 persons)
  const [selectedPersons, setSelectedPersons] = useState<number>(
    Math.max(minPersons, Math.min(maxPersons, personsConfig?.defaultPersons ?? 1))
  );
  const [cardQty, setCardQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    item.variants.find((v) => v.id === selectedVariantId) || item.variants[0];

  const effectiveVariantId = personsConfig
    ? `persons-${selectedPersons}`
    : selectedVariant.id;

  const activePrice = personsConfig
    ? calculatePersonsPrice(personsConfig, selectedPersons)
    : selectedVariant.price;

  const perPersonRounded = personsConfig
    ? Math.round(getPricePerPerson(personsConfig))
    : null;

  const activeCartQty = getVariantCartQty
    ? getVariantCartQty(item.id, effectiveVariantId)
    : cartQuantity;

  const handleAdd = () => {
    if (personsConfig) {
      onAddToCart(item, effectiveVariantId, cardQty, selectedPersons);
      setCardQty(1);
    } else {
      onAddToCart(item, selectedVariant.id, 1);
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  const isSoldOut = item.available === false;
  const hasSale =
    !personsConfig &&
    typeof item.compareAtPrice === 'number' &&
    item.compareAtPrice > activePrice;

  const badges: ItemBadge[] = item.badges || [];

  return (
    <article
      className={`group glass-card flex flex-col justify-between h-full text-left ${
        isSoldOut ? 'opacity-65' : ''
      }`}
    >
      {/* Top: Vibrant 4:3 Food Photography + Badge Chips + Starburst Price Sticker */}
      <div>
        <div className="relative">
          <button
            type="button"
            onClick={() => onOpenDetail(item, selectedVariant.id)}
            className="relative block w-full aspect-[4/3] overflow-hidden bg-[#f4efe9] border-b-2 border-[#111111] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400]"
            aria-label={`View details for ${item.name}`}
          >
            <DishArtwork
              image={item.image}
              artKey={item.artKey}
              name={item.name}
              imagePosition={item.imagePosition}
              imageSurface={item.imageSurface}
              className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
            />

            {isSoldOut ? (
              <span className="absolute inset-0 bg-[#111111]/70 backdrop-blur-xs text-[#ffffff] text-xs font-black uppercase tracking-widest flex items-center justify-center">
                Sold Out
              </span>
            ) : badges.length > 0 ? (
              <div className="absolute top-2.5 left-2.5 right-2.5 flex flex-wrap gap-1.5 pointer-events-none">
                {badges.map((b) => {
                  const cfg = BADGE_STYLES[b];
                  if (!cfg) return null;
                  return (
                    <span
                      key={b}
                      className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.08em] px-2.5 py-1 rounded-full border-[1.5px] shadow-[2px_2px_0px_#111111] leading-none ${cfg.className}`}
                    >
                      {b === 'hot' && <Flame className="w-2.5 h-2.5 fill-current" />}
                      {b === 'vegetarian' && <Leaf className="w-2.5 h-2.5" />}
                      {cfg.label}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </button>

          {/* Iconic Yellow/Blue Starburst Price Sticker */}
          {!isSoldOut && (
            <div className="pointer-events-none absolute -bottom-7 right-3 z-10 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
              <StarburstPrice
                price={activePrice}
                label="Rs."
                size="sm"
                color={item.popular ? 'yellow' : 'blue'}
              />
            </div>
          )}
        </div>

        {/* Middle: Bold Helvetica Title, Description & Price */}
        <div className="p-4 pt-5 pb-0 space-y-2">
          <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-bold text-[#38332e] pr-16">
            <span>{item.prepTime}</span>
            {item.vegetarian && (
              <>
                <span aria-hidden="true" className="text-[#111111]/30">·</span>
                <span className="text-[#059669]">Veg</span>
              </>
            )}
            {item.spicyLevel ? (
              <>
                <span aria-hidden="true" className="text-[#111111]/30">·</span>
                <span
                  className="inline-flex items-center gap-0.5 text-[#DC2626]"
                  aria-label="Spicy"
                >
                  <Flame className="w-3 h-3 fill-[#DC2626]" />
                  <span>Hot</span>
                </span>
              </>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(item, selectedVariant.id)}
            className="block text-left group/title cursor-pointer focus:outline-none w-full"
          >
            <h3 className="font-black text-[1.08rem] leading-snug text-[#111111] group-hover/title:text-[#E0521F] transition-colors line-clamp-2">
              {item.name}
            </h3>
          </button>

          <p className="text-[12.5px] font-medium text-[#38332e] leading-relaxed line-clamp-2 min-h-[2.45rem]">
            {item.description}
          </p>

          {/* Prominent Animated Rs. Price Readout */}
          <div className="flex items-baseline justify-between gap-2 pt-0.5">
            <div className="flex items-baseline gap-2">
              <KineticPrice
                formattedPrice={formatPKR(activePrice)}
                className="text-[1.18rem] font-black text-[#111111]"
              />
              {hasSale && (
                <span className="text-xs font-bold line-through text-[#6b615a] tabular-nums">
                  {formatPKR(item.compareAtPrice!)}
                </span>
              )}
            </div>
            {personsConfig && perPersonRounded !== null && (
              <span className="text-[11px] font-bold text-[#5c534d] tabular-nums">
                {formatPKR(perPersonRounded)}/person
              </span>
            )}
          </div>

          {/* Dynamic Select Persons Control (Chinese Specialties: 1–6 Persons, Default 1) */}
          {personsConfig && (
            <div className="space-y-2 pt-1.5">
              <div className="flex items-center justify-between text-[10.5px] font-black uppercase tracking-wider text-[#5c534d]">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#E0521F]" />
                  <span>Select Persons</span>
                </span>
                <span className="text-[#111111] tabular-nums">
                  {selectedPersons === 1 ? '1 Person' : `${selectedPersons} Persons`}
                </span>
              </div>

              {/* [−] N Person(s) [+] Stepper */}
              <div className="flex items-center justify-between rounded-[14px] bg-[#fffdf5] border-[1.5px] border-[#111111] p-1 shadow-[2px_2px_0px_#111111]">
                <button
                  type="button"
                  disabled={selectedPersons <= minPersons}
                  onClick={() =>
                    setSelectedPersons((p) => Math.max(minPersons, p - 1))
                  }
                  aria-label={`Decrease persons for ${item.name}`}
                  className="w-8 h-8 rounded-[10px] bg-[#FFD400] hover:bg-[#111111] hover:text-[#FFD400] text-[#111111] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <Minus className="w-3.5 h-3.5" strokeWidth={3} />
                </button>
                <span className="text-xs font-black text-[#111111] tabular-nums select-none">
                  {selectedPersons === 1 ? '1 Person' : `${selectedPersons} Persons`}
                </span>
                <button
                  type="button"
                  disabled={selectedPersons >= maxPersons}
                  onClick={() =>
                    setSelectedPersons((p) => Math.min(maxPersons, p + 1))
                  }
                  aria-label={`Increase persons for ${item.name}`}
                  className="w-8 h-8 rounded-[10px] bg-[#FFD400] hover:bg-[#111111] hover:text-[#FFD400] text-[#111111] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                </button>
              </div>

              {/* Quick 1–6 Persons Chips */}
              <div className="grid grid-cols-6 gap-1">
                {Array.from(
                  { length: maxPersons - minPersons + 1 },
                  (_, idx) => minPersons + idx
                ).map((p) => {
                  const isSel = p === selectedPersons;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPersons(p)}
                      aria-pressed={isSel}
                      className={`h-7 rounded-lg text-[10.5px] font-black tabular-nums border transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[#111111] text-[#FFD400] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#111111]/20 hover:border-[#111111]'
                      }`}
                    >
                      {p}P
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Segmented Size Selector (Small / Medium / Large) */}
          {!personsConfig && item.variants.length > 1 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-[#5c534d]">
                <span>Select Size</span>
                <button
                  type="button"
                  onClick={() => onOpenDetail(item, selectedVariant.id)}
                  className="text-[#2563EB] hover:underline cursor-pointer"
                >
                  Customize Crust
                </button>
              </div>
              <div
                className={`grid gap-1.5 ${
                  item.variants.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {item.variants.map((variant) => {
                  const isSelected = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`rounded-[12px] px-1.5 py-2 min-h-[44px] flex flex-col items-center justify-center border-[1.5px] text-center min-w-0 transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'bg-[#111111] border-[#111111] text-[#FFD400] font-black shadow-[2px_2px_0px_#5AA9E6]'
                          : 'bg-[#fffdf5] border-[#111111]/25 text-[#111111] hover:border-[#111111] font-bold'
                      }`}
                    >
                      <span className="text-[11px] leading-tight truncate max-w-full">
                        {variant.shortLabel || variant.label}
                      </span>
                      <span className="text-[10px] tabular-nums opacity-90 leading-tight mt-0.5">
                        Rs. {variant.price.toLocaleString('en-PK')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Quantity selector & Add to Cart */}
      <div className="p-3.5 sm:p-4 pt-3.5 mt-3 border-t border-[#111111]/12 flex items-center gap-2">
        {isSoldOut ? (
          <button
            type="button"
            disabled
            className="w-full h-10 px-4 rounded-full text-xs font-black uppercase tracking-wide bg-[#e5e7eb] text-[#6b615a] border border-[#d1d5db] cursor-not-allowed"
          >
            Sold Out
          </button>
        ) : personsConfig ? (
          <>
            {/* Independent Order Quantity Stepper (− / qty / +) */}
            <div
              className="h-10 rounded-full bg-[#fffdf5] border-[1.5px] border-[#111111] flex items-center px-1 shrink-0"
              aria-label={`Order quantity for ${item.name}`}
            >
              <button
                type="button"
                onClick={() => setCardQty((q) => Math.max(1, q - 1))}
                aria-label={`Decrease order quantity for ${item.name}`}
                className="w-7 h-7 rounded-full hover:bg-[#FFD400] text-[#111111] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={3} />
              </button>
              <span className="text-xs font-black text-[#111111] tabular-nums px-2 select-none">
                {cardQty}
              </span>
              <button
                type="button"
                onClick={() => setCardQty((q) => Math.min(20, q + 1))}
                aria-label={`Increase order quantity for ${item.name}`}
                className="w-7 h-7 rounded-full hover:bg-[#FFD400] text-[#111111] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={3} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`group/btn flex-1 h-10 px-3 rounded-full text-[12px] font-black uppercase tracking-wide inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                justAdded ? 'btn-green' : 'btn-yellow-pop'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={3} />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <KineticButtonLabel
                    label={activeCartQty > 0 ? `Add (${activeCartQty})` : 'Add to Cart'}
                  />
                </>
              )}
            </button>
          </>
        ) : activeCartQty > 0 && onUpdateCartQuantity ? (
          <div
            className="w-full h-10 rounded-full bg-[#111111] text-[#FFD400] border-[1.5px] border-[#111111] shadow-[2px_3px_0px_#5AA9E6] flex items-center justify-between px-1.5"
            aria-label={`Quantity controls for ${item.name}`}
          >
            <button
              type="button"
              onClick={() => onUpdateCartQuantity(item, effectiveVariantId, -1)}
              className="w-8 h-8 rounded-full bg-[#FFD400] text-[#111111] hover:bg-white flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={`Decrease quantity of ${item.name}`}
            >
              <Minus className="w-4 h-4" strokeWidth={3} />
            </button>
            <span className="text-sm font-black tabular-nums select-none px-2">
              {activeCartQty} in cart
            </span>
            <button
              type="button"
              onClick={() => onUpdateCartQuantity(item, effectiveVariantId, 1)}
              className="w-8 h-8 rounded-full bg-[#FFD400] text-[#111111] hover:bg-white flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={`Increase quantity of ${item.name}`}
            >
              <Plus className="w-4 h-4" strokeWidth={3} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className={`group/btn w-full h-10 px-4 rounded-full text-[12.5px] font-black uppercase tracking-wide inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
              justAdded ? 'btn-green' : 'btn-yellow-pop'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" strokeWidth={3} />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={2.5} />
                <KineticButtonLabel label="Add" />
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
};
