import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
} from 'react';
import {
  CATEGORIES,
  CategoryId,
  DealItem,
  DietaryTag,
  HERO_PIZZA_IMAGE,
  ImageCropPosition,
  ImageSurface,
  ItemNutrition,
  MENU_ITEMS,
  MenuItem,
  ProductVariant,
  SpiceLevel,
  VALUE_DEALS,
} from '../data/menuData';
import { calculatePersonsPrice, PersonsPricingConfig } from '../utils/personsPricing';

export const STUDIO_STORE_KEY = 'cheela_fusion_store_v10_chinese_soups';
export const TABLES_STORE_KEY = 'cheela_fusion_tables_v1';
export const WAITER_ALERTS_KEY = 'cheela_fusion_waiter_alerts_v1';

const LEGACY_KEYS = [
  'cheela_studio_store_v1',
  'cheela_fusion_store_v2',
  'cheela_fusion_store_v3_pizza',
  'cheela_fusion_store_v4_sizes',
  'cheela_fusion_store_v5_exact_photos',
  'cheela_fusion_store_v6_verified_images',
  'cheela_fusion_store_v7_portion_photos',
  'cheela_fusion_store_v8_chinese_persons',
  'cheela_fusion_store_v9_hot_sour_soup',
  'cheela_custom_draft_v1',
  'cheela_custom_bag_v1',
];

export type StudioEntityKind = 'menu';

export type StudioCategoryFilter = 'all' | CategoryId;

export interface UnifiedStudioProduct {
  uid: string; // `menu:${id}`
  kind: StudioEntityKind;
  id: string;
  name: string;
  category: CategoryId;
  categoryLabel: string;
  description: string;
  price: number;
  variants: ProductVariant[];
  defaultVariantId: string;
  compareAtPrice?: number;
  spiceLevel: SpiceLevel;
  dietaryTags: DietaryTag[];
  nutrition: ItemNutrition;
  image?: string;
  imagePosition: ImageCropPosition;
  imageSurface: ImageSurface;
  artKey?: string;
  available: boolean;
  variantId?: string;
  personsPricing?: PersonsPricingConfig;
}

export type TableZone =
  | 'Ground Floor'
  | 'Indoor AC'
  | 'Family Hall'
  | 'Outdoor';

export const TABLE_ZONES: TableZone[] = [
  'Ground Floor',
  'Indoor AC',
  'Family Hall',
  'Outdoor',
];

export interface DineInTable {
  id: string;
  label: string;
  capacity?: number;
  zone: TableZone;
  active: boolean;
  createdAt: string;
}

export interface WaiterAlert {
  id: string;
  tableId: string;
  tableLabel: string;
  zone?: TableZone;
  type: 'waiter' | 'bill';
  createdAt: string;
  resolved: boolean;
}

export const DEFAULT_TABLES: DineInTable[] = [
  {
    id: 'table-1',
    label: 'Table 1',
    capacity: 2,
    zone: 'Ground Floor',
    active: true,
    createdAt: '2026-01-01T10:00:00.000Z',
  },
  {
    id: 'table-2',
    label: 'Table 2',
    capacity: 4,
    zone: 'Indoor AC',
    active: true,
    createdAt: '2026-01-01T10:01:00.000Z',
  },
  {
    id: 'table-3',
    label: 'Table 3',
    capacity: 4,
    zone: 'Indoor AC',
    active: true,
    createdAt: '2026-01-01T10:02:00.000Z',
  },
  {
    id: 'family-booth-a',
    label: 'Family Booth A',
    capacity: 6,
    zone: 'Family Hall',
    active: true,
    createdAt: '2026-01-01T10:03:00.000Z',
  },
];

export interface StudioState {
  menuItems: MenuItem[];
  deals: DealItem[];
  heroImage: string;
  tables: DineInTable[];
  waiterAlerts: WaiterAlert[];
}

export interface UpsertProductPayload {
  kind: StudioEntityKind;
  id?: string;
  name: string;
  category: CategoryId;
  description: string;
  price: number;
  variants?: ProductVariant[];
  defaultVariantId?: string;
  compareAtPrice?: number;
  spiceLevel: SpiceLevel;
  dietaryTags: DietaryTag[];
  nutrition: ItemNutrition;
  image?: string;
  imagePosition?: ImageCropPosition;
  imageSurface?: ImageSurface;
  artKey?: string;
  available: boolean;
  personsPricing?: PersonsPricingConfig;
}

