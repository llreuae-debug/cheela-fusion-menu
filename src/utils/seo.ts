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
      question: 'Where is CHEELA located?',
      answer:
        'Cheela Fusion operates two locations in Faisalabad, Punjab, Pakistan: Gatwala Hub (Main Sheikhupura Road, Gatwala Commercial Hub) and Civil Lines (Near Sitara Tower, Club Road, Civil Lines).',
      badge: 'Location',
      accent: '#FFD400',
    },
    {
      question: 'What food does CHEELA serve?',
      answer:
        'Cheela Fusion serves 27 categories and 133 items including Classic, Favorite, Premium, Half n Half, and Super Loaded pizzas, crispy folded Meltz, Loaded Pizza Rolls, oven-baked pasta, Chicken Corner wings & kickers, crinkle fries, garlic breads, molten lava cakes, dips, and chilled drinks.',
      badge: 'Menu',
      accent: '#2563EB',
    },
    {
      question: "What are CHEELA's menu prices?",
      answer: `Menu prices range from Rs. 25 for condiment sachets and dips, Rs. 500 for Meltz and Loaded Pizza Rolls, Rs. ${
        tikka?.variants[0]?.price.toLocaleString('en-PK') ?? '650'
      } for Classic Pizzas, Rs. ${
        alfredo?.variants[0]?.price.toLocaleString('en-PK') ?? '850'
      } for oven-baked Pasta, and sharing deals like WE-BOX (Rs. ${
        weBox?.price.toLocaleString('en-PK') ?? '2,000'
      }), Loaded Feast (Rs. ${
        loadedFeast?.price.toLocaleString('en-PK') ?? '2,250'
      }), and Gathering For Four (Rs. ${
        gathering?.price.toLocaleString('en-PK') ?? '3,200'
      }).`,
      badge: 'Prices',
      accent: '#FF3B1D',
    },
    {
      question: 'Does CHEELA offer home delivery?',
      answer:
        'Yes. Cheela Fusion offers Dine In, Takeaway, and fast Home Delivery across Faisalabad (estimated 25–40 minutes depending on branch coverage) with a standard Rs. 100 delivery fee.',
      badge: 'Delivery',
      accent: '#00C48C',
    },
    {
      question: 'How can customers order through WhatsApp?',
      answer:
        'Add your favourite pizzas, Meltz, sides, or deals to your cart on https://cheela-fusion.vercel.app/ and tap WhatsApp Order to send an itemized order directly to +92 339 0007107 — or message us directly on WhatsApp.',
      badge: 'WhatsApp',
      accent: '#16A34A',
    },
    {
      question: "What are the restaurant's opening hours?",
      answer:
        'Cheela Fusion is open daily from 12:00 PM to 2:00 AM (Monday through Sunday) for Dine In, Takeaway, and Home Delivery across Faisalabad.',
      badge: 'Hours',
      accent: '#5AA9E6',
    },
  ];
}

export function getPageSeoMeta(page: PageView): PageSeoMeta {
  const keywords =
    'Cheela Fusion, Cheela Faisalabad, Best Restaurant in Faisalabad, Pizza in Faisalabad, Food Delivery in Faisalabad, Restaurant near Gatwala Hub, Restaurant near Civil Lines Faisalabad, Meltz Faisalabad, Loaded Pizza Rolls, Chicken Wings Faisalabad, Pizza Deals Faisalabad';

  switch (page) {
    case 'menu':
      return {
        title: 'Full Menu & Prices (Rs.) | Cheela – Fusion of Taste Faisalabad',
        description:
          'Browse all 27 categories and 133 items on the Cheela Fusion menu in Faisalabad: handcrafted pizzas from Rs. 650, crispy Meltz from Rs. 500, Loaded Pizza Rolls, oven-baked pasta (Rs. 850), wings, desserts, dips & drinks.',
        ogType: 'restaurant.menu',
        canonicalPath: '/menu',
        keywords,
      };
    case 'deals':
      return {
        title: 'Special Deals & Combo Offers in Faisalabad | Cheela Fusion',
        description:
          'Order Cheela Fusion value combos in Faisalabad: Duo Deals from Rs. 550, WE-BOX (Rs. 2,000), Loaded Feast (Rs. 2,250), and Gathering For Four (Rs. 3,200).',
        ogType: 'restaurant.menu',
        canonicalPath: '/deals',
        keywords,
      };
    case 'about':
      return {
        title: 'About Cheela – Fusion of Taste | Faisalabad Pizza & Sides Kitchen',
        description:
          'Discover Cheela – Fusion of Taste in Faisalabad (Gatwala Commercial Hub & Civil Lines): stone-baked pizzas, crispy Meltz, loaded rolls, oven-baked pasta & wings for Dine In, Takeaway & Home Delivery.',
        ogType: 'website',
        canonicalPath: '/about',
        keywords,
      };
    case 'contact':
      return {
        title: 'Contact, Branches & WhatsApp Order | Cheela Fusion Faisalabad',
        description:
          'Visit Cheela Fusion near Gatwala Commercial Hub or Civil Lines Faisalabad, or order directly on WhatsApp (+92 339 0007107) daily from 12:00 PM to 2:00 AM.',
        ogType: 'website',
        canonicalPath: '/contact',
        keywords,
      };
    case 'admin':
      return {
        title: 'Admin Studio | Cheela Fusion',
        description:
          'Manage Cheela Fusion menu rates, table QR codes, shareable menu, social ad campaigns, and live preview.',
        ogType: 'website',
        canonicalPath: '/admin',
        keywords,
      };
    case 'home':
    default:
      return {
        title: 'Cheela – Fusion of Taste | Best Pizza, Meltz & Food Delivery in Faisalabad',
        description:
          'Explore Cheela – Fusion of Taste in Faisalabad! Handcrafted pizzas, crispy Meltz, loaded pizza rolls, oven-baked pasta, wings, molten lava cakes & value deals. Order online or on WhatsApp (+92 339 0007107).',
        ogType: 'restaurant.menu',
        canonicalPath: '/',
        keywords,
      };
  }
}

