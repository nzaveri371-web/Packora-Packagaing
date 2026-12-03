import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  Plus,
  Minus,
} from 'lucide-react';
import {
  COMPARISON_ROWS,
  GALLERY_ITEMS,
  INDUSTRIES,
  PACKORA_IMAGES,
  type GalleryItem,
} from '../data/defaults';
import {
  buildPackoraWhatsAppMessage,
  useSite,
} from '../context/SiteContext';
import { SafeImage } from '../components/SafeImage';
import { WhatsAppActionButton } from '../components/Layout';
import { useSEO } from '../lib/seo';

const WHY_CHOOSE_ITEMS = [
  {
    num: '01',
    title: 'Startup-Friendly Quantities',
    desc: 'Practical packaging options for growing businesses and new brands exploring their initial runs.',
  },
  {
    num: '02',
    title: 'Custom Sizes & Designs',
    desc: 'Packaging dimensions, ply grades, board GSM, and print finishes tailored to your product requirements.',
  },
  {
    num: '03',
    title: 'Competitive Pricing',
    desc: 'Practical sourcing through vetted manufacturing partners paired with clear, itemised quotations.',
  },
  {
    num: '04',
    title: 'Multiple Packaging Options',
    desc: 'Corrugated shipping boxes and custom printed mono cartons coordinated under one accountable roof.',
  },
  {
    num: '05',
    title: 'Bulk Order Capabilities',
    desc: 'Structured procurement support for scheduled monthly volumes, wholesalers, and corporate supply.',
  },
  {
    num: '06',
    title: 'Pan-India Enquiries',
    desc: 'Based in Ahmedabad, Gujarat with sourcing and dispatch coordination for businesses across India.',
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Tell Us Your Requirement',
    desc: 'Select your packaging category, box style, and tentative order quantity.',
  },
  {
    num: '02',
    title: 'Share Your Specifications',
    desc: 'Provide dimensions, ply or board GSM preferences, and artwork or reference photos.',
  },
  {
    num: '03',
    title: 'Receive Your Quotation',
    desc: 'Our team reviews feasibility with supply partners and shares transparent pricing.',
  },
  {
    num: '04',
    title: 'Approve Your Order',
    desc: 'Confirm final dimensions, print layout, timelines, and commercial terms.',
  },
  {
    num: '05',
    title: 'Production Through Supply Partners & Delivery',
    desc: 'We coordinate production and dispatch according to your agreed order terms.',
  },
];

const GALLERY_FILTERS: Array<'All' | GalleryItem['category']> = [
  'All',
  'Branded Ecommerce',
  'Kraft Packaging',
  'Perfume & Cosmetic',
  'Food & Retail',
  'Printed Shipping',
];

