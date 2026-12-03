import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle, Send } from 'lucide-react';
import { PACKORA_IMAGES } from '../data/defaults';
import {
  buildPackoraWhatsAppMessage,
  useSite,
} from '../context/SiteContext';
import { Breadcrumbs, WhatsAppActionButton } from '../components/Layout';
import { SafeImage } from '../components/SafeImage';
import { FileUploadField } from '../components/FileUploadField';
import { submitEnquiry } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import { useSEO } from '../lib/seo';
import type { AttachmentItem, ThankYouSummary } from '../types/packora';

const FINISHING_OPTIONS = [
  'Matte Lamination',
  'Gloss Lamination',
  'Spot UV Coating',
  'Metallic Foiling (Gold / Silver)',
  'Embossing / Debossing',
  'Die-Cut Window Patching',
  'Aqueous / Drip-Off Varnish',
];

const MONO_CAPABILITIES = [
  {
    title: 'Paperboard Options',
    desc: 'SBS (Solid Bleached Sulfate), FBB (Folding Box Board / Cyber XL), uncoated kraft paperboard, and duplex boards depending on brand feel and budget.',
  },
  {
    title: 'GSM Selection',
    desc: 'Commonly sourced across 250 GSM, 300 GSM, 350 GSM, and 400 GSM grades based on carton dimensions and bottle or jar weight.',
  },
  {
    title: 'Lamination & Coatings',
    desc: 'Matte, gloss, velvet/soft-touch lamination, aqueous varnish, and selective Spot UV highlights to protect ink and elevate hand feel.',
  },
  {
    title: 'Foiling & Embossing',
    desc: 'Hot metallic foil stamping (gold, silver, rose gold, copper) and precision blind embossing or debossing for fragrance and skincare brands.',
  },
  {
    title: 'Die Cutting & Window Patching',
    desc: 'Custom structural silhouettes, auto-lock bottoms, hang tabs, inner inserts, and transparent window patching for food and retail goods.',
  },
  {
    title: 'Custom Printing, Folding & Pasting',
    desc: 'Multi-colour offset printing with sharp colour consistency, accurate creasing, side-seam pasting, and flat-packed delivery.',
  },
];

