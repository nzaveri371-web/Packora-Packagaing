import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle, Send } from 'lucide-react';
import { PACKORA_IMAGES } from '../data/defaults';
import {
  buildPackoraWhatsAppMessage,
  useSite,
} from '../context/SiteContext';
import { Breadcrumbs, WhatsAppActionButton } from '../components/Layout';
import { SafeImage } from '../components/SafeImage';
import { submitEnquiry } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import { useSEO } from '../lib/seo';
import type { ThankYouSummary } from '../types/packora';

function CorrugatedPlyDiagram() {
  return (
    <div className="bg-[#F7F5EF] border border-[#E5E1D8] rounded-xl p-6 sm:p-8">
      <h3 className="text-base font-bold text-[#202522] mb-1">
        Corrugated Board Wall Construction
      </h3>
      <p className="text-xs text-[#5C615A] mb-6">
        Structural cross-section comparison of 3-Ply, 5-Ply, and 7-Ply corrugated sheets.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 3-Ply */}
        <div className="bg-white border border-[#E5E1D8] rounded-lg p-4">
          <svg viewBox="0 0 220 70" className="w-full h-16 mb-3" aria-label="3-Ply single wall corrugated cross section">
            <rect x="8" y="14" width="204" height="6" rx="1" fill="#B58C63" />
            <path
              d="M8 35 Q 20 18, 32 35 T 56 35 T 80 35 T 104 35 T 128 35 T 152 35 T 176 35 T 200 35 T 212 35"
              fill="none"
              stroke="#966F48"
              strokeWidth="3"
            />
            <rect x="8" y="48" width="204" height="6" rx="1" fill="#B58C63" />
          </svg>
          <p className="text-sm font-bold text-[#202522]">3-Ply (Single Wall)</p>
          <p className="text-xs text-[#5C615A] mt-1">
            2 liners + 1 fluted medium. Ideal for lightweight ecommerce parcels, apparel, and retail kits.
          </p>
        </div>

        {/* 5-Ply */}
        <div className="bg-white border border-[#E5E1D8] rounded-lg p-4">
          <svg viewBox="0 0 220 70" className="w-full h-16 mb-3" aria-label="5-Ply double wall corrugated cross section">
            <rect x="8" y="6" width="204" height="5" rx="1" fill="#B58C63" />
            <path
              d="M8 21 Q 18 10, 28 21 T 48 21 T 68 21 T 88 21 T 108 21 T 128 21 T 148 21 T 168 21 T 188 21 T 208 21"
              fill="none"
              stroke="#966F48"
              strokeWidth="2.4"
            />
            <rect x="8" y="31" width="204" height="5" rx="1" fill="#B58C63" />
            <path
              d="M8 46 Q 22 35, 36 46 T 64 46 T 92 46 T 120 46 T 148 46 T 176 46 T 204 46"
              fill="none"
              stroke="#966F48"
              strokeWidth="2.4"
            />
            <rect x="8" y="57" width="204" height="5" rx="1" fill="#B58C63" />
          </svg>
          <p className="text-sm font-bold text-[#202522]">5-Ply (Double Wall)</p>
          <p className="text-xs text-[#5C615A] mt-1">
            3 liners + 2 fluted layers. High stacking &amp; crush protection for heavy, fragile, or long-distance cargo.
          </p>
        </div>

        {/* 7-Ply */}
        <div className="bg-white border border-[#E5E1D8] rounded-lg p-4">
          <svg viewBox="0 0 220 70" className="w-full h-16 mb-3" aria-label="7-Ply triple wall corrugated cross section">
            <rect x="8" y="4" width="204" height="4" rx="1" fill="#B58C63" />
            <path d="M8 15 Q 18 8, 28 15 T 48 15 T 68 15 T 88 15 T 108 15 T 128 15 T 148 15 T 168 15 T 188 15 T 208 15" fill="none" stroke="#966F48" strokeWidth="2" />
            <rect x="8" y="23" width="204" height="4" rx="1" fill="#B58C63" />
            <path d="M8 34 Q 18 27, 28 34 T 48 34 T 68 34 T 88 34 T 108 34 T 128 34 T 148 34 T 168 34 T 188 34 T 208 34" fill="none" stroke="#966F48" strokeWidth="2" />
            <rect x="8" y="42" width="204" height="4" rx="1" fill="#B58C63" />
            <path d="M8 53 Q 18 46, 28 53 T 48 53 T 68 53 T 88 53 T 108 53 T 128 53 T 148 53 T 168 53 T 188 53 T 208 53" fill="none" stroke="#966F48" strokeWidth="2" />
            <rect x="8" y="61" width="204" height="4" rx="1" fill="#B58C63" />
          </svg>
          <p className="text-sm font-bold text-[#202522]">7-Ply (Triple Wall)</p>
          <p className="text-xs text-[#5C615A] mt-1">
            4 liners + 3 fluted layers. Engineered for industrial equipment, bulk exports, and heavy pallet loads.
          </p>
        </div>
      </div>
    </div>
  );
}

