import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { PACKORA_IMAGES } from '../data/defaults';
import { buildPackoraWhatsAppMessage, useSite } from '../context/SiteContext';
import { Breadcrumbs, WhatsAppActionButton } from '../components/Layout';
import { SafeImage } from '../components/SafeImage';
import { useSEO } from '../lib/seo';

const OPERATING_PRINCIPLES = [
  {
    num: '01',
    title: 'Honest Sourcing & Specification Clarity',
    desc: 'We operate transparently as a B2B packaging sourcing and supply partner. Every quotation clearly reflects board GSM, ply strength, finishing feasibility, and realistic timelines.',
  },
  {
    num: '02',
    title: 'Matched to Suitable Supply Partners',
    desc: 'Different box styles demand different machinery—high-speed offset lines for perfume mono cartons and dedicated corrugation lines for heavy 5-ply shippers. We route each job to the right partner.',
  },
  {
    num: '03',
    title: 'Accessible to Startups & Built for Scale',
    desc: 'From founders ordering their first branded run to procurement teams managing recurring monthly dispatch across India, you work with one accountable point of contact.',
  },
  {
    num: '04',
    title: 'Gujarat Base, Pan-India Reach',
    desc: 'Headquartered in Ahmedabad, Gujarat—a key hub for paperboard and corrugated packaging—enabling practical pricing and coordinated logistics nationwide.',
  },
];

export function AboutPage() {
  const { settings } = useSite();

  useSEO({
    title: 'About PACKORA | B2B Packaging Sourcing Partner in Ahmedabad, Gujarat',
    description:
      'Learn how PACKORA helps startups, D2C brands, and businesses across Gujarat and India source custom corrugated boxes and printed mono cartons reliably.',
    path: '/about',
  });

  const waMessage = buildPackoraWhatsAppMessage({
    customNote: 'Hello PACKORA, I would like to connect with your team to discuss our business packaging requirements.',
  });

  const storyParagraphs = settings.aboutStory
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="bg-[#FAF8F4]">
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8] py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'About PACKORA' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-3">
                About PACKORA
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#202522] leading-[1.1]">
                {settings.aboutHeadline}
              </h1>
              <p className="mt-5 text-base font-medium text-[#30332F]">
                Premium Packaging. Practical Pricing. Reliable Supply.
              </p>
              <div className="mt-5 space-y-4 text-sm sm:text-base text-[#5C615A] leading-relaxed">
                {storyParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-[#E5E1D8] bg-[#EDE9DF]">
                <SafeImage
                  src={PACKORA_IMAGES.hero}
                  alt="PACKORA corrugated shipping boxes and printed paperboard mono cartons"
                  eager
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-white border-b border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2">
              How We Operate
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
              Designed Around Practical B2B Reliability.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {OPERATING_PRINCIPLES.map((item) => (
              <div
                key={item.num}
                className="p-7 bg-[#FAF8F4] border border-[#E5E1D8] rounded-xl"
              >
                <span className="font-mono text-xs text-[#966F48] tabular-nums">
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

      <section className="py-16 sm:py-20 bg-[#F7F5EF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#202522]">
            Ready to Discuss Your Packaging Requirements?
          </h2>
          <p className="mt-3 text-base text-[#5C615A] max-w-xl mx-auto">
            Share your box dimensions, category, and quantity—our team will guide you from specification to supply.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/request-quote"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors"
            >
              Request a Quote
              <ArrowRight className="w-4 h-4" />
            </Link>
            <WhatsAppActionButton
              message={waMessage}
              contextLabel="about_cta"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#202522] bg-white text-[#202522] text-sm font-semibold hover:bg-[#FAF8F4] transition-colors cursor-pointer"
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
