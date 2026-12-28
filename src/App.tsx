import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, MessageCircle, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ZakatCalculator } from './components/ZakatCalculator';
import { PaymentSection } from './components/PaymentSection';
import { DistributionSection } from './components/DistributionSection';
import { GuideAndFaqSection } from './components/GuideAndFaqSection';
import { Footer } from './components/Footer';
import { PaymentReturnBanner } from './components/PaymentReturnBanner';
import { INSTAQLIM_CONFIG } from './data/zakatData';
import { formatRM } from './utils/zakatCalculator';

interface ToastState {
  message: string;
  variant: 'success' | 'error';
}

export default function App() {
  const [paymentPrefill, setPaymentPrefill] = useState<{
    type: string;
    amount: number;
    nonce: number;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Dynamic canonical URL and OpenGraph URL sync for SEO in SPA environments
  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showNotification(message: string, variant: 'success' | 'error' = 'success') {
    setToast({ message, variant });
  }

  function handleApplyCalculatorResult(zakatType: string, amount: number) {
    setPaymentPrefill({
      type: zakatType,
      amount,
      nonce: Date.now(),
    });
    showNotification(
      `${zakatType} (${formatRM(amount)}) telah dipindahkan ke borang pembayaran.`,
      'success'
    );
    const paymentSection = document.getElementById('bayar');
    if (paymentSection) {
      paymentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
      {/* Keyboard Accessibility Skip Link */}
      <a
        href="#kandungan-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-900 focus:text-white focus:text-sm focus:font-semibold"
      >
        Langkau ke kandungan utama
      </a>

      <Navbar />

      <main id="kandungan-utama" className="flex-1">
        <PaymentReturnBanner />
        <HeroSection />
        <ZakatCalculator onApplyToPayment={handleApplyCalculatorResult} />
        <PaymentSection prefill={paymentPrefill} onNotify={showNotification} />
        <DistributionSection />
        <GuideAndFaqSection />
      </main>

      <Footer />

      {/* Restrained Accessible WhatsApp Amil Assistance Button */}
      <a
        href={INSTAQLIM_CONFIG.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hubungi Ustaz / Amil INSTAQLIM melalui WhatsApp untuk bantuan kiraan zakat"
        className="fixed top-1/2 -translate-y-1/2 right-3 sm:top-auto sm:translate-y-0 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald-900 hover:bg-emerald-950 text-white p-3.5 sm:px-4 sm:py-3 shadow-lg border border-emerald-700/80 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      >
        <MessageCircle className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-xs font-semibold tracking-wide whitespace-nowrap">
          Tanya Amil Zakat
        </span>
      </a>

      {/* Accessible Live Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] rounded-lg border px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-sm ${
            toast.variant === 'error'
              ? 'bg-red-950 text-red-50 border-red-800'
              : 'bg-stone-900 text-stone-50 border-stone-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.variant === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-300 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup pemberitahuan"
            className="text-stone-400 hover:text-white p-1 rounded"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
