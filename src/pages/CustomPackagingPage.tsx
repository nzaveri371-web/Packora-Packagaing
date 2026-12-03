import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { FileUploadField } from '../components/FileUploadField';
import { submitEnquiry } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import { useSEO } from '../lib/seo';
import type { AttachmentItem, ThankYouSummary } from '../types/packora';

export function CustomPackagingPage() {
  const location = useLocation();
  const navigate = useNavigate();

  useSEO({
    title: 'Custom Packaging & Bulk Order Procurement | Ahmedabad, Gujarat & India – PACKORA',
    description:
      'Submit bespoke structural packaging briefs or recurring monthly bulk procurement requirements for corrugated boxes and mono cartons across India.',
    path: '/custom-packaging',
  });

  const [activeMode, setActiveMode] = useState<'custom' | 'bulk'>(
    location.hash === '#bulk-order' ? 'bulk' : 'custom'
  );

  useEffect(() => {
    if (location.hash === '#bulk-order') {
      setActiveMode('bulk');
    }
  }, [location.hash]);

  // Custom Packaging Form State
  const [customProjectType, setCustomProjectType] = useState('Custom Structural Box + Insert');
  const [customDimensions, setCustomDimensions] = useState('');
  const [customQuantity, setCustomQuantity] = useState('500');
  const [customAttachments, setCustomAttachments] = useState<AttachmentItem[]>([]);
  const [cName, setCName] = useState('');
  const [cBusiness, setCBusiness] = useState('');
  const [cMobile, setCMobile] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cCity, setCCity] = useState('');
  const [cNotes, setCNotes] = useState('');

  // Bulk Procurement Form State
  const [bulkCategory, setBulkCategory] = useState('Corrugated Boxes & Master Cartons');
  const [monthlyVolume, setMonthlyVolume] = useState('5,000 – 15,000 boxes / month');
  const [skuCount, setSkuCount] = useState('3 – 5 SKUs');
  const [bName, setBName] = useState('');
  const [bBusiness, setBBusiness] = useState('');
  const [bMobile, setBMobile] = useState('');
  const [bEmail, setBEmail] = useState('');
  const [bLocation, setBLocation] = useState('');
  const [bNotes, setBNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (cName.trim().length < 2 || cMobile.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter your full name and a valid mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry({
        enquiryType: 'custom_packaging',
        category: 'Custom Packaging',
        productType: customProjectType,
        quantity: customQuantity,
        fullName: cName,
        businessName: cBusiness,
        mobile: cMobile,
        whatsapp: cMobile,
        email: cEmail,
        city: cCity,
        additionalNotes: cNotes,
        attachments: customAttachments,
        specifications: {
          specialFeatures: customDimensions,
        },
      });

      trackEvent('product_enquiry', { category: 'Custom Packaging', form_type: 'custom_packaging' }, referenceId);

      const summary: ThankYouSummary = {
        referenceId,
        category: 'Custom Packaging',
        productType: customProjectType,
        quantity: customQuantity,
        fullName: cName,
        businessName: cBusiness,
        city: cCity,
        state: '',
        enquiryType: 'custom_packaging',
      };
      navigate('/thank-you', { state: summary });
    } catch (err) {
      console.error(err);
      setError('Could not submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (bName.trim().length < 2 || bMobile.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter your name and a valid mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry({
        enquiryType: 'bulk_procurement',
        category: bulkCategory,
        productType: `Bulk Supply (${skuCount})`,
        quantity: monthlyVolume,
        fullName: bName,
        businessName: bBusiness,
        mobile: bMobile,
        whatsapp: bMobile,
        email: bEmail,
        city: bLocation,
        additionalNotes: bNotes,
        specifications: {
          monthlyVolume,
          specialFeatures: `Active SKUs: ${skuCount}`,
          deliveryLocation: bLocation,
        },
      });

      trackEvent('product_enquiry', { category: 'Bulk Procurement', form_type: 'bulk_procurement' }, referenceId);

      const summary: ThankYouSummary = {
        referenceId,
        category: 'Bulk Procurement',
        productType: bulkCategory,
        quantity: monthlyVolume,
        fullName: bName,
        businessName: bBusiness,
        city: bLocation,
        state: '',
        enquiryType: 'bulk_procurement',
      };
      navigate('/thank-you', { state: summary });
    } catch (err) {
      console.error(err);
      setError('Could not submit bulk procurement request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F4]">
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8] py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Custom Packaging & Bulk Orders' }]} />
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-3">
              Bespoke &amp; High-Volume Sourcing
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#202522] leading-[1.08]">
              Custom Packaging Projects &amp; Bulk B2B Procurement.
            </h1>
            <p className="mt-5 text-base text-[#5C615A] leading-relaxed">
              Need an unusual die-cut structure, coordinated brand kit, or consistent monthly supply for industrial and retail procurement? Choose the dedicated enquiry path below.
            </p>

            {/* Mode Switcher */}
            <div className="mt-8 inline-flex p-1 bg-white border border-[#DCD7CC] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setActiveMode('custom');
                  setError('');
                }}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeMode === 'custom'
                    ? 'bg-[#202522] text-white'
                    : 'text-[#5C615A] hover:text-[#202522]'
                }`}
              >
                Custom Packaging Request
              </button>
              <button
                type="button"
                id="bulk-order"
                onClick={() => {
                  setActiveMode('bulk');
                  setError('');
                }}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeMode === 'bulk'
                    ? 'bg-[#202522] text-white'
                    : 'text-[#5C615A] hover:text-[#202522]'
                }`}
              >
                Bulk Order &amp; Monthly Supply
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeMode === 'custom' ? (
            <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-10">
              <div className="mb-8 pb-6 border-b border-[#EFECE5]">
                <h2 className="text-2xl font-bold text-[#202522]">
                  Custom Packaging Brief
                </h2>
                <p className="text-sm text-[#5C615A] mt-1.5">
                  For non-standard dimensions, inner partitions, coordinated mono carton + outer shipper kits, or specialty finishes.
                </p>
              </div>

              <form onSubmit={handleCustomSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="cp-type" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Project Type
                    </label>
                    <select
                      id="cp-type"
                      value={customProjectType}
                      onChange={(e) => setCustomProjectType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="Custom Structural Box + Insert">Custom Structural Box + Insert</option>
                      <option value="Coordinated Mono Carton + Outer Mailer Kit">Coordinated Mono Carton + Outer Mailer Kit</option>
                      <option value="Custom Brand Launch Packaging">Custom Brand Launch Packaging</option>
                      <option value="Die-Cut Display / Gifting Box">Die-Cut Display / Gifting Box</option>
                      <option value="Other Special Requirement">Other Special Requirement</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cp-qty" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Tentative Quantity
                    </label>
                    <input
                      id="cp-qty"
                      type="text"
                      value={customQuantity}
                      onChange={(e) => setCustomQuantity(e.target.value)}
                      placeholder="e.g., 250 / 1,000"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cp-dims" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Approximate Dimensions or Product Size Details
                  </label>
                  <input
                    id="cp-dims"
                    type="text"
                    value={customDimensions}
                    onChange={(e) => setCustomDimensions(e.target.value)}
                    placeholder="e.g., Holds two 50ml bottles + one 30ml jar snugly"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>

                <FileUploadField
                  files={customAttachments}
                  onChange={setCustomAttachments}
                  label="Attach Reference Photos, Sketches, or Dielines"
                />

                <div className="pt-4 border-t border-[#EFECE5] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cp-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="cp-name"
                      type="text"
                      required
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="cp-biz" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Brand / Company
                    </label>
                    <input
                      id="cp-biz"
                      type="text"
                      value={cBusiness}
                      onChange={(e) => setCBusiness(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="cp-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      id="cp-mobile"
                      type="tel"
                      required
                      value={cMobile}
                      onChange={(e) => setCMobile(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="cp-email" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Email
                    </label>
                    <input
                      id="cp-email"
                      type="email"
                      value={cEmail}
                      onChange={(e) => setCEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cp-city" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      City &amp; State
                    </label>
                    <input
                      id="cp-city"
                      type="text"
                      value={cCity}
                      onChange={(e) => setCCity(e.target.value)}
                      placeholder="e.g., Ahmedabad, Gujarat"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cp-notes" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Describe Your Custom Requirement
                  </label>
                  <textarea
                    id="cp-notes"
                    rows={4}
                    value={cNotes}
                    onChange={(e) => setCNotes(e.target.value)}
                    placeholder="Tell us about your product, target unboxing feel, and any specific print or protective goals..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-red-700" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting...' : 'Submit Custom Packaging Request'}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-10">
              <div className="mb-8 pb-6 border-b border-[#EFECE5]">
                <h2 className="text-2xl font-bold text-[#202522]">
                  Bulk Procurement &amp; Scheduled Supply Enquiry
                </h2>
                <p className="text-sm text-[#5C615A] mt-1.5">
                  Designed for manufacturers, wholesalers, FMCG companies, and procurement teams sourcing consistent monthly or quarterly carton supply.
                </p>
              </div>

              <form onSubmit={handleBulkSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="bp-cat" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Primary Requirement
                    </label>
                    <select
                      id="bp-cat"
                      value={bulkCategory}
                      onChange={(e) => setBulkCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="Corrugated Boxes & Master Cartons">Corrugated Boxes &amp; Master Cartons</option>
                      <option value="Printed Mono Cartons">Printed Mono Cartons</option>
                      <option value="Both Corrugated & Mono Cartons">Both Corrugated &amp; Mono Cartons</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bp-vol" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Expected Monthly Volume
                    </label>
                    <select
                      id="bp-vol"
                      value={monthlyVolume}
                      onChange={(e) => setMonthlyVolume(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="2,500 – 5,000 boxes / month">2,500 – 5,000 boxes / month</option>
                      <option value="5,000 – 15,000 boxes / month">5,000 – 15,000 boxes / month</option>
                      <option value="15,000 – 50,000 boxes / month">15,000 – 50,000 boxes / month</option>
                      <option value="50,000+ boxes / month">50,000+ boxes / month</option>
                      <option value="One-Time Large Bulk Order">One-Time Large Bulk Order</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bp-skus" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Number of Sizes / SKUs
                    </label>
                    <select
                      id="bp-skus"
                      value={skuCount}
                      onChange={(e) => setSkuCount(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="1 – 2 SKUs">1 – 2 SKUs</option>
                      <option value="3 – 5 SKUs">3 – 5 SKUs</option>
                      <option value="6 – 15 SKUs">6 – 15 SKUs</option>
                      <option value="15+ SKUs">15+ SKUs</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EFECE5] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="bp-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Contact Person Name *
                    </label>
                    <input
                      id="bp-name"
                      type="text"
                      required
                      value={bName}
                      onChange={(e) => setBName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="bp-biz" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Company / Organization *
                    </label>
                    <input
                      id="bp-biz"
                      type="text"
                      required
                      value={bBusiness}
                      onChange={(e) => setBBusiness(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="bp-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Mobile / Office Phone *
                    </label>
                    <input
                      id="bp-mobile"
                      type="tel"
                      required
                      value={bMobile}
                      onChange={(e) => setBMobile(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="bp-email" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Business Email *
                    </label>
                    <input
                      id="bp-email"
                      type="email"
                      required
                      value={bEmail}
                      onChange={(e) => setBEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="bp-loc" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Factory / Warehouse Delivery Location *
                    </label>
                    <input
                      id="bp-loc"
                      type="text"
                      required
                      value={bLocation}
                      onChange={(e) => setBLocation(e.target.value)}
                      placeholder="City, Industrial Area / GIDC, State"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bp-notes" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Specifications, Delivery Schedule &amp; Commercial Notes
                  </label>
                  <textarea
                    id="bp-notes"
                    rows={4}
                    value={bNotes}
                    onChange={(e) => setBNotes(e.target.value)}
                    placeholder="Share approximate sizes, ply/GSM grades, staggered dispatch needs, or GST billing requirements..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-red-700" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting...' : 'Submit Bulk Procurement Enquiry'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
