import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FAQ_ITEMS,
  FITRAH_GUIDE_ITEMS,
  type AccordionItemData,
} from '../data/zakatData';

function AccordionList({
  items,
  openId,
  onToggle,
}: {
  items: AccordionItemData[];
  openId: string | null;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`content-${item.id}`}
                id={`trigger-${item.id}`}
                onClick={() => onToggle(item.id)}
                className="w-full py-4.5 text-left flex items-center justify-between gap-4 text-stone-900 hover:text-emerald-900 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-800 rounded-sm"
              >
                <span className="text-sm sm:text-base font-semibold leading-snug">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-emerald-800' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>

            {isOpen && (
              <div
                id={`content-${item.id}`}
                role="region"
                aria-labelledby={`trigger-${item.id}`}
                className="pb-5 pr-6 text-sm text-stone-600 leading-relaxed"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function GuideAndFaqSection() {
  const [openFitrah, setOpenFitrah] = useState<string | null>(FITRAH_GUIDE_ITEMS[0].id);
  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="panduan"
      aria-labelledby="panduan-heading"
      className="py-16 sm:py-22 bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800 mb-2">
            04 · Rujukan Hukum &amp; Pelepasan Cukai
          </p>
          <h2
            id="panduan-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900"
          >
            Panduan Zakat Fitrah &amp; Soalan Lazim
          </h2>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">
            Jawapan ringkas mengenai kewajipan Zakat Fitrah di Selangor, tuntutan rebat cukai
            LHDN, serta kaedah bayaran secara ansuran bulanan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Column 1: Panduan Zakat Fitrah */}
          <div className="lg:col-span-5">
            <h3 className="font-serif text-xl font-semibold text-stone-900 mb-4">
              Panduan Zakat Fitrah Selangor
            </h3>
            <AccordionList
              items={FITRAH_GUIDE_ITEMS}
              openId={openFitrah}
              onToggle={(id) => setOpenFitrah((prev) => (prev === id ? null : id))}
            />
          </div>

          {/* Column 2: FAQ */}
          <div id="faq" className="lg:col-span-7">
            <h3 className="font-serif text-xl font-semibold text-stone-900 mb-4">
              Soalan Lazim (FAQ)
            </h3>
            <AccordionList
              items={FAQ_ITEMS}
              openId={openFaq}
              onToggle={(id) => setOpenFaq((prev) => (prev === id ? null : id))}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
