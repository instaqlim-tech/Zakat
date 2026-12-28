import { DISTRIBUTION_STORIES } from '../data/zakatData';
import { ResilientImage } from './ResilientImage';

export function DistributionSection() {
  return (
    <section
      id="agihan"
      aria-labelledby="agihan-heading"
      className="py-16 sm:py-22 bg-[#FAF9F6] border-b border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800 mb-2">
            03 · Ketelusan &amp; Impak Komuniti
          </p>
          <h2
            id="agihan-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900"
          >
            Laporan Agihan Zakat
          </h2>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">
            Zakat yang ditunaikan membantu meringankan beban golongan asnaf fakir miskin serta
            memperkasa pendidikan pelajar tahfiz vokasional di negeri Selangor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {DISTRIBUTION_STORIES.map((story, idx) => (
            <article
              key={story.id}
              className="group rounded-xl border border-stone-200 bg-white overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                <ResilientImage
                  src={story.imageUrl}
                  alt={story.imageAlt}
                  width={480}
                  height={360}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallback={
                    <div className="w-full h-full bg-gradient-to-br from-emerald-900 to-[#052E23] p-6 flex flex-col justify-end text-white">
                      <span className="text-xs uppercase tracking-widest text-amber-200">
                        {story.category}
                      </span>
                      <p className="mt-1 font-serif text-xl font-semibold">{story.title}</p>
                    </div>
                  }
                />
              </div>

              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs font-medium text-stone-500">
                  <span>0{idx + 1}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{story.category}</span>
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-stone-900">
                  {story.title}
                </h3>
                <p className="mt-2.5 text-sm text-stone-600 leading-relaxed">
                  {story.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