type StudioAction =
  | { type: 'UPSERT_PRODUCT'; payload: UpsertProductPayload }
  | { type: 'DELETE_PRODUCT'; kind: StudioEntityKind; id: string }
  | { type: 'TOGGLE_AVAILABILITY'; kind: StudioEntityKind; id: string }
  | { type: 'UPDATE_PRICE'; kind: StudioEntityKind; id: string; price: number; variantId?: string }
  | {
      type: 'UPDATE_DEAL_PHOTO';
      dealId: string;
      image?: string;
      imagePosition?: ImageCropPosition;
      imageSurface?: ImageSurface;
    }
  | { type: 'UPDATE_HERO_IMAGE'; image: string }
  | {
      type: 'UPSERT_TABLE';
      payload: {
        id?: string;
        label: string;
        capacity?: number;
        zone: TableZone;
        active: boolean;
      };
    }
  | { type: 'TOGGLE_TABLE_ACTIVE'; id: string }
  | { type: 'DELETE_TABLE'; id: string }
  | {
      type: 'BULK_GENERATE_TABLES';
      from: number;
      to: number;
      zone: TableZone;
      capacity?: number;
    }
  | {
      type: 'ADD_WAITER_ALERT';
      payload: {
        tableId: string;
        tableLabel: string;
        zone?: TableZone;
        type: 'waiter' | 'bill';
      };
    }
  | { type: 'RESOLVE_WAITER_ALERT'; id: string }
  | { type: 'CLEAR_RESOLVED_ALERTS' }
  | { type: 'SYNC_ALERTS_FROM_STORAGE'; alerts: WaiterAlert[] }
  | { type: 'SYNC_TABLES_FROM_STORAGE'; tables: DineInTable[] }
  | { type: 'RESET_DEMO_DATA' };

