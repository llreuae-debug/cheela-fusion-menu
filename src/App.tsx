import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Flame, Leaf, Sparkles, ArrowRight, Check, MessageCircle, Search, X } from 'lucide-react';
import {
  AddonOption,
  CartItem,
  CATEGORIES,
  CategoryId,
  DealItem,
  INITIAL_CART,
  MenuItem,
  OrderRecord,
  OrderType,
  PageView,
  RESTAURANT_INFO,
} from './data/menuData';
import {
  buildWhatsAppOrderUrl,
  calculateOrderTotals,
  loadOrderHistory,
  saveOrderToHistory,
} from './utils/whatsapp';
import { applyHeadSeo, getPageSeoMeta } from './utils/seo';
import { initAnalyticsAndVerification, trackPageView } from './utils/analytics';
import { calculatePersonsPrice, getPricePerPerson } from './utils/personsPricing';
import { Header } from './components/Header';
import { CinematicHomeExperience } from './components/cinematic/CinematicHomeExperience';
import {
  GuestReviewsSection,
  WhyChooseSection,
} from './components/HomeSections';
import { CategoryStrip } from './components/CategoryStrip';
import { MenuCard } from './components/MenuCard';
import { ValueDealsSection } from './components/ValueDealsSection';
import { QuickAnswersSection } from './components/QuickAnswersSection';
import { SocialCommunitySection } from './components/SocialCommunitySection';
import {
  DesktopCartPanel,
  MobileCartDrawer,
  MobileFloatingCartBar,
} from './components/CartPanel';
import {
  CheckoutModal,
  DealCustomizerModal,
  OrderHistoryDrawer,
  ProductDetailModal,
  SearchModal,
} from './components/Modals';
import { AboutPage, ContactPage } from './components/Pages';
import { Footer } from './components/Footer';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import {
  KineticCategoryHeading,
  KineticHeadline,
  KineticMarqueeBanner,
} from './components/KineticText';
import { AdminStudioView } from './components/admin/AdminStudioView';
import {
  DineInFloatingAssist,
  DineInStickyBadge,
  TablePickerModal,
} from './components/DineInBar';
import { DineInTable, TableZone, useStore } from './context/StoreContext';
import { prettifyTableParam } from './utils/tableQr';

const CART_STORAGE_KEY = 'cheela_fusion_cart_v2';
const BRANCH_STORAGE_KEY = 'cheela_fusion_branch_v1';
const ACTIVE_TABLE_KEY = 'cheela_fusion_active_table_v1';

const BEST_SELLER_IDS = [
  'tex-mex',
  'pepperoni-passion',
  'creamy-chicken-alfredo-pasta',
  '4-pcs-chicken-kickers',
  'potato-wedges',
  'lava-cake-1-pc',
];

interface ActiveTableState {
  id: string;
  label: string;
  zone?: TableZone;
}

function readPersistedTable(): ActiveTableState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      sessionStorage.getItem(ACTIVE_TABLE_KEY) ||
      localStorage.getItem(ACTIVE_TABLE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveTableState;
    if (parsed && parsed.id && parsed.label) return parsed;
  } catch {
    // ignore
  }
  return null;
}

function persistActiveTable(table: ActiveTableState | null) {
  try {
    if (table) {
      const json = JSON.stringify(table);
      sessionStorage.setItem(ACTIVE_TABLE_KEY, json);
      localStorage.setItem(ACTIVE_TABLE_KEY, json);
    } else {
      sessionStorage.removeItem(ACTIVE_TABLE_KEY);
      localStorage.removeItem(ACTIVE_TABLE_KEY);
    }
  } catch {
    // ignore
  }
}

function resolvePageFromLocation(): PageView {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/admin' || hash === '#/admin') return 'admin';
  if (path === '/menu' || hash === '#menu' || hash.startsWith('#menu-share=')) return 'menu';
  if (path === '/deals' || hash === '#deals') return 'deals';
  if (path === '/about' || hash === '#about') return 'about';
  if (path === '/contact' || hash === '#contact') return 'contact';
  return 'home';
}

function pageToPathname(page: PageView): string {
  switch (page) {
    case 'menu':
      return '/menu';
    case 'deals':
      return '/deals';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
    case 'home':
    default:
      return '/';
  }
}

