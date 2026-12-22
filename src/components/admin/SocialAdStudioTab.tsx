import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Copy,
  Check,
  Sparkles,
  Image as ImageIcon,
  Play,
  Film,
  Upload,
  RotateCcw,
  BookmarkPlus,
  CopyPlus,
  Trash2,
  Loader2,
} from 'lucide-react';
import { BRAND_LOGO_URL, RESTAURANT_INFO } from '../../data/menuData';
import { UnifiedStudioProduct, useStore } from '../../context/StoreContext';
import { compressImageFile } from '../../utils/imageUpload';
import {
  AD_THEMES,
  ASPECT_DIMS,
  AspectId,
  LayoutStyle,
  LogoPosition,
  renderAdCanvas,
} from './adCanvasRenderer';

interface SocialAdStudioTabProps {
  initialProduct?: UnifiedStudioProduct | null;
  onShowToast: (msg: string) => void;
}

interface CampaignTemplate {
  id: string;
  label: string;
  headline: string;
  badge: string;
  cta: string;
  themeId: string;
  aspect: AspectId;
  productHint: string;
}

interface SavedAdDraft {
  id: string;
  name: string;
  selectedUid: string;
  aspect: AspectId;
  themeId: string;
  layoutStyle: LayoutStyle;
  headline: string;
  subCaption: string;
  badgeText: string;
  ctaText: string;
  logoPosition: LogoPosition;
  savedAt: string;
}

const DRAFTS_STORAGE_KEY = 'cheela_ad_studio_drafts_v1';

const PROMO_BADGES = ['FRESH BAKED', 'BESTSELLER', 'NEW DROP', 'LIMITED', 'HOT DEAL'];

const CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  {
    id: 'brand-awareness',
    label: 'Brand Awareness',
    headline: 'PURE CHEELA CRAFT',
    badge: 'FRESH BAKED',
    cta: 'ORDER NOW',
    themeId: 'obsidian-gold',
    aspect: '1:1',
    productHint: 'pepperoni-passion',
  },
  {
    id: 'pizza-promo',
    label: 'Pizza Promo',
    headline: 'STONE-BAKED PERFECTION',
    badge: 'BESTSELLER',
    cta: 'ORDER PIZZA',
    themeId: 'orange-red',
    aspect: '1:1',
    productHint: 'tex-mex',
  },
  {
    id: 'pasta-fries',
    label: 'Pasta & Fries',
    headline: 'CREAMY ALFREDO NIGHT',
    badge: 'BESTSELLER',
    cta: 'ORDER NOW',
    themeId: 'cheela-yellow',
    aspect: '1:1',
    productHint: 'creamy-chicken-alfredo-pasta',
  },
  {
    id: 'crispy-meltz',
    label: 'Crispy Meltz',
    headline: 'STRETCH. PULL. REPEAT.',
    badge: 'NEW DROP',
    cta: 'TRY MELTZ',
    themeId: 'electric-blue',
    aspect: '9:16',
    productHint: 'meltz-alfredo',
  },
  {
    id: 'loaded-rolls',
    label: 'Loaded Rolls',
    headline: 'ROLLED & LOADED',
    badge: 'FRESH BAKED',
    cta: 'ORDER NOW',
    themeId: 'obsidian-gold',
    aspect: '9:16',
    productHint: 'loaded-duo-deal',
  },
  {
    id: 'signature-wings',
    label: 'Signature Wings',
    headline: 'SMOKY GLAZED CRUNCH',
    badge: 'BESTSELLER',
    cta: 'ORDER WINGS',
    themeId: 'yellow-solid',
    aspect: '1:1',
    productHint: '6-pcs-chicken-wings',
  },
  {
    id: 'combo-deals',
    label: 'Special Combos',
    headline: 'ALL-IN-ONE WE-BOX',
    badge: 'HOT DEAL',
    cta: 'GET WE-BOX',
    themeId: 'cheela-yellow',
    aspect: '1:1',
    productHint: 'we-box-feast',
  },
  {
    id: 'family-feast',
    label: 'Family Meal',
    headline: 'BUILT FOR THE TABLE',
    badge: 'LIMITED',
    cta: 'ORDER FEAST',
    themeId: 'orange-red',
    aspect: '9:16',
    productHint: 'gathering-for-four',
  },
  {
    id: 'new-launch',
    label: 'New Product',
    headline: 'JUST LANDED AT CHEELA',
    badge: 'NEW DROP',
    cta: 'TRY IT NOW',
    themeId: 'electric-blue',
    aspect: '1:1',
    productHint: 'malai-melt',
  },
  {
    id: 'home-delivery',
    label: 'Home Delivery',
    headline: 'HOT TO YOUR DOOR',
    badge: 'FRESH BAKED',
    cta: 'ORDER DELIVERY',
    themeId: 'obsidian-gold',
    aspect: '9:16',
    productHint: 'loaded-feast-combo',
  },
  {
    id: 'limited-offer',
    label: 'Limited Special',
    headline: 'TONIGHT’S CRAVING',
    badge: 'LIMITED',
    cta: 'CLAIM NOW',
    themeId: 'gallery-white',
    aspect: '1:1',
    productHint: 'super-loaded-seekh-kebab',
  },
  {
    id: 'whatsapp-order',
    label: 'WhatsApp Order',
    headline: 'TAP. ORDER. ENJOY.',
    badge: 'FRESH BAKED',
    cta: 'WHATSAPP US',
    themeId: 'cheela-yellow',
    aspect: '9:16',
    productHint: 'lava-cake-1-pc',
  },
];

