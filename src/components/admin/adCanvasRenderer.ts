import { ImageCropPosition, RESTAURANT_INFO } from '../../data/menuData';

export type AspectId = '1:1' | '9:16' | '16:9';
export type LogoPosition = 'header' | 'corner-tl' | 'corner-br';
export type LayoutStyle = 'editorial' | 'poster';

export interface AdThemeOption {
  id: string;
  label: string;
  bg: string;
  waveBg?: string;
  text: string;
  mutedText: string;
  cardBg: string;
  accent: string;
  accentText: string;
  ctaBg: string;
  ctaText: string;
  frameStroke: string;
}

export const AD_THEMES: AdThemeOption[] = [
  {
    id: 'obsidian-gold',
    label: 'Obsidian Black',
    bg: '#0A0A0B',
    text: '#FFFFFF',
    mutedText: 'rgba(255,255,255,0.78)',
    cardBg: '#161618',
    accent: '#FFD400',
    accentText: '#0A0A0B',
    ctaBg: '#FFD400',
    ctaText: '#0A0A0B',
    frameStroke: 'rgba(255,255,255,0.16)',
  },
  {
    id: 'cheela-yellow',
    label: 'Signature Yellow',
    bg: '#FFD400',
    waveBg: '#0066FF',
    text: '#0A0A0B',
    mutedText: 'rgba(10,10,11,0.78)',
    cardBg: '#FFFFFF',
    accent: '#E8451E',
    accentText: '#FFFFFF',
    ctaBg: '#0A0A0B',
    ctaText: '#FFD400',
    frameStroke: '#0A0A0B',
  },
  {
    id: 'electric-blue',
    label: 'Electric Blue',
    bg: '#0066FF',
    waveBg: '#004AC2',
    text: '#FFFFFF',
    mutedText: 'rgba(255,255,255,0.84)',
    cardBg: '#FFFFFF',
    accent: '#FFD400',
    accentText: '#0A0A0B',
    ctaBg: '#FFD400',
    ctaText: '#0A0A0B',
    frameStroke: 'rgba(255,255,255,0.28)',
  },
  {
    id: 'orange-red',
    label: 'Orange-Red',
    bg: '#E8451E',
    text: '#FFFFFF',
    mutedText: 'rgba(255,255,255,0.85)',
    cardBg: '#FFFFFF',
    accent: '#FFD400',
    accentText: '#0A0A0B',
    ctaBg: '#0A0A0B',
    ctaText: '#FFFFFF',
    frameStroke: 'rgba(255,255,255,0.24)',
  },
  {
    id: 'gallery-white',
    label: 'Clean White',
    bg: '#FFFFFF',
    text: '#0A0A0B',
    mutedText: 'rgba(10,10,11,0.72)',
    cardBg: '#F5F5F7',
    accent: '#E8451E',
    accentText: '#FFFFFF',
    ctaBg: '#0A0A0B',
    ctaText: '#FFD400',
    frameStroke: 'rgba(10,10,11,0.14)',
  },
  {
    id: 'yellow-solid',
    label: 'Pure Yellow',
    bg: '#FFD400',
    text: '#0A0A0B',
    mutedText: 'rgba(10,10,11,0.78)',
    cardBg: '#FFFFFF',
    accent: '#0A0A0B',
    accentText: '#FFD400',
    ctaBg: '#E8451E',
    ctaText: '#FFFFFF',
    frameStroke: '#0A0A0B',
  },
];

export const ASPECT_DIMS: Record<
  AspectId,
  { w: number; h: number; label: string; sub: string }
> = {
  '1:1': { w: 1080, h: 1080, label: 'IG / FB Post', sub: '1080×1080' },
  '9:16': {
    w: 1080,
    h: 1920,
    label: 'Story / TikTok / Shorts',
    sub: '1080×1920',
  },
  '16:9': { w: 1200, h: 675, label: 'Promo Banner', sub: '1200×675' },
};

