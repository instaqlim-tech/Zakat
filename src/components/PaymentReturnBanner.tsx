import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { formatRM } from '../utils/zakatCalculator';

interface VerifiedBillData {
  verified: boolean;
  signatureValid?: boolean;
  billId?: string;
  paid?: boolean;
  amountRm?: number;
  paidAmountRm?: number;
  name?: string;
  email?: string | null;
  description?: string;
  reference2?: string | null;
  paidAt?: string | null;
  billUrl?: string;
  error?: string;
}

function isSafeBillplzUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'www.billplz.com' ||
        parsed.hostname === 'www.billplz-sandbox.com' ||
        parsed.hostname === 'catalog.billplz.com')
    );
  } catch {
    return false;
  }
}

export function PaymentReturnBanner() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifiedBillData | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment_return') !== 'billplz') return;

    const billId = params.get('billplz[id]');
    if (!billId) return;

    let cancelled = false;
    setLoading(true);

    fetch(`/api/billplz/verify-redirect?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as VerifiedBillData;
        if (!cancelled) {
          setResult(
            res.ok
              ? data
              : {
                  verified: false,
                  error: data.error || 'Pengesahan transaksi Billplz gagal disemak.',
                }
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResult({
            verified: false,
            error: 'Tidak dapat menghubungi pelayan pengesahan Billplz buat masa ini.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (dismissed || (!loading && !result)) {
    return null;
  }

  function handleDismiss() {
    setDismissed(true);
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    window.history.replaceState({}, '', cleanUrl);
  }

  return (
    <section
      aria-label="Pengesahan Transaksi Billplz"
      className="bg-[#FAF9F6] border-b border-stone-200 py-8"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          {loading ? (
            <div className="flex items-center gap-3 text-stone-700 text-sm">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-800 shrink-0" aria-hidden="true" />
              <span>Sedang mengesahkan status pembayaran anda dengan gerbang Billplz...</span>
            </div>
          ) : result?.paid ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
                      Transaksi Disahkan · Billplz
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-semibold text-stone-900">
                      Alhamdulillah, Pembayaran Zakat Anda Berjaya
                    </h2>
                    <p className="mt-1 text-sm text-stone-600">
                      Terima kasih kerana menunaikan zakat melalui INSTAQLIM. Slip rasmi Billplz juga telah dihantar ke emel anda.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Tutup pengesahan pembayaran"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {result.billId && (
                  <div>
                    <dt className="text-xs text-stone-500">ID Bil Billplz</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-stone-900 tabular-nums">
                      {result.billId}
                    </dd>
                  </div>
                )}
                {typeof result.paidAmountRm === 'number' && (
                  <div>
                    <dt className="text-xs text-stone-500">Jumlah Dibayar</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-emerald-900 tabular-nums">
                      {formatRM(result.paidAmountRm)}
                    </dd>
                  </div>
                )}
                {result.name && (
                  <div>
                    <dt className="text-xs text-stone-500">Nama Pembayar</dt>
                    <dd className="mt-0.5 font-medium text-stone-900">{result.name}</dd>
                  </div>
                )}
                {result.reference2 && (
                  <div>
                    <dt className="text-xs text-stone-500">Kategori Zakat</dt>
                    <dd className="mt-0.5 font-medium text-stone-900">{result.reference2}</dd>
                  </div>
                )}
              </dl>

              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-sm font-medium transition-colors"
                >
                  <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cetak Pengesahan</span>
                </button>
                {isSafeBillplzUrl(result.billUrl) && (
                  <a
                    href={result.billUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
                  >
                    <span>Lihat Resit di Billplz</span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    Pembayaran Belum Selesai
                  </h2>
                  <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                    {result?.error ||
                      'Transaksi tidak diselesaikan atau dibatalkan di halaman bank. Anda boleh meneruskan semula bayaran menggunakan pautan bil di bawah.'}
                  </p>
                  {isSafeBillplzUrl(result?.billUrl) && (
                    <a
                      href={result.billUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 underline underline-offset-4"
                    >
                      <span>Sambung Pembayaran Bil Ini</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Tutup pemberitahuan"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
