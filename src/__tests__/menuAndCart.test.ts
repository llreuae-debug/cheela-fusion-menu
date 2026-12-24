import { describe, expect, it } from 'bun:test';
import menuJson from '../data/menu.json';
import {
  addItemToCart,
  formatRs,
  getCartItemCount,
  getCartSubtotal,
  removeCartItem,
  searchMenuItems,
  updateCartItemQuantity,
} from '../utils/cartLogic';
import {
  CartItem,
  CategoryId,
  CHINESE_SOUPS_ITEMS,
  CHINESE_SPECIALTIES_ITEMS,
  MENU_ITEMS,
  MenuItem,
} from '../data/menuData';
import { calculatePersonsPrice } from '../utils/personsPricing';
import { buildWhatsAppOrderMessage, calculateOrderTotals } from '../utils/whatsapp';

const EXPECTED_CATEGORY_NAMES = [
  'Pasta',
  'Classic Flavors',
  'Favorite Flavors',
  'Premium Flavors',
  'Super Loaded Pizzas',
  'Half n Half',
  'Loaded Feast',
  'Daily Deals',
  'Duo Deals',
  'Epic Singles',
  'Epic Doubles',
  'Gathering Deals',
  'Premium Deals',
  'WE-BOX',
  'Classic Loaded Pizza Rolls',
  'Favorite Loaded Pizza Rolls',
  'Fries',
  'Breads',
  'Chicken Corner',
  'MyBox Pizza (build your own combo)',
  'MyBox Meltz (build your own combo)',
  'MyBox Pizza Rolls (build your own combo)',
  'Meltz Favorite',
  'Meltz Premium',
  'Desserts',
  'Dips',
  'Drinks',
];

const EXPECTED_COUNTS = [
  2, 10, 13, 7, 6, 1, 1, 3, 3, 2, 2, 2, 5, 1, 6, 5, 2, 3, 10, 4, 4, 4, 6, 5, 8, 10, 8,
];

function buildTestMenuItems(): MenuItem[] {
  return menuJson.categories.flatMap((cat) =>
    cat.items.map((item) => ({
      id: item.id,
      name: item.name,
      category: cat.id as CategoryId,
      description: item.description,
      artKey: `${cat.id}-${item.id}`,
      variants: [{ id: 'std', label: 'Standard', shortLabel: 'Standard', price: item.price }],
      defaultVariantId: 'std',
      prepTime: '15 min',
    }))
  );
}

