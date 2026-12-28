import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  FOUR_STEPS,
  INSTAQLIM_CONFIG,
  PAYMENT_ZAKAT_OPTIONS,
  ZAKAT_CONSTANTS,
} from '../data/zakatData';
import { formatRM } from '../utils/zakatCalculator';

interface PaymentSectionProps {
  prefill: {
    type: string;
    amount: number;
    nonce: number;
  } | null;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

interface FormState {
  nama: string;
  ic: string;
  poskod: string;
  email: string;
  nohp: string;
  jenis: string;
  jumlah: string;
  kodAmil: string;
}

interface GeneratedBillSummary {
  nama: string;
  jenis: string;
  jumlah: number;
  email: string;
  billId?: string;
  billUrl: string;
  isDirectApiBill: boolean;
  notice?: string;
}

const INITIAL_FORM: FormState = {
  nama: '',
  ic: '',
  poskod: '',
  email: '',
  nohp: '',
  jenis: '',
  jumlah: '',
  kodAmil: '',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/15 transition-colors';

function isSafeGatewayUrl(url: string): boolean {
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

export function PaymentSection({ prefill, onNotify }: PaymentSectionProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [generatedBill, setGeneratedBill] = useState<GeneratedBillSummary | null>(null);

  useEffect(() => {
    if (!prefill) return;
    setGeneratedBill(null);
    setForm((prev) => ({
      ...prev,
      jenis: prefill.type,
      jumlah: prefill.amount.toFixed(2),
    }));
    setErrors((prev) => ({ ...prev, jenis: undefined, jumlah: undefined }));
  }, [prefill]);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  const minPaymentForType =
    form.jenis === 'Zakat Fitrah' ? 7 : ZAKAT_CONSTANTS.MIN_PAYMENT_RM;

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.nama.trim() || form.nama.trim().length < 3) {
      nextErrors.nama = 'Sila masukkan nama penuh seperti dalam MyKad atau SSM.';
    }

    const cleanIc = form.ic.replace(/[\s-]/g, '');
    if (!/^\d{12}$/.test(cleanIc)) {
      nextErrors.ic = 'No. KP Baru mestilah mengandungi tepat 12 digit angka tanpa sengkang.';
    }

    if (!/^\d{5}$/.test(form.poskod.trim())) {
      nextErrors.poskod = 'Sila masukkan 5 digit poskod yang sah (contoh: 43500).';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Sila masukkan alamat emel yang sah untuk penghantaran resit.';
    }

    const cleanPhone = form.nohp.replace(/[\s-]/g, '');
    if (!/^(\+?60|0)\d{8,10}$/.test(cleanPhone)) {
      nextErrors.nohp = 'Sila masukkan nombor telefon Malaysia yang sah (contoh: 0123456789).';
    }

    if (!form.jenis) {
      nextErrors.jenis = 'Sila pilih jenis zakat yang ingin ditunaikan.';
    }

    const parsedAmount = parseFloat(form.jumlah);
    if (!Number.isFinite(parsedAmount) || parsedAmount < minPaymentForType) {
      nextErrors.jumlah = `Jumlah minimum bagi ${form.jenis || 'zakat'} ialah ${formatRM(minPaymentForType)}.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function sendFormspreeArchive(cleanIc: string, amountNum: number): Promise<boolean> {
    try {
      const payload = new FormData();
      payload.append('nama', form.nama.trim());
      payload.append('ic', cleanIc);
      payload.append('poskod', form.poskod.trim());
      payload.append('email', form.email.trim());
      payload.append('nohp', form.nohp.trim());
      payload.append('jenis', form.jenis);
      payload.append('jumlah', amountNum.toFixed(2));
      if (form.kodAmil.trim()) {
        payload.append('Kod Amil', form.kodAmil.trim());
      }
      const res = await fetch(INSTAQLIM_CONFIG.formspreeEndpoint, {
        method: 'POST',
        body: payload,
        headers: { Accept: 'application/json' },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      onNotify('Sila semak dan lengkapkan maklumat yang bertanda merah.', 'error');
      return;
    }

    setIsSubmitting(true);
    const cleanIc = form.ic.replace(/[\s-]/g, '');
    const amountNum = parseFloat(form.jumlah);

    // Fire Formspree archive in parallel
    const formspreePromise = sendFormspreeArchive(cleanIc, amountNum);

    try {
      const response = await fetch('/api/billplz/create-bill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          nama: form.nama.trim(),
          ic: cleanIc,
          poskod: form.poskod.trim(),
          email: form.email.trim(),
          nohp: form.nohp.trim(),
          jenis: form.jenis,
          jumlah: amountNum,
          kodAmil: form.kodAmil.trim(),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const isStaticHost =
        response.status === 404 ||
        response.status === 405 ||
        !contentType.includes('application/json');

      if (isStaticHost) {
        const archivedOk = await formspreePromise;
        if (archivedOk) {
          setGeneratedBill({
            nama: form.nama.trim(),
            jenis: form.jenis,
            jumlah: amountNum,
            email: form.email.trim(),
            billUrl: INSTAQLIM_CONFIG.billplzCatalogUrl,
            isDirectApiBill: false,
            notice: `Sila lengkapkan transaksi pembayaran zakat anda melalui gerbang rasmi Billplz di bawah. Resit digital akan dihantar ke ${form.email.trim()}.`,
          });
          onNotify('Maklumat pembayar direkodkan. Sila teruskan ke gerbang Billplz.', 'success');
        } else {
          const msg =
            'Ralat berlaku semasa menghantar rekod. Sila cuba semula atau teruskan melalui pautan rasmi Billplz.';
          setSubmitError(msg);
          onNotify(msg, 'error');
        }
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        billId?: string;
        billUrl?: string;
        configured?: boolean;
        fallbackUrl?: string;
        error?: string;
      };

      if (response.ok && data.billUrl && isSafeGatewayUrl(data.billUrl)) {
        setGeneratedBill({
          nama: form.nama.trim(),
          jenis: form.jenis,
          jumlah: amountNum,
          email: form.email.trim(),
          billId: data.billId,
          billUrl: data.billUrl,
          isDirectApiBill: true,
        });
        onNotify(
          'Bil khusus Billplz berjaya dijana! Klik butang di bawah untuk terus pilih bank FPX.',
          'success'
        );
      } else if (response.status === 503 && data.configured === false) {
        const safeFallback =
          data.fallbackUrl && isSafeGatewayUrl(data.fallbackUrl)
            ? data.fallbackUrl
            : INSTAQLIM_CONFIG.billplzCatalogUrl;
        setGeneratedBill({
          nama: form.nama.trim(),
          jenis: form.jenis,
          jumlah: amountNum,
          email: form.email.trim(),
          billUrl: safeFallback,
          isDirectApiBill: false,
          notice: `Sila lengkapkan transaksi pembayaran zakat anda melalui gerbang rasmi Billplz di bawah. Resit digital akan dihantar ke ${form.email.trim()}.`,
        });
        onNotify('Maklumat direkodkan. Teruskan ke Katalog Billplz rasmi.', 'success');
      } else {
        const msg = data.error || 'Ralat berlaku semasa menjana bil Billplz. Sila cuba semula.';
        setSubmitError(msg);
        onNotify(msg, 'error');
      }
    } catch {
      const archivedOk = await formspreePromise;
      if (archivedOk) {
        setGeneratedBill({
          nama: form.nama.trim(),
          jenis: form.jenis,
          jumlah: amountNum,
          email: form.email.trim(),
          billUrl: INSTAQLIM_CONFIG.billplzCatalogUrl,
          isDirectApiBill: false,
          notice: `Sila lengkapkan transaksi pembayaran zakat anda melalui gerbang rasmi Billplz di bawah. Resit digital akan dihantar ke ${form.email.trim()}.`,
        });
        onNotify('Maklumat pembayar direkodkan. Sila teruskan ke gerbang Billplz.', 'success');
      } else {
        const fallbackMsg =
          'Gangguan sambungan dikesan. Sila cuba semula atau teruskan melalui pautan rasmi Billplz.';
        setSubmitError(fallbackMsg);
        onNotify(fallbackMsg, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const parsedJumlah = parseFloat(form.jumlah);
  const hasLafazData = Boolean(form.jenis && Number.isFinite(parsedJumlah) && parsedJumlah > 0);

  return (
    <section
      id="bayar"
      aria-labelledby="bayar-heading"
      className="py-16 sm:py-22 bg-white border-b border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800 mb-2">
            02 · Rekod Pembayar &amp; Integrasi Terus Billplz
          </p>
          <h2
            id="bayar-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900"
          >
            Borang Pembayaran Zakat
          </h2>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">
            Isi maklumat anda sekali sahaja. Sistem akan menjana bil rasmi Billplz secara automatik
            supaya anda terus dibawa ke pilihan bank (FPX) tanpa perlu menaip semula butiran diri.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Payment Form or Generated Direct Billplz Checkout */}
          <div className="lg:col-span-7 rounded-xl border border-stone-200 bg-[#FAF9F6] p-6 sm:p-8">
            {generatedBill ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div className="flex items-start gap-3 pb-5 border-b border-stone-200">
                  <CheckCircle2
                    className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-stone-900">
                      {generatedBill.isDirectApiBill
                        ? 'Bil Khas Billplz Sedia Untuk Dibayar'
                        : 'Maklumat Pembayar Berjaya Direkodkan'}
                    </h3>
                    <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                      {generatedBill.isDirectApiBill ? (
                        <>
                          Semua butiran anda telah dimasukkan secara automatik ke bil Billplz. Klik
                          butang di bawah untuk <strong>terus memilih bank FPX</strong> tanpa isi
                          semula. Resit rasmi akan dihantar ke{' '}
                          <strong className="text-stone-900">{generatedBill.email}</strong>.
                        </>
                      ) : (
                        generatedBill.notice
                      )}
                    </p>
                  </div>
                </div>

                <dl className="rounded-lg border border-stone-200 bg-white p-5 space-y-3 text-sm">
                  {generatedBill.billId && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500">ID Bil Billplz</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        {generatedBill.billId}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">Nama Pembayar</dt>
                    <dd className="font-semibold text-stone-900 text-right">
                      {generatedBill.nama}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">Jenis Zakat</dt>
                    <dd className="font-semibold text-stone-900 text-right">
                      {generatedBill.jenis}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 pt-3 border-t border-stone-100">
                    <dt className="font-medium text-stone-700">Jumlah Pembayaran</dt>
                    <dd className="font-mono text-lg font-semibold text-emerald-900 tabular-nums">
                      {formatRM(generatedBill.jumlah)}
                    </dd>
                  </div>
                </dl>

                {/* Final Lafaz Niat Reminder */}
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-900 mb-2">
                    Lafaz Niat Zakat
                  </p>
                  <p className="font-serif italic text-base text-emerald-950 leading-relaxed">
                    &ldquo;Saya <strong>{generatedBill.nama}</strong> berniat mengeluarkan{' '}
                    <strong>{generatedBill.jenis}</strong> sebanyak{' '}
                    <strong className="font-mono not-italic tabular-nums">
                      {formatRM(generatedBill.jumlah)}
                    </strong>{' '}
                    kerana Allah Ta&rsquo;ala.&rdquo;
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <a
                    href={generatedBill.billUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>
                      {generatedBill.isDirectApiBill
                        ? 'Terus Pilih Bank FPX di Billplz'
                        : 'Lengkapkan Bayaran di Billplz'}
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setGeneratedBill(null);
                      setForm(INITIAL_FORM);
                    }}
                    className="inline-flex items-center justify-center px-5 py-3.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Isi Borang Baharu
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                  <h3 className="font-serif text-xl font-semibold text-stone-900">
                    Maklumat Pembayar
                  </h3>
                  <span className="text-xs text-stone-500">Ruangan bertanda * adalah wajib</span>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-900"
                  >
                    <AlertCircle
                      className="h-5 w-5 text-red-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium">{submitError}</p>
                      <a
                        href={INSTAQLIM_CONFIG.billplzCatalogUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold underline text-red-800 hover:text-red-950"
                      >
                        <span>Terus ke pautan Katalog Billplz INSTAQLIM</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="nama" className="block text-sm font-medium text-stone-800 mb-1.5">
                    Nama Penuh (Seperti dalam MyKad / SSM) *
                  </label>
                  <input
                    id="nama"
                    name="nama"
                    type="text"
                    autoComplete="name"
                    placeholder="Contoh: Ahmad bin Abdullah"
                    value={form.nama}
                    onChange={(e) => updateField('nama', e.target.value)}
                    aria-invalid={Boolean(errors.nama)}
                    aria-describedby={errors.nama ? 'nama-error' : undefined}
                    className={`${INPUT_CLASS} ${errors.nama ? 'border-red-500 focus:border-red-600 focus:ring-red-600/15' : ''}`}
                    required
                  />
                  {errors.nama && (
                    <p id="nama-error" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.nama}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="ic" className="block text-sm font-medium text-stone-800 mb-1.5">
                      No. KP Baru (12 Digit) *
                    </label>
                    <input
                      id="ic"
                      name="ic"
                      type="text"
                      inputMode="numeric"
                      maxLength={14}
                      placeholder="Contoh: 880512105432"
                      value={form.ic}
                      onChange={(e) => updateField('ic', e.target.value)}
                      aria-invalid={Boolean(errors.ic)}
                      aria-describedby={errors.ic ? 'ic-error' : undefined}
                      className={`${INPUT_CLASS} tabular-nums ${errors.ic ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.ic && (
                      <p id="ic-error" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.ic}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="poskod"
                      className="block text-sm font-medium text-stone-800 mb-1.5"
                    >
                      Poskod *
                    </label>
                    <input
                      id="poskod"
                      name="poskod"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={5}
                      placeholder="Contoh: 43500"
                      value={form.poskod}
                      onChange={(e) => updateField('poskod', e.target.value)}
                      aria-invalid={Boolean(errors.poskod)}
                      aria-describedby={errors.poskod ? 'poskod-error' : undefined}
                      className={`${INPUT_CLASS} tabular-nums ${errors.poskod ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.poskod && (
                      <p id="poskod-error" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.poskod}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-stone-800 mb-1.5"
                    >
                      Emel (Penghantaran Resit) *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="nama@email.com"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={`${INPUT_CLASS} ${errors.email ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="nohp"
                      className="block text-sm font-medium text-stone-800 mb-1.5"
                    >
                      No. Telefon *
                    </label>
                    <input
                      id="nohp"
                      name="nohp"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Contoh: 0123456789"
                      value={form.nohp}
                      onChange={(e) => updateField('nohp', e.target.value)}
                      aria-invalid={Boolean(errors.nohp)}
                      aria-describedby={errors.nohp ? 'nohp-error' : undefined}
                      className={`${INPUT_CLASS} tabular-nums ${errors.nohp ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.nohp && (
                      <p id="nohp-error" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.nohp}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="jenis"
                      className="block text-sm font-medium text-stone-800 mb-1.5"
                    >
                      Jenis Zakat *
                    </label>
                    <select
                      id="jenis"
                      name="jenis"
                      value={form.jenis}
                      onChange={(e) => updateField('jenis', e.target.value)}
                      aria-invalid={Boolean(errors.jenis)}
                      aria-describedby={errors.jenis ? 'jenis-error' : undefined}
                      className={`${INPUT_CLASS} ${errors.jenis ? 'border-red-500' : ''}`}
                      required
                    >
                      <option value="">-- Pilih Jenis Zakat --</option>
                      {PAYMENT_ZAKAT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.jenis && (
                      <p id="jenis-error" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.jenis}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="jumlah"
                      className="block text-sm font-medium text-stone-800 mb-1.5"
                    >
                      Jumlah Bayaran (RM) *
                    </label>
                    <input
                      id="jumlah"
                      name="jumlah"
                      type="number"
                      min={minPaymentForType}
                      step="0.01"
                      placeholder={`Minimum ${formatRM(minPaymentForType)}`}
                      value={form.jumlah}
                      onChange={(e) => updateField('jumlah', e.target.value)}
                      aria-invalid={Boolean(errors.jumlah)}
                      aria-describedby={errors.jumlah ? 'jumlah-error' : undefined}
                      className={`${INPUT_CLASS} font-mono tabular-nums ${errors.jumlah ? 'border-red-500' : ''}`}
                      required
                    />
                    {errors.jumlah && (
                      <p id="jumlah-error" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.jumlah}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="kod-amil"
                    className="block text-sm font-medium text-stone-800 mb-1.5"
                  >
                    Kod Amil{' '}
                    <span className="font-normal text-stone-500">
                      (Pilihan — kosongkan jika tidak berkenaan)
                    </span>
                  </label>
                  <input
                    id="kod-amil"
                    name="Kod Amil"
                    type="text"
                    placeholder="Contoh: 01"
                    value={form.kodAmil}
                    onChange={(e) => updateField('kodAmil', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                {/* Automatic Lafaz Niat Box */}
                <div className="rounded-lg border border-stone-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                    Lafaz Niat Zakat Automatik
                  </p>
                  {hasLafazData ? (
                    <p className="font-serif italic text-base text-emerald-950 leading-relaxed">
                      &ldquo;Saya{' '}
                      <strong className="not-italic font-semibold">
                        {form.nama.trim() || '[Nama Pembayar]'}
                      </strong>{' '}
                      berniat mengeluarkan{' '}
                      <strong className="not-italic font-semibold">{form.jenis}</strong> sebanyak{' '}
                      <strong className="font-mono not-italic font-semibold tabular-nums">
                        {formatRM(parsedJumlah)}
                      </strong>{' '}
                      kerana Allah Ta&rsquo;ala.&rdquo;
                    </p>
                  ) : (
                    <p className="text-sm text-stone-500 italic">
                      Pilih jenis zakat dan masukkan jumlah bayaran untuk menjana lafaz niat anda
                      secara automatik.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Menjana Bil Billplz...</span>
                    </>
                  ) : (
                    <>
                      <span>Jana Bil &amp; Terus ke Bank FPX</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Institutional Assurance + 4-Step Process */}
          <aside className="lg:col-span-5 space-y-8">
            <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-emerald-900 mb-4">
                <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  Kenapa Bersama INSTAQLIM?
                </h3>
              </div>

              <ul className="divide-y divide-stone-100 text-sm text-stone-700">
                <li className="py-3.5 first:pt-0">
                  <p className="font-semibold text-stone-900">
                    Penolong Amil Bertauliah Lembaga Zakat Selangor
                  </p>
                  <p className="mt-1 text-stone-600 leading-relaxed">
                    Dilantik secara rasmi oleh LZS bagi memudahkan kutipan dan urusan taksiran zakat
                    masyarakat di Selangor.
                  </p>
                </li>
                <li className="py-3.5">
                  <p className="font-semibold text-stone-900">
                    Resit Digital Sah Rebat Cukai LHDN
                  </p>
                  <p className="mt-1 text-stone-600 leading-relaxed">
                    Layak untuk rebat cukai individu di bawah Seksyen 6A(3) dan tolakan syarikat di
                    bawah Seksyen 44(11A), Akta Cukai Pendapatan 1967.
                  </p>
                </li>
                <li className="py-3.5 last:pb-0">
                  <p className="font-semibold text-stone-900">
                    Agihan Automatik Mengikut Koleksi Rasmi
                  </p>
                  <p className="mt-1 text-stone-600 leading-relaxed">
                    Kutipan Zakat Fitrah dan Zakat Harta diasingkan secara automatik ke akaun
                    koleksi Billplz rasmi INSTAQLIM untuk pelaporan yang tepat.
                  </p>
                </li>
              </ul>
            </div>

            {/* 4 Editorial Numbered Steps */}
            <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-6 sm:p-7">
              <h3 className="font-serif text-xl font-semibold text-stone-900 mb-5">
                4 Langkah Mudah Bayar Zakat
              </h3>
              <ol className="space-y-4">
                {FOUR_STEPS.map((step) => (
                  <li key={step.number} className="flex items-start gap-4">
                    <span className="font-mono text-xs font-semibold text-emerald-900 bg-emerald-100/80 rounded-md px-2 py-1 mt-0.5 tabular-nums shrink-0">
                      {step.number}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{step.title}</p>
                      <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 pt-5 border-t border-stone-200">
                <a
                  href={INSTAQLIM_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 hover:text-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Perlukan bantuan kiraan? Hubungi Amil di WhatsApp</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
