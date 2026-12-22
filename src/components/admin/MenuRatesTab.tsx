import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Megaphone,
  RotateCcw,
  Check,
  LayoutGrid,
  List,
  AlertTriangle,
  Camera,
} from 'lucide-react';
import { CATEGORIES, SPICE_LEVELS } from '../../data/menuData';
import {
  StudioCategoryFilter,
  UnifiedStudioProduct,
  useStore,
} from '../../context/StoreContext';
import { ProductFormModal } from './ProductFormModal';
import { DishArtwork } from '../Doodles';

interface MenuRatesTabProps {
  onDesignAd: (product: UnifiedStudioProduct) => void;
  onShowToast: (msg: string) => void;
}

const FILTER_PILLS: { id: StudioCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Items' },
  ...CATEGORIES.map((c) => ({ id: c.id as StudioCategoryFilter, label: c.label })),
];

export const MenuRatesTab: React.FC<MenuRatesTabProps> = ({
  onDesignAd,
  onShowToast,
}) => {
  const {
    unifiedProducts,
    upsertProduct,
    deleteProduct,
    toggleAvailability,
    updatePrice,
    resetDemoData,
  } = useStore();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<StudioCategoryFilter>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<UnifiedStudioProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedStudioProduct | null>(
    null
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unifiedProducts.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.dietaryTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [unifiedProducts, query, catFilter]);

  const stats = useMemo(() => {
    const total = unifiedProducts.length;
    const inStock = unifiedProducts.filter((p) => p.available).length;
    const catCount = CATEGORIES.length;
    const avgPrice =
      total === 0
        ? 0
        : Math.round(
            unifiedProducts.reduce((s, p) => s + p.price, 0) / total
          );
    return { total, inStock, catCount, avgPrice };
  }, [unifiedProducts]);

  const startInlinePrice = (p: UnifiedStudioProduct) => {
    setInlinePriceId(p.uid);
    setInlinePriceValue(String(p.price));
  };

  const commitInlinePrice = (p: UnifiedStudioProduct) => {
    const num = Number(inlinePriceValue);
    if (!Number.isNaN(num) && num >= 0 && num !== p.price) {
      updatePrice(p.kind, p.id, num, p.defaultVariantId);
      onShowToast(`Rate updated! ${p.name} → PKR ${Math.round(num)}`);
    }
    setInlinePriceId(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Frosted KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Items', value: stats.total, accent: 'border-[#e0521f]/40', num: 'text-[#111111]' },
          { label: 'In Stock', value: stats.inStock, accent: 'border-[#16a34a]/40', num: 'text-[#15803d]' },
          { label: 'Categories', value: stats.catCount, accent: 'border-[#181412]/15', num: 'text-[#111111]' },
          { label: 'Avg. Rate', value: `PKR ${stats.avgPrice}`, accent: 'border-[#e0521f]/40', num: 'text-[#c64112]' },
        ].map((card) => (
          <div
            key={card.label}
            className={`glass-card-static rounded-[20px] p-4 sm:p-5 border ${card.accent}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#3a322d]">
              {card.label}
            </p>
            <p className={`font-extrabold text-2xl sm:text-[1.75rem] leading-tight mt-1 tabular-nums ${card.num}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Controls Toolbar */}
      <div className="glass-card-static rounded-[20px] p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#4a413b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes, categories, tags..."
              className="w-full min-h-[44px] pl-10 pr-3 rounded-[14px] bg-[#ffffff] border border-[#d5ccc2] text-[#111111] placeholder:text-[#6b615a] text-sm font-medium focus:outline-none focus:border-[#e0521f]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Grid / Table toggle */}
            <div className="inline-flex rounded-[12px] border border-[#d5ccc2] bg-[#f4efe9] overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`w-11 h-11 flex items-center justify-center cursor-pointer transition-colors ${
                  viewMode === 'grid' ? 'bg-[#111111] text-[#ffffff]' : 'text-[#3a322d] hover:text-[#111111]'
                }`}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`w-11 h-11 flex items-center justify-center cursor-pointer transition-colors ${
                  viewMode === 'table' ? 'bg-[#111111] text-[#ffffff]' : 'text-[#3a322d] hover:text-[#111111]'
                }`}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="min-h-[44px] px-3.5 rounded-[12px] bg-[#ffffff] border border-[#d5ccc2] text-[#111111] hover:bg-[#f4efe9] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Reset all demo products and rates"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="btn-red min-h-[44px] px-4 rounded-[12px] text-[#ffffff] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2.8} />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {FILTER_PILLS.map((pill) => {
            const active = catFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCatFilter(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-[#111111] text-[#ffffff] border-[#111111] shadow-sm'
                    : 'bg-[#ffffff] text-[#2c2521] border-[#d5ccc2] hover:border-[#e0521f] hover:text-[#111111]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="glass-card-static rounded-[20px] p-10 text-center">
          <p className="font-bold text-2xl text-[#111111]">No matching items</p>
          <p className="text-sm text-[#4a413b] mt-1">
            Try clearing your search or switching category pills.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((product) => {
            const spice = SPICE_LEVELS[product.spiceLevel];
            const isEditingPrice = inlinePriceId === product.uid;
            const discountPct =
              product.compareAtPrice && product.compareAtPrice > product.price
                ? Math.round(
                    ((product.compareAtPrice - product.price) /
                      product.compareAtPrice) *
                      100
                  )
                : 0;

            return (
              <article
                key={product.uid}
                className={`group glass-card rounded-[20px] overflow-hidden flex flex-col justify-between ${
                  !product.available ? 'opacity-70' : ''
                }`}
              >
                <div>
                  {/* Full-Width 4:3 Professional Food Photo */}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setModalOpen(true);
                    }}
                    className="group/thumb relative block w-full aspect-[4/3] bg-[#f4efe9] border-b border-[#e8dfd3] overflow-hidden cursor-pointer"
                    title={product.image ? 'Change dish photo' : 'Upload dish photo'}
                    aria-label={`Update photo for ${product.name}`}
                  >
                    <DishArtwork
                      image={product.image}
                      artKey={product.artKey || product.category}
                      name={product.name}
                      imagePosition={product.imagePosition}
                      imageSurface={product.imageSurface}
                      className="w-full h-full transition-transform duration-500 ease-out group-hover/thumb:scale-105"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#111111]/65 via-[#111111]/20 to-transparent"
                      aria-hidden="true"
                    />
                    {/* Top Left Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full glass-dark text-[10px] font-bold uppercase tracking-wider text-[#ffffff] leading-none">
                        {product.categoryLabel}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold leading-none shadow-sm"
                        style={{
                          backgroundColor: spice.accent,
                          color: spice.badgeText,
                        }}
                      >
                        {spice.shortLabel}
                      </span>
                      {discountPct > 0 && (
                        <span className="px-2.5 py-1 rounded-full bg-[#e0521f] text-[#ffffff] text-[10px] font-bold leading-none">
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                    {/* Edit Photo Pill */}
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full glass-dark text-[#ffffff] text-[11px] font-bold inline-flex items-center gap-1">
                      <Camera className="w-3 h-3" />
                      <span>{product.image ? 'Edit Photo' : 'Add Photo'}</span>
                    </span>
                  </button>

                  {/* Card Body — Crisp Readable Bold Typography */}
                  <div className="p-4 space-y-2.5">
                    <div>
                      <h3 className="font-bold text-[1.12rem] leading-snug text-[#111111] line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-[12.5px] font-medium text-[#3a322d] line-clamp-2 mt-1 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    {/* Bold Inline PKR Price + Availability Toggle */}
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#e8dfd3]">
                      {isEditingPrice ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            autoFocus
                            value={inlinePriceValue}
                            onChange={(e) => setInlinePriceValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitInlinePrice(product);
                              if (e.key === 'Escape') setInlinePriceId(null);
                            }}
                            className="w-28 min-h-[38px] px-2.5 rounded-[10px] bg-[#ffffff] border-2 border-[#e0521f] text-[#111111] text-sm font-bold tabular-nums focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => commitInlinePrice(product)}
                            className="w-9 h-9 rounded-[10px] bg-[#16a34a] text-[#ffffff] flex items-center justify-center cursor-pointer"
                            aria-label="Save new rate"
                          >
                            <Check className="w-4 h-4" strokeWidth={3} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startInlinePrice(product)}
                          className="text-left group cursor-pointer"
                          title="Click to edit PKR rate inline"
                        >
                          <div className="flex items-baseline gap-2">
                            <span className="font-extrabold text-[1.32rem] text-[#111111] tabular-nums leading-none group-hover:text-[#c64112] transition-colors">
                              PKR {product.price.toLocaleString('en-PK')}
                            </span>
                            {product.compareAtPrice &&
                              product.compareAtPrice > product.price && (
                                <span className="text-xs font-semibold line-through text-[#6b615a] tabular-nums">
                                  {product.compareAtPrice}
                                </span>
                              )}
                          </div>
                          <span className="text-[11px] font-semibold text-[#c64112] underline underline-offset-2">
                            Tap to edit rate
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          toggleAvailability(product.kind, product.id);
                          onShowToast(
                            `${product.name} marked ${
                              product.available ? 'Sold Out' : 'In Stock'
                            }`
                          );
                        }}
                        className={`min-h-[34px] px-3 rounded-full border text-[11px] font-bold uppercase tracking-wide cursor-pointer transition-colors ${
                          product.available
                            ? 'bg-[#dcfce7] text-[#166534] border-[#86efac]'
                            : 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]'
                        }`}
                      >
                        {product.available ? 'In Stock' : 'Sold Out'}
                      </button>
                    </div>

                    {/* Multi-variant chips or Nutrition */}
                    <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-semibold text-[#3a322d]">
                      {product.variants.length > 1 ? (
                        product.variants.map((v) => (
                          <span
                            key={v.id}
                            className="px-2.5 py-0.5 rounded-full bg-[#f4efe9] border border-[#dfd6ca] text-[#111111] tabular-nums"
                          >
                            {v.shortLabel || v.label}: PKR {v.price.toLocaleString('en-PK')}
                          </span>
                        ))
                      ) : (
                        <span>
                          {product.nutrition.kcal} kcal · P{product.nutrition.protein_g}g · C
                          {product.nutrition.carbs_g}g · F{product.nutrition.fat_g}g
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="px-4 pb-4 pt-1 grid grid-cols-[1fr_auto_auto] gap-2">
                  <button
                    type="button"
                    onClick={() => onDesignAd(product)}
                    className="btn-red min-h-[42px] px-3 rounded-[12px] text-[#ffffff] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Design Ad</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setModalOpen(true);
                    }}
                    className="w-[42px] h-[42px] rounded-[12px] bg-[#f4efe9] hover:bg-[#111111] border border-[#d5ccc2] text-[#111111] hover:text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
                    aria-label={`Edit ${product.name}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(product)}
                    className="glass-pill w-[42px] h-[42px] rounded-xl text-[#FCA5A5] hover:bg-[#FF3B1D] hover:text-white flex items-center justify-center cursor-pointer"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Frosted Table View */
        <div className="glass-card-static rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead className="bg-white/10 text-[#c64112] text-[11px] font-black uppercase tracking-wider border-b border-[#e2d8cc]">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Price (PKR)</th>
                  <th className="px-3 py-3">Spice</th>
                  <th className="px-3 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8dfd3] text-sm">
                {filtered.map((p) => {
                  const spice = SPICE_LEVELS[p.spiceLevel];
                  return (
                    <tr key={p.uid} className="hover:bg-[#f4efe9]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setModalOpen(true);
                            }}
                            className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#d5ccc2] bg-[#f4efe9] shrink-0 cursor-pointer"
                            title={p.image ? 'Edit dish photo' : 'Add dish photo'}
                            aria-label={`Update photo for ${p.name}`}
                          >
                            <DishArtwork
                              image={p.image}
                              artKey={p.artKey || p.category}
                              name={p.name}
                              imagePosition={p.imagePosition}
                              imageSurface={p.imageSurface}
                              compact
                              className="w-full h-full"
                            />
                          </button>
                          <div className="min-w-0">
                            <div className="font-extrabold leading-tight text-[#111111] truncate">
                              {p.name}
                            </div>
                            <div className="text-[11px] font-mono text-[#3a322d] flex items-center gap-1.5">
                              <span>{p.nutrition.kcal} kcal</span>
                              <span
                                className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border ${
                                  p.image
                                    ? 'border-[#00C48C]/45 text-[#15803d]'
                                    : 'border-[#FFD400]/45 text-[#c64112]'
                                }`}
                              >
                                {p.image ? 'Photo' : 'Needs Photo'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-bold text-xs text-[#3a322d]">
                        {p.categoryLabel}
                      </td>
                      <td className="px-3 py-3 font-mono font-black tabular-nums">
                        <input
                          type="number"
                          min={0}
                          value={
                            inlinePriceId === p.uid ? inlinePriceValue : p.price
                          }
                          onFocus={() => startInlinePrice(p)}
                          onChange={(e) => setInlinePriceValue(e.target.value)}
                          onBlur={() => commitInlinePrice(p)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              commitInlinePrice(p);
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                          className="w-24 min-h-[36px] px-2 rounded-lg glass-input font-mono font-bold text-xs"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-[#d5ccc2]"
                          style={{
                            backgroundColor: spice.accent,
                            color: spice.badgeText,
                          }}
                        >
                          {spice.shortLabel}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            toggleAvailability(p.kind, p.id);
                            onShowToast(
                              `${p.name} marked ${
                                p.available ? 'Sold Out' : 'In Stock'
                              }`
                            );
                          }}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border cursor-pointer ${
                            p.available
                              ? 'bg-[#00C48C]/25 text-[#15803d] border-[#00C48C]/55'
                              : 'bg-[#FF3B1D]/25 text-[#FCA5A5] border-[#FF3B1D]/55'
                          }`}
                        >
                          {p.available ? 'In Stock' : 'Sold Out'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onDesignAd(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FFD400] text-[#111111] text-[11px] font-black cursor-pointer"
                          >
                            Ad
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setModalOpen(true);
                            }}
                            className="w-8 h-8 rounded-lg glass-pill text-[#111111] flex items-center justify-center cursor-pointer"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="w-8 h-8 rounded-lg glass-pill text-[#FCA5A5] flex items-center justify-center cursor-pointer"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <ProductFormModal
        isOpen={modalOpen}
        initialProduct={editingProduct}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={(payload) => {
          upsertProduct(payload);
          onShowToast(
            editingProduct
              ? `Updated ${payload.name}!`
              : `Added ${payload.name} to menu!`
          );
        }}
      />

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setDeleteTarget(null)}
          />
          <div className="relative w-full max-w-sm glass-elevated rounded-3xl p-6 text-center space-y-4 animate-pop-in text-[#111111]">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FF3B1D] text-white border border-white/30 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-display font-bold text-3xl leading-none">
                Delete Product?
              </h3>
              <p className="text-sm text-[#3a322d] mt-2">
                Remove <strong className="text-[#111111]">{deleteTarget.name}</strong> from your live menu?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="glass-pill min-h-[44px] rounded-xl text-[#111111] font-extrabold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = deleteTarget.name;
                  deleteProduct(deleteTarget.kind, deleteTarget.id);
                  setDeleteTarget(null);
                  onShowToast(`Product deleted: ${name}`);
                }}
                className="btn-red min-h-[44px] rounded-xl text-white font-extrabold text-sm border border-[#d5ccc2] cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Data Confirm Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setResetConfirmOpen(false)}
          />
          <div className="relative w-full max-w-sm glass-elevated rounded-3xl p-6 text-center space-y-4 animate-pop-in text-[#111111]">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFD400] text-[#111111] border border-[#111111] flex items-center justify-center">
              <RotateCcw className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-display font-bold text-3xl leading-none">
                Reset Demo Data?
              </h3>
              <p className="text-sm text-[#3a322d] mt-2">
                Restores all 30 official Cheela Fusion menu items and exact PKR rates.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="glass-pill min-h-[44px] rounded-xl text-[#111111] font-extrabold text-sm cursor-pointer"
              >
                Keep Edits
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setResetConfirmOpen(false);
                  onShowToast('Demo data restored!');
                }}
                className="min-h-[44px] rounded-xl bg-[#2563EB] text-white font-extrabold text-sm border border-[#d5ccc2] cursor-pointer"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
