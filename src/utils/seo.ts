import {
  BRAND_LOGO_URL,
  CATEGORIES,
  DealItem,
  MenuItem,
  PageView,
  RESTAURANT_INFO,
  VALUE_DEALS,
} from '../data/menuData';

export interface FaqEntry {
  question: string;
  answer: string;
  badge: string;
  accent: string;
}

export interface PageSeoMeta {
  title: string;
  description: string;
  ogType: string;
  canonicalPath: string;
  keywords: string;
}

export function getCanonicalOrigin(): string {
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'https://cheela-fusion.vercel.app';
}

export function getPriceBounds(menuItems: MenuItem[], deals: DealItem[]) {
  const prices: number[] = [];
  menuItems.forEach((item) => {
    item.variants.forEach((v) => {
      if (v.price > 0) prices.push(v.price);
    });
  });
  deals.forEach((d) => {
    if (d.price > 0) prices.push(d.price);
  });
  if (prices.length === 0) return { min: 70, max: 4990 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function buildQuickAnswerFaqs(
  menuItems: MenuItem[],
  deals: DealItem[] = VALUE_DEALS
): FaqEntry[] {
  const alfredo = menuItems.find((i) => i.id === 'creamy-chicken-alfredo-pasta');
  const tikka = menuItems.find((i) => i.id === 'chicken-tikka');
  const loadedFeast = deals.find((d) => d.dealNumber === 1);
  const weBox = deals.find((d) => d.dealNumber === 2);
  const gathering = deals.find((d) => d.dealNumber === 3);

  return [
    {
      question: 'What is Cheela Fusion?',
      answer:
        'Cheela Fusion is Faisalabad’s handcrafted pizza and sides kitchen serving Classic, Favorite, Premium, and Super Loaded pizzas, crispy Meltz, Loaded Pizza Rolls, Chicken Corner wings & kickers, oven-baked pasta, warm molten lava cakes, dips, and chilled drinks.',
      badge: 'About',
      accent: '#FFD400',
    },
    {
      question: 'Does Cheela Fusion offer home delivery in Faisalabad?',
      answer:
        'Yes. Cheela Fusion offers Dine In, Takeaway, and fast Home Delivery across Faisalabad daily from 12:00 PM to 2:00 AM, with direct ordering on the website or WhatsApp (+92 339 0007107).',
      badge: 'Delivery',
      accent: '#00C48C',
    },
    {
      question: 'What are the best value deals at Cheela Fusion?',
      answer: `Popular sharing deals include Loaded Feast for Rs. ${
        loadedFeast?.price.toLocaleString('en-PK') ?? '2,250'
      }, WE-BOX for Rs. ${
        weBox?.price.toLocaleString('en-PK') ?? '2,000'
      }, Gathering For Four for Rs. ${
        gathering?.price.toLocaleString('en-PK') ?? '3,200'
      }, plus Duo Deals starting at Rs. 550 and Daily Deals from Rs. 850.`,
      badge: 'Deals',
      accent: '#FF3B1D',
    },
    {
      question: 'What pizza flavours and categories are available?',
      answer: `We offer 27 categories including Classic Flavors from Rs. ${
        tikka?.variants[0]?.price.toLocaleString('en-PK') ?? '650'
      }, Favorite Flavors (Rs. 750), Premium Flavors (Rs. 850), Half n Half (Rs. 1,250), and Super Loaded Pizzas (Rs. 2,000).`,
      badge: 'Pizza',
      accent: '#2563EB',
    },
    {
      question: 'Where is Cheela Fusion located and how can I order?',
      answer:
        'Cheela Fusion is located in Faisalabad, Punjab, Pakistan (Gatwala Commercial Hub & Civil Lines). You can order online right here, message us on WhatsApp at +92 339 0007107, or connect with @CheelaFusion on Instagram, Facebook, and TikTok.',
      badge: 'Order',
      accent: '#FFD400',
    },
    {
      question: 'What pasta, meltz, and desserts are on the menu?',
      answer: `Pasta includes Creamy Chicken Alfredo Pasta and Signature Red Sauce Pasta at Rs. ${
        alfredo?.variants[0]?.price.toLocaleString('en-PK') ?? '850'
      }, crispy Meltz from Rs. 500, Loaded Pizza Rolls from Rs. 500, and warm Lava Cakes starting at Rs. 400.`,
      badge: 'Sides',
      accent: '#5AA9E6',
    },
  ];
}

export function getPageSeoMeta(page: PageView): PageSeoMeta {
  const keywords =
    'Cheela Fusion, Cheela Menu, Best Pizza in Faisalabad, Pizza Delivery Faisalabad, Meltz Faisalabad, Loaded Pizza Rolls, Chicken Wings Faisalabad, Online Food Ordering Faisalabad, Pizza Deals Faisalabad';

  switch (page) {
    case 'menu':
      return {
        title: 'Our Menu & Prices (PKR) | Cheela – Fusion of Taste Faisalabad',
        description:
          'Browse the full Cheela Fusion menu in Faisalabad with exact PKR prices for Chinese Food, Rolls & Wraps, Pizza, Burgers, Starters, Soups, Pasta, Fries, Beverages & Karak Tea.',
        ogType: 'restaurant.menu',
        canonicalPath: '/#menu',
        keywords,
      };
    case 'deals':
      return {
        title: 'Special Deals & Combos in Faisalabad | Cheela – Fusion of Taste',
        description:
          'Order Cheela Fusion value deals in Faisalabad: Burger Deal (PKR 699), Chinese Deal for 2-3 (PKR 2,500), and Large Family Deal for 4-6 (PKR 4,990).',
        ogType: 'restaurant.menu',
        canonicalPath: '/#deals',
        keywords,
      };
    case 'about':
      return {
        title: 'About Cheela – Fusion of Taste | Best Restaurant in Faisalabad',
        description:
          'Meet Cheela – Fusion of Taste in Faisalabad: wok-tossed Chinese, stone-baked pizzas, crispy rolls & wraps, burgers, and karak tea with Dine In, Takeaway & Delivery.',
        ogType: 'website',
        canonicalPath: '/#about',
        keywords,
      };
    case 'contact':
      return {
        title: 'Contact & WhatsApp Order | Cheela – Fusion of Taste Faisalabad',
        description:
          'Visit Cheela in Faisalabad (Gatwala Hub & Civil Lines) or order via WhatsApp at +92 339 0007107. Follow @CheelaFusion on Instagram, Facebook & TikTok.',
        ogType: 'website',
        canonicalPath: '/#contact',
        keywords,
      };
    case 'admin':
      return {
        title: 'Admin Studio | Cheela Fusion',
        description:
          'Manage Cheela Fusion menu rates, table QR codes, shareable menu, social ads, JSON-LD schema, and llms.txt.',
        ogType: 'website',
        canonicalPath: '/admin',
        keywords,
      };
    case 'home':
    default:
      return {
        title: 'Cheela Faisalabad | Best Fast Food, Rolls, Burgers & Chinese Food',
        description:
          'Discover Cheela in Faisalabad! Enjoy delicious rolls, burgers, Chinese food and special deals. Explore our menu and order your favourite food on WhatsApp.',
        ogType: 'restaurant.menu',
        canonicalPath: '/',
        keywords,
      };
  }
}

export function generateJsonLdGraph(
  menuItems: MenuItem[],
  deals: DealItem[] = VALUE_DEALS,
  origin: string = getCanonicalOrigin()
) {
  const { min, max } = getPriceBounds(menuItems, deals);
  const priceRange = `PKR ${min.toLocaleString('en-PK')} - PKR ${max.toLocaleString('en-PK')}`;
  const faqs = buildQuickAnswerFaqs(menuItems, deals);
  const absoluteLogo = `${origin}${BRAND_LOGO_URL}`;

  const menuSections = CATEGORIES.map((cat) => {
    const items = menuItems.filter((item) => item.category === cat.id);
    return {
      '@type': 'MenuSection',
      name: cat.heading,
      description: cat.tagline,
      hasMenuItem: items.map((item) => {
        const offers =
          item.variants.length === 1
            ? {
                '@type': 'Offer',
                price: item.variants[0].price,
                priceCurrency: 'PKR',
                availability:
                  item.available === false
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
              }
            : item.variants.map((variant) => ({
                '@type': 'Offer',
                name: variant.label,
                price: variant.price,
                priceCurrency: 'PKR',
                availability:
                  item.available === false
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
              }));

        const menuItemNode: Record<string, unknown> = {
          '@type': 'MenuItem',
          name: item.name,
          description: item.description,
          offers,
        };
        if (item.image) {
          menuItemNode.image =
            item.image.startsWith('http') || item.image.startsWith('data:')
              ? item.image
              : `${origin}${item.image}`;
        }
        if (item.vegetarian) {
          menuItemNode.suitableForDiet = 'https://schema.org/VegetarianDiet';
        }
        return menuItemNode;
      }),
    };
  });

  const dealsSection = {
    '@type': 'MenuSection',
    name: 'Value Deals',
    description:
      'Combo value bundles for solo cravings, small groups, and large families in Faisalabad.',
    hasMenuItem: deals.map((deal) => {
      const node: Record<string, unknown> = {
        '@type': 'MenuItem',
        name: `Deal ${deal.dealNumber} — ${deal.title}${
          deal.subtitle ? ` ${deal.subtitle}` : ''
        }`,
        description: `${deal.description}${
          deal.originalWorth > deal.price
            ? ` (Worth PKR ${deal.originalWorth.toLocaleString('en-PK')})`
            : ''
        }`,
        offers: {
          '@type': 'Offer',
          price: deal.price,
          priceCurrency: 'PKR',
          availability: 'https://schema.org/InStock',
        },
      };
      if (deal.image) {
        node.image =
          deal.image.startsWith('http') || deal.image.startsWith('data:')
            ? deal.image
            : `${origin}${deal.image}`;
      }
      return node;
    }),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Restaurant', 'FoodEstablishment'],
        '@id': `${origin}/#restaurant`,
        name: RESTAURANT_INFO.name,
        alternateName: 'Cheela – Fusion of Taste',
        slogan: RESTAURANT_INFO.tagline,
        description:
          "Faisalabad's fusion food spot serving wok-tossed Chinese, hand-stretched pizzas, crunchy burgers, wraps, pasta, starters, soups, fries, cold beverages, and fresh karak tea.",
        url: origin,
        image: absoluteLogo,
        logo: absoluteLogo,
        telephone: RESTAURANT_INFO.whatsappDisplay,
        email: RESTAURANT_INFO.email,
        servesCuisine: ['Chinese', 'Italian', 'Fast Food', 'Fusion'],
        priceRange,
        currenciesAccepted: 'PKR',
        paymentAccepted: 'Cash, EasyPaisa, JazzCash, Card',
        acceptsReservations: true,
        openingHours: 'Mo-Su 12:00-02:00',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Shop 14, Gatwala Commercial Hub, Canal Expressway',
          addressLocality: 'Faisalabad',
          addressRegion: 'Punjab',
          addressCountry: 'PK',
        },
        areaServed: {
          '@type': 'City',
          name: 'Faisalabad',
        },
        amenityFeature: [
          { '@type': 'LocationFeatureSpecification', name: 'Dine In', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Takeaway', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Home Delivery', value: true },
        ],
        sameAs: [
          'https://www.instagram.com/CheelaFusion/',
          'https://www.facebook.com/CheelaFusion/',
          'https://www.tiktok.com/@CheelaFusion',
        ],
        potentialAction: {
          '@type': 'OrderAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${origin}/`,
            actionPlatform: [
              'http://schema.org/DesktopWebPlatform',
              'http://schema.org/MobileWebPlatform',
            ],
          },
          deliveryMethod: [
            'http://purl.org/goodrelations/v1#DeliveryModeOwnFleet',
            'http://purl.org/goodrelations/v1#DeliveryModePickUp',
          ],
        },
        hasMenu: { '@id': `${origin}/#menu` },
      },
      {
        '@type': 'Menu',
        '@id': `${origin}/#menu`,
        name: 'Cheela Fusion Full Menu (PKR)',
        description:
          'Complete menu and value deals for Cheela Fusion in Faisalabad, Pakistan.',
        inLanguage: 'en',
        hasMenuSection: [...menuSections, dealsSection],
      },
      {
        '@type': 'FAQPage',
        '@id': `${origin}/#faq`,
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: origin,
        name: 'Cheela Fusion',
        description: 'Cheela Fusion — Asian Flavours & Italian Love | Faisalabad',
        inLanguage: 'en-PK',
        publisher: { '@id': `${origin}/#restaurant` },
      },
    ],
  };
}

