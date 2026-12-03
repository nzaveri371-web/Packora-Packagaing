import type { FaqItem, ProductItem, SiteSettings } from '../types/packora';

export const PACKORA_IMAGES = {
  hero: '/src/assets/images/hero_packaging_arrangement_1796272237194.jpg',
  corrugated: '/src/assets/images/corrugated_boxes_collection_1796272237445.jpg',
  monoCartons: '/src/assets/images/mono_cartons_luxury_1796272238343.jpg',
  perfumeCosmetic: '/src/assets/images/perfume_cosmetic_packaging_1796272238983.jpg',
  ecommerceMailer: '/src/assets/images/ecommerce_mailer_boxes_1796272240406.jpg',
  foodRetail: '/src/assets/images/food_retail_cartons_1796272240911.jpg',
} as const;

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'General',
    question: 'What types of packaging does PACKORA offer?',
    answer:
      'PACKORA specialises in corrugated boxes (3-ply, 5-ply, 7-ply, die-cut mailers, plain and printed shipping cartons) and custom printed mono cartons for perfumes, cosmetics, skincare, pharmaceuticals, food, and retail products. We source through vetted manufacturing partners matched to your exact specification.',
  },
  {
    id: 'faq-2',
    category: 'Customisation',
    question: 'Do you provide customised packaging?',
    answer:
      'Yes. We coordinate custom box dimensions, board GSM, ply strength, structural styles, branding prints, and surface finishes such as lamination, UV coating, foiling, and embossing, subject to product feasibility and partner availability.',
  },
  {
    id: 'faq-3',
    category: 'Orders & MOQ',
    question: 'Can I order 100 boxes?',
    answer:
      'We welcome startup and small-batch enquiries starting from 100 pieces. Minimum order feasibility depends on the box size, printing method, ply or board type, and tooling requirements. Submit your requirement and our team will confirm practical options.',
  },
  {
    id: 'faq-4',
    category: 'General',
    question: 'Do you serve startups and small businesses?',
    answer:
      'Yes. Many emerging D2C brands, local sellers, and first-time founders work with PACKORA to simplify packaging sourcing without having to coordinate multiple factories or navigate technical specifications alone.',
  },
  {
    id: 'faq-5',
    category: 'Customisation',
    question: 'Can I get my company logo printed?',
    answer:
      'Yes. Depending on the packaging type and quantity, we arrange single-colour flexo/screen printing on corrugated boxes as well as multi-colour offset printing with premium finishes on mono cartons.',
  },
  {
    id: 'faq-6',
    category: 'Corrugated Boxes',
    question: 'Do you provide 3-ply and 5-ply corrugated boxes?',
    answer:
      'Yes. We source 3-ply corrugated boxes for lightweight shipping and ecommerce parcels, 5-ply corrugated boxes for heavier or fragile shipments, and 7-ply heavy-duty boxes for industrial or export transit requirements.',
  },
  {
    id: 'faq-7',
    category: 'Customisation',
    question: 'Can you supply packaging in custom dimensions?',
    answer:
      'Yes. Share your exact internal or external length, width, and height in millimetres, centimetres, or inches. Our team evaluates die availability and structural fit before sharing a tailored quotation.',
  },
  {
    id: 'faq-8',
    category: 'Mono Cartons',
    question: 'Do you provide mono cartons for perfume and cosmetics?',
    answer:
      'Yes. We source custom printed paperboard mono cartons tailored for perfume bottles, serums, creams, skincare kits, and cosmetic products, with optional inserts, matte/gloss lamination, spot UV, foiling, and embossing subject to feasibility.',
  },
  {
    id: 'faq-9',
    category: 'Orders & MOQ',
    question: 'Can I request a bulk quotation?',
    answer:
      'Absolutely. Wholesalers, manufacturers, FMCG companies, and corporate procurement teams can share monthly or scheduled volume requirements via our Bulk Order form or Quotation Wizard for structured commercial quotes.',
  },
  {
    id: 'faq-10',
    category: 'Delivery',
    question: 'Do you deliver outside Gujarat?',
    answer:
      'PACKORA is based in Ahmedabad, Gujarat, and handles enquiries from businesses across Gujarat and Pan India. Dispatch methods, freight charges, and delivery timelines are confirmed clearly with every quotation based on your location and order volume.',
  },
  {
    id: 'faq-11',
    category: 'Artwork & Design',
    question: 'How can I share my packaging design?',
    answer:
      'You can upload print-ready files (PDF, AI, CDR, SVG) or reference images (PNG, JPG) directly inside our Request a Quote wizard or Mono Carton enquiry form. If you only have a product photo or rough reference, our team will guide you on next steps.',
  },
  {
    id: 'faq-12',
    category: 'Delivery',
    question: 'How long does an order take?',
    answer:
      'Production and dispatch schedules vary depending on whether boxes are plain or custom printed, die-making requirements, order volume, and delivery destination. We communicate realistic timelines clearly before order confirmation.',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroHeadline: 'Packaging That Builds Your Brand.',
  heroSubheadline:
    'From custom corrugated boxes to premium mono cartons, PACKORA helps businesses find the right packaging solutions at the right price.',
  heroSupportingText:
    "Whether you're a startup ordering your first 100 boxes or an established business sourcing thousands, we've got your packaging requirements covered.",
  aboutHeadline: 'A Practical Packaging Sourcing Partner Built for Modern Indian Businesses.',
  aboutStory:
    'PACKORA operates from Ahmedabad, Gujarat as a dedicated B2B packaging sourcing and supply partner serving startups, D2C brands, wholesalers, and corporate procurement teams across India.\n\nInstead of forcing growing brands to navigate fragmented suppliers, inconsistent board grades, or opaque pricing, we act as your single accountable point of contact. We match each requirement—whether a compact batch of custom mailers or recurring industrial corrugated supply—with suitable manufacturing partners aligned to your specifications, quality expectations, and budget.\n\nOur architecture and partner network are built to scale alongside your business, supporting your earliest product launch through high-volume national distribution.',
  contactPhone: '',
  contactEmail: '',
  contactAddress: 'Ahmedabad, Gujarat, India — Serving Gujarat & Pan India',
  whatsappNumber: '919429942972',
  instagramUrl: '',
  linkedinUrl: '',
  businessHours: 'Monday – Saturday, 9:30 AM – 6:30 PM IST',
  ga4Id: '',
  gtmId: '',
  metaPixelId: '',
  googleAdsId: '',
  faqs: DEFAULT_FAQS,
  testimonials: [],
};

