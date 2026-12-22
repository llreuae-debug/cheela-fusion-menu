import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import {
  BRAND_LOGO_URL,
  CATEGORIES,
  CategoryId,
  DealItem,
  MenuItem,
  RESTAURANT_INFO,
} from '../data/menuData';

const PAGE_W = 1080;
const PAGE_H = 1920;
const FONT_STACK = '"Helvetica Neue", Helvetica, Arial, sans-serif';

function buildCategoryPages(
  items: MenuItem[]
): { id: CategoryId; label: string; items: MenuItem[] }[][] {
  const groups = CATEGORIES.map((c) => ({
    id: c.id,
    label: c.label,
    items: items.filter((i) => i.category === c.id),
  })).filter((g) => g.items.length > 0);

  const pages: { id: CategoryId; label: string; items: MenuItem[] }[][] = [];
  let current: { id: CategoryId; label: string; items: MenuItem[] }[] = [];
  let currentHeight = 0;

  groups.forEach((g) => {
    const isFirstPage = pages.length === 0;
    const maxUsableH = isFirstPage ? PAGE_H - 96 - 390 : PAGE_H - 96 - 175;
    const estCardH = 92 + g.items.length * 88 + 46;
    if (current.length > 0 && currentHeight + estCardH > maxUsableH) {
      pages.push(current);
      current = [g];
      currentHeight = estCardH;
    } else {
      current.push(g);
      currentHeight += estCardH;
    }
  });

  if (current.length > 0) pages.push(current);
  return pages;
}

function formatNum(n: number): string {
  return Math.round(n).toLocaleString('en-PK');
}

function formatPriceBadge(item: MenuItem): string {
  if (item.variants && item.variants.length > 1) {
    return item.variants
      .map((v) => `${v.shortLabel || v.label} ${formatNum(v.price)}`)
      .join(' / ');
  }
  const singlePrice = item.variants?.[0]?.price ?? 0;
  return `Rs. ${formatNum(singlePrice)}`;
}

function loadImage(src: string | undefined): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.clip();
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  let dx = x;
  let dy = y;
  if (imgRatio > boxRatio) {
    dw = h * imgRatio;
    dx = x - (dw - w) / 2;
  } else {
    dh = w / imgRatio;
    dy = y - (dh - h) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawTruncatedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
) {
  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, x, y);
    return;
  }
  let clipped = text;
  while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  ctx.fillText(`${clipped}…`, x, y);
}