const DEFAULT_STATE: StudioState = {
  menuItems: MENU_ITEMS,
  deals: VALUE_DEALS,
  heroImage: HERO_PIZZA_IMAGE,
  tables: DEFAULT_TABLES,
  waiterAlerts: [],
};

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`
  );
}

function getCategoryLabel(cat: CategoryId): string {
  return CATEGORIES.find((c) => c.id === cat)?.label || cat;
}

function inferImageSurface(image: string | undefined, existing?: ImageSurface): ImageSurface {
  if (existing) return existing;
  if (!image) return 'dark';
  if (image.startsWith('data:')) return 'dark';
  return 'dark';
}

function studioReducer(state: StudioState, action: StudioAction): StudioState {
  switch (action.type) {
    case 'UPSERT_PRODUCT': {
      const p = action.payload;
      const targetId = p.id || `${slugify(p.name)}-${Math.floor(100 + Math.random() * 900)}`;
      const existingIdx = state.menuItems.findIndex((i) => i.id === targetId);

      if (existingIdx >= 0) {
        const existing = state.menuItems[existingIdx];
        let updatedVariants: ProductVariant[];
        if (p.variants && p.variants.length > 0) {
          updatedVariants = p.variants.map((v) => ({
            ...v,
            price: Math.max(0, Math.round(v.price)),
          }));
        } else {
          updatedVariants = existing.variants.map((v, idx) =>
            v.id === existing.defaultVariantId || (existing.variants.length === 1 && idx === 0)
              ? { ...v, price: p.price }
              : v
          );
        }
        const defVarId =
          p.defaultVariantId && updatedVariants.some((v) => v.id === p.defaultVariantId)
            ? p.defaultVariantId
            : existing.defaultVariantId && updatedVariants.some((v) => v.id === existing.defaultVariantId)
            ? existing.defaultVariantId
            : updatedVariants[0].id;

        const nextSurface = p.image
          ? p.image !== existing.image
            ? inferImageSurface(p.image, p.imageSurface)
            : p.imageSurface || existing.imageSurface || inferImageSurface(p.image)
          : 'dark';

        const next = [...state.menuItems];
        next[existingIdx] = {
          ...existing,
          name: p.name,
          category: p.category,
          description: p.description,
          spicyLevel: p.spiceLevel,
          dietaryTags: p.dietaryTags,
          vegetarian: p.dietaryTags.includes('Veg'),
          popular: p.dietaryTags.includes('Bestseller') || existing.popular,
          badge:
            p.compareAtPrice && p.compareAtPrice > p.price
              ? `${Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)}% OFF`
              : p.dietaryTags.includes('New')
              ? 'NEW DROP'
              : p.dietaryTags.includes('Bestseller')
              ? 'Bestseller'
              : existing.badge,
          compareAtPrice: p.compareAtPrice,
          available: p.available,
          nutrition: p.nutrition,
          image: p.image || existing.image,
          imagePosition: p.imagePosition || existing.imagePosition || 'center',
          imageSurface: nextSurface,
          artKey: p.artKey || existing.artKey,
          variants: updatedVariants,
          defaultVariantId: defVarId,
          personsPricing: p.personsPricing,
        };
        return { ...state, menuItems: next };
      }

      const newVariants: ProductVariant[] =
        p.variants && p.variants.length > 0
          ? p.variants.map((v) => ({
              ...v,
              price: Math.max(0, Math.round(v.price)),
            }))
          : [{ id: 'std', label: 'Standard', shortLabel: 'Standard', price: p.price }];

      const newMenuItem: MenuItem = {
        id: targetId,
        name: p.name,
        category: p.category,
        description: p.description,
        image: p.image || undefined,
        imagePosition: p.imagePosition || 'center',
        imageSurface: inferImageSurface(p.image, p.imageSurface),
        artKey: p.artKey || `${p.category}-generic`,
        variants: newVariants,
        defaultVariantId:
          p.defaultVariantId && newVariants.some((v) => v.id === p.defaultVariantId)
            ? p.defaultVariantId
            : newVariants[0].id,
        compareAtPrice: p.compareAtPrice,
        available: p.available,
        dietaryTags: p.dietaryTags,
        nutrition: p.nutrition,
        vegetarian: p.dietaryTags.includes('Veg'),
        popular: p.dietaryTags.includes('Bestseller'),
        badge:
          p.compareAtPrice && p.compareAtPrice > p.price
            ? `${Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)}% OFF`
            : p.dietaryTags.includes('New')
            ? 'NEW DROP'
            : undefined,
        spicyLevel: p.spiceLevel,
        prepTime: '15–20 min',
        personsPricing: p.personsPricing,
      };
      return { ...state, menuItems: [newMenuItem, ...state.menuItems] };
    }

    case 'DELETE_PRODUCT': {
      return {
        ...state,
        menuItems: state.menuItems.filter((i) => i.id !== action.id),
      };
    }

    case 'TOGGLE_AVAILABILITY': {
      return {
        ...state,
        menuItems: state.menuItems.map((i) =>
          i.id === action.id ? { ...i, available: i.available === false } : i
        ),
      };
    }

    case 'UPDATE_PRICE': {
      const safePrice = Math.max(0, Math.round(action.price));
      return {
        ...state,
        menuItems: state.menuItems.map((i) => {
          if (i.id !== action.id) return i;
          const targetVariantId = action.variantId || i.defaultVariantId;
          return {
            ...i,
            variants: i.variants.map((v) =>
              v.id === targetVariantId ? { ...v, price: safePrice } : v
            ),
          };
        }),
      };
    }

    case 'UPDATE_DEAL_PHOTO': {
      return {
        ...state,
        deals: state.deals.map((d) =>
          d.id === action.dealId
            ? {
                ...d,
                image: action.image || undefined,
                imagePosition: action.imagePosition || d.imagePosition || 'center',
                imageSurface: action.image
                  ? inferImageSurface(action.image, action.imageSurface)
                  : 'dark',
              }
            : d
        ),
      };
    }

    case 'UPDATE_HERO_IMAGE': {
      return {
        ...state,
        heroImage: action.image || HERO_PIZZA_IMAGE,
      };
    }

    case 'UPSERT_TABLE': {
      const p = action.payload;
      const trimmedLabel = p.label.trim();
      if (!trimmedLabel) return state;
      const existingIdx = p.id
        ? state.tables.findIndex((t) => t.id === p.id)
        : -1;
      if (existingIdx >= 0) {
        const next = [...state.tables];
        next[existingIdx] = {
          ...next[existingIdx],
          label: trimmedLabel,
          capacity: p.capacity && p.capacity > 0 ? Math.round(p.capacity) : undefined,
          zone: p.zone,
          active: p.active,
        };
        return { ...state, tables: next };
      }
      let baseId = slugify(trimmedLabel);
      let uniqueId = baseId;
      let counter = 2;
      while (state.tables.some((t) => t.id === uniqueId)) {
        uniqueId = `${baseId}-${counter++}`;
      }
      const newTable: DineInTable = {
        id: uniqueId,
        label: trimmedLabel,
        capacity: p.capacity && p.capacity > 0 ? Math.round(p.capacity) : undefined,
        zone: p.zone,
        active: p.active,
        createdAt: new Date().toISOString(),
      };
      return { ...state, tables: [...state.tables, newTable] };
    }

    case 'TOGGLE_TABLE_ACTIVE': {
      return {
        ...state,
        tables: state.tables.map((t) =>
          t.id === action.id ? { ...t, active: !t.active } : t
        ),
      };
    }

    case 'DELETE_TABLE': {
      return {
        ...state,
        tables: state.tables.filter((t) => t.id !== action.id),
      };
    }

    case 'BULK_GENERATE_TABLES': {
      const start = Math.max(1, Math.min(action.from, action.to));
      const end = Math.min(start + 49, Math.max(action.from, action.to));
      const existingIds = new Set(state.tables.map((t) => t.id));
      const existingLabels = new Set(
        state.tables.map((t) => t.label.trim().toLowerCase())
      );
      const additions: DineInTable[] = [];
      for (let num = start; num <= end; num++) {
        const id = `table-${num}`;
        const label = `Table ${num}`;
        if (!existingIds.has(id) && !existingLabels.has(label.toLowerCase())) {
          additions.push({
            id,
            label,
            capacity: action.capacity && action.capacity > 0 ? action.capacity : 4,
            zone: action.zone,
            active: true,
            createdAt: new Date().toISOString(),
          });
        }
      }
      if (additions.length === 0) return state;
      return { ...state, tables: [...state.tables, ...additions] };
    }

    case 'ADD_WAITER_ALERT': {
      const newAlert: WaiterAlert = {
        id: `alert-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        tableId: action.payload.tableId,
        tableLabel: action.payload.tableLabel,
        zone: action.payload.zone,
        type: action.payload.type,
        createdAt: new Date().toISOString(),
        resolved: false,
      };
      return {
        ...state,
        waiterAlerts: [newAlert, ...state.waiterAlerts].slice(0, 40),
      };
    }

    case 'RESOLVE_WAITER_ALERT': {
      return {
        ...state,
        waiterAlerts: state.waiterAlerts.map((a) =>
          a.id === action.id ? { ...a, resolved: true } : a
        ),
      };
    }

    case 'CLEAR_RESOLVED_ALERTS': {
      return {
        ...state,
        waiterAlerts: state.waiterAlerts.filter((a) => !a.resolved),
      };
    }

    case 'SYNC_ALERTS_FROM_STORAGE': {
      return { ...state, waiterAlerts: action.alerts };
    }

    case 'SYNC_TABLES_FROM_STORAGE': {
      return { ...state, tables: action.tables };
    }

    case 'RESET_DEMO_DATA':
      return { ...DEFAULT_STATE, tables: state.tables, waiterAlerts: state.waiterAlerts };

    default:
      return state;
  }
}

