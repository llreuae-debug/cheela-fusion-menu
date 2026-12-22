import React from 'react';
import {
  ArrowRight,
  Facebook,
  Instagram,
  MessageCircle,
  Youtube,
  Linkedin,
  Share2,
} from 'lucide-react';
import { PHOTO_ASSETS, RESTAURANT_INFO } from '../data/menuData';
import { buildWhatsAppQuickUrl } from '../utils/whatsapp';
import {
  CurvedArrowDoodle,
  SparkleDoodle,
  SplashDoodle,
  SquiggleDoodle,
  StarburstPrice,
} from './CampaignAccents';

/**
 * Asymmetric Yellow + Electric Sky Blue "This Week's Specials" Poster Band
 * inspired directly by modern international restaurant poster campaigns.
 */
export const WeeklySpecialPoster: React.FC<{
  onOrderAlfredo: () => void;
  onOrderTikka: () => void;
}> = ({ onOrderAlfredo, onOrderTikka }) => (
  <section
    aria-labelledby="weekly-special-heading"
    className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 pt-6 pb-2"
  >
    <div className="relative rounded-[28px] sm:rounded-[34px] overflow-hidden border-[2.5px] border-[#111111] shadow-[7px_8px_0px_#111111] halftone-blue">
      {/* Organic Yellow Wave Shape */}
      <svg
        viewBox="0 0 1200 540"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
        aria-hidden="true"
      >
        <path
          d="M0 0 L480 0 C540 120, 410 250, 520 390 C580 465, 620 510, 680 540 L0 540 Z"
          fill="#FFD400"
        />
      </svg>

      {/* Playful Doodles */}
      <SplashDoodle className="hidden md:block absolute top-6 left-[38%] w-12 h-10 text-[#5AA9E6] z-[1]" />
      <SquiggleDoodle className="hidden lg:block absolute bottom-6 right-10 w-24 h-4 text-[#ffffff] z-[1]" />
      <SparkleDoodle className="hidden sm:block absolute top-6 right-8 w-8 h-8 text-[#FFD400] z-[1]" />

      <div className="relative z-10 p-6 sm:p-8 lg:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Feature: Chicken Alfredo Pasta */}
        <div className="lg:col-span-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative shrink-0">
            <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-[4px] border-[#ffffff] shadow-[0_14px_30px_rgba(17,17,17,0.22)] bg-[#111111]">
              <img
                src={PHOTO_ASSETS.pasta_alfredo}
                alt="Creamy Chicken Alfredo Pasta at Cheela Fusion Faisalabad"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -top-2 -right-2">
              <StarburstPrice price={850} label="Rs." size="sm" color="yellow" />
            </div>
          </div>

          <div className="space-y-2.5 max-w-xs">
            <span className="inline-block px-2.5 py-1 rounded-full bg-[#111111] text-[#FFD400] text-[10px] font-black uppercase tracking-widest">
              This Week&apos;s Special
            </span>
            <h2
              id="weekly-special-heading"
              className="font-black uppercase text-[1.55rem] sm:text-[1.8rem] leading-[1.02] text-[#111111]"
            >
              Creamy Chicken Alfredo Pasta
            </h2>
            <p className="text-[13px] font-medium text-[#111111]/85 leading-snug">
              Rich, creamy garlic-parmesan Alfredo sauce tossed with grilled chicken.
            </p>
            <button
              type="button"
              onClick={onOrderAlfredo}
              className="btn-red h-10 px-5 rounded-full text-xs font-black uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center Curved Arrow (Desktop) */}
        <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
          <CurvedArrowDoodle className="w-16 h-12 text-[#111111]" />
        </div>

        {/* Right Feature: Chicken Tikka Pizza */}
        <div className="lg:col-span-5 flex flex-col sm:flex-row-reverse lg:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative shrink-0">
            <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-[4px] border-[#ffffff] shadow-[0_14px_30px_rgba(17,17,17,0.22)] bg-[#111111]">
              <img
                src={PHOTO_ASSETS.pizza_tikka}
                alt="Chicken Tikka Pizza at Cheela Fusion Faisalabad"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-2 -right-2">
              <StarburstPrice price={650} label="Rs." size="sm" color="yellow" />
            </div>
          </div>

          <div className="space-y-2.5 max-w-xs">
            <span className="inline-block px-2.5 py-1 rounded-full bg-[#E0521F] text-[#ffffff] border-[1.5px] border-[#111111] text-[10px] font-black uppercase tracking-widest">
              Bestseller
            </span>
            <h3 className="font-black uppercase text-[1.45rem] sm:text-[1.65rem] leading-[1.02] text-[#ffffff] [text-shadow:2px_2px_0px_#111111]">
              Chicken Tikka Pizza
            </h3>
            <p className="text-[13px] font-semibold text-[#111111] leading-snug">
              Smoky char-grilled tikka chunks, mozzarella pull &amp; stone-baked crust.
            </p>
            <button
              type="button"
              onClick={onOrderTikka}
              className="btn-yellow-pop h-10 px-5 rounded-full text-xs font-black uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
);

interface SocialPlatformItem {
  id: string;
  name: string;
  handle: string;
  href?: string;
  color: string;
  status: 'Verified' | 'Coming Soon';
  icon: React.ReactNode;
}

const SOCIAL_PLATFORMS: SocialPlatformItem[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    handle: RESTAURANT_INFO.whatsappDisplay,
    href: buildWhatsAppQuickUrl('Hi Cheela Fusion! I would love to order.'),
    color: 'bg-[#16a34a] text-white',
    status: 'Verified',
    icon: <MessageCircle className="w-5 h-5" />,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@CheelaFusion',
    href: 'https://www.instagram.com/CheelaFusion/',
    color: 'bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white',
    status: 'Verified',
    icon: <Instagram className="w-5 h-5" />,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: '/CheelaFusion',
    href: 'https://www.facebook.com/CheelaFusion/',
    color: 'bg-[#1877F2] text-white',
    status: 'Verified',
    icon: <Facebook className="w-5 h-5" />,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@CheelaFusion',
    href: 'https://www.tiktok.com/@CheelaFusion',
    color: 'bg-[#111111] text-white',
    status: 'Verified',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@CheelaFusion',
    color: 'bg-[#FF0000] text-white',
    status: 'Coming Soon',
    icon: <Youtube className="w-5 h-5" />,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'Cheela Fusion',
    color: 'bg-[#0A66C2] text-white',
    status: 'Coming Soon',
    icon: <Linkedin className="w-5 h-5" />,
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    handle: '@CheelaFusion',
    color: 'bg-[#E60023] text-white',
    status: 'Coming Soon',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.18-5.01 1.18-5.01s-.3-.6-.3-1.49c0-1.4.81-2.44 1.82-2.44.86 0 1.27.64 1.27 1.42 0 .86-.55 2.15-.83 3.35-.24 1 .5 1.81 1.48 1.81 1.78 0 3.15-1.88 3.15-4.58 0-2.4-1.72-4.07-4.18-4.07-2.85 0-4.52 2.14-4.52 4.34 0 .86.33 1.78.75 2.28a.3.3 0 0 1 .07.29l-.28 1.14c-.04.18-.15.22-.34.13-1.26-.59-2.05-2.43-2.05-3.91 0-3.18 2.31-6.1 6.66-6.1 3.5 0 6.22 2.49 6.22 5.82 0 3.47-2.19 6.27-5.23 6.27-1.02 0-1.98-.53-2.31-1.16l-.63 2.39c-.23.88-.84 1.98-1.25 2.65.94.29 1.94.45 2.98.45 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
      </svg>
    ),
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    handle: '@CheelaFusion',
    color: 'bg-[#FFFC00] text-[#111111] border border-[#111111]',
    status: 'Coming Soon',
    icon: <Share2 className="w-5 h-5" />,
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    handle: '@CheelaFusion',
    color: 'bg-[#111111] text-white',
    status: 'Coming Soon',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export const SocialCommunitySection: React.FC = () => (
  <section
    aria-labelledby="social-community-heading"
    className="mt-14 pt-12 border-t-2 border-[#111111]/12"
  >
    <div className="rounded-[26px] border-[2.5px] border-[#111111] shadow-[6px_6px_0px_#111111] halftone-yellow p-6 sm:p-8 lg:p-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 text-left">
          <span className="inline-block px-3 py-1 rounded-full bg-[#111111] text-[#FFD400] text-[10.5px] font-black uppercase tracking-widest">
            9 Social Platforms
          </span>
          <h2
            id="social-community-heading"
            className="font-black uppercase text-[1.75rem] sm:text-[2.25rem] leading-[1.02] text-[#111111]"
          >
            Follow the Flavour. Join the Cheela Community.
          </h2>
          <p className="text-[13.5px] font-medium text-[#111111]/85 max-w-2xl">
            Connect with our Faisalabad kitchen for daily specials, fresh reels, new menu drops, and instant WhatsApp ordering.
          </p>
        </div>

        <a
          href={buildWhatsAppQuickUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-green h-11 px-6 rounded-full text-xs font-black uppercase tracking-wide inline-flex items-center gap-2 whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Chat on WhatsApp</span>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
        {SOCIAL_PLATFORMS.map((p) => {
          const inner = (
            <div className="flex items-center gap-3 p-3.5 rounded-[16px] bg-white/92 border-[1.5px] border-[#111111] shadow-[3px_3px_0px_#111111] transition-transform duration-150 hover:-translate-y-0.5">
              <div
                className={`w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0 ${p.color}`}
              >
                {p.icon}
              </div>
              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-[13.5px] text-[#111111] truncate">
                    {p.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase whitespace-nowrap ${
                      p.status === 'Verified'
                        ? 'bg-[#dcfce7] text-[#166534]'
                        : 'bg-[#e6f3fc] text-[#1e40af]'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#4a413b] truncate mt-0.5">
                  {p.handle}
                </p>
              </div>
            </div>
          );

          return p.href ? (
            <a
              key={p.id}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-[16px]"
            >
              {inner}
            </a>
          ) : (
            <div key={p.id} className="opacity-90">
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  </section>
);