export const DEFAULT_PRODUCTS: ProductItem[] = [
  // Corrugated Boxes (10 Categories)
  {
    id: 'corr-3-ply',
    name: '3-Ply Corrugated Boxes',
    slug: '3-ply-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Lightweight single-wall corrugated cartons ideal for ecommerce parcels and everyday retail shipping.',
    description:
      'Constructed with one fluted layer sandwiched between two linerboards, 3-ply corrugated boxes deliver clean protection without unnecessary shipping weight.',
    specifications: 'Single-wall 3-ply · B, C, or E flute (subject to sourcing) · Custom GSM & BF options',
    applications: 'D2C shipments, apparel, lightweight cosmetics, books, accessories',
    imageUrl: PACKORA_IMAGES.corrugated,
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'corr-5-ply',
    name: '5-Ply Corrugated Boxes',
    slug: '5-ply-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Double-wall strength engineered for heavier goods, fragile items, and long-distance pan-India transit.',
    description:
      'Two fluted layers separated by three liner sheets offer superior stacking strength and crush resistance for multi-unit dispatch and warehouse storage.',
    specifications: 'Double-wall 5-ply · BC or BE flute combinations · High-BF virgin or recycled kraft liners',
    applications: 'Electronics, glassware, bulk ecommerce cartons, wholesale distribution',
    imageUrl: PACKORA_IMAGES.corrugated,
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'corr-7-ply',
    name: '7-Ply Corrugated Boxes',
    slug: '7-ply-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Triple-wall heavy-duty corrugated cartons for industrial components and demanding transport loads.',
    description:
      'Built for maximum compression strength and structural rigidity when shipping heavy machinery parts, bulk commodities, or export consignments.',
    specifications: 'Triple-wall 7-ply · Custom high-GSM kraft liners · Reinforced stitching or heavy glue flap',
    applications: 'Industrial machinery parts, automotive spares, export master cartons',
    imageUrl: PACKORA_IMAGES.foodRetail,
    isVisible: true,
    sortOrder: 3,
  },
  {
    id: 'corr-printed',
    name: 'Printed Corrugated Boxes',
    slug: 'printed-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Custom logo and brand-printed shipping cartons that turn every parcel into a brand touchpoint.',
    description:
      'Available in clean single-colour flexo branding or multi-colour offset-laminated corrugated finishes depending on order size and visual requirements.',
    specifications: 'Single-colour / Multi-colour printing · Inside or outside branding · Custom die & stereo setup',
    applications: 'D2C brands, subscription boxes, branded retail cartons, electronics',
    imageUrl: PACKORA_IMAGES.ecommerceMailer,
    isVisible: true,
    sortOrder: 4,
  },
  {
    id: 'corr-plain-brown',
    name: 'Plain Brown Corrugated Boxes',
    slug: 'plain-brown-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Practical unprinted kraft RSC cartons for economical dispatch, storage, and B2B logistics.',
    description:
      'Clean, versatile Regular Slotted Containers (RSC) in natural kraft brown suitable for rapid fulfilment, inventory storage, and master packing.',
    specifications: 'Natural kraft finish · 3-ply or 5-ply · Standard & custom L×W×H dimensions',
    applications: 'Warehousing, marketplace sellers, B2B supply chains, distribution',
    imageUrl: PACKORA_IMAGES.corrugated,
    isVisible: true,
    sortOrder: 5,
  },
  {
    id: 'corr-ecommerce',
    name: 'Ecommerce Shipping Boxes',
    slug: 'ecommerce-shipping-boxes',
    category: 'corrugated',
    shortDescription: 'Sized to minimise volumetric shipping weight while safeguarding orders through courier networks.',
    description:
      'Designed specifically for Indian courier handling conditions with snug product sizing, crisp creases, and optional brand messaging.',
    specifications: '3-ply / 5-ply kraft or white-top liner · Courier-ready burst strength · Custom sizes',
    applications: 'Online stores, Amazon/Flipkart sellers, D2C skincare, lifestyle brands',
    imageUrl: PACKORA_IMAGES.ecommerceMailer,
    isVisible: true,
    sortOrder: 6,
  },
  {
    id: 'corr-die-cut',
    name: 'Die-Cut Corrugated Boxes',
    slug: 'die-cut-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Precision-cut self-locking structures that assemble cleanly without excessive tape.',
    description:
      'Custom die-cut corrugated structures including tuck-top lids, display trays, and partitioned inserts tailored around your product silhouette.',
    specifications: 'E-flute or B-flute corrugated board · Custom die tooling · Tight structural tolerances',
    applications: 'Apparel kits, gifting sets, fragile bottles, hardware kits',
    imageUrl: PACKORA_IMAGES.hero,
    isVisible: true,
    sortOrder: 7,
  },
  {
    id: 'corr-heavy-duty',
    name: 'Heavy-Duty Industrial Boxes',
    slug: 'heavy-duty-industrial-boxes',
    category: 'corrugated',
    shortDescription: 'High-stacking-strength master cartons engineered for factories, wholesalers, and bulk transit.',
    description:
      'Specified with higher GSM kraft paper and burst factor ratings to handle palletisation, warehousing humidity, and heavy gross weights.',
    specifications: '5-ply or 7-ply · High BF kraft paper · Custom handling symbols & shipping marks',
    applications: 'Engineering components, pharma master cartons, FMCG wholesale, appliances',
    imageUrl: PACKORA_IMAGES.foodRetail,
    isVisible: true,
    sortOrder: 8,
  },
  {
    id: 'corr-custom-sized',
    name: 'Custom-Sized Corrugated Boxes',
    slug: 'custom-sized-corrugated-boxes',
    category: 'corrugated',
    shortDescription: 'Built to your exact product dimensions in mm, cm, or inches to eliminate void fill waste.',
    description:
      'Share your product measurements and weight; we coordinate exact-fit corrugated boxes that reduce damage claims and packing time.',
    specifications: 'Exact custom L×W×H · Choice of RSC, half-slotted, or telescope style',
    applications: 'Odd-sized products, multi-SKU kits, bespoke B2B equipment',
    imageUrl: PACKORA_IMAGES.corrugated,
    isVisible: true,
    sortOrder: 9,
  },
  {
    id: 'corr-mailer',
    name: 'Mailer Boxes',
    slug: 'mailer-boxes',
    category: 'corrugated',
    shortDescription: 'Premium front-locking corrugated mailers crafted for memorable D2C unboxing experiences.',
    description:
      'Clean-folding E-flute or B-flute roll-end tuck-front mailers available in natural kraft, white, or custom printed inside and out.',
    specifications: '3-ply E-flute / B-flute · Self-locking front tuck · Optional interior & exterior print',
    applications: 'D2C launches, skincare kits, fashion, gourmet hampers, PR boxes',
    imageUrl: PACKORA_IMAGES.ecommerceMailer,
    isVisible: true,
    sortOrder: 10,
  },

  // Mono Cartons (8 Categories)
  {
    id: 'mono-perfume',
    name: 'Perfume Boxes',
    slug: 'perfume-boxes',
    category: 'mono_carton',
    shortDescription: 'Structured high-GSM paperboard cartons with refined finishes built to protect and elevate fragrance bottles.',
    description:
      'Precision-folded perfume mono cartons available with matte lamination, hot foil stamping, blind embossing, and supportive inner liners subject to feasibility.',
    specifications: '300–400 GSM SBS / FBB board · Matte lamination, foiling, embossing, spot UV options',
    applications: 'Eau de parfum, attars, luxury fragrance sets, travel sprays',
    imageUrl: PACKORA_IMAGES.perfumeCosmetic,
    isVisible: true,
    sortOrder: 11,
  },
  {
    id: 'mono-cosmetic',
    name: 'Cosmetic Boxes',
    slug: 'cosmetic-boxes',
    category: 'mono_carton',
    shortDescription: 'Crisp offset-printed cartons designed for retail shelf presence and clean colour consistency.',
    description:
      'Tailored for lipsticks, foundations, palettes, and beauty essentials with vibrant CMYK/Pantone printing and tactile surface coatings.',
    specifications: '300–350 GSM SBS / Cyber XL · Soft-touch or matte finish · Custom tuck styles',
    applications: 'Makeup brands, beauty startups, salon retail lines, personal care',
    imageUrl: PACKORA_IMAGES.monoCartons,
    isVisible: true,
    sortOrder: 12,
  },
  {
    id: 'mono-skincare',
    name: 'Skincare Cartons',
    slug: 'skincare-cartons',
    category: 'mono_carton',
    shortDescription: 'Clean minimalist paperboard packaging for serums, moisturisers, cleansers, and botanical oils.',
    description:
      'Designed for crisp typography, clear ingredient legibility, and snug bottle fit with optional textured paperboards or uncoated kraft board.',
    specifications: '300–400 GSM SBS or kraft paperboard · Lock-bottom or reverse-tuck options',
    applications: 'Dropper serums, face creams, sunscreens, ayurvedic & botanical skincare',
    imageUrl: PACKORA_IMAGES.perfumeCosmetic,
    isVisible: true,
    sortOrder: 13,
  },
  {
    id: 'mono-pharma',
    name: 'Pharmaceutical Cartons',
    slug: 'pharmaceutical-cartons',
    category: 'mono_carton',
    shortDescription: 'Accurate, high-legibility folding cartons for tablets, syrups, ointments, and nutraceuticals.',
    description:
      'Clean print registration for small regulatory text, batch coding areas, tamper-evident flap options, and consistent folding for packing lines.',
    specifications: '280–350 GSM FBB / Cyber XL · Sharp micro-text print · Optional UV varnish or Braille emboss',
    applications: 'Pharmaceuticals, nutraceuticals, ayurvedic medicines, diagnostic kits',
    imageUrl: PACKORA_IMAGES.foodRetail,
    isVisible: true,
    sortOrder: 14,
  },
  {
    id: 'mono-food',
    name: 'Food Packaging Cartons',
    slug: 'food-packaging-cartons',
    category: 'mono_carton',
    shortDescription: 'Clean retail paperboard boxes for dry snacks, teas, spices, confectionery, and bakery goods.',
    description:
      'Virgin paperboard carton options with optional window patching, grease-resistant inner linings, and crisp appetite-appealing print quality.',
    specifications: 'Virgin FBB / SBS food-grade board options · Optional window patching · Custom die cuts',
    applications: 'Artisanal tea, granola, chocolates, spice packs, dry fruits, sweets',
    imageUrl: PACKORA_IMAGES.foodRetail,
    isVisible: true,
    sortOrder: 15,
  },
  {
    id: 'mono-fmcg',
    name: 'FMCG Packaging',
    slug: 'fmcg-packaging',
    category: 'mono_carton',
    shortDescription: 'Cost-effective, shelf-ready printed cartons engineered for high-turnover consumer products.',
    description:
      'Balanced board selection and print consistency designed for regional and national FMCG distribution across supermarkets and kirana retail.',
    specifications: 'Duplex grey-back / white-back or FBB · 250–350 GSM · Gloss or matte varnish',
    applications: 'Soaps, incense, home care, packaged staples, personal hygiene',
    imageUrl: PACKORA_IMAGES.foodRetail,
    isVisible: true,
    sortOrder: 16,
  },
  {
    id: 'mono-retail',
    name: 'Retail Product Cartons',
    slug: 'retail-product-cartons',
    category: 'mono_carton',
    shortDescription: 'Custom display and hanging-tab folding cartons built to stand out in physical retail aisles.',
    description:
      'From auto-lock bottom boxes to euro-slot hanging cartons and clear PVC/PET window cutouts, tailored around retail merchandising needs.',
    specifications: '300–400 GSM board · Die-cut windows, hang tabs, crash-lock bottoms',
    applications: 'Consumer accessories, cables, stationery, lifestyle & gift items',
    imageUrl: PACKORA_IMAGES.monoCartons,
    isVisible: true,
    sortOrder: 17,
  },
  {
    id: 'mono-custom',
    name: 'Custom Printed Cartons',
    slug: 'custom-printed-cartons',
    category: 'mono_carton',
    shortDescription: 'Bespoke structural shapes, sleeve boxes, and specialty paperboards sourced to your exact brief.',
    description:
      'When standard tuck cartons are not enough, we coordinate custom dielines, drawer-style sleeves, textured boards, and specialty finishes.',
    specifications: 'Custom dielines · Offset print + specialty finishing subject to feasibility',
    applications: 'Brand launches, luxury gifting, multi-product bundles, promotional kits',
    imageUrl: PACKORA_IMAGES.hero,
    isVisible: true,
    sortOrder: 18,
  },
];