interface StoreContextValue {
  state: StudioState;
  unifiedProducts: UnifiedStudioProduct[];
  upsertProduct: (payload: UpsertProductPayload) => void;
  deleteProduct: (kind: StudioEntityKind, id: string) => void;
  toggleAvailability: (kind: StudioEntityKind, id: string) => void;
  updatePrice: (kind: StudioEntityKind, id: string, price: number, variantId?: string) => void;
  updateDealPhoto: (
    dealId: string,
    image?: string,
    imagePosition?: ImageCropPosition,
    imageSurface?: ImageSurface
  ) => void;
  updateHeroImage: (image: string) => void;
  upsertTable: (payload: {
    id?: string;
    label: string;
    capacity?: number;
    zone: TableZone;
    active: boolean;
  }) => void;
  toggleTableActive: (id: string) => void;
  deleteTable: (id: string) => void;
  bulkGenerateTables: (
    from: number,
    to: number,
    zone: TableZone,
    capacity?: number
  ) => void;
  addWaiterAlert: (payload: {
    tableId: string;
    tableLabel: string;
    zone?: TableZone;
    type: 'waiter' | 'bill';
  }) => void;
  resolveWaiterAlert: (id: string) => void;
  clearResolvedAlerts: () => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function purgeLegacyStorage() {
  try {
    LEGACY_KEYS.forEach((key) => {
      localStorage.removeItem(key);
    });
  } catch {
    // ignore storage errors
  }
}

function loadInitialState(): StudioState {
  purgeLegacyStorage();
  try {
    const raw = localStorage.getItem(STUDIO_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudioState>;
      if (Array.isArray(parsed.menuItems) && parsed.menuItems.length > 0) {
        const canonicalMap = new Map(MENU_ITEMS.map((m) => [m.id, m]));
        const hydratedItems = parsed.menuItems.map((savedItem) => {
          const canonical = canonicalMap.get(savedItem.id);
          const image = savedItem.image || canonical?.image;
          return {
            ...savedItem,
            image,
            imagePosition: savedItem.imagePosition || canonical?.imagePosition || 'center',
            imageSurface: savedItem.imageSurface || canonical?.imageSurface || inferImageSurface(image),
          };
        });

        const canonicalDealsMap = new Map(VALUE_DEALS.map((d) => [d.id, d]));
        const hydratedDeals =
          Array.isArray(parsed.deals) && parsed.deals.length > 0
            ? parsed.deals.map((d) => {
                const canonical = canonicalDealsMap.get(d.id);
                const image = d.image || canonical?.image;
                return {
                  ...d,
                  image,
                  imagePosition: d.imagePosition || canonical?.imagePosition || 'center',
                  imageSurface:
                    d.imageSurface || canonical?.imageSurface || inferImageSurface(image),
                };
              })
            : VALUE_DEALS;

        let loadedTables: DineInTable[] = DEFAULT_TABLES;
        if (Array.isArray(parsed.tables)) {
          loadedTables = parsed.tables;
        } else {
          try {
            const tblRaw = localStorage.getItem(TABLES_STORE_KEY);
            if (tblRaw) {
              const parsedTbl = JSON.parse(tblRaw);
              if (Array.isArray(parsedTbl)) loadedTables = parsedTbl;
            }
          } catch {
            // ignore
          }
        }

        let loadedAlerts: WaiterAlert[] = [];
        try {
          const alertRaw = localStorage.getItem(WAITER_ALERTS_KEY);
          if (alertRaw) {
            const parsedAlerts = JSON.parse(alertRaw);
            if (Array.isArray(parsedAlerts)) loadedAlerts = parsedAlerts;
          }
        } catch {
          // ignore
        }

        return {
          menuItems: hydratedItems,
          deals: hydratedDeals,
          heroImage: parsed.heroImage || HERO_PIZZA_IMAGE,
          tables: loadedTables,
          waiterAlerts: loadedAlerts,
        };
      }
    }
  } catch {
    // ignore storage errors
  }

  let fallbackTables: DineInTable[] = DEFAULT_TABLES;
  let fallbackAlerts: WaiterAlert[] = [];
  try {
    const tblRaw = localStorage.getItem(TABLES_STORE_KEY);
    if (tblRaw) {
      const parsedTbl = JSON.parse(tblRaw);
      if (Array.isArray(parsedTbl)) fallbackTables = parsedTbl;
    }
    const alertRaw = localStorage.getItem(WAITER_ALERTS_KEY);
    if (alertRaw) {
      const parsedAlerts = JSON.parse(alertRaw);
      if (Array.isArray(parsedAlerts)) fallbackAlerts = parsedAlerts;
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_STATE, tables: fallbackTables, waiterAlerts: fallbackAlerts };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(studioReducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      const { waiterAlerts: _omitAlerts, ...persistedCore } = state;
      localStorage.setItem(STUDIO_STORE_KEY, JSON.stringify(persistedCore));
      localStorage.setItem(TABLES_STORE_KEY, JSON.stringify(state.tables));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(WAITER_ALERTS_KEY, JSON.stringify(state.waiterAlerts));
    } catch {
      // ignore storage quota errors
    }
  }, [state.waiterAlerts]);

