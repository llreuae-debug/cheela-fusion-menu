import React, { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  MapPin,
  MessageCircle,
  Instagram,
  Facebook,
  Clock,
  Phone,
  FileDown,
  Loader2,
  ArrowUpRight,
  Home,
  UtensilsCrossed,
  Tag,
  Info,
  PhoneCall,
  Settings,
  Pizza,
  Flame,
  Sparkles,
  Award,
  Layers,
  Package,
  Gift,
  Users,
  Utensils,
  Zap,
  Star,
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

const QUICK_LINKS: {
  id: PageView;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { id: 'deals', label: 'Special Deals', icon: Tag },
  { id: 'about', label: 'About', icon: Info },
  { id: 'contact', label: 'Contact', icon: PhoneCall },
  { id: 'admin', label: 'Admin Studio', icon: Settings },
];

const POPULAR_CATEGORIES: {
  id: CategoryId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'pasta', label: 'Pasta', icon: Utensils },
  { id: 'classic-flavors', label: 'Classic Flavors', icon: Pizza },
  { id: 'favorite-flavors', label: 'Favorite Flavors', icon: Star },
  { id: 'premium-flavors', label: 'Premium Flavors', icon: Award },
  { id: 'super-loaded-pizzas', label: 'Super Loaded Pizzas', icon: Flame },
  { id: 'half-n-half', label: 'Half n Half', icon: Layers },
  { id: 'loaded-feast', label: 'Loaded Feast', icon: Package },
  { id: 'daily-deals', label: 'Daily Deals', icon: Zap },
  { id: 'duo-deals', label: 'Duo Deals', icon: Gift },
  { id: 'epic-singles', label: 'Epic Singles', icon: Sparkles },
  { id: 'epic-doubles', label: 'Epic Doubles', icon: Tag },
  { id: 'gathering-deals', label: 'Gathering Deals', icon: Users },
];

