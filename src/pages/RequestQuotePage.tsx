import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  Layers,
  Package,
  Send,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { FileUploadField } from '../components/FileUploadField';
import { submitEnquiry } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import { useSEO } from '../lib/seo';
import type { AttachmentItem, ThankYouSummary } from '../types/packora';

const DRAFT_KEY = 'packora_quote_wizard_draft_v1';

const STEP_LABELS = [
  'Category',
  'Product Type',
  'Specifications',
  'Quantity',
  'Upload Design',
  'Your Details',
  'Additional Notes',
  'Review & Submit',
];

const PRODUCT_TYPES_BY_CATEGORY: Record<string, string[]> = {
  'Corrugated Box': [
    '3-Ply Corrugated Box',
    '5-Ply Corrugated Box',
    '7-Ply Heavy-Duty Box',
    'Printed Corrugated Box',
    'Plain Brown RSC Box',
    'Ecommerce Shipping Box',
    'Die-Cut Mailer Box',
    'Custom-Sized Corrugated Box',
  ],
  'Mono Carton': [
    'Perfume Box',
    'Cosmetic Box',
    'Skincare Carton',
    'Pharmaceutical Carton',
    'Food Packaging Carton',
    'FMCG Retail Carton',
    'Window-Patched Carton',
    'Custom Printed Mono Carton',
  ],
  'Other Packaging': [
    'Combined Mono Carton + Outer Corrugated Box',
    'Custom Partitioned Insert Box',
    'Rigid / Gifting Packaging Enquiry',
    'Multi-SKU Brand Launch Kit',
    'Bespoke B2B Packaging Requirement',
  ],
};

const QUANTITY_PRESETS = ['100', '250', '500', '1,000', '2,500', '5,000'];

const MONO_FINISH_CHOICES = [
  'Matte Lamination',
  'Gloss Lamination',
  'Spot UV Coating',
  'Metallic Foiling',
  'Embossing / Debossing',
  'Window Patching',
];

const INDIAN_STATES = [
  'Gujarat',
  'Maharashtra',
  'Delhi NCR',
  'Karnataka',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Madhya Pradesh',
  'Haryana',
  'Punjab',
  'Kerala',
  'Other State / UT',
];

