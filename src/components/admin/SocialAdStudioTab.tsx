import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Copy,
  Check,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { BRAND_LOGO_URL, ImageCropPosition, RESTAURANT_INFO, SPICE_LEVELS } from '../../data/menuData';
import { UnifiedStudioProduct, useStore } from '../../context/StoreContext';

interface SocialAdStudioTabProps {
  initialProduct?: UnifiedStudioProduct | null;
  onShowToast: (msg: string) => void;
}

type AspectId = '1:1' | '9:16' | '16:9';
type LogoPosition = 'header' | 'corner-tl' | 'corner-br';

interface ThemeOption {
  id: string;
  label: string;
  bg: string;
  waveBg?: string;
  text: string;
  cardBg: string;
  accent: string;
}

const AD_THEMES: ThemeOption[] = [
  {
    id: 'special-wave',
    label: 'Yellow + Sky Blue',
    bg: '#FFD400',
    waveBg: '#5AA9E6',
    text: '#111111',
    cardBg: '#FFFFFF',
    accent: '#E0521F',
  },
  {
    id: 'turmeric',
    label: 'Turmeric Pop',
    bg: '#FFD400',
    text: '#111111',
    cardBg: '#FAF7F0',
    accent: '#FF3B1D',
  },
  {
    id: 'sky',
    label: 'Sky Blue Pop',
    bg: '#5AA9E6',
    waveBg: '#FFD400',
    text: '#111111',
    cardBg: '#FFFFFF',
    accent: '#E0521F',
  },
  {
    id: 'chili',
    label: 'Chili Flame',
    bg: '#FF3B1D',
    text: '#FAF7F0',
    cardBg: '#FAF7F0',
    accent: '#FFD400',
  },
  {
    id: 'mint',
    label: 'Mint Fresh',
    bg: '#00C48C',
    text: '#111111',
    cardBg: '#FAF7F0',
    accent: '#FFD400',
  },
  {
    id: 'cream',
    label: 'Cream Newsprint',
    bg: '#FAF7F0',
    text: '#111111',
    cardBg: '#FFFFFF',
    accent: '#FF3B1D',
  },
];

const PROMO_BADGES = ['NEW DROP', 'BESTSELLER', 'FRESH BAKED', 'LIMITED'];

interface CampaignPreset {
  id: string;
  label: string;
  headline: string;
  badge: string;
  themeId: string;
  aspect: AspectId;
  productHint: string;
}

const CAMPAIGN_PRESETS: CampaignPreset[] = [
  {
    id: 'brand-awareness',
    label: 'Brand Awareness',
    headline: 'PURE CHEELA CRAFT',
    badge: 'FRESH BAKED',
    themeId: 'special-wave',
    aspect: '1:1',
    productHint: 'pepperoni-passion',
  },
  {
    id: 'signature-pasta',
    label: 'Signature Pasta',
    headline: 'CREAMY ALFREDO NIGHT',
    badge: 'BESTSELLER',
    themeId: 'turmeric',
    aspect: '1:1',
    productHint: 'creamy-chicken-alfredo-pasta',
  },
  {
    id: 'pizza-promo',
    label: 'Pizza Promo',
    headline: 'STONE-BAKED PERFECTION',
    badge: 'BESTSELLER',
    themeId: 'chili',
    aspect: '1:1',
    productHint: 'tex-mex',
  },
  {
    id: 'meltz-craze',
    label: 'Crispy Meltz',
    headline: 'STRETCH. PULL. REPEAT.',
    badge: 'NEW DROP',
    themeId: 'sky',
    aspect: '9:16',
    productHint: 'meltz-alfredo',
  },
  {
    id: 'combo-deals',
    label: 'Special Combos',
    headline: 'ALL-IN-ONE WE-BOX',
    badge: 'BESTSELLER',
    themeId: 'special-wave',
    aspect: '1:1',
    productHint: 'we-box-feast',
  },
  {
    id: 'family-feast',
    label: 'Family Feast',
    headline: 'BUILT FOR THE TABLE',
    badge: 'LIMITED',
    themeId: 'chili',
    aspect: '9:16',
    productHint: 'gathering-for-four',
  },
  {
    id: 'home-delivery',
    label: 'Home Delivery',
    headline: 'HOT TO YOUR DOOR',
    badge: 'FRESH BAKED',
    themeId: 'mint',
    aspect: '9:16',
    productHint: 'loaded-feast-combo',
  },
  {
    id: 'weekend-cravings',
    label: 'Weekend Special',
    headline: 'WEEKEND FLAVOUR DROP',
    badge: 'BESTSELLER',
    themeId: 'turmeric',
    aspect: '9:16',
    productHint: '6-pcs-chicken-wings',
  },
  {
    id: 'new-launch',
    label: 'New Drop',
    headline: 'JUST LANDED AT CHEELA',
    badge: 'NEW DROP',
    themeId: 'sky',
    aspect: '1:1',
    productHint: 'malai-melt',
  },
  {
    id: 'whatsapp-order',
    label: 'WhatsApp Order',
    headline: 'TAP. ORDER. ENJOY.',
    badge: 'FRESH BAKED',
    themeId: 'cream',
    aspect: '9:16',
    productHint: 'lava-cake-1-pc',
  },
];