const FONT_STACK = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export interface AdRenderParams {
  aspect: AspectId;
  theme: AdThemeOption;
  layoutStyle: LayoutStyle;
  headline: string;
  productName: string;
  subCaption: string;
  categoryLabel: string;
  price: number;
  badgeText: string;
  ctaText: string;
  showHalftone: boolean;
  showSparkles: boolean;
  showStarburst: boolean;
  showLogo: boolean;
  glassOverlay: boolean;
  logoPosition: LogoPosition;
  imagePosition: ImageCropPosition;
  imageSurface: 'dark' | 'light';
  loadedImg: HTMLImageElement | null;
  logoImg: HTMLImageElement | null;
  qrImg: HTMLImageElement | null;
  /** 0..1 normalized animation progress; 1 = static final frame */
  animProgress: number;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const words = cleaned.split(' ');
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

/** Auto-fits font size down to minPx so text never clips or overflows maxLines */
function fitTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  startPx: number,
  minPx: number,
  weight: number
): { fontSize: number; lines: string[] } {
  for (let size = startPx; size >= minPx; size -= 2) {
    ctx.font = `${weight} ${size}px ${FONT_STACK}`;
    const lines = wrapText(ctx, text, maxWidth);
    const widest = Math.max(0, ...lines.map((l) => ctx.measureText(l).width));
    if (lines.length <= maxLines && widest <= maxWidth) {
      return { fontSize: size, lines };
    }
  }
  ctx.font = `${weight} ${minPx}px ${FONT_STACK}`;
  const raw = wrapText(ctx, text, maxWidth).slice(0, maxLines);
  if (raw.length > 0) {
    let last = raw[raw.length - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    if (last !== raw[raw.length - 1]) {
      raw[raw.length - 1] = `${last}…`;
    }
  }
  return { fontSize: minPx, lines: raw };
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

  ctx.save();
  ctx.translate(6, 6);
  ctx.fillStyle = 'rgba(10,10,11,0.45)';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0A0A0B';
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
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0A0A0B';
  ctx.stroke();
  ctx.restore();
}

function drawLogoBadge(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number
) {
  ctx.save();
  if (logoImg && logoImg.naturalWidth > 0) {
    const scale = Math.min(
      boxW / logoImg.naturalWidth,
      boxH / logoImg.naturalHeight
    );
    const drawW = logoImg.naturalWidth * scale;
    const drawH = logoImg.naturalHeight * scale;
    const dx = x + (boxW - drawW) / 2;
    const dy = y + (boxH - drawH) / 2;
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    ctx.drawImage(logoImg, dx, dy, drawW, drawH);
  } else {
    drawRoundRect(ctx, x, y + boxH * 0.2, boxW, boxH * 0.6, boxH * 0.3);
    ctx.fillStyle = '#0A0A0B';
    ctx.fill();
    ctx.font = `900 ${Math.round(boxH * 0.28)}px ${FONT_STACK}`;
    ctx.fillStyle = '#FFD400';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHEELA FUSION', x + boxW / 2, y + boxH / 2);
  }
  ctx.restore();
}

function drawImageCoverZoom(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  position: ImageCropPosition,
  zoom: number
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
    if (position === 'top') sy = 0;
    else if (position === 'bottom') sy = natH - sh;
    else sy = (natH - sh) / 2;
  }

  // Apply subtle cinematic zoom around center
  const z = Math.max(1, zoom);
  const zw = sw / z;
  const zh = sh / z;
  const zx = sx + (sw - zw) / 2;
  const zy = sy + (sh - zh) / 2;

  ctx.drawImage(img, zx, zy, zw, zh, x, y, w, h);
}

