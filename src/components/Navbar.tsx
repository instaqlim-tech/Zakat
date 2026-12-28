import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { INSTAQLIM_CONFIG } from '../data/zakatData';
import { ResilientImage } from './ResilientImage';

const NAV_LINKS = [
  { href: '#utama', label: 'Utama' },
  { href: '#kalkulator', label: 'Kalkulator' },
  { href: '#bayar', label: 'Bayar Zakat' },
  { href: '#agihan', label: 'Agihan' },
  { href: '#panduan', label: 'Panduan' },
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#utama');

  useEffect(() => {
    const sections = NAV_LINKS.map((item) =>
      document.querySelector(item.href)
    ).filter((el): el is Element => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHash(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-line brand lockup */}
        <a
          href="#utama"
          className="flex items-center gap-3 text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 rounded-sm"
          aria-label="INSTAQLIM — Kembali ke bahagian utama"
        >
          <ResilientImage
            src={INSTAQLIM_CONFIG.images.maahadLogo}
            alt="Logo Rasmi INSTAQLIM"
            width={36}
            height={36}
            loading="eager"
            className="h-9 w-9 rounded-md object-contain bg-white border border-stone-200 p-0.5 shrink-0"
            fallback={
              <span className="h-9 w-9 rounded-md bg-emerald-900 text-amber-300 font-serif font-bold text-base flex items-center justify-center shrink-0">
                I
              </span>
            }
          />
          <span className="font-serif text-lg font-semibold tracking-tight text-emerald-950">
            {INSTAQLIM_CONFIG.brandName}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors duration-150 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 ${
                  isActive
                    ? 'text-emerald-900 border-emerald-800'
                    : 'text-stone-600 border-transparent hover:text-emerald-900 hover:border-stone-300'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#bayar"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Bayar Sekarang
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg text-stone-700 hover:text-emerald-900 hover:bg-stone-100 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-800"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-stone-200 bg-[#FAF9F6] px-4 pt-3 pb-5"
        >
          <nav aria-label="Navigasi mudah alih" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeHash === link.href
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#bayar"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
            >
              Bayar Zakat Sekarang
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