const ASPECT_DIMS: Record<AspectId, { w: number; h: number; label: string; sub: string }> = {
  '1:1': { w: 1080, h: 1080, label: 'IG / FB Post', sub: '1080×1080' },
  '9:16': { w: 1080, h: 1920, label: 'Story / Reels / TikTok', sub: '1080×1920' },
  '16:9': { w: 1200, h: 675, label: 'Promo Banner', sub: '1200×675' },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  spikes: number,
  fill: string
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / spikes) * i - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  // Ink sticker offset shadow
  ctx.save();
  ctx.translate(8, 8);
  ctx.fillStyle = '#141414';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#141414';
  ctx.stroke();
  ctx.restore();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#141414';
  ctx.stroke();
  ctx.restore();
}

function drawLogoBadge(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  _radius: number
) {
  ctx.save();
  // Transparent background-removed logo floating cleanly with subtle dark drop-shadow
  if (logoImg && logoImg.naturalWidth > 0) {
    const scale = Math.min(boxW / logoImg.naturalWidth, boxH / logoImg.naturalHeight);
    const drawW = logoImg.naturalWidth * scale;
    const drawH = logoImg.naturalHeight * scale;
    const dx = x + (boxW - drawW) / 2;
    const dy = y + (boxH - drawH) / 2;
    ctx.shadowColor = 'rgba(17, 17, 17, 0.55)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.drawImage(logoImg, dx, dy, drawW, drawH);
    // Double subtle pass for crisp legibility on bright yellow/sky-blue
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.drawImage(logoImg, dx, dy, drawW, drawH);
  } else {
    ctx.font = `900 ${Math.round(boxH * 0.34)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHEELA FUSION', x + boxW / 2, y + boxH / 2 + 2);
  }
  ctx.restore();
}

function drawSplash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(14, 44);
  ctx.bezierCurveTo(10, 34, 6, 24, 10, 18);
  ctx.bezierCurveTo(14, 14, 18, 22, 18, 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(27, 42);
  ctx.bezierCurveTo(28, 24, 30, 8, 35, 6);
  ctx.bezierCurveTo(40, 6, 39, 24, 32, 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(40, 44);
  ctx.bezierCurveTo(46, 32, 54, 24, 58, 26);
  ctx.bezierCurveTo(60, 30, 52, 38, 43, 45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSquiggle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  amp: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const px = x + (len / steps) * i;
    const py = y + (i % 2 === 0 ? -amp : amp);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function drawCurvedArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4, 14);
  ctx.bezierCurveTo(24, 50, 60, 56, 88, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(72, 26);
  ctx.lineTo(90, 29);
  ctx.lineTo(84, 46);
  ctx.stroke();
  ctx.restore();
}

function drawQrOrderFooter(
  ctx: CanvasRenderingContext2D,
  qrImg: HTMLImageElement | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  qrSize: number,
  phone: string
) {
  ctx.save();
  drawRoundRect(ctx, x, y, boxW, boxH, 24);
  ctx.fillStyle = '#1E1C1A';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  const qrX = x + 16;
  const qrY = y + (boxH - qrSize) / 2;
  drawRoundRect(ctx, qrX, qrY, qrSize, qrSize, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  if (qrImg && qrImg.naturalWidth > 0) {
    ctx.drawImage(qrImg, qrX + 5, qrY + 5, qrSize - 10, qrSize - 10);
  }

  const tx = qrX + qrSize + 18;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFD400';
  ctx.font = `900 ${Math.max(15, Math.round(qrSize * 0.17))}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.fillText('SCAN TO ORDER ON WHATSAPP', tx, y + boxH * 0.28);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.max(17, Math.round(qrSize * 0.22))}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.fillText(phone, tx, y + boxH * 0.56);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = `600 ${Math.max(13, Math.round(qrSize * 0.15))}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.fillText('cheela-fusion.vercel.app  •  Faisalabad', tx, y + boxH * 0.80);
  ctx.restore();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  position: ImageCropPosition = 'center'
) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) return;

  const imgRatio = natW / natH;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = natW;
  let sh = natH;

  if (imgRatio > boxRatio) {
    sw = natH * boxRatio;
    sx = (natW - sw) / 2;
  } else {
    sh = natW / boxRatio;
    if (position === 'top') {
      sy = 0;
    } else if (position === 'bottom') {
      sy = natH - sh;
    } else {
      sy = (natH - sh) / 2;
    }
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawBrandedDishFallback(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  x: number,
  y: number,
  size: number,
  name: string,
  categoryLabel: string
) {
  ctx.save();
  const grad = ctx.createRadialGradient(
    x + size / 2,
    y + size * 0.42,
    size * 0.06,
    x + size / 2,
    y + size / 2,
    size * 0.72
  );
  grad.addColorStop(0, '#262B35');
  grad.addColorStop(1, '#0F1115');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, size, size);

  if (logoImg && logoImg.naturalWidth > 0) {
    const maxW = size * 0.56;
    const maxH = size * 0.34;
    const scale = Math.min(maxW / logoImg.naturalWidth, maxH / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * scale;
    const dh = logoImg.naturalHeight * scale;
    ctx.drawImage(logoImg, x + (size - dw) / 2, y + size * 0.28, dw, dh);
  }

  ctx.fillStyle = '#FFD400';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(size * 0.055)}px sans-serif`;
  ctx.fillText(categoryLabel.toUpperCase(), x + size / 2, y + size * 0.67);

  ctx.fillStyle = '#F9FAFB';
  ctx.font = `800 ${Math.round(size * 0.072)}px sans-serif`;
  const lines = wrapText(ctx, name, size * 0.78).slice(0, 2);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x + size / 2, y + size * 0.76 + idx * Math.round(size * 0.088));
  });
  ctx.restore();
}