export function HomePage() {
  const { settings, openQuickEnquiry } = useSite();
  const [galleryFilter, setGalleryFilter] = useState<'All' | GalleryItem['category']>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(settings.faqs[0]?.id ?? null);

  const faqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: settings.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    }),
    [settings.faqs]
  );

  useSEO({
    title: 'PACKORA – Custom Corrugated Boxes & Mono Cartons | Ahmedabad, Gujarat & India',
    description:
      'Premium packaging, practical pricing, reliable supply. Source custom 3-ply & 5-ply corrugated boxes and printed mono cartons for startups and B2B procurement across India.',
    path: '/',
    jsonLd: faqSchema,
  });

  const filteredGallery =
    galleryFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  const finalWaMessage = buildPackoraWhatsAppMessage({
    product: 'custom corrugated boxes or mono cartons',
  });

  return (
    <div>
      {/* SECTION A: HERO */}
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-4">
                Corrugated Boxes · Mono Cartons · Pan-India Sourcing
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#202522] leading-[1.08] max-w-xl">
                {settings.heroHeadline}
              </h1>
              <p className="mt-6 text-base sm:text-lg text-[#30332F] leading-relaxed max-w-xl">
                {settings.heroSubheadline}
              </p>
              <p className="mt-3.5 text-sm sm:text-base text-[#5C615A] leading-relaxed max-w-xl">
                {settings.heroSupportingText}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/request-quote"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors whitespace-nowrap"
                >
                  Get a Free Quote
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#packaging-solutions"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-[#C7C1B5] bg-white text-[#202522] text-sm font-semibold hover:border-[#202522] transition-colors whitespace-nowrap"
                >
                  Explore Packaging
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E5E1D8] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#5C615A]">
                <span>Flexible Quantities</span>
                <span aria-hidden="true">·</span>
                <span>Customisation</span>
                <span aria-hidden="true">·</span>
                <span>Pan-India Supply</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[380px] rounded-xl overflow-hidden border border-[#E5E1D8] bg-[#EDE9DF]">
                <SafeImage
                  src={PACKORA_IMAGES.hero}
                  alt="Curated arrangement of PACKORA natural kraft corrugated shipping boxes and matte charcoal and sage printed mono cartons"
                  eager
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: OUR PACKAGING SOLUTIONS */}
      <section id="packaging-solutions" className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2.5">
              Our Packaging Solutions
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
              Two Core Categories. Tailored to Your Product.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card 1: Corrugated Boxes */}
            <article className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE8]">
                <SafeImage
                  src={PACKORA_IMAGES.corrugated}
                  alt="Stacked 3-ply and 5-ply natural brown kraft corrugated shipping boxes and die-cut mailer"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
              <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#966F48] mb-2">
                    01 · Shipping, Storage &amp; Transit
                  </p>
                  <h3 className="text-2xl font-bold text-[#202522] mb-3">
                    Corrugated Boxes
                  </h3>
                  <p className="text-sm sm:text-base text-[#5C615A] leading-relaxed mb-6">
                    Strong, practical and customisable packaging solutions for shipping, storage and transportation.
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-[#30332F] pb-7 border-b border-[#EFECE5]">
                    {[
                      '3-ply corrugated boxes',
                      '5-ply corrugated boxes',
                      'Printed corrugated boxes',
                      'Ecommerce shipping boxes',
                      'Custom-size boxes',
                      'Heavy-duty industrial boxes',
                      'Die-cut corrugated boxes',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="text-[#B58C63]" aria-hidden="true">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to="/corrugated-boxes"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
                  >
                    Explore Corrugated Boxes
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuickEnquiry('Corrugated Boxes')}
                    className="text-sm font-semibold text-[#5C615A] hover:text-[#202522] underline underline-offset-4 cursor-pointer"
                  >
                    Quick Enquiry
                  </button>
                </div>
              </div>
            </article>

            {/* Card 2: Mono Cartons */}
            <article className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE8]">
                <SafeImage
                  src={PACKORA_IMAGES.monoCartons}
                  alt="Custom printed luxury mono cartons in matte charcoal, warm ivory, and sage green paperboard"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
              <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#6D7F67] mb-2">
                    02 · Brand Presentation &amp; Retail
                  </p>
                  <h3 className="text-2xl font-bold text-[#202522] mb-3">
                    Mono Cartons
                  </h3>
                  <p className="text-sm sm:text-base text-[#5C615A] leading-relaxed mb-6">
                    Make your product stand out with customised printed mono cartons designed for presentation, protection and brand identity.
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-[#30332F] pb-7 border-b border-[#EFECE5]">
                    {[
                      'Perfume packaging',
                      'Cosmetic packaging',
                      'Skincare packaging',
                      'Pharmaceutical cartons',
                      'Food packaging',
                      'Retail packaging',
                      'Custom printed cartons',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="text-[#899B83]" aria-hidden="true">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to="/mono-cartons"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
                  >
                    Explore Mono Cartons
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuickEnquiry('Mono Cartons')}
                    className="text-sm font-semibold text-[#5C615A] hover:text-[#202522] underline underline-offset-4 cursor-pointer"
                  >
                    Quick Enquiry
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION C: WHY CHOOSE PACKORA */}
      <section className="py-16 sm:py-24 bg-[#F7F5EF] border-y border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2.5">
                Why Choose PACKORA
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
                Premium Packaging. Practical Pricing. Reliable Supply.
              </h2>
            </div>
            <div className="lg:col-span-7 flex items-end">
              <p className="text-base text-[#5C615A] leading-relaxed max-w-2xl">
                As a dedicated packaging sourcing and supply partner, we match your product specs with suitable manufacturing partners so you receive consistent board quality and straightforward commercial terms without managing multiple vendors.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.num}
                className="pt-6 border-t border-[#DCD7CC]"
              >
                <span className="font-mono text-xs font-medium text-[#966F48] tabular-nums">
                  {item.num}
                </span>
                <h3 className="mt-2.5 text-lg font-bold text-[#202522]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#5C615A] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D: PACKAGING BY INDUSTRY */}
      <section className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2.5">
                Packaging by Industry
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
                Built Around How Your Products Ship and Sell.
              </h2>
            </div>
            <Link
              to="/industries"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#202522] hover:text-[#6D7F67] transition-colors whitespace-nowrap"
            >
              View All Industries
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {INDUSTRIES.map((ind) => (
              <div
                key={ind.id}
                className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden flex flex-col group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE8]">
                  <SafeImage
                    src={ind.imageUrl}
                    alt={`${ind.name} custom packaging solutions`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#202522] mb-2">
                      {ind.name}
                    </h3>
                    <p className="text-xs text-[#5C615A] leading-relaxed mb-4">
                      {ind.summary}
                    </p>
                  </div>
                  <Link
                    to={`/request-quote?category=${encodeURIComponent(ind.defaultCategory)}&industry=${encodeURIComponent(ind.name)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202522] hover:text-[#6D7F67] transition-colors pt-3 border-t border-[#F0EDE6]"
                  >
                    Enquire for {ind.name.split(' ')[0]}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION E: HOW IT WORKS */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2.5">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
              From Initial Requirement to Delivery, Clearly Managed.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 relative">
            {PROCESS_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="relative pl-10 lg:pl-0 lg:pt-8 border-l lg:border-l-0 lg:border-t border-[#DCD7CC]"
              >
                <div className="absolute left-0 top-0 -translate-x-1/2 lg:translate-x-0 lg:-translate-y-1/2 w-8 h-8 rounded-full bg-[#202522] text-[#F7F5EF] font-mono text-xs font-medium flex items-center justify-center tabular-nums">
                  {step.num}
                </div>
                <p className="text-xs text-[#966F48] font-medium mb-1.5">
                  Step {idx + 1}
                </p>
                <h3 className="text-base font-bold text-[#202522] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[#5C615A] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION F: CUSTOM PACKAGING SHOWCASE (FILTERABLE GALLERY) */}
      <section className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2.5">
                Custom Packaging Showcase
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
                Tactile Craft Across Shipping &amp; Retail Formats.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter packaging gallery">
              {GALLERY_FILTERS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={galleryFilter === tab}
                  onClick={() => setGalleryFilter(tab)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    galleryFilter === tab
                      ? 'bg-[#202522] text-white'
                      : 'bg-white border border-[#E5E1D8] text-[#5C615A] hover:text-[#202522]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden group flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE8]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={`${item.title} – ${item.specSummary}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5C615A] mb-1.5">
                      <span>{item.packagingType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#202522]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5C615A] mt-1.5">
                      {item.specSummary}
                    </p>
                  </div>
                  <div className="mt-4 pt-3.5 border-t border-[#F0EDE6] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => openQuickEnquiry(item.title)}
                      className="text-xs font-semibold text-[#202522] hover:text-[#6D7F67] transition-colors cursor-pointer"
                    >
                      Request Similar Spec
                    </button>
                    <Link
                      to={`/request-quote?category=${encodeURIComponent(item.packagingType)}`}
                      className="text-xs font-medium text-[#5C615A] hover:text-[#202522]"
                    >
                      Full Quote →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT COMPARISON: CORRUGATED VS MONO CARTON */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2.5">
              Packaging Guide
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202522]">
              Corrugated Boxes vs. Mono Cartons — Which Do You Need?
            </h2>
            <p className="mt-2.5 text-sm text-[#5C615A]">
              Many brands use mono cartons for primary product presentation inside corrugated outer cartons for transit protection.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#E5E1D8] rounded-xl">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#F7F5EF] border-b border-[#E5E1D8]">
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#5C615A] w-1/5">
                    Specification
                  </th>
                  <th className="py-4 px-5 text-sm font-bold text-[#202522] w-2/5">
                    Corrugated Boxes
                  </th>
                  <th className="py-4 px-5 text-sm font-bold text-[#202522] w-2/5">
                    Mono Cartons
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5] text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.attribute} className="bg-white">
                    <td className="py-4 px-5 font-semibold text-[#202522] align-top">
                      {row.attribute}
                    </td>
                    <td className="py-4 px-5 text-[#5C615A] leading-relaxed align-top">
                      {row.corrugated}
                    </td>
                    <td className="py-4 px-5 text-[#5C615A] leading-relaxed align-top">
                      {row.monoCarton}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTIONS G & H: STARTUP-FRIENDLY + BULK PROCUREMENT */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-y border-[#E5E1D8]">
        {/* Section G: Startup-Friendly Packaging */}
        <div className="bg-[#F7F5EF] px-6 sm:px-12 lg:px-16 py-16 sm:py-24 flex flex-col justify-between">
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-3">
              For Startups &amp; Emerging D2C Brands
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
              Starting Small? Your Packaging Shouldn&apos;t Hold You Back.
            </h2>
            <p className="mt-5 text-base text-[#5C615A] leading-relaxed">
              Launching a new product or building your first brand? PACKORA helps startups and small businesses explore practical packaging options without the complexity of dealing with multiple suppliers.
            </p>
            <p className="mt-3 text-xs text-[#5C615A]">
              Share your expected quantity and specifications—our team will evaluate feasibility and guide you toward the most economical print and board choices.
            </p>
          </div>
          <div className="mt-8">
            <Link
              to="/request-quote?quantity=100"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
            >
              Discuss Your First Order
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Section H: Bulk Procurement */}
        <div className="bg-[#202522] text-[#F7F5EF] px-6 sm:px-12 lg:px-16 py-16 sm:py-24 flex flex-col justify-between">
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#899B83] mb-3">
              For Manufacturers, Wholesalers &amp; Procurement
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F5EF]">
              Packaging Requirements at Scale?
            </h2>
            <p className="mt-5 text-base text-[#C9C6BE] leading-relaxed">
              Looking for consistent packaging supply for your business? Share your monthly requirements, product specifications and expected quantities. Our team will help you explore suitable sourcing options.
            </p>
            <p className="mt-3 text-xs text-[#9EA29A]">
              Dedicated quotations for multi-SKU cartons, recurring industrial schedules, and pan-India dispatch planning.
            </p>
          </div>
          <div className="mt-8">
            <Link
              to="/custom-packaging#bulk-order"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#F7F5EF] text-[#202522] text-sm font-semibold hover:bg-white transition-colors"
            >
              Discuss Bulk Requirements
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* OPTIONAL ADMIN-MANAGED TESTIMONIALS (HIDDEN WHEN EMPTY) */}
      {settings.testimonials.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#FAF8F4] border-b border-[#E5E1D8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2.5">
                Client Feedback
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
                What Businesses Say About Working With PACKORA
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {settings.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="bg-white border border-[#E5E1D8] rounded-xl p-6 flex flex-col justify-between"
                >
                  <p className="text-sm text-[#30332F] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="mt-5 pt-4 border-t border-[#F0EDE6] text-xs">
                    <span className="font-bold text-[#202522] block">{t.name}</span>
                    <span className="text-[#5C615A]">
                      {t.role}
                      {t.company ? ` · ${t.company}` : ''}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION I: FAQ */}
      <section className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2.5">
                Frequently Asked Questions
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202522]">
                Clear Answers Before You Order.
              </h2>
            </div>
            <Link
              to="/faq"
              className="text-sm font-semibold text-[#202522] hover:text-[#6D7F67] whitespace-nowrap"
            >
              View Full FAQ →
            </Link>
          </div>

          <div className="bg-white border border-[#E5E1D8] rounded-xl divide-y divide-[#EFECE5]">
            {settings.faqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F4]/70 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#202522]">
                      {item.question}
                    </span>
                    <span className="text-[#5C615A] shrink-0" aria-hidden="true">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#5C615A] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION J: FINAL CTA */}
      <section className="py-16 sm:py-24 bg-[#F7F5EF] border-t border-[#E5E1D8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#202522] mx-auto max-w-2xl">
            Let&apos;s Build Packaging That Represents Your Brand.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#5C615A] max-w-xl mx-auto">
            Tell us what you&apos;re looking for. We&apos;ll help you find the right packaging solution.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/request-quote"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
            >
              Request a Quote
              <ArrowRight className="w-4 h-4" />
            </Link>
            <WhatsAppActionButton
              message={finalWaMessage}
              contextLabel="homepage_final_cta"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-[#202522] bg-white text-[#202522] text-sm font-semibold hover:bg-[#FAF8F4] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Us
            </WhatsAppActionButton>
          </div>
        </div>
      </section>
    </div>
  );
}
