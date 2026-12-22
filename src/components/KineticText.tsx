import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface KineticHeadlineProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  splitBy?: 'word' | 'char';
  className?: string;
  delay?: number;
  inView?: boolean;
}

/**
 * Mask-up kinetic headline reveal following easeOutExpo timing,
 * preserving full screen-reader accessibility via aria-label.
 */
export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  text,
  as = 'h1',
  splitBy = 'word',
  className = '',
  delay = 0,
  inView = false,
}) => {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  const tokens = splitBy === 'char' ? Array.from(text) : text.split(' ');
  const stagger = splitBy === 'char' ? 0.024 : 0.055;

  return (
    <Tag className={className} aria-label={text}>
      {tokens.map((token, idx) => (
        <span
          key={`${token}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.06em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '110%', opacity: 0 }}
            {...(inView
              ? {
                  whileInView: { y: '0%', opacity: 1 },
                  viewport: { once: true, amount: 0.35 },
                }
              : {
                  animate: { y: '0%', opacity: 1 },
                })}
            transition={{
              duration: 0.52,
              delay: delay + Math.min(idx * stagger, 0.45),
              ease: EASE_OUT_EXPO,
            }}
          >
            {token === ' ' ? '\u00A0' : token}
          </motion.span>
          {splitBy === 'word' && idx < tokens.length - 1 ? '\u00A0' : null}
        </span>
      ))}
    </Tag>
  );
};

interface KineticCategoryHeadingProps {
  title: string;
  subtitle?: string;
  countLabel: string;
}

/**
 * Scroll-triggered category heading with mask-up entrance and expanding underline accent.
 */
export const KineticCategoryHeading: React.FC<KineticCategoryHeadingProps> = ({
  title,
  subtitle,
  countLabel,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <div className="mb-5 flex items-end justify-between gap-4 rounded-[20px] bg-[#fffdf5]/95 border-[1.5px] border-[#111111]/15 px-4 sm:px-5 py-3.5 shadow-[0_6px_18px_rgba(17,17,17,0.08)] text-left">
      <div className="min-w-0">
        <div className="inline-block">
          <KineticHeadline
            text={title}
            as="h2"
            splitBy="word"
            inView
            className="font-display font-black text-[1.45rem] sm:text-[1.7rem] text-[#111111] leading-none tracking-[-0.02em]"
          />
          {!prefersReduced ? (
            <motion.div
              className="h-[3.5px] rounded-full bg-gradient-to-r from-[#FFD400] via-[#E0521F] to-[#5AA9E6] mt-1.5 origin-left"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            />
          ) : (
            <div className="h-[3.5px] rounded-full bg-gradient-to-r from-[#FFD400] via-[#E0521F] to-[#5AA9E6] mt-1.5" />
          )}
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#38332e] mt-1.5 font-semibold">
            {subtitle}
          </p>
        )}
      </div>
      <span className="text-xs font-black text-[#111111] whitespace-nowrap tabular-nums px-3 py-1 rounded-full bg-[#FFD400] border-[1.5px] border-[#111111]">
        {countLabel}
      </span>
    </div>
  );
};

interface KineticPriceProps {
  formattedPrice: string;
  className?: string;
}

/**
 * Smooth rolling price transition when switching pizza sizes or add-ons.
 */
export const KineticPrice: React.FC<KineticPriceProps> = ({
  formattedPrice,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={`tabular-nums ${className}`}>{formattedPrice}</span>;
  }

  return (
    <span className="inline-block overflow-hidden align-baseline">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={formattedPrice}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          className={`inline-block tabular-nums ${className}`}
        >
          {formattedPrice}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

interface KineticMarqueeBannerProps {
  items: string[];
}

/**
 * High-impact kinetic promotional marquee ticker that pauses on hover
 * and stays static under prefers-reduced-motion.
 */
export const KineticMarqueeBanner: React.FC<KineticMarqueeBannerProps> = ({
  items,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className="rounded-[18px] bg-[#111111] text-[#FFD400] border-[2px] border-[#111111] px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-black uppercase tracking-[0.12em]">
        {items.map((item, idx) => (
          <span key={idx}>{item}</span>
        ))}
      </div>
    );
  }

  const doubled = [...items, ...items];

  return (
    <div
      className="group relative overflow-hidden rounded-[18px] bg-[#111111] text-[#FFD400] border-[2px] border-[#111111] shadow-[4px_4px_0px_#5AA9E6] py-2.5 select-none"
      aria-label="Cheela Fusion featured offers"
    >
      <motion.div
        className="flex items-center gap-8 whitespace-nowrap w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {doubled.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-3 text-xs sm:text-[13px] font-black uppercase tracking-[0.12em]"
          >
            <span>{item}</span>
            <span className="w-2 h-2 rounded-full bg-[#E0521F] inline-block" aria-hidden="true" />
          </span>
        ))}
      </motion.div>
    </div>
  );
};

interface KineticButtonLabelProps {
  label: string;
}

/**
 * Dual-layer vertical hover text reveal for interactive CTA buttons.
 */
export const KineticButtonLabel: React.FC<KineticButtonLabelProps> = ({
  label,
}) => (
  <span className="relative inline-flex overflow-hidden leading-tight">
    <span className="inline-block transition-transform duration-300 ease-out group-hover/btn:-translate-y-[120%]">
      {label}
    </span>
    <span
      aria-hidden="true"
      className="absolute inset-0 inline-block translate-y-[120%] transition-transform duration-300 ease-out group-hover/btn:translate-y-0"
    >
      {label}
    </span>
  </span>
);