export const SocialAdStudioTab: React.FC<SocialAdStudioTabProps> = ({
  initialProduct,
  onShowToast,
}) => {
  const { unifiedProducts } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [selectedUid, setSelectedUid] = useState<string>(
    initialProduct?.uid || unifiedProducts[0]?.uid || ''
  );
  const [aspect, setAspect] = useState<AspectId>('1:1');
  const [themeId, setThemeId] = useState<string>('special-wave');
  const [headline, setHeadline] = useState('THIS WEEK SPECIAL');
  const [subCaption, setSubCaption] = useState('');
  const [badgeText, setBadgeText] = useState('NEW DROP');
  const [ctaText, setCtaText] = useState('ORDER NOW');
  const [showHalftone, setShowHalftone] = useState(true);
  const [showSparkles, setShowSparkles] = useState(true);
  const [showStarburst, setShowStarburst] = useState(true);
  const [showHeatLines, setShowHeatLines] = useState(true);
  const [showLogo, setShowLogo] = useState(true);
  const [glassOverlay, setGlassOverlay] = useState(false);
  const [logoPosition, setLogoPosition] = useState<LogoPosition>('header');
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [qrImg, setQrImg] = useState<HTMLImageElement | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const product = useMemo(
    () =>
      unifiedProducts.find((p) => p.uid === selectedUid) ||
      unifiedProducts[0] ||
      null,
    [unifiedProducts, selectedUid]
  );

  const theme = AD_THEMES.find((t) => t.id === themeId) || AD_THEMES[0];

  useEffect(() => {
    if (initialProduct) {
      setSelectedUid(initialProduct.uid);
      setSubCaption(initialProduct.description);
      if (initialProduct.compareAtPrice && initialProduct.compareAtPrice > initialProduct.price) {
        const pct = Math.round(
          ((initialProduct.compareAtPrice - initialProduct.price) /
            initialProduct.compareAtPrice) *
            100
        );
        setBadgeText(`${pct}% OFF`);
      } else if (initialProduct.dietaryTags.includes('Bestseller')) {
        setBadgeText('BESTSELLER');
      }
    }
  }, [initialProduct]);

  useEffect(() => {
    if (product && !subCaption) {
      setSubCaption(product.description);
    }
  }, [product, subCaption]);

  // Load product image safely for canvas
  useEffect(() => {
    if (!product?.image) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedImg(img);
    img.onerror = () => setLoadedImg(null);
    img.src = product.image;
  }, [product?.image]);

  // Preload official Cheela Fusion brand logo once (same-origin, transparent PNG)
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLogoImg(img);
    img.onerror = () => setLogoImg(null);
    img.src = BRAND_LOGO_URL;
  }, []);

  // Generate scannable WhatsApp Order QR Code for the selected dish
  useEffect(() => {
    if (!product) {
      setQrImg(null);
      return;
    }
    const digits = RESTAURANT_INFO.whatsappNumber.replace(/[^\d]/g, '');
    const orderText = `Hi Cheela Fusion! I would like to order *${product.name}* (PKR ${product.price.toLocaleString('en-PK')}).`;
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

  // Real-time HTML5 Canvas Ad Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !product) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = ASPECT_DIMS[aspect];
    canvas.width = w;
    canvas.height = h;
    const isWide = aspect === '16:9';
    const isTall = aspect === '9:16';

    // 1. Background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, w, h);

    // 1b. Organic Wave Split (Reference Image 2 aesthetic)
    if (theme.waveBg) {
      ctx.save();
      ctx.fillStyle = theme.waveBg;
      ctx.beginPath();
      if (isWide) {
        ctx.moveTo(w * 0.56, 0);
        ctx.bezierCurveTo(w * 0.48, h * 0.35, w * 0.62, h * 0.68, w * 0.52, h);
        ctx.lineTo(w, h);
        ctx.lineTo(w, 0);
      } else {
        ctx.moveTo(w * 0.42, 0);
        ctx.bezierCurveTo(w * 0.54, h * 0.24, w * 0.32, h * 0.5, w * 0.56, h * 0.72);
        ctx.bezierCurveTo(w * 0.68, h * 0.84, w * 0.58, h * 0.94, w * 0.64, h);
        ctx.lineTo(w, h);
        ctx.lineTo(w, 0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Halftone Dot Texture
    if (showHalftone) {
      ctx.save();
      ctx.fillStyle = '#111111';
      ctx.globalAlpha = theme.text === '#FAF7F0' ? 0.12 : 0.075;
      const step = isWide ? 36 : 44;
      for (let x = 22; x < w; x += step) {
        for (let y = 22; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 3. Outer Thick Editorial Frame
    const pad = isWide ? 30 : 42;

    // 2b. Playful Reference Doodles (splash + squiggle + arrow)
    if (showSparkles) {
      drawSplash(ctx, isWide ? w * 0.49 : pad + 40, isWide ? 54 : pad + (isTall ? 310 : 190), isWide ? 0.9 : 1.05, theme.waveBg ? '#FFFFFF' : theme.accent);
      drawSquiggle(ctx, w - pad - 170, isWide ? 48 : pad + (isTall ? 330 : 210), 115, 7, theme.waveBg ? '#FFFFFF' : '#111111');
      if (!isWide) {
        drawCurvedArrow(ctx, pad + 32, isTall ? h * 0.69 : h * 0.66, isTall ? 1.1 : 0.85, '#111111');
      }
    }

    drawRoundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 38);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#141414';
    ctx.stroke();

    // 4. Inner Card Panel
    if (isWide) {
      // Wide Split Layout: Left Text, Right Visual
      const cx = w * 0.54;
      // Brand Logo Badge (Wide 16:9)
      if (showLogo) {
        if (logoPosition === 'corner-br') {
          drawLogoBadge(ctx, logoImg, w - pad - 208, h - pad - 120, 184, 96, 22);
        } else {
          drawLogoBadge(ctx, logoImg, pad + 36, pad + 26, 210, 108, 22);
        }
      } else {
        ctx.save();
        drawRoundRect(ctx, pad + 42, pad + 42, 270, 52, 26);
        ctx.fillStyle = '#141414';
        ctx.fill();
        ctx.font = '900 22px sans-serif';
        ctx.fillStyle = '#FFD400';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CHEELA FUSION', pad + 177, pad + 69);
        ctx.restore();
      }

      // Promo Badge
      if (badgeText.trim()) {
        ctx.save();
        const badgeX = showLogo && logoPosition !== 'corner-br' ? pad + 365 : pad + 420;
        ctx.translate(badgeX, pad + 68);
        ctx.rotate(-0.06);
        drawRoundRect(ctx, -95, -26, 190, 52, 14);
        ctx.fillStyle = theme.accent;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#141414';
        ctx.stroke();
        ctx.font = '900 22px sans-serif';
        ctx.fillStyle = theme.accent === '#FF3B1D' ? '#FAF7F0' : '#141414';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText.toUpperCase(), 0, 2);
        ctx.restore();
      }

      // Headline (shifted down cleanly below logo so zero overlap!)
      ctx.fillStyle = theme.text;
      ctx.textAlign = 'left';
      ctx.font = '900 48px "Helvetica Neue", Helvetica, Arial, sans-serif';
      const hlLines = wrapText(ctx, headline.toUpperCase(), 540).slice(0, 2);
      hlLines.forEach((ln, i) => {
        ctx.fillText(ln, pad + 42, pad + 188 + i * 56);
      });

      // Product Name
      ctx.font = '900 36px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillText(product.name, pad + 42, pad + 324);

      // Sub-caption
      ctx.font = '600 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.globalAlpha = 0.9;
      const subLines = wrapText(ctx, subCaption || product.description, 520).slice(0, 2);
      subLines.forEach((ln, i) => {
        ctx.fillText(ln, pad + 42, pad + 372 + i * 30);
      });
      ctx.globalAlpha = 1;

      // WhatsApp Order QR Code Footer (Wide 16:9)
      drawQrOrderFooter(
        ctx,
        qrImg,
        pad + 36,
        h - pad - 128,
        560,
        106,
        82,
        RESTAURANT_INFO.whatsappDisplay
      );

      // Right Product Photo Card
      const imgSize = 400;
      const imgX = cx + 65;
      const imgY = (h - imgSize) / 2;
      // Optional subtle glass frosted sheen framing around right product card
      if (glassOverlay) {
        ctx.save();
        drawRoundRect(ctx, imgX - 18, imgY - 18, imgSize + 36, imgSize + 36, 48);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      drawRoundRect(ctx, imgX + 12, imgY + 12, imgSize, imgSize, 36);
      ctx.fillStyle = glassOverlay ? 'rgba(15, 17, 21, 0.35)' : '#141414';
      ctx.fill();
      drawRoundRect(ctx, imgX, imgY, imgSize, imgSize, 36);
      ctx.fillStyle = product.imageSurface === 'light' ? '#F8F6F2' : '#12151B';
      ctx.fill();
      ctx.clip();
      if (loadedImg) {
        drawImageCover(ctx, loadedImg, imgX, imgY, imgSize, imgSize, product.imagePosition);
      } else {
        drawBrandedDishFallback(ctx, logoImg, imgX, imgY, imgSize, product.name, product.categoryLabel);
      }
      ctx.restore();
      drawRoundRect(ctx, imgX, imgY, imgSize, imgSize, 36);
      ctx.lineWidth = glassOverlay ? 5 : 8;
      ctx.strokeStyle = glassOverlay ? 'rgba(255, 255, 255, 0.85)' : '#141414';
      ctx.stroke();

      // Starburst Price Tag
      if (showStarburst) {
        drawStarburst(ctx, imgX + 20, imgY + imgSize - 30, 86, 68, 12, '#FFD400');
        ctx.save();
        ctx.translate(imgX + 20, imgY + imgSize - 30);
        ctx.rotate(-0.12);
        ctx.fillStyle = '#141414';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 22px monospace';
        ctx.fillText('PKR', 0, -16);
        ctx.font = '900 36px monospace';
        ctx.fillText(String(product.price), 0, 18);
        ctx.restore();
      }

      if (showSparkles) {
        drawSparkle(ctx, imgX + imgSize - 10, imgY + 10, 34, '#FAF7F0');
      }
    } else {
      // Square (1:1) & Vertical (9:16) Centered Poster Layout
      // Official Brand Logo Badge
      if (showLogo) {
        if (logoPosition === 'corner-tl') {
          drawLogoBadge(
            ctx,
            logoImg,
            pad + 26,
            pad + 24,
            isTall ? 245 : 210,
            isTall ? 128 : 108,
            24
          );
        } else if (logoPosition === 'corner-br') {
          drawLogoBadge(
            ctx,
            logoImg,
            w - pad - (isTall ? 250 : 212),
            h - pad - (isTall ? 225 : 148),
            isTall ? 225 : 186,
            isTall ? 118 : 98,
            22
          );
        } else {
          // Header centered
          const bw = isTall ? 300 : 214;
          const bh = isTall ? 156 : 110;
          drawLogoBadge(ctx, logoImg, w / 2 - bw / 2, pad + 18, bw, bh, 24);
        }
      } else {
        ctx.save();
        drawRoundRect(ctx, w / 2 - 175, pad + 38, 350, 62, 31);
        ctx.fillStyle = '#141414';
        ctx.fill();
        ctx.font = '900 28px sans-serif';
        ctx.fillStyle = '#FFD400';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CHEELA FUSION', w / 2, pad + 71);
        ctx.restore();
      }

      // Headline Hook
      ctx.fillStyle = theme.text;
      ctx.textAlign = 'center';
      ctx.font = isTall ? '900 80px sans-serif' : '900 54px sans-serif';
      const hlTop =
        showLogo && logoPosition === 'header'
          ? isTall
            ? pad + 240
            : pad + 178
          : isTall
          ? pad + 195
          : pad + 165;
      const hlLines = wrapText(ctx, headline.toUpperCase(), w - pad * 2 - 80).slice(0, 2);
      hlLines.forEach((ln, i) => {
        ctx.fillText(ln, w / 2, hlTop + i * (isTall ? 88 : 58));
      });

      // Center Food Card
      const cardSize = isTall ? 640 : 410;
      const cardX = (w - cardSize) / 2;
      const cardY =
        showLogo && logoPosition === 'header'
          ? isTall
            ? pad + 455
            : pad + 266
          : isTall
          ? pad + 420
          : pad + 265;

      // Wavy Heat Lines behind card
      if (showHeatLines) {
        ctx.save();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        [-120, 0, 120].forEach((offsetX) => {
          ctx.beginPath();
          const sx = w / 2 + offsetX;
          ctx.moveTo(sx, cardY - 12);
          ctx.bezierCurveTo(sx - 26, cardY - 45, sx + 26, cardY - 75, sx, cardY - 102);
          ctx.stroke();
        });
        ctx.restore();
      }

      // Optional Glass Card Overlay frame (OFF by default so exports stay crisp solid)
      if (glassOverlay) {
        ctx.save();
        drawRoundRect(ctx, cardX - 24, cardY - 24, cardSize + 48, cardSize + 48, 56);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.stroke();
        ctx.restore();
      }

      // Drop shadow & clipped card
      ctx.save();
      drawRoundRect(ctx, cardX + 16, cardY + 16, cardSize, cardSize, 46);
      ctx.fillStyle = glassOverlay ? 'rgba(15, 17, 21, 0.32)' : '#141414';
      ctx.fill();
      drawRoundRect(ctx, cardX, cardY, cardSize, cardSize, 46);
      ctx.fillStyle = product.imageSurface === 'light' ? '#F8F6F2' : '#12151B';
      ctx.fill();
      ctx.clip();
      if (loadedImg) {
        drawImageCover(ctx, loadedImg, cardX, cardY, cardSize, cardSize, product.imagePosition);
      } else {
        drawBrandedDishFallback(ctx, logoImg, cardX, cardY, cardSize, product.name, product.categoryLabel);
      }
      ctx.restore();

      drawRoundRect(ctx, cardX, cardY, cardSize, cardSize, 46);
      ctx.lineWidth = glassOverlay ? 5 : 10;
      ctx.strokeStyle = glassOverlay ? 'rgba(255, 255, 255, 0.85)' : '#141414';
      ctx.stroke();

      // Promo Badge Sticker
      if (badgeText.trim()) {
        ctx.save();
        ctx.translate(cardX + 95, cardY + 18);
        ctx.rotate(-0.1);
        drawRoundRect(ctx, -110, -32, 220, 64, 16);
        ctx.fillStyle = theme.accent;
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#141414';
        ctx.stroke();
        ctx.font = '900 28px sans-serif';
        ctx.fillStyle = theme.accent === '#FF3B1D' ? '#FAF7F0' : '#141414';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText.toUpperCase(), 0, 2);
        ctx.restore();
      }

      // Starburst Price Tag (positioned cleanly so zero overlap over title)
      if (showStarburst) {
        const sbx = cardX + cardSize - 26;
        const sby = cardY + cardSize - 64;
        drawStarburst(ctx, sbx, sby, isTall ? 112 : 92, isTall ? 88 : 72, 12, '#FFD400');
        ctx.save();
        ctx.translate(sbx, sby);
        ctx.rotate(0.1);
        ctx.fillStyle = '#111111';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = isTall ? '900 26px "Helvetica Neue", Helvetica, Arial, sans-serif' : '900 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.fillText('PKR', 0, -22);
        ctx.font = isTall ? '900 46px "Helvetica Neue", Helvetica, Arial, sans-serif' : '900 38px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.fillText(String(product.price), 0, 18);
        ctx.restore();
      }

      // Sparkles
      if (showSparkles) {
        drawSparkle(ctx, cardX - 18, cardY + 130, 36, '#FAF7F0');
        drawSparkle(ctx, cardX + cardSize + 10, cardY + 95, 44, theme.accent);
      }

      // Product Name & Sub-caption (extra top breathing room below food card)
      const textTop = cardY + cardSize + (isTall ? 96 : 64);
      ctx.fillStyle = theme.text;
      ctx.textAlign = 'center';
      ctx.font = isTall ? '900 58px "Helvetica Neue", Helvetica, Arial, sans-serif' : '900 42px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillText(product.name, w / 2, textTop);

      const spice = SPICE_LEVELS[product.spiceLevel];
      ctx.font = isTall ? '700 30px "Helvetica Neue", Helvetica, Arial, sans-serif' : '700 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
      const subLines = wrapText(
        ctx,
        `${subCaption || product.description} • Spice: ${spice.label}`,
        w - pad * 2 - 90
      ).slice(0, 2);
      subLines.forEach((ln, i) => {
        ctx.fillText(ln, w / 2, textTop + (isTall ? 54 : 38) + i * (isTall ? 38 : 28));
      });

      // Bottom Scannable WhatsApp Order QR Code Block (1:1 & 9:16)
      const qrBoxH = isTall ? 196 : 126;
      const qrBoxW = w - pad * 2 - 64;
      const qrBoxX = (w - qrBoxW) / 2;
      const qrBoxY = h - pad - qrBoxH - (isTall ? 46 : 20);
      drawQrOrderFooter(
        ctx,
        qrImg,
        qrBoxX,
        qrBoxY,
        qrBoxW,
        qrBoxH,
        isTall ? 160 : 98,
        RESTAURANT_INFO.whatsappDisplay
      );
    }
  }, [
    product,
    aspect,
    theme,
    headline,
    subCaption,
    badgeText,
    ctaText,
    showHalftone,
    showSparkles,
    showStarburst,
    showHeatLines,
    showLogo,
    glassOverlay,
    logoPosition,
    loadedImg,
    logoImg,
    qrImg,
  ]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !product) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `cheela-fusion-${product.id}-${aspect.replace(':', 'x')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast('Ad PNG downloaded!');
    } catch {
      onShowToast('Could not export image due to cross-origin URL.');
    }
  };

  const generatedCaption = useMemo(() => {
    if (!product) return '';
    const spice = SPICE_LEVELS[product.spiceLevel];
    return [
      `${headline} — Meet the ${product.name}!`,
      `${subCaption || product.description}`,
      `Price: PKR ${product.price.toLocaleString('en-PK')} • Spice: ${spice.label}`,
      `WhatsApp Order: ${RESTAURANT_INFO.whatsappDisplay}`,
      `Location: ${RESTAURANT_INFO.city} • Dine In | Takeaway | Delivery`,
      '',
      `#CheelaFusion #CheelaFaisalabad #FaisalabadFood #PizzaFaisalabad #Meltz`,
    ].join('\n');
  }, [product, headline, subCaption]);

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(generatedCaption);
    } catch {
      // fallback
    }
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 1800);
    onShowToast('Ad caption & hashtags copied!');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left: Live Canvas Preview inside Frosted Frame */}
      <div className="xl:col-span-7 glass-card-static rounded-[26px] p-4 sm:p-5 flex flex-col items-center gap-4">
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#111111]">
            <ImageIcon className="w-4 h-4 text-[#c64112]" />
            <span>
              Live Canvas · {ASPECT_DIMS[aspect].w}×{ASPECT_DIMS[aspect].h}px
            </span>
          </div>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="btn-red min-h-[44px] px-4 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>
        </div>

        <div className="w-full flex justify-center bg-black/30 border border-dashed border-[#d5ccc2] rounded-2xl p-3">
          <canvas
            ref={canvasRef}
            className={`rounded-xl border border-white/30 shadow-2xl max-w-full h-auto ${
              aspect === '9:16'
                ? 'max-h-[540px]'
                : aspect === '1:1'
                ? 'max-h-[480px]'
                : 'max-h-[380px]'
            }`}
          />
        </div>

        {/* Bonus Caption Generator */}
        <div className="w-full glass-card-sm rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#c64112]">
              Auto-Generated Caption &amp; Hashtags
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
      </div>

      {/* Right: Frosted Ad Controls */}
      <div className="xl:col-span-5 glass-card-static rounded-[26px] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#c64112]" />
          <h2 className="font-display font-bold text-3xl leading-none text-[#111111]">
            Ad Controls
          </h2>
        </div>

        {/* 10 One-Click Campaign Concept Presets */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            10 Ready Campaign Concepts
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CAMPAIGN_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setHeadline(preset.headline);
                  setBadgeText(preset.badge);
                  setThemeId(preset.themeId);
                  setAspect(preset.aspect);
                  const matched = unifiedProducts.find(
                    (p) => p.id === preset.productHint || p.uid.includes(preset.productHint)
                  );
                  if (matched) {
                    setSelectedUid(matched.uid);
                    setSubCaption(matched.description);
                  }
                  onShowToast(`Loaded "${preset.label}" campaign preset`);
                }}
                className="px-2.5 py-1.5 rounded-full bg-[#f4efe9] hover:bg-[#FFD400] border border-[#d5ccc2] hover:border-[#111111] text-[11px] font-extrabold text-[#111111] transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Picker */}
        <div>
          <label
            htmlFor="ad-product-select"
            className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1"
          >
            Select Product
          </label>
          <select
            id="ad-product-select"
            value={selectedUid}
            onChange={(e) => {
              const next = unifiedProducts.find((p) => p.uid === e.target.value);
              setSelectedUid(e.target.value);
              if (next) setSubCaption(next.description);
            }}
            className="w-full min-h-[44px] px-3 rounded-xl glass-input text-sm font-bold"
          >
            {unifiedProducts.map((p) => (
              <option key={p.uid} value={p.uid}>
                {p.name} — PKR {p.price}
              </option>
            ))}
          </select>
        </div>

        {/* Aspect Ratio Switcher */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            Aspect Ratio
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
                      ? 'bg-[#FFD400] text-[#111111] border-[#111111] shadow-[0_6px_16px_rgba(255,212,0,0.28)]'
                      : 'bg-[#f4efe9] border-[#e2d8cc] text-[#111111] hover:bg-[#e8dfd3]'
                  }`}
                >
                  <div className="font-extrabold text-xs leading-tight">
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

        {/* Palette Themes */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            Background Palette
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
                      ? 'bg-white/20 border-[#FFD400] text-[#111111]'
                      : 'bg-[#f4efe9] border-[#e2d8cc] text-[#3a322d] hover:bg-[#e8dfd3]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-white/60 shrink-0"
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
              Headline Hook
            </label>
            <input
              id="ad-headline"
              type="text"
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
              Sub-Caption
            </label>
            <textarea
              id="ad-sub"
              rows={2}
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
                    className="px-2 py-0.5 rounded-full bg-white/10 border border-[#d5ccc2] text-[10px] font-bold text-[#111111] hover:bg-[#FFD400] hover:text-[#111111] cursor-pointer"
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
                CTA Pill Text
              </label>
              <input
                id="ad-cta"
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl glass-input text-xs font-black uppercase"
              />
            </div>
          </div>
        </div>

        {/* Brand Logo Option */}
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
              className={`min-h-[36px] px-3 rounded-xl border text-xs font-black cursor-pointer ${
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
                  { id: 'corner-br', label: 'Watermark' },
                ] as { id: LogoPosition; label: string }[]
              ).map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setLogoPosition(pos.id)}
                  aria-pressed={logoPosition === pos.id}
                  className={`min-h-[36px] px-2 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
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

        {/* Toggleable Overlays (including optional Glass Card Overlay) */}
        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-[#c64112] mb-1.5">
            Canvas Style &amp; Doodle Overlays
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Sparkles', state: showSparkles, toggle: () => setShowSparkles((v) => !v) },
              { label: 'Price Starburst', state: showStarburst, toggle: () => setShowStarburst((v) => !v) },
              { label: 'Heat Waves', state: showHeatLines, toggle: () => setShowHeatLines((v) => !v) },
              { label: 'Halftone Dots', state: showHalftone, toggle: () => setShowHalftone((v) => !v) },
              { label: 'Glass Overlay', state: glassOverlay, toggle: () => setGlassOverlay((v) => !v) },
            ].map((ov) => (
              <button
                key={ov.label}
                type="button"
                onClick={ov.toggle}
                aria-pressed={ov.state}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                  ov.state
                    ? 'bg-[#00C48C]/25 text-[#15803d] border-[#00C48C]/55'
                    : 'bg-[#f4efe9] text-[#3a322d] border-[#e2d8cc] hover:bg-[#f4efe9]'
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
