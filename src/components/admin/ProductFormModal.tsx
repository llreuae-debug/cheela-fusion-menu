import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Sparkles, Camera, Upload, Trash2, Image as ImageIcon, Loader2 } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  DietaryTag,
  ImageCropPosition,
  ImageSurface,
  PHOTO_ASSETS,
  ProductVariant,
  SPICE_LEVELS,
  SpiceLevel,
} from '../../data/menuData';
import {
  UnifiedStudioProduct,
  UpsertProductPayload,
} from '../../context/StoreContext';
import { compressImageFile, formatFileSize } from '../../utils/imageUpload';
import { DishArtwork } from '../Doodles';

interface ProductFormModalProps {
  isOpen: boolean;
  initialProduct?: UnifiedStudioProduct | null;
  onClose: () => void;
  onSave: (payload: UpsertProductPayload) => void;
}

const ALL_CATEGORIES: { value: CategoryId; label: string }[] = CATEGORIES.map(
  (c) => ({ value: c.id, label: c.label })
);

const DIETARY_TAGS: DietaryTag[] = [
  'Veg',
  'High-Protein',
  'Gluten-Free',
  'Bestseller',
  'New',
];

const CROP_POSITIONS: { value: ImageCropPosition; label: string }[] = [
  { value: 'top', label: 'Top' },
  { value: 'center', label: 'Center' },
  { value: 'bottom', label: 'Bottom' },
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  initialProduct,
  onClose,
  onSave,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('pasta');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('450');
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(1);
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>(['New']);
  const [kcal, setKcal] = useState('380');
  const [proteinG, setProteinG] = useState('20');
  const [carbsG, setCarbsG] = useState('42');
  const [fatG, setFatG] = useState('14');
  const [image, setImage] = useState('');
  const [imagePosition, setImagePosition] = useState<ImageCropPosition>('center');
  const [imageSurface, setImageSurface] = useState<ImageSurface>('dark');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadMeta, setUploadMeta] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [available, setAvailable] = useState(true);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialProduct) {
      setName(initialProduct.name);
      setCategory(initialProduct.category);
      setDescription(initialProduct.description);
      setPrice(String(initialProduct.price));
      setVariants(initialProduct.variants.map((v) => ({ ...v })));
      setCompareAtPrice(
        initialProduct.compareAtPrice ? String(initialProduct.compareAtPrice) : ''
      );
      setSpiceLevel(initialProduct.spiceLevel);
      setDietaryTags(initialProduct.dietaryTags || []);
      setKcal(String(initialProduct.nutrition.kcal));
      setProteinG(String(initialProduct.nutrition.protein_g));
      setCarbsG(String(initialProduct.nutrition.carbs_g));
      setFatG(String(initialProduct.nutrition.fat_g));
      setImage(initialProduct.image || '');
      setImagePosition(initialProduct.imagePosition || 'center');
      setImageSurface(initialProduct.imageSurface || 'dark');
      setAvailable(initialProduct.available);
    } else {
      setName('');
      setCategory('pasta');
      setDescription('');
      setPrice('450');
      setVariants([]);
      setCompareAtPrice('');
      setSpiceLevel(1);
      setDietaryTags(['New']);
      setKcal('380');
      setProteinG('20');
      setCarbsG('42');
      setFatG('14');
      setImage('');
      setImagePosition('center');
      setImageSurface('dark');
      setAvailable(true);
    }
    setUploadMeta('');
    setUploadError('');
    setUploadingPhoto(false);
    setValidationError('');
  }, [isOpen, initialProduct]);

  if (!isOpen) return null;

  const toggleTag = (tag: DietaryTag) => {
    setDietaryTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleVariantPriceChange = (vid: string, nextVal: string) => {
    const num = Math.max(0, Math.round(Number(nextVal) || 0));
    setVariants((prev) =>
      prev.map((v) => (v.id === vid ? { ...v, price: num } : v))
    );
    if (initialProduct && vid === initialProduct.defaultVariantId) {
      setPrice(String(num));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setUploadError('');
    setUploadMeta('');
    try {
      const result = await compressImageFile(file, 960, 0.84);
      setImage(result.dataUrl);
      setImageSurface('dark');
      const formatLabel = result.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
      setUploadMeta(
        `Optimized ${formatLabel} · ${result.width}×${result.height}px · ${formatFileSize(result.byteSize)}`
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to process selected image.'
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleClearPhoto = () => {
    setImage('');
    setUploadMeta('');
    setUploadError('');
    setImageSurface('dark');
    setImagePosition('center');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    if (!trimmedName) {
      setValidationError('Product name is required.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setValidationError('Enter a valid PKR price greater than 0.');
      return;
    }

    const parsedCompare = compareAtPrice.trim()
      ? Number(compareAtPrice)
      : undefined;

    const finalVariants: ProductVariant[] =
      variants.length > 1
        ? variants
        : [{ id: variants[0]?.id || 'std', label: variants[0]?.label || 'Standard', shortLabel: variants[0]?.shortLabel || 'Standard', price: Math.round(numericPrice) }];

    const trimmedImg = image.trim() || initialProduct?.image || undefined;
    const nextSurface: ImageSurface = trimmedImg
      ? trimmedImg.startsWith('data:')
        ? 'dark'
        : imageSurface
      : 'dark';

    onSave({
      kind: 'menu',
      id: initialProduct?.id,
      name: trimmedName,
      category,
      description:
        description.trim() ||
        'Freshly prepared at Cheela Fusion.',
      price: Math.round(numericPrice),
      variants: finalVariants,
      defaultVariantId: initialProduct?.defaultVariantId || finalVariants[0].id,
      compareAtPrice:
        parsedCompare && parsedCompare > numericPrice
          ? Math.round(parsedCompare)
          : undefined,
      spiceLevel,
      dietaryTags,
      nutrition: {
        kcal: Math.max(0, Math.round(Number(kcal) || 0)),
        protein_g: Math.max(0, Math.round(Number(proteinG) || 0)),
        carbs_g: Math.max(0, Math.round(Number(carbsG) || 0)),
        fat_g: Math.max(0, Math.round(Number(fatG) || 0)),
      },
      image: trimmedImg,
      imagePosition,
      imageSurface: nextSurface,
      artKey: initialProduct?.artKey,
      available,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={initialProduct ? 'Edit Product' : 'Add New Product'}
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[640px] max-h-[92vh] glass-elevated rounded-[28px] flex flex-col overflow-hidden animate-pop-in text-[#111111]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#FFD400]/18 border-b border-[#e2d8cc] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#d5ccc2] bg-[#f4efe9] shrink-0 flex items-center justify-center">
              {image ? (
                <DishArtwork
                  image={image}
                  artKey={initialProduct?.artKey || category}
                  name={name || 'Dish Preview'}
                  imagePosition={imagePosition}
                  imageSurface={imageSurface}
                  compact
                  className="w-full h-full"
                />
              ) : (
                <Camera className="w-5 h-5 text-[#c64112]" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-2xl sm:text-3xl leading-none text-[#111111] truncate">
                {initialProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <p className="text-[11px] font-bold text-[#3a322d] mt-0.5">
                Syncs live to storefront, Ad Studio &amp; SEO schema
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 border border-[#d5ccc2] flex items-center justify-center hover:bg-[#FF3B1D] hover:text-white transition-colors cursor-pointer"
            aria-label="Close product form"
          >
            <X className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {validationError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#fee2e2] text-[#991b1b] border border-[#fca5a5] text-xs font-extrabold"
            >
              {validationError}
            </div>
          )}

          {/* Row 1: Name + Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="prod-name"
                className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
              >
                Product Name *
              </label>
              <input
                id="prod-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chicken Chow Mein"
                className="w-full min-h-[44px] px-3.5 rounded-xl glass-input text-sm font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
              >
                Category
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full min-h-[44px] px-3 rounded-xl glass-input text-sm font-bold"
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="prod-desc"
              className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
            >
              Short Punchy Description
            </label>
            <textarea
              id="prod-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Wok-tossed fresh to order at Cheela Fusion."
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-medium resize-none"
            />
          </div>

          {/* Multi-variant prices when item has 2+ sizes */}
          {variants.length > 1 && (
            <div className="glass-card-sm rounded-2xl p-3.5 space-y-2">
              <span className="block text-xs font-black uppercase tracking-wider text-[#c64112]">
                Variant Prices (PKR)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {variants.map((v) => (
                  <div key={v.id}>
                    <label className="block text-[11px] font-bold text-[#3a322d] mb-1">
                      {v.label}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={v.price}
                      onChange={(e) => handleVariantPriceChange(v.id, e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price + Compare-At + Availability */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
              >
                {variants.length > 1 ? 'Default Rate (PKR) *' : 'Price (PKR) *'}
              </label>
              <input
                id="prod-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="prod-compare"
                className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
              >
                Old Price (Sale)
              </label>
              <input
                id="prod-compare"
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Optional"
                className="w-full min-h-[44px] px-3.5 rounded-xl glass-input font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div>
              <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1">
                Availability
              </span>
              <button
                type="button"
                onClick={() => setAvailable((a) => !a)}
                className={`w-full min-h-[44px] rounded-xl border text-xs font-extrabold uppercase tracking-wide cursor-pointer ${
                  available
                    ? 'bg-[#00C48C]/25 text-[#15803d] border-[#00C48C]/55'
                    : 'bg-[#FF3B1D]/25 text-[#FCA5A5] border-[#FF3B1D]/55'
                }`}
              >
                {available ? 'In Stock' : 'Sold Out'}
              </button>
            </div>
          </div>

          {/* Spice Level */}
          <div>
            <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
              Spice Level (0–3)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SPICE_LEVELS.map((sp) => {
                const active = spiceLevel === sp.level;
                return (
                  <button
                    key={sp.level}
                    type="button"
                    onClick={() => setSpiceLevel(sp.level)}
                    className={`min-h-[44px] px-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                      active
                        ? 'border-white/60 shadow-lg'
                        : 'bg-[#f4efe9] border-[#e2d8cc] text-[#3a322d]'
                    }`}
                    style={
                      active
                        ? { backgroundColor: sp.accent, color: sp.badgeText }
                        : undefined
                    }
                  >
                    {sp.level} · {sp.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dietary Tags */}
          <div>
            <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
              Dietary &amp; Promo Tags
            </span>
            <div className="flex flex-wrap gap-2">
              {DIETARY_TAGS.map((tag) => {
                const active = dietaryTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[38px] px-3 rounded-full border text-xs font-extrabold cursor-pointer transition-all ${
                      active
                        ? 'bg-[#2563EB] text-[#111111] border-[#111111]'
                        : 'bg-[#f4efe9] border-[#e2d8cc] text-[#3a322d]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nutrition Fields */}
          <div className="glass-card-sm rounded-2xl p-3.5">
            <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-2">
              Nutrition Estimates (per serving)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'kcal', value: kcal, setter: setKcal },
                { label: 'protein_g', value: proteinG, setter: setProteinG },
                { label: 'carbs_g', value: carbsG, setter: setCarbsG },
                { label: 'fat_g', value: fatG, setter: setFatG },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-[10px] font-mono font-bold text-[#3a322d] mb-0.5">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={field.value}
                    onChange={(e) => field.setter(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg glass-input font-mono text-xs font-bold tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Real Dish Photo Uploader + Live 4:3 & 1:1 Crop Previews */}
          <div className="glass-card-sm rounded-2xl p-4 space-y-3.5 border border-[#d5ccc2]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#c64112]" />
                <span className="text-xs font-black uppercase tracking-wider text-[#c64112]">
                  Dish Photography &amp; Framing
                </span>
              </div>
              {image && (
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FF3B1D]/20 text-[#FCA5A5] border border-[#FF3B1D]/45 text-[11px] font-extrabold hover:bg-[#FF3B1D] hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove Photo</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="sr-only"
              aria-label="Upload dish photo from device or camera"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="btn-yellow min-h-[42px] px-4 rounded-xl text-[#111111] text-xs font-black border border-[#111111] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {uploadingPhoto ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Optimizing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>{image ? 'Replace Photo' : 'Upload Photo'}</span>
                  </>
                )}
              </button>

              <div className="inline-flex items-center rounded-xl border border-[#e2d8cc] bg-[#f4efe9] p-1 gap-1">
                {CROP_POSITIONS.map((pos) => (
                  <button
                    key={pos.value}
                    type="button"
                    onClick={() => setImagePosition(pos.value)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors ${
                      imagePosition === pos.value
                        ? 'bg-[#111111] text-[#FFD400]'
                        : 'text-[#3a322d] hover:text-[#111111]'
                    }`}
                    aria-pressed={imagePosition === pos.value}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            {uploadMeta && (
              <p className="text-[11px] font-mono font-bold text-[#15803d]">
                {uploadMeta}
              </p>
            )}
            {uploadError && (
              <p role="alert" className="text-[11px] font-bold text-[#991b1b]">
                {uploadError}
              </p>
            )}

            {/* Quick Pick from Real Assets Gallery */}
            <div className="space-y-1.5">
              <span className="block text-[10px] font-black uppercase tracking-wider text-[#3a322d]">
                Or choose from Cheela Assets ({Object.keys(PHOTO_ASSETS).length} real photos)
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
                {Object.entries(PHOTO_ASSETS).map(([key, url]) => {
                  const selected = image === url;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setImage(url);
                        setUploadMeta('Selected from Cheela assets');
                        setUploadError('');
                        setImageSurface('dark');
                      }}
                      title={key}
                      className={`relative w-14 h-14 rounded-[12px] overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#E0521F] ring-2 ring-[#FFD400] scale-105'
                          : 'border-[#d5ccc2] hover:border-[#111111]'
                      }`}
                    >
                      <img
                        src={url}
                        alt={key}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-image"
                className="block text-[10px] font-black uppercase tracking-wider text-[#3a322d] mb-1"
              >
                Or paste direct HTTPS image URL
              </label>
              <input
                id="prod-image"
                type="text"
                inputMode="url"
                value={image.startsWith('data:') ? '' : image}
                onChange={(e) => {
                  const val = e.target.value;
                  setImage(val);
                  setUploadMeta('');
                  if (val.trim()) setImageSurface('dark');
                }}
                placeholder={
                  image.startsWith('data:')
                    ? 'Uploaded compressed photo active (paste URL to override)'
                    : 'https://... or choose from Cheela Assets above'
                }
                className="w-full min-h-[40px] px-3 rounded-xl glass-input text-xs font-medium"
              />
            </div>

            {/* Live Side-by-Side 4:3 & 1:1 Crop Previews */}
            <div className="grid grid-cols-1 sm:grid-cols-[1.33fr_1fr] gap-3 pt-1">
              <div className="space-y-1">
                <span className="block text-[10px] font-mono font-bold uppercase text-[#3a322d]">
                  4:3 Card Preview
                </span>
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#d5ccc2] bg-[#f4efe9]">
                  <DishArtwork
                    image={image || undefined}
                    artKey={initialProduct?.artKey || category}
                    name={name || 'Cheela Fusion Dish'}
                    imagePosition={imagePosition}
                    imageSurface={imageSurface}
                    className="w-full h-full"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <span className="block text-[10px] font-mono font-bold uppercase text-[#3a322d]">
                  1:1 Square Preview
                </span>
                <div className="aspect-square w-full max-w-[170px] rounded-xl overflow-hidden border border-[#d5ccc2] bg-[#f4efe9]">
                  <DishArtwork
                    image={image || undefined}
                    artKey={initialProduct?.artKey || category}
                    name={name || 'Cheela Fusion Dish'}
                    imagePosition={imagePosition}
                    imageSurface={imageSurface}
                    compact
                    className="w-full h-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-3 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#e2d8cc]">
            <button
              type="button"
              onClick={onClose}
              className="glass-pill min-h-[44px] px-5 rounded-xl text-[#111111] text-sm font-extrabold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-red min-h-[44px] px-6 rounded-xl text-white text-sm font-extrabold border border-[#d5ccc2] inline-flex items-center gap-2 cursor-pointer"
            >
              {initialProduct ? (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Add Product</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
