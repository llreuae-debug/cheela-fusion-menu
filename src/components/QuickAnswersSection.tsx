import React, { useMemo } from 'react';
import { HelpCircle, MessageCircle, ArrowUp } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_COVER_PHOTOS,
  MenuItem,
  PHOTO_ASSETS,
  RESTAURANT_INFO,
  VALUE_DEALS,
} from '../data/menuData';
import { buildQuickAnswerFaqs } from '../utils/seo';
import { buildWhatsAppQuickUrl, formatPKR } from '../utils/whatsapp';

interface QuickAnswersSectionProps {
  menuItems: MenuItem[];
  onOrderNow?: () => void;
}

export const QuickAnswersSection: React.FC<QuickAnswersSectionProps> = ({
  menuItems,
  onOrderNow,
}) => {
  const faqs = useMemo(
    () => buildQuickAnswerFaqs(menuItems, VALUE_DEALS),
    [menuItems]
  );

  return (
    <div className="mt-14 pt-12 border-t-2 border-[#111111]/12 space-y-12">
      {/* 1. Frosted Glass Visual Complete Menu & Prices Directory (with Real Photos!) */}
      <section
        aria-labelledby="complete-rate-card-heading"
        className="relative rounded-[28px] sm:rounded-[34px] p-5 sm:p-8 lg:p-10 overflow-hidden border-[2px] border-[#111111] shadow-[7px_8px_0px_#111111]"
        style={{
          background:
            'radial-gradient(circle at 12% 18%, rgba(255, 212, 0, 0.85) 0%, transparent 48%), radial-gradient(circle at 88% 22%, rgba(90, 169, 230, 0.88) 0%, transparent 50%), radial-gradient(circle at 50% 88%, rgba(224, 82, 31, 0.45) 0%, transparent 55%), linear-gradient(135deg, #fff6cc 0%, #e6f3fc 52%, #fbe6d8 100%)',
        }}
      >
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 mb-7">
          <div className="space-y-1.5 text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-[#111111] text-[#FFD400] text-[10.5px] font-black uppercase tracking-[0.14em]">
              At-a-Glance Menu Directory
            </span>
            <h2
              id="complete-rate-card-heading"
              className="font-black uppercase text-[1.75rem] sm:text-[2.25rem] leading-[1.04] text-[#111111]"
            >
              Complete Menu &amp; Prices{' '}
              <span className="text-[#E0521F]">(Rs.)</span>
            </h2>
            <p className="text-[13px] font-semibold text-[#111111]/80">
              {RESTAURANT_INFO.locationTag} · {RESTAURANT_INFO.serviceModes} ·{' '}
              {RESTAURANT_INFO.hours}
            </p>
          </div>
          {onOrderNow && (
            <button
              type="button"
              onClick={onOrderNow}
              className="btn-yellow-pop h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide cursor-pointer whitespace-nowrap"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Back to Ordering</span>
            </button>
          )}
        </div>

        {/* Balanced 3-Column Frosted Glass Grid with Real Food Images */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {CATEGORIES.map((cat) => {
            const items = menuItems.filter((i) => i.category === cat.id);
            if (items.length === 0) return null;
            const cover = CATEGORY_COVER_PHOTOS[cat.id];
            return (
              <div
                key={cat.id}
                className="glass-directory-card flex flex-col h-full text-left"
              >
                {/* Category Hero Photo Banner */}
                <div className="relative h-32 w-full overflow-hidden border-b border-white/40 bg-[#111111]">
                  <img
                    src={cover}
                    alt={`Cheela ${cat.heading} in Faisalabad`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <h3 className="font-black text-[1.2rem] leading-none text-[#ffffff] drop-shadow-sm">
                      {cat.heading}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFD400] text-[#111111] text-[10px] font-black uppercase tabular-nums shrink-0">
                      {items.length} {items.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                </div>

                {/* Items with Crisp Real Mini Photos */}
                <ul className="p-4 divide-y divide-[#111111]/12 text-[13px] flex-1">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5 ${
                        item.available === false ? 'opacity-45 line-through' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="w-10 h-10 rounded-[10px] object-cover border border-white/80 shadow-xs shrink-0 bg-[#f4efe9]"
                          />
                        )}
                        <span className="font-bold text-[#111111] leading-snug text-[13px] truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-extrabold text-[#111111] tabular-nums text-right text-[11.5px] leading-tight shrink-0 max-w-[130px]">
                        {item.variants.length > 1
                          ? item.variants
                              .map(
                                (v) =>
                                  `${v.shortLabel || v.label} ${v.price.toLocaleString('en-PK')}`
                              )
                              .join(' / ')
                          : formatPKR(item.variants[0].price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {/* Special Deals Wide Frosted Card (fills row cleanly!) */}
          <div className="glass-directory-card sm:col-span-2 xl:col-span-2 flex flex-col h-full text-left">
            <div className="relative h-32 w-full overflow-hidden border-b border-white/40 bg-[#111111]">
              <img
                src={PHOTO_ASSETS.deal_family}
                alt="Cheela Fusion Special Deals"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#111111]/82 via-[#111111]/30 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                <h3 className="font-black text-[1.3rem] leading-none text-[#FFD400] drop-shadow-sm">
                  Special Deals &amp; Combos
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E0521F] text-[#ffffff] text-[10px] font-black uppercase shrink-0">
                  {VALUE_DEALS.length} combos
                </span>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3.5 flex-1">
              {VALUE_DEALS.map((deal) => (
                <div
                  key={deal.id}
                  className="rounded-[16px] bg-white/55 border border-white/75 p-3.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-black text-[13px] text-[#111111] leading-snug">
                        Deal {deal.dealNumber}: {deal.title}
                      </span>
                    </div>
                    <p className="text-[11.5px] font-medium text-[#2c2521] mt-1 leading-snug">
                      {deal.description}
                    </p>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[#111111]/10">
                    <span className="font-black text-[15px] text-[#111111] tabular-nums">
                      {formatPKR(deal.price)}
                    </span>
                    {deal.originalWorth > deal.price && (
                      <span className="text-[11px] font-bold text-[#15803d] tabular-nums">
                        Worth {formatPKR(deal.originalWorth)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Answers FAQ Section */}
      <section
        id="quick-answers"
        aria-labelledby="quick-answers-heading"
        className="space-y-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-[#5AA9E6] text-[#111111] border-[1.5px] border-[#111111] text-[10.5px] font-black uppercase tracking-[0.14em]">
              Frequently Asked Questions
            </span>
            <h2
              id="quick-answers-heading"
              className="font-black uppercase text-[1.75rem] sm:text-[2.15rem] leading-tight text-[#111111]"
            >
              Quick Answers About Cheela
            </h2>
            <p className="text-[13.5px] font-medium text-[#38332e] max-w-2xl">
              Helpful details on our Faisalabad branches, delivery coverage,
              pizza sizes, deals, and WhatsApp ordering.
            </p>
          </div>

          <a
            href={buildWhatsAppQuickUrl(
              'Hi Cheela Fusion! I have a quick question about the menu.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-green text-xs font-black uppercase tracking-wide px-5 min-h-[42px] rounded-full inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Ask on WhatsApp</span>
          </a>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq, idx) => (
            <div
              key={faq.question}
              className={`glass-card-static rounded-[20px] p-5 flex flex-col gap-2 text-left ${
                idx === faqs.length - 1 ? 'md:col-span-2' : ''
              }`}
            >
              <dt className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-[1.02rem] leading-snug text-[#111111] flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-[#E0521F] shrink-0 mt-1" />
                  <span>{faq.question}</span>
                </h3>
                <span className="shrink-0 text-[10px] font-black uppercase tracking-[0.12em] text-[#2176b8] pt-1">
                  {faq.badge}
                </span>
              </dt>
              <dd className="text-[13px] font-medium text-[#38332e] leading-relaxed">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
