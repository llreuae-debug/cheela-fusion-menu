import React, { useEffect } from 'react';
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  CreditCard,
  X,
  Bike,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { CartItem, OrderType } from '../data/menuData';
import {
  formatPKR,
  getItemLineTotal,
  calculateOrderTotals,
} from '../utils/whatsapp';
import { DishArtwork } from './Doodles';

interface CartContentProps {
  items: CartItem[];
  orderType: OrderType;
  tableLabel?: string;
  kitchenNote: string;
  onChangeKitchenNote: (note: string) => void;
  onChangeTable?: () => void;
  onChangeOrderType: (type: OrderType) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onWhatsAppCheckout: () => void;
  onOnlineCheckout: () => void;
  onClearCart: () => void;
  onClose?: () => void;
  isDrawer?: boolean;
}

const CartInner: React.FC<CartContentProps> = ({
  items,
  orderType,
  tableLabel,
  kitchenNote,
  onChangeKitchenNote,
  onChangeTable,
  onChangeOrderType,
  onUpdateQty,
  onRemoveItem,
  onWhatsAppCheckout,
  onOnlineCheckout,
  onClearCart,
  onClose,
  isDrawer = false,
}) => {
  const { subtotal, deliveryCharge, total, count } = calculateOrderTotals(
    items,
    orderType
  );

  const formattedTableLabel = tableLabel
    ? /^table\b/i.test(tableLabel.trim())
      ? tableLabel.trim()
      : `Table: ${tableLabel.trim()}`
    : '';

  return (
    <div
      className={`flex flex-col bg-white/90 backdrop-blur-xl border border-white/80 ${
        isDrawer
          ? 'h-full max-h-full min-h-0 overflow-hidden rounded-t-[26px] lg:rounded-none border-b-0 shadow-[0_-12px_36px_rgba(24,20,18,0.18)]'
          : 'rounded-[24px] overflow-hidden shadow-[0_16px_48px_rgba(24,20,18,0.14),inset_0_1px_0_rgba(255,255,255,0.9)]'
      }`}
    >
      {/* Mobile Bottom Sheet Grab Handle */}
      {isDrawer && (
        <div className="pt-2.5 pb-1 flex justify-center shrink-0 lg:hidden" aria-hidden="true">
          <span className="w-11 h-1 rounded-full bg-[#181412]/25" />
        </div>
      )}

      {/* Header */}
      <div
        className={`px-5 ${
          isDrawer ? 'py-3' : 'py-4'
        } shrink-0 flex items-center justify-between border-b border-[#e8dfd3] bg-[#ffffff]/80`}
      >
        <div className="flex items-center gap-2.5 text-[#111111]">
          <div className="w-9 h-9 rounded-full bg-[#111111] text-[#ffffff] flex items-center justify-center shrink-0 shadow-xs">
            <ShoppingCart className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <h2 className="font-bold text-[1.08rem] tracking-[-0.02em] tabular-nums leading-none text-[#111111]">
            Your Order ({count})
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs font-semibold text-[#4a413b] hover:text-[#c64112] underline underline-offset-2 cursor-pointer transition-colors"
            >
              Clear
            </button>
          )}
          {isDrawer && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#f4efe9] hover:bg-[#e8dfd3] border border-[#dcd2c6] flex items-center justify-center text-[#111111] cursor-pointer transition-colors"
              aria-label="Close cart"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Order Type Toggle */}
      <div className={`px-5 ${isDrawer ? 'pt-3 pb-2' : 'pt-3.5 pb-2'} shrink-0 bg-[#ffffff]/60`}>
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#f0eae2] rounded-full border border-[#dfd6ca]">
          {[
            { id: 'delivery' as OrderType, label: 'Delivery', icon: Bike },
            { id: 'takeaway' as OrderType, label: 'Takeaway', icon: ShoppingBag },
            { id: 'dine-in' as OrderType, label: 'Dine In', icon: Utensils },
          ].map((opt) => {
            const active = orderType === opt.id;
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeOrderType(opt.id)}
                className={`min-h-[36px] py-1.5 px-1.5 rounded-full text-[12px] flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-[#ffffff] font-semibold shadow-sm'
                    : 'text-[#2c2521] hover:text-[#111111] hover:bg-white/60 font-medium'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {orderType === 'dine-in' && (
          <div className="mt-2.5 rounded-[12px] bg-[#fff4ed] border border-[#e0521f]/35 px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#111111] truncate">
              {formattedTableLabel || 'No table selected yet'}
            </span>
            {onChangeTable && (
              <button
                type="button"
                onClick={onChangeTable}
                className="text-[11.5px] font-bold text-[#c64112] underline hover:text-[#111111] shrink-0 cursor-pointer"
              >
                {tableLabel ? 'Change' : 'Pick Table'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Items List — Clean Aligned Rows with High-Contrast Readable Text */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-1 divide-y divide-[#e8dfd3] bg-[#ffffff]/65 ${
          isDrawer ? '' : 'max-h-[350px]'
        }`}
      >
        {items.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#f4efe9] border border-[#e2d8cc] flex items-center justify-center mb-3">
              <ShoppingCart className="w-6 h-6 text-[#e0521f]" />
            </div>
            <p className="font-bold text-lg text-[#111111]">
              Your tray is empty!
            </p>
            <p className="text-[13px] text-[#4a413b] mt-1 max-w-[220px] mx-auto leading-relaxed">
              Add a hot pizza, crispy zinger, or steaming karak chai to get started.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.cartId} className="py-3.5 flex gap-3.5 items-start">
              {/* Thumbnail */}
              <div className="w-14 h-14 rounded-[14px] border border-[#e2d8cc] shrink-0 overflow-hidden bg-[#f4efe9] shadow-xs">
                <DishArtwork
                  image={item.image}
                  artKey={item.artKey}
                  name={item.name}
                  imagePosition={item.imagePosition}
                  imageSurface={item.imageSurface}
                  compact
                  className="w-full h-full"
                />
              </div>

              {/* Right Content: Aligned Top (Name + Price) & Bottom (Stepper + Delete) */}
              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-[13.5px] text-[#111111] leading-snug truncate">
                      {item.name}
                    </h4>
                    <p className="text-[12px] font-medium text-[#4a413b] truncate mt-0.5">
                      {item.selectedPersons
                        ? `Persons: ${item.selectedPersons}${
                            item.pricePerPerson
                              ? ` · ${formatPKR(item.pricePerPerson)}/person`
                              : ''
                          }`
                        : item.variantLabel}
                    </p>
                    {item.selectedFlavors && item.selectedFlavors.length > 0 && (
                      <p className="text-[11px] text-[#c64112] font-semibold mt-0.5 leading-snug">
                        {item.selectedFlavors.join(' · ')}
                      </p>
                    )}
                    {item.addons && item.addons.length > 0 && (
                      <p className="text-[11px] text-[#15803d] font-semibold mt-0.5 leading-snug">
                        +{item.addons.map((a) => a.label).join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-bold text-[13.5px] text-[#111111] tabular-nums whitespace-nowrap shrink-0">
                    {formatPKR(getItemLineTotal(item))}
                  </span>
                </div>

                {/* Aligned Controls Row: Qty Left + Remove Right */}
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center border border-[#d5ccc2] rounded-full bg-[#f7f3ee] h-8">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.cartId, -1)}
                      className="w-8 h-full flex items-center justify-center text-[#111111] hover:text-[#c64112] rounded-l-full cursor-pointer transition-colors"
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={2.4} />
                    </button>
                    <span className="w-6 text-center text-[12.5px] font-bold text-[#111111] tabular-nums select-none">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.cartId, 1)}
                      className="w-8 h-full flex items-center justify-center text-[#111111] hover:text-[#15803d] rounded-r-full cursor-pointer transition-colors"
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartId)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#c64112] hover:bg-[#fee2e2] transition-colors cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary & Action Buttons */}
      <div
        className={`shrink-0 px-5 ${
          isDrawer ? 'pt-3 pb-4' : 'pt-4 pb-5'
        } pb-safe border-t border-[#e8dfd3] bg-[#f7f3ee]/95 space-y-3`}
      >
        {items.length > 0 && (
          <div>
            <label
              htmlFor={isDrawer ? 'drawer-kitchen-note' : 'desktop-kitchen-note'}
              className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#3a322d] mb-1.5"
            >
              Special Kitchen Note (Optional)
            </label>
            <input
              id={isDrawer ? 'drawer-kitchen-note' : 'desktop-kitchen-note'}
              type="text"
              value={kitchenNote}
              onChange={(e) => onChangeKitchenNote(e.target.value)}
              placeholder="Less spicy, extra ketchup..."
              className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[#ffffff] border border-[#d5ccc2] text-[13px] font-medium text-[#111111] placeholder:text-[#6b615a] focus:outline-none focus:border-[#e0521f] focus:ring-2 focus:ring-[#e0521f]/20 transition-all"
            />
          </div>
        )}

        <div className="space-y-1.5 text-[13.5px]">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#3a322d]">Subtotal</span>
            <span className="font-bold text-[#111111] tabular-nums">
              {formatPKR(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#3a322d]">
              {orderType === 'delivery' ? 'Delivery Charge' : 'Service Fee'}
            </span>
            <span className="font-bold tabular-nums text-[#15803d]">
              {deliveryCharge === 0 ? 'FREE' : formatPKR(deliveryCharge)}
            </span>
          </div>
        </div>

        {/* Highlighted Total Bar */}
        <div
          className={`bg-[#111111] text-[#ffffff] rounded-[14px] px-4 ${
            isDrawer ? 'py-2.5' : 'py-3'
          } flex items-center justify-between shadow-sm`}
        >
          <span className="font-bold text-[15.5px] leading-none">
            Total
          </span>
          <span className="font-bold text-[17px] tabular-nums leading-none">
            {formatPKR(total)}
          </span>
        </div>

        {/* WhatsApp & Online Order Buttons */}
        <div className={`${isDrawer ? 'grid grid-cols-2 gap-2' : 'space-y-2.5'} pt-0.5`}>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onWhatsAppCheckout}
            className={`btn-green w-full ${
              isDrawer ? 'h-11 rounded-full text-[13px] px-3 gap-1.5' : 'h-11.5 rounded-full text-[14px] gap-2'
            } font-bold text-[#ffffff] inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{isDrawer ? 'WhatsApp' : 'Order on WhatsApp'}</span>
          </button>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={onOnlineCheckout}
            className={`btn-red w-full ${
              isDrawer ? 'h-11 rounded-full text-[13px] px-3 gap-1.5' : 'h-11.5 rounded-full text-[14px] gap-2'
            } font-bold text-[#ffffff] inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap`}
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span>{isDrawer ? 'Place Order' : 'Place Order Online'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const DesktopCartPanel: React.FC<CartContentProps> = (props) => (
  <aside
    className="hidden lg:block w-[340px] xl:w-[368px] shrink-0"
    aria-label="Shopping cart"
  >
    <div className="sticky top-[92px]">
      <CartInner {...props} />
    </div>
  </aside>
);

export const MobileCartDrawer: React.FC<CartContentProps & { isOpen: boolean }> = ({
  isOpen,
  ...props
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:p-4 sm:pb-5"
      role="dialog"
      aria-modal="true"
      aria-label="Your Order"
    >
      <div
        className="absolute inset-0 bg-[#111111]/55 backdrop-blur-xs"
        onClick={props.onClose}
        aria-hidden="true"
      />
      <div className="relative w-full sm:max-w-[520px] max-h-[88vh] sm:max-h-[85vh] flex flex-col animate-sheet-slide-up sm:rounded-[26px] sm:overflow-hidden">
        <CartInner {...props} isDrawer />
      </div>
    </div>
  );
};

export const MobileFloatingCartBar: React.FC<{
  count: number;
  total: number;
  onOpen: () => void;
}> = ({ count, total, onOpen }) => {
  if (count === 0) return null;
  return (
    <div className="fixed bottom-3.5 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-[440px] z-30">
      <button
        type="button"
        onClick={onOpen}
        className="w-full h-13 rounded-full px-5 bg-[#111111] hover:bg-[#1f1a17] text-[#ffffff] font-semibold flex items-center justify-between border border-white/25 shadow-[0_14px_38px_rgba(0,0,0,0.34)] transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-full bg-[#FFD400] text-[#111111] text-xs font-black flex items-center justify-center tabular-nums">
            {count}
          </span>
          <span className="text-sm">View Your Order</span>
        </div>
        <span className="text-sm font-bold tabular-nums">{formatPKR(total)}</span>
      </button>
    </div>
  );
};