export function generateJsonLdGraph(
  menuItems: MenuItem[],
  deals: DealItem[] = VALUE_DEALS,
  origin: string = getCanonicalOrigin(),
  activePage: PageView = 'home'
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
        '@type': ['Restaurant', 'FoodEstablishment', 'LocalBusiness'],
        '@id': `${origin}/#restaurant`,
        name: RESTAURANT_INFO.name,
        alternateName: 'Cheela – Fusion of Taste',
        slogan: RESTAURANT_INFO.tagline,
        description:
          "Faisalabad's handcrafted pizza and sides kitchen serving Classic, Favorite, Premium, and Super Loaded pizzas, crispy Meltz, Loaded Pizza Rolls, oven-baked pasta, glazed wings, fries, warm lava cakes, dips, and chilled drinks.",
        url: origin,
        image: absoluteLogo,
        logo: absoluteLogo,
        telephone: RESTAURANT_INFO.whatsappDisplay,
        email: RESTAURANT_INFO.email,
        servesCuisine: ['Pizza', 'Italian', 'Fast Food', 'Fusion'],
        priceRange,
        currenciesAccepted: 'PKR',
        paymentAccepted: 'Cash, EasyPaisa, JazzCash, Card',
        acceptsReservations: true,
        openingHours: 'Mo-Su 12:00-02:00',
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '12:00',
            closes: '02:00',
          },
        ],
        address: {
          '@type': 'PostalAddress',
          streetAddress: RESTAURANT_INFO.branches[0].address,
          addressLocality: 'Faisalabad',
          addressRegion: 'Punjab',
          addressCountry: 'PK',
        },
        department: RESTAURANT_INFO.branches.map((branch) => ({
          '@type': 'Restaurant',
          name: `Cheela Fusion — ${branch.shortName}`,
          telephone: branch.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: branch.address,
            addressLocality: 'Faisalabad',
            addressRegion: 'Punjab',
            addressCountry: 'PK',
          },
        })),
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
        description: `Cheela Fusion — ${RESTAURANT_INFO.tagline} | Faisalabad`,
        inLanguage: 'en-PK',
        publisher: { '@id': `${origin}/#restaurant` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${origin}/#breadcrumb`,
        itemListElement:
          activePage === 'home'
            ? [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` }]
            : [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name:
                    activePage === 'menu'
                      ? 'Full Menu'
                      : activePage === 'deals'
                      ? 'Special Deals'
                      : activePage === 'about'
                      ? 'About Cheela'
                      : activePage === 'contact'
                      ? 'Contact & Branches'
                      : 'Admin',
                  item: `${origin}${getPageSeoMeta(activePage).canonicalPath}`,
                },
              ],
      },
      ...deals.map((deal) => ({
        '@type': 'Product',
        name: `${deal.title}${deal.subtitle ? ` — ${deal.subtitle}` : ''}`,
        description: deal.description,
        brand: { '@type': 'Brand', name: 'Cheela Fusion' },
        image: deal.image
          ? deal.image.startsWith('http') || deal.image.startsWith('data:')
            ? deal.image
            : `${origin}${deal.image}`
          : absoluteLogo,
        offers: {
          '@type': 'Offer',
          price: deal.price,
          priceCurrency: 'PKR',
          availability: 'https://schema.org/InStock',
          url: `${origin}/deals`,
        },
      })),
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
    `- Cuisines: Pizza, Italian, Fast Food, Fusion`,
    `- Service Modes: ${RESTAURANT_INFO.serviceModes}`,
    `- Hours: ${RESTAURANT_INFO.hours}`,
    `- Currency: PKR`,
    `- Price Range: PKR ${min.toLocaleString('en-PK')} - PKR ${max.toLocaleString('en-PK')}`,
    `- WhatsApp Ordering: ${RESTAURANT_INFO.whatsappDisplay} (https://wa.me/${RESTAURANT_INFO.whatsappNumber})`,
    `- Social Media: ${RESTAURANT_INFO.instagram} (Instagram, Facebook, TikTok)`,
    `- Website: ${origin}/`,
    ``,
    `## Complete Menu (All ${CATEGORIES.length} Categories · ${menuItems.length} Items)`,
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

  lines.push(`### FEATURED VALUE DEALS`);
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

  upsertMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    page === 'admin'
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1'
  );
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

  const schemaGraph = generateJsonLdGraph(menuItems, deals, origin, page);
  let ldScript = document.getElementById('cheela-jsonld-graph') as HTMLScriptElement | null;
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'cheela-jsonld-graph';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(schemaGraph, null, 2);
}