export default function App() {
  const { state: storeState, addWaiterAlert } = useStore();
  const liveMenuItems = storeState.menuItems;
  const liveDeals = storeState.deals;
  const liveHeroImage = storeState.heroImage;

  const [activePage, setActivePage] = useState<PageView>(() =>
    resolvePageFromLocation()
  );
  const [activeCategory, setActiveCategory] = useState<CategoryId>('chinese-specialties');
  const [dietFilter, setDietFilter] = useState<'all' | 'popular' | 'veg' | 'spicy'>('all');
  const [priceSort, setPriceSort] = useState<'default' | 'asc' | 'desc'>('default');
  const [menuSearchQuery, setMenuSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = new Set(liveMenuItems.map((i) => i.id));
          const validDealIds = new Set(liveDeals.map((d) => d.id));
          const pruned = parsed.filter(
            (c: CartItem) =>
              (c.type === 'product' && validIds.has(c.itemId)) ||
              (c.type === 'deal' && validDealIds.has(c.itemId))
          );
          return pruned.length > 0 ? pruned : INITIAL_CART;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_CART;
  });

  const [orderType, setOrderType] = useState<OrderType>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const modeParam = (params.get('mode') || '').toLowerCase();
      if (modeParam === 'dinein' || modeParam === 'dine-in' || params.get('table')) {
        return 'dine-in';
      }
      if (readPersistedTable()) {
        return 'dine-in';
      }
    }
    return 'delivery';
  });

  const [activeTable, setActiveTable] = useState<ActiveTableState | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tableParam = params.get('table')?.trim();
      if (tableParam) {
        const matched = storeState.tables.find(
          (t) =>
            t.id.toLowerCase() === tableParam.toLowerCase() ||
            t.label.toLowerCase() === tableParam.toLowerCase()
        );
        const resolved: ActiveTableState = matched
          ? { id: matched.id, label: matched.label, zone: matched.zone }
          : { id: tableParam, label: prettifyTableParam(tableParam) };
        persistActiveTable(resolved);
        return resolved;
      }
    }
    return readPersistedTable();
  });

  const [tablePickerOpen, setTablePickerOpen] = useState(false);
  const [kitchenNote, setKitchenNote] = useState('');

  const [selectedBranchId, setSelectedBranchId] = useState<string>(() => {
    try {
      return localStorage.getItem(BRANCH_STORAGE_KEY) || RESTAURANT_INFO.branches[0].id;
    } catch {
      return RESTAURANT_INFO.branches[0].id;
    }
  });

  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [ordersDrawerOpen, setOrdersDrawerOpen] = useState(false);
  const [orderHistory, setOrderHistory] = useState<OrderRecord[]>(() => loadOrderHistory());

  const [detailTarget, setDetailTarget] = useState<{ item: MenuItem; variantId?: string } | null>(
    null
  );
  const [dealTarget, setDealTarget] = useState<DealItem | null>(null);
  const [checkoutState, setCheckoutState] = useState<{
    isOpen: boolean;
    mode: 'online' | 'whatsapp';
  }>({ isOpen: false, mode: 'online' });

  const [recentlyAddedDealId, setRecentlyAddedDealId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const menuAnchorRef = useRef<HTMLDivElement>(null);
  const categoryBrowserRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!window.location.hash || window.location.hash === '#top') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(BRANCH_STORAGE_KEY, selectedBranchId);
    } catch {
      // ignore
    }
  }, [selectedBranchId]);

  useEffect(() => {
    initAnalyticsAndVerification();
  }, []);

  useEffect(() => {
    applyHeadSeo(activePage, liveMenuItems, liveDeals, liveHeroImage);
    const meta = getPageSeoMeta(activePage);
    trackPageView(meta.canonicalPath, meta.title);
  }, [activePage, liveMenuItems, liveDeals, liveHeroImage]);

  useEffect(() => {
    persistActiveTable(activeTable);
  }, [activeTable]);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(resolvePageFromLocation());
      const params = new URLSearchParams(window.location.search);
      const tableParam = params.get('table')?.trim();
      const modeParam = (params.get('mode') || '').toLowerCase();
      if (tableParam) {
        const matched = storeState.tables.find(
          (t) => t.id.toLowerCase() === tableParam.toLowerCase()
        );
        setActiveTable(
          matched
            ? { id: matched.id, label: matched.label, zone: matched.zone }
            : { id: tableParam, label: prettifyTableParam(tableParam) }
        );
        setOrderType('dine-in');
      } else if (modeParam === 'dinein' || modeParam === 'dine-in') {
        setOrderType('dine-in');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activePage, storeState.tables]);

  const totals = useMemo(
    () => calculateOrderTotals(cart, orderType),
    [cart, orderType]
  );

  const selectedBranch = useMemo(
    () =>
      RESTAURANT_INFO.branches.find((b) => b.id === selectedBranchId) ||
      RESTAURANT_INFO.branches[0],
    [selectedBranchId]
  );

  const floatingWhatsAppUrl = useMemo(
    () =>
      buildWhatsAppOrderUrl({
        items: cart,
        subtotal: totals.subtotal,
        deliveryCharge: totals.deliveryCharge,
        total: totals.total,
        orderType,
        branch: selectedBranch.name,
        tableLabel: orderType === 'dine-in' ? activeTable?.label : undefined,
        notes: kitchenNote,
      }),
    [cart, totals, orderType, selectedBranch, activeTable, kitchenNote]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __cfToast?: number }).__cfToast);
    (window as unknown as { __cfToast?: number }).__cfToast = window.setTimeout(
      () => setToast(null),
      2200
    );
  };

  const handleNavigate = (page: PageView) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const basePath = pageToPathname(page);
      const nextUrl =
        page !== 'admin' && activeTable && orderType === 'dine-in'
          ? `${basePath}?mode=dinein&table=${encodeURIComponent(activeTable.id)}`
          : basePath;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestTableScan = (table: DineInTable) => {
    const next: ActiveTableState = {
      id: table.id,
      label: table.label,
      zone: table.zone,
    };
    setActiveTable(next);
    setOrderType('dine-in');
    setActivePage('home');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        `/?mode=dinein&table=${encodeURIComponent(table.id)}`
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Dine-In mode active for ${table.label}`);
  };

  const handleSelectActiveTable = (table: DineInTable) => {
    setActiveTable({ id: table.id, label: table.label, zone: table.zone });
    setOrderType('dine-in');
    setTablePickerOpen(false);
    if (typeof window !== 'undefined' && activePage !== 'admin') {
      window.history.replaceState(
        {},
        '',
        `/?mode=dinein&table=${encodeURIComponent(table.id)}`
      );
    }
    showToast(`Switched to ${table.label}`);
  };

  const handleClearToDelivery = () => {
    setActiveTable(null);
    setOrderType('delivery');
    setTablePickerOpen(false);
    if (typeof window !== 'undefined' && activePage !== 'admin') {
      window.history.replaceState({}, '', '/');
    }
    showToast('Switched to Home Delivery');
  };

  const handleWaiterRequest = (type: 'waiter' | 'bill') => {
    const tableId = activeTable?.id || 'walk-in';
    const tableLabel = activeTable?.label || 'Walk-in Table';
    addWaiterAlert({
      tableId,
      tableLabel,
      zone: activeTable?.zone,
      type,
    });
    showToast(
      type === 'bill'
        ? `Bill requested for ${tableLabel}! Our team is on the way.`
        : `Waiter called for ${tableLabel}! Someone will be right there.`
    );
  };

  const handleSelectCategory = (cat: CategoryId) => {
    setActiveCategory(cat);
    if (activePage === 'menu') {
      const el = document.getElementById(`cat-${cat}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (activePage === 'home') {
      setTimeout(() => {
        categoryBrowserRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 40);
    } else {
      setActivePage('menu');
      setTimeout(() => {
        const el = document.getElementById(`cat-${cat}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const handleOrderNow = () => {
    if (activePage !== 'home') setActivePage('home');
    setTimeout(() => {
      menuAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleScrollToDeals = () => {
    if (activePage === 'home') {
      const el = document.getElementById('value-deals');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    handleNavigate('deals');
  };

  const addProductToCart = (
    item: MenuItem,
    variantId: string,
    quantity: number,
    addons: AddonOption[] = [],
    note = '',
    selectedPersons?: number
  ) => {
    const personsConfig = item.personsPricing?.enabled ? item.personsPricing : null;
    const resolvedPersons = personsConfig
      ? Math.max(
          personsConfig.minPersons,
          Math.min(
            personsConfig.maxPersons,
            selectedPersons ??
              (variantId.startsWith('persons-')
                ? Number(variantId.replace('persons-', '')) || personsConfig.defaultPersons
                : personsConfig.defaultPersons)
          )
        )
      : undefined;

    const variant = item.variants.find((v) => v.id === variantId) || item.variants[0];
    const resolvedVariantId = resolvedPersons ? `persons-${resolvedPersons}` : variant.id;
    const resolvedVariantLabel = resolvedPersons
      ? resolvedPersons === 1
        ? '1 Person'
        : `${resolvedPersons} Persons`
      : variant.label;
    const resolvedUnitPrice =
      personsConfig && resolvedPersons
        ? calculatePersonsPrice(personsConfig, resolvedPersons)
        : variant.price;
    const resolvedPerPerson =
      personsConfig ? Math.round(getPricePerPerson(personsConfig)) : undefined;

    const addonKey = addons
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartId = `${item.id}:${resolvedVariantId}:${addonKey}:${note}`;

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.cartId === cartId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          cartId,
          type: 'product',
          itemId: item.id,
          name: item.name,
          variantLabel: resolvedVariantLabel,
          unitPrice: resolvedUnitPrice,
          quantity,
          image: item.image,
          imagePosition: item.imagePosition,
          imageSurface: item.imageSurface,
          artKey: item.artKey,
          addons: addons.length > 0 ? addons : undefined,
          note: note || undefined,
          selectedPersons: resolvedPersons,
          pricePerPerson: resolvedPerPerson,
        },
      ];
    });
    const servingSuffix = resolvedPersons ? ` (${resolvedVariantLabel})` : '';
    showToast(`Added ${quantity}× ${item.name}${servingSuffix} to your cart`);
  };

  const addDealToCart = (deal: DealItem, selectedFlavors: string[] = []) => {
    const flavorKey = selectedFlavors.join('|');
    const cartId = `deal:${deal.id}:${flavorKey}`;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.cartId === cartId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          cartId,
          type: 'deal',
          itemId: deal.id,
          name: `${deal.title}${deal.subtitle ? ` ${deal.subtitle}` : ''}`,
          variantLabel: `Deal ${deal.dealNumber}`,
          unitPrice: deal.price,
          quantity: 1,
          image: deal.image,
          imagePosition: deal.imagePosition,
          imageSurface: deal.imageSurface,
          artKey: deal.artKey,
          selectedFlavors: selectedFlavors.length > 0 ? selectedFlavors : undefined,
        },
      ];
    });
    setRecentlyAddedDealId(deal.id);
    setTimeout(() => setRecentlyAddedDealId(null), 1200);
    showToast(`Added ${deal.title} to your cart`);
  };

  const handleSelectDeal = (deal: DealItem) => {
    if (deal.pizzaSlots || deal.drinkSlot) {
      setDealTarget(deal);
    } else {
      addDealToCart(deal);
    }
  };

  const handleUpdateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveItem = (cartId: string) => {
    setCart((prev) => prev.filter((c) => c.cartId !== cartId));
  };

  const getProductCartQty = (itemId: string, variantId: string): number => {
    const exactBaseId = `${itemId}:${variantId}::`;
    const exactMatch = cart.find((c) => c.cartId === exactBaseId);
    if (exactMatch) return exactMatch.quantity;
    return cart
      .filter((c) => c.type === 'product' && c.itemId === itemId && c.cartId.startsWith(`${itemId}:${variantId}:`))
      .reduce((sum, c) => sum + c.quantity, 0);
  };

  const handleCardCartDelta = (item: MenuItem, variantId: string, delta: number) => {
    const targetId = `${item.id}:${variantId}::`;
    const existing =
      cart.find((c) => c.cartId === targetId) ||
      cart.find((c) => c.type === 'product' && c.itemId === item.id && c.cartId.startsWith(`${item.id}:${variantId}:`));
    if (!existing && delta > 0) {
      addProductToCart(item, variantId, delta);
      return;
    }
    if (existing) {
      handleUpdateQty(existing.cartId, delta);
    }
  };

  // Scroll-spy: highlight active category tab while scrolling the full menu
  useEffect(() => {
    if (activePage !== 'menu' || typeof IntersectionObserver === 'undefined') return;
    const sections = CATEGORIES.map((c) => document.getElementById(`cat-${c.id}`)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const catId = visible[0].target.id.replace(/^cat-/, '') as CategoryId;
          setActiveCategory(catId);
        }
      },
      { rootMargin: '-140px 0px -65% 0px', threshold: 0.01 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [activePage, dietFilter, menuSearchQuery]);

  const handleOrderPlaced = (order: OrderRecord) => {
    saveOrderToHistory(order);
    setOrderHistory(loadOrderHistory());
    setCart([]);
    setKitchenNote('');
    setMobileCartOpen(false);
  };

  const handleReorder = (order: OrderRecord) => {
    setCart(order.items.map((i) => ({ ...i })));
    setOrderType(order.orderType);
    showToast(`Loaded order #${order.orderNumber} into your cart`);
  };

  const activeCategoryMeta =
    CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];

  const bestSellerItems = useMemo(() => {
    const byId = new Map(liveMenuItems.map((item) => [item.id, item]));
    const picked = BEST_SELLER_IDS.map((id) => byId.get(id)).filter(
      (item): item is MenuItem => Boolean(item)
    );
    if (picked.length >= 6) return picked.slice(0, 6);
    const extras = liveMenuItems.filter(
      (item) => item.popular && !picked.some((p) => p.id === item.id)
    );
    return [...picked, ...extras].slice(0, 6);
  }, [liveMenuItems]);

  const homeCategoryItems = useMemo(() => {
    return liveMenuItems.filter((i) => i.category === activeCategory);
  }, [liveMenuItems, activeCategory]);

  const cartProps = {
    items: cart,
    orderType,
    tableLabel: orderType === 'dine-in' ? activeTable?.label : undefined,
    kitchenNote,
    onChangeKitchenNote: setKitchenNote,
    onChangeTable: () => setTablePickerOpen(true),
    onChangeOrderType: (nextType: OrderType) => {
      setOrderType(nextType);
      if (nextType === 'dine-in' && !activeTable) {
        setTablePickerOpen(true);
      }
    },
    onUpdateQty: handleUpdateQty,
    onRemoveItem: handleRemoveItem,
    onClearCart: () => {
      setCart([]);
      setKitchenNote('');
      showToast('Cart cleared');
    },
    onWhatsAppCheckout: () => {
      setMobileCartOpen(false);
      setCheckoutState({ isOpen: true, mode: 'whatsapp' });
    },
    onOnlineCheckout: () => {
      setMobileCartOpen(false);
      setCheckoutState({ isOpen: true, mode: 'online' });
    },
  };

  if (activePage === 'admin') {
    return (
      <div className="min-h-screen relative bg-transparent text-[#181412]">
        <AmbientBackdrop />
        <AdminStudioView
          onExit={() => handleNavigate('home')}
          onTestTableScan={handleTestTableScan}
          onShowToast={showToast}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] bg-[#181412] text-[#ffffff] border border-[#e0521f]/60 shadow-lg px-4 py-2.5 rounded-full flex items-center gap-2 text-xs sm:text-sm font-semibold animate-pop-in print:hidden"
          >
            <span className="w-5 h-5 rounded-full bg-[#16a34a] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-[#ffffff]" strokeWidth={3} />
            </span>
            <span className="truncate">{toast}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col bg-transparent text-[#181412]">
      <AmbientBackdrop />
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        cartCount={totals.count}
        onOpenCart={() => setMobileCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenOrders={() => setOrdersDrawerOpen(true)}
        onOrderWhatsApp={() =>
          setCheckoutState({ isOpen: true, mode: 'whatsapp' })
        }
        selectedBranchId={selectedBranchId}
        onSelectBranch={(id) => {
          setSelectedBranchId(id);
          const b = RESTAURANT_INFO.branches.find((x) => x.id === id);
          if (b) showToast(`Branch switched to ${b.name}`);
        }}
      />

      {orderType === 'dine-in' && activeTable && (
        <DineInStickyBadge
          tableLabel={activeTable.label}
          tableZone={activeTable.zone}
          onChangeTable={() => setTablePickerOpen(true)}
        />
      )}

      <main className="flex-1 min-w-0 w-full overflow-x-clip">
        {/* ================= HOME VIEW ================= */}
        {activePage === 'home' && (
          <>
            {/* Apple-Inspired Cinematic Scroll Experience */}
            <CinematicHomeExperience
              menuItems={liveMenuItems}
              deals={liveDeals}
              recentlyAddedDealId={recentlyAddedDealId}
              onAddToCart={(it, vid, q) => addProductToCart(it, vid, q)}
              onOpenDetail={(it, vid) =>
                setDetailTarget({ item: it, variantId: vid })
              }
              onSelectDeal={handleSelectDeal}
              onSelectCategory={handleSelectCategory}
              onViewFullMenu={() => handleNavigate('menu')}
              onOrderWhatsApp={() =>
                setCheckoutState({ isOpen: true, mode: 'whatsapp' })
              }
            />

            {/* Full-Width Interactive Storefront Continuation */}
            <div
              ref={menuAnchorRef}
              className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 pt-14 pb-6 scroll-mt-20"
            >
              {/* Main Content Column */}
              <div className="w-full min-w-0">
                {/* Interactive Menu Browser by Category */}
                <section
                  ref={categoryBrowserRef}
                  aria-labelledby="browse-category-heading"
                  className="scroll-mt-24"
                >
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                    <div className="space-y-1 text-left">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e0521f]">
                        Browse By Category
                      </p>
                      <h2
                        id="browse-category-heading"
                        className="font-display font-bold text-[1.65rem] sm:text-[1.9rem] leading-tight text-[#181412]"
                      >
                        {activeCategoryMeta.heading}
                      </h2>
                      <p className="text-[13.5px] text-[#5c534d]">
                        {activeCategoryMeta.tagline}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold text-[#5c534d] tabular-nums">
                        {homeCategoryItems.length}{' '}
                        {homeCategoryItems.length === 1 ? 'dish' : 'dishes'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleNavigate('menu')}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#e0521f] hover:text-[#181412] transition-colors cursor-pointer"
                      >
                        <span>Full Menu ({liveMenuItems.length} items)</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-6">
                    <CategoryStrip
                      activeCategory={activeCategory}
                      onSelectCategory={setActiveCategory}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
                    {homeCategoryItems.map((item) => (
                      <MenuCard
                        key={item.id}
                        item={item}
                        getVariantCartQty={getProductCartQty}
                        onAddToCart={(it, vid, q, sp) =>
                          addProductToCart(it, vid, q, [], '', sp)
                        }
                        onUpdateCartQuantity={handleCardCartDelta}
                        onOpenDetail={(it, vid) =>
                          setDetailTarget({ item: it, variantId: vid })
                        }
                      />
                    ))}
                  </div>
                </section>

                {/* F. Why Choose Cheela? */}
                <WhyChooseSection />

                {/* G. Authentic Guest Reviews (No Fabricated Testimonials) */}
                <GuestReviewsSection menuItems={liveMenuItems} />

                {/* H. Follow The Flavour — 9 Social Media Platforms */}
                <SocialCommunitySection />

                {/* Crawlable Full Rate Card + Quick Answers FAQ */}
                <QuickAnswersSection
                  menuItems={liveMenuItems}
                  onOrderNow={handleOrderNow}
                />
              </div>
            </div>
          </>
        )}

        {/* ================= FULL MENU PAGE ================= */}
        {activePage === 'menu' && (
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
            <div className="w-full min-w-0 space-y-5">
              {/* Kinetic Promotional Marquee Banner */}
              <KineticMarqueeBanner
                items={[
                  '27 CATEGORIES · 133 ITEMS',
                  'SMALL / MEDIUM / LARGE PIZZAS',
                  'DUO DEALS FROM RS. 550',
                  'WE-BOX RS. 2,000',
                  'LOADED FEAST RS. 2,250',
                  'MELTZ FROM RS. 500',
                  'MOLTEN LAVA CAKE RS. 400',
                ]}
              />

              <div className="glass-card-static rounded-[20px] p-6 md:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5 bg-[#f8f1e7]">
                <div className="text-left space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#111111] text-[#FFD400] text-[10.5px] font-black uppercase tracking-[0.14em]">
                      Cheela Fusion Menu · 27 Categories
                    </span>
                    <div className="inline-flex rounded-full bg-white border border-[#111111]/20 p-0.5 text-[11px] font-bold">
                      {(
                        [
                          { id: 'delivery', label: 'Delivery' },
                          { id: 'takeaway', label: 'Pickup' },
                          { id: 'dine-in', label: 'Dine In' },
                        ] as const
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setOrderType(mode.id)}
                          className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                            orderType === mode.id
                              ? 'bg-[#E0521F] text-white'
                              : 'text-[#111111] hover:bg-[#f4efe9]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <KineticHeadline
                    text="Pizza, Meltz & Loaded Sides"
                    as="h1"
                    splitBy="word"
                    className="font-display font-black text-3xl sm:text-4xl leading-tight text-[#111111] tracking-[-0.025em]"
                  />
                  <p className="text-[13.5px] text-[#5c534d] max-w-lg leading-relaxed">
                    Choose Small, Medium, or Large sizes on every pizza, customize your crust,
                    and explore all 27 categories with instant Rs. totals.
                  </p>
                </div>

                {/* Live Search + Price Sort + Filter Controls */}
                <div className="flex flex-col sm:items-end gap-2.5 shrink-0 w-full sm:w-auto">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-4 h-4 text-[#5c534d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={menuSearchQuery}
                        onChange={(e) => setMenuSearchQuery(e.target.value)}
                        placeholder="Search pizzas, meltz, deals, dips..."
                        aria-label="Search menu items"
                        className="w-full h-10 pl-10 pr-9 rounded-full bg-white border-[1.5px] border-[#111111]/25 text-xs font-semibold text-[#111111] placeholder:text-[#6b615a] focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FFD400]"
                      />
                      {menuSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setMenuSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#f4efe9] hover:bg-[#e5dfd6] flex items-center justify-center text-[#111111] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <select
                      aria-label="Sort menu by price"
                      value={priceSort}
                      onChange={(e) =>
                        setPriceSort(e.target.value as 'default' | 'asc' | 'desc')
                      }
                      className="h-10 px-3.5 rounded-full bg-white border-[1.5px] border-[#111111]/25 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FFD400] cursor-pointer"
                    >
                      <option value="default">Sort: Featured</option>
                      <option value="asc">Price: Low → High</option>
                      <option value="desc">Price: High → Low</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all' as const, label: 'All Dishes', icon: null },
                    { id: 'popular' as const, label: 'Best Sellers', icon: Sparkles },
                    { id: 'veg' as const, label: 'Vegetarian', icon: Leaf },
                    { id: 'spicy' as const, label: 'Hot', icon: Flame },
                  ].map((f) => {
                    const Icon = f.icon;
                    const active = dietFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setDietFilter(f.id)}
                        className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer border ${
                          active
                            ? 'bg-[#e0521f] text-[#ffffff] border-[#e0521f] font-semibold shadow-sm'
                            : 'bg-white/60 text-[#26201d] border-white/60 hover:bg-[#f9f4ec] font-medium'
                        }`}
                      >
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                  </div>
                </div>
              </div>

              <div className="sticky top-[76px] md:top-[86px] z-20 glass-elevated shadow-sm rounded-[20px] sm:rounded-full py-2 px-2.5">
                <CategoryStrip
                  activeCategory={activeCategory}
                  onSelectCategory={handleSelectCategory}
                />
              </div>

              {/* Render All 27 Category Sections */}
              <div className="space-y-12">
                {CATEGORIES.map((cat) => {
                  const q = menuSearchQuery.trim().toLowerCase();
                  const items = liveMenuItems.filter((i) => {
                    if (i.category !== cat.id) return false;
                    if (
                      q &&
                      !i.name.toLowerCase().includes(q) &&
                      !i.description.toLowerCase().includes(q) &&
                      !cat.heading.toLowerCase().includes(q)
                    ) {
                      return false;
                    }
                    if (dietFilter === 'popular') return Boolean(i.popular);
                    if (dietFilter === 'veg') return Boolean(i.vegetarian);
                    if (dietFilter === 'spicy') return (i.spicyLevel || 0) >= 2;
                    return true;
                  });
                  if (items.length === 0) return null;
                  const sortedItems =
                    priceSort === 'default'
                      ? items
                      : [...items].sort((a, b) => {
                          const pa = a.variants[0]?.price ?? 0;
                          const pb = b.variants[0]?.price ?? 0;
                          return priceSort === 'asc' ? pa - pb : pb - pa;
                        });
                  return (
                    <section
                      key={cat.id}
                      id={`cat-${cat.id}`}
                      className="scroll-mt-40"
                    >
                      <KineticCategoryHeading
                        title={cat.heading}
                        subtitle={cat.tagline}
                        countLabel={`${sortedItems.length} ${sortedItems.length === 1 ? 'item' : 'items'}`}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
                        {sortedItems.map((item) => (
                          <MenuCard
                            key={item.id}
                            item={item}
                            getVariantCartQty={getProductCartQty}
                            onAddToCart={(it, vid, qty, sp) =>
                              addProductToCart(it, vid, qty, [], '', sp)
                            }
                            onUpdateCartQuantity={handleCardCartDelta}
                            onOpenDetail={(it, vid) =>
                              setDetailTarget({ item: it, variantId: vid })
                            }
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>

              {/* Menu Page AEO / GEO Summary & Internal Links */}
              <section
                aria-labelledby="menu-ordering-guide-heading"
                className="mt-12 glass-card-static rounded-[24px] p-6 sm:p-8 text-left space-y-4"
              >
                <h2
                  id="menu-ordering-guide-heading"
                  className="font-display font-bold text-2xl text-[#111111]"
                >
                  Ordering From Cheela Fusion in Faisalabad
                </h2>
                <p className="text-sm text-[#38332e] leading-relaxed max-w-3xl">
                  Every item on this menu is prepared fresh to order across our two Faisalabad
                  kitchens — <strong>Gatwala Commercial Hub</strong> (Main Sheikhupura Road) and{' '}
                  <strong>Civil Lines</strong> (Near Sitara Tower, Club Road). We are open{' '}
                  <strong>{RESTAURANT_INFO.hours}</strong> for Dine In, Takeaway, and Home Delivery
                  (Rs. {RESTAURANT_INFO.deliveryCharge} flat delivery fee), with direct WhatsApp
                  ordering at <strong>{RESTAURANT_INFO.whatsappDisplay}</strong>.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleNavigate('deals')}
                    className="btn-yellow-pop h-10 px-4 rounded-full text-xs font-black uppercase tracking-wide cursor-pointer"
                  >
                    View Special Deals
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('about')}
                    className="glass-pill h-10 px-4 rounded-full text-xs font-bold cursor-pointer"
                  >
                    About Cheela
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('contact')}
                    className="glass-pill h-10 px-4 rounded-full text-xs font-bold cursor-pointer"
                  >
                    Branches &amp; Contact
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ================= SPECIAL DEALS PAGE ================= */}
        {activePage === 'deals' && (
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-10">
            <div className="w-full min-w-0 space-y-8">
              <div className="sketch-card-yellow rounded-[20px] p-6 md:p-10 text-left space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e0521f]">
                  Fresh Daily Combos
                </p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight text-[#181412]">
                  Big Flavours, Honest{' '}
                  <span className="text-[#e0521f]">Value.</span>
                </h1>
                <p className="text-sm md:text-[15px] text-[#5c534d] max-w-xl leading-relaxed">
                  Order solo Duo Deals from Rs. 550, our signature WE-BOX (Rs.
                  2,000), Loaded Feast (Rs. 2,250), or Gathering For Four (Rs.
                  3,200) for family and friends.
                </p>
              </div>

              <ValueDealsSection
                deals={liveDeals}
                layout="expanded"
                onSelectDeal={handleSelectDeal}
                recentlyAddedDealId={recentlyAddedDealId}
              />

              <div className="glass-card-static rounded-[24px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
                <div>
                  <h2 className="font-display font-bold text-xl text-[#181412]">
                    Hosting a Gathering or Office Lunch in Faisalabad?
                  </h2>
                  <p className="text-[13.5px] text-[#5c534d] mt-1">
                    Message our kitchen on WhatsApp ({RESTAURANT_INFO.whatsappDisplay}) for custom
                    group bundles, or explore all 27 categories on our full menu. Open{' '}
                    {RESTAURANT_INFO.hours}.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleNavigate('menu')}
                    className="glass-pill min-h-[44px] px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wide whitespace-nowrap cursor-pointer"
                  >
                    Full Menu
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckoutState({ isOpen: true, mode: 'whatsapp' })
                    }
                    className="btn-green min-h-[44px] px-6 py-2.5 rounded-full font-semibold text-sm whitespace-nowrap cursor-pointer"
                  >
                    Order via WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= ABOUT & CONTACT ================= */}
        {activePage === 'about' && (
          <AboutPage
            heroImage={liveHeroImage}
            onExploreMenu={() => handleNavigate('menu')}
            onViewDeals={() => handleNavigate('deals')}
            onContact={() => handleNavigate('contact')}
          />
        )}
        {activePage === 'contact' && (
          <ContactPage
            onExploreMenu={() => handleNavigate('menu')}
            onViewDeals={() => handleNavigate('deals')}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategory}
      />

      {/* Mobile Floating Cart Button & Drawer */}
      <MobileFloatingCartBar
        count={totals.count}
        total={totals.total}
        onOpen={() => setMobileCartOpen(true)}
      />
      <MobileCartDrawer
        {...cartProps}
        isOpen={mobileCartOpen}
        onClose={() => setMobileCartOpen(false)}
      />

      {/* Modals */}
      <ProductDetailModal
        item={detailTarget?.item || null}
        initialVariantId={detailTarget?.variantId}
        onClose={() => setDetailTarget(null)}
        onAdd={(item, vid, q, addons, note) =>
          addProductToCart(item, vid, q, addons, note)
        }
      />

      <DealCustomizerModal
        deal={dealTarget}
        onClose={() => setDealTarget(null)}
        onAddDeal={(deal, flavors) => addDealToCart(deal, flavors)}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onQuickAdd={(item) => addProductToCart(item, item.defaultVariantId, 1)}
        onOpenDetail={(item) => setDetailTarget({ item })}
      />

      <CheckoutModal
        isOpen={checkoutState.isOpen}
        mode={checkoutState.mode}
        items={cart}
        orderType={orderType}
        branchId={selectedBranchId}
        tableId={orderType === 'dine-in' ? activeTable?.id : undefined}
        tableLabel={orderType === 'dine-in' ? activeTable?.label : undefined}
        kitchenNote={kitchenNote}
        onChangeKitchenNote={setKitchenNote}
        onOpenTablePicker={() => setTablePickerOpen(true)}
        onChangeOrderType={setOrderType}
        onClose={() => setCheckoutState((prev) => ({ ...prev, isOpen: false }))}
        onOrderPlaced={handleOrderPlaced}
      />

      <TablePickerModal
        isOpen={tablePickerOpen}
        tables={storeState.tables}
        activeTableId={activeTable?.id}
        onSelect={handleSelectActiveTable}
        onClearToDelivery={handleClearToDelivery}
        onClose={() => setTablePickerOpen(false)}
      />

      <OrderHistoryDrawer
        isOpen={ordersDrawerOpen}
        orders={orderHistory}
        onClose={() => setOrdersDrawerOpen(false)}
        onReorder={handleReorder}
      />

      {/* Floating WhatsApp Ordering Button (+92 339 0007107) — Desktop & Mobile */}
      <a
        href={floatingWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat and order on WhatsApp ${RESTAURANT_INFO.whatsappDisplay}`}
        className={`fixed left-4 z-30 glass-dark h-11 rounded-full text-[#ffffff] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 px-4 shadow-[0_12px_28px_rgba(24,20,18,0.28)] hover:bg-[#15803d]/90 transition-colors ${
          totals.count > 0 ? 'bottom-[74px] sm:bottom-4' : 'bottom-5 sm:bottom-4'
        }`}
      >
        <span className="w-6 h-6 rounded-full bg-[#22c55e] text-[#ffffff] flex items-center justify-center shrink-0">
          <MessageCircle className="w-3.5 h-3.5" />
        </span>
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </a>

      {/* Floating Call Waiter / Request Bill Assist in Dine-In Mode */}
      {orderType === 'dine-in' && activeTable && (
        <DineInFloatingAssist
          tableLabel={activeTable.label}
          cartBarVisible={totals.count > 0}
          onRequest={handleWaiterRequest}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-24 lg:bottom-6 z-50 max-w-[calc(100vw-2rem)] bg-[#181412] text-[#ffffff] border border-[#e0521f]/60 shadow-lg px-4 py-2.5 rounded-full flex items-center gap-2 text-xs sm:text-sm font-semibold animate-pop-in"
        >
          <span className="w-5 h-5 rounded-full bg-[#16a34a] flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-[#ffffff]" strokeWidth={3} />
          </span>
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
