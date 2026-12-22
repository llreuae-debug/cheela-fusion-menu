import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Leaf,
  Flame,
  BadgePercent,
  MessageCircle,
  HeartHandshake,
  Star,
  Send,
  CheckCircle2,
} from 'lucide-react';
import {
  CategoryId,
  MenuItem,
  PHOTO_ASSETS,
  RESTAURANT_INFO,
} from '../data/menuData';
import { buildWhatsAppQuickUrl } from '../utils/whatsapp';
import { SubtleSectionDoodle } from './Doodles';

/* ==================== 1. FEATURED CATEGORIES SHOWCASE ==================== */
interface FeaturedCategoriesSectionProps {
  menuItems: MenuItem[];
  onSelectCategory: (cat: CategoryId) => void;
  onViewDeals: () => void;
  onViewFullMenu: () => void;
}

interface FeaturedCategoryCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  countText: string;
  action: () => void;
}

export const FeaturedCategoriesSection: React.FC<
  FeaturedCategoriesSectionProps
> = ({ menuItems, onSelectCategory, onViewDeals, onViewFullMenu }) => {
  const countByCat = (cat: CategoryId) =>
    menuItems.filter((item) => item.category === cat).length;

  const featuredCards: FeaturedCategoryCard[] = [
    {
      id: 'classic-flavors',
      title: 'Classic Flavors',
      subtitle: 'Chicken Tikka, Fajita, Malai Melt & More',
      image: PHOTO_ASSETS.pizza_tikka,
      countText: `${countByCat('classic-flavors')} pizzas`,
      action: () => onSelectCategory('classic-flavors'),
    },
    {
      id: 'favorite-flavors',
      title: 'Favorite Flavors',
      subtitle: 'Tex-Mex, Peri Peri, Legend Dynamite & BBQ',
      image: PHOTO_ASSETS.pizza_fajita,
      countText: `${countByCat('favorite-flavors')} favorites`,
      action: () => onSelectCategory('favorite-flavors'),
    },
    {
      id: 'meltz-favorite',
      title: 'Crispy Meltz',
      subtitle: 'Golden Folded Cheese Pockets & Dips',
      image: PHOTO_ASSETS.meltz_fold,
      countText: `${countByCat('meltz-favorite') + countByCat('meltz-premium')} flavors`,
      action: () => onSelectCategory('meltz-favorite'),
    },
    {
      id: 'chicken-corner',
      title: 'Chicken Corner',
      subtitle: 'Wings, Spicy Kickers & Crispy Strips',
      image: PHOTO_ASSETS.starter_wings,
      countText: `${countByCat('chicken-corner')} sides`,
      action: () => onSelectCategory('chicken-corner'),
    },
    {
      id: 'deals',
      title: 'Special Deals',
      subtitle: 'Duo Deals, WE-BOX & Family Feasts from Rs. 550',
      image: PHOTO_ASSETS.deal_family,
      countText: 'Value bundles',
      action: onViewDeals,
    },
  ];

  return (
    <section
      aria-labelledby="featured-categories-heading"
      className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 pt-10 pb-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e0521f]">
            Explore Our Kitchen
          </p>
          <h2
            id="featured-categories-heading"
            className="font-display font-bold text-[1.65rem] sm:text-[1.9rem] leading-tight text-[#181412]"
          >
            Featured Categories
          </h2>
        </div>

        <button
          type="button"
          onClick={onViewFullMenu}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#e0521f] hover:text-[#181412] transition-colors cursor-pointer"
        >
          <span>View All 27 Categories</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-stretch">
        {featuredCards.map((card, idx) => (
          <button
            key={card.id}
            type="button"
            onClick={card.action}
            className={`group glass-card rounded-[24px] overflow-hidden text-left flex flex-col h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0521f] ${
              idx === featuredCards.length - 1 ? 'col-span-2 sm:col-span-1' : ''
            }`}
          >
            <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#f9f4ec] border-b border-white/50">
              <img
                src={card.image}
                alt={`Cheela ${card.title} in Faisalabad`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-1.5">
              <div>
                <h3 className="font-display font-bold text-[1rem] text-[#181412] group-hover:text-[#e0521f] transition-colors leading-snug">
                  {card.title}
                </h3>
                <p className="text-xs text-[#5c534d] mt-1 leading-snug line-clamp-2">
                  {card.subtitle}
                </p>
              </div>
              <div className="pt-2 flex items-center justify-between text-[11px] font-semibold text-[#e0521f]">
                <span>{card.countText}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

/* ==================== 2. WHY CHOOSE CHEELA? ==================== */
const WHY_PILLARS = [
  {
    icon: Leaf,
    title: 'Fresh Ingredients',
    description:
      'Every dish is cooked to order with halal chicken, crisp garden vegetables, and freshly fermented pizza dough.',
  },
  {
    icon: Flame,
    title: 'Handcrafted Fusion Flavours',
    description:
      'Stone-baked pizzas, crispy folded Meltz, loaded pizza rolls, oven-baked pasta, and glazed wings crafted under one Faisalabad kitchen.',
  },
  {
    icon: BadgePercent,
    title: 'Affordable Prices',
    description:
      'Honest everyday Rs. rates and generous combo bundles starting from Rs. 550 with zero hidden surprises.',
  },
  {
    icon: MessageCircle,
    title: 'Easy WhatsApp Ordering',
    description:
      'Build your basket online and send a complete itemized order directly to WhatsApp (+92 339 0007107) in seconds.',
  },
  {
    icon: HeartHandshake,
    title: 'Friendly Customer Service',
    description:
      'Warm hospitality for Dine In families, punctual Takeaway pickup, and hot Home Delivery across Faisalabad.',
  },
];

export const WhyChooseSection: React.FC = () => (
  <section
    aria-labelledby="why-choose-heading"
    className="mt-14 pt-12 border-t border-white/50"
  >
    <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div className="space-y-1.5 text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e0521f]">
          The Cheela Standard
        </p>
        <h2
          id="why-choose-heading"
          className="font-display font-bold text-[1.65rem] sm:text-[1.9rem] leading-tight text-[#181412]"
        >
          Why Choose Cheela?
        </h2>
      </div>
      <SubtleSectionDoodle
        variant="utensils"
        className="hidden sm:block w-11 h-11 text-[#e0521f]/40 shrink-0"
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
      {WHY_PILLARS.map((pillar, idx) => {
        const Icon = pillar.icon;
        return (
          <div
            key={pillar.title}
            className={`glass-card-static rounded-[24px] p-5 space-y-3 text-left flex flex-col h-full ${
              idx === WHY_PILLARS.length - 1 ? 'sm:col-span-2 lg:col-span-1' : ''
            }`}
          >
            <div className="w-10 h-10 rounded-[10px] bg-[#f9f4ec] border border-[#e0521f]/35 text-[#e0521f] flex items-center justify-center">
              <Icon className="w-5 h-5" strokeWidth={1.9} />
            </div>
            <h3 className="font-display font-bold text-[1rem] text-[#181412] leading-snug">
              {pillar.title}
            </h3>
            <p className="text-[12.5px] text-[#5c534d] leading-relaxed">
              {pillar.description}
            </p>
          </div>
        );
      })}
    </div>
  </section>
);

/* ==================== 3. AUTHENTIC GUEST REVIEWS (ZERO FABRICATED TESTIMONIALS) ==================== */
const REVIEWS_STORAGE_KEY = 'cheela_fusion_reviews_v1';

interface GuestReview {
  id: string;
  name: string;
  dish: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function loadGuestReviews(): GuestReview[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage read errors
  }
  return [];
}

interface GuestReviewsSectionProps {
  menuItems: MenuItem[];
}

export const GuestReviewsSection: React.FC<GuestReviewsSectionProps> = ({
  menuItems,
}) => {
  const [reviews, setReviews] = useState<GuestReview[]>(() =>
    loadGuestReviews()
  );
  const [name, setName] = useState('');
  const [dish, setDish] = useState(menuItems[0]?.name || 'Cheela Special');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // ignore storage write errors
    }
  }, [reviews]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanComment = comment.trim();
    if (!cleanName || !cleanComment) return;

    const entry: GuestReview = {
      id: `rev-${Date.now()}`,
      name: cleanName,
      dish,
      rating,
      comment: cleanComment,
      createdAt: new Date().toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    setReviews((prev) => [entry, ...prev].slice(0, 24));
    setName('');
    setComment('');
    setRating(5);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3200);
  };

  return (
    <section
      aria-labelledby="guest-reviews-heading"
      className="mt-14 pt-12 border-t border-white/50"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div className="space-y-1.5 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e0521f]">
            Guest Feedback
          </p>
          <h2
            id="guest-reviews-heading"
            className="font-display font-bold text-[1.65rem] sm:text-[1.9rem] leading-tight text-[#181412]"
          >
            Real Reviews From Our Guests
          </h2>
          <p className="text-[13.5px] text-[#5c534d] max-w-xl">
            We only publish genuine reviews submitted by real Cheela diners — never fabricated quotes.
          </p>
        </div>

        {averageRating && (
          <div className="flex items-center gap-2 text-sm font-semibold text-[#181412]">
            <Star className="w-4 h-4 text-[#e0521f] fill-[#e0521f]" />
            <span className="tabular-nums font-bold">{averageRating} / 5</span>
            <span className="text-[#5c534d]">
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Submitted Authentic Reviews or Honest Empty State */}
        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="glass-card-static rounded-[24px] p-6 sm:p-8 text-left space-y-4">
              <div className="flex items-center gap-2 text-[#e0521f]">
                <SubtleSectionDoodle
                  variant="steam"
                  className="w-10 h-7 text-[#e0521f]/65"
                />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Be Our First Featured Review
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-[#181412]">
                Tried Cheela in Faisalabad recently?
              </h3>
              <p className="text-[13.5px] text-[#5c534d] leading-relaxed">
                Share your honest rating and favourite dish using the form alongside — or send your feedback directly to our kitchen on WhatsApp or tag{' '}
                <strong className="text-[#181412]">{RESTAURANT_INFO.instagram}</strong>.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppQuickUrl(
                    'Hi Cheela Fusion! I would love to share feedback on my recent meal.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#b9f8cf]/45 hover:bg-[#b9f8cf]/75 border border-[#86efac] text-xs font-semibold text-[#065f46] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#16a34a]" />
                  <span>Send Feedback on WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="glass-card-static rounded-[24px] p-5 flex flex-col justify-between gap-3 text-left"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-0.5 text-[#e0521f]"
                        aria-label={`Rated ${rev.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-[#e0521f] text-[#e0521f]'
                                : 'text-[rgba(255,255,255,0.58)]'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#5c534d]">
                        {rev.createdAt}
                      </span>
                    </div>
                    <p className="text-[13.5px] text-[#26201d] leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-white/50 text-xs">
                    <p className="font-bold text-[#181412]">{rev.name}</p>
                    <p className="text-[#e0521f] font-semibold mt-0.5">
                      Ordered: {rev.dish}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Clean Interactive Review Submission Form */}
        <div className="lg:col-span-5 glass-card-static rounded-[24px] p-5 sm:p-6 text-left">
          <h3 className="font-display font-bold text-lg text-[#181412] mb-1">
            Leave a Guest Review
          </h3>
          <p className="text-xs text-[#5c534d] mb-4">
            Rate your dish and help fellow Faisalabad food lovers choose.
          </p>

          {submittedNotice && (
            <div className="mb-4 rounded-[10px] bg-[#b9f8cf]/50 border border-[#86efac] px-3.5 py-2.5 text-xs font-semibold text-[#065f46] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
              <span>Thank you! Your review has been published.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="review-name"
                  className="block text-xs font-semibold text-[#26201d] mb-1"
                >
                  Your Name *
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 glass-input text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="review-dish"
                  className="block text-xs font-semibold text-[#26201d] mb-1"
                >
                  Dish Ordered
                </label>
                <select
                  id="review-dish"
                  value={dish}
                  onChange={(e) => setDish(e.target.value)}
                  className="w-full px-3 py-2.5 glass-input text-sm"
                >
                  {menuItems.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#26201d] mb-1.5">
                Your Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    aria-label={`Rate ${starVal} out of 5`}
                    className="w-9 h-9 rounded-[10px] bg-[#f9f4ec] hover:bg-[rgba(255,255,255,0.48)] border border-white/60 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        starVal <= rating
                          ? 'fill-[#e0521f] text-[#e0521f]'
                          : 'text-[#b5987e]'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-[#181412] tabular-nums">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-xs font-semibold text-[#26201d] mb-1"
              >
                Your Experience *
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                maxLength={280}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How were the flavours, freshness, and service?"
                className="w-full px-3.5 py-2.5 glass-input text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              className="btn-primary-gold w-full h-11 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Post Review</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
