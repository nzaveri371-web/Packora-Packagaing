import { Breadcrumbs } from '../components/Layout';
import { useSEO } from '../lib/seo';

export function PrivacyPolicyPage() {
  useSEO({
    title: 'Privacy Policy – PACKORA',
    description: 'Privacy Policy detailing how PACKORA handles B2B enquiry details, uploaded packaging artwork, and customer communications.',
    path: '/privacy-policy',
  });

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
        <div className="bg-white border border-[#E5E1D8] rounded-xl p-7 sm:p-10 space-y-6">
          <div className="pb-6 border-b border-[#EFECE5]">
            <h1 className="text-3xl font-extrabold text-[#202522]">Privacy Policy</h1>
            <p className="text-xs text-[#5C615A] mt-2">
              Effective for PACKORA B2B Packaging Enquiries &amp; Quotation Services
            </p>
          </div>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">1. Information We Collect</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              When you submit a quotation request, product enquiry, bulk procurement form, or contact message on PACKORA, we collect the business and contact information you provide—such as your full name, company or brand name, phone number, WhatsApp number, email address, delivery city/state/pincode, packaging specifications, and any artwork or reference files you choose to upload.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">2. How We Use Your Information</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              We use submitted information strictly to assess product feasibility, coordinate specifications with suitable manufacturing partners, prepare commercial quotations, communicate regarding your enquiry via phone, email, or WhatsApp, and manage confirmed orders. We do not sell customer contact details to third-party brokers.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">3. Confidentiality of Uploaded Artwork &amp; Dielines</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Design files, brand logos, dielines, and reference photographs submitted through our website are treated as confidential business materials and are shared only on a need-to-know basis with vetted production partners to evaluate feasibility, printing setup, and quotation pricing.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">4. Analytics &amp; Lead Attribution</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              To understand how businesses discover PACKORA, our website records non-intrusive referral and UTM campaign parameters attached to enquiries and may use configured analytics tools (such as Google Analytics or Meta Pixel) when enabled by the website administrator.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">5. Data Access &amp; Deletion Requests</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Enquiry records are stored securely with role-based administrative access controls. You may contact our team via the Contact Us page at any time to request correction or deletion of your submitted business enquiry records.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsConditionsPage() {
  useSEO({
    title: 'Terms & Conditions – PACKORA',
    description: 'Commercial terms and website usage conditions for PACKORA B2B packaging sourcing and supply services.',
    path: '/terms-and-conditions',
  });

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />
        <div className="bg-white border border-[#E5E1D8] rounded-xl p-7 sm:p-10 space-y-6">
          <div className="pb-6 border-b border-[#EFECE5]">
            <h1 className="text-3xl font-extrabold text-[#202522]">Terms &amp; Conditions</h1>
            <p className="text-xs text-[#5C615A] mt-2">
              Governing B2B Packaging Quotations, Sourcing &amp; Website Use
            </p>
          </div>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">1. Nature of Services</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              PACKORA operates as a B2B packaging trading, sourcing, and supply partner specialising in corrugated boxes and mono cartons. Production, printing, finishing, and tooling are coordinated through suitable manufacturing partners according to agreed project specifications.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">2. Enquiries, Feasibility &amp; Quotations</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Submitting an enquiry or quotation request through this website does not constitute a binding contract or guaranteed minimum order quantity. Quantity options listed in forms are enquiry suggestions only. Pricing, minimum feasible quantities, die/plate charges, GST, freight, and timelines are confirmed in formal written quotations issued by PACKORA.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">3. Specifications, Artwork &amp; Proofs</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Customers are responsible for confirming final internal/external dimensions, board GSM/ply selections, spelling, regulatory declarations, and print artwork approval prior to production release. Minor variations in paperboard shade, kraft tone, or print colour tolerance standard to commercial packaging production may apply.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">4. Intellectual Property</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              By uploading logos, brand assets, or packaging artwork, the customer confirms they hold the legal right or authorization to reproduce those trademarks and designs.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#202522]">5. Delivery &amp; Jurisdiction</h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Dispatch schedules, freight terms, and transit responsibilities across Gujarat and Pan India are governed by the terms stated on the confirmed quotation or purchase order. Any disputes are subject to Ahmedabad, Gujarat jurisdiction unless otherwise agreed in writing.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
