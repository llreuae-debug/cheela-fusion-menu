import React, { useState, useMemo } from 'react';
import {
  X,
  Plus,
  Minus,
  ShoppingCart,
  Search,
  MessageCircle,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  RotateCcw,
  Flame,
  CreditCard,
  Banknote,
  Smartphone,
} from 'lucide-react';
import {
  AddonOption,
  CartItem,
  CATEGORIES,
  DealItem,
  DRINK_OPTIONS,
  MenuItem,
  OrderRecord,
  OrderType,
  PIZZA_FLAVOR_OPTIONS,
  RESTAURANT_INFO,
} from '../data/menuData';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  calculateOrderTotals,
  formatOrderDate,
  formatPKR,
  generateOrderNumber,
} from '../utils/whatsapp';
import { DishArtwork } from './Doodles';

/* ==================== PRODUCT DETAIL MODAL ==================== */
export const ProductDetailModal: React.FC<{
  item: MenuItem | null;
  initialVariantId?: string;
  onClose: () => void;
  onAdd: (
    item: MenuItem,
    variantId: string,
    quantity: number,
    addons: AddonOption[],
    note: string
  ) => void;
}> = ({ item, initialVariantId, onClose, onAdd }) => {
  const [variantId, setVariantId] = useState(
    initialVariantId || item?.defaultVariantId || ''
  );
  const [qty, setQty] = useState(1);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [note, setNote] = useState('');

  React.useEffect(() => {
    if (item) {
      setVariantId(initialVariantId || item.defaultVariantId);
      setQty(1);
      setSelectedAddonIds([]);
      setNote('');
    }
  }, [item, initialVariantId]);

  if (!item) return null;

  const variant =
    item.variants.find((v) => v.id === variantId) || item.variants[0];
  const selectedAddons = (item.addons || []).filter((a) =>
    selectedAddonIds.includes(a.id)
  );
  const addonSum = selectedAddons.reduce((s, a) => s + a.price, 0);
  const total = (variant.price + addonSum) * qty;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000000]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div
        className="relative w-full max-w-2xl glass-elevated rounded-[28px] overflow-hidden max-h-[92vh] flex flex-col animate-pop-in text-[#181412]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/15 hover:bg-[#e0521f] hover:text-[#181412] border border-white/60 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product visual */}
          <div className="bg-[#f9f4ec] p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/60">
            <div className="w-full max-w-[280px] aspect-[4/3] sm:aspect-square rounded-3xl border border-white/60 shadow-2xl overflow-hidden bg-[#f8f1e7]">
              <DishArtwork
                image={item.image}
                artKey={item.artKey}
                name={item.name}
                imagePosition={item.imagePosition}
                imageSurface={item.imageSurface}
                className="w-full h-full"
              />
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-[#5c534d] mt-4">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#e0521f]" /> {item.prepTime}
              </span>
              {item.spicyLevel ? (
                <span className="inline-flex items-center gap-0.5 text-[#e7000b]">
                  {Array.from({ length: item.spicyLevel }).map((_, i) => (
                    <Flame key={i} className="w-3.5 h-3.5 fill-[#FF3B1D]" />
                  ))}
                  Spice
                </span>
              ) : (
                <span className="text-[#15803d]">Mild</span>
              )}
            </div>
          </div>

          {/* Right: Options & Add */}
          <div className="p-5 flex flex-col gap-4">
            <div>
              {item.badge && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FF3B1D]/25 border border-[#FF3B1D]/50 text-[10px] font-extrabold uppercase tracking-wide text-[#e0521f] mb-1.5">
                  {item.badge}
                </span>
              )}
              <h3 className="font-display font-bold text-3xl text-[#181412] leading-tight">
                {item.name}
              </h3>
              <p className="text-sm text-[#5c534d] mt-1">{item.description}</p>
            </div>

            {/* Variants */}
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#e0521f] mb-2">
                Choose Size / Option
              </p>
              <div className={`grid gap-2 ${item.variants.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {item.variants.map((v) => {
                  const active = v.id === variant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#e0521f] border-white/55 text-[#181412] shadow-[0_6px_16px_rgba(255,212,0,0.28)]'
                          : 'bg-[#f9f4ec] border-white/60 text-[#181412] hover:bg-white/[0.12]'
                      }`}
                    >
                      <div className="text-xs font-bold">{v.label}</div>
                      <div className="text-sm font-extrabold tabular-nums">
                        {formatPKR(v.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add-ons */}
            {item.addons && item.addons.length > 0 && (
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#e0521f] mb-2">
                  Add-ons (Optional)
                </p>
                <div className="space-y-1.5">
                  {item.addons.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#00C48C]/20 border-[#00C48C]/60 text-[#181412]'
                            : 'bg-[#f9f4ec] border-white/60 text-[#5c534d] hover:border-white/35'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              checked
                                ? 'bg-[#00C48C] border-[#00C48C] text-[#181412]'
                                : 'border-white/35'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" strokeWidth={3} />}
                          </span>
                          {addon.label}
                        </span>
                        <span className="tabular-nums text-[#e0521f]">+{formatPKR(addon.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Special note */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#e0521f] mb-1">
                Kitchen Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Less spicy, extra crispy, no onions..."
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>

            {/* Qty & Add button */}
            <div className="flex items-center gap-3 pt-1">
              <div className="inline-flex items-center border border-white/60 rounded-full h-11 bg-[#f9f4ec]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-full flex items-center justify-center text-[#181412] hover:text-[#e0521f] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-7 text-center font-extrabold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="w-9 h-full flex items-center justify-center text-[#181412] hover:text-[#15803d] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAdd(item, variant.id, qty, selectedAddons, note.trim());
                  onClose();
                }}
                className="btn-red flex-1 h-11 rounded-full text-[#ffffff] font-extrabold text-sm border border-white/60 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="tabular-nums">Add · {formatPKR(total)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== DEAL CUSTOMIZER MODAL ==================== */
export const DealCustomizerModal: React.FC<{
  deal: DealItem | null;
  onClose: () => void;
  onAddDeal: (deal: DealItem, selectedFlavors: string[]) => void;
}> = ({ deal, onClose, onAddDeal }) => {
  const [pizza1, setPizza1] = useState(PIZZA_FLAVOR_OPTIONS[0]);
  const [pizza2, setPizza2] = useState(PIZZA_FLAVOR_OPTIONS[1]);
  const [drink, setDrink] = useState(DRINK_OPTIONS[0]);

  if (!deal) return null;

  const handleConfirm = () => {
    const flavors: string[] = [];
    if (deal.pizzaSlots === 2) {
      flavors.push(`Pizza 1: ${pizza1}`, `Pizza 2: ${pizza2}`);
    }
    if (deal.drinkSlot) {
      flavors.push(`Drink: ${drink}`);
    }
    onAddDeal(deal, flavors);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000000]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md glass-elevated rounded-[28px] overflow-hidden animate-pop-in text-[#181412]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 flex items-start justify-between gap-2 border-b border-white/60"
          style={{
            background: 'linear-gradient(135deg, rgba(255,59,29,0.45), rgba(255,212,0,0.18))',
          }}
        >
          <div>
            <span className="inline-block bg-[#e0521f] text-[#ffffff] text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1.5">
              Deal {deal.dealNumber}
            </span>
            <h3 className="font-display font-bold text-2xl leading-tight">
              {deal.title} {deal.subtitle || ''}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/60 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3.5 glass-card-sm rounded-2xl p-3">
            <div className="w-24 aspect-[4/3] rounded-xl shrink-0 border border-white/60 overflow-hidden bg-[#f8f1e7]">
              <DishArtwork
                image={deal.image}
                artKey={deal.artKey}
                name={deal.title}
                imagePosition={deal.imagePosition}
                imageSurface={deal.imageSurface}
                compact
                className="w-full h-full"
              />
            </div>
            <ul className="text-xs font-semibold text-[#5c534d] space-y-1">
              {deal.itemsIncluded.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          </div>

          {deal.pizzaSlots === 2 && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-extrabold uppercase text-[#e0521f] mb-1">
                  Choose Large Pizza #1
                </label>
                <select
                  value={pizza1}
                  onChange={(e) => setPizza1(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold"
                >
                  {PIZZA_FLAVOR_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-[#e0521f] mb-1">
                  Choose Large Pizza #2
                </label>
                <select
                  value={pizza2}
                  onChange={(e) => setPizza2(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold"
                >
                  {PIZZA_FLAVOR_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {deal.drinkSlot && (
            <div>
              <label className="block text-xs font-extrabold uppercase text-[#e0521f] mb-1">
                Choose Soft Drink
              </label>
              <select
                value={drink}
                onChange={(e) => setDrink(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold"
              >
                {DRINK_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between bg-[#e0521f] rounded-xl px-4 py-2.5 border border-white/45 text-[#181412]">
            {deal.originalWorth > deal.price ? (
              <span className="text-xs font-extrabold text-[#B00D11] line-through tabular-nums">
                Worth {formatPKR(deal.originalWorth)}
              </span>
            ) : (
              <span className="text-xs font-extrabold text-[#181412]/80">
                Value Deal Price
              </span>
            )}
            <span className="text-lg font-extrabold tabular-nums">
              {formatPKR(deal.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="btn-red w-full h-12 rounded-full text-[#ffffff] font-extrabold text-sm border border-white/60 cursor-pointer"
          >
            Add Deal to Order — {formatPKR(deal.price)}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== SEARCH MODAL ==================== */
export const SearchModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onQuickAdd: (item: MenuItem) => void;
  onOpenDetail: (item: MenuItem) => void;
}> = ({ isOpen, onClose, onQuickAdd, onOpenDetail }) => {
  const { state: storeState } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return storeState.menuItems.slice(0, 8);
    return storeState.menuItems.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [query, storeState.menuItems]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-[#000000]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl glass-elevated rounded-[26px] overflow-hidden animate-pop-in text-[#181412]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3.5 bg-[#f9f4ec] flex items-center gap-2.5 border-b border-white/60">
          <Search className="w-5 h-5 text-[#e0521f] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pizza, zinger, chow mein, karak tea..."
            className="flex-1 glass-input px-3.5 py-2.5 rounded-xl text-sm font-semibold"
          />
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f9f4ec] hover:bg-[rgba(255,255,255,0.58)] border border-white/60 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto divide-y divide-[#181412]/10 p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display font-bold text-2xl text-[#181412]">
                No dishes found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#5c534d] mt-1">
                Try searching for Tikka, Zinger, Chow Mein, Fries, or Tea.
              </p>
            </div>
          ) : (
            results.map((item) => {
              const cat = CATEGORIES.find((c) => c.id === item.category)?.label;
              const defaultVar =
                item.variants.find((v) => v.id === item.defaultVariantId) ||
                item.variants[0];
              return (
                <div
                  key={item.id}
                  className="p-2.5 flex items-center gap-3 hover:bg-[#f9f4ec] rounded-xl transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDetail(item);
                    }}
                    className="w-16 h-12 rounded-xl border border-white/60 shrink-0 overflow-hidden bg-[#f8f1e7] cursor-pointer"
                  >
                    <DishArtwork
                      image={item.image}
                      artKey={item.artKey}
                      name={item.name}
                      imagePosition={item.imagePosition}
                      imageSurface={item.imageSurface}
                      compact
                      className="w-full h-full"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDetail(item);
                      }}
                      className="font-bold text-sm text-[#181412] hover:text-[#e0521f] text-left truncate block cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <p className="text-xs text-[#5c534d] truncate">
                      {cat} · <span className="text-[#e0521f] font-bold">{formatPKR(defaultVar.price)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(item)}
                    className="btn-red h-9 px-3.5 rounded-full text-[#ffffff] text-xs font-bold whitespace-nowrap border border-white/60 cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== CHECKOUT & CONFIRMATION MODAL ==================== */
export const CheckoutModal: React.FC<{
  isOpen: boolean;
  mode: 'online' | 'whatsapp';
  items: CartItem[];
  orderType: OrderType;
  branchId: string;
  tableId?: string;
  tableLabel?: string;
  kitchenNote?: string;
  onChangeKitchenNote?: (note: string) => void;
  onOpenTablePicker?: () => void;
  onChangeOrderType: (t: OrderType) => void;
  onClose: () => void;
  onOrderPlaced: (order: OrderRecord) => void;
}> = ({
  isOpen,
  mode,
  items,
  orderType,
  branchId,
  tableId,
  tableLabel,
  kitchenNote = '',
  onChangeKitchenNote,
  onOpenTablePicker,
  onChangeOrderType,
  onClose,
  onOrderPlaced,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pickupTime, setPickupTime] = useState('ASAP (15–20 min)');
  const [guestCount, setGuestCount] = useState('2');
  const [arrivalTime, setArrivalTime] = useState('ASAP');
  const [notes, setNotes] = useState(kitchenNote);
  const [paymentMethod, setPaymentMethod] = useState<
    'cod' | 'easypaisa' | 'jazzcash' | 'card'
  >('cod');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const branch =
    RESTAURANT_INFO.branches.find((b) => b.id === branchId) ||
    RESTAURANT_INFO.branches[0];
  const { subtotal, deliveryCharge, total } = calculateOrderTotals(
    items,
    orderType
  );

  React.useEffect(() => {
    if (isOpen) {
      setError('');
      setSubmitting(false);
      setConfirmedOrder(null);
      setCopied(false);
      setNotes(kitchenNote);
    }
  }, [isOpen, mode, kitchenNote]);

  if (!isOpen) return null;

  const waParams = {
    items: confirmedOrder ? confirmedOrder.items : items,
    subtotal: confirmedOrder ? confirmedOrder.subtotal : subtotal,
    deliveryCharge: confirmedOrder
      ? confirmedOrder.deliveryCharge
      : deliveryCharge,
    total: confirmedOrder ? confirmedOrder.total : total,
    orderType: confirmedOrder ? confirmedOrder.orderType : orderType,
    branch: confirmedOrder ? confirmedOrder.branch : branch.name,
    tableLabel: confirmedOrder ? confirmedOrder.tableLabel : tableLabel,
    customerName: confirmedOrder ? confirmedOrder.customerName : name,
    phone: confirmedOrder ? confirmedOrder.phone : phone,
    address: confirmedOrder ? confirmedOrder.address : address,
    landmark: confirmedOrder ? confirmedOrder.landmark : landmark,
    pickupTime,
    guestCount,
    arrivalTime,
    paymentMethod: confirmedOrder ? confirmedOrder.paymentMethod : paymentMethod,
    notes: confirmedOrder ? confirmedOrder.notes : notes,
    orderNumber: confirmedOrder?.orderNumber,
  };

  const whatsappUrl = buildWhatsAppOrderUrl(waParams);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (items.length === 0) {
      setError('Your cart is empty. Please add at least one item before ordering.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 9) {
      setError('Please enter a valid phone / WhatsApp number (e.g. 0339 0007107).');
      return;
    }
    if (orderType === 'delivery' && !address.trim()) {
      setError('Please enter your complete delivery address in Faisalabad.');
      return;
    }
    setError('');
    setSubmitting(true);

    const order: OrderRecord = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toISOString(),
      orderType,
      branch: branch.name,
      tableId: orderType === 'dine-in' ? tableId : undefined,
      tableLabel: orderType === 'dine-in' ? tableLabel : undefined,
      customerName: name.trim(),
      phone: phone.trim(),
      address: orderType === 'delivery' ? address.trim() : undefined,
      landmark: orderType === 'delivery' ? landmark.trim() : undefined,
      paymentMethod,
      items: [...items],
      subtotal,
      deliveryCharge,
      total,
      notes: notes.trim() || undefined,
    };

    const orderWaUrl = buildWhatsAppOrderUrl({
      items: order.items,
      subtotal: order.subtotal,
      deliveryCharge: order.deliveryCharge,
      total: order.total,
      orderType: order.orderType,
      branch: order.branch,
      tableLabel: order.tableLabel,
      customerName: order.customerName,
      phone: order.phone,
      address: order.address,
      landmark: order.landmark,
      pickupTime,
      guestCount,
      arrivalTime,
      paymentMethod: order.paymentMethod,
      notes: order.notes,
      orderNumber: order.orderNumber,
    });

    try {
      window.open(orderWaUrl, '_blank', 'noopener,noreferrer');
    } catch {
      // Fallback button remains prominently displayed in confirmation view
    }

    setConfirmedOrder(order);
    onOrderPlaced(order);
    setSubmitting(false);
  };

  const handleCopyMessage = async () => {
    const decoded = decodeURIComponent(whatsappUrl.split('text=')[1] || '');
    try {
      await navigator.clipboard.writeText(decoded);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000000]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl glass-elevated rounded-[28px] overflow-hidden max-h-[92vh] flex flex-col animate-pop-in text-[#181412]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center justify-between border-b border-white/60"
          style={{
            background:
              mode === 'whatsapp'
                ? 'linear-gradient(135deg, rgba(0, 196, 140, 0.35), rgba(255, 255, 255, 0.05))'
                : 'linear-gradient(135deg, rgba(255, 212, 0, 0.25), rgba(255, 59, 29, 0.14))',
          }}
        >
          <div className="flex items-center gap-2.5">
            {mode === 'whatsapp' ? (
              <MessageCircle className="w-5 h-5 text-[#15803d]" />
            ) : (
              <CreditCard className="w-5 h-5 text-[#e0521f]" />
            )}
            <h3 className="font-bold text-xl leading-none text-[#111111]">
              {confirmedOrder
                ? 'Ready to Send!'
                : 'Complete Your Order'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f9f4ec] hover:bg-[rgba(255,255,255,0.58)] border border-white/60 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto">
          {confirmedOrder ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#00C48C]/20 border border-[#00C48C]/50 text-[#15803d] flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#e0521f]">
                  Receipt #{confirmedOrder.orderNumber}
                </p>
                <h4 className="font-black text-2xl text-[#111111] mt-1">
                  Your order is ready!
                </h4>
                <p className="text-sm font-semibold text-[#15803d] mt-1.5">
                  Send the WhatsApp message to complete your order.
                </p>
                <p className="text-xs text-[#3a322d] mt-1">
                  Your order is only confirmed after our restaurant receives and accepts your message on WhatsApp ({RESTAURANT_INFO.whatsappDisplay}).
                </p>
              </div>

              <div className="text-left glass-card-sm rounded-2xl p-4 text-sm space-y-1.5">
                {confirmedOrder.items.map((it) => (
                  <div
                    key={it.cartId}
                    className="flex justify-between gap-2 text-[#5c534d]"
                  >
                    <span>
                      {it.name} ({it.variantLabel}) × {it.quantity}
                    </span>
                    <span className="font-bold text-[#181412] tabular-nums">
                      {formatPKR(
                        (it.unitPrice +
                          (it.addons || []).reduce((s, a) => s + a.price, 0)) *
                          it.quantity
                      )}
                    </span>
                  </div>
                ))}
                <div className="border-t border-white/60 pt-2 mt-2 flex justify-between font-extrabold text-base text-[#181412]">
                  <span>Total Payable</span>
                  <span className="tabular-nums text-[#e0521f]">
                    {formatPKR(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-green flex-1 h-12 rounded-full text-white font-extrabold text-sm border border-white/60 inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="h-12 px-5 rounded-full glass-pill hover:bg-[rgba(255,255,255,0.58)] text-[#181412] font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#15803d]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold text-[#e0521f] underline cursor-pointer"
              >
                Back to Menu
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Order type */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['delivery', 'Home Delivery'],
                    ['takeaway', 'Takeaway'],
                    ['dine-in', 'Dine In'],
                  ] as [OrderType, string][]
                ).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onChangeOrderType(type)}
                    className={`min-h-[42px] py-2 px-2 rounded-xl border-[1.5px] text-xs font-extrabold transition-all cursor-pointer ${
                      orderType === type
                        ? 'bg-[#111111] border-[#111111] text-[#FFD400] shadow-[2px_2px_0px_#E0521F]'
                        : 'bg-[#ffffff] border-[#d5ccc2] text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {orderType === 'dine-in' && (
                <div className="rounded-xl bg-[#e0521f]/14 border border-[#e0521f]/40 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#e0521f] block">
                      Dine-In Table Assigned
                    </span>
                    <span className="font-extrabold text-sm text-[#181412]">
                      {tableLabel || 'Select your table'}
                    </span>
                  </div>
                  {onOpenTablePicker && (
                    <button
                      type="button"
                      onClick={onOpenTablePicker}
                      className="min-h-[36px] px-3 rounded-lg bg-[#e0521f] text-[#ffffff] text-xs font-black cursor-pointer"
                    >
                      {tableLabel ? 'Change Table' : 'Pick Table'}
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#e0521f] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ali Hassan"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#e0521f] mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0339 0007107"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                  />
                </div>
              </div>

              {orderType === 'delivery' && (
                <>
                  <div>
                    <label className="block text-xs font-extrabold text-[#e0521f] mb-1">
                      Delivery Address (Faisalabad) *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House #, Street, Area / Block..."
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-[#e0521f] mb-1">
                      Nearest Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near D-Ground / Kohinoor City"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                    />
                  </div>
                </>
              )}

              {orderType === 'takeaway' && (
                <div>
                  <label className="block text-xs font-extrabold text-[#111111] mb-1">
                    Preferred Pickup Time
                  </label>
                  <input
                    type="text"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    placeholder="e.g. 7:30 PM or ASAP"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                  />
                </div>
              )}

              {orderType === 'dine-in' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-[#111111] mb-1">
                      Number of Guests
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      placeholder="e.g. 4"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-[#111111] mb-1">
                      Preferred Visit Time
                    </label>
                    <input
                      type="text"
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      placeholder="e.g. 8:00 PM or ASAP"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                    />
                  </div>
                </div>
              )}

              {/* Payment Method — always shown for all 3 order types */}
              <div>
                <p className="text-xs font-extrabold text-[#111111] mb-2">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'cod' as const, label: 'Cash', icon: Banknote },
                    { id: 'easypaisa' as const, label: 'Easypaisa', icon: Smartphone },
                    { id: 'jazzcash' as const, label: 'JazzCash', icon: Smartphone },
                    { id: 'card' as const, label: 'Card', icon: CreditCard },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`min-h-[40px] py-2 px-2 rounded-xl border-[1.5px] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                          paymentMethod === pm.id
                            ? 'bg-[#FFD400] border-[#111111] text-[#111111] shadow-[2px_2px_0px_#111111]'
                            : 'bg-[#ffffff] border-[#d5ccc2] text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#e0521f] mb-1">
                  Special Kitchen Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    onChangeKitchenNote?.(e.target.value);
                  }}
                  placeholder="Less spicy, serve drinks first, extra ketchup..."
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold"
                />
              </div>

              {/* Order Total Summary */}
              <div className="bg-[#111111] rounded-2xl p-4 border-2 border-[#111111] flex items-center justify-between text-[#ffffff]">
                <div className="text-xs font-semibold text-white/85 space-y-0.5">
                  <div>Subtotal: {formatPKR(subtotal)}</div>
                  <div>
                    {orderType === 'delivery'
                      ? `Delivery: ${deliveryCharge === 0 ? 'FREE' : formatPKR(deliveryCharge)}`
                      : 'Delivery: Not Applicable'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#FFD400]">
                    Total Amount
                  </div>
                  <div className="text-2xl font-black tabular-nums leading-none mt-0.5">
                    {formatPKR(total)}
                  </div>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-extrabold text-[#991b1b] bg-[#fee2e2] border-[1.5px] border-[#ef4444] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-green w-full h-12 rounded-full text-[#111111] font-black uppercase tracking-wide text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Confirm Order — {formatPKR(total)}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== ORDER HISTORY DRAWER ==================== */
export const OrderHistoryDrawer: React.FC<{
  isOpen: boolean;
  orders: OrderRecord[];
  onClose: () => void;
  onReorder: (order: OrderRecord) => void;
}> = ({ isOpen, orders, onClose, onReorder }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#000000]/45 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[380px] h-full glass-elevated border-y-0 border-r-0 flex flex-col animate-drawer-slide-right text-[#181412]">
        <div className="px-5 py-4 flex items-center justify-between border-b border-white/60 bg-[#e0521f]/12">
          <h3 className="font-display font-bold text-2xl text-[#e0521f]">Past Orders</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f9f4ec] hover:bg-[rgba(255,255,255,0.58)] border border-white/60 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {orders.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display font-bold text-2xl text-[#181412]">
                No orders yet!
              </p>
              <p className="text-xs text-[#5c534d] mt-1">
                Orders you place online will appear right here for quick reordering.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.orderNumber}
                className="glass-card-sm rounded-2xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-[#e0521f]">
                    #{order.orderNumber}
                  </span>
                  <span className="text-[11px] font-semibold text-[#5c534d]">
                    {formatOrderDate(order.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[#5c534d] leading-snug">
                  {order.items
                    .map((i) => `${i.name} ×${i.quantity}`)
                    .join(', ')}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-extrabold text-sm tabular-nums text-[#181412]">
                    {formatPKR(order.total)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onReorder(order);
                      onClose();
                    }}
                    className="btn-red h-8 px-3 rounded-full text-[#ffffff] text-xs font-bold border border-white/60 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reorder</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