describe('menu.json integrity (27 categories, 133 items, no Chinese)', () => {
  it('contains all 27 categories in exact order', () => {
    expect(menuJson.categories.length).toBe(27);
    expect(menuJson.categories.map((c) => c.name)).toEqual(EXPECTED_CATEGORY_NAMES);
  });

  it('has exact item counts per category (133 total) and integer Rs. prices', () => {
    expect(menuJson.categories.map((c) => c.items.length)).toEqual(EXPECTED_COUNTS);
    const allItems = menuJson.categories.flatMap((c) => c.items);
    expect(allItems.length).toBe(133);
    for (const item of allItems) {
      expect(Number.isInteger(item.price)).toBe(true);
      expect(item.price).toBeGreaterThan(0);
    }
  });

  it('contains zero Chinese items or categories', () => {
    const names = [
      ...menuJson.categories.map((c) => c.name.toLowerCase()),
      ...menuJson.categories.flatMap((c) => c.items.map((i) => i.name.toLowerCase())),
    ];
    for (const n of names) {
      expect(n).not.toContain('chinese');
      expect(n).not.toContain('chow mein');
      expect(n).not.toContain('manchurian');
      expect(n).not.toContain('kung pao');
    }
  });

  it('matches key spot-check item prices and badges exactly', () => {
    const byName = new Map(
      menuJson.categories.flatMap((c) => c.items.map((i) => [i.name, i]))
    );
    expect(byName.get('Creamy Chicken Alfredo Pasta')?.price).toBe(850);
    expect(byName.get('Chicken Tikka')?.price).toBe(650);
    expect(byName.get('Tex-Mex')?.price).toBe(750);
    expect(byName.get('Tex-Mex')?.badges).toEqual(['hot', 'best_seller']);
    expect(byName.get('Pepperoni Passion')?.price).toBe(850);
    expect(byName.get('Super Loaded Seekh Kebab')?.price).toBe(2000);
    expect(byName.get('Half n Half Pizza (build your own)')?.price).toBe(1250);
    expect(byName.get('Big Table Combo (4 large pizzas + 2 large 1.5L drinks)')?.price).toBe(6200);
    expect(byName.get('Condiment Bag (ketchup, chili garlic, chili flakes sachets)')?.price).toBe(25);
    expect(byName.get('7UP Mint Lemonade')?.price).toBe(130);
  });
  it('achieves 100% image coverage and full multi-size pizza variants across all 133 items', () => {
    const allItems = menuJson.categories.flatMap((c) => c.items);
    for (const item of allItems) {
      expect(typeof item.image).toBe('string');
      expect(item.image.trim().length).toBeGreaterThan(0);
    }
    const pizzaCats = [
      'classic-flavors',
      'favorite-flavors',
      'premium-flavors',
      'super-loaded-pizzas',
      'half-n-half',
    ];
    const pizzaItems = menuJson.categories
      .filter((c) => pizzaCats.includes(c.id))
      .flatMap((c) => c.items);
    expect(pizzaItems.length).toBe(37);
    for (const p of pizzaItems) {
      expect(p.variants.length).toBeGreaterThanOrEqual(2);
      expect(p.variants[0].price).toBe(p.price);
    }
  });
  it('maps every deal, veggie pizza, Hawaiian pizza, and combo to its exact accurate photo key', () => {
    const byId = new Map(
      menuJson.categories.flatMap((c) => c.items.map((i) => [i.id, i]))
    );
    expect(byId.get('only-veggie')?.image).toBe('pizza_veggie');
    expect(byId.get('hawaiian-chicken')?.image).toBe('pizza_hawaiian');
    expect(byId.get('half-n-half-pizza')?.image).toBe('pizza_half_n_half');
    expect(byId.get('loaded-feast-combo')?.image).toBe('deal_loaded_feast');
    expect(byId.get('we-box-feast')?.image).toBe('deal_we_box');
    expect(byId.get('small-pizzas-special')?.image).toBe('deal_two_pizzas');
    expect(byId.get('big-table-combo')?.image).toBe('deal_big_table');
    expect(byId.get('pizza-n-wings')?.image).toBe('deal_pizza_n_wings');
    expect(byId.get('loaded-duo-deal')?.image).toBe('deal_loaded_duo');
    expect(byId.get('meltz-duo-deal')?.image).toBe('deal_meltz_duo');
    expect(byId.get('chicken-and-chips')?.image).toBe('chicken_and_chips');
    // Ensure burger-flavoured pizzas never show hamburger bun photos
    expect(byId.get('crispy-chicken-cheese-burger')?.image).not.toContain('burger_');
    expect(byId.get('flaming-crispy-chicken-cheese-burger')?.image).not.toContain('burger_');
    expect(byId.get('beef-cheese-burger')?.image).not.toContain('burger_');
  });
});