export interface IndustryItem {
  id: string;
  name: string;
  summary: string;
  corrugatedOptions: string;
  monoOptions: string;
  imageUrl: string;
  defaultCategory: string;
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: 'ecommerce-d2c',
    name: 'Ecommerce & D2C',
    summary: 'Courier-ready shipping cartons, branded mailer boxes, and protective inserts sized to reduce transit damage and shipping volume.',
    corrugatedOptions: '3-ply & 5-ply shipping boxes, die-cut mailers, printed kraft cartons',
    monoOptions: 'Inner retail sleeves and branded product boxes',
    imageUrl: PACKORA_IMAGES.ecommerceMailer,
    defaultCategory: 'Corrugated Box',
  },
  {
    id: 'cosmetics-skincare',
    name: 'Cosmetics & Skincare',
    summary: 'Refined tactile mono cartons paired with snug transit boxes for serums, creams, cleansers, and beauty kits.',
    corrugatedOptions: 'E-flute mailer boxes, multi-bottle dispatch cartons',
    monoOptions: '300–400 GSM SBS cartons with matte lamination, spot UV, embossing',
    imageUrl: PACKORA_IMAGES.monoCartons,
    defaultCategory: 'Mono Carton',
  },
  {
    id: 'perfume-fragrance',
    name: 'Perfume & Fragrance',
    summary: 'Structured paperboard boxes with foiling, embossing, and protective inner collars tailored for delicate glass flacons.',
    corrugatedOptions: 'Double-wall 5-ply master transit cartons for glass safety',
    monoOptions: 'Luxury fragrance mono cartons with foil stamping & inner liners',
    imageUrl: PACKORA_IMAGES.perfumeCosmetic,
    defaultCategory: 'Mono Carton',
  },
  {
    id: 'food-beverages',
    name: 'Food & Beverages',
    summary: 'Clean virgin-board retail cartons and sturdy master shipping boxes for teas, dry snacks, spices, and artisanal foods.',
    corrugatedOptions: '3-ply & 5-ply transit cartons, partitioned bottle boxes',
    monoOptions: 'Window-patched dry food cartons, tea & confectionery boxes',
    imageUrl: PACKORA_IMAGES.foodRetail,
    defaultCategory: 'Mono Carton',
  },
  {
    id: 'pharmaceuticals',
    name: 'Pharmaceuticals',
    summary: 'Crisp, high-legibility folding cartons for strips, bottles, and wellness supplements alongside bulk shipper cartons.',
    corrugatedOptions: '5-ply heavy-duty master shippers for distributor dispatch',
    monoOptions: 'FBB & Cyber XL pharma cartons with clear batch-code print areas',
    imageUrl: PACKORA_IMAGES.foodRetail,
    defaultCategory: 'Mono Carton',
  },
  {
    id: 'apparel-fashion',
    name: 'Apparel & Fashion',
    summary: 'Flat-folding mailer boxes, garment gift cartons, and wholesale corrugated shippers for contemporary clothing labels.',
    corrugatedOptions: 'Branded flat mailers, 5-ply bulk garment export/domestic cartons',
    monoOptions: 'Shirt boxes, accessory sleeves, innerwear & hosiery cartons',
    imageUrl: PACKORA_IMAGES.hero,
    defaultCategory: 'Corrugated Box',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    summary: 'High-crush-resistance corrugated boxes and precision-printed retail cartons for gadgets, accessories, and hardware.',
    corrugatedOptions: '5-ply & 7-ply heavy-duty boxes, die-cut protective partitions',
    monoOptions: 'High-GSM laminated retail cartons with euro-slots or trays',
    imageUrl: PACKORA_IMAGES.corrugated,
    defaultCategory: 'Corrugated Box',
  },
  {
    id: 'retail-fmcg',
    name: 'Retail & FMCG',
    summary: 'Dependable, scalable carton supply bridging primary retail shelf packaging and secondary distribution cartons.',
    corrugatedOptions: 'Plain & printed master RSC cartons for distributor networks',
    monoOptions: 'Duplex & FBB high-volume retail folding cartons',
    imageUrl: PACKORA_IMAGES.corrugated,
    defaultCategory: 'Corrugated Box',
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Printed Shipping' | 'Kraft Packaging' | 'Perfume & Cosmetic' | 'Food & Retail' | 'Branded Ecommerce';
  packagingType: 'Corrugated Box' | 'Mono Carton';
  specSummary: string;
  imageUrl: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Branded D2C Ecommerce Mailer',
    category: 'Branded Ecommerce',
    packagingType: 'Corrugated Box',
    specSummary: '3-Ply E-Flute Kraft · Single-Colour Charcoal Print',
    imageUrl: PACKORA_IMAGES.ecommerceMailer,
  },
  {
    id: 'gal-2',
    title: 'Botanical Skincare Mono Cartons',
    category: 'Perfume & Cosmetic',
    packagingType: 'Mono Carton',
    specSummary: '350 GSM SBS · Matte Lamination · Blind Emboss & Foil',
    imageUrl: PACKORA_IMAGES.monoCartons,
  },
  {
    id: 'gal-3',
    title: '3-Ply & 5-Ply Kraft Shipping Stack',
    category: 'Kraft Packaging',
    packagingType: 'Corrugated Box',
    specSummary: 'Natural Kraft Liner · High-BF Transit Corrugation',
    imageUrl: PACKORA_IMAGES.corrugated,
  },
  {
    id: 'gal-4',
    title: 'Luxury Fragrance & Serum Series',
    category: 'Perfume & Cosmetic',
    packagingType: 'Mono Carton',
    specSummary: 'Sage, Ivory & Uncoated Kraft Paperboard · Snug Fit',
    imageUrl: PACKORA_IMAGES.perfumeCosmetic,
  },
  {
    id: 'gal-5',
    title: 'Food, Wellness & Master Carton Suite',
    category: 'Food & Retail',
    packagingType: 'Mono Carton',
    specSummary: 'Window-Patched Food Cartons · 5-Ply Master Shipper',
    imageUrl: PACKORA_IMAGES.foodRetail,
  },
  {
    id: 'gal-6',
    title: 'Complete Brand Packaging System',
    category: 'Printed Shipping',
    packagingType: 'Corrugated Box',
    specSummary: 'Coordinated Outer Corrugated Mailer + Inner Mono Cartons',
    imageUrl: PACKORA_IMAGES.hero,
  },
];

