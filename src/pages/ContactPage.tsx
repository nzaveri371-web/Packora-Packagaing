import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { buildPackoraWhatsAppMessage, useSite } from '../context/SiteContext';
import { Breadcrumbs, WhatsAppActionButton } from '../components/Layout';
import { submitEnquiry } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import { useSEO } from '../lib/seo';
import type { ThankYouSummary } from '../types/packora';

export function ContactPage() {
  const { settings } = useSite();
  const navigate = useNavigate();

  useSEO({
    title: 'Contact PACKORA | Corrugated Box & Mono Carton Enquiries – Ahmedabad, Gujarat',
    description:
      'Get in touch with PACKORA for custom corrugated boxes, mono cartons, bulk B2B quotations, and Pan-India packaging supply from Ahmedabad, Gujarat.',
    path: '/contact',
  });

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [subject, setSubject] = useState('General Packaging Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (mobile.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry({
        enquiryType: 'contact',
        category: 'Contact Enquiry',
        productType: subject,
        quantity: 'To be discussed',
        fullName,
        businessName,
        mobile,
        whatsapp: mobile,
        email,
        city,
        additionalNotes: message,
      });

      trackEvent('product_enquiry', { category: 'Contact', subject }, referenceId);

      const summary: ThankYouSummary = {
        referenceId,
        category: 'Contact Enquiry',
        productType: subject,
        quantity: 'To be discussed',
        fullName,
        businessName,
        city,
        state: '',
        enquiryType: 'contact',
      };
      navigate('/thank-you', { state: summary });
    } catch (err) {
      console.error(err);
      setError('Could not send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = buildPackoraWhatsAppMessage({
    customNote: 'Hello PACKORA, I have a packaging enquiry and would like to speak with your team.',
  });

  return (
    <div className="bg-[#FAF8F4]">
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Contact Us' }]} />
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2.5">
              Contact PACKORA
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#202522]">
              Let&apos;s Talk Packaging.
            </h1>
            <p className="mt-4 text-base text-[#5C615A] leading-relaxed">
              Reach out for corrugated box specifications, mono carton samples and feasibility, startup packaging guidance, or bulk B2B supply across Gujarat and India.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E5E1D8] rounded-xl p-7 space-y-6">
              <h2 className="text-lg font-bold text-[#202522]">Direct Contact Details</h2>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#6D7F67] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#5C615A] mb-0.5">Location &amp; Service Area</p>
                    <p className="text-[#202522] font-medium">{settings.contactAddress}</p>
                  </div>
                </div>

                {settings.contactPhone && (
                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-[#6D7F67] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-[#5C615A] mb-0.5">Phone (Click to Call)</p>
                      <a
                        href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`}
                        onClick={() => trackEvent('phone_clicked', { location: 'contact_page' })}
                        className="text-[#202522] font-semibold font-mono tabular-nums hover:text-[#6D7F67]"
                      >
                        {settings.contactPhone}
                      </a>
                    </div>
                  </div>
                )}

                {settings.contactEmail && (
                  <div className="flex items-start gap-3.5">
                    <Mail className="w-5 h-5 text-[#6D7F67] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-[#5C615A] mb-0.5">Email</p>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        onClick={() => trackEvent('email_clicked', { location: 'contact_page' })}
                        className="text-[#202522] font-semibold hover:text-[#6D7F67]"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#6D7F67] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#5C615A] mb-0.5">Business Hours</p>
                    <p className="text-[#202522]">{settings.businessHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#EFECE5]">
                <WhatsAppActionButton
                  message={waMessage}
                  contextLabel="contact_page_cta"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message Us on WhatsApp
                </WhatsAppActionButton>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-[#E5E1D8] rounded-xl p-7 sm:p-9">
              <h2 className="text-xl font-bold text-[#202522] mb-1">Send Us a Message</h2>
              <p className="text-sm text-[#5C615A] mb-6">
                Fill in the details below and our sourcing team will get back to you promptly.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ct-name" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="ct-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-biz" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Company / Brand Name
                    </label>
                    <input
                      id="ct-biz"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-mobile" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      id="ct-mobile"
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-email" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-city" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      City &amp; State
                    </label>
                    <input
                      id="ct-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Ahmedabad, Gujarat"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-subj" className="block text-xs font-semibold text-[#202522] mb-1.5">
                      Enquiry Topic
                    </label>
                    <select
                      id="ct-subj"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DCD7CC] rounded-lg"
                    >
                      <option value="General Packaging Enquiry">General Packaging Enquiry</option>
                      <option value="Corrugated Boxes">Corrugated Boxes</option>
                      <option value="Mono Cartons">Mono Cartons</option>
                      <option value="Startup First Order Guidance">Startup First Order Guidance</option>
                      <option value="Bulk / Monthly Procurement">Bulk / Monthly Procurement</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="ct-msg" className="block text-xs font-semibold text-[#202522] mb-1.5">
                    Message / Requirement Details *
                  </label>
                  <textarea
                    id="ct-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your box type, size, quantity, or question..."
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
                  {submitting ? 'Sending Message...' : 'Send Enquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
