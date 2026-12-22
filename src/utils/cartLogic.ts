import { CartItem, MenuItem } from '../data/menuData';

export function formatRs(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function addItemToCart(
  cart: CartItem[],
  item: MenuItem,
  variantId?: string,
  quantity = 1
): CartItem[] {
  const safeQty = Math.max(1, Math.round(quantity));
  const variant =
    item.variants.find((v) => v.id === variantId) || item.variants[0];
  const cartId = `product-${item.id}-${variant.id}`;

  const existing = cart.find((c) => c.cartId === cartId);
  if (existing) {
    return cart.map((c) =>
      c.cartId === cartId ? { ...c, quantity: c.quantity + safeQty } : c
    );
  }

  return [
    ...cart,
    {
      cartId,
      type: 'product',
      itemId: item.id,
      name: item.name,
      variantLabel: variant.label,
      unitPrice: variant.price,
      quantity: safeQty,
      image: item.image,
      imagePosition: item.imagePosition,
      imageSurface: item.imageSurface,
      artKey: item.artKey,
    },
  ];
}

export function updateCartItemQuantity(
  cart: CartItem[],
  cartId: string,
  delta: number
): CartItem[] {
  return cart
    .map((c) =>
      c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c
    )
    .filter((c) => c.quantity > 0);
}

export function removeCartItem(cart: CartItem[], cartId: string): CartItem[] {
  return cart.filter((c) => c.cartId !== cartId);
}

export function getCartSubtotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => {
    const addonSum = (item.addons || []).reduce((s, a) => s + a.price, 0);
    return sum + (item.unitPrice + addonSum) * item.quantity;
  }, 0);
}

export function getCartItemCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function searchMenuItems(items: MenuItem[], query: string): MenuItem[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return items;
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(trimmed) ||
      item.description.toLowerCase().includes(trimmed) ||
      item.category.toLowerCase().includes(trimmed)
  );
}
