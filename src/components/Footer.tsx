import React, { useState } from 'react';
import {
  MapPin,
  MessageCircle,
  Instagram,
  Facebook,
  Clock,
  Phone,
  FileDown,
  Loader2,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  PageView,
  RESTAURANT_INFO,
} from '../data/menuData';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppQuickUrl } from '../utils/whatsapp';
import { downloadLiveMenuPdf } from '../utils/menuPdfGenerator';
import { CheelaLogo } from './Doodles';

interface FooterProps {
  onNavigate: (page: PageView) => void;
  onSelectCategory?: (cat: CategoryId) => void;
}

const QUICK_LINKS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'deals', label: 'Special Deals' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'admin', label: 'Admin Studio' },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectCategory,
}) => {
  const { state } = useStore();
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    if (generatingPdf) return;
    setGeneratingPdf(true);
    try {
      await downloadLiveMenuPdf(state.menuItems, state.deals);
    } catch {
      window.open('/cheela-fusion-menu.pdf', '_blank', 'noopener,noreferrer');
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <footer className="mt-20 px-3 sm:px-4 md:px-6 pb-24">
      <div className="max-w-[1280px] mx-auto glass-dark rounded-[28px] text-[#f8f1e7] overflow-hidden">
        <div className="px-6 sm:px-8 lg:px-10 pt-12 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-left">
            {/* Column 1: Brand & Social */}
            <div className="lg:col-span-4 space-y-4">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0521f] rounded-[16px]"
                aria-label="Cheela – Fusion of Taste Home"
              >
                <CheelaLogo onLight />
              </button>
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#ff8a4c]">
                  Cheela – Fusion of Taste · {RESTAURANT_INFO.tagline}
                </p>
                <p className="text-[13.5px] text-[#f8f1e7]/75 leading-relaxed max-w-sm">
                  Faisalabad&apos;s pizza &amp; sides kitchen serving handcrafted
                  pizzas, crispy Meltz, loaded pizza rolls, chicken wings &amp;
                  kickers, warm lava cakes, dips, and chilled drinks.
                </p>
              </div>
              <p className="text-xs font-semibold text-[#ffffff]">
                Dine In · Takeaway · Home Delivery
              </p>
              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href="https://www.instagram.com/CheelaFusion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cheela Fusion on Instagram"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#e0521f] text-[#f8f1e7] hover:text-[#ffffff] border border-white/15 flex items-center justify-center transition-colors duration-200"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.facebook.com/CheelaFusion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cheela Fusion on Facebook"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#e0521f] text-[#f8f1e7] hover:text-[#ffffff] border border-white/15 flex items-center justify-center transition-colors duration-200"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="https://www.tiktok.com/@CheelaFusion"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cheela Fusion on TikTok"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#e0521f] text-[#f8f1e7] hover:text-[#ffffff] border border-white/15 flex items-center justify-center transition-colors duration-200"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>
                <span className="text-xs font-medium text-[#f8f1e7]/70 ml-1">
                  {RESTAURANT_INFO.instagram}
                </span>
              </div>
            </div>

            {/* Column 2: Quick Navigation */}
            <div className="lg:col-span-2 space-y-3.5">
              <h3 className="font-display text-xl font-bold text-[#ffffff]">
                Navigation
              </h3>
              <ul className="space-y-2 text-[13.5px]">
                {QUICK_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className="text-[#f8f1e7]/75 hover:text-[#ffffff] transition-colors cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Menu Categories */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="font-display text-xl font-bold text-[#ffffff]">
                Popular Categories
              </h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13.5px]">
                {CATEGORIES.slice(0, 12).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectCategory) {
                          onSelectCategory(cat.id);
                        } else {
                          onNavigate('menu');
                        }
                      }}
                      className="text-[#f8f1e7]/75 hover:text-[#ffffff] transition-colors cursor-pointer text-left"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Faisalabad Locations & WhatsApp Ordering */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#ffffff]">
                Visit &amp; Order
              </h3>
              <div className="space-y-3 text-[13.5px] text-[#f8f1e7]/75">
                {RESTAURANT_INFO.branches.map((branch) => (
                  <div key={branch.id} className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#ff8a4c] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#ffffff] leading-snug">
                        {branch.name}
                      </p>
                      <p className="text-xs text-[#f8f1e7]/70 mt-0.5 leading-snug">
                        {branch.address}
                      </p>
                    </div>
                  </div>
                ))}
                <p className="flex items-center gap-2 text-xs text-[#f8f1e7]/75">
                  <Clock className="w-4 h-4 text-[#ff8a4c] shrink-0" />
                  <span>{RESTAURANT_INFO.hours}</span>
                </p>
                <p className="flex items-center gap-2 text-xs text-[#ffffff] font-semibold tabular-nums">
                  <Phone className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span>{RESTAURANT_INFO.whatsappDisplay}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={buildWhatsAppQuickUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-green inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 h-11 rounded-full text-[13px] font-black uppercase tracking-wide whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Order on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={generatingPdf}
                  className="btn-yellow-pop inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 h-11 rounded-full text-[13px] font-black uppercase tracking-wide whitespace-nowrap cursor-pointer disabled:opacity-70"
                >
                  {generatingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                      <span>Building PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4 shrink-0" />
                      <span>Download Menu PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="border-t border-white/12 bg-black/20">
          <div className="px-6 sm:px-8 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#f8f1e7]/70">
            <p>
              © {new Date().getFullYear()}{' '}
              <strong className="text-[#ffffff]">Cheela – Fusion of Taste</strong>{' '}
              (Cheela Fusion). All rights reserved.
            </p>
            <p>Faisalabad, Punjab, Pakistan · Prices in Rs.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
