import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { INDUSTRIES } from '../data/defaults';
import { buildPackoraWhatsAppMessage } from '../context/SiteContext';
import { Breadcrumbs, WhatsAppActionButton } from '../components/Layout';
import { SafeImage } from '../components/SafeImage';
import { useSEO } from '../lib/seo';

export function IndustriesPage() {
  useSEO({
    title: 'Industries We Serve | Packaging for Ecommerce, Cosmetics, Perfume, Pharma & FMCG – PACKORA',
    description:
      'Explore tailored corrugated box and mono carton packaging solutions for Ecommerce, D2C, Cosmetics, Perfume, Food, Pharmaceuticals, Apparel, Electronics, and FMCG.',
    path: '/industries',
  });

  return (
    <div className="bg-[#FAF8F4]">
      <section className="bg-[#F7F5EF] border-b border-[#E5E1D8] py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Industries We Serve' }]} />
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6D7F67] mb-3">
              Industry-Focused Sourcing
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#202522] leading-[1.08]">
              Packaging Matched to Your Product, Transit Conditions &amp; Shelf.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#5C615A] leading-relaxed">
              Every industry carries distinct structural, visual, and shipping pressures—from delicate perfume flacons to heavy electronics and high-turnover FMCG cartons. Explore how PACKORA supports each sector.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {INDUSTRIES.map((ind, idx) => (
            <article
              key={ind.id}
              className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div
                className={`lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#F2EFE8] ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <SafeImage
                  src={ind.imageUrl}
                  alt={`${ind.name} corrugated and mono carton packaging`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-[#966F48] tabular-nums">
                    0{idx + 1} · Industry Sector
                  </span>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#202522]">
                    {ind.name}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#5C615A] leading-relaxed">
                    {ind.summary}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#EFECE5]">
                    <div>
                      <p className="text-xs font-semibold text-[#202522] mb-1">
                        Corrugated Box Options
                      </p>
                      <p className="text-xs text-[#5C615A] leading-relaxed">
                        {ind.corrugatedOptions}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#202522] mb-1">
                        Mono Carton Options
                      </p>
                      <p className="text-xs text-[#5C615A] leading-relaxed">
                        {ind.monoOptions}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 pt-5 border-t border-[#EFECE5] flex flex-wrap items-center gap-3">
                  <Link
                    to={`/request-quote?category=${encodeURIComponent(ind.defaultCategory)}&industry=${encodeURIComponent(ind.name)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202522] text-white text-xs font-semibold hover:bg-[#2E3430] transition-colors"
                  >
                    Request Quote for {ind.name}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <WhatsAppActionButton
                    message={buildPackoraWhatsAppMessage({
                      product: `packaging for ${ind.name}`,
                    })}
                    contextLabel={`industry_${ind.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#DCD7CC] text-xs font-semibold text-[#202522] hover:border-[#202522] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </WhatsAppActionButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