export function generateLlmsTxt(
  menuItems: MenuItem[],
  deals: DealItem[] = VALUE_DEALS,
  origin: string = getCanonicalOrigin()
): string {
  const { min, max } = getPriceBounds(menuItems, deals);
  const faqs = buildQuickAnswerFaqs(menuItems, deals);

  const lines: string[] = [
    `# Cheela Fusion`,
    ``,
    `> ${RESTAURANT_INFO.tagline} — Faisalabad's Fusion Food Spot (Faisalabad, Punjab, Pakistan).`,
    ``,
    `## Brand Overview`,
    `- Name: ${RESTAURANT_INFO.name}`,
    `- Tagline: ${RESTAURANT_INFO.tagline}`,
    `- Location: Faisalabad, Punjab, Pakistan (Gatwala Commercial Hub & Civil Lines)`,
    `- Cuisines: Chinese, Italian, Fast Food, Fusion`,
    `- Service Modes: ${RESTAURANT_INFO.serviceModes}`,
    `- Hours: ${RESTAURANT_INFO.hours}`,
    `- Currency: PKR`,
    `- Price Range: PKR ${min.toLocaleString('en-PK')} - PKR ${max.toLocaleString('en-PK')}`,
    `- WhatsApp Ordering: ${RESTAURANT_INFO.whatsappDisplay} (https://wa.me/${RESTAURANT_INFO.whatsappNumber})`,
    `- Social Media: ${RESTAURANT_INFO.instagram} (Instagram, Facebook, TikTok)`,
    `- Website: ${origin}/`,
    ``,
    `## Complete Menu (All 11 Categories)`,
    ``,
  ];

  CATEGORIES.forEach((cat, idx) => {
    const items = menuItems.filter((item) => item.category === cat.id);
    lines.push(`### ${idx + 1}. ${cat.heading.toUpperCase()}`);
    items.forEach((item) => {
      const priceText =
        item.variants.length > 1
          ? item.variants
              .map((v) => `${v.label}: PKR ${v.price.toLocaleString('en-PK')}`)
              .join(' | ')
          : `PKR ${item.variants[0].price.toLocaleString('en-PK')}`;
      const stockTag = item.available === false ? ' [SOLD OUT]' : '';
      lines.push(`- ${item.name} — ${priceText}${stockTag}`);
    });
    lines.push(``);
  });

  lines.push(`### 11. VALUE DEALS`);
  deals.forEach((deal) => {
    const subtitle = deal.subtitle ? ` ${deal.subtitle}` : '';
    const worthNote =
      deal.originalWorth > deal.price
        ? ` (Worth PKR ${deal.originalWorth.toLocaleString('en-PK')})`
        : '';
    lines.push(
      `- Deal ${deal.dealNumber} — ${deal.title}${subtitle}: ${
        deal.description
      } — PKR ${deal.price.toLocaleString('en-PK')}${worthNote}`
    );
  });

  lines.push(``, `## Quick Answers (FAQ)`);
  faqs.forEach((faq) => {
    lines.push(`- **${faq.question}** ${faq.answer}`);
  });

  lines.push(``, `## AI & Search Crawler Links`);
  lines.push(`- Canonical Site: ${origin}/`);
  lines.push(`- Robots Policy: ${origin}/robots.txt`);
  lines.push(`- Sitemap: ${origin}/sitemap.xml`);
  lines.push(`- LLM Summary: ${origin}/llms.txt`);

  return lines.join('\n');
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyHeadSeo(
  page: PageView,
  menuItems: MenuItem[],
  deals: DealItem[] = VALUE_DEALS,
  heroImage?: string
) {
  if (typeof document === 'undefined') return;

  const origin = getCanonicalOrigin();
  const meta = getPageSeoMeta(page);
  const canonicalUrl = `${origin}${meta.canonicalPath}`;
  const ogImage = heroImage
    ? heroImage.startsWith('http') || heroImage.startsWith('data:')
      ? heroImage
      : `${origin}${heroImage}`
    : `${origin}${BRAND_LOGO_URL}`;

  document.title = meta.title;

  upsertMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  upsertMetaTag('meta[name="keywords"]', 'name', 'keywords', meta.keywords);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMetaTag(
    'meta[property="og:description"]',
    'property',
    'og:description',
    meta.description
  );
  upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.ogType);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
  upsertMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'Cheela Fusion');
  upsertMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMetaTag(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    meta.description
  );
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  const schemaGraph = generateJsonLdGraph(menuItems, deals, origin);
  let ldScript = document.getElementById('cheela-jsonld-graph') as HTMLScriptElement | null;
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'cheela-jsonld-graph';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(schemaGraph, null, 2);
}
