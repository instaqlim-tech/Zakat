import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  INSTAQLIM_CONFIG,
  ZAKAT_CATEGORIES,
  ZAKAT_CONSTANTS,
  type ZakatCategoryId,
} from '../data/zakatData';
import {
  calculateZakatEmas,
  calculateZakatKWSP,
  calculateZakatPelaburan,
  calculateZakatPendapatan,
  calculateZakatPerak,
  calculateZakatPerniagaan,
  calculateZakatSimpanan,
  calculateZakatTernakan,
  formatRM,
  parsePositiveNumber,
  type ZakatCalculationResult,
} from '../utils/zakatCalculator';

interface ZakatCalculatorProps {
  onApplyToPayment: (zakatType: string, amount: number) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/15 transition-colors tabular-nums';

const LABEL_CLASS = 'block text-sm font-medium text-stone-800 mb-1.5';
const HINT_CLASS = 'mt-1.5 text-xs text-stone-500';

export function ZakatCalculator({ onApplyToPayment }: ZakatCalculatorProps) {
  const [activeTab, setActiveTab] = useState<ZakatCategoryId>('pendapatan');
  const [nisabInput, setNisabInput] = useState(String(ZAKAT_CONSTANTS.NISAB_DEFAULT));
  const [showNisabEditor, setShowNisabEditor] = useState(false);

  // 1. Pendapatan state
  const [gaji, setGaji] = useState('');
  const [bonus, setBonus] = useState('');
  const [cukai, setCukai] = useState('');
  const [epf, setEpf] = useState('');
  const [isteri, setIsteri] = useState('0');
  const [tanggungan, setTanggungan] = useState('0');

  // 2. Perniagaan state
  const [stok, setStok] = useState('');
  const [untung, setUntung] = useState('');
  const [hutang, setHutang] = useState('');

  // 3. Pelaburan state
  const [nilaiPelaburan, setNilaiPelaburan] = useState('');
  const [dividen, setDividen] = useState('');

  // 4. Simpanan state
  const [bakiSimpanan, setBakiSimpanan] = useState('');

  // 5. KWSP state
  const [kwspPengeluaran, setKwspPengeluaran] = useState('');
  const [kwspBaki, setKwspBaki] = useState('');

  // 6. Emas state
  const [emasJenis, setEmasJenis] = useState<'perhiasan' | 'simpanan'>('perhiasan');
  const [emasBerat, setEmasBerat] = useState('');
  const [emasHarga, setEmasHarga] = useState('350');

  // 7. Ternakan state
  const [ternakanJenis, setTernakanJenis] = useState<'lembu' | 'kambing' | 'unta'>('lembu');
  const [ternakanBil, setTernakanBil] = useState('');
  const [ternakanHarga, setTernakanHarga] = useState('');

  // 8. Perak state
  const [perakBerat, setPerakBerat] = useState('');
  const [perakHarga, setPerakHarga] = useState('');

  const [results, setResults] = useState<Partial<Record<ZakatCategoryId, ZakatCalculationResult>>>({});

  const activeCategory = ZAKAT_CATEGORIES.find((cat) => cat.id === activeTab)!;
  const activeResult = results[activeTab];
  const currentNisab =
    parsePositiveNumber(nisabInput) > 0
      ? parsePositiveNumber(nisabInput)
      : ZAKAT_CONSTANTS.NISAB_DEFAULT;

  function handleCalculate(e: FormEvent) {
    e.preventDefault();
    let result: ZakatCalculationResult;

    switch (activeTab) {
      case 'pendapatan':
        result = calculateZakatPendapatan({
          gajiBulanan: parsePositiveNumber(gaji),
          bonusTahunan: parsePositiveNumber(bonus),
          cukaiTahunan: parsePositiveNumber(cukai),
          epfBulanan: parsePositiveNumber(epf),
          bilIsteri: Math.floor(parsePositiveNumber(isteri)),
          bilTanggungan: Math.floor(parsePositiveNumber(tanggungan)),
          nisab: currentNisab,
        });
        break;
      case 'perniagaan':
        result = calculateZakatPerniagaan({
          inventoriStok: parsePositiveNumber(stok),
          untungBersih: parsePositiveNumber(untung),
          hutangSemasa: parsePositiveNumber(hutang),
          nisab: currentNisab,
        });
        break;
      case 'pelaburan':
        result = calculateZakatPelaburan({
          nilaiPasaran: parsePositiveNumber(nilaiPelaburan),
          dividen: parsePositiveNumber(dividen),
          nisab: currentNisab,
        });
        break;
      case 'simpanan':
        result = calculateZakatSimpanan({
          bakiSimpanan: parsePositiveNumber(bakiSimpanan),
          nisab: currentNisab,
        });
        break;
      case 'kwsp':
        result = calculateZakatKWSP({
          pengeluaran: parsePositiveNumber(kwspPengeluaran),
          bakiAkaun: parsePositiveNumber(kwspBaki),
          nisab: currentNisab,
        });
        break;
      case 'emas':
        result = calculateZakatEmas({
          jenis: emasJenis,
          beratGram: parsePositiveNumber(emasBerat),
          hargaSegram: parsePositiveNumber(emasHarga),
        });
        break;
      case 'ternakan':
        result = calculateZakatTernakan({
          jenis: ternakanJenis,
          bilangan: parsePositiveNumber(ternakanBil),
          hargaSeekor: parsePositiveNumber(ternakanHarga),
        });
        break;
      case 'perak':
        result = calculateZakatPerak({
          beratGram: parsePositiveNumber(perakBerat),
          hargaSegram: parsePositiveNumber(perakHarga),
        });
        break;
    }

    setResults((prev) => ({ ...prev, [activeTab]: result }));
  }

  function handleResetActiveTab() {
    switch (activeTab) {
      case 'pendapatan':
        setGaji('');
        setBonus('');
        setCukai('');
        setEpf('');
        setIsteri('0');
        setTanggungan('0');
        break;
      case 'perniagaan':
        setStok('');
        setUntung('');
        setHutang('');
        break;
      case 'pelaburan':
        setNilaiPelaburan('');
        setDividen('');
        break;
      case 'simpanan':
        setBakiSimpanan('');
        break;
      case 'kwsp':
        setKwspPengeluaran('');
        setKwspBaki('');
        break;
      case 'emas':
        setEmasJenis('perhiasan');
        setEmasBerat('');
        setEmasHarga('350');
        break;
      case 'ternakan':
        setTernakanJenis('lembu');
        setTernakanBil('');
        setTernakanHarga('');
        break;
      case 'perak':
        setPerakBerat('');
        setPerakHarga('');
        break;
    }
    setResults((prev) => {
      const next = { ...prev };
      delete next[activeTab];
      return next;
    });
  }

  return (
    <section
      id="kalkulator"
      aria-labelledby="kalkulator-heading"
      className="py-16 sm:py-22 bg-[#FAF9F6] border-b border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800 mb-2">
              01 · Taksiran Tepat Mengikut Piawaian LZS
            </p>
            <h2
              id="kalkulator-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900"
            >
              Kalkulator Zakat Komprehensif
            </h2>
            <p className="mt-3 text-base text-stone-600 leading-relaxed">
              Pilih jenis zakat di bawah untuk mengira jumlah taksiran anda. Hasil kiraan boleh
              dipindahkan terus ke borang pembayaran dengan satu klik.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => setShowNisabEditor((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-stone-700 hover:border-emerald-800 hover:text-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Nisab:{' '}
                <strong className="font-mono tabular-nums text-stone-900">
                  {formatRM(currentNisab)}
                </strong>
              </span>
            </button>

            <a
              href={INSTAQLIM_CONFIG.lzsCalculatorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 decoration-emerald-800/40 whitespace-nowrap shrink-0"
            >
              <span>Kiraan Komprehensif LZS</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Optional Nisab Reference Editor */}
        {showNisabEditor && (
          <div className="mb-6 rounded-xl border border-stone-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">
                Laras Paras Nisab Semasa Selangor (RM)
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Nilai lalai ialah {formatRM(ZAKAT_CONSTANTS.NISAB_DEFAULT)}. Anda boleh mengemas kini
                mengikut kadar nisab rasmi tahunan Lembaga Zakat Selangor.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="nisab-custom" className="sr-only">
                Paras Nisab Semasa dalam RM
              </label>
              <input
                id="nisab-custom"
                type="number"
                min="0"
                step="0.01"
                value={nisabInput}
                onChange={(e) => setNisabInput(e.target.value)}
                className="w-40 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/15"
              />
              <button
                type="button"
                onClick={() => setNisabInput(String(ZAKAT_CONSTANTS.NISAB_DEFAULT))}
                className="px-3 py-2 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
              >
                Lalai
              </button>
            </div>
          </div>
        )}

        {/* Main Calculator Shell */}
        <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
          {/* Interactive Tab Bar */}
          <div
            role="tablist"
            aria-label="8 Kategori Kalkulator Zakat"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-stone-200 bg-stone-50/90 px-3 py-2.5"
          >
            {ZAKAT_CATEGORIES.map((category) => {
              const isSelected = activeTab === category.id;
              return (
                <button
                  key={category.id}
                  id={`tab-${category.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`panel-${category.id}`}
                  onClick={() => setActiveTab(category.id)}
                  className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-800 ${
                    isSelected
                      ? 'bg-emerald-900 text-white'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
                  }`}
                >
                  {category.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Active Panel Split: Form Inputs (7 cols) + Result Ledger (5 cols) */}
          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-200"
          >
            {/* Input Side */}
            <form onSubmit={handleCalculate} className="lg:col-span-7 p-6 sm:p-8">
              <div className="mb-6 pb-5 border-b border-stone-100">
                <h3 className="font-serif text-2xl font-semibold text-stone-900">
                  {activeCategory.title}
                </h3>
                <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                  {activeCategory.summary}
                </p>
              </div>

              {/* Dynamic Fields by Category */}
              {activeTab === 'pendapatan' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="zp_gaji" className={LABEL_CLASS}>
                      Pendapatan Kasar Bulanan (RM)
                    </label>
                    <input
                      id="zp_gaji"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Contoh: 5500.00"
                      value={gaji}
                      onChange={(e) => setGaji(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zp_bonus" className={LABEL_CLASS}>
                      Bonus / Lain-lain Tahunan (RM)
                    </label>
                    <input
                      id="zp_bonus"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={bonus}
                      onChange={(e) => setBonus(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zp_cukai" className={LABEL_CLASS}>
                      Cukai Pendapatan Tahunan (RM)
                    </label>
                    <input
                      id="zp_cukai"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={cukai}
                      onChange={(e) => setCukai(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>Rujuk Borang EA atau resit PCB/LHDN</p>
                  </div>
                  <div>
                    <label htmlFor="zp_epf" className={LABEL_CLASS}>
                      Caruman KWSP / EPF Bulanan (RM)
                    </label>
                    <input
                      id="zp_epf"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Contoh: 605.00"
                      value={epf}
                      onChange={(e) => setEpf(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zp_isteri" className={LABEL_CLASS}>
                      Bilangan Pasangan (Isteri)
                    </label>
                    <input
                      id="zp_isteri"
                      type="number"
                      min="0"
                      step="1"
                      value={isteri}
                      onChange={(e) => setIsteri(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>Tolakan Hadh Kifayah RM 1,200 / bulan</p>
                  </div>
                  <div>
                    <label htmlFor="zp_tanggungan" className={LABEL_CLASS}>
                      Bilangan Anak / Ibu Bapa Tanggungan
                    </label>
                    <input
                      id="zp_tanggungan"
                      type="number"
                      min="0"
                      step="1"
                      value={tanggungan}
                      onChange={(e) => setTanggungan(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>Tolakan Hadh Kifayah RM 900 / seorang / bulan</p>
                  </div>
                </div>
              )}

              {activeTab === 'perniagaan' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="zpb_stok" className={LABEL_CLASS}>
                      Nilai Inventori Stok Semasa (RM)
                    </label>
                    <input
                      id="zpb_stok"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={stok}
                      onChange={(e) => setStok(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zpb_untung" className={LABEL_CLASS}>
                      Untung Bersih Tahunan (RM)
                    </label>
                    <input
                      id="zpb_untung"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={untung}
                      onChange={(e) => setUntung(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="zpb_hutang" className={LABEL_CLASS}>
                      Hutang / Liabiliti Perniagaan Semasa (RM)
                    </label>
                    <input
                      id="zpb_hutang"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={hutang}
                      onChange={(e) => setHutang(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>
                      Jumlah liabiliti operasi jangka pendek yang perlu dijelaskan dalam tahun semasa.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'pelaburan' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="zpl_nilai" className={LABEL_CLASS}>
                      Nilai Pasaran Semasa Saham / Unit Trust (RM)
                    </label>
                    <input
                      id="zpl_nilai"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={nilaiPelaburan}
                      onChange={(e) => setNilaiPelaburan(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zpl_div" className={LABEL_CLASS}>
                      Dividen / Pulangan Terbukti (RM — Opsional)
                    </label>
                    <input
                      id="zpl_div"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={dividen}
                      onChange={(e) => setDividen(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'simpanan' && (
                <div>
                  <label htmlFor="zs_simpanan" className={LABEL_CLASS}>
                    Jumlah Baki Simpanan (RM)
                  </label>
                  <input
                    id="zs_simpanan"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Contoh: 35000.00"
                    value={bakiSimpanan}
                    onChange={(e) => setBakiSimpanan(e.target.value)}
                    className={INPUT_CLASS}
                  />
                  <p className={HINT_CLASS}>
                    Masukkan baki terendah simpanan dalam tempoh setahun (haul) merangkumi akaun simpanan, tetap, dan ASB/Tabung Haji yang belum dizakatkan.
                  </p>
                </div>
              )}

              {activeTab === 'kwsp' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="zkp_pengeluaran" className={LABEL_CLASS}>
                      Jumlah Pengeluaran Tahun Ini (RM)
                    </label>
                    <input
                      id="zkp_pengeluaran"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Jika ada pengeluaran"
                      value={kwspPengeluaran}
                      onChange={(e) => setKwspPengeluaran(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>Diutamakan dalam kiraan sekiranya melebihi RM 0.</p>
                  </div>
                  <div>
                    <label htmlFor="zkp_baki" className={LABEL_CLASS}>
                      Jumlah Baki Akaun KWSP (RM)
                    </label>
                    <input
                      id="zkp_baki"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Jumlah baki semasa"
                      value={kwspBaki}
                      onChange={(e) => setKwspBaki(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>Digunakan jika tiada pengeluaran khusus dimasukkan.</p>
                  </div>
                </div>
              )}

              {activeTab === 'emas' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label htmlFor="ze_jenis" className={LABEL_CLASS}>
                        Kategori Emas
                      </label>
                      <select
                        id="ze_jenis"
                        value={emasJenis}
                        onChange={(e) =>
                          setEmasJenis(e.target.value as 'perhiasan' | 'simpanan')
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="perhiasan">Emas Perhiasan (Dipakai)</option>
                        <option value="simpanan">Emas Simpanan / Pelaburan</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="ze_berat" className={LABEL_CLASS}>
                        Berat Emas (gram)
                      </label>
                      <input
                        id="ze_berat"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder={emasJenis === 'perhiasan' ? '> 500g' : '≥ 85g'}
                        value={emasBerat}
                        onChange={(e) => setEmasBerat(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="ze_harga" className={LABEL_CLASS}>
                        Harga Semasa (RM/gram)
                      </label>
                      <input
                        id="ze_harga"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Contoh: 350"
                        value={emasHarga}
                        onChange={(e) => setEmasHarga(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {/* Clean Hairline Info Notice (No thick border-l-4) */}
                  <div className="rounded-lg border border-amber-200/90 bg-amber-50/70 p-4 flex items-start gap-3">
                    <Info className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                      {emasJenis === 'perhiasan' ? (
                        <>
                          Emas perhiasan yang dipakai bebas zakat{' '}
                          <strong>kecuali beratnya melebihi 500 gram (Uruf)</strong>. Zakat 2.5%
                          hanya dikenakan pada baki lebihan daripada 500 gram.
                        </>
                      ) : (
                        <>
                          Emas simpanan, jongkong, atau dinar pelaburan dikenakan zakat{' '}
                          <strong>2.5% ke atas keseluruhan nilai</strong> apabila beratnya mencapai
                          nisab <strong>85 gram</strong> dan cukup haul.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'ternakan' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label htmlFor="zt_jenis" className={LABEL_CLASS}>
                      Jenis Ternakan
                    </label>
                    <select
                      id="zt_jenis"
                      value={ternakanJenis}
                      onChange={(e) =>
                        setTernakanJenis(e.target.value as 'lembu' | 'kambing' | 'unta')
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="lembu">Lembu / Kerbau</option>
                      <option value="kambing">Kambing / Biri-biri</option>
                      <option value="unta">Unta</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="zt_bil" className={LABEL_CLASS}>
                      Bilangan Ternakan (Ekor)
                    </label>
                    <input
                      id="zt_bil"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      value={ternakanBil}
                      onChange={(e) => setTernakanBil(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zt_harga" className={LABEL_CLASS}>
                      Harga Pasaran Seekor (RM)
                    </label>
                    <input
                      id="zt_harga"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={ternakanHarga}
                      onChange={(e) => setTernakanHarga(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'perak' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="zp_berat" className={LABEL_CLASS}>
                      Berat Perak (gram)
                    </label>
                    <input
                      id="zp_berat"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Nisab ≥ 595g"
                      value={perakBerat}
                      onChange={(e) => setPerakBerat(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="zp_harga" className={LABEL_CLASS}>
                      Harga Pasaran Semasa (RM/gram)
                    </label>
                    <input
                      id="zp_harga"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Contoh: 4.50"
                      value={perakHarga}
                      onChange={(e) => setPerakHarga(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {/* Action Controls */}
              <div className="mt-7 pt-6 border-t border-stone-100 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                >
                  <span>Kira {activeCategory.title}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetActiveTab}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Set Semula</span>
                </button>
              </div>
            </form>

            {/* Result Ledger Side */}
            <div className="lg:col-span-5 bg-stone-50/60 p-6 sm:p-8 flex flex-col justify-between">
              {!activeResult ? (
                <div className="h-full flex flex-col justify-center py-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-stone-500 mb-2">
                    Ringkasan Taksiran
                  </p>
                  <h4 className="font-serif text-xl font-semibold text-stone-900">
                    Sedia Untuk Dikira
                  </h4>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                    Masukkan angka berkaitan bagi <strong>{activeCategory.title}</strong> dan tekan
                    butang kira untuk melihat perincian kelayakan nisab serta jumlah 2.5% yang perlu
                    dikeluarkan.
                  </p>
                  <dl className="mt-6 pt-5 border-t border-stone-200 space-y-2.5 text-xs text-stone-600">
                    <div className="flex items-center justify-between">
                      <dt>Kadar Zakat Harta</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">2.5%</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt>Nisab Rujukan Semasa</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        {formatRM(currentNisab)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt>Hadh Kifayah Diri (Tahunan)</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        {formatRM(ZAKAT_CONSTANTS.HK_DIRI_TAHUNAN)}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div aria-live="polite" className="flex flex-col h-full justify-between">
                  <div>
                    {/* Status Header (Icon + Explicit Text, never hue-only) */}
                    <div className="flex items-center gap-2 text-sm font-semibold mb-3">
                      {activeResult.eligible ? (
                        <>
                          <CheckCircle2
                            className="h-5 w-5 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-emerald-900">{activeResult.statusTitle}</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5 text-stone-500 shrink-0" aria-hidden="true" />
                          <span className="text-stone-700">{activeResult.statusTitle}</span>
                        </>
                      )}
                    </div>

                    {/* Primary Amount Figure */}
                    <div className="pb-5 border-b border-stone-200">
                      <p className="text-xs text-stone-500">Jumlah Taksiran {activeCategory.title}</p>
                      <p
                        className={`mt-1 font-mono text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums ${
                          activeResult.eligible ? 'text-emerald-900' : 'text-stone-700'
                        }`}
                      >
                        {formatRM(activeResult.zakatAmount)}
                      </p>
                      {activeResult.eligible && activeResult.monthlyEquivalent && (
                        <p className="mt-1.5 text-xs text-stone-600 tabular-nums">
                          Atau anggaran bulanan:{' '}
                          <strong className="font-mono text-stone-900">
                            {formatRM(activeResult.monthlyEquivalent)} / bulan
                          </strong>
                        </p>
                      )}
                    </div>

                    {/* Status Explanation */}
                    <p className="mt-4 text-sm text-stone-600 leading-relaxed">
                      {activeResult.statusNote}
                    </p>

                    {/* Structured Ledger Breakdown */}
                    <dl className="mt-5 pt-4 border-t border-stone-200 space-y-2.5 text-xs">
                      {activeResult.breakdown.map((item) => (
                        <div
                          key={item.label}
                          className={`flex items-baseline justify-between gap-4 ${
                            item.emphasis === 'highlight'
                              ? 'pt-2 border-t border-stone-200 font-semibold text-stone-900'
                              : 'text-stone-600'
                          }`}
                        >
                          <dt>{item.label}</dt>
                          <dd
                            className={`font-mono tabular-nums whitespace-nowrap shrink-0 ${
                              item.emphasis === 'deduction'
                                ? 'text-stone-500'
                                : item.emphasis === 'highlight'
                                  ? 'text-emerald-900'
                                  : 'text-stone-900'
                            }`}
                          >
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Direct Transfer to Payment Form CTA */}
                  {activeResult.eligible && activeResult.zakatAmount >= ZAKAT_CONSTANTS.MIN_PAYMENT_RM && (
                    <div className="mt-6 pt-5 border-t border-stone-200 flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onApplyToPayment(
                            activeCategory.paymentType,
                            Number(activeResult.zakatAmount.toFixed(2))
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <span>Bayar {formatRM(activeResult.zakatAmount)} Sekarang</span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>

                      {activeResult.monthlyEquivalent &&
                        activeResult.monthlyEquivalent >= ZAKAT_CONSTANTS.MIN_PAYMENT_RM && (
                          <button
                            type="button"
                            onClick={() =>
                              onApplyToPayment(
                                activeCategory.paymentType,
                                Number(activeResult.monthlyEquivalent!.toFixed(2))
                              )
                            }
                            className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            Bayar Ansuran Bulanan ({formatRM(activeResult.monthlyEquivalent)})
                          </button>
                        )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