function drawQrOrderFooter(
  ctx: CanvasRenderingContext2D,
  qrImg: HTMLImageElement | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  qrSize: number,
  ctaText: string,
  ctaBg: string,
  ctaTextColor: string
) {
  ctx.save();
  drawRoundRect(ctx, x, y, boxW, boxH, 22);
  ctx.fillStyle = '#121214';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.stroke();

  const qrX = x + 16;
  const qrY = y + (boxH - qrSize) / 2;
  drawRoundRect(ctx, qrX, qrY, qrSize, qrSize, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  if (qrImg && qrImg.naturalWidth > 0) {
    ctx.drawImage(qrImg, qrX + 5, qrY + 5, qrSize - 10, qrSize - 10);
  }

  // Right-side CTA pill inside footer (guaranteed zero overlap with text)
  const cleanCta = (ctaText || 'ORDER NOW').trim().toUpperCase().slice(0, 18);
  const ctaFontSize = Math.max(14, Math.round(boxH * 0.16));
  ctx.font = `900 ${ctaFontSize}px ${FONT_STACK}`;
  const ctaW = Math.min(boxW * 0.34, Math.max(130, ctx.measureText(cleanCta).width + 38));
  const ctaH = Math.min(54, Math.round(boxH * 0.46));
  const ctaX = x + boxW - ctaW - 18;
  const ctaY = y + (boxH - ctaH) / 2;

  drawRoundRect(ctx, ctaX, ctaY, ctaW, ctaH, ctaH / 2);
  ctx.fillStyle = ctaBg;
  ctx.fill();
  ctx.fillStyle = ctaTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanCta, ctaX + ctaW / 2, ctaY + ctaH / 2 + 1, ctaW - 18);

  // Middle WhatsApp & Website copy bounded cleanly between QR and CTA pill
  const tx = qrX + qrSize + 18;
  const maxMidW = Math.max(120, ctaX - tx - 14);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#FFD400';
  ctx.font = `800 ${Math.max(12, Math.round(boxH * 0.13))}px ${FONT_STACK}`;
  ctx.fillText('ORDER ON WHATSAPP', tx, y + boxH * 0.27, maxMidW);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.max(16, Math.round(boxH * 0.21))}px ${FONT_STACK}`;
  ctx.fillText(RESTAURANT_INFO.whatsappDisplay, tx, y + boxH * 0.54, maxMidW);

  ctx.fillStyle = 'rgba(255,255,255,0.74)';
  ctx.font = `600 ${Math.max(11, Math.round(boxH * 0.12))}px ${FONT_STACK}`;
  ctx.fillText('cheela-fusion.vercel.app · Faisalabad', tx, y + boxH * 0.79, maxMidW);

  ctx.restore();
}

/**
 * Renders a crisp, zero-overlap, art-directed CHEELA ad frame onto the given canvas.
 * Supports static high-res PNG (animProgress = 1) and animated kinetic video frames (0..1).
 */
export function renderAdCanvas(
  canvas: HTMLCanvasElement,
  params: AdRenderParams
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { w, h } = ASPECT_DIMS[params.aspect];
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const isWide = params.aspect === '16:9';
  const isTall = params.aspect === '9:16';
  const { theme, animProgress } = params;

  // Staged kinetic animation progress windows (all = 1 at static render)
  const headlineP = easeOutCubic(animProgress / 0.35);
  const photoP = easeOutCubic((animProgress - 0.12) / 0.42);
  const detailsP = easeOutCubic((animProgress - 0.35) / 0.35);
  const priceP = easeOutBack(Math.max(0, (animProgress - 0.48) / 0.32));
  const footerP = easeOutCubic((animProgress - 0.62) / 0.32);
  const zoomFactor = 1 + (1 - photoP) * 0.14 + Math.sin(animProgress * Math.PI) * 0.025;

  // 1. Background fill
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  // Organic asymmetric accent wave when theme defines one
  if (theme.waveBg) {
    ctx.save();
    ctx.fillStyle = theme.waveBg;
    ctx.beginPath();
    if (isWide) {
      ctx.moveTo(w * 0.57, 0);
      ctx.bezierCurveTo(w * 0.5, h * 0.35, w * 0.63, h * 0.68, w * 0.54, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, 0);
    } else {
      ctx.moveTo(w * 0.55, 0);
      ctx.bezierCurveTo(w * 0.68, h * 0.25, w * 0.42, h * 0.54, w * 0.66, h * 0.78);
      ctx.bezierCurveTo(w * 0.74, h * 0.88, w * 0.66, h * 0.95, w * 0.72, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Subtle halftone texture
  if (params.showHalftone) {
    ctx.save();
    ctx.fillStyle = theme.text;
    ctx.globalAlpha = 0.055;
    const step = isWide ? 36 : 42;
    for (let x = 22; x < w; x += step) {
      for (let y = 22; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Outer editorial frame
  const pad = isWide ? 28 : 40;
  drawRoundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 34);
  ctx.lineWidth = params.layoutStyle === 'editorial' ? 4 : 8;
  ctx.strokeStyle = theme.frameStroke;
  ctx.stroke();

  const priceFormatted = `Rs. ${Math.round(params.price).toLocaleString('en-PK')}`;

  if (isWide) {
    /* ==================== 16:9 WIDE SPLIT LAYOUT (1200×675) ==================== */
    const leftX = pad + 40;
    const leftMaxW = 540;

    // Top row: Logo + dynamic promo badge
    if (params.showLogo && params.logoPosition !== 'corner-br') {
      drawLogoBadge(ctx, params.logoImg, leftX, pad + 24, 178, 86);
    }

    if (params.badgeText.trim()) {
      const cleanBadge = params.badgeText.trim().toUpperCase().slice(0, 18);
      ctx.save();
      ctx.font = `900 18px ${FONT_STACK}`;
      const bw = Math.min(240, Math.max(130, ctx.measureText(cleanBadge).width + 38));
      const bh = 42;
      const bx = params.showLogo && params.logoPosition !== 'corner-br' ? leftX + 200 : leftX;
      const by = pad + 46;
      drawRoundRect(ctx, bx, by, bw, bh, 21);
      ctx.fillStyle = theme.accent;
      ctx.fill();
      ctx.fillStyle = theme.accentText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cleanBadge, bx + bw / 2, by + bh / 2 + 1, bw - 20);
      ctx.restore();
    }

    // Kinetic Headline (strictly bounded to leftMaxW, 2 lines max)
    ctx.save();
    ctx.globalAlpha = headlineP;
    ctx.translate(0, (1 - headlineP) * 28);
    ctx.fillStyle = theme.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const hl = fitTextLines(
      ctx,
      params.headline.toUpperCase(),
      leftMaxW,
      2,
      54,
      34,
      900
    );
    ctx.font = `900 ${hl.fontSize}px ${FONT_STACK}`;
    hl.lines.forEach((ln, i) => {
      ctx.fillText(ln, leftX, pad + 132 + i * (hl.fontSize * 1.06));
    });
    ctx.restore();

    // Product Name + Description (positioned dynamically below headline)
    const afterHlY = pad + 144 + hl.lines.length * (hl.fontSize * 1.06);
    ctx.save();
    ctx.globalAlpha = detailsP;
    ctx.translate(0, (1 - detailsP) * 18);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const nameFit = fitTextLines(ctx, params.productName, leftMaxW, 2, 32, 22, 800);
    ctx.fillStyle = theme.text;
    ctx.font = `800 ${nameFit.fontSize}px ${FONT_STACK}`;
    nameFit.lines.forEach((ln, i) => {
      ctx.fillText(ln, leftX, afterHlY + i * (nameFit.fontSize * 1.15));
    });

    const descY = afterHlY + nameFit.lines.length * (nameFit.fontSize * 1.15) + 10;
    const descFit = fitTextLines(
      ctx,
      params.subCaption,
      leftMaxW,
      2,
      20,
      15,
      500
    );
    ctx.fillStyle = theme.mutedText;
    ctx.font = `500 ${descFit.fontSize}px ${FONT_STACK}`;
    descFit.lines.forEach((ln, i) => {
      ctx.fillText(ln, leftX, descY + i * (descFit.fontSize * 1.32));
    });
    ctx.restore();

    // Right Product Photo Card (440×440)
    const imgSize = 440;
    const imgX = w - pad - imgSize - 38;
    const imgY = (h - imgSize) / 2;

    ctx.save();
    ctx.globalAlpha = photoP;
    if (params.glassOverlay) {
      drawRoundRect(ctx, imgX - 16, imgY - 16, imgSize + 32, imgSize + 32, 42);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.stroke();
    }
    drawRoundRect(ctx, imgX + 12, imgY + 14, imgSize, imgSize, 32);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fill();

    drawRoundRect(ctx, imgX, imgY, imgSize, imgSize, 32);
    ctx.fillStyle = params.imageSurface === 'light' ? '#F8F6F2' : '#12151B';
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (params.loadedImg) {
      drawImageCoverZoom(
        ctx,
        params.loadedImg,
        imgX,
        imgY,
        imgSize,
        imgSize,
        params.imagePosition,
        zoomFactor
      );
    }
    ctx.restore();
    drawRoundRect(ctx, imgX, imgY, imgSize, imgSize, 32);
    ctx.lineWidth = 5;
    ctx.strokeStyle = params.glassOverlay ? 'rgba(255,255,255,0.85)' : '#0A0A0B';
    ctx.stroke();
    ctx.restore();

    // Starburst Price Tag (scaled smoothly with priceP)
    if (params.showStarburst && priceP > 0.01) {
      const cx = imgX + 18;
      const cy = imgY + imgSize - 26;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(priceP, priceP);
      drawStarburst(ctx, 0, 0, 82, 66, 12, '#FFD400');
      ctx.rotate(-0.08);
      ctx.fillStyle = '#0A0A0B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 18px ${FONT_STACK}`;
      ctx.fillText('ONLY', 0, -20);
      ctx.font = `900 28px ${FONT_STACK}`;
      ctx.fillText(priceFormatted, 0, 12, 118);
      ctx.restore();
    }

    if (params.showSparkles) {
      drawSparkle(ctx, imgX + imgSize - 10, imgY + 12, 26, '#FFFFFF');
    }

    // Bottom Left QR + CTA Footer
    ctx.save();
    ctx.globalAlpha = footerP;
    ctx.translate(0, (1 - footerP) * 20);
    drawQrOrderFooter(
      ctx,
      params.qrImg,
      leftX,
      h - pad - 120,
      leftMaxW + 24,
      96,
      72,
      params.ctaText,
      theme.ctaBg,
      theme.ctaText
    );
    ctx.restore();
  } else {
    /* ==================== 1:1 SQUARE (1080×1080) & 9:16 VERTICAL (1080×1920) ==================== */
    const innerX = pad + 42;
    const innerW = w - (pad + 42) * 2;
    let cursorY = pad + (isTall ? 38 : 24);

    // 1. Top Header Bar: Logo + Promo Badge (clean row, zero overlap)
    const headerH = isTall ? 116 : 84;
    if (params.showLogo) {
      const lw = isTall ? 230 : 178;
      const lx =
        params.logoPosition === 'corner-tl'
          ? innerX
          : params.logoPosition === 'corner-br'
          ? innerX + innerW - lw
          : (w - lw) / 2;
      drawLogoBadge(ctx, params.logoImg, lx, cursorY, lw, headerH);
    }

    if (params.badgeText.trim()) {
      const cleanBadge = params.badgeText.trim().toUpperCase().slice(0, 18);
      ctx.save();
      ctx.font = `900 ${isTall ? 22 : 17}px ${FONT_STACK}`;
      const bw = Math.min(280, Math.max(138, ctx.measureText(cleanBadge).width + 44));
      const bh = isTall ? 48 : 38;
      const bx =
        params.logoPosition === 'corner-br'
          ? innerX
          : innerX + innerW - bw;
      const by = cursorY + (headerH - bh) / 2;
      drawRoundRect(ctx, bx, by, bw, bh, bh / 2);
      ctx.fillStyle = theme.accent;
      ctx.fill();
      ctx.fillStyle = theme.accentText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cleanBadge, bx + bw / 2, by + bh / 2 + 1, bw - 20);
      ctx.restore();
    }

    cursorY += headerH + (isTall ? 36 : 16);

    // 2. Oversized Kinetic Headline (dynamically sized & bounded to 2 lines)
    ctx.save();
    ctx.globalAlpha = headlineP;
    ctx.translate(0, (1 - headlineP) * 34);
    ctx.fillStyle = theme.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const hl = fitTextLines(
      ctx,
      params.headline.toUpperCase(),
      innerW,
      2,
      isTall ? 84 : 56,
      isTall ? 48 : 34,
      900
    );
    ctx.font = `900 ${hl.fontSize}px ${FONT_STACK}`;
    hl.lines.forEach((ln, i) => {
      ctx.fillText(ln, w / 2, cursorY + i * (hl.fontSize * 1.04));
    });
    ctx.restore();

    cursorY += hl.lines.length * (hl.fontSize * 1.04) + (isTall ? 44 : 22);

    // 3. Reserve bottom space for Details + QR/CTA Footer so Photo NEVER overlaps text
    const footerH = isTall ? 168 : 112;
    const footerY = h - pad - footerH - (isTall ? 26 : 18);
    const detailsBlockH = isTall ? 220 : 126;
    const maxPhotoH = Math.max(240, footerY - detailsBlockH - cursorY - (isTall ? 32 : 18));
    const cardW = isTall ? Math.min(innerW - 20, 740) : Math.min(innerW - 80, maxPhotoH * 1.18, 480);
    const cardH = Math.min(maxPhotoH, isTall ? 680 : 370);
    const cardX = (w - cardW) / 2;
    const cardY = cursorY;

    // Product Photo Card
    ctx.save();
    ctx.globalAlpha = photoP;
    if (params.glassOverlay) {
      drawRoundRect(ctx, cardX - 18, cardY - 18, cardW + 36, cardH + 36, 44);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();
    }

    drawRoundRect(ctx, cardX + 12, cardY + 14, cardW, cardH, 34);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fill();

    drawRoundRect(ctx, cardX, cardY, cardW, cardH, 34);
    ctx.fillStyle = params.imageSurface === 'light' ? '#F8F6F2' : '#12151B';
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (params.loadedImg) {
      drawImageCoverZoom(
        ctx,
        params.loadedImg,
        cardX,
        cardY,
        cardW,
        cardH,
        params.imagePosition,
        zoomFactor
      );
    }
    ctx.restore();

    drawRoundRect(ctx, cardX, cardY, cardW, cardH, 34);
    ctx.lineWidth = params.glassOverlay ? 4 : 6;
    ctx.strokeStyle = params.glassOverlay ? 'rgba(255,255,255,0.85)' : '#0A0A0B';
    ctx.stroke();
    ctx.restore();

    // Starburst Price Sticker (anchored cleanly to bottom-right of photo card)
    if (params.showStarburst && priceP > 0.01) {
      const outerR = isTall ? 104 : 78;
      const innerR = isTall ? 84 : 62;
      const sbx = cardX + cardW - (isTall ? 32 : 20);
      const sby = cardY + cardH - (isTall ? 36 : 24);
      ctx.save();
      ctx.translate(sbx, sby);
      ctx.scale(priceP, priceP);
      drawStarburst(ctx, 0, 0, outerR, innerR, 12, '#FFD400');
      ctx.rotate(0.08);
      ctx.fillStyle = '#0A0A0B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${isTall ? 22 : 16}px ${FONT_STACK}`;
      ctx.fillText('ONLY', 0, isTall ? -24 : -18);
      ctx.font = `900 ${isTall ? 34 : 26}px ${FONT_STACK}`;
      ctx.fillText(priceFormatted, 0, isTall ? 14 : 10, outerR * 1.45);
      ctx.restore();
    }

    if (params.showSparkles) {
      drawSparkle(ctx, cardX - 10, cardY + 26, isTall ? 34 : 24, '#FFFFFF');
      drawSparkle(ctx, cardX + cardW + 8, cardY + 34, isTall ? 28 : 20, theme.accent);
    }

    // 4. Product Name & Short Description (strictly centered inside details zone)
    const textStartY = cardY + cardH + (isTall ? 46 : 26);
    ctx.save();
    ctx.globalAlpha = detailsP;
    ctx.translate(0, (1 - detailsP) * 22);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const nameFit = fitTextLines(
      ctx,
      params.productName,
      innerW,
      1,
      isTall ? 52 : 36,
      isTall ? 30 : 22,
      900
    );
    ctx.fillStyle = theme.text;
    ctx.font = `900 ${nameFit.fontSize}px ${FONT_STACK}`;
    ctx.fillText(nameFit.lines[0] || params.productName, w / 2, textStartY);

    const subY = textStartY + nameFit.fontSize * 1.2 + (isTall ? 10 : 6);
    const subFit = fitTextLines(
      ctx,
      params.subCaption,
      innerW - 24,
      2,
      isTall ? 28 : 20,
      isTall ? 20 : 15,
      500
    );
    ctx.fillStyle = theme.mutedText;
    ctx.font = `500 ${subFit.fontSize}px ${FONT_STACK}`;
    subFit.lines.forEach((ln, i) => {
      ctx.fillText(ln, w / 2, subY + i * (subFit.fontSize * 1.32));
    });
    ctx.restore();

    // 5. Bottom Scannable WhatsApp QR + CTA Footer
    ctx.save();
    ctx.globalAlpha = footerP;
    ctx.translate(0, (1 - footerP) * 24);
    drawQrOrderFooter(
      ctx,
      params.qrImg,
      innerX,
      footerY,
      innerW,
      footerH,
      isTall ? 132 : 84,
      params.ctaText,
      theme.ctaBg,
      theme.ctaText
    );
    ctx.restore();
  }
}
