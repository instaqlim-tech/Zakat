import { ArrowRight, Calculator, ExternalLink } from 'lucide-react';
import { INSTAQLIM_CONFIG, ZAKAT_CONSTANTS } from '../data/zakatData';
import { formatRM } from '../utils/zakatCalculator';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  return (
    <section id="utama" className="relative bg-[#063B2D] text-white overflow-hidden">
      {/* Subtle architectural geometric grid pattern (pure CSS, zero JS/canvas overhead) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #e5c158 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Official LZS & Penolong Amil Emblem */}
            <div className="mb-7">
              <div className="inline-flex items-center bg-white/95 rounded-lg px-4 py-2.5 border border-white/20">
                <ResilientImage
                  src={INSTAQLIM_CONFIG.images.lzsLogo}
                  alt="Logo Rasmi Lembaga Zakat Selangor dan Penolong Amil Bertauliah"
                  width={220}
                  height={56}
                  loading="eager"
                  fetchPriority="high"
                  className="h-11 sm:h-12 w-auto object-contain"
                  fallback={
                    <span className="text-sm font-semibold text-emerald-950 tracking-tight">
                      Lembaga Zakat Selangor · Penolong Amil Bertauliah
                    </span>
                  }
                />
              </div>
            </div>

            {/* Clean Unboxed Institutional Metadata */}
            <p className="text-xs sm:text-sm font-medium tracking-wide text-amber-200/95 mb-4">
              <span>Penolong Amil Bertauliah LZS</span>
              <span aria-hidden="true" className="mx-2 text-emerald-400/70">·</span>
              <span>Semenyih, Selangor</span>
              <span aria-hidden="true" className="mx-2 text-emerald-400/70">·</span>
              <span>Resit Sah Rebat Cukai LHDN</span>
            </p>

            {/* Primary H1 Display Headline */}
            <h1 className="font-serif font-semibold tracking-tight text-white text-[clamp(2.25rem,4.1vw,3.6rem)] leading-[1.12] max-w-2xl">
              Jom Bayar Zakat Selangor Secara Mudah, Pantas &amp; Diyakini
            </h1>

            <p className="mt-5 text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-xl">
              Platform pembayaran dan taksiran 8 jenis zakat rasmi bersama{' '}
              <strong className="font-semibold text-white">
                Institut Tahfiz Al-Quran lil Muttaqin (INSTAQLIM)
              </strong>
              . Kira kewajipan zakat anda dengan tepat mengikut kadar nisab Selangor dan tunaikan
              terus secara atas talian.
            </p>

            {/* Focused CTA Row (1 Primary + 1 Secondary) */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#bayar"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#E5C158] hover:bg-[#D9B243] text-[#052E23] font-semibold text-base transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span>Bayar Zakat Sekarang</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#kalkulator"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg border border-emerald-300/40 bg-white/5 hover:bg-white/10 text-white font-medium text-base transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Kira 8 Jenis Zakat</span>
              </a>
            </div>

            {/* Quiet Direct Payment Link for Returning Payers */}
            <div className="mt-6 pt-6 border-t border-emerald-800/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-emerald-100/85">
              <a
                href={INSTAQLIM_CONFIG.billplzCatalogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-amber-200 hover:text-white underline underline-offset-4 decoration-amber-300/50 transition-colors"
              >
                <span>Bayaran Terus via Katalog Billplz</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              <span aria-hidden="true" className="hidden sm:inline text-emerald-700">|</span>
              <a
                href={INSTAQLIM_CONFIG.lzsCalculatorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-100 hover:text-white underline underline-offset-4 decoration-emerald-400/50 transition-colors"
              >
                <span>Rujuk Kalkulator Rasmi LZS</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Framed Editorial Photography */}
          <div className="lg:col-span-5 flex">
            <figure className="relative w-full min-h-[300px] sm:min-h-[360px] lg:h-full rounded-xl overflow-hidden border border-emerald-700/60 bg-[#042B20]">
              <ResilientImage
                src={INSTAQLIM_CONFIG.images.heroBackdrop}
                alt="Penyerahan agihan zakat Selangor kepada golongan asnaf dan muallaf bersama INSTAQLIM"
                width={640}
                height={520}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-center"
                fallback={
                  <div className="w-full h-full flex flex-col justify-between p-8 bg-gradient-to-br from-emerald-900 to-[#042B20]">
                    <div className="text-xs uppercase tracking-widest text-amber-300/80">
                      Amanah Agihan Zakat Selangor
                    </div>
                    <p className="font-serif text-2xl text-white/95 leading-snug">
                      Menyucikan harta, menyantuni asnaf, dan memelihara pendidikan ummah di Selangor.
                    </p>
                  </div>
                }
              />
              {/* Measured Contrast Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#04241B]/95 via-[#04241B]/30 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-medium tracking-wider uppercase text-amber-200 mb-1.5">
                  Amanah Agihan Zakat Selangor
                </p>
                <p className="text-sm text-stone-100 leading-relaxed">
                  Setiap sumbangan zakat melalui Penolong Amil Bertauliah disalurkan secara telus kepada asnaf yang layak serta pembangunan pendidikan tahfiz.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* Institutional Operational Utility Strip */}
      <div className="bg-white border-b border-stone-200 text-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
            <div className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0">
              <dt className="text-xs font-medium text-stone-500">Status Lantikan</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                Penolong Amil Bertauliah LZS
              </dd>
            </div>
            <div className="py-5 sm:px-5">
              <dt className="text-xs font-medium text-stone-500">Kelayakan Cukai LHDN</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                Rebat 100% (Seksyen 6A(3) ACP)
              </dd>
            </div>
            <div className="py-5 sm:px-5">
              <dt className="text-xs font-medium text-stone-500">Nisab Rujukan Semasa</dt>
              <dd className="mt-1 text-sm font-mono font-semibold text-emerald-900 tabular-nums">
                {formatRM(ZAKAT_CONSTANTS.NISAB_DEFAULT)} · 2.5%
              </dd>
            </div>
            <div className="py-5 sm:px-5 last:sm:pr-0">
              <dt className="text-xs font-medium text-stone-500">Pengesahan Pembayaran</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                Gerbang Billplz &amp; Resit Digital
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