function loadDrafts(): SavedAdDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const SocialAdStudioTab: React.FC<SocialAdStudioTabProps> = ({
  initialProduct,
  onShowToast,
}) => {
  const { unifiedProducts } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRafRef = useRef<number | null>(null);

  const [selectedUid, setSelectedUid] = useState<string>(
    initialProduct?.uid || unifiedProducts[0]?.uid || ''
  );
  const [aspect, setAspect] = useState<AspectId>('1:1');
  const [themeId, setThemeId] = useState<string>('obsidian-gold');
  const [layoutStyle, setLayoutStyle] = useState<LayoutStyle>('editorial');
  const [headline, setHeadline] = useState('PURE CHEELA CRAFT');
  const [subCaption, setSubCaption] = useState('');
  const [badgeText, setBadgeText] = useState('FRESH BAKED');
  const [ctaText, setCtaText] = useState('ORDER NOW');
  const [showHalftone, setShowHalftone] = useState(true);
  const [showSparkles, setShowSparkles] = useState(true);
  const [showStarburst, setShowStarburst] = useState(true);
  const [showLogo, setShowLogo] = useState(true);
  const [glassOverlay, setGlassOverlay] = useState(false);
  const [logoPosition, setLogoPosition] = useState<LogoPosition>('header');

  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [qrImg, setQrImg] = useState<HTMLImageElement | null>(null);

  const [isPlayingAnim, setIsPlayingAnim] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [drafts, setDrafts] = useState<SavedAdDraft[]>(() => loadDrafts());

  const product = useMemo(
    () =>
      unifiedProducts.find((p) => p.uid === selectedUid) ||
      unifiedProducts[0] ||
      null,
    [unifiedProducts, selectedUid]
  );

  const theme = AD_THEMES.find((t) => t.id === themeId) || AD_THEMES[0];

  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // ignore
    }
  }, [drafts]);

  useEffect(() => {
    if (initialProduct) {
      setSelectedUid(initialProduct.uid);
      setSubCaption(initialProduct.description);
      setCustomPhotoUrl(null);
      if (initialProduct.dietaryTags.includes('Bestseller')) {
        setBadgeText('BESTSELLER');
      }
    }
  }, [initialProduct]);

  useEffect(() => {
    if (product && !subCaption) {
      setSubCaption(product.description);
    }
  }, [product, subCaption]);

  // Load active product photo (or uploaded replacement photo)
  useEffect(() => {
    const src = customPhotoUrl || product?.image;
    if (!src) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedImg(img);
    img.onerror = () => setLoadedImg(null);
    img.src = src;
  }, [customPhotoUrl, product?.image]);

  // Preload transparent CHEELA logo
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLogoImg(img);
    img.onerror = () => setLogoImg(null);
    img.src = BRAND_LOGO_URL;
  }, []);

  // Generate scannable WhatsApp Order QR Code
  useEffect(() => {
    if (!product) {
      setQrImg(null);
      return;
    }
    const digits = RESTAURANT_INFO.whatsappNumber.replace(/[^\d]/g, '');
    const orderText = `Hi Cheela Fusion! I would like to order *${product.name}* (Rs. ${product.price.toLocaleString('en-PK')}).`;
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(orderText)}`;
    let cancelled = false;
    QRCode.toDataURL(waUrl, {
      margin: 1,
      width: 240,
      color: { dark: '#111111', light: '#FFFFFF' },
    })
      .then((dataUrl) => {
        if (cancelled) return;
        const img = new Image();
        img.onload = () => {
          if (!cancelled) setQrImg(img);
        };
        img.src = dataUrl;
      })
      .catch(() => {
        if (!cancelled) setQrImg(null);
      });
    return () => {
      cancelled = true;
    };
  }, [product?.name, product?.price]);

  const drawFrameAt = (progress: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !product) return;
    renderAdCanvas(canvas, {
      aspect,
      theme,
      layoutStyle,
      headline: headline || 'CHEELA FUSION',
      productName: product.name,
      subCaption: subCaption || product.description,
      categoryLabel: product.categoryLabel,
      price: product.price,
      badgeText,
      ctaText,
      showHalftone,
      showSparkles,
      showStarburst,
      showLogo,
      glassOverlay,
      logoPosition,
      imagePosition: product.imagePosition || 'center',
      imageSurface: product.imageSurface || 'dark',
      loadedImg,
      logoImg,
      qrImg,
      animProgress: progress,
    });
  };

  // Re-render static high-res frame on every control change
  useEffect(() => {
    if (isPlayingAnim || isExportingVideo) return;
    drawFrameAt(1);
  }, [
    product,
    aspect,
    theme,
    layoutStyle,
    headline,
    subCaption,
    badgeText,
    ctaText,
    showHalftone,
    showSparkles,
    showStarburst,
    showLogo,
    glassOverlay,
    logoPosition,
    loadedImg,
    logoImg,
    qrImg,
    isPlayingAnim,
    isExportingVideo,
  ]);

  useEffect(() => {
    return () => {
      if (animRafRef.current !== null) cancelAnimationFrame(animRafRef.current);
    };
  }, []);

  const handlePlayKineticPreview = () => {
    if (!product || isPlayingAnim || isExportingVideo) return;
    setIsPlayingAnim(true);
    const durationMs = 2600;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / durationMs);
      drawFrameAt(p);
      if (p < 1) {
        animRafRef.current = requestAnimationFrame(step);
      } else {
        animRafRef.current = null;
        setIsPlayingAnim(false);
      }
    };
    animRafRef.current = requestAnimationFrame(step);
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !product || isExportingVideo) return;
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      onShowToast('Video export is not supported in this browser — use Download PNG.');
      return;
    }

    setIsExportingVideo(true);
    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4_500_000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise<void>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `cheela-fusion-${product.id}-${aspect.replace(':', 'x')}.webm`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          resolve();
        };
      });

      recorder.start();
      const animMs = 2600;
      const holdMs = 1200;
      const totalMs = animMs + holdMs;
      const start = performance.now();

      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          const elapsed = now - start;
          const p = Math.min(1, elapsed / animMs);
          drawFrameAt(p);
          if (elapsed < totalMs) {
            animRafRef.current = requestAnimationFrame(tick);
          } else {
            animRafRef.current = null;
            resolve();
          }
        };
        animRafRef.current = requestAnimationFrame(tick);
      });

      recorder.stop();
      await donePromise;
      onShowToast('Kinetic video ad (.webm) exported!');
    } catch {
      onShowToast('Could not record video ad — try Download PNG.');
    } finally {
      setIsExportingVideo(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !product) return;
    try {
      drawFrameAt(1);
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `cheela-fusion-${product.id}-${aspect.replace(':', 'x')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast('High-res ad PNG downloaded!');
    } catch {
      onShowToast('Could not export PNG due to cross-origin image.');
    }
  };

  const handleCustomPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 1280, 0.88);
      setCustomPhotoUrl(compressed.dataUrl);
      onShowToast('Custom dish photo loaded onto canvas');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to load photo');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveDraft = (duplicate = false) => {
    if (!product) return;
    const entry: SavedAdDraft = {
      id: `draft-${Date.now()}`,
      name: `${headline.slice(0, 22)} · ${product.name.slice(0, 18)}${duplicate ? ' (Copy)' : ''}`,
      selectedUid: product.uid,
      aspect,
      themeId,
      layoutStyle,
      headline,
      subCaption,
      badgeText,
      ctaText,
      logoPosition,
      savedAt: new Date().toLocaleTimeString('en-PK', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setDrafts((prev) => [entry, ...prev].slice(0, 12));
    onShowToast(duplicate ? 'Draft duplicated!' : 'Ad draft saved!');
  };

  const handleLoadDraft = (draft: SavedAdDraft) => {
    setSelectedUid(draft.selectedUid);
    setAspect(draft.aspect);
    setThemeId(draft.themeId);
    setLayoutStyle(draft.layoutStyle);
    setHeadline(draft.headline);
    setSubCaption(draft.subCaption);
    setBadgeText(draft.badgeText);
    setCtaText(draft.ctaText);
    setLogoPosition(draft.logoPosition);
    setCustomPhotoUrl(null);
    onShowToast(`Loaded draft "${draft.name}"`);
  };

  const generatedCaption = useMemo(() => {
    if (!product) return '';
    return [
      `${headline} — ${product.name}`,
      `${subCaption || product.description}`,
      `Price: Rs. ${product.price.toLocaleString('en-PK')}`,
      `WhatsApp Order: ${RESTAURANT_INFO.whatsappDisplay}`,
      `Faisalabad (Gatwala Hub & Civil Lines) · Dine In | Takeaway | Home Delivery`,
      '',
      `#CheelaFusion #CheelaFaisalabad #FaisalabadFood #PizzaFaisalabad #Meltz`,
    ].join('\n');
  }, [product, headline, subCaption]);

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(generatedCaption);
    } catch {
      // ignore
    }
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 1800);
    onShowToast('Ad caption & hashtags copied!');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left: Live High-Res Canvas & Kinetic Video Preview */}
      <div className="xl:col-span-7 glass-card-static rounded-[26px] p-4 sm:p-5 flex flex-col items-center gap-4">
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#111111]">
            <ImageIcon className="w-4 h-4 text-[#c64112]" />
            <span>
              Live Canvas · {ASPECT_DIMS[aspect].w}×{ASPECT_DIMS[aspect].h}px
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayKineticPreview}
              disabled={isPlayingAnim || isExportingVideo}
              className="btn-yellow min-h-[40px] px-3.5 rounded-xl text-[#111111] text-xs font-extrabold border border-[#111111] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isPlayingAnim ? 'Playing...' : 'Preview Motion'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportVideo}
              disabled={isExportingVideo || isPlayingAnim}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#0066FF] hover:bg-[#0052cc] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
            >
              {isExportingVideo ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Recording...</span>
                </>
              ) : (
                <>
                  <Film className="w-3.5 h-3.5" />
                  <span>Export Video</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isExportingVideo}
              className="btn-red min-h-[40px] px-4 rounded-xl text-white text-xs font-extrabold border border-[#111111] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>

        <div className="w-full flex justify-center bg-[#0A0A0B]/90 border border-[#d5ccc2] rounded-2xl p-3">
          <canvas
            ref={canvasRef}
            className={`rounded-xl shadow-2xl max-w-full h-auto ${
              aspect === '9:16'
                ? 'max-h-[560px]'
                : aspect === '1:1'
                ? 'max-h-[490px]'
                : 'max-h-[380px]'
            }`}
          />
        </div>

        {/* Auto-Generated Verified Caption */}
        <div className="w-full glass-card-sm rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#c64112]">
              Verified Social Caption &amp; Hashtags
            </span>
            <button
              type="button"
              onClick={handleCopyCaption}
              className="btn-yellow min-h-[36px] px-3 rounded-lg text-[#111111] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Caption</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs font-mono whitespace-pre-line text-[#3a322d] leading-relaxed">
            {generatedCaption}
          </p>
        </div>

        {/* Saved & Duplicated Drafts */}
        {drafts.length > 0 && (
          <div className="w-full glass-card-sm rounded-2xl p-3.5 space-y-2.5">
            <span className="text-xs font-black uppercase tracking-wider text-[#111111]">
              Saved Ad Drafts ({drafts.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {drafts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#e2d8cc]"
                >
                  <button
                    type="button"
                    onClick={() => handleLoadDraft(d)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="text-xs font-extrabold text-[#111111] truncate">
                      {d.name}
                    </p>
                    <p className="text-[10px] font-semibold text-[#5c534d]">
                      {d.aspect} · {d.savedAt}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDrafts((prev) => prev.filter((x) => x.id !== d.id))
                    }
                    aria-label="Delete draft"
                    className="w-8 h-8 rounded-lg bg-[#f4efe9] hover:bg-[#fee2e2] text-[#c64112] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Studio Controls */}
      <div className="xl:col-span-5 glass-card-static rounded-[26px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#c64112]" />
            <h2 className="font-display font-bold text-2xl leading-none text-[#111111]">
              Ad Controls
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSaveDraft(false)}
              className="h-9 px-3 rounded-lg bg-[#f4efe9] hover:bg-[#FFD400] border border-[#d5ccc2] text-[11px] font-extrabold text-[#111111] inline-flex items-center gap-1 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveDraft(true)}
              className="h-9 px-3 rounded-lg bg-[#f4efe9] hover:bg-[#FFD400] border border-[#d5ccc2] text-[11px] font-extrabold text-[#111111] inline-flex items-center gap-1 cursor-pointer"
            >
              <CopyPlus className="w-3.5 h-3.5" />
              <span>Duplicate</span>
            </button>
          </div>
        </div>

        {/* 12 Ready Campaign Templates */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            12 Campaign Templates
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CAMPAIGN_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setHeadline(tpl.headline);
                  setBadgeText(tpl.badge);
                  setCtaText(tpl.cta);
                  setThemeId(tpl.themeId);
                  setAspect(tpl.aspect);
                  setCustomPhotoUrl(null);
                  const matched = unifiedProducts.find(
                    (p) =>
                      p.id === tpl.productHint || p.uid.includes(tpl.productHint)
                  );
                  if (matched) {
                    setSelectedUid(matched.uid);
                    setSubCaption(matched.description);
                  }
                  onShowToast(`Loaded "${tpl.label}" template`);
                }}
                className="px-2.5 py-1.5 rounded-full bg-[#f4efe9] hover:bg-[#FFD400] border border-[#d5ccc2] hover:border-[#111111] text-[11px] font-extrabold text-[#111111] transition-colors cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Picker + Custom Photo Replacement */}
        <div className="space-y-2">
          <label
            htmlFor="ad-product-select"
            className="block text-xs font-black uppercase tracking-wider text-[#c64112]"
          >
            Verified Menu Product &amp; Photo
          </label>
          <select
            id="ad-product-select"
            value={selectedUid}
            onChange={(e) => {
              const next = unifiedProducts.find((p) => p.uid === e.target.value);
              setSelectedUid(e.target.value);
              setCustomPhotoUrl(null);
              if (next) setSubCaption(next.description);
            }}
            className="w-full min-h-[44px] px-3 rounded-xl glass-input text-sm font-bold"
          >
            {unifiedProducts.map((p) => (
              <option key={p.uid} value={p.uid}>
                {p.name} — Rs. {p.price.toLocaleString('en-PK')}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <label className="flex-1 h-9 px-3 rounded-xl bg-[#f4efe9] hover:bg-[#e8dfd3] border border-[#d5ccc2] text-xs font-extrabold text-[#111111] inline-flex items-center justify-center gap-1.5 cursor-pointer">
              {uploadingPhoto ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Replace Photo</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleCustomPhotoUpload}
                className="sr-only"
              />
            </label>
            {customPhotoUrl && (
              <button
                type="button"
                onClick={() => setCustomPhotoUrl(null)}
                className="h-9 px-3 rounded-xl bg-white border border-[#d5ccc2] text-xs font-bold text-[#111111] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Social Output Formats */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            Output Format
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['1:1', '9:16', '16:9'] as AspectId[]).map((a) => {
              const active = aspect === a;
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAspect(a)}
                  className={`min-h-[52px] px-2 rounded-xl border text-center cursor-pointer transition-all ${
                    active
                      ? 'bg-[#FFD400] text-[#111111] border-[#111111] shadow-xs'
                      : 'bg-[#f4efe9] border-[#e2d8cc] text-[#111111] hover:bg-[#e8dfd3]'
                  }`}
                >
                  <div className="font-extrabold text-[11px] leading-tight">
                    {ASPECT_DIMS[a].label}
                  </div>
                  <div className="text-[10px] font-mono opacity-80">
                    {ASPECT_DIMS[a].sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand Palette Selector */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            CHEELA Brand Palette
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {AD_THEMES.map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className={`min-h-[42px] px-2.5 rounded-xl border flex items-center gap-2 text-left cursor-pointer transition-all ${
                    active
                      ? 'bg-white border-[#111111] text-[#111111] shadow-xs'
                      : 'bg-[#f4efe9] border-[#e2d8cc] text-[#3a322d] hover:bg-[#e8dfd3]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-black/25 shrink-0"
                    style={{ backgroundColor: t.bg }}
                  />
                  <span className="text-[11px] font-extrabold leading-tight truncate">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editable Copy */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor="ad-headline"
              className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
            >
              Headline Hook (Auto-Fit)
            </label>
            <input
              id="ad-headline"
              type="text"
              maxLength={48}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl glass-input text-sm font-bold"
            />
          </div>

          <div>
            <label
              htmlFor="ad-sub"
              className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
            >
              Description Copy
            </label>
            <textarea
              id="ad-sub"
              rows={2}
              maxLength={140}
              value={subCaption}
              onChange={(e) => setSubCaption(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl glass-input text-xs font-semibold resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ad-badge"
                className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
              >
                Promo Sticker
              </label>
              <input
                id="ad-badge"
                type="text"
                maxLength={18}
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl glass-input text-xs font-black uppercase"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {PROMO_BADGES.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBadgeText(b)}
                    className="px-2 py-0.5 rounded-full bg-[#f4efe9] border border-[#d5ccc2] text-[10px] font-bold text-[#111111] hover:bg-[#FFD400] cursor-pointer"
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="ad-cta"
                className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
              >
                CTA Button Text
              </label>
              <input
                id="ad-cta"
                type="text"
                maxLength={18}
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl glass-input text-xs font-black uppercase"
              />
            </div>
          </div>
        </div>

        {/* Logo Placement & Frame Style */}
        <div className="glass-card-sm rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img
                src={BRAND_LOGO_URL}
                alt="Cheela Fusion logo preview"
                className="h-8 w-auto object-contain rounded-md bg-[#111111] px-1 border border-[#d5ccc2]"
              />
              <span className="text-xs font-black uppercase tracking-wider text-[#111111]">
                Official Brand Logo
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowLogo((v) => !v)}
              aria-pressed={showLogo}
              className={`min-h-[34px] px-3 rounded-xl border text-xs font-black cursor-pointer ${
                showLogo
                  ? 'bg-[#00C48C]/25 text-[#15803d] border-[#00C48C]/55'
                  : 'bg-[#f4efe9] text-[#3a322d] border-[#e2d8cc]'
              }`}
            >
              {showLogo ? '✓ ON' : 'OFF'}
            </button>
          </div>

          {showLogo && (
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'header', label: 'Top Center' },
                  { id: 'corner-tl', label: 'Top Left' },
                  { id: 'corner-br', label: 'Top Right' },
                ] as { id: LogoPosition; label: string }[]
              ).map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setLogoPosition(pos.id)}
                  aria-pressed={logoPosition === pos.id}
                  className={`min-h-[34px] px-2 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                    logoPosition === pos.id
                      ? 'bg-[#FFD400] text-[#111111] border-[#111111]'
                      : 'bg-[#f4efe9] text-[#3a322d] border-[#e2d8cc]'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Visual Overlays & Frame Weight */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            Visual Style &amp; Overlays
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                label: layoutStyle === 'editorial' ? 'Editorial Frame' : 'Poster Frame',
                state: layoutStyle === 'editorial',
                toggle: () =>
                  setLayoutStyle((s) => (s === 'editorial' ? 'poster' : 'editorial')),
              },
              {
                label: 'Price Starburst',
                state: showStarburst,
                toggle: () => setShowStarburst((v) => !v),
              },
              {
                label: 'Sparkles',
                state: showSparkles,
                toggle: () => setShowSparkles((v) => !v),
              },
              {
                label: 'Halftone Texture',
                state: showHalftone,
                toggle: () => setShowHalftone((v) => !v),
              },
              {
                label: 'Glass Card Halo',
                state: glassOverlay,
                toggle: () => setGlassOverlay((v) => !v),
              },
            ].map((ov) => (
              <button
                key={ov.label}
                type="button"
                onClick={ov.toggle}
                aria-pressed={ov.state}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                  ov.state
                    ? 'bg-[#00C48C]/25 text-[#15803d] border-[#00C48C]/55'
                    : 'bg-[#f4efe9] text-[#3a322d] border-[#e2d8cc]'
                }`}
              >
                {ov.state ? '✓ ' : ''}
                {ov.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
