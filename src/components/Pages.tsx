import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  Flame,
  Utensils,
  Bike,
  ArrowRight,
} from 'lucide-react';
import { HERO_PIZZA_IMAGE, PHOTO_ASSETS, RESTAURANT_INFO } from '../data/menuData';
import { buildWhatsAppQuickUrl } from '../utils/whatsapp';
import { CheelaLogo, HandDrawnUnderline, SubtleSectionDoodle } from './Doodles';

/* ==================== ABOUT US PAGE ==================== */
export const AboutPage: React.FC<{
  heroImage?: string;
  onExploreMenu: () => void;
  onViewDeals?: () => void;
  onContact?: () => void;
}> = ({ heroImage = HERO_PIZZA_IMAGE, onExploreMenu, onViewDeals, onContact }) => {
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-10 md:py-14 space-y-14">
      {/* Brand Story Split Showcase */}
      <section className="glass-card-static rounded-[28px] overflow-hidden p-6 sm:p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-5 text-left">
          <CheelaLogo className="mb-1" />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e0521f]">
            Our Story · Faisalabad
          </p>
          <div className="space-y-2">
            <h1
              className="font-display font-semibold leading-[1.06] text-[#181412]"
              style={{
                fontSize: 'clamp(2.2rem, 4.2vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              Handcrafted Pizzas, Crispy Meltz &amp;{' '}
              <span className="text-[#e0521f] italic">Loaded Sides.</span>
            </h1>
            <HandDrawnUnderline className="w-36 h-3 text-[#e0521f]/75" />
          </div>
          <p className="text-[#5c534d] text-base md:text-[17px] leading-relaxed max-w-2xl">
            Born in Faisalabad, Cheela – Fusion of Taste started with a simple
            belief: great food brings everyone to the same table. Whether you
            are craving stone-baked Pepperoni Passion or Chicken Tikka pizza,
            crispy folded Meltz, oven-baked Creamy Chicken Alfredo Pasta, glazed
            wings, or warm molten lava cakes, our kitchen crafts every order
            fresh from scratch.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onExploreMenu}
              className="btn-red min-h-[48px] px-7 py-3 rounded-xl text-[#ffffff] font-bold text-sm md:text-[15px] inline-flex items-center gap-2 border border-white/60 cursor-pointer"
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppQuickUrl(
                'Hi Cheela Fusion! Tell me about your dine-in tables.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f9f4ec] hover:bg-[#10B981]/18 border border-[#10B981]/45 text-[#181412] font-semibold text-sm md:text-[15px] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#15803d]" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/50 shadow-[0_20px_50px_rgba(0,0,0,0.45)] bg-[#f9f4ec]">
            <img
              src={heroImage || HERO_PIZZA_IMAGE}
              alt="Cheela Fusion signature pizza served hot in Faisalabad"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Kitchen Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: Flame,
            title: 'Stone-Baked Freshness',
            desc: 'Our pizza dough ferments daily and bakes to order at high heat for a crisp golden crust and stretchy mozzarella.',
          },
          {
            icon: Utensils,
            title: '27 Categories of Craft',
            desc: 'From Classic, Favorite & Premium pizzas to crispy Meltz, Loaded Pizza Rolls, oven-baked pasta, wings, and molten lava cakes.',
          },
          {
            icon: Bike,
            title: 'Hot Across Faisalabad',
            desc: 'Insulated delivery bags and two Faisalabad hubs keep every pizza crust crisp and every side piping hot to your doorstep.',
          },
        ].map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="glass-card-static rounded-2xl p-6 space-y-3 text-left"
            >
              <div className="w-11 h-11 rounded-xl bg-[#e0521f]/12 border border-[#e0521f]/25 text-[#e0521f] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-display font-semibold text-2xl text-[#181412]">
                {pillar.title}
              </h2>
              <p className="text-sm text-[#5c534d] leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* Kitchen Photography Showcase Grid */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div className="text-left space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e0521f]">
              From Our Kitchen
            </p>
            <h2 className="font-display font-semibold text-3xl text-[#181412]">
              Signature Culinary Highlights
            </h2>
          </div>
          <SubtleSectionDoodle
            variant="steam"
            className="hidden sm:block w-12 h-9 text-[#e0521f]/25"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {[
            {
              img: PHOTO_ASSETS.pizza_half_n_half,
              title: 'Handcrafted Pizzas',
              note: 'Small, Medium & Large crusts across Classic, Favorite, Premium & Super Loaded.',
            },
            {
              img: PHOTO_ASSETS.pasta_alfredo,
              title: 'Oven-Baked Pasta',
              note: 'Creamy Chicken Alfredo and Signature Red Sauce Pasta baked fresh.',
            },
            {
              img: PHOTO_ASSETS.meltz_fold,
              title: 'Crispy Cheese Meltz',
              note: 'Golden folded thin-crust pockets packed with melted mozzarella & dips.',
            },
            {
              img: PHOTO_ASSETS.starter_wings,
              title: 'Chicken Corner & Sides',
              note: 'Glazed wings, spicy kickers, tender strips, cheesy garlic bread & fries.',
            },
            {
              img: PHOTO_ASSETS.dessert_lava,
              title: 'Warm Molten Desserts',
              note: 'Flowing dark chocolate lava cakes, cinna bites, choco folds & pop dots.',
            },
            {
              img: PHOTO_ASSETS.deal_loaded_feast,
              title: 'Value Combo Feasts',
              note: 'Loaded Feast, WE-BOX, Duo Deals, MyBox combos & Gathering For Four.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="glass-card rounded-2xl overflow-hidden flex flex-col h-full text-left"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#f9f4ec] border-b border-white/50">
                <img
                  src={card.img}
                  alt={`Cheela Fusion ${card.title} served in Faisalabad`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
              <div className="p-4 sm:p-5">
                <h3 className="font-display font-semibold text-xl text-[#181412] leading-snug">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#5c534d] mt-1 leading-relaxed">
                  {card.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Local Faisalabad Branches & Quick Facts (GEO / AEO) */}
      <section className="glass-card-static rounded-[24px] p-6 sm:p-8 text-left space-y-4">
        <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#181412]">
          Two Faisalabad Kitchens · Open {RESTAURANT_INFO.hours}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RESTAURANT_INFO.branches.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl bg-white/75 border border-[#111111]/12 p-4 space-y-1"
            >
              <h3 className="font-bold text-base text-[#181412]">{b.name}</h3>
              <p className="text-xs text-[#5c534d]">{b.address}</p>
              <p className="text-xs font-semibold text-[#15803d]">
                Delivery: {b.deliveryTime} · Phone/WhatsApp: {b.phone}
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={onExploreMenu}
            className="btn-yellow-pop h-10 px-4 rounded-full text-xs font-black uppercase tracking-wide cursor-pointer"
          >
            Browse Full Menu
          </button>
          {onViewDeals && (
            <button
              type="button"
              onClick={onViewDeals}
              className="glass-pill h-10 px-4 rounded-full text-xs font-bold cursor-pointer"
            >
              Special Deals
            </button>
          )}
          {onContact && (
            <button
              type="button"
              onClick={onContact}
              className="glass-pill h-10 px-4 rounded-full text-xs font-bold cursor-pointer"
            >
              Contact &amp; Directions
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

/* ==================== CONTACT PAGE ==================== */
export const ContactPage: React.FC<{
  onExploreMenu?: () => void;
  onViewDeals?: () => void;
}> = ({ onExploreMenu, onViewDeals }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-10 md:py-14 space-y-10">
      <div className="max-w-2xl space-y-2 text-left">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e0521f]">
          Contact &amp; Reservations
        </p>
        <h1
          className="font-display font-semibold text-[#181412] leading-tight"
          style={{ fontSize: 'clamp(2.2rem, 4vw, 3.25rem)' }}
        >
          Visit or Call <span className="text-[#e0521f]">Cheela</span>
        </h1>
        <p className="text-sm md:text-base text-[#5c534d]">
          Group bookings, catering orders, or quick delivery support across
          Faisalabad — reach our team directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Branches & WhatsApp Hotline */}
        <div className="lg:col-span-6 space-y-4">
          {RESTAURANT_INFO.branches.map((branch) => (
            <div
              key={branch.id}
              className="glass-card-static rounded-2xl p-6 space-y-3 text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display font-semibold text-2xl text-[#181412] flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#e7000b] shrink-0" />
                  <span>{branch.name}</span>
                </h2>
                <span className="text-xs font-semibold text-[#15803d] whitespace-nowrap pt-1">
                  Est. {branch.deliveryTime}
                </span>
              </div>
              <p className="text-sm text-[#5c534d] leading-relaxed">
                {branch.address}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm font-semibold text-[#181412]">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Phone className="w-4 h-4 text-[#e7000b]" /> {branch.phone}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#5c534d] font-medium">
                  <Clock className="w-4 h-4 text-[#e0521f]" />{' '}
                  {RESTAURANT_INFO.hours}
                </span>
              </div>
            </div>
          ))}

          <div className="sketch-card-yellow rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#10B981] text-[#181412] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#e0521f] uppercase tracking-wider">
                  WhatsApp Order Hotline
                </p>
                <p className="text-xl font-bold text-[#181412] tabular-nums">
                  {RESTAURANT_INFO.whatsappDisplay}
                </p>
              </div>
            </div>
            <a
              href={buildWhatsAppQuickUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-green min-h-[44px] px-5 py-2.5 rounded-xl text-white font-bold text-sm border border-white/60 whitespace-nowrap inline-flex items-center"
            >
              Message on WhatsApp
            </a>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-6 glass-card-static rounded-2xl p-6 md:p-8 text-left">
          <h2 className="font-display font-semibold text-2xl text-[#181412] mb-1">
            Send Us a Message
          </h2>
          <p className="text-xs text-[#5c534d] mb-5">
            We respond promptly to catering, event, and table inquiries.
          </p>

          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-11 h-11 text-[#15803d] mx-auto" />
              <h3 className="font-display font-semibold text-3xl text-[#181412]">
                Message Received
              </h3>
              <p className="text-sm text-[#5c534d] max-w-sm mx-auto">
                Thank you for reaching out. Our Faisalabad team will contact you
                shortly — or message us on WhatsApp for immediate help.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold text-[#e0521f] underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#5c534d] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c534d] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX XXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5c534d] mb-1.5">
                  Message / Inquiry *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your table booking, group order, or question..."
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
                />
              </div>
              <button
                type="submit"
                className="btn-red w-full h-12 rounded-xl text-[#ffffff] font-bold text-sm border border-white/60 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Contact Page Quick Answers & Internal Links (AEO / GEO) */}
      <section className="glass-card-static rounded-2xl p-6 sm:p-8 text-left space-y-4">
        <h2 className="font-display font-semibold text-2xl text-[#181412]">
          Delivery, Takeaway &amp; WhatsApp Ordering Guide
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#5c534d]">
          <div>
            <h3 className="font-bold text-[#181412] mb-1">Opening Hours</h3>
            <p>Open Monday to Sunday, {RESTAURANT_INFO.hours}, across both Faisalabad branches.</p>
          </div>
          <div>
            <h3 className="font-bold text-[#181412] mb-1">Home Delivery</h3>
            <p>
              Fast delivery across Gatwala Commercial Hub, Civil Lines, and surrounding Faisalabad
              sectors (Rs. {RESTAURANT_INFO.deliveryCharge} delivery fee).
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[#181412] mb-1">Direct WhatsApp</h3>
            <p>
              Message {RESTAURANT_INFO.whatsappDisplay} anytime or build your cart online to send an
              instant itemized order.
            </p>
          </div>
        </div>
        {(onExploreMenu || onViewDeals) && (
          <div className="flex flex-wrap gap-2.5 pt-1">
            {onExploreMenu && (
              <button
                type="button"
                onClick={onExploreMenu}
                className="btn-yellow-pop h-10 px-4 rounded-full text-xs font-black uppercase tracking-wide cursor-pointer"
              >
                Explore Full Menu
              </button>
            )}
            {onViewDeals && (
              <button
                type="button"
                onClick={onViewDeals}
                className="glass-pill h-10 px-4 rounded-full text-xs font-bold cursor-pointer"
              >
                View Special Deals
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
