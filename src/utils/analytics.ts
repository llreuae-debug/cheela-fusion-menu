/**
 * Lightweight Google Analytics 4 (GA4) & Google Search Console (GSC) readiness helper.
 * Activates automatically when VITE_GA_MEASUREMENT_ID or VITE_GSC_VERIFICATION is set
 * in Vercel / Netlify environment variables; safely no-ops otherwise.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaInitialized = false;

export function initAnalyticsAndVerification(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Optional Google Search Console meta tag injection from env
  const gscToken = (import.meta.env.VITE_GSC_VERIFICATION as string | undefined)?.trim();
  if (gscToken) {
    let meta = document.head.querySelector(
      'meta[name="google-site-verification"]'
    ) as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'google-site-verification';
      document.head.appendChild(meta);
    }
    meta.content = gscToken;
  }

  // Optional Google Analytics 4 initialization
  const measurementId = (
    import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined
  )?.trim();
  if (!measurementId || gaInitialized) return;
  gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
    measurementId
  )}`;
  document.head.appendChild(script);
}

export function trackPageView(path: string, title: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: window.location.href,
  });
}

export function trackEcommerceEvent(
  eventName: 'add_to_cart' | 'begin_checkout' | 'purchase',
  params: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, {
    currency: 'PKR',
    ...params,
  });
}