export function RequestQuotePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const startedFiredRef = useRef(false);

  useSEO({
    title: 'Request a Custom Packaging Quote | Corrugated Boxes & Mono Cartons – PACKORA',
    description:
      'Use PACKORA’s step-by-step packaging quotation wizard to submit dimensions, ply or board GSM, quantity, and artwork for corrugated boxes or mono cartons.',
    path: '/request-quote',
  });

  const [step, setStep] = useState(1);

  // Step 1 & 2
  const [category, setCategory] = useState<string>(
    searchParams.get('category') || 'Corrugated Box'
  );
  const [productType, setProductType] = useState<string>('');

  // Step 3: Specifications
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState('inches');
  const [ply, setPly] = useState('3-Ply');
  const [flute, setFlute] = useState('Not Sure — Recommend Best Option');
  const [boardGsm, setBoardGsm] = useState('');
  const [printing, setPrinting] = useState('Plain (Unprinted)');
  const [boxStyle, setBoxStyle] = useState('Regular Slotted Container (RSC)');
  const [lamination, setLamination] = useState('Matte Lamination');
  const [finishingList, setFinishingList] = useState<string[]>([]);
  const [specialFeatures, setSpecialFeatures] = useState('');

  // Step 4: Quantity
  const [quantity, setQuantity] = useState<string>(searchParams.get('quantity') || '500');
  const [customQuantity, setCustomQuantity] = useState('');

  // Step 5: Files
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);

  // Step 6: Customer Info
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Gujarat');
  const [pincode, setPincode] = useState('');

  // Step 7: Additional Requirements
  const [additionalNotes, setAdditionalNotes] = useState(
    searchParams.get('industry') ? `Industry: ${searchParams.get('industry')}\n` : ''
  );

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);

  // Restore saved draft if no explicit query params override
  useEffect(() => {
    if (!startedFiredRef.current) {
      startedFiredRef.current = true;
      trackEvent('quote_form_started', { initial_category: category }, 'wizard_start');
    }

    if (searchParams.get('category') || searchParams.get('quantity')) {
      return;
    }
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.category) {
          setCategory(parsed.category);
          setProductType(parsed.productType || '');
          setLength(parsed.length || '');
          setWidth(parsed.width || '');
          setHeight(parsed.height || '');
          setUnit(parsed.unit || 'inches');
          setPly(parsed.ply || '3-Ply');
          setFlute(parsed.flute || 'Not Sure — Recommend Best Option');
          setBoardGsm(parsed.boardGsm || '');
          setPrinting(parsed.printing || 'Plain (Unprinted)');
          setBoxStyle(parsed.boxStyle || 'Regular Slotted Container (RSC)');
          setLamination(parsed.lamination || 'Matte Lamination');
          setFinishingList(Array.isArray(parsed.finishingList) ? parsed.finishingList : []);
          setSpecialFeatures(parsed.specialFeatures || '');
          setQuantity(parsed.quantity || '500');
          setCustomQuantity(parsed.customQuantity || '');
          setFullName(parsed.fullName || '');
          setBusinessName(parsed.businessName || '');
          setMobile(parsed.mobile || '');
          setWhatsapp(parsed.whatsapp || '');
          setEmail(parsed.email || '');
          setCity(parsed.city || '');
          setStateName(parsed.stateName || 'Gujarat');
          setPincode(parsed.pincode || '');
          setAdditionalNotes(parsed.additionalNotes || '');
          setDraftRestored(true);
        }
      }
    } catch {
      // Ignore draft restore issues
    }
  }, [category, searchParams]);

  // Keep default product type synced when category changes
  useEffect(() => {
    const validOptions = PRODUCT_TYPES_BY_CATEGORY[category] || PRODUCT_TYPES_BY_CATEGORY['Other Packaging'];
    if (!productType || !validOptions.includes(productType)) {
      setProductType(validOptions[0]);
    }
    if (category === 'Mono Carton') {
      setUnit('mm');
      setPrinting('Multi-Colour Offset (CMYK)');
    } else if (category === 'Corrugated Box') {
      setUnit('inches');
      if (printing === 'Multi-Colour Offset (CMYK)') {
        setPrinting('Plain (Unprinted)');
      }
    }
  }, [category, productType, printing]);

  // Persist non-file draft automatically for abandoned-form recovery
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          category,
          productType,
          length,
          width,
          height,
          unit,
          ply,
          flute,
          boardGsm,
          printing,
          boxStyle,
          lamination,
          finishingList,
          specialFeatures,
          quantity,
          customQuantity,
          fullName,
          businessName,
          mobile,
          whatsapp,
          email,
          city,
          stateName,
          pincode,
          additionalNotes,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    category,
    productType,
    length,
    width,
    height,
    unit,
    ply,
    flute,
    boardGsm,
    printing,
    boxStyle,
    lamination,
    finishingList,
    specialFeatures,
    quantity,
    customQuantity,
    fullName,
    businessName,
    mobile,
    whatsapp,
    email,
    city,
    stateName,
    pincode,
    additionalNotes,
  ]);

  const effectiveQuantity = quantity === 'Custom' ? customQuantity.trim() : quantity;

  const toggleFinishing = (item: string) => {
    setFinishingList((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const validateCurrentStep = (): boolean => {
    setError('');
    if (step === 1 && !category) {
      setError('Please select a packaging category.');
      return false;
    }
    if (step === 2 && !productType) {
      setError('Please choose a product type.');
      return false;
    }
    if (step === 4 && !effectiveQuantity) {
      setError('Please select or enter an estimated quantity.');
      return false;
    }
    if (step === 6) {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return false;
      }
      if (mobile.replace(/[^\d]/g, '').length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return false;
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address so we can send your quotation.');
        return false;
      }
      if (!city.trim()) {
        setError('Please enter your delivery city.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    trackEvent('quote_form_step_completed', { step_number: step, step_name: STEP_LABELS[step - 1] });
    setStep((s) => Math.min(8, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setDraftRestored(false);
    setStep(1);
    setCategory('Corrugated Box');
    setLength('');
    setWidth('');
    setHeight('');
    setBoardGsm('');
    setSpecialFeatures('');
    setFullName('');
    setBusinessName('');
    setMobile('');
    setWhatsapp('');
    setEmail('');
    setCity('');
    setPincode('');
    setAdditionalNotes('');
    setAttachments([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setError('');
    try {
      const { referenceId } = await submitEnquiry({
        enquiryType: 'quote_wizard',
        category,
        productType,
        quantity: effectiveQuantity || 'To be discussed',
        fullName,
        businessName,
        mobile,
        whatsapp: sameAsMobile ? mobile : whatsapp || mobile,
        email,
        city,
        state: stateName,
        pincode,
        additionalNotes,
        attachments,
        specifications: {
          length,
          width,
          height,
          unit,
          ply: category === 'Corrugated Box' ? ply : '',
          flute: category === 'Corrugated Box' ? flute : '',
          boardGsm,
          printing,
          boxStyle: category === 'Corrugated Box' ? boxStyle : '',
          lamination: category === 'Mono Carton' ? lamination : '',
          finishing: category === 'Mono Carton' ? finishingList.join(', ') : '',
          specialFeatures,
          deliveryLocation: [city, stateName, pincode].filter(Boolean).join(', '),
        },
      });

      localStorage.removeItem(DRAFT_KEY);
      trackEvent(
        'quote_form_submitted',
        { category, product_type: productType, quantity: effectiveQuantity },
        referenceId
      );

      const summary: ThankYouSummary = {
        referenceId,
        category,
        productType,
        quantity: effectiveQuantity || 'To be discussed',
        fullName,
        businessName,
        city,
        state: stateName,
        enquiryType: 'quote_wizard',
      };
      navigate('/thank-you', { state: summary });
    } catch (err) {
      console.error(err);
      setError('Could not save your quotation request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F4] py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Request a Quote' }]} />

        <div className="mb-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2">
            Packaging Quotation Wizard
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#202522]">
            Request a Custom Packaging Quotation
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#5C615A]">
            Share your dimensions, material preferences, quantity, and artwork. Every quote is reviewed individually by our sourcing team—no automated estimates.
          </p>
        </div>

        {draftRestored && (
          <div className="mb-6 px-4 py-3 bg-[#F7F5EF] border border-[#DCD7CC] rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs text-[#30332F]">
            <span>We restored your saved quotation details from your previous session.</span>
            <button
              type="button"
              onClick={handleClearDraft}
              className="font-semibold text-[#202522] underline underline-offset-2 cursor-pointer"
            >
              Start Fresh
            </button>
          </div>
        )}

        {/* Step Indicator Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-[#5C615A] mb-2.5">
            <span className="font-semibold text-[#202522]">
              Step {step} of 8 · {STEP_LABELS[step - 1]}
            </span>
            <span className="font-mono tabular-nums">{Math.round((step / 8) * 100)}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#E5E1D8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#202522] transition-all duration-200"
              style={{ width: `${(step / 8) * 100}%` }}
            />
          </div>
          <div className="hidden md:grid grid-cols-8 gap-1 mt-3">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCompleted = stepNum < step;
              const isActive = stepNum === step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (stepNum < step) setStep(stepNum);
                  }}
                  disabled={stepNum > step}
                  className={`text-left text-[11px] truncate transition-colors ${
                    isActive
                      ? 'text-[#202522] font-bold'
                      : isCompleted
                      ? 'text-[#6D7F67] font-medium cursor-pointer hover:text-[#202522]'
                      : 'text-[#A09B90]'
                  }`}
                >
                  {stepNum}. {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Wizard Card */}
        <form onSubmit={handleSubmit} className="bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-10">
          {/* STEP 1: CATEGORY */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 1: Select Packaging Category
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Choose the primary packaging type you are looking to source.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    id: 'Corrugated Box',
                    title: 'Corrugated Box',
                    desc: '3-ply, 5-ply, 7-ply shipping cartons, mailers, and die-cut boxes.',
                    icon: Box,
                  },
                  {
                    id: 'Mono Carton',
                    title: 'Mono Carton',
                    desc: 'Printed paperboard folding cartons for perfumes, cosmetics, pharma & food.',
                    icon: Layers,
                  },
                  {
                    id: 'Other Packaging',
                    title: 'Other Packaging',
                    desc: 'Combined inner + outer box kits, inserts, or custom sourcing briefs.',
                    icon: Package,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategory(opt.id)}
                      className={`p-5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#202522] text-white border-[#202522]'
                          : 'bg-[#FAF8F4] text-[#202522] border-[#DCD7CC] hover:border-[#202522]'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 mb-3 ${active ? 'text-[#899B83]' : 'text-[#966F48]'}`}
                        aria-hidden="true"
                      />
                      <p className="text-base font-bold">{opt.title}</p>
                      <p
                        className={`text-xs mt-1.5 leading-relaxed ${
                          active ? 'text-[#C9C6BE]' : 'text-[#5C615A]'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: PRODUCT TYPE */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 2: Select Product Type
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Options tailored for <span className="font-semibold text-[#202522]">{category}</span>.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(PRODUCT_TYPES_BY_CATEGORY[category] || PRODUCT_TYPES_BY_CATEGORY['Other Packaging']).map(
                  (typeName) => {
                    const active = productType === typeName;
                    return (
                      <button
                        key={typeName}
                        type="button"
                        onClick={() => setProductType(typeName)}
                        className={`px-4 py-3.5 rounded-lg border text-left text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#202522] text-white border-[#202522]'
                            : 'bg-[#FAF8F4] text-[#202522] border-[#DCD7CC] hover:border-[#202522]'
                        }`}
                      >
                        <span>{typeName}</span>
                        {active && <Check className="w-4 h-4 text-[#899B83] shrink-0" />}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* STEP 3: SPECIFICATIONS */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 3: Box Specifications
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Share whatever dimensions or material preferences you have. Leave fields blank if you would like our team to suggest options.
                </p>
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
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                  <input
                    type="text"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    placeholder="Width"
                    aria-label="Width"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                  <input
                    type="text"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="Height"
                    aria-label="Height"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    aria-label="Measurement unit"
                    className="px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  >
                    <option value="mm">mm</option>
                    <option value="cm">cm</option>
                    <option value="inches">inches</option>
                  </select>
                </div>
              </div>

              {category === 'Corrugated Box' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="qw-ply" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Ply Strength
                    </label>
                    <select
                      id="qw-ply"
                      value={ply}
                      onChange={(e) => setPly(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="3-Ply">3-Ply (Single Wall)</option>
                      <option value="5-Ply">5-Ply (Double Wall)</option>
                      <option value="7-Ply">7-Ply (Heavy-Duty)</option>
                      <option value="Not Sure — Recommend">Not Sure — Recommend</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="qw-flute" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Flute Preference (Subject to Sourcing)
                    </label>
                    <select
                      id="qw-flute"
                      value={flute}
                      onChange={(e) => setFlute(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="Not Sure — Recommend Best Option">Not Sure — Recommend Best Option</option>
                      <option value="E-Flute (Slim / Mailers)">E-Flute (Slim / Mailers)</option>
                      <option value="B-Flute (Standard Shipping)">B-Flute (Standard Shipping)</option>
                      <option value="C-Flute (Cushioning)">C-Flute (Cushioning)</option>
                      <option value="BC Double Wall">BC Double Wall</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="qw-cgsm" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Board GSM / BF (If Known)
                    </label>
                    <input
                      id="qw-cgsm"
                      type="text"
                      value={boardGsm}
                      onChange={(e) => setBoardGsm(e.target.value)}
                      placeholder="e.g., 150 GSM Kraft / 20 BF"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="qw-cprint" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Printing
                    </label>
                    <select
                      id="qw-cprint"
                      value={printing}
                      onChange={(e) => setPrinting(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="Plain (Unprinted)">Plain (Unprinted)</option>
                      <option value="Single Colour">Single Colour</option>
                      <option value="Multi Colour">Multi Colour</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="qw-style" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Box Style
                    </label>
                    <select
                      id="qw-style"
                      value={boxStyle}
                      onChange={(e) => setBoxStyle(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="Regular Slotted Container (RSC)">Regular Slotted Container (RSC)</option>
                      <option value="Die-Cut Roll-End Mailer">Die-Cut Roll-End Mailer</option>
                      <option value="Top & Bottom Telescope Box">Top &amp; Bottom Telescope Box</option>
                      <option value="Die-Cut Tray / Partitioned Box">Die-Cut Tray / Partitioned Box</option>
                      <option value="Custom Structure">Custom Structure</option>
                    </select>
                  </div>
                </div>
              )}

              {category === 'Mono Carton' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="qw-mgsm" className="block text-xs font-semibold text-[#202522] mb-1.5">
                        Board &amp; GSM
                      </label>
                      <select
                        id="qw-mgsm"
                        value={boardGsm || '350 GSM SBS / FBB'}
                        onChange={(e) => setBoardGsm(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                      >
                        <option value="300 GSM SBS / FBB">300 GSM SBS / FBB</option>
                        <option value="350 GSM SBS / FBB">350 GSM SBS / FBB</option>
                        <option value="400 GSM Heavy SBS">400 GSM Heavy SBS</option>
                        <option value="Kraft Paperboard">Kraft Paperboard</option>
                        <option value="Duplex Board">Duplex Board</option>
                        <option value="Need Recommendation">Need Recommendation</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="qw-mprint" className="block text-xs font-semibold text-[#202522] mb-1.5">
                        Printing
                      </label>
                      <select
                        id="qw-mprint"
                        value={printing}
                        onChange={(e) => setPrinting(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                      >
                        <option value="Multi-Colour Offset (CMYK)">Multi-Colour Offset (CMYK)</option>
                        <option value="CMYK + Pantone Spot">CMYK + Pantone Spot</option>
                        <option value="Single / Two Colour">Single / Two Colour</option>
                        <option value="Inside & Outside Print">Inside &amp; Outside Print</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="qw-mlam" className="block text-xs font-semibold text-[#202522] mb-1.5">
                        Lamination
                      </label>
                      <select
                        id="qw-mlam"
                        value={lamination}
                        onChange={(e) => setLamination(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                      >
                        <option value="Matte Lamination">Matte Lamination</option>
                        <option value="Gloss Lamination">Gloss Lamination</option>
                        <option value="Soft-Touch / Velvet">Soft-Touch / Velvet</option>
                        <option value="Aqueous Varnish (No Plastic)">Aqueous Varnish (No Plastic)</option>
                        <option value="None / Uncoated">None / Uncoated</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#202522] mb-2">
                      Finishing &amp; Special Effects (Subject to Feasibility)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {MONO_FINISH_CHOICES.map((fin) => {
                        const active = finishingList.includes(fin);
                        return (
                          <button
                            key={fin}
                            type="button"
                            onClick={() => toggleFinishing(fin)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#202522] text-white border-[#202522]'
                                : 'bg-[#FAF8F4] text-[#202522] border-[#DCD7CC] hover:border-[#202522]'
                            }`}
                          >
                            {fin}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="qw-mfeat" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Special Features (Inserts, Lock Bottom, Hang Tab, Inner Liner)
                    </label>
                    <input
                      id="qw-mfeat"
                      type="text"
                      value={specialFeatures}
                      onChange={(e) => setSpecialFeatures(e.target.value)}
                      placeholder="e.g., Inner collar for 50ml perfume glass bottle"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                </div>
              )}

              {category === 'Other Packaging' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="qw-ogsm" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Material / Board Preference
                    </label>
                    <input
                      id="qw-ogsm"
                      type="text"
                      value={boardGsm}
                      onChange={(e) => setBoardGsm(e.target.value)}
                      placeholder="e.g., Kraft corrugated + SBS inner carton"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="qw-ofeat" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Special Structural Requirements
                    </label>
                    <input
                      id="qw-ofeat"
                      type="text"
                      value={specialFeatures}
                      onChange={(e) => setSpecialFeatures(e.target.value)}
                      placeholder="e.g., Multi-item hamper with die-cut dividers"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: QUANTITY */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 4: Select Estimated Quantity
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  These are enquiry quantity suggestions to help us evaluate sourcing feasibility—not guaranteed minimum order quantities for every product.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {QUANTITY_PRESETS.map((q) => {
                  const active = quantity === q;
                  return (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuantity(q)}
                      className={`py-4 px-4 rounded-lg border text-center font-mono text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#202522] text-white border-[#202522]'
                          : 'bg-[#FAF8F4] text-[#202522] border-[#DCD7CC] hover:border-[#202522]'
                      }`}
                    >
                      {q} pcs
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setQuantity('Custom')}
                  className={`py-4 px-4 rounded-lg border text-center text-sm font-semibold sm:col-span-2 transition-colors cursor-pointer ${
                    quantity === 'Custom'
                      ? 'bg-[#202522] text-white border-[#202522]'
                      : 'bg-[#FAF8F4] text-[#202522] border-[#DCD7CC] hover:border-[#202522]'
                  }`}
                >
                  Custom Quantity
                </button>
              </div>

              {quantity === 'Custom' && (
                <div>
                  <label htmlFor="qw-custom-qty" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Enter Required Quantity *
                  </label>
                  <input
                    id="qw-custom-qty"
                    type="text"
                    value={customQuantity}
                    onChange={(e) => setCustomQuantity(e.target.value)}
                    placeholder="e.g., 15,000 pieces per month"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 5: UPLOAD DESIGN */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 5: Upload Artwork or Reference Images
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Optional. Upload existing dielines, print-ready artwork, brand logos, or reference photos so we understand your visual direction.
                </p>
              </div>
              <FileUploadField files={attachments} onChange={setAttachments} />
            </div>
          )}

          {/* STEP 6: CUSTOMER INFORMATION */}
          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 6: Your Contact &amp; Delivery Information
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Where should we send your quotation and coordinate delivery options?
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="qw-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="qw-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="qw-biz" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Business / Brand Name
                  </label>
                  <input
                    id="qw-biz"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Company or brand name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="qw-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    id="qw-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="qw-wa" className="block text-xs font-semibold text-[#202522]">
                      WhatsApp Number
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[#5C615A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsMobile}
                        onChange={(e) => setSameAsMobile(e.target.checked)}
                      />
                      Same as mobile
                    </label>
                  </div>
                  <input
                    id="qw-wa"
                    type="tel"
                    disabled={sameAsMobile}
                    value={sameAsMobile ? mobile : whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg disabled:opacity-60"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="qw-email" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="qw-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="qw-city" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    City *
                  </label>
                  <input
                    id="qw-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Ahmedabad"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="qw-state" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    State *
                  </label>
                  <select
                    id="qw-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="qw-pin" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Pincode
                  </label>
                  <input
                    id="qw-pin"
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g., 380015"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: ADDITIONAL REQUIREMENTS */}
          {step === 7 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 7: Additional Requirements
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Share any target launch dates, multiple SKU counts, product weight, or special packing instructions.
                </p>
              </div>
              <div>
                <label htmlFor="qw-notes" className="block text-xs font-semibold text-[#202522] mb-1.5">
                  Special Instructions (Optional)
                </label>
                <textarea
                  id="qw-notes"
                  rows={5}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Example: Packing 100ml glass perfume bottles across 3 fragrances (500 cartons each), looking for matte finish and protective outer shipper..."
                  className="w-full px-3.5 py-3 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                />
              </div>
            </div>
          )}

          {/* STEP 8: REVIEW AND SUBMIT */}
          {step === 8 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#202522]">
                  Step 8: Review &amp; Submit Your Quote Request
                </h2>
                <p className="text-sm text-[#5C615A] mt-1">
                  Confirm your packaging specifications below. Our team will review feasibility and prepare an accurate quotation.
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl divide-y divide-[#E5E1D8] text-sm">
                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-semibold text-[#5C615A]">Category &amp; Product</span>
                  <span className="sm:col-span-2 font-semibold text-[#202522]">
                    {category} · {productType}
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-semibold text-[#5C615A]">Dimensions</span>
                  <span className="sm:col-span-2 text-[#202522] font-mono text-xs tabular-nums">
                    {length || width || height
                      ? `${length || '—'} × ${width || '—'} × ${height || '—'} ${unit}`
                      : 'To be finalised with team'}
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-semibold text-[#5C615A]">Specifications</span>
                  <span className="sm:col-span-2 text-[#202522]">
                    {category === 'Corrugated Box'
                      ? [ply, flute, boardGsm, printing, boxStyle].filter(Boolean).join(' · ')
                      : category === 'Mono Carton'
                      ? [boardGsm || 'Standard GSM', printing, lamination, finishingList.join(', '), specialFeatures]
                          .filter(Boolean)
                          .join(' · ')
                      : [boardGsm, specialFeatures].filter(Boolean).join(' · ') || 'Custom brief'}
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-semibold text-[#5C615A]">Estimated Quantity</span>
                  <span className="sm:col-span-2 font-mono font-semibold text-[#202522] tabular-nums">
                    {effectiveQuantity} pieces
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-semibold text-[#5C615A]">Uploaded Files</span>
                  <span className="sm:col-span-2 text-[#202522]">
                    {attachments.length > 0
                      ? attachments.map((a) => a.name).join(', ')
                      : 'None attached'}
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <span className="text-xs font-semibold text-[#5C615A]">Contact &amp; Location</span>
                  <div className="sm:col-span-2 text-[#202522] space-y-0.5">
                    <p className="font-semibold">
                      {fullName}
                      {businessName ? ` · ${businessName}` : ''}
                    </p>
                    <p className="text-xs text-[#5C615A] font-mono tabular-nums">
                      {mobile} · {email}
                    </p>
                    <p className="text-xs text-[#5C615A]">
                      {[city, stateName, pincode].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
                {additionalNotes.trim() && (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="text-xs font-semibold text-[#5C615A]">Additional Notes</span>
                    <p className="sm:col-span-2 text-[#30332F] whitespace-pre-line">
                      {additionalNotes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <p className="mt-5 text-xs font-semibold text-red-700" role="alert">
              {error}
            </p>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-[#EFECE5] flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#DCD7CC] text-sm font-semibold text-[#202522] hover:border-[#202522] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 8 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Quote Request...' : 'Submit My Quote Request'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
