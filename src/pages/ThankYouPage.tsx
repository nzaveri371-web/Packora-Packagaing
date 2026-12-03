import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { buildPackoraWhatsAppMessage } from '../context/SiteContext';
import { WhatsAppActionButton } from '../components/Layout';
import { useSEO } from '../lib/seo';
import type { ThankYouSummary } from '../types/packora';

export function ThankYouPage() {
  const location = useLocation();
  const summary = (location.state as ThankYouSummary | null) ?? null;

  useSEO({
    title: 'Enquiry Received – PACKORA Packaging Solutions',
    description: 'Thank you for submitting your packaging quotation request to PACKORA.',
    path: '/thank-you',
  });

  const waMessage = buildPackoraWhatsAppMessage({
    referenceId: summary?.referenceId,
    product: summary?.productType || summary?.category || 'custom packaging',
    quantity: summary?.quantity,
  });

  return (
    <div className="bg-[#FAF8F4] py-16 sm:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#E5E1D8] rounded-xl p-7 sm:p-10">
          <div className="w-12 h-12 rounded-xl bg-[#899B83]/20 text-[#202522] flex items-center justify-center mb-6">
            <CheckCircle2 className="w-6 h-6 text-[#6D7F67]" />
          </div>

          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-2">
            Quotation Request Recorded
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#202522]">
            Thank You{summary?.fullName ? `, ${summary.fullName}` : ''}.
          </h1>
          <p className="mt-3 text-base text-[#5C615A] leading-relaxed">
            Your packaging requirement has been saved with our team. We review every specification individually with our manufacturing partners before sharing accurate pricing and feasibility details.
          </p>

          {summary && (
            <div className="mt-7 bg-[#F7F5EF] border border-[#E5E1D8] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E1D8]">
                <span className="text-xs font-semibold text-[#5C615A]">
                  Enquiry Reference Number
                </span>
                <span className="font-mono text-base font-bold text-[#202522] tabular-nums">
                  {summary.referenceId}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#5C615A] block">Packaging Type</span>
                  <span className="font-semibold text-[#202522]">
                    {summary.category} · {summary.productType}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C615A] block">Estimated Quantity</span>
                  <span className="font-semibold text-[#202522] font-mono tabular-nums">
                    {summary.quantity}
                  </span>
                </div>
                {summary.businessName && (
                  <div>
                    <span className="text-[#5C615A] block">Business / Brand</span>
                    <span className="font-semibold text-[#202522]">{summary.businessName}</span>
                  </div>
                )}
                {(summary.city || summary.state) && (
                  <div>
                    <span className="text-[#5C615A] block">Location</span>
                    <span className="font-semibold text-[#202522]">
                      {[summary.city, summary.state].filter(Boolean).join(', ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-8 space-y-3">
            <h2 className="text-sm font-bold text-[#202522]">What Happens Next</h2>
            <ol className="space-y-2 text-sm text-[#5C615A]">
              <li>1. Our sourcing team reviews your box dimensions, material specs, and quantity.</li>
              <li>2. If clarifications or dieline adjustments are needed, we reach out via phone or WhatsApp.</li>
              <li>3. You receive a clear commercial quotation along with confirmed feasibility and dispatch timelines.</li>
            </ol>
          </div>

          <div className="mt-8 pt-6 border-t border-[#EFECE5] flex flex-wrap items-center gap-3">
            <WhatsAppActionButton
              message={waMessage}
              contextLabel="thank_you_followup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Follow Up on WhatsApp
            </WhatsAppActionButton>

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#DCD7CC] text-sm font-semibold text-[#202522] hover:border-[#202522] transition-colors"
            >
              Back to Home
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