export const COMPARISON_ROWS = [
  {
    attribute: 'Primary Purpose',
    corrugated: 'Shipping, transit protection, warehousing, and bulk distribution',
    monoCarton: 'Primary retail shelf presentation, brand identity, and inner product housing',
  },
  {
    attribute: 'Material Structure',
    corrugated: 'Fluted paper medium sandwiched between kraft liners (3-ply, 5-ply, 7-ply)',
    monoCarton: 'Single-layer solid paperboard (SBS, FBB, Cyber XL, Duplex) in 250–400+ GSM',
  },
  {
    attribute: 'Printing & Finishes',
    corrugated: 'Plain kraft, 1–2 colour flexo/screen print, or offset-laminated top sheet',
    monoCarton: 'High-resolution CMYK/Pantone offset print, lamination, spot UV, foiling, embossing',
  },
  {
    attribute: 'Weight Capacity',
    corrugated: 'Light parcels to heavy industrial loads depending on ply and BF grade',
    monoCarton: 'Best for lightweight to medium consumer items (bottles, jars, tubes, dry goods)',
  },
  {
    attribute: 'Common Applications',
    corrugated: 'Ecommerce parcels, master shippers, electronics, apparel, industrial supply',
    monoCarton: 'Perfumes, cosmetics, skincare, pharmaceuticals, dry foods, FMCG retail',
  },
];
