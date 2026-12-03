import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Breadcrumbs } from '../components/Layout';
import { useSEO } from '../lib/seo';

export function FaqPage() {
  const { settings } = useSite();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(settings.faqs[0]?.id ?? null);

  const faqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: settings.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    }),
    [settings.faqs]
  );

  useSEO({
    title: 'Packaging FAQ | Corrugated Boxes, Mono Cartons, MOQs & Delivery – PACKORA',
    description:
      'Find clear answers on custom corrugated boxes, mono cartons, 100-piece startup enquiries, logo printing, artwork upload, and Pan-India delivery with PACKORA.',
    path: '/faq',
    jsonLd: faqSchema,
  });

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    settings.faqs.forEach((f) => set.add(f.category || 'General'));
    return Array.from(set);
  }, [settings.faqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return settings.faqs.filter((f) => {
      const catMatch = selectedCategory === 'All' || (f.category || 'General') === selectedCategory;
      const textMatch =
        !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [settings.faqs, selectedCategory, searchQuery]);

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'FAQ' }]} />

        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F48] mb-2">
            Frequently Asked Questions
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#202522]">
            Everything You Need to Know Before Ordering.
          </h1>
          <p className="mt-3 text-base text-[#5C615A]">
            Straightforward answers covering quantities, custom printing, box types, artwork files, and delivery across Gujarat and India.
          </p>
        </div>

        {/* Search & Category Tabs */}
        <div className="space-y-4 mb-8">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#5C615A] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g., 100 boxes, 5-ply, perfume, delivery)..."
              aria-label="Search frequently asked questions"
              className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#DCD7CC] rounded-lg"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#202522] text-white'
                    : 'bg-white border border-[#E5E1D8] text-[#5C615A] hover:text-[#202522]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-8 text-center">
            <p className="text-sm text-[#5C615A]">
              No matching questions found. Share your specific requirement directly with our team.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E5E1D8] rounded-xl divide-y divide-[#EFECE5]">
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F4]/70 transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="text-[11px] text-[#966F48] font-medium block mb-1">
                        {item.category}
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[#202522]">
                        {item.question}
                      </span>
                    </div>
                    <span className="text-[#5C615A] shrink-0" aria-hidden="true">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#5C615A] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 bg-[#F7F5EF] border border-[#E5E1D8] rounded-xl p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#202522]">Still have a specific question?</h2>
            <p className="text-sm text-[#5C615A] mt-1">
              Submit your dimensions or artwork and our sourcing team will clarify feasibility directly.
            </p>
          </div>
          <Link
            to="/request-quote"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] whitespace-nowrap"
          >
            Request a Quote
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
