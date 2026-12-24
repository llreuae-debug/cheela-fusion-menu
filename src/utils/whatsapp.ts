import { CartItem, OrderRecord, OrderType, RESTAURANT_INFO } from '../data/menuData';

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppOrderMessage(params: {
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  orderType: OrderType;
  branch?: string;
  tableLabel?: string;
  customerName?: string;
  phone?: string;
  address?: string;
  landmark?: string;
  pickupTime?: string;
  guestCount?: string;
  arrivalTime?: string;
  paymentMethod?: string;
  notes?: string;
  orderNumber?: string;
}): string {
  const {
    items,
    subtotal,
    deliveryCharge,
    total,
    orderType,
    branch = RESTAURANT_INFO.branches[0].name,
    tableLabel,
    customerName,
    phone,
    address,
    landmark,
    pickupTime,
    guestCount,
    arrivalTime,
    paymentMethod,
    notes,
    orderNumber,
  } = params;

  const paymentLabels: Record<string, string> = {
    cod: 'Cash',
    cash: 'Cash',
    easypaisa: 'Easypaisa',
    jazzcash: 'JazzCash',
    card: 'Card',
  };
  const paymentDisplay = paymentMethod
    ? paymentLabels[paymentMethod.toLowerCase()] || paymentMethod
    : 'Cash';

  const lines: string[] = [];
  lines.push('🍽️ NEW ORDER — CHEELA');
  if (orderNumber) lines.push(`Receipt #: ${orderNumber}`);
  lines.push('');

  const typeLabel =
    orderType === 'dine-in'
      ? 'DINE IN'
      : orderType === 'takeaway'
      ? 'TAKEAWAY'
      : 'HOME DELIVERY';
  lines.push(`📦 ORDER TYPE: ${typeLabel}`);
  lines.push('');

  if (orderType === 'delivery') {
    lines.push('👤 CUSTOMER DETAILS');
    lines.push(`Name: ${customerName?.trim() || 'To be confirmed'}`);
    lines.push(`Phone: ${phone?.trim() || 'To be confirmed'}`);
    lines.push('');
    lines.push('📍 DELIVERY ADDRESS');
    lines.push(address?.trim() || 'To be shared on WhatsApp');
    if (landmark?.trim()) lines.push(`Landmark: ${landmark.trim()}`);
    lines.push(`Branch: ${branch}`);
    lines.push('');
  } else if (orderType === 'takeaway') {
    lines.push(`👤 CUSTOMER: ${customerName?.trim() || 'To be confirmed'}`);
    lines.push(`📱 PHONE: ${phone?.trim() || 'To be confirmed'}`);
    lines.push(`📍 BRANCH: ${branch}`);
    if (pickupTime?.trim()) lines.push(`⏰ PICKUP TIME: ${pickupTime.trim()}`);
    lines.push('');
  } else {
    lines.push(`👤 CUSTOMER: ${customerName?.trim() || 'To be confirmed'}`);
    lines.push(`📱 PHONE: ${phone?.trim() || 'To be confirmed'}`);
    lines.push(`📍 BRANCH: ${branch}`);
    if (tableLabel?.trim()) lines.push(`🪑 TABLE: ${tableLabel.trim()}`);
    if (guestCount?.trim()) lines.push(`👥 NUMBER OF GUESTS: ${guestCount.trim()}`);
    if (arrivalTime?.trim()) lines.push(`⏰ ARRIVAL TIME: ${arrivalTime.trim()}`);
    lines.push('');
  }

  lines.push('🛒 ORDER DETAILS:');
  if (items.length === 0) {
    lines.push('Hi Cheela Fusion! I would like to place an order. Please share today’s specials.');
  } else {
    items.forEach((item, idx) => {
      const addonSum = (item.addons || []).reduce((s, a) => s + a.price, 0);
      const unitWithAddons = item.unitPrice + addonSum;
      const lineTotal = unitWithAddons * item.quantity;
      if (item.selectedPersons) {
        lines.push(`${idx + 1}. ${item.name}`);
        lines.push(`   Persons: ${item.selectedPersons}`);
        lines.push(`   Quantity: ${item.quantity}`);
        lines.push(`   Price: ${formatPKR(lineTotal)}`);
      } else {
        lines.push(
          `${idx + 1}. ${item.quantity}x ${item.name} (${item.variantLabel}) — ${formatPKR(lineTotal)}`
        );
      }
      if (item.selectedFlavors && item.selectedFlavors.length > 0) {
        lines.push(`   Flavours: ${item.selectedFlavors.join(', ')}`);
      }
      if (item.addons && item.addons.length > 0) {
        lines.push(`   Add-ons: ${item.addons.map((a) => a.label).join(', ')}`);
      }
      if (item.note) {
        lines.push(`   Note: ${item.note}`);
      }
    });
    lines.push('');
    lines.push(`Subtotal: ${formatPKR(subtotal)}`);
    if (orderType === 'delivery') {
      lines.push(`Delivery: ${deliveryCharge === 0 ? 'FREE' : formatPKR(deliveryCharge)}`);
    }
    lines.push('');
    lines.push(`💰 TOTAL: ${formatPKR(total)}`);
  }

  lines.push('');
  lines.push(`💳 PAYMENT: ${paymentDisplay}`);

  if (notes?.trim()) {
    lines.push('');
    lines.push('📝 SPECIAL INSTRUCTIONS:');
    lines.push(notes.trim());
  }

  lines.push('');
  lines.push(
    orderType === 'delivery'
      ? 'Thank you for ordering from CHEELA!'
      : 'Thank you for choosing CHEELA!'
  );
  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  params: Parameters<typeof buildWhatsAppOrderMessage>[0]
): string {
  const message = buildWhatsAppOrderMessage(params);
  return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppQuickUrl(message?: string): string {
  const base = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CF-${num}`;
}

export function formatOrderDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function getItemLineTotal(item: CartItem): number {
  const addonSum = (item.addons || []).reduce((sum, a) => sum + a.price, 0);
  return (item.unitPrice + addonSum) * item.quantity;
}

export function calculateOrderTotals(items: CartItem[], orderType: OrderType) {
  const subtotal = items.reduce((sum, item) => sum + getItemLineTotal(item), 0);
  const deliveryCharge =
    items.length === 0 || orderType !== 'delivery' ? 0 : RESTAURANT_INFO.deliveryCharge;
  return {
    subtotal,
    deliveryCharge,
    total: subtotal + deliveryCharge,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export function saveOrderToHistory(order: OrderRecord) {
  try {
    const raw = localStorage.getItem('cheela_order_history');
    const existing: OrderRecord[] = raw ? JSON.parse(raw) : [];
    const updated = [order, ...existing].slice(0, 12);
    localStorage.setItem('cheela_order_history', JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

export function loadOrderHistory(): OrderRecord[] {
  try {
    const raw = localStorage.getItem('cheela_order_history');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
