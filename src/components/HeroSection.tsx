import React, { useState } from 'react';
import { ArrowRight, MessageCircle, Clock, MapPin } from 'lucide-react';
import { HERO_PIZZA_IMAGE, PHOTO_ASSETS, RESTAURANT_INFO } from '../data/menuData';
import {
  CurvedArrowDoodle,
  SparkleDoodle,
  SplashDoodle,
  SquiggleDoodle,
  StarburstPrice,
} from './CampaignAccents';
import { KineticButtonLabel, KineticHeadline } from './KineticText';

interface HeroSectionProps {
  heroImage?: string;
  onOrderNow: () => void;
  onOrderWhatsApp: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroImage = HERO_PIZZA_IMAGE,
  onOrderNow,
  onOrderWhatsApp,
}) => {
  const [heroLoaded, setHeroLoaded] = useState(false);

  return (
    <section className="relative px-3 sm:px-4 md:px-6 pt-3 pb-6 md:pt-4 md:pb-8 overflow-x-clip">
      <div className="max-w-[1280px] mx-auto">
        {/* Bold Asymmetric Yellow & Electric Sky Blue Poster Hero */}
        <div className="relative rounded-[28px] sm:rounded-[34px] overflow-hidden border-[2.5px] border-[#111111] shadow-[7px_8px_0px_#111111] halftone-yellow">
          {/* Organic Electric Sky Blue Wave Panel on the Right */}
          <svg
            viewBox="0 0 1200 680"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
            aria-hidden="true"
          >
            <path
              d="M660 0 C590 120, 720 220, 620 360 C540 480, 640 590, 560 680 L1200 680 L1200 0 Z"
              fill="#5AA9E6"
            />
            <path
              d="M660 0 C590 120, 720 220, 620 360 C540 480, 640 590, 560 680"
              fill="none"
              stroke="#111111"
              strokeWidth="4"
              strokeOpacity="0.12"
            />
          </svg>

          {/* Subtle Decorative Doodles */}
          <SplashDoodle className="hidden sm:block absolute top-6 left-[46%] w-12 h-10 text-[#5AA9E6] z-[1] animate-doodle-sway" />
          <SquiggleDoodle className="hidden md:block absolute bottom-7 left-10 w-24 h-4 text-[#111111]/70 z-[1]" />
          <SparkleDoodle className="hidden lg:block absolute top-7 right-8 w-9 h-9 text-[#FFD400] z-[1] animate-float-slow" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center p-5 sm:p-8 md:p-11 lg:p-12">
            {/* Left Column: Oversized Helvetica Neue Campaign Headline */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111111] text-[#FFD400] text-[11px] font-bold uppercase tracking-[0.12em]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Faisalabad · Fusion of Taste</span>
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E0521F] text-[#ffffff] border-[1.5px] border-[#111111] text-[10.5px] font-black uppercase tracking-wider -rotate-2 shadow-[2px_2px_0px_#111111]">
                  Bestseller Kitchen
                </span>
              </div>

              <div
                className="font-black uppercase tracking-[-0.035em] text-[#111111] leading-[0.94]"
                style={{
                  fontSize: 'clamp(2.55rem, 5.4vw, 4.35rem)',
                  textWrap: 'balance',
                }}
              >
                <KineticHeadline text="Big Flavours." as="h1" splitBy="word" delay={0.05} />
                <KineticHeadline
                  text="Bold Cravings."
                  as="span"
                  splitBy="word"
                  delay={0.2}
                  className="block text-[#ffffff] [text-shadow:3px_3px_0px_#111111]"
                />
                <span className="inline-block mt-1 px-3 py-0.5 rounded-xl bg-[#111111] text-[#FFD400] -rotate-1">
                  <KineticHeadline text="Pure Cheela." as="span" splitBy="char" delay={0.34} />
                </span>
              </div>

              <p className="text-[15px] sm:text-[16.5px] font-medium text-[#111111]/88 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Discover a delicious fusion of flavours, freshly prepared to make every bite unforgettable.
              </p>

              {/* High-Impact Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onOrderNow}
                  className="group/btn btn-red min-h-[50px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full font-black uppercase tracking-wide text-[14px] whitespace-nowrap cursor-pointer"
                >
                  <KineticButtonLabel label="Explore Menu" />
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.6} />
                </button>

                <button
                  type="button"
                  onClick={onOrderWhatsApp}
                  className="group/btn btn-green min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-black uppercase tracking-wide text-[14px] whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2.4} />
                  <KineticButtonLabel label="Order Now" />
                </button>
              </div>

              {/* Clean Service Metadata Strip */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-[12px] sm:text-[13px] font-bold text-[#111111]/85">
                <span>Dine In</span>
                <span aria-hidden="true">·</span>
                <span>Takeaway</span>
                <span aria-hidden="true">·</span>
                <span>Home Delivery</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {RESTAURANT_INFO.hours}
                </span>
              </div>
            </div>

            {/* Right Column: Poster-Style Food Photography + Starburst Price Sticker */}
            <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
              {/* Main Circular/Rounded Framed Hero Dish */}
              <div className="relative w-full max-w-[460px] mx-auto">
                <div className="relative aspect-[4/3] sm:aspect-square max-h-[430px] mx-auto rounded-[28px] sm:rounded-full overflow-hidden border-[4px] border-[#ffffff] shadow-[0_18px_40px_rgba(17,17,17,0.28)] bg-[#111111]">
                  {!heroLoaded && (
                    <div className="absolute inset-0 glass-shimmer" aria-hidden="true" />
                  )}
                  <img
                    src={heroImage || HERO_PIZZA_IMAGE}
                    alt="Cheela Fusion signature handcrafted pizzas, crispy meltz, loaded pizza rolls and sides in Faisalabad"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onLoad={() => setHeroLoaded(true)}
                    className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
                      heroLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>

                {/* Starburst Price Sticker — Creamy Chicken Alfredo Pasta */}
                <div className="absolute -top-3 -right-1 sm:top-2 sm:right-2 z-20 animate-float-slow">
                  <StarburstPrice price={850} label="PASTA Rs." size="lg" color="yellow" />
                </div>

                {/* Secondary Floating Plate — Creamy Chicken Alfredo Pasta */}
                <div className="hidden sm:flex items-center gap-3 absolute -bottom-3 -left-4 z-20 glass-elevated rounded-[20px] p-2.5 pr-4 max-w-[270px] animate-float-delayed">
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border-2 border-[#111111]">
                    <img
                      src={PHOTO_ASSETS.pasta_alfredo}
                      alt="Cheela Creamy Chicken Alfredo Pasta"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 text-left">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFD400] text-[#111111] border border-[#111111] text-[9.5px] font-black uppercase leading-none">
                      New
                    </span>
                    <p className="font-bold text-[13.5px] text-[#111111] truncate mt-1">
                      Creamy Chicken Alfredo Pasta
                    </p>
                    <p className="text-xs font-extrabold text-[#c64112] tabular-nums">
                      Rs. 850
                    </p>
                  </div>
                </div>

                {/* Hand-drawn curved arrow accent */}
                <CurvedArrowDoodle className="hidden lg:block absolute bottom-10 -left-16 w-16 h-12 text-[#111111] z-10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
