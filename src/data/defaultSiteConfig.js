// ============================================================================
// VISHAL RAJASTHAN EMPORIUM — Global No-Code siteConfig Default Schema
// Every visible text, label, location, category, About block, & color token
// is dynamically driven by this single state object (persisted in localStorage)
// ============================================================================

export const DEFAULT_SITE_CONFIG = {
  // ── A. STORE LOCATION, ADDRESS & CONTACT MANAGER ───────────────────────────
  store: {
    name: 'Vishal Rajasthan',
    subName: 'Emporium',
    fullName: 'Vishal Rajasthan Emporium',
    tagline: 'Royal Heritage, Modern Tailoring',
    description:
      'Royal Rajasthani heritage reimagined in curved modern silhouettes. Handcrafted textiles, bespoke tailoring, and effortless silhouettes shipped nationwide.',
    streetAddress: '42 Johari Heritage Arcade, MI Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    pinCode: '302001',
    country: 'India',
    mapsUrl: 'https://maps.google.com/?q=MI+Road+Jaipur+Rajasthan+302001',
    mapsEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=75.79%2C26.90%2C75.84%2C26.94&layer=mapnik',
    phone: '+91 98290 00142',
    whatsappNumber: '919829000142',
    email: 'care@vishalrajasthan.in',
    businessHours: 'Mon–Sat: 10:00 AM – 8:00 PM • Sun: 11:00 AM – 6:00 PM',
    socials: {
      instagram: 'https://instagram.com/',
      facebook: 'https://facebook.com/',
      youtube: 'https://youtube.com/',
    },
    conciergeLabel: 'Concierge Support',
  },

  // ── B. NAVIGATION & CATEGORY MANAGER ───────────────────────────────────────
  navigation: [
    { id: 'home', label: 'Home', to: '/', visible: true },
    { id: 'menswear', label: 'Menswear', to: '/menswear', visible: true },
    { id: 'womenswear', label: 'Womenswear', to: '/womenswear', visible: true },
    { id: 'kids', label: 'Kids', to: '/kids', visible: true },
    { id: 'about', label: 'About', to: '/about', visible: true },
    { id: 'legal', label: 'Terms & Legal', to: '/legal', visible: true },
  ],

  curatedShapes: [
    { id: 'outerwear', label: 'Outerwear', subtitle: 'Bandhgalas & Velvet Coats', image: './images/men-bandhgala-wine.jpg', route: '/menswear?cat=Jackets+%26+Coats', visible: true },
    { id: 'ethnic', label: 'Ethnic & Kurta Sets', subtitle: 'Chanderi & Handloom', image: './images/women-anarkali-wine.jpg', route: '/womenswear?cat=Suits+%26+Kurtis', visible: true },
    { id: 'casuals', label: 'Casuals & Co-ords', subtitle: 'Pure Linen & Drape', image: './images/women-coord-sand.jpg', route: '/womenswear?cat=Co-ord+Sets', visible: true },
    { id: 'trousers', label: 'Tailored Trousers', subtitle: 'Pleated & Wide-Leg', image: './images/detail-men-trousers.jpg', route: '/menswear?cat=Trousers+%26+Denim', visible: true },
    { id: 'accessories', label: 'Accessories', subtitle: 'Heirloom Shawls & Stoles', image: './images/detail-women-saree.jpg', route: '/womenswear?cat=Sarees+%26+Lehengas', visible: true },
  ],

  categories: {
    men: [
      { id: 'm-all', label: 'All', value: 'All', visible: true },
      { id: 'm-kurtas', label: 'Kurtas & Ethnic', value: 'Kurtas & Ethnic', visible: true },
      { id: 'm-shirts', label: 'Shirts', value: 'Shirts', visible: true },
      { id: 'm-tees', label: 'Hoodies & Tees', value: 'Hoodies & Tees', visible: true },
      { id: 'm-jackets', label: 'Jackets & Coats', value: 'Jackets & Coats', visible: true },
      { id: 'm-trousers', label: 'Trousers & Denim', value: 'Trousers & Denim', visible: true },
      { id: 'm-acc', label: 'Accessories', value: 'Accessories', visible: true },
    ],
    women: [
      { id: 'w-all', label: 'All', value: 'All', visible: true },
      { id: 'w-suits', label: 'Suits & Kurtis', value: 'Suits & Kurtis', visible: true },
      { id: 'w-sarees', label: 'Sarees & Lehengas', value: 'Sarees & Lehengas', visible: true },
      { id: 'w-coords', label: 'Co-ord Sets', value: 'Co-ord Sets', visible: true },
      { id: 'w-dresses', label: 'Dresses & Tops', value: 'Dresses & Tops', visible: true },
      { id: 'w-jackets', label: 'Jackets & Shawls', value: 'Jackets & Shawls', visible: true },
      { id: 'w-trousers', label: 'Wide-Leg Trousers', value: 'Wide-Leg Trousers', visible: true },
      { id: 'w-acc', label: 'Accessories', value: 'Accessories', visible: true },
    ],
    kids: [
      { id: 'k-all', label: 'All', value: 'All', visible: true },
      { id: 'k-ethnic', label: 'Ethnic & Festive', value: 'Ethnic & Festive', visible: true },
      { id: 'k-sets', label: 'Sets & Co-ords', value: 'Sets & Co-ords', visible: true },
      { id: 'k-tees', label: 'Tees & Tops', value: 'Tees & Tops', visible: true },
      { id: 'k-bottoms', label: 'Bottoms', value: 'Bottoms', visible: true },
      { id: 'k-jackets', label: 'Jackets', value: 'Jackets', visible: true },
    ],
  },

  // ── C. HOME FRONTSTORE TEXT & SECTION ORDER/VISIBILITY ─────────────────────
  announcement: {
    text: 'Free Shipping Across India • 7-Day Easy Size Exchanges • Use Code',
    code: 'VISHAL10',
    visible: true,
  },

  homeSectionOrder: [
    { id: 'hero', label: 'Curved Split Hero', visible: true },
    { id: 'shapes', label: 'Explore Curated Shapes', visible: true },
    { id: 'featured', label: 'Featured Drops Grid', visible: true },
    { id: 'bespoke', label: 'Customization Studio / Bespoke Lab', visible: true },
    { id: 'heritage', label: 'Editorial Story Banner', visible: true },
    { id: 'trust', label: 'Trust Strip Assurances', visible: true },
  ],

  homeText: {
    heroBadge: 'Jaipur Heritage Atelier • Autumn–Festive',
    heroHeadlinePrefix: 'Royal silhouettes,',
    heroHeadlineItalic: 'sculpted',
    heroHeadlineSuffix: 'for today.',
    heroSubheadline:
      'Heirloom Rajasthani weaves, deep Bordeaux velvet, and handloom Chanderi tailored with fluid curved lines. Shop curated ready-to-wear or personalize your fit inside our Bespoke Lab.',
    heroPrimaryCta: 'Customize Your Fit',
    heroSecondaryCta: 'Shop the Collection',
    heroTertiaryCta: 'Explore Lookbook',
    heroImage: './images/hero-editorial.jpg',
    heroStats: [
      { value: '100%', label: 'Authentic Handloom & Pure Cotton' },
      { value: '48 Hrs', label: 'Express Dispatch Across India' },
      { value: '7 Days', label: 'Complimentary Size Exchanges' },
    ],
    hotspot1Label: 'In This Look',
    hotspot2Label: 'In This Look',
    shapesEyebrow: 'Explore Curated Shapes',
    shapesHeading: 'Silhouettes by Form',
    shapesCta: 'View All Categories',
    featuredEyebrow: 'Seasonal Release',
    featuredHeading: 'Featured Drops',
    featuredSubtitle:
      'Hover any card to reveal alternate drape & embroidery detail. Click color dots to switch fabrics instantly.',
    shopTheLookEyebrow: 'Shop the Look',
    shopTheLookTitle: 'The Royal Archway Duo',
    shopTheLookCta: 'Add Complete Set',
    bespokeEyebrow: 'Bespoke Lab • Made in Jaipur',
    bespokeHeading: 'Customization Studio',
    bespokeSubtitle:
      'Personalize collar fit, add hand-stitched zari monogram initials, adjust sleeve/hem lengths, and select your preferred weave.',
    bespokeBadge: 'Live Atelier Specifier',
    bespokeCta: 'Add Bespoke Order to Bag',
    heritageEyebrow: 'The Jaipur Lineage',
    heritageHeading: 'Hand-blocked by fourth-generation artisans.',
    heritageCopy:
      'From natural madder root wines to sunlit desert sandstone creams, every bolt of Chanderi, mulberry silk, and organic cotton is sourced ethically directly from Rajasthani weaving clusters.',
    heritageCta: 'Read Our Brand Story',
    heritageImage: './images/about-heritage.jpg',
  },

  collectionText: {
    menEyebrow: 'Menswear Collection',
    menHeading: 'Tailored Regal Ease',
    menCopy:
      'Architectural Bandhgalas, handloom Chanderi kurtas, relaxed flax linen shirts, and tailored double-pleat trousers crafted for modern gentlemen.',
    menBanner: './images/men-banner.jpg',
    womenEyebrow: 'Womenswear Collection',
    womenHeading: 'Grace Woven in Bordeaux & Sand',
    womenCopy:
      'Luminous Chanderi sarees, sixteen-kali Anarkalis, sculpted velvet blazers, and fluid linen co-ords designed with royal lightness.',
    womenBanner: './images/women-banner.jpg',
    kidsEyebrow: 'Kids Heritage Edit • Boys & Girls',
    kidsHeading: 'Soft Pure Cotton, Play-Ready Charm',
    kidsCopy:
      'Breathable hand-block prints, azo-free natural dyes, tagless necks, and cloud-soft mulmul linings crafted gently for sensitive young skin.',
  },

  trustStrip: [
    { id: 't1', title: 'Made-to-Measure Fit', desc: 'Custom sleeve, hem & monogram lab' },
    { id: 't2', title: 'Authentic Quality Fabrics', desc: 'Chanderi, raw silk & pure cotton' },
    { id: 't3', title: '7-Day Free Size Exchanges', desc: 'Doorstep pickup across India' },
    { id: 't4', title: 'Pan-India Delivery', desc: 'Complimentary above ₹2,999' },
  ],

  footer: {
    copyright: '© {year} Vishal Rajasthan Emporium. All rights reserved.',
    paymentLine: 'Crafted with royal care in Jaipur • UPI • Cards • Net Banking • COD',
  },

  // ── D. FULL ABOUT US PAGE BUILDER ──────────────────────────────────────────
  about: {
    bannerEyebrow: 'Our Brand Story',
    bannerTitle: 'Woven in Royal Rajasthan, Tailored for Now.',
    bannerSubtitle:
      'Founded around the enduring emblem of the seated Rajasthani camel — a timeless symbol of patient journeys, ornate craft, and desert resilience — Vishal Rajasthan Emporium bridges palace craftsmanship with calm, modern curved silhouettes.',
    heritageVisible: true,
    heritageEyebrow: 'Brand Heritage',
    heritageHeading: 'Preserving Quiet Craftsmanship',
    heritageImage: './images/about-heritage.jpg',
    heritageParagraphs: [
      'At Vishal Rajasthan Emporium, luxury never shouts. It lives in the weight of a 290 GSM raw-silk Bandhgala, the cool drape of stone-washed European flax linen, and the cloud-soft mulmul cotton lining sewn into every child’s festive lehenga.',
      'Our house palette — Deep Bordeaux, Wine Crimson, Warm Taupe, and Desert Sand — honours the frescoed havelis of Shekhawati and sandstone courtyards of Jaisalmer while remaining effortlessly wearable from Delhi winters to coastal Mumbai celebrations.',
    ],
    founderVisible: true,
    founderName: 'Vishal Singh Rathore',
    founderRole: 'Founder & Creative Director',
    founderQuote:
      'Every thread carries the patience of Rajasthan’s desert looms. Our promise is simple: royal textiles made comfortable enough to live in and personal enough to pass down.',
    founderPhoto: './images/men-bandhgala-wine.jpg',
    missionVisible: true,
    missionTitle: 'Our Mission',
    missionText:
      'To bring heirloom Rajasthani weaving, hand-block printing, and made-to-measure tailoring directly from Jaipur artisans to modern wardrobes across India with zero compromise on fabric purity.',
    visionTitle: 'Our Vision',
    visionText:
      'To sustain 500+ artisan families by making ethical, small-batch Indian couture effortless, breathable, and timelessly relevant for every generation.',
    highlightsVisible: true,
    highlightsHeading: 'Fabric, Quality & Ethics',
    highlights: [
      { id: 'h1', title: 'Fabric & Craftsmanship Standards', desc: 'Handpicked Chanderi, mulberry silk, combed Supima, and European flax. Zero synthetic polyester linings on heirloom silhouettes.' },
      { id: 'h2', title: 'Ethical Sourcing & Fair Pay', desc: 'Direct atelier partnerships supporting 140+ weavers, block-printers, and zardozi karigars across Rajasthan and Madhya Pradesh.' },
      { id: 'h3', title: 'Bespoke Tailoring Heritage', desc: 'Every patron enjoys precision sleeve, hem, and monogram customization handled in-house before insured doorstep dispatch.' },
      { id: 'h4', title: 'Small-Batch Sustainability', desc: 'We produce curated capsule drops instead of mass overproduction — every scrap becomes potli bags or quilted kids trim.' },
    ],
    timelineVisible: true,
    timelineHeading: 'How Your Garment Is Made',
    timeline: [
      { id: 'tl1', step: '2016 / 01', title: 'Fiber & Loom Sourcing', desc: 'Direct partnerships with Chanderi, Sanganer, and Bagru weaving families ensure authentic silk-cotton yarns and ethical wages.' },
      { id: 'tl2', step: '2019 / 02', title: 'Natural Dyeing & Block Print', desc: 'Carved teakwood blocks stamp deep madder Bordeaux and antique sand pigments under Jaipur’s dry golden sun.' },
      { id: 'tl3', step: '2022 / 03', title: 'Bespoke Lab Patterning', desc: 'Whether ready-to-wear or custom-tailored with monograms and sleeve adjustments, each garment is individually drafted and pressed.' },
      { id: 'tl4', step: '2026 / 04', title: 'Quality Check & Dispatch', desc: 'Every seam, button shank, and zari edge undergoes a 12-point inspection before folding inside breathable muslin bags.' },
    ],
    galleryVisible: true,
    galleryHeading: 'Inside the Jaipur Atelier',
    gallery: [
      { id: 'g1', image: './images/about-heritage.jpg', caption: 'Hand-block cutting table, Johari Arcade' },
      { id: 'g2', image: './images/hero-editorial.jpg', caption: 'Autumn–Festive Sandstone Courtyard Campaign' },
      { id: 'g3', image: './images/men-banner.jpg', caption: 'Menswear Tailoring Studio Lookbook' },
      { id: 'g4', image: './images/women-banner.jpg', caption: 'Womenswear Handloom Archway Shoot' },
    ],
    customBlocks: [], // Admin can add unlimited custom text+image blocks!
  },

  // ── E. ADVANCED BRANDING & CUSTOM COLOR PALETTE ────────────────────────────
  branding: {
    logoRedUrl: './images/camel-logo-red.png',
    logoCreamUrl: './images/camel-logo-cream.png',
    faviconUrl: './images/favicon.png',
    activePresetId: 'bordeaux',
    palette: {
      primaryDark: '#531B24',
      primaryAccent: '#6A2931',
      logoRed: '#E03C28',
      secondaryTaupe: '#C6B7A2',
      sandDivider: '#E7D8C3',
      bgCream: '#F3ECE2',
      cardBg: '#FFFDF9',
      inkPrimary: '#2A1216',
      inkSecondary: '#5C4347',
    },
    savedPalettes: [
      {
        id: 'bordeaux',
        name: 'Bordeaux & Warm Sand',
        tag: 'Default Brand',
        palette: {
          primaryDark: '#531B24',
          primaryAccent: '#6A2931',
          logoRed: '#E03C28',
          secondaryTaupe: '#C6B7A2',
          sandDivider: '#E7D8C3',
          bgCream: '#F3ECE2',
          cardBg: '#FFFDF9',
          inkPrimary: '#2A1216',
          inkSecondary: '#5C4347',
        },
      },
      {
        id: 'emerald',
        name: 'Royal Emerald & Gold',
        tag: 'Jaipur Jewel',
        palette: {
          primaryDark: '#16362C',
          primaryAccent: '#224D3F',
          logoRed: '#D94832',
          secondaryTaupe: '#C9B99B',
          sandDivider: '#E4DBC8',
          bgCream: '#F4EFE6',
          cardBg: '#FFFDF9',
          inkPrimary: '#10241D',
          inkSecondary: '#3D544B',
        },
      },
      {
        id: 'indigo',
        name: 'Indigo Heritage & Ivory',
        tag: 'Bagru Dye',
        palette: {
          primaryDark: '#1D2947',
          primaryAccent: '#2C3E6B',
          logoRed: '#E03C28',
          secondaryTaupe: '#C4BBA8',
          sandDivider: '#E2DCD1',
          bgCream: '#F5F2EC',
          cardBg: '#FFFDF9',
          inkPrimary: '#141C30',
          inkSecondary: '#434E68',
        },
      },
      {
        id: 'terracotta',
        name: 'Desert Terracotta & Cream',
        tag: 'Jaisalmer Sun',
        palette: {
          primaryDark: '#6B2D1F',
          primaryAccent: '#8A3B28',
          logoRed: '#E03C28',
          secondaryTaupe: '#CEBCA7',
          sandDivider: '#EADACA',
          bgCream: '#F6EFE6',
          cardBg: '#FFFDF9',
          inkPrimary: '#301712',
          inkSecondary: '#63443C',
        },
      },
    ],
  },
};

// Deep merge helper so older localStorage backups gracefully inherit new keys
export function mergeSiteConfig(base, override) {
  if (!override || typeof override !== 'object') return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  Object.keys(override).forEach((k) => {
    const bv = base[k];
    const ov = override[k];
    if (ov === undefined || ov === null) return;
    if (Array.isArray(ov)) {
      out[k] = ov;
    } else if (typeof bv === 'object' && bv !== null && typeof ov === 'object') {
      out[k] = mergeSiteConfig(bv, ov);
    } else {
      out[k] = ov;
    }
  });
  return out;
}
