import QRCode from 'qrcode';
import { BRAND_LOGO_URL, RESTAURANT_INFO } from '../data/menuData';

export const PRODUCTION_BASE_URL = 'https://cheela-fusion.vercel.app';

export function buildTableDeepLink(tableId: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : PRODUCTION_BASE_URL;
  return `${origin}/?mode=dinein&table=${encodeURIComponent(tableId)}`;
}

export function formatTableIdSlug(label: string): string {
  const clean = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || `table-${Date.now()}`;
}

export function prettifyTableParam(param: string): string {
  return param
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function drawRoundedRect(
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

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export interface TableTentCardOptions {
  tableId: string;
  label: string;
  zone?: string;
  capacity?: number;
}

/**
 * Generates a high-resolution (900×1260px) printable table tent card PNG data URL
 * featuring the Cheela Fusion logo, "Scan to Order • Dine In", Table Number,
 * and a crisp solid-white quiet-zone QR code optimized for dim restaurant lighting.
 */
export async function generateTableTentPng(
  options: TableTentCardOptions
): Promise<string> {
  const { tableId, label, zone, capacity } = options;
  const W = 900;
  const H = 1260;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering unavailable.');

  const deepLink = buildTableDeepLink(tableId);
  const [qrDataUrl, logoImg] = await Promise.all([
    QRCode.toDataURL(deepLink, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#141414', light: '#FFFFFF' },
    }),
    loadImageSafe(BRAND_LOGO_URL),
  ]);
  const qrImg = await loadImageSafe(qrDataUrl);

  // Outer crisp white printable card
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle outer frame border
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#141414';
  ctx.stroke();

  // Top dark obsidian header band
  ctx.save();
  drawRoundedRect(ctx, 28, 28, W - 56, 280, 36);
  ctx.clip();
  const headerGrad = ctx.createLinearGradient(0, 28, W, 308);
  headerGrad.addColorStop(0, '#0F1115');
  headerGrad.addColorStop(1, '#1E232E');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(28, 28, W - 56, 280);
  // Subtle warm accent glow
  const glow = ctx.createRadialGradient(W / 2, 160, 40, W / 2, 160, 360);
  glow.addColorStop(0, 'rgba(255, 212, 0, 0.16)');
  glow.addColorStop(1, 'rgba(255, 212, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(28, 28, W - 56, 280);
  ctx.restore();

  // Square bottom edge on header band with crisp turmeric divider
  ctx.fillStyle = '#FFD400';
  ctx.fillRect(31, 294, W - 62, 12);

  // Official Logo or Fallback Wordmark
  if (logoImg && logoImg.naturalWidth > 0) {
    const maxW = 410;
    const maxH = 195;
    const scale = Math.min(maxW / logoImg.naturalWidth, maxH / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * scale;
    const dh = logoImg.naturalHeight * scale;
    ctx.drawImage(logoImg, (W - dw) / 2, 58 + (maxH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#FFD400';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 58px sans-serif';
    ctx.fillText('CHEELA FUSION', W / 2, 148);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px sans-serif';
    ctx.fillText(RESTAURANT_INFO.tagline.toUpperCase(), W / 2, 210);
  }

  // "Scan to Order • Dine In" Pill Badge
  drawRoundedRect(ctx, W / 2 - 235, 344, 470, 58, 29);
  ctx.fillStyle = '#FFD400';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#141414';
  ctx.stroke();

  ctx.fillStyle = '#141414';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 24px sans-serif';
  ctx.fillText('SCAN TO ORDER  •  DINE IN', W / 2, 374);

  // Huge Table Label
  ctx.fillStyle = '#141414';
  ctx.font = label.length > 14 ? '900 58px sans-serif' : '900 76px sans-serif';
  ctx.fillText(label.toUpperCase(), W / 2, 466);

  // Meta Line: Zone & Capacity
  const metaParts: string[] = [];
  if (zone) metaParts.push(zone);
  if (capacity && capacity > 0) metaParts.push(`Seats ${capacity}`);
  if (metaParts.length > 0) {
    ctx.fillStyle = '#475569';
    ctx.font = '700 24px sans-serif';
    ctx.fillText(metaParts.join('  •  '), W / 2, 520);
  }

  // Crisp White Quiet-Zone QR Box
  const qrBoxSize = 516;
  const qrBoxX = (W - qrBoxSize) / 2;
  const qrBoxY = 564;

  // Offset print accent shadow
  drawRoundedRect(ctx, qrBoxX + 10, qrBoxY + 10, qrBoxSize, qrBoxSize, 32);
  ctx.fillStyle = '#FFD400';
  ctx.fill();

  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#141414';
  ctx.stroke();

  if (qrImg) {
    const pad = 28;
    ctx.drawImage(qrImg, qrBoxX + pad, qrBoxY + pad, qrBoxSize - pad * 2, qrBoxSize - pad * 2);
  }

  // Instruction footer
  ctx.fillStyle = '#141414';
  ctx.font = '800 26px sans-serif';
  ctx.fillText('Point your phone camera to view live menu', W / 2, 1126);

  ctx.fillStyle = '#64748B';
  ctx.font = '600 21px monospace';
  ctx.fillText(
    `${RESTAURANT_INFO.instagram}  •  WA: ${RESTAURANT_INFO.whatsappDisplay}`,
    W / 2,
    1174
  );

  return canvas.toDataURL('image/png');
}