export function CorrugatedBoxesPage() {
  const { products } = useSite();
  const navigate = useNavigate();

  const corrugatedProducts = useMemo(
    () => products.filter((p) => p.category === 'corrugated' && p.isVisible),
    [products]
  );

  const productSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Custom Corrugated Boxes Supply',
      provider: { '@type': 'Organization', name: 'PACKORA' },
      areaServed: ['Ahmedabad', 'Gujarat', 'India'],
      description:
        'Sourcing and supply of 3-ply, 5-ply, 7-ply, printed, plain brown, ecommerce shipping, mailer, and die-cut corrugated boxes across Gujarat and Pan India.',
    }),
    []
  );

  useSEO({
    title: 'Corrugated Boxes in Ahmedabad & Gujarat | 3-Ply, 5-Ply & Custom Shipping Boxes – PACKORA',
    description:
      'Source custom 3-ply, 5-ply, 7-ply, printed, die-cut, and ecommerce corrugated boxes from PACKORA in Ahmedabad, Gujarat with Pan-India supply.',
    path: '/corrugated-boxes',
    jsonLd: productSchema,
  });

  // Dedicated Corrugated Enquiry Form State
  const [boxType, setBoxType] = useState('3-Ply Corrugated Boxes');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState('inches');
  const [ply, setPly] = useState('3-Ply');
  const [printing, setPrinting] = useState('Plain Brown (Unprinted)');
  const [quantity, setQuantity] = useState('500');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSelectProductForEnquiry = (productName: string) => {
    setBoxType(productName);
    if (productName.includes('5-Ply')) setPly('5-Ply');
    else if (productName.includes('7-Ply')) setPly('7-Ply');
    else if (productName.includes('3-Ply')) setPly('3-Ply');
    const el = document.getElementById('corrugated-enquiry-form');
    el?.scrollIntoView({ behavior: 'smooth' });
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
        enquiryType: 'corrugated_product',
        category: 'Corrugated Box',
        productType: boxType,
        quantity,
        fullName,
        businessName,
        mobile,
        whatsapp: mobile,
        email,
        city: deliveryLocation,
        additionalNotes,
        specifications: {
          length,
          width,
          height,
          unit,
          ply,
          printing,
          deliveryLocation,
        },
      });

      trackEvent('product_enquiry', { category: 'Corrugated Box', product: boxType }, referenceId);

      const summary: ThankYouSummary = {
        referenceId,
        category: 'Corrugated Box',
        productType: boxType,
        quantity,
        fullName,
        businessName,
        city: deliveryLocation,
        state: '',
        enquiryType: 'corrugated_product',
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
    product: 'customised corrugated boxes',
    quantity: quantity || '500',
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8] py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Corrugated Boxes' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-3">
                Corrugated Packaging Solutions
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#202522] leading-[1.1]">
                Corrugated Boxes Designed for Protection, Performance &amp; Delivery.
              </h1>
              <p className="mt-5 text-base text-[#5C615A] leading-relaxed">
                From lightweight 3-ply ecommerce shipping cartons to reinforced 5-ply and 7-ply industrial boxes, PACKORA sources consistent corrugated packaging for businesses in Ahmedabad, across Gujarat, and Pan India.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#corrugated-enquiry-form"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
                >
                  Request Corrugated Quote
                  <ArrowRight className="w-4 h-4" />
                </a>
                <WhatsAppActionButton
                  message={waMessage}
                  contextLabel="corrugated_hero"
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
                  src={PACKORA_IMAGES.corrugated}
                  alt="3-ply and 5-ply kraft corrugated shipping boxes and die-cut mailer"
                  eager
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories Grid */}
      <section className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2">
              Product Range
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
              Corrugated Box Categories We Source
            </h2>
            <p className="mt-2.5 text-sm text-[#5C615A]">
              Select any box type below to pre-fill your custom sizing and ply enquiry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {corrugatedProducts.map((prod) => (
              <article
                key={prod.id}
                className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE8]">
                  <SafeImage
                    src={prod.imageUrl || PACKORA_IMAGES.corrugated}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#202522] mb-2">
                      {prod.name}
                    </h3>
                    <p className="text-sm text-[#5C615A] leading-relaxed mb-4">
                      {prod.shortDescription}
                    </p>
                    <p className="text-xs text-[#30332F] leading-relaxed pb-3 border-b border-[#F0EDE6]">
                      <span className="font-semibold">Specs:</span> {prod.specifications}
                    </p>
                    <p className="text-xs text-[#5C615A] mt-3">
                      <span className="font-semibold text-[#202522]">Common Uses:</span> {prod.applications}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#F0EDE6] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectProductForEnquiry(prod.name)}
                      className="text-xs font-semibold text-[#202522] hover:text-[#6D7F67] cursor-pointer"
                    >
                      Enquire About This Box →
                    </button>
                    <WhatsAppActionButton
                      message={buildPackoraWhatsAppMessage({ product: prod.name })}
                      contextLabel={`corrugated_card_${prod.slug}`}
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

      {/* Technical Guide */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2.5">
                Technical Specifications Guide
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
                Understanding Corrugated Box Engineering
              </h2>
              <p className="mt-4 text-sm text-[#5C615A] leading-relaxed">
                Corrugated packaging combines flat linerboards with an arched fluted inner layer. That fluted structure absorbs transit shocks while keeping box weight economical for courier and road freight across India.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-5 bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl">
                <h3 className="text-sm font-bold text-[#202522] mb-2">
                  Flute Options (Subject to Sourcing)
                </h3>
                <p className="text-xs text-[#5C615A] leading-relaxed">
                  <strong>E-Flute</strong> (~1.5 mm) gives a crisp, smooth print face ideal for D2C mailers. <strong>B-Flute</strong> (~3 mm) balances puncture and crush resistance. <strong>C-Flute</strong> (~4 mm) cushions heavier goods. <strong>BC Double-Wall</strong> combines two flutes for demanding 5-ply loads.
                </p>
              </div>
              <div className="p-5 bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl">
                <h3 className="text-sm font-bold text-[#202522] mb-2">
                  Paper GSM &amp; Burst Factor (BF)
                </h3>
                <p className="text-xs text-[#5C615A] leading-relaxed">
                  Box strength depends on kraft liner GSM (commonly 120–180+ GSM) and Bursting Factor (such as 18 BF, 20 BF, 22 BF, or Virgin Kraft). Share your product weight and stacking height so we recommend practical board specifications.
                </p>
              </div>
              <div className="p-5 bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl">
                <h3 className="text-sm font-bold text-[#202522] mb-2">
                  Printing Possibilities
                </h3>
                <p className="text-xs text-[#5C615A] leading-relaxed">
                  Choose plain unprinted brown kraft, 1-to-2 colour flexo or screen printing for clean brand marks and handling icons, or multi-colour offset top-sheet lamination for retail-ready corrugated cartons.
                </p>
              </div>
              <div className="p-5 bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl">
                <h3 className="text-sm font-bold text-[#202522] mb-2">
                  Custom Dimensions &amp; Fit
                </h3>
                <p className="text-xs text-[#5C615A] leading-relaxed">
                  Oversized boxes increase courier volumetric charges and require extra filler. Specify exact internal or external L × W × H in mm, cm, or inches for snug-fit custom boxes.
                </p>
              </div>
            </div>
          </div>

          <CorrugatedPlyDiagram />
        </div>
      </section>

      {/* Dedicated Corrugated Box Enquiry Form */}
      <section id="corrugated-enquiry-form" className="py-16 sm:py-24 bg-[#FAF8F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-10">
            <div className="mb-8 pb-6 border-b border-[#EFECE5]">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2">
                Corrugated Box Quotation
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#202522]">
                Share Your Corrugated Box Specifications
              </h2>
              <p className="mt-2 text-sm text-[#5C615A]">
                All quotations are prepared individually by our sourcing team after reviewing size, board strength, and quantity feasibility.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cb-type" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Box Type *
                  </label>
                  <select
                    id="cb-type"
                    value={boxType}
                    onChange={(e) => setBoxType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    {corrugatedProducts.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Custom Corrugated Requirement">Custom Corrugated Requirement</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cb-ply" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Ply Requirement
                  </label>
                  <select
                    id="cb-ply"
                    value={ply}
                    onChange={(e) => setPly(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    <option value="3-Ply">3-Ply (Single Wall)</option>
                    <option value="5-Ply">5-Ply (Double Wall)</option>
                    <option value="7-Ply">7-Ply (Heavy-Duty Triple Wall)</option>
                    <option value="Not Sure — Need Guidance">Not Sure — Need Guidance</option>
                  </select>
                </div>
              </div>

              {/* Dimensions */}
              <div>
                <span className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Dimensions (Length × Width × Height)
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
                    aria-label="Measurement unit"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    <option value="mm">mm</option>
                    <option value="cm">cm</option>
                    <option value="inches">inches</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="cb-print" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Printing Requirement
                  </label>
                  <select
                    id="cb-print"
                    value={printing}
                    onChange={(e) => setPrinting(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  >
                    <option value="Plain Brown (Unprinted)">Plain Brown (Unprinted)</option>
                    <option value="Single Colour Logo Print">Single Colour Logo Print</option>
                    <option value="Multi-Colour Print">Multi-Colour Print</option>
                    <option value="Offset Laminated Print">Offset Laminated Print</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cb-qty" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Required Quantity *
                  </label>
                  <input
                    id="cb-qty"
                    type="text"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g., 500 or 2,000"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>

                <div>
                  <label htmlFor="cb-loc" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Delivery City / State *
                  </label>
                  <input
                    id="cb-loc"
                    type="text"
                    required
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    placeholder="e.g., Ahmedabad, Gujarat"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFECE5] grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cb-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="cb-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="cb-biz" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Business / Brand Name
                  </label>
                  <input
                    id="cb-biz"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Company name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="cb-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    id="cb-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="cb-email" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="cb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cb-notes" className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Additional Specifications (Product weight, GSM/BF preference, partitions, etc.)
                </label>
                <textarea
                  id="cb-notes"
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Share product weight or special packaging notes..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522]"
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 font-medium" role="alert">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Request...' : 'Submit Corrugated Box Enquiry'}
                </button>
                <Link
                  to="/request-quote?category=Corrugated%20Box"
                  className="text-xs font-semibold text-[#5C615A] hover:text-[#202522] underline underline-offset-4"
                >
                  Need to upload artwork? Use Full Quote Wizard
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
