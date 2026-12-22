import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  Link2,
  Download,
  Copy,
  Printer,
  MessageCircle,
  Check,
  QrCode,
  Instagram,
  FileDown,
  Loader2,
} from 'lucide-react';
import { BRAND_LOGO_URL, CATEGORIES, RESTAURANT_INFO } from '../../data/menuData';
import { useStore, UnifiedStudioProduct } from '../../context/StoreContext';
import { downloadLiveMenuPdf } from '../../utils/menuPdfGenerator';

interface ShareableMenuTabProps {
  onShowToast: (msg: string) => void;
}

const SHARE_GROUPS = CATEGORIES.map((c) => ({ id: c.id, label: c.label }));

export const ShareableMenuTab: React.FC<ShareableMenuTabProps> = ({
  onShowToast,
}) => {
  const { unifiedProducts, state } = useStore();
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [selectedCats, setSelectedCats] = useState<string[]>(() =>
    CATEGORIES.map((c) => c.id)
  );
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [formatMode, setFormatMode] = useState<'whatsapp' | 'instagram'>('whatsapp');
  const [qrSvg, setQrSvg] = useState('');
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [printPreview, setPrintPreview] = useState(false);

  const toggleCat = (id: string) => {
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const visibleProducts = useMemo(() => {
    return unifiedProducts.filter((p) => {
      if (onlyAvailable && !p.available) return false;
      if (selectedCats.length > 0 && !selectedCats.includes(p.category)) {
        return false;
      }
      return true;
    });
  }, [unifiedProducts, selectedCats, onlyAvailable]);

  const groupedProducts = useMemo(() => {
    const map = new Map<string, { label: string; items: UnifiedStudioProduct[] }>();
    visibleProducts.forEach((p) => {
      const existing = map.get(p.category);
      if (existing) {
        existing.items.push(p);
      } else {
        map.set(p.category, { label: p.categoryLabel, items: [p] });
      }
    });
    return Array.from(map.values());
  }, [visibleProducts]);

  const shareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}/`
        : 'https://cheela-fusion.vercel.app/';
    const encodedCats = selectedCats.length > 0 ? selectedCats.join(',') : 'all';
    const flags = onlyAvailable ? '1' : '0';
    return `${base}#menu-share=${encodeURIComponent(encodedCats)}&instock=${flags}`;
  }, [selectedCats, onlyAvailable]);

  useEffect(() => {
    let active = true;
    QRCode.toString(shareUrl, {
      type: 'svg',
      margin: 1,
      width: 240,
      color: { dark: '#141414', light: '#FFFFFF' },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {});

    QRCode.toDataURL(shareUrl, {
      margin: 2,
      width: 640,
      color: { dark: '#141414', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrPngUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [shareUrl]);

  const broadcastText = useMemo(() => {
    if (formatMode === 'instagram') {
      const topLines = visibleProducts.slice(0, 6).map(
        (p) => `• ${p.name} — PKR ${p.price.toLocaleString('en-PK')}`
      );
      return [
        `CHEELA FUSION | ${RESTAURANT_INFO.tagline}`,
        `${RESTAURANT_INFO.locationTag}`,
        ...topLines,
        `WhatsApp Order: ${RESTAURANT_INFO.whatsappDisplay}`,
        `Live Menu (${RESTAURANT_INFO.instagram}):`,
        shareUrl,
      ].join('\n');
    }

    const lines: string[] = [
      `*CHEELA FUSION — LIVE MENU*`,
      `_${RESTAURANT_INFO.tagline} (${RESTAURANT_INFO.city})_`,
      '',
    ];
    groupedProducts.forEach((group) => {
      lines.push(`*${group.label.toUpperCase()}*`);
      group.items.forEach((item) => {
        const stock = item.available ? '' : ' (SOLD OUT)';
        const priceStr =
          item.variants.length > 1
            ? item.variants
                .map((v) => `${v.shortLabel || v.label}: *PKR ${v.price.toLocaleString('en-PK')}*`)
                .join(' | ')
            : `*PKR ${item.price.toLocaleString('en-PK')}*`;
        lines.push(`• ${item.name} — ${priceStr}${stock}`);
      });
      lines.push('');
    });
    lines.push(`Order on WhatsApp: ${RESTAURANT_INFO.whatsappDisplay}`);
    lines.push(`Live Menu: ${shareUrl}`);
    return lines.join('\n');
  }, [formatMode, visibleProducts, groupedProducts, shareUrl]);

  const copyToClipboard = async (text: string, type: 'link' | 'text') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    if (type === 'link') {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
      onShowToast('Shareable menu link copied!');
    } else {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1800);
      onShowToast('Menu copied to clipboard');
    }
  };

  const handleDownloadQr = () => {
    if (!qrPngUrl) return;
    const link = document.createElement('a');
    link.href = qrPngUrl;
    link.download = 'cheela-fusion-menu-qr.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('QR Code PNG downloaded!');
  };

  return (
    <div className="space-y-5">
      {/* Category Selection Controls */}
      <div className="glass-card-static rounded-2xl p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl leading-none text-[#111111]">
              Filter Shared Menu
            </h2>
            <p className="text-xs font-medium text-[#3a322d] mt-1">
              {visibleProducts.length} items included in link, QR &amp; printable poster
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-extrabold cursor-pointer select-none min-h-[40px] px-3 rounded-xl glass-pill text-[#111111]">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#00C48C]"
            />
            <span>In-Stock Only</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SHARE_GROUPS.map((g) => {
            const active = selectedCats.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleCat(g.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition-all min-h-[36px] ${
                  active
                    ? 'bg-[#FFD400] text-[#111111] border-[#111111] shadow-[0_4px_12px_rgba(255,212,0,0.28)]'
                    : 'bg-[#f4efe9] text-[#3a322d] border-[#e2d8cc] hover:bg-[#e8dfd3]'
                }`}
              >
                {g.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              setSelectedCats(
                selectedCats.length === SHARE_GROUPS.length
                  ? []
                  : SHARE_GROUPS.map((g) => g.id)
              )
            }
            className="px-3 py-1.5 rounded-full text-xs font-black border border-dashed border-white/35 text-[#3a322d] hover:text-[#111111] cursor-pointer min-h-[36px]"
          >
            {selectedCats.length === SHARE_GROUPS.length ? 'Clear' : 'Select All'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 print:hidden">
        {/* QR & Shareable Link Card */}
        <div className="xl:col-span-5 sketch-card-yellow rounded-[24px] p-5 flex flex-col items-center text-center gap-4">
          <div className="inline-flex items-center gap-1.5 bg-[#FFD400] text-[#111111] text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
            <QrCode className="w-3.5 h-3.5" />
            <span>Scannable Menu QR</span>
          </div>

          <div
            className="w-56 h-56 bg-white border border-[#111111] rounded-2xl p-3 shadow-2xl flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
            aria-label="Scannable QR code linking to the filtered live menu"
          />

          <div className="w-full glass-input rounded-xl px-3 py-2 text-left font-mono text-[11px] break-all">
            {shareUrl}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={() => copyToClipboard(shareUrl, 'link')}
              className="glass-pill min-h-[46px] px-4 rounded-xl text-[#111111] hover:bg-[#e8dfd3] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#15803d]" strokeWidth={3} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Copy Menu Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              className="btn-green min-h-[46px] px-4 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download QR</span>
            </button>
          </div>

          <button
            type="button"
            disabled={generatingPdf}
            onClick={async () => {
              if (generatingPdf) return;
              setGeneratingPdf(true);
              try {
                await downloadLiveMenuPdf(state.menuItems, state.deals);
                onShowToast('Live 9:16 Menu PDF downloaded with updated rates & photos!');
              } catch {
                onShowToast('Could not generate PDF. Please try again.');
              } finally {
                setGeneratingPdf(false);
              }
            }}
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#FFD400] hover:bg-[#f5c800] text-[#111111] text-xs font-black border-2 border-[#111111] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
          >
            {generatingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Live 9:16 PDF...</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" />
                <span>Download Live Menu PDF (9:16)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setPrintPreview((p) => !p)}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#3b82f6] text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{printPreview ? 'Hide Printable Menu Card' : 'Preview Printable Menu Card (A4)'}</span>
          </button>
        </div>

        {/* WhatsApp Broadcast & Instagram Bio Formatter */}
        <div className="xl:col-span-7 glass-card-static rounded-[24px] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-2xl leading-none text-[#111111]">
              Social &amp; WhatsApp Formatter
            </h3>
            <div className="inline-flex p-1 rounded-xl bg-[#f4efe9] border border-[#e2d8cc]">
              <button
                type="button"
                onClick={() => setFormatMode('whatsapp')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  formatMode === 'whatsapp'
                    ? 'bg-[#00C48C] text-[#111111]'
                    : 'text-[#3a322d]'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setFormatMode('instagram')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  formatMode === 'instagram'
                    ? 'bg-[#FFD400] text-[#111111]'
                    : 'text-[#3a322d]'
                }`}
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>IG Bio</span>
              </button>
            </div>
          </div>

          <textarea
            readOnly
            value={broadcastText}
            rows={13}
            className="w-full flex-1 rounded-2xl glass-input p-4 font-mono text-xs leading-relaxed resize-none"
          />

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => copyToClipboard(broadcastText, 'text')}
              className="btn-green flex-1 min-h-[48px] px-5 rounded-xl text-white text-sm font-extrabold border border-[#d5ccc2] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedText ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={3} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>
                    {formatMode === 'whatsapp'
                      ? 'Copy for WhatsApp'
                      : 'Copy IG Bio Text'}
                  </span>
                </>
              )}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(broadcastText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill min-h-[48px] px-5 rounded-xl text-[#111111] hover:bg-[#e8dfd3] text-sm font-extrabold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#15803d]" />
              <span>Share Now</span>
            </a>
          </div>
        </div>
      </div>

      {/* Printable A4 / Poster Menu Card View (intentionally crisp white/cream paper for printing!) */}
      {printPreview && (
        <div className="space-y-3">
          <div className="flex items-center justify-between print:hidden">
            <span className="text-xs font-black uppercase tracking-wider text-[#3a322d]">
              A4 Print Poster Preview (print-safe light paper)
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-red min-h-[44px] px-5 rounded-xl text-white text-xs font-extrabold border border-[#d5ccc2] inline-flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Menu Poster</span>
            </button>
          </div>

          <div
            id="printable-menu-poster"
            className="bg-[#FAF7F0] text-[#141414] border-[4px] border-[#141414] rounded-[28px] p-6 sm:p-10 shadow-2xl print:shadow-none print:rounded-none print:border-[3px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#141414] pb-5 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-28 sm:w-32 bg-[#0B0B0D] rounded-2xl p-2 border-2 border-[#141414] shrink-0">
                  <img
                    src={BRAND_LOGO_URL}
                    alt="Cheela Fusion"
                    className="w-full h-auto object-contain rounded-lg"
                  />
                </div>
                <div>
                  <span className="inline-block px-3 py-1 bg-[#FFD400] border-2 border-[#141414] rounded-full text-xs font-black uppercase tracking-wider mb-1.5">
                    {RESTAURANT_INFO.city} • Fresh Daily
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-5xl leading-none">
                    CHEELA FUSION
                  </h2>
                  <p className="text-sm font-bold text-[#141414]/75 mt-1">
                    {RESTAURANT_INFO.tagline}
                  </p>
                </div>
              </div>
              {qrSvg && (
                <div
                  className="w-24 h-24 bg-white border-2 border-[#141414] rounded-xl p-1.5 [&>svg]:w-full [&>svg]:h-full shrink-0"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {groupedProducts.map((group) => (
                <div
                  key={group.label}
                  className="bg-white border-2 border-[#141414] rounded-2xl p-4 break-inside-avoid"
                >
                  <h3 className="font-display font-bold text-2xl bg-[#FFD400] inline-block px-2.5 py-0.5 border-2 border-[#141414] rounded-lg mb-3">
                    {group.label}
                  </h3>
                  <ul className="divide-y divide-dashed divide-[#141414]/25 text-sm">
                    {group.items.map((item) => (
                      <li
                        key={item.uid}
                        className="py-2 flex items-baseline justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="font-extrabold">
                            {item.name}
                          </span>
                          {item.description && (
                            <p className="text-[11px] text-[#141414]/65 line-clamp-1">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <span className="font-mono font-black tabular-nums whitespace-nowrap text-xs">
                          {item.variants.length > 1
                            ? item.variants.map((v) => `${v.shortLabel || v.label} ${v.price}`).join(' / ')
                            : `PKR ${item.price}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t-[3px] border-[#141414] flex flex-wrap items-center justify-between gap-2 text-xs font-black">
              <span>WhatsApp Order: {RESTAURANT_INFO.whatsappDisplay}</span>
              <span>{RESTAURANT_INFO.hours}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
