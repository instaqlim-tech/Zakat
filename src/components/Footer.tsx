import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { INSTAQLIM_CONFIG } from '../data/zakatData';
import { ResilientImage } from './ResilientImage';

export function Footer() {
  return (
    <footer className="bg-[#042B20] text-emerald-100/90 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-emerald-900/90">
          {/* Brand & Institutional Address */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <ResilientImage
                src={INSTAQLIM_CONFIG.images.maahadLogo}
                alt="Logo INSTAQLIM"
                width={40}
                height={40}
                loading="lazy"
                className="h-10 w-10 rounded-md object-contain bg-white p-0.5 shrink-0"
                fallback={
                  <span className="h-10 w-10 rounded-md bg-emerald-800 text-amber-300 font-serif font-bold flex items-center justify-center shrink-0">
                    I
                  </span>
                }
              />
              <div>
                <p className="font-serif text-lg font-semibold text-white">
                  {INSTAQLIM_CONFIG.brandName}
                </p>
                <p className="text-xs text-emerald-200/80">{INSTAQLIM_CONFIG.fullName}</p>
              </div>
            </div>

            <p className="text-sm text-emerald-100/80 leading-relaxed max-w-md">
              {INSTAQLIM_CONFIG.roleTitle}. Maahad Tahfiz Vokasional berdaftar sah di Negeri Selangor.
            </p>

            <div className="flex items-start gap-2.5 text-sm text-emerald-100/80 max-w-md">
              <MapPin className="h-4 w-4 text-amber-300 shrink-0 mt-1" aria-hidden="true" />
              <address className="not-italic leading-relaxed">{INSTAQLIM_CONFIG.address}</address>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-200 mb-4">
              Pautan Pantas
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#utama" className="hover:text-white transition-colors">
                  Utama
                </a>
              </li>
              <li>
                <a href="#kalkulator" className="hover:text-white transition-colors">
                  Kalkulator 8 Jenis Zakat
                </a>
              </li>
              <li>
                <a href="#bayar" className="hover:text-white transition-colors">
                  Borang Pembayaran Zakat
                </a>
              </li>
              <li>
                <a href="#agihan" className="hover:text-white transition-colors">
                  Laporan Agihan Zakat
                </a>
              </li>
              <li>
                <a href="#panduan" className="hover:text-white transition-colors">
                  Panduan Fitrah &amp; FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Social Channels */}
          <div className="md:col-span-4 space-y-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-200 mb-4">
                Hubungi Unit Amil
              </h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <a
                    href={INSTAQLIM_CONFIG.phoneHref}
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors tabular-nums"
                  >
                    <Phone className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>{INSTAQLIM_CONFIG.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${INSTAQLIM_CONFIG.email}`}
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Mail className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>{INSTAQLIM_CONFIG.email}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-200 mb-3">
                Saluran Rasmi
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <a
                  href={INSTAQLIM_CONFIG.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>Facebook</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
                <a
                  href={INSTAQLIM_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>Instagram</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
                <a
                  href={INSTAQLIM_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>WhatsApp Amil</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/70">
          <p>© 2026 INSTAQLIM (Institut Tahfiz Al-Quran lil Muttaqin). Hak Cipta Terpelihara.</p>
          <p>Penolong Amil Bertauliah Lembaga Zakat Selangor</p>
        </div>
      </div>
    </footer>
  );
}