  // Cross-tab live sync for waiter/bill alerts and table updates
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === WAITER_ALERTS_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            dispatch({ type: 'SYNC_ALERTS_FROM_STORAGE', alerts: parsed });
          }
        } catch {
          // ignore
        }
      }
      if (e.key === TABLES_STORE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            dispatch({ type: 'SYNC_TABLES_FROM_STORAGE', tables: parsed });
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const unifiedProducts = useMemo<UnifiedStudioProduct[]>(() => {
    return state.menuItems.map((item) => {
      const defVar =
        item.variants.find((v) => v.id === item.defaultVariantId) ||
        item.variants[0];
      const tags = new Set<DietaryTag>(item.dietaryTags || []);
      if (item.vegetarian) tags.add('Veg');
      if (item.popular) tags.add('Bestseller');

      return {
        uid: `menu:${item.id}`,
        kind: 'menu',
        id: item.id,
        name: item.name,
        category: item.category,
        categoryLabel: getCategoryLabel(item.category),
        description: item.description,
        price:
          item.personsPricing?.enabled
            ? calculatePersonsPrice(item.personsPricing, item.personsPricing.defaultPersons || 1)
            : defVar?.price ?? 0,
        variants: item.variants,
        defaultVariantId: item.defaultVariantId,
        personsPricing: item.personsPricing,
        compareAtPrice: item.compareAtPrice,
        spiceLevel: (item.spicyLevel ?? 1) as SpiceLevel,
        dietaryTags: Array.from(tags),
        nutrition: item.nutrition || {
          kcal: item.category === 'drinks' || item.category === 'dips' ? 110 : 420,
          protein_g: item.category === 'drinks' || item.category === 'dips' ? 0 : 22,
          carbs_g: item.category === 'drinks' || item.category === 'dips' ? 24 : 42,
          fat_g: item.category === 'drinks' || item.category === 'dips' ? 0 : 15,
        },
        image: item.image,
        imagePosition: item.imagePosition || 'center',
        imageSurface: inferImageSurface(item.image, item.imageSurface),
        artKey: item.artKey,
        available: item.available !== false,
        variantId: defVar?.id,
      };
    });
  }, [state]);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      unifiedProducts,
      upsertProduct: (payload) => dispatch({ type: 'UPSERT_PRODUCT', payload }),
      deleteProduct: (kind, id) => dispatch({ type: 'DELETE_PRODUCT', kind, id }),
      toggleAvailability: (kind, id) =>
        dispatch({ type: 'TOGGLE_AVAILABILITY', kind, id }),
      updatePrice: (kind, id, price, variantId) =>
        dispatch({ type: 'UPDATE_PRICE', kind, id, price, variantId }),
      updateDealPhoto: (dealId, image, imagePosition, imageSurface) =>
        dispatch({
          type: 'UPDATE_DEAL_PHOTO',
          dealId,
          image,
          imagePosition,
          imageSurface,
        }),
      updateHeroImage: (image) => dispatch({ type: 'UPDATE_HERO_IMAGE', image }),
      upsertTable: (payload) => dispatch({ type: 'UPSERT_TABLE', payload }),
      toggleTableActive: (id) => dispatch({ type: 'TOGGLE_TABLE_ACTIVE', id }),
      deleteTable: (id) => dispatch({ type: 'DELETE_TABLE', id }),
      bulkGenerateTables: (from, to, zone, capacity) =>
        dispatch({ type: 'BULK_GENERATE_TABLES', from, to, zone, capacity }),
      addWaiterAlert: (payload) => dispatch({ type: 'ADD_WAITER_ALERT', payload }),
      resolveWaiterAlert: (id) => dispatch({ type: 'RESOLVE_WAITER_ALERT', id }),
      clearResolvedAlerts: () => dispatch({ type: 'CLEAR_RESOLVED_ALERTS' }),
      resetDemoData: () => dispatch({ type: 'RESET_DEMO_DATA' }),
    }),
    [state, unifiedProducts]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
