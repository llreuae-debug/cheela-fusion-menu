import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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

const LEFT_CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'pasta', label: 'Pasta' },
  { id: 'favorite-flavors', label: 'Favorite Flavors' },
  { id: 'super-loaded-pizzas', label: 'Super Loaded Pizzas' },
  { id: 'loaded-feast', label: 'Loaded Feast' },
  { id: 'duo-deals', label: 'Duo Deals' },
  { id: 'epic-doubles', label: 'Epic Doubles' },
];

const RIGHT_CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'classic-flavors', label: 'Classic Flavors' },
  { id: 'premium-flavors', label: 'Premium Flavors' },
  { id: 'half-n-half', label: 'Half n Half' },
  { id: 'daily-deals', label: 'Daily Deals' },
  { id: 'epic-singles', label: 'Epic Singles' },
  { id: 'gathering-deals', label: 'Gathering Deals' },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectCategory,
}) => {
  const { state } = useStore();
  const prefersReduced = useReducedMotion();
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

  const handleCategoryClick = (catId: CategoryId) => {
    if (onSelectCategory) {
      onSelectCategory(catId);
    } else {
      onNavigate('menu');
    }
  };

  const colMotion = (idx: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: {
            duration: 0.5,
            delay: idx * 0.08,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <footer
      aria-label="Cheela Fusion Footer"
      className="cheela-footer-shell mt-20 px-4 sm:px-6 lg:px-8 pt-12 pb-28 sm:pb-14"
    >
      <div className="relative z-10 max-w-[1280px] mx-auto cheela-footer-glass overflow-hidden">
        {/* Main 4-Column Responsive Grid */}
        <div className="p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch text-left">
            {/* Column 1: Brand Glass Card */}
            <motion.div
              {...colMotion(0)}
              className="lg:col-span-4 cheela-footer-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex cursor-pointer rounded-2xl"
                  aria-label="Cheela – Fusion of Taste Home"
                >
                  <CheelaLogo onLight />
                </button>

                <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#E8733A] leading-snug">
                  CHEELA – FUSION OF TASTE · HANDCRAFTED PIZZAS, MELTZ &amp; LOADED SIDES
                </p>

                <p className="text-[15.5px] sm:text-[16px] text-[#B8B8B8] leading-[1.6]">
                  Faisalabad&apos;s pizza &amp; sides kitchen serving handcrafted
                  pizzas, crispy Meltz, loaded pizza rolls, chicken wings &amp;
                  kickers, warm lava cakes, dips, and chilled drinks.
                </p>

                <p className="text-[14px] font-bold text-[#FFFFFF]">
                  Dine In · Takeaway · Home Delivery
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href="https://www.instagram.com/CheelaFusion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Cheela Fusion on Instagram"
                  className="cheela-footer-social"
                >
                  <Instagram className="w-[18px] h-[18px]" />
                </a>
                <a
                  href="https://www.facebook.com/CheelaFusion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Cheela Fusion on Facebook"
                  className="cheela-footer-social"
                >
                  <Facebook className="w-[18px] h-[18px]" />
                </a>
                <a
                  href="https://www.tiktok.com/@CheelaFusion"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Cheela Fusion on TikTok"
                  className="cheela-footer-social"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-[18px] h-[18px] fill-current"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>
                <span className="text-sm font-semibold text-[#B8B8B8] ml-1">
                  {RESTAURANT_INFO.instagram}
                </span>
              </div>
            </motion.div>

            {/* Column 2: Navigation Glass Card */}
            <motion.nav
              {...colMotion(1)}
              aria-label="Footer navigation"
              className="lg:col-span-2 cheela-footer-card p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-[22px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
                Navigation
              </h2>
              <ul className="space-y-2.5">
                {QUICK_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className="cheela-footer-link cursor-pointer text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.nav>

            {/* Column 3: Popular Categories Glass Card */}
            <motion.nav
              {...colMotion(2)}
              aria-label="Popular menu categories"
              className="lg:col-span-3 cheela-footer-card p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-[22px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
                Popular Categories
              </h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <ul className="space-y-2.5">
                  {LEFT_CATEGORIES.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(cat.id)}
                        className="cheela-footer-link cursor-pointer text-left"
                      >
                        {cat.label}
                      </button>
                    </li>
                  ))}
                </ul>
                <ul className="space-y-2.5">
                  {RIGHT_CATEGORIES.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(cat.id)}
                        className="cheela-footer-link cursor-pointer text-left"
                      >
                        {cat.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.nav>

            {/* Column 4: Visit & Order Glass Card */}
            <motion.div
              {...colMotion(3)}
              className="lg:col-span-3 cheela-footer-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <h2 className="font-display text-[22px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
                  Visit &amp; Order
                </h2>

                <div className="space-y-3">
                  {RESTAURANT_INFO.branches.map((branch) => (
                    <div
                      key={branch.id}
                      className="rounded-[14px] bg-white/[0.06] border border-white/[0.12] p-3 flex items-start gap-2.5"
                    >
                      <MapPin
                        className="w-4 h-4 text-[#E8733A] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-bold text-[14.5px] text-[#FFFFFF] leading-snug">
                          {branch.name}
                        </p>
                        <p className="text-[13px] text-[#B8B8B8] mt-0.5 leading-snug">
                          {branch.address}
                        </p>
                      </div>
                    </div>
                  ))}

                  <p className="flex items-center gap-2.5 text-[14px] text-[#B8B8B8] pt-1">
                    <Clock
                      className="w-4 h-4 text-[#E8733A] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{RESTAURANT_INFO.hours}</span>
                  </p>

                  <a
                    href={`tel:+${RESTAURANT_INFO.whatsappNumber}`}
                    className="inline-flex items-center gap-2.5 text-[15px] font-bold text-[#FFFFFF] hover:text-[#F9D548] tabular-nums transition-colors"
                  >
                    <Phone
                      className="w-4 h-4 text-[#22c55e] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{RESTAURANT_INFO.whatsappDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={buildWhatsAppQuickUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cheela-footer-wa-btn w-full min-h-[46px] px-5 rounded-full inline-flex items-center justify-center gap-2 text-[12.5px] font-black uppercase tracking-[0.1em] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ORDER ON WHATSAPP</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={generatingPdf}
                  className="cheela-footer-pdf-btn w-full min-h-[46px] px-5 rounded-full inline-flex items-center justify-center gap-2 text-[12.5px] font-black uppercase tracking-[0.1em] whitespace-nowrap cursor-pointer disabled:opacity-70"
                >
                  {generatingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                      <span>BUILDING PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>DOWNLOAD MENU PDF</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Hairline Bar Inside Glass Panel */}
        <div className="border-t border-white/[0.15] px-6 sm:px-8 lg:px-10 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[13.5px] text-[#B8B8B8]">
            <p>
              © 2026{' '}
              <strong className="font-bold text-[#FFFFFF]">
                Cheela – Fusion of Taste
              </strong>{' '}
              (Cheela Fusion). All rights reserved.
            </p>
            <p>Faisalabad, Punjab, Pakistan · Prices in Rs.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