const STATEMENT_PARTS = [
  { text: 'BIG FLAVOURS.', highlight: false },
  { text: 'BOLD CRAVINGS.', highlight: false },
  { text: 'PURE CHEELA.', highlight: true },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectCategory,
}) => {
  const { state } = useStore();
  const prefersReduced = useReducedMotion();
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const orbOrangeY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [45, -30]
  );
  const orbBlueY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [-35, 35]
  );
  const headlineX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [-14, 0]
  );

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
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
          transition: {
            duration: 0.55,
            delay: idx * 0.08,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <footer
      ref={footerRef}
      aria-label="Cheela Fusion Footer"
      className="cheela-footer-shell mt-20 px-4 sm:px-6 lg:px-8 pt-14 pb-28 sm:pb-16"
    >
      {/* Scroll-Linked Ambient Glow Accents Behind Glass */}
      <motion.div
        aria-hidden="true"
        style={{ y: orbOrangeY }}
        className="pointer-events-none absolute -top-24 -left-20 w-[440px] h-[440px] rounded-full bg-[#E8733A]/20 blur-[110px] z-0 will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        style={{ y: orbBlueY }}
        className="pointer-events-none absolute -bottom-24 -right-16 w-[480px] h-[480px] rounded-full bg-[#2A8BF2]/20 blur-[120px] z-0 will-change-transform"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto cheela-footer-glass overflow-hidden">
        {/* Top Kinetic Typography Brand Statement */}
        <div className="px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-6 border-b border-white/[0.12]">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.26em] text-[#E8733A] mb-3 text-left"
          >
            CHEELA — FUSION OF TASTE · FAISALABAD
          </motion.p>

          <motion.div
            style={{ x: headlineX }}
            className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-left will-change-transform"
            aria-label="Big Flavours. Bold Cravings. Pure Cheela."
          >
            {STATEMENT_PARTS.map((part, pIdx) =>
              part.highlight ? (
                <span
                  key={part.text}
                  className="inline-flex flex-wrap overflow-hidden py-0.5"
                >
                  {part.text.split('').map((ch, cIdx) => (
                    <motion.span
                      key={`${ch}-${cIdx}`}
                      initial={
                        prefersReduced ? false : { opacity: 0, y: '100%' }
                      }
                      whileInView={{ opacity: 1, y: '0%' }}
                      viewport={{ once: true, amount: 0.05 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.24 + cIdx * 0.028,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="font-display font-black uppercase leading-[0.95] tracking-[-0.04em] cheela-footer-kinetic-grad"
                      style={{ fontSize: 'clamp(1.85rem, 4.4vw, 3.85rem)' }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </motion.span>
                  ))}
                </span>
              ) : (
                <span
                  key={part.text}
                  className="inline-flex overflow-hidden py-0.5"
                >
                  <motion.span
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, y: '100%', letterSpacing: '0.04em' }
                    }
                    whileInView={{
                      opacity: 1,
                      y: '0%',
                      letterSpacing: '-0.04em',
                    }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      duration: 0.68,
                      delay: pIdx * 0.12,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="font-display font-black uppercase leading-[0.95] text-[#FFFFFF]"
                    style={{ fontSize: 'clamp(1.85rem, 4.4vw, 3.85rem)' }}
                  >
                    {part.text}
                  </motion.span>
                </span>
              )
            )}
          </motion.div>
        </div>

        {/* Main 4-Column Responsive Grid */}
        <div className="p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-5 items-stretch text-left">
            {/* Column 1: Brand Glass Card */}
            <motion.div
              {...colMotion(0)}
              className="lg:col-span-3 cheela-footer-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <motion.button
                  type="button"
                  onClick={() => onNavigate('home')}
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex cursor-pointer rounded-2xl"
                  aria-label="Cheela – Fusion of Taste Home"
                >
                  <CheelaLogo onLight />
                </motion.button>

                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#E8733A] leading-snug">
                  CHEELA – FUSION OF TASTE · HANDCRAFTED PIZZAS, MELTZ &amp; LOADED SIDES
                </p>

                <p className="text-[14.5px] text-[#B8B8B8] leading-[1.6]">
                  Faisalabad&apos;s pizza &amp; sides kitchen serving handcrafted
                  pizzas, crispy Meltz, loaded pizza rolls, chicken wings &amp;
                  kickers, warm lava cakes, dips, and chilled drinks.
                </p>

                <p className="text-[13.5px] font-bold text-[#FFFFFF]">
                  Dine In · Takeaway · Home Delivery
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <motion.a
                  whileHover={prefersReduced ? undefined : { y: -3, scale: 1.06 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  href="https://www.instagram.com/CheelaFusion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Cheela Fusion on Instagram"
                  className="cheela-footer-social"
                >
                  <Instagram className="w-[18px] h-[18px]" />
                </motion.a>
                <motion.a
                  whileHover={prefersReduced ? undefined : { y: -3, scale: 1.06 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  href="https://www.facebook.com/CheelaFusion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Cheela Fusion on Facebook"
                  className="cheela-footer-social"
                >
                  <Facebook className="w-[18px] h-[18px]" />
                </motion.a>
                <motion.a
                  whileHover={prefersReduced ? undefined : { y: -3, scale: 1.06 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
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
                </motion.a>
                <span className="text-xs font-semibold text-[#B8B8B8] ml-0.5">
                  {RESTAURANT_INFO.instagram}
                </span>
              </div>
            </motion.div>

            {/* Column 2: Navigation Glass Card (Icon-Anchored Aligned Rows) */}
            <motion.nav
              {...colMotion(1)}
              aria-label="Footer navigation"
              className="lg:col-span-2 cheela-footer-card p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-[21px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
                Navigation
              </h2>
              <ul className="flex flex-col gap-2">
                {QUICK_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <li key={link.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate(link.id)}
                        className="group w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] hover:border-white/[0.18] text-[14px] font-medium text-[#D4D4D4] hover:text-[#F9D548] transition-all duration-200 cursor-pointer text-left"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className="w-4 h-4 text-[#E8733A] group-hover:text-[#F9D548] transition-colors shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{link.label}</span>
                        </span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 opacity-0 -translate-x-1 text-[#F9D548] transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>

            {/* Column 3: Popular Categories Glass Card (Aligned 2-Col Icon Grid) */}
            <motion.nav
              {...colMotion(2)}
              aria-label="Popular menu categories"
              className="lg:col-span-4 cheela-footer-card p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-[21px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
                Popular Categories
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {POPULAR_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(cat.id)}
                        className="group w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] hover:border-white/[0.18] text-[13.5px] font-medium text-[#D4D4D4] hover:text-[#F9D548] transition-all duration-200 cursor-pointer text-left"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Icon
                            className="w-3.5 h-3.5 text-[#E8733A] group-hover:text-[#F9D548] transition-colors shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{cat.label}</span>
                        </span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 opacity-0 -translate-x-1 text-[#F9D548] transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>

            {/* Column 4: Visit & Order Glass Card */}
            <motion.div
              {...colMotion(3)}
              className="lg:col-span-3 cheela-footer-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3.5">
                <h2 className="font-display text-[21px] font-bold tracking-[-0.03em] text-[#FFFFFF]">
                  Visit &amp; Order
                </h2>

                <div className="space-y-2.5">
                  {RESTAURANT_INFO.branches.map((branch) => (
                    <div
                      key={branch.id}
                      className="rounded-[14px] bg-white/[0.06] border border-white/[0.12] p-3 flex items-start gap-2.5"
                    >
                      <MapPin
                        className="w-4 h-4 text-[#E8733A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-[13.5px] text-[#FFFFFF] leading-snug">
                          {branch.name}
                        </p>
                        <p className="text-[12.5px] text-[#B8B8B8] mt-0.5 leading-snug">
                          {branch.address}
                        </p>
                      </div>
                    </div>
                  ))}

                  <div className="pt-1 space-y-2">
                    <p className="flex items-center gap-2.5 text-[13.5px] text-[#B8B8B8]">
                      <Clock
                        className="w-4 h-4 text-[#E8733A] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{RESTAURANT_INFO.hours}</span>
                    </p>

                    <a
                      href={`tel:+${RESTAURANT_INFO.whatsappNumber}`}
                      className="inline-flex items-center gap-2.5 text-[14.5px] font-bold text-[#FFFFFF] hover:text-[#F9D548] tabular-nums transition-colors"
                    >
                      <Phone
                        className="w-4 h-4 text-[#22c55e] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{RESTAURANT_INFO.whatsappDisplay}</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <motion.a
                  whileHover={prefersReduced ? undefined : { y: -2, scale: 1.01 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  href={buildWhatsAppQuickUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cheela-footer-wa-btn w-full min-h-[46px] px-5 rounded-full inline-flex items-center justify-center gap-2 text-[12px] font-black uppercase tracking-[0.1em] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ORDER ON WHATSAPP</span>
                </motion.a>

                <motion.button
                  whileHover={prefersReduced ? undefined : { y: -2, scale: 1.01 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={generatingPdf}
                  className="cheela-footer-pdf-btn w-full min-h-[46px] px-5 rounded-full inline-flex items-center justify-center gap-2 text-[12px] font-black uppercase tracking-[0.1em] whitespace-nowrap cursor-pointer disabled:opacity-70"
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
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Animated Gradient Separator Above Copyright */}
        <div className="px-6 sm:px-8 lg:px-10" aria-hidden="true">
          <motion.div
            initial={prefersReduced ? false : { scaleX: 0, opacity: 0.3 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#F9D548]/60 via-40% to-[#2A8BF2]/50"
          />
        </div>

        {/* Bottom Copyright Bar */}
        <div className="px-6 sm:px-8 lg:px-10 py-5">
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