export function MonoCartonsPage() {
  const { products } = useSite();
  const navigate = useNavigate();

  const monoProducts = useMemo(
    () => products.filter((p) => p.category === 'mono_carton' && p.isVisible),
    [products]
  );

  const schema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Custom Printed Mono Cartons Supply',
      provider: { '@type': 'Organization', name: 'PACKORA' },
      areaServed: ['Ahmedabad', 'Gujarat', 'India'],
      description:
        'Custom printed paperboard mono cartons for perfume, cosmetics, skincare, pharmaceuticals, food, and retail brands across Gujarat and Pan India.',
    }),
    []
  );

  useSEO({
    title: 'Custom Printed Mono Cartons | Perfume, Cosmetic & Retail Packaging – PACKORA',
    description:
      'Source custom printed mono cartons for perfumes, cosmetics, skincare, pharma, food, and FMCG from PACKORA in Ahmedabad, Gujarat with Pan-India supply.',
    path: '/mono-cartons',
    jsonLd: schema,
  });

  // Dedicated Mono Carton Enquiry Form State
  const [productCategory, setProductCategory] = useState('Perfume Boxes');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState('mm');
  const [boardGsm, setBoardGsm] = useState('350 GSM SBS / FBB');
  const [printing, setPrinting] = useState('Multi-Colour Offset (CMYK)');
  const [selectedFinishes, setSelectedFinishes] = useState<string[]>(['Matte Lamination']);
  const [quantity, setQuantity] = useState('1,000');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleFinish = (finish: string) => {
    setSelectedFinishes((prev) =>
      prev.includes(finish) ? prev.filter((f) => f !== finish) : [...prev, finish]
    );
  };

  const handleSelectCarton = (name: string) => {
    setProductCategory(name);
    document.getElementById('mono-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (mobile.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter a valid mobile or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry({
        enquiryType: 'mono_carton_product',
        category: 'Mono Carton',
        productType: productCategory,
        quantity,
        fullName,
        businessName,
        mobile,
        whatsapp: mobile,
        email,
        city,
        additionalNotes,
        attachments,
        specifications: {
          length,
          width,
          height,
          unit,
          boardGsm,
          printing,
          finishing: selectedFinishes.join(', '),
        },
      });

      trackEvent('product_enquiry', { category: 'Mono Carton', product: productCategory }, referenceId);

      const summary: ThankYouSummary = {
        referenceId,
        category: 'Mono Carton',
        productType: productCategory,
        quantity,
        fullName,
        businessName,
        city,
        state: '',
        enquiryType: 'mono_carton_product',
      };
      navigate('/thank-you', { state: summary });
    } catch (err) {
      console.error(err);
      setError('Unable to submit enquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = buildPackoraWhatsAppMessage({
    product: `custom printed mono cartons (${productCategory})`,
    quantity: quantity || '1,000',
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8] py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Mono Cartons' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-3">
                Printed Paperboard Mono Cartons
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#202522] leading-[1.1]">
                Packaging That Makes Your Product Stand Out.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#30332F] leading-relaxed">
                Custom printed mono cartons for brands that care about presentation, protection and identity.
              </p>
              <p className="mt-3 text-sm text-[#5C615A] leading-relaxed">
                Whether you are launching a perfume line, skincare SKU, pharmaceutical product, or retail food range, PACKORA coordinates board selection, print finishing, and dependable supply through specialised partners.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#mono-enquiry-form"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
                >
                  Request Mono Carton Quote
                  <ArrowRight className="w-4 h-4" />
                </a>
                <WhatsAppActionButton
                  message={waMessage}
                  contextLabel="mono_carton_hero"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#C7C1B5] bg-white text-[#202522] text-sm font-semibold hover:border-[#202522] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Enquiry
                </WhatsAppActionButton>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] rounded-xl overflow-hidden border border-[#E5E1D8] bg-[#EDE9DF]">
                <SafeImage
                  src={PACKORA_IMAGES.monoCartons}
                  alt="Custom printed matte charcoal, warm ivory, and sage green luxury mono cartons with foil accents"
                  eager
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mono Carton Categories */}
      <section className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2">
              Mono Carton Categories
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
              Folding Cartons Tailored for Every Shelf
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {monoProducts.map((prod) => (
              <article
                key={prod.id}
                className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE8]">
                  <SafeImage
                    src={prod.imageUrl || PACKORA_IMAGES.monoCartons}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#202522] mb-2">
                      {prod.name}
                    </h3>
                    <p className="text-xs text-[#5C615A] leading-relaxed mb-3">
                      {prod.shortDescription}
                    </p>
                    <p className="text-xs text-[#30332F] leading-relaxed">
                      {prod.specifications}
                    </p>
                  </div>
                  <div className="mt-4 pt-3.5 border-t border-[#F0EDE6] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleSelectCarton(prod.name)}
                      className="text-xs font-semibold text-[#202522] hover:text-[#6D7F67] cursor-pointer"
                    >
                      Enquire Now →
                    </button>
                    <WhatsAppActionButton
                      message={buildPackoraWhatsAppMessage({ product: prod.name })}
                      contextLabel={`mono_card_${prod.slug}`}
                      className="text-xs font-medium text-[#5C615A] hover:text-[#202522] cursor-pointer"
                    >
                      WhatsApp
                    </WhatsAppActionButton>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Board, Print & Finishing Capabilities */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2.5">
                Materials &amp; Finishes
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
                Board, Printing &amp; Finishing Options
              </h2>
              <p className="mt-3 text-sm text-[#5C615A] leading-relaxed">
                All paperboard grades, coatings, metallic foils, embossing, and structural cutouts are arranged subject to product feasibility, order volume, and supplier availability.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E1D8]">
                <SafeImage
                  src={PACKORA_IMAGES.perfumeCosmetic}
                  alt="Perfume and skincare mono cartons in matte sage, ivory, and kraft paperboard"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E1D8]">
                <SafeImage
                  src={PACKORA_IMAGES.foodRetail}
                  alt="Food and pharmaceutical retail mono cartons with crisp structural folds"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MONO_CAPABILITIES.map((cap, i) => (
              <div
                key={cap.title}
                className="p-6 bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl"
              >
                <span className="font-mono text-xs text-[#6D7F67] tabular-nums">
                  0{i + 1}
                </span>
                <h3 className="mt-2 text-base font-bold text-[#202522]">
                  {cap.title}
                </h3>
                <p className="mt-2 text-sm text-[#5C615A] leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Mono Carton Enquiry Form */}
      <section id="mono-enquiry-form" className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-10">
            <div className="mb-8 pb-6 border-b border-[#EFECE5]">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2">
                Custom Mono Carton Quotation
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#202522]">
                Share Your Mono Carton Specifications &amp; Artwork
              </h2>
              <p className="mt-2 text-sm text-[#5C615A]">
                Attach existing artwork or product reference photos so our team can review print and finishing feasibility accurately.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="mc-cat" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Product Category *
                  </label>
                  <select
                    id="mc-cat"
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    {monoProducts.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Custom Mono Carton">Custom Mono Carton</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="mc-gsm" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Preferred Board &amp; GSM
                  </label>
                  <select
                    id="mc-gsm"
                    value={boardGsm}
                    onChange={(e) => setBoardGsm(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    <option value="300 GSM SBS / FBB">300 GSM SBS / FBB</option>
                    <option value="350 GSM SBS / FBB">350 GSM SBS / FBB</option>
                    <option value="400 GSM Heavy SBS">400 GSM Heavy SBS</option>
                    <option value="300–350 GSM Kraft Paperboard">300–350 GSM Kraft Paperboard</option>
                    <option value="Duplex Board (Economical)">Duplex Board (Economical)</option>
                    <option value="Need Recommendation">Need Recommendation</option>
                  </select>
                </div>
              </div>

              {/* Dimensions */}
              <div>
                <span className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Carton Dimensions (Length × Width × Height)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    placeholder="Length"
                    aria-label="Length"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                  <input
                    type="text"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    placeholder="Width"
                    aria-label="Width"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                  <input
                    type="text"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="Height"
                    aria-label="Height"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    aria-label="Unit"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    <option value="mm">mm</option>
                    <option value="cm">cm</option>
                    <option value="inches">inches</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="mc-print" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Printing Requirement
                  </label>
                  <select
                    id="mc-print"
                    value={printing}
                    onChange={(e) => setPrinting(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    <option value="Multi-Colour Offset (CMYK)">Multi-Colour Offset (CMYK)</option>
                    <option value="CMYK + Special Pantone">CMYK + Special Pantone</option>
                    <option value="Single / Two-Colour Minimal Print">Single / Two-Colour Minimal Print</option>
                    <option value="Inside & Outside Printing">Inside &amp; Outside Printing</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="mc-qty" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Estimated Quantity *
                  </label>
                  <input
                    id="mc-qty"
                    type="text"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g., 500, 1,000, 5,000"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
              </div>

              {/* Finishing Preferences */}
              <div>
                <span className="block text-xs font-semibold text-[#202522] mb-2">
                  Finishing Preferences (Subject to Feasibility)
                </span>
                <div className="flex flex-wrap gap-2">
                  {FINISHING_OPTIONS.map((finish) => {
                    const active = selectedFinishes.includes(finish);
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => toggleFinish(finish)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#202522] text-white border-[#202522]'
                            : 'bg-[#FAF8F4] text-[#30332F] border-[#DCD7CC] hover:border-[#202522]'
                        }`}
                      >
                        {finish}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Artwork / Reference Upload */}
              <FileUploadField
                files={attachments}
                onChange={setAttachments}
                label="Upload Artwork or Reference Images (Optional)"
              />

              {/* Customer Info */}
              <div className="pt-4 border-t border-[#EFECE5] grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="mc-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="mc-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="mc-biz" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Brand / Company Name
                  </label>
                  <input
                    id="mc-biz"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Your brand"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="mc-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    id="mc-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="mc-email" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="mc-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@brand.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="mc-city" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Delivery City &amp; State
                  </label>
                  <input
                    id="mc-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Ahmedabad, Gujarat / Mumbai, Maharashtra"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="mc-notes" className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Additional Instructions (Number of SKUs, bottle/jar details, inner liner needs, etc.)
                </label>
                <textarea
                  id="mc-notes"
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Share SKU counts or special structural requirements..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 font-medium" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Request...' : 'Submit Mono Carton Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
