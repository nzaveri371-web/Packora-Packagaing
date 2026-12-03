import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Copy,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import {
  buildPackoraWhatsAppMessage,
  useSite,
} from '../context/SiteContext';
import { submitEnquiry } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import type { ThankYouSummary } from '../types/packora';

export function PackoraLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2.5L24.5 8.2V19.8L14 25.5L3.5 19.8V8.2L14 2.5Z"
          stroke={light ? '#F7F5EF' : '#202522'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M3.5 8.2L14 14L24.5 8.2"
          stroke={light ? '#F7F5EF' : '#202522'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M14 14V25.5"
          stroke={light ? '#899B83' : '#B58C63'}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M8.8 5.4L19.2 11.1"
          stroke={light ? '#899B83' : '#899B83'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-extrabold tracking-[0.12em] ${
          light ? 'text-[#F7F5EF]' : 'text-[#202522]'
        }`}
      >
        PACKORA
      </span>
    </span>
  );
}

export function WhatsAppActionButton({
  message,
  contextLabel,
  className = '',
  children,
  ariaLabel,
}: {
  message: string;
  contextLabel: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  const { getWhatsAppHref, handleWhatsAppAction } = useSite();
  const href = getWhatsAppHref(message);

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('whatsapp_clicked', { location: contextLabel })}
        className={className}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => handleWhatsAppAction(message, contextLabel)}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#5C615A] mb-6">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="hover:text-[#202522] transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-[#A29D93]" aria-hidden="true" />
            {item.to && idx < items.length - 1 ? (
              <Link to={item.to} className="hover:text-[#202522] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#202522] font-medium">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function QuickEnquiryDrawer() {
  const { quickEnquiryOpen, quickEnquiryDefaultProduct, closeQuickEnquiry } = useSite();
  const navigate = useNavigate();

  const [category, setCategory] = useState('Corrugated Box');
  const [productType, setProductType] = useState('');
  const [quantity, setQuantity] = useState('500');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (quickEnquiryDefaultProduct) {
      setProductType(quickEnquiryDefaultProduct);
      if (quickEnquiryDefaultProduct.toLowerCase().includes('mono') ||
          quickEnquiryDefaultProduct.toLowerCase().includes('perfume') ||
          quickEnquiryDefaultProduct.toLowerCase().includes('cosmetic') ||
          quickEnquiryDefaultProduct.toLowerCase().includes('skincare') ||
          quickEnquiryDefaultProduct.toLowerCase().includes('carton')) {
        setCategory('Mono Carton');
      } else {
        setCategory('Corrugated Box');
      }
    }
  }, [quickEnquiryDefaultProduct]);

  if (!quickEnquiryOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (mobile.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry({
        enquiryType: 'quick_enquiry',
        category,
        productType: productType || category,
        quantity,
        fullName,
        businessName,
        mobile,
        whatsapp: mobile,
        city,
        additionalNotes: notes,
      });

      trackEvent('product_enquiry', { category, form_type: 'quick_enquiry' }, referenceId);
      closeQuickEnquiry();

      const summary: ThankYouSummary = {
        referenceId,
        category,
        productType: productType || category,
        quantity,
        fullName,
        businessName,
        city,
        state: '',
        enquiryType: 'quick_enquiry',
      };
      navigate('/thank-you', { state: summary });
    } catch (err) {
      console.error(err);
      setError('Could not submit your enquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#202522]/45 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={closeQuickEnquiry}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-enquiry-title"
        className="relative z-10 w-full max-w-md bg-white h-full overflow-y-auto border-l border-[#E5E1D8] p-6 sm:p-8 flex flex-col"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E5E1D8]">
          <div>
            <h2 id="quick-enquiry-title" className="text-xl font-bold text-[#202522]">
              Quick Packaging Enquiry
            </h2>
            <p className="text-xs text-[#5C615A] mt-1">
              Share your basic requirement. Our team will review feasibility and contact you.
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuickEnquiry}
            className="p-2 text-[#5C615A] hover:text-[#202522] cursor-pointer"
            aria-label="Close quick enquiry"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 flex-1">
          <div>
            <label htmlFor="qe-category" className="block text-xs font-semibold text-[#202522] mb-1.5">
              Packaging Category
            </label>
            <select
              id="qe-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
            >
              <option value="Corrugated Box">Corrugated Box</option>
              <option value="Mono Carton">Mono Carton</option>
              <option value="Both / Custom Packaging">Both / Custom Packaging</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="qe-product" className="block text-xs font-semibold text-[#202522] mb-1.5">
                Box / Product Type
              </label>
              <input
                id="qe-product"
                type="text"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
                placeholder="e.g., 5-Ply Mailer"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
              />
            </div>
            <div>
              <label htmlFor="qe-qty" className="block text-xs font-semibold text-[#202522] mb-1.5">
                Est. Quantity
              </label>
              <input
                id="qe-qty"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 500"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="qe-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
              Full Name *
            </label>
            <input
              id="qe-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="qe-business" className="block text-xs font-semibold text-[#202522] mb-1.5">
                Brand / Company
              </label>
              <input
                id="qe-business"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
              />
            </div>
            <div>
              <label htmlFor="qe-city" className="block text-xs font-semibold text-[#202522] mb-1.5">
                City
              </label>
              <input
                id="qe-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Ahmedabad"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="qe-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
              Mobile / WhatsApp Number *
            </label>
            <input
              id="qe-mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
            />
          </div>

          <div>
            <label htmlFor="qe-notes" className="block text-xs font-semibold text-[#202522] mb-1.5">
              Dimensions or Notes
            </label>
            <textarea
              id="qe-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Size (L × W × H), ply, print colours, or product details..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg text-[#202522] focus:border-[#202522]"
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
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting Enquiry...' : 'Submit Quick Enquiry'}
          </button>

          <p className="text-xs text-center text-[#5C615A] pt-1">
            Need to upload artwork or exact specs?{' '}
            <Link
              to="/request-quote"
              onClick={closeQuickEnquiry}
              className="text-[#202522] font-semibold underline underline-offset-2"
            >
              Open Full Quotation Wizard
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

function WhatsAppFallbackModal() {
  const { whatsAppPrompt, closeWhatsAppPrompt, openQuickEnquiry } = useSite();
  const [copied, setCopied] = useState(false);

  if (!whatsAppPrompt.open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsAppPrompt.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202522]/50 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={closeWhatsAppPrompt} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wa-modal-title"
        className="relative z-10 max-w-md w-full bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#899B83]/20 text-[#202522] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 id="wa-modal-title" className="text-lg font-bold text-[#202522]">
              WhatsApp Enquiry Message
            </h3>
          </div>
          <button
            type="button"
            onClick={closeWhatsAppPrompt}
            className="p-1.5 text-[#5C615A] hover:text-[#202522] cursor-pointer"
            aria-label="Close WhatsApp modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#5C615A] leading-relaxed mb-4">
          Direct WhatsApp chat activates automatically once the business WhatsApp number is configured in Admin Settings. You can copy your pre-filled requirement below or submit it directly to our quotation queue right now.
        </p>

        <div className="bg-[#F7F5EF] border border-[#E5E1D8] rounded-lg p-3.5 text-sm text-[#202522] leading-relaxed mb-4">
          {whatsAppPrompt.message}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCD7CC] text-sm font-semibold text-[#202522] hover:bg-[#F7F5EF] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#6D7F67]" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Message'}
          </button>
          <button
            type="button"
            onClick={() => {
              closeWhatsAppPrompt();
              openQuickEnquiry();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors cursor-pointer"
          >
            Submit Enquiry Online
          </button>
        </div>
      </div>
    </div>
  );
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Corrugated Boxes', to: '/corrugated-boxes' },
  { label: 'Mono Cartons', to: '/mono-cartons' },
  { label: 'Industries', to: '/industries' },
  { label: 'About Us', to: '/about' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings, openQuickEnquiry } = useSite();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const defaultWaMsg = buildPackoraWhatsAppMessage({
    product: 'custom corrugated boxes or mono cartons',
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#30332F]">
      {/* Sticky Single-Row 3-Zone Header */}
      <header className="sticky top-0 z-40 h-16 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link to="/" aria-label="PACKORA Home" className="whitespace-nowrap shrink-0">
            <PackoraLogo />
          </Link>

          {/* Zone 2: 5 Single-Line Nav Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#202522] border-[#202522] font-semibold'
                      : 'text-[#5C615A] border-transparent hover:text-[#202522] hover:border-[#C7C1B5]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Primary Quote CTA + WhatsApp Affordance */}
          <div className="flex items-center gap-2.5 shrink-0">
            <WhatsAppActionButton
              message={defaultWaMsg}
              contextLabel="header_nav"
              ariaLabel="Enquire on WhatsApp"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCD7CC] bg-white text-[#202522] hover:border-[#899B83] hover:text-[#6D7F67] transition-colors cursor-pointer shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
            </WhatsAppActionButton>

            <Link
              to="/request-quote"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] transition-colors whitespace-nowrap shrink-0"
            >
              Request a Quote
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCD7CC] bg-white text-[#202522] cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-[#FAF8F4] border-t border-[#E5E1D8] overflow-y-auto px-6 py-6 flex flex-col justify-between">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {[
              ...NAV_LINKS,
              { label: 'Custom Packaging', to: '/custom-packaging' },
              { label: 'FAQ', to: '/faq' },
              { label: 'Contact Us', to: '/contact' },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `py-3 text-base font-medium border-b border-[#E5E1D8] ${
                    isActive ? 'text-[#202522] font-bold' : 'text-[#5C615A]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-6 space-y-3">
            <Link
              to="/request-quote"
              className="w-full inline-flex items-center justify-center px-5 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold"
            >
              Request a Quote
            </Link>
            <WhatsAppActionButton
              message={defaultWaMsg}
              contextLabel="mobile_drawer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-[#202522] text-[#202522] text-sm font-semibold bg-white cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Enquiry
            </WhatsAppActionButton>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#202522] text-[#D7D4CC] border-t border-[#2E3430]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#343B36]">
            {/* Brand & Positioning */}
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" aria-label="PACKORA Home">
                <PackoraLogo light />
              </Link>
              <p className="text-sm text-[#B8B5AC] leading-relaxed max-w-sm">
                Premium Packaging. Practical Pricing. Reliable Supply. A dedicated B2B packaging sourcing and supply partner for corrugated boxes and custom printed mono cartons across Gujarat and Pan India.
              </p>
              <div className="flex items-center gap-4 pt-1 text-xs text-[#A3A8A0]">
                <WhatsAppActionButton
                  message={defaultWaMsg}
                  contextLabel="footer_social"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  WhatsApp
                </WhatsAppActionButton>
                {settings.instagramUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Instagram
                    </a>
                  </>
                )}
                {settings.linkedinUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      LinkedIn
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Packaging Solutions */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#F7F5EF]">Packaging</h3>
              <ul className="space-y-2.5 text-sm text-[#B8B5AC]">
                <li>
                  <Link to="/corrugated-boxes" className="hover:text-white transition-colors">
                    Corrugated Boxes
                  </Link>
                </li>
                <li>
                  <Link to="/mono-cartons" className="hover:text-white transition-colors">
                    Mono Cartons
                  </Link>
                </li>
                <li>
                  <Link to="/custom-packaging" className="hover:text-white transition-colors">
                    Custom Packaging
                  </Link>
                </li>
                <li>
                  <Link to="/industries" className="hover:text-white transition-colors">
                    Industries We Serve
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Navigation */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#F7F5EF]">Company</h3>
              <ul className="space-y-2.5 text-sm text-[#B8B5AC]">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About PACKORA
                  </Link>
                </li>
                <li>
                  <Link to="/request-quote" className="hover:text-white transition-colors">
                    Request a Quote
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Info (Admin Editable) */}
            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#F7F5EF]">Contact &amp; Enquiries</h3>
              <ul className="space-y-3 text-sm text-[#B8B5AC]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#899B83] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settings.contactAddress}</span>
                </li>
                {settings.contactPhone && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#899B83] shrink-0" aria-hidden="true" />
                    <a
                      href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`}
                      onClick={() => trackEvent('phone_clicked', { location: 'footer' })}
                      className="hover:text-white transition-colors font-mono tabular-nums"
                    >
                      {settings.contactPhone}
                    </a>
                  </li>
                )}
                {settings.contactEmail && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#899B83] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      onClick={() => trackEvent('email_clicked', { location: 'footer' })}
                      className="hover:text-white transition-colors"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openQuickEnquiry()}
                  className="px-4 py-2 rounded-lg bg-[#F7F5EF] text-[#202522] text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
                >
                  Quick Enquiry
                </button>
                <WhatsAppActionButton
                  message={defaultWaMsg}
                  contextLabel="footer_cta"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#444D46] text-[#F7F5EF] text-xs font-semibold hover:border-[#899B83] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Us
                </WhatsAppActionButton>
              </div>
            </div>
          </div>

          {/* Bottom Legal Row */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#91968E]">
            <p>© {new Date().getFullYear()} PACKORA. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/admin" className="hover:text-white transition-colors">
                Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp + Quick Enquiry Dock */}
      <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => openQuickEnquiry()}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white border border-[#DCD7CC] text-[#202522] text-xs font-semibold shadow-sm hover:border-[#202522] transition-colors cursor-pointer"
        >
          Quick Enquiry
        </button>
        <WhatsAppActionButton
          message={defaultWaMsg}
          contextLabel="floating_button"
          ariaLabel="Chat on WhatsApp with PACKORA"
          className="w-12 h-12 rounded-full bg-[#202522] text-[#F7F5EF] border border-[#3B423D] shadow-md hover:bg-[#2E3430] flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
        </WhatsAppActionButton>
      </div>

      <QuickEnquiryDrawer />
      <WhatsAppFallbackModal />
    </div>
  );
}