function drawPageBackdrop(
  ctx: CanvasRenderingContext2D,
  pageNum: number,
  totalPages: number
) {
  // Warm cream base
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Subtle top yellow-blue wave accent
  ctx.save();
  ctx.fillStyle = pageNum % 2 === 1 ? '#FFD400' : '#5AA9E6';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(PAGE_W, 0);
  ctx.lineTo(PAGE_W, pageNum === 1 ? 390 : 180);
  ctx.quadraticCurveTo(PAGE_W * 0.55, pageNum === 1 ? 450 : 220, 0, pageNum === 1 ? 355 : 155);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pageNum % 2 === 1 ? '#5AA9E6' : '#FFD400';
  ctx.beginPath();
  ctx.moveTo(PAGE_W * 0.42, 0);
  ctx.lineTo(PAGE_W, 0);
  ctx.lineTo(PAGE_W, pageNum === 1 ? 360 : 165);
  ctx.quadraticCurveTo(PAGE_W * 0.68, pageNum === 1 ? 320 : 135, PAGE_W * 0.42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Footer strip
  const footY = PAGE_H - 72;
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, footY, PAGE_W, 72);
  ctx.fillStyle = '#FFD400';
  ctx.font = `800 22px ${FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('CHEELA — FUSION OF TASTE  ·  FAISALABAD', 44, footY + 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'right';
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText(
    `WhatsApp: ${RESTAURANT_INFO.whatsappDisplay}   ·   Page ${pageNum} / ${totalPages}`,
    PAGE_W - 44,
    footY + 36
  );
  ctx.textAlign = 'left';
}

function drawHeroHeader(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null
) {
  if (logoImg) {
    const ratio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
    const lh = 132;
    const lw = lh * ratio;
    ctx.drawImage(logoImg, 48, 40, lw, lh);
  }

  // Headline
  ctx.fillStyle = '#111111';
  ctx.font = `900 74px ${FONT_STACK}`;
  ctx.textBaseline = 'top';
  ctx.fillText('CHEELA FULL MENU', 48, 186);

  // Tagline pill
  roundRectPath(ctx, 48, 278, 640, 48, 24);
  ctx.fillStyle = '#111111';
  ctx.fill();
  ctx.fillStyle = '#FFD400';
  ctx.font = `800 20px ${FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('HANDCRAFTED PIZZAS • MELTZ • LOADED SIDES • FAISALABAD', 70, 302);

  // WhatsApp badge top-right
  roundRectPath(ctx, PAGE_W - 390, 56, 342, 76, 20);
  ctx.fillStyle = '#111111';
  ctx.fill();
  ctx.strokeStyle = '#FFD400';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFD400';
  ctx.font = `800 18px ${FONT_STACK}`;
  ctx.textBaseline = 'top';
  ctx.fillText('WHATSAPP ORDERING', PAGE_W - 364, 68);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 28px ${FONT_STACK}`;
  ctx.fillText(RESTAURANT_INFO.whatsappDisplay, PAGE_W - 364, 94);
}

function drawCompactPageHeader(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  subtitle: string
) {
  if (logoImg) {
    const ratio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
    const lh = 86;
    const lw = lh * ratio;
    ctx.drawImage(logoImg, 48, 30, lw, lh);
  }
  ctx.fillStyle = '#111111';
  ctx.font = `900 42px ${FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.fillText(subtitle, PAGE_W - 48, 72);
  ctx.textAlign = 'left';
}

function drawCategoryCard(
  ctx: CanvasRenderingContext2D,
  catLabel: string,
  items: MenuItem[],
  imagesMap: Map<string, HTMLImageElement | null>,
  x: number,
  y: number,
  w: number,
  bannerH: number,
  rowH: number
): number {
  const totalH = bannerH + items.length * rowH + 22;

  // Card shadow
  ctx.save();
  roundRectPath(ctx, x + 5, y + 6, w, totalH, 28);
  ctx.fillStyle = 'rgba(17,17,17,0.12)';
  ctx.fill();
  ctx.restore();

  // Card white background + dark border
  roundRectPath(ctx, x, y, w, totalH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  // Banner image (first available item photo)
  const coverItem = items.find((i) => imagesMap.get(i.id));
  const coverImg = coverItem ? imagesMap.get(coverItem.id) : null;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 28, y);
  ctx.arcTo(x + w, y, x + w, y + bannerH, 28);
  ctx.lineTo(x + w, y + bannerH);
  ctx.lineTo(x, y + bannerH);
  ctx.lineTo(x, y + 28);
  ctx.arcTo(x, y, x + 28, y, 28);
  ctx.closePath();
  ctx.clip();

  if (coverImg) {
    drawCoverImage(ctx, coverImg, x, y, w, bannerH, 0);
  } else {
    ctx.fillStyle = '#1E1B18';
    ctx.fillRect(x, y, w, bannerH);
  }

  // Dark gradient over banner for crisp title legibility
  const grad = ctx.createLinearGradient(x, y, x, y + bannerH);
  grad.addColorStop(0, 'rgba(17,17,17,0.18)');
  grad.addColorStop(1, 'rgba(17,17,17,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, bannerH);
  ctx.restore();

  // Banner separator line
  ctx.beginPath();
  ctx.moveTo(x, y + bannerH);
  ctx.lineTo(x + w, y + bannerH);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  // Category Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 36px ${FONT_STACK}`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(catLabel.toUpperCase(), x + 28, y + bannerH - 16);

  // Item count pill
  const countText = `${items.length} ${items.length === 1 ? 'ITEM' : 'ITEMS'}`;
  ctx.font = `800 18px ${FONT_STACK}`;
  const pillW = ctx.measureText(countText).width + 32;
  roundRectPath(ctx, x + w - pillW - 24, y + bannerH - 52, pillW, 34, 17);
  ctx.fillStyle = '#FFD400';
  ctx.fill();
  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(countText, x + w - pillW / 2 - 24, y + bannerH - 35);
  ctx.textAlign = 'left';

  // Items rows — WITH INDIVIDUAL REAL DISH PHOTO THUMBNAIL FOR EVERY ITEM
  const thumbSize = Math.min(72, rowH - 18);

  items.forEach((item, idx) => {
    const ry = y + bannerH + 10 + idx * rowH;

    if (idx > 0) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(x + 24, ry);
      ctx.lineTo(x + w - 24, ry);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#E5DFD6';
      ctx.stroke();
      ctx.restore();
    }

    const thumbX = x + 24;
    const thumbY = ry + (rowH - thumbSize) / 2;
    const itemImg = imagesMap.get(item.id);

    // Individual dish thumbnail
    if (itemImg) {
      drawCoverImage(ctx, itemImg, thumbX, thumbY, thumbSize, thumbSize, 14);
      roundRectPath(ctx, thumbX, thumbY, thumbSize, thumbSize, 14);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E5DFD6';
      ctx.stroke();
    } else {
      roundRectPath(ctx, thumbX, thumbY, thumbSize, thumbSize, 14);
      ctx.fillStyle = '#F5EFE6';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E5DFD6';
      ctx.stroke();
    }

    // Price badge on right
    const priceLabel = formatPriceBadge(item);
    const isMulti = item.variants && item.variants.length > 1;
    ctx.font = `900 ${isMulti ? 20 : 24}px ${FONT_STACK}`;
    const priceTextW = ctx.measureText(priceLabel).width;
    const badgeW = Math.min(410, priceTextW + 34);
    const badgeH = 44;
    const badgeX = x + w - badgeW - 24;
    const badgeY = ry + (rowH - badgeH) / 2;

    // Hard offset shadow for badge
    roundRectPath(ctx, badgeX + 3, badgeY + 3, badgeW, badgeH, 16);
    ctx.fillStyle = '#111111';
    ctx.fill();

    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 16);
    ctx.fillStyle = '#FFD400';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(priceLabel, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
    ctx.textAlign = 'left';

    // Dish Name + Description
    const textX = thumbX + thumbSize + 18;
    const maxTextW = Math.max(160, badgeX - textX - 18);

    ctx.fillStyle = '#111111';
    ctx.font = `800 25px ${FONT_STACK}`;
    ctx.textBaseline = 'top';
    drawTruncatedText(ctx, item.name, textX, ry + 14, maxTextW);

    if (item.description) {
      ctx.fillStyle = '#4B443E';
      ctx.font = `500 17px ${FONT_STACK}`;
      drawTruncatedText(ctx, item.description, textX, ry + 48, maxTextW);
    }
  });

  return y + totalH;
}

export async function downloadLiveMenuPdf(
  menuItems: MenuItem[],
  deals: DealItem[]
): Promise<void> {
  const activeItems = menuItems.filter((item) => item.available !== false);

  // Preload logo, all item photos, deal photos, and QR code in parallel
  const [logoImg, qrDataUrl] = await Promise.all([
    loadImage(BRAND_LOGO_URL),
    QRCode.toDataURL('https://cheela-fusion.vercel.app/', {
      margin: 1,
      width: 300,
      color: { dark: '#111111', light: '#FFFFFF' },
    }),
  ]);
  const qrImg = await loadImage(qrDataUrl);

  const imagesMap = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    activeItems.map(async (item) => {
      const img = await loadImage(item.image);
      imagesMap.set(item.id, img);
    })
  );

  const dealImagesMap = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    deals.map(async (deal) => {
      const img = await loadImage(deal.image);
      dealImagesMap.set(deal.id, img);
    })
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [PAGE_W, PAGE_H],
    hotfixes: ['px_scaling'],
    compress: true,
  });

  const categoryPages = buildCategoryPages(activeItems);
  const totalPages = categoryPages.length + 1;

  // Render Menu Category Pages dynamically across all 27 categories
  for (let pIdx = 0; pIdx < categoryPages.length; pIdx++) {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    drawPageBackdrop(ctx, pIdx + 1, totalPages);

    const catsWithItems = categoryPages[pIdx];
    let cursorY = 0;
    if (pIdx === 0) {
      drawHeroHeader(ctx, logoImg);
      cursorY = 390;
    } else {
      const headerLabel = catsWithItems
        .slice(0, 3)
        .map((c) => c.label.toUpperCase())
        .join(' • ');
      drawCompactPageHeader(ctx, logoImg, headerLabel.slice(0, 36));
      cursorY = 175;
    }

    const totalItemCount = catsWithItems.reduce((s, g) => s + g.items.length, 0);
    const availableH = PAGE_H - 96 - cursorY;
    const cardGap = 20;
    const bannerH = pIdx === 0 ? 115 : catsWithItems.length >= 4 ? 72 : 90;
    const overhead = catsWithItems.length * (bannerH + 22) + (catsWithItems.length - 1) * cardGap;
    const computedRowH = Math.floor((availableH - overhead) / Math.max(1, totalItemCount));
    const rowH = Math.max(68, Math.min(104, computedRowH));

    for (const group of catsWithItems) {
      cursorY =
        drawCategoryCard(
          ctx,
          group.label,
          group.items,
          imagesMap,
          44,
          cursorY,
          PAGE_W - 88,
          bannerH,
          rowH
        ) + cardGap;
    }

    if (pIdx > 0) {
      pdf.addPage([PAGE_W, PAGE_H], 'portrait');
    }
    const imgData = canvas.toDataURL('image/jpeg', 0.88);
    pdf.addImage(imgData, 'JPEG', 0, 0, PAGE_W, PAGE_H, undefined, 'FAST');
  }

  // Render Page 4 (Special Deals + QR Order CTA + Official Socials)
  {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawPageBackdrop(ctx, totalPages, totalPages);
      drawCompactPageHeader(ctx, logoImg, 'SPECIAL VALUE DEALS');

      let y = 185;
      const cardX = 44;
      const cardW = PAGE_W - 88;
      const dealH = 265;

      deals.forEach((deal, idx) => {
        // Shadow
        roundRectPath(ctx, cardX + 5, y + 6, cardW, dealH, 28);
        ctx.fillStyle = 'rgba(17,17,17,0.14)';
        ctx.fill();

        // Card base
        roundRectPath(ctx, cardX, y, cardW, dealH, 28);
        ctx.fillStyle = idx === 2 ? '#111111' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#111111';
        ctx.stroke();

        // Deal image on left
        const imgW = 240;
        const dealImg = dealImagesMap.get(deal.id);
        if (dealImg) {
          drawCoverImage(ctx, dealImg, cardX + 18, y + 18, imgW, dealH - 36, 20);
        } else {
          roundRectPath(ctx, cardX + 18, y + 18, imgW, dealH - 36, 20);
          ctx.fillStyle = '#2B2724';
          ctx.fill();
        }

        const tx = cardX + imgW + 42;
        const maxTw = cardW - imgW - 66;
        const isDark = idx === 2;

        // Deal badge
        roundRectPath(ctx, tx, y + 24, 155, 34, 17);
        ctx.fillStyle = '#E0521F';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 17px ${FONT_STACK}`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(`DEAL ${idx + 1}`, tx + 77.5, y + 41);
        ctx.textAlign = 'left';

        // Deal title
        ctx.fillStyle = isDark ? '#FFD400' : '#111111';
        ctx.font = `900 34px ${FONT_STACK}`;
        ctx.textBaseline = 'top';
        const fullTitle = deal.subtitle ? `${deal.title} (${deal.subtitle})` : deal.title;
        drawTruncatedText(ctx, fullTitle, tx, y + 70, maxTw);

        // Deal items description (wrapped up to 2 lines)
        ctx.fillStyle = isDark ? '#F5EFE6' : '#3A322D';
        ctx.font = `600 21px ${FONT_STACK}`;
        const words = deal.description.split(' ');
        let line1 = '';
        let line2 = '';
        for (const w of words) {
          const test = line1 ? `${line1} ${w}` : w;
          if (ctx.measureText(test).width <= maxTw) {
            line1 = test;
          } else {
            line2 = line2 ? `${line2} ${w}` : w;
          }
        }
        ctx.fillText(line1, tx, y + 116);
        if (line2) drawTruncatedText(ctx, line2, tx, y + 144, maxTw);

        // Price pill
        const priceStr = `Rs. ${formatNum(deal.price)}`;
        ctx.font = `900 32px ${FONT_STACK}`;
        const pw = ctx.measureText(priceStr).width + 44;
        roundRectPath(ctx, tx, y + 186, pw, 56, 18);
        ctx.fillStyle = '#FFD400';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = isDark ? '#FFFFFF' : '#111111';
        ctx.stroke();

        ctx.fillStyle = '#111111';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(priceStr, tx + pw / 2, y + 214);
        ctx.textAlign = 'left';

        // Savings note if originalWorth > price
        if (deal.originalWorth && deal.originalWorth > deal.price) {
          const saveAmt = deal.originalWorth - deal.price;
          ctx.fillStyle = isDark ? '#4ADE80' : '#15803D';
          ctx.font = `800 21px ${FONT_STACK}`;
          ctx.fillText(
            `Worth PKR ${formatNum(deal.originalWorth)} · Save PKR ${formatNum(saveAmt)}`,
            tx + pw + 20,
            y + 214
          );
        }

        y += dealH + 26;
      });

      // ORDER NOW CTA + QR BOX
      const ctaY = y + 16;
      const ctaH = 380;
      roundRectPath(ctx, cardX, ctaY, cardW, ctaH, 32);
      ctx.fillStyle = '#111111';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFD400';
      ctx.stroke();

      ctx.fillStyle = '#FFD400';
      ctx.font = `900 24px ${FONT_STACK}`;
      ctx.textBaseline = 'top';
      ctx.fillText('CRAVING SOMETHING DELICIOUS?', cardX + 40, ctaY + 38);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 62px ${FONT_STACK}`;
      ctx.fillText('ORDER NOW!', cardX + 40, ctaY + 74);

      ctx.fillStyle = '#4ADE80';
      ctx.font = `800 32px ${FONT_STACK}`;
      ctx.fillText(`WhatsApp: ${RESTAURANT_INFO.whatsappDisplay}`, cardX + 40, ctaY + 162);

      ctx.fillStyle = '#5AA9E6';
      ctx.font = `700 24px ${FONT_STACK}`;
      ctx.fillText('https://cheela-fusion.vercel.app/', cardX + 40, ctaY + 214);

      ctx.fillStyle = '#E5DFD6';
      ctx.font = `600 20px ${FONT_STACK}`;
      ctx.fillText('Faisalabad — Gatwala Commercial Hub | Civil Lines', cardX + 40, ctaY + 264);
      ctx.fillText(`Open Daily: ${RESTAURANT_INFO.hours}`, cardX + 40, ctaY + 296);

      ctx.fillStyle = '#FFD400';
      ctx.font = `800 20px ${FONT_STACK}`;
      ctx.fillText('Instagram · Facebook · TikTok: @CheelaFusion', cardX + 40, ctaY + 334);

      // QR Code on right
      const qrBoxSize = 264;
      const qrX = cardX + cardW - qrBoxSize - 38;
      const qrY = ctaY + 40;
      roundRectPath(ctx, qrX, qrY, qrBoxSize, qrBoxSize + 44, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      if (qrImg) {
        ctx.drawImage(qrImg, qrX + 16, qrY + 16, qrBoxSize - 32, qrBoxSize - 32);
      }
      ctx.fillStyle = '#111111';
      ctx.font = `900 20px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SCAN TO ORDER', qrX + qrBoxSize / 2, qrY + qrBoxSize + 20);
      ctx.textAlign = 'left';

      pdf.addPage([PAGE_W, PAGE_H], 'portrait');
      const imgData = canvas.toDataURL('image/jpeg', 0.9);
      pdf.addImage(imgData, 'JPEG', 0, 0, PAGE_W, PAGE_H, undefined, 'FAST');

      // Clickable links on Page 4
      pdf.link(cardX + 40, ctaY + 155, 500, 44, {
        url: `https://wa.me/${RESTAURANT_INFO.whatsappNumber}`,
      });
      pdf.link(cardX + 40, ctaY + 208, 480, 38, {
        url: 'https://cheela-fusion.vercel.app/',
      });
      pdf.link(qrX, qrY, qrBoxSize, qrBoxSize + 44, {
        url: 'https://cheela-fusion.vercel.app/',
      });
    }
  }

  pdf.save('Cheela-Fusion-Full-Menu.pdf');
}