describe('cart math (add, quantity stepper, remove, totals, Rs. formatting)', () => {
  const items = buildTestMenuItems();
  const pasta = items.find((i) => i.id === 'creamy-chicken-alfredo-pasta')!;
  const halfHalf = items.find((i) => i.id === 'half-n-half-pizza')!;
  const condiment = items.find((i) => i.id === 'condiment-bag')!;

  it('formats Rs. currency with commas and no decimals', () => {
    expect(formatRs(1250)).toBe('Rs. 1,250');
    expect(formatRs(6200)).toBe('Rs. 6,200');
    expect(formatRs(25)).toBe('Rs. 25');
  });

  it('adds items, increments existing item quantity, and computes totals', () => {
    let cart: CartItem[] = [];
    cart = addItemToCart(cart, pasta, 'std', 1);
    cart = addItemToCart(cart, pasta, 'std', 2);
    cart = addItemToCart(cart, halfHalf, 'std', 1);

    expect(cart.length).toBe(2);
    expect(getCartItemCount(cart)).toBe(4);
    expect(getCartSubtotal(cart)).toBe(850 * 3 + 1250);
  });

  it('updates quantities and removes items when quantity drops to 0', () => {
    let cart: CartItem[] = [];
    cart = addItemToCart(cart, pasta, 'std', 2);
    cart = addItemToCart(cart, condiment, 'std', 1);

    cart = updateCartItemQuantity(cart, cart[0].cartId, -1);
    expect(getCartItemCount(cart)).toBe(2);
    expect(getCartSubtotal(cart)).toBe(850 + 25);

    cart = updateCartItemQuantity(cart, cart[1].cartId, -1);
    expect(cart.length).toBe(1);
    expect(getCartSubtotal(cart)).toBe(850);
  });

  it('removes a specific line item cleanly', () => {
    let cart: CartItem[] = [];
    cart = addItemToCart(cart, pasta, 'std', 1);
    cart = addItemToCart(cart, halfHalf, 'std', 1);

    cart = removeCartItem(cart, cart[0].cartId);
    expect(cart.length).toBe(1);
    expect(cart[0].itemId).toBe('half-n-half-pizza');
    expect(getCartSubtotal(cart)).toBe(1250);
  });
});

describe('live menu search', () => {
  const items = buildTestMenuItems();

  it('returns all items when query is empty or whitespace', () => {
    expect(searchMenuItems(items, '').length).toBe(133);
    expect(searchMenuItems(items, '   ').length).toBe(133);
  });

  it('filters case-insensitively by item name', () => {
    const results = searchMenuItems(items, 'lava cake');
    expect(results.length).toBeGreaterThanOrEqual(3);
    expect(results.some((i) => i.name === 'Lava Cake, 1 pc')).toBe(true);
    expect(results.some((i) => i.name === 'Lava Cake, 2 pcs')).toBe(true);
    expect(results.some((i) => i.name === 'Lava Cake, 3 pcs')).toBe(true);
  });

  it('filters by item description text', () => {
    const results = searchMenuItems(items, 'pineapple');
    expect(results.some((i) => i.name === 'Hawaiian Chicken')).toBe(true);
  });

  it('returns empty list for unmatched search query', () => {
    expect(searchMenuItems(items, 'nonexistent-dish-xyz')).toEqual([]);
  });
});

describe('SEO, AEO & GEO consistency', () => {
  it('keeps public/llms.txt synced to all 27 categories and zero outdated Chinese prices', async () => {
    const fs = await import('fs');
    const llms = fs.readFileSync('./public/llms.txt', 'utf8');
    expect(llms).toContain('All 27 Categories · 133 Items');
    expect(llms).toContain('Loaded Feast');
    expect(llms).toContain('WE-BOX');
    expect(llms).toContain('Gathering For Four');
    expect(llms).toContain('Main Sheikhupura Road, Gatwala Commercial Hub, Faisalabad');
    expect(llms).not.toContain('Chicken Chow Mein');
    expect(llms).not.toContain('PKR 699');
  });

  it('keeps index.html static JSON-LD synced to Rs. 25 – Rs. 6,200 and live deals', async () => {
    const fs = await import('fs');
    const html = fs.readFileSync('./index.html', 'utf8');
    expect(html).toContain('PKR 25 - PKR 6,200');
    expect(html).toContain('Loaded Feast (Rs. 2,250)');
    expect(html).not.toContain('Burger Deal (PKR 699)');
    expect(html).not.toContain('Chicken Chow Mein');
  });

  it('lists all 5 clean indexable main routes in public/sitemap.xml', async () => {
    const fs = await import('fs');
    const xml = fs.readFileSync('./public/sitemap.xml', 'utf8');
    expect(xml).toContain('https://cheela-fusion.vercel.app/</loc>');
    expect(xml).toContain('https://cheela-fusion.vercel.app/menu</loc>');
    expect(xml).toContain('https://cheela-fusion.vercel.app/deals</loc>');
    expect(xml).toContain('https://cheela-fusion.vercel.app/about</loc>');
    expect(xml).toContain('https://cheela-fusion.vercel.app/contact</loc>');
  });
});

describe('Chinese Specialties dynamic persons pricing (1–6 persons)', () => {
  it('includes all 10 Chinese Specialties and 2 distinct Chinese Soups defaulting to 1 Person with zero duplicates', () => {
    expect(CHINESE_SPECIALTIES_ITEMS.length).toBe(10);
    expect(CHINESE_SOUPS_ITEMS.length).toBe(2);
    const allIds = MENU_ITEMS.map((i) => i.id);
    expect(new Set(allIds).size).toBe(allIds.length);
    for (const item of [...CHINESE_SPECIALTIES_ITEMS, ...CHINESE_SOUPS_ITEMS]) {
      expect(item.personsPricing?.enabled).toBe(true);
      expect(item.personsPricing?.defaultPersons).toBe(1);
      expect(item.personsPricing?.minPersons).toBe(1);
      expect(item.personsPricing?.maxPersons).toBe(6);
      expect(item.image).toBeTruthy();
    }
  });

  it('calculates exact rounded PKR prices for Hot & Sour Soup and Chicken Corn Soup (2P base Rs. 499)', () => {
    const hotSour = CHINESE_SOUPS_ITEMS.find((i) => i.id === 'hot-and-sour-soup')!;
    const cornSoup = CHINESE_SOUPS_ITEMS.find((i) => i.id === 'chicken-corn-soup')!;
    expect(hotSour.name).toBe('Hot & Sour Soup');
    expect(cornSoup.name).toBe('Chicken Corn Soup');
    expect(hotSour.image).not.toBe(cornSoup.image);

    for (const soup of [hotSour, cornSoup]) {
      const cfg = soup.personsPricing!;
      expect(calculatePersonsPrice(cfg, 1)).toBe(250);
      expect(calculatePersonsPrice(cfg, 2)).toBe(499);
      expect(calculatePersonsPrice(cfg, 3)).toBe(749);
      expect(calculatePersonsPrice(cfg, 4)).toBe(998);
      expect(calculatePersonsPrice(cfg, 5)).toBe(1248);
      expect(calculatePersonsPrice(cfg, 6)).toBe(1497);
    }
  });

  it('calculates exact rounded PKR prices for Chicken Chow Mein (2P base Rs. 1,299)', () => {
    const chowMein = CHINESE_SPECIALTIES_ITEMS.find((i) => i.id === 'chicken-chow-mein')!;
    const cfg = chowMein.personsPricing!;
    expect(calculatePersonsPrice(cfg, 1)).toBe(650);
    expect(calculatePersonsPrice(cfg, 2)).toBe(1299);
    expect(calculatePersonsPrice(cfg, 3)).toBe(1949);
    expect(calculatePersonsPrice(cfg, 4)).toBe(2598);
    expect(calculatePersonsPrice(cfg, 5)).toBe(3248);
    expect(calculatePersonsPrice(cfg, 6)).toBe(3897);
  });

  it('respects admin custom serving overrides and multiplies persons price × cart quantity', () => {
    const cfg = {
      enabled: true,
      baseTwoPersonPrice: 1299,
      minPersons: 1,
      maxPersons: 6,
      defaultPersons: 1,
      customPrices: { 3: 1900 },
    };
    expect(calculatePersonsPrice(cfg, 3)).toBe(1900);

    const cart: CartItem[] = [
      {
        cartId: 'chicken-chow-mein:persons-3::',
        type: 'product',
        itemId: 'chicken-chow-mein',
        name: 'Chicken Chow Mein',
        variantLabel: '3 Persons',
        unitPrice: 1949,
        quantity: 2,
        artKey: 'chinese-specialties-chicken-chow-mein',
        selectedPersons: 3,
        pricePerPerson: 650,
      },
    ];
    const totals = calculateOrderTotals(cart, 'takeaway');
    expect(totals.subtotal).toBe(1949 * 2);
    expect(totals.total).toBe(3898);

    const msg = buildWhatsAppOrderMessage({
      items: cart,
      subtotal: totals.subtotal,
      deliveryCharge: 0,
      total: totals.total,
      orderType: 'takeaway',
    });
    expect(msg).toContain('1. Chicken Chow Mein');
    expect(msg).toContain('Persons: 3');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain('Price: Rs. 3,898');
  });
});
