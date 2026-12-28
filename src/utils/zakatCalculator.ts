import { ZAKAT_CONSTANTS } from '../data/zakatData';

export interface CalculationLineItem {
  label: string;
  value: string;
  emphasis?: 'normal' | 'deduction' | 'highlight';
}

export interface ZakatCalculationResult {
  eligible: boolean;
  zakatAmount: number;
  monthlyEquivalent?: number;
  statusTitle: string;
  statusNote: string;
  breakdown: CalculationLineItem[];
}

export function formatRM(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `RM ${safe.toLocaleString('ms-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function parsePositiveNumber(raw: string): number {
  const parsed = parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
}

export function calculateZakatPendapatan(params: {
  gajiBulanan: number;
  bonusTahunan: number;
  cukaiTahunan: number;
  epfBulanan: number;
  bilIsteri: number;
  bilTanggungan: number;
  nisab: number;
}): ZakatCalculationResult {
  const pendapatanKasarTahunan = params.gajiBulanan * 12 + params.bonusTahunan;
  const epfTahunan = params.epfBulanan * 12;
  const hkTotal =
    ZAKAT_CONSTANTS.HK_DIRI_TAHUNAN +
    params.bilIsteri * ZAKAT_CONSTANTS.HK_ISTERI_TAHUNAN +
    params.bilTanggungan * ZAKAT_CONSTANTS.HK_TANGGUNGAN_TAHUNAN;

  const pendapatanBersih =
    pendapatanKasarTahunan - params.cukaiTahunan - epfTahunan - hkTotal;

  const breakdown: CalculationLineItem[] = [
    { label: 'Pendapatan Kasar Tahunan (termasuk bonus)', value: formatRM(pendapatanKasarTahunan) },
    { label: 'Tolakan Cukai Pendapatan', value: `− ${formatRM(params.cukaiTahunan)}`, emphasis: 'deduction' },
    { label: 'Tolakan Caruman KWSP (12 bulan)', value: `− ${formatRM(epfTahunan)}`, emphasis: 'deduction' },
    { label: 'Tolakan Hadh Kifayah Isi Rumah', value: `− ${formatRM(hkTotal)}`, emphasis: 'deduction' },
    { label: 'Pendapatan Bersih Layak Zakat', value: formatRM(Math.max(0, pendapatanBersih)), emphasis: 'highlight' },
    { label: 'Paras Nisab Rujukan', value: formatRM(params.nisab) },
  ];

  if (pendapatanBersih < params.nisab) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Paras Nisab',
      statusNote: `Pendapatan bersih taksiran (${formatRM(Math.max(0, pendapatanBersih))}) berada di bawah paras nisab semasa (${formatRM(params.nisab)}). Anda tidak diwajibkan mengeluarkan Zakat Pendapatan.`,
      breakdown,
    };
  }

  const zakatAmount = pendapatanBersih * ZAKAT_CONSTANTS.ZAKAT_RATE;
  return {
    eligible: true,
    zakatAmount,
    monthlyEquivalent: zakatAmount / 12,
    statusTitle: 'Wajib Zakat Pendapatan (2.5%)',
    statusNote: `Pendapatan bersih anda melebihi paras nisab. Anggaran bayaran secara ansuran bulanan ialah ${formatRM(zakatAmount / 12)} sebulan.`,
    breakdown,
  };
}

export function calculateZakatPerniagaan(params: {
  inventoriStok: number;
  untungBersih: number;
  hutangSemasa: number;
  nisab: number;
}): ZakatCalculationResult {
  const asasZakat = params.inventoriStok + params.untungBersih - params.hutangSemasa;
  const breakdown: CalculationLineItem[] = [
    { label: 'Nilai Inventori Stok', value: formatRM(params.inventoriStok) },
    { label: 'Untung Bersih Tahunan', value: formatRM(params.untungBersih) },
    { label: 'Tolakan Hutang Perniagaan Semasa', value: `− ${formatRM(params.hutangSemasa)}`, emphasis: 'deduction' },
    { label: 'Asas Taksiran Perniagaan', value: formatRM(Math.max(0, asasZakat)), emphasis: 'highlight' },
    { label: 'Paras Nisab Rujukan', value: formatRM(params.nisab) },
  ];

  if (asasZakat < params.nisab) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Paras Nisab',
      statusNote: `Jumlah bersih taksiran perniagaan (${formatRM(Math.max(0, asasZakat))}) berada di bawah nisab (${formatRM(params.nisab)}).`,
      breakdown,
    };
  }

  return {
    eligible: true,
    zakatAmount: asasZakat * ZAKAT_CONSTANTS.ZAKAT_RATE,
    statusTitle: 'Wajib Zakat Perniagaan (2.5%)',
    statusNote: 'Aset perniagaan bersih anda mencukupi nisab. Taksiran dikenakan pada kadar 2.5%.',
    breakdown,
  };
}

export function calculateZakatPelaburan(params: {
  nilaiPasaran: number;
  dividen: number;
  nisab: number;
}): ZakatCalculationResult {
  const asas = params.nilaiPasaran + params.dividen;
  const breakdown: CalculationLineItem[] = [
    { label: 'Nilai Pasaran Semasa Pelaburan', value: formatRM(params.nilaiPasaran) },
    { label: 'Dividen / Pulangan Terbukti', value: formatRM(params.dividen) },
    { label: 'Jumlah Asas Pelaburan', value: formatRM(asas), emphasis: 'highlight' },
    { label: 'Paras Nisab Rujukan', value: formatRM(params.nisab) },
  ];

  if (asas < params.nisab) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Paras Nisab',
      statusNote: `Jumlah nilai pelaburan (${formatRM(asas)}) masih di bawah nisab (${formatRM(params.nisab)}).`,
      breakdown,
    };
  }

  return {
    eligible: true,
    zakatAmount: asas * ZAKAT_CONSTANTS.ZAKAT_RATE,
    statusTitle: 'Wajib Zakat Pelaburan (2.5%)',
    statusNote: 'Pelaburan patuh syariah anda memenuhi syarat nisab untuk ditaksir pada kadar 2.5%.',
    breakdown,
  };
}

export function calculateZakatSimpanan(params: {
  bakiSimpanan: number;
  nisab: number;
}): ZakatCalculationResult {
  const breakdown: CalculationLineItem[] = [
    { label: 'Jumlah Baki Simpanan', value: formatRM(params.bakiSimpanan), emphasis: 'highlight' },
    { label: 'Paras Nisab Rujukan', value: formatRM(params.nisab) },
  ];

  if (params.bakiSimpanan < params.nisab) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Paras Nisab',
      statusNote: `Baki simpanan (${formatRM(params.bakiSimpanan)}) berada di bawah nisab semasa (${formatRM(params.nisab)}).`,
      breakdown,
    };
  }

  return {
    eligible: true,
    zakatAmount: params.bakiSimpanan * ZAKAT_CONSTANTS.ZAKAT_RATE,
    statusTitle: 'Wajib Zakat Simpanan (2.5%)',
    statusNote: 'Sekiranya baki terendah mencukupi haul setahun, zakat dikenakan sebanyak 2.5%.',
    breakdown,
  };
}

export function calculateZakatKWSP(params: {
  pengeluaran: number;
  bakiAkaun: number;
  nisab: number;
}): ZakatCalculationResult {
  const gunaPengeluaran = params.pengeluaran > 0;
  const asas = gunaPengeluaran ? params.pengeluaran : params.bakiAkaun;
  const breakdown: CalculationLineItem[] = [
    {
      label: gunaPengeluaran ? 'Asas Kiraan: Jumlah Pengeluaran Tahun Ini' : 'Asas Kiraan: Jumlah Baki Akaun Semasa',
      value: formatRM(asas),
      emphasis: 'highlight',
    },
    { label: 'Paras Nisab Rujukan', value: formatRM(params.nisab) },
  ];

  if (asas < params.nisab) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Paras Nisab',
      statusNote: `Jumlah KWSP yang ditaksir (${formatRM(asas)}) berada di bawah nisab (${formatRM(params.nisab)}).`,
      breakdown,
    };
  }

  return {
    eligible: true,
    zakatAmount: asas * ZAKAT_CONSTANTS.ZAKAT_RATE,
    statusTitle: 'Wajib Zakat KWSP (2.5%)',
    statusNote: gunaPengeluaran
      ? 'Pengeluaran KWSP yang mencukupi nisab dikenakan zakat 2.5% sejurus diterima.'
      : 'Baki akaun yang layak dikeluarkan dan cukup syarat dikenakan zakat 2.5%.',
    breakdown,
  };
}

export function calculateZakatEmas(params: {
  jenis: 'perhiasan' | 'simpanan';
  beratGram: number;
  hargaSegram: number;
}): ZakatCalculationResult {
  if (params.jenis === 'perhiasan') {
    const uruf = ZAKAT_CONSTANTS.URUF_EMAS_PERHIASAN_GRAM;
    const lebihan = Math.max(0, params.beratGram - uruf);
    const breakdown: CalculationLineItem[] = [
      { label: 'Kategori Emas', value: 'Emas Perhiasan (Dipakai)' },
      { label: 'Berat Keseluruhan', value: `${params.beratGram.toLocaleString('ms-MY')} g` },
      { label: 'Had Uruf (Dikecualikan)', value: `− ${uruf} g`, emphasis: 'deduction' },
      { label: 'Berat Lebihan Kena Zakat', value: `${lebihan.toLocaleString('ms-MY')} g`, emphasis: 'highlight' },
      { label: 'Harga Semasa Emas', value: `${formatRM(params.hargaSegram)} / g` },
    ];

    if (params.beratGram <= uruf) {
      return {
        eligible: false,
        zakatAmount: 0,
        statusTitle: 'Tidak Melebihi Uruf (500g)',
        statusNote: `Berat emas perhiasan (${params.beratGram}g) tidak melebihi had uruf 500 gram. Emas yang dipakai ini dikecualikan daripada zakat.`,
        breakdown,
      };
    }

    const zakatAmount = lebihan * params.hargaSegram * ZAKAT_CONSTANTS.ZAKAT_RATE;
    return {
      eligible: true,
      zakatAmount,
      statusTitle: 'Wajib Zakat Emas Perhiasan (2.5% Lebihan)',
      statusNote: `Zakat 2.5% dikenakan hanya ke atas baki lebihan sebanyak ${lebihan.toLocaleString('ms-MY')}g daripada had uruf 500g.`,
      breakdown,
    };
  }

  const nisabGram = ZAKAT_CONSTANTS.NISAB_EMAS_SIMPANAN_GRAM;
  const breakdown: CalculationLineItem[] = [
    { label: 'Kategori Emas', value: 'Emas Simpanan / Pelaburan' },
    { label: 'Berat Keseluruhan', value: `${params.beratGram.toLocaleString('ms-MY')} g`, emphasis: 'highlight' },
    { label: 'Nisab Emas Simpanan', value: `${nisabGram} g` },
    { label: 'Harga Semasa Emas', value: `${formatRM(params.hargaSegram)} / g` },
  ];

  if (params.beratGram < nisabGram) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Nisab (85g)',
      statusNote: `Berat simpanan emas (${params.beratGram}g) masih di bawah nisab 85 gram.`,
      breakdown,
    };
  }

  const zakatAmount = params.beratGram * params.hargaSegram * ZAKAT_CONSTANTS.ZAKAT_RATE;
  return {
    eligible: true,
    zakatAmount,
    statusTitle: 'Wajib Zakat Emas Simpanan (2.5%)',
    statusNote: `Berat emas mencapai nisab ${nisabGram}g. Zakat 2.5% dikenakan ke atas keseluruhan nilai emas simpanan.`,
    breakdown,
  };
}

export function calculateZakatTernakan(params: {
  jenis: 'lembu' | 'kambing' | 'unta';
  bilangan: number;
  hargaSeekor: number;
}): ZakatCalculationResult {
  const bil = Math.floor(params.bilangan);
  let wajibEkor = 0;
  let keteranganKadar = '';
  let nisabLabel = '';

  if (params.jenis === 'kambing') {
    nisabLabel = '40 ekor';
    if (bil >= 40 && bil <= 120) {
      wajibEkor = 1;
      keteranganKadar = '1 ekor kambing (umur 2 tahun) atau biri-biri (umur 1 tahun)';
    } else if (bil >= 121 && bil <= 200) {
      wajibEkor = 2;
      keteranganKadar = '2 ekor kambing / biri-biri';
    } else if (bil >= 201 && bil <= 399) {
      wajibEkor = 3;
      keteranganKadar = '3 ekor kambing / biri-biri';
    } else if (bil >= 400) {
      wajibEkor = Math.floor(bil / 100);
      keteranganKadar = `${wajibEkor} ekor (1 ekor bagi setiap 100 ekor)`;
    }
  } else if (params.jenis === 'lembu') {
    nisabLabel = '30 ekor';
    if (bil >= 30 && bil <= 39) {
      wajibEkor = 1;
      keteranganKadar = "1 ekor lembu jantan/betina umur 1 tahun (Tabi')";
    } else if (bil >= 40 && bil <= 59) {
      wajibEkor = 1;
      keteranganKadar = '1 ekor lembu betina umur 2 tahun (Musinnah)';
    } else if (bil >= 60 && bil <= 69) {
      wajibEkor = 2;
      keteranganKadar = "2 ekor lembu umur 1 tahun (Tabi')";
    } else if (bil >= 70) {
      wajibEkor = Math.floor(bil / 30);
      keteranganKadar = `${wajibEkor} ekor (mengikut pecahan setiap 30 & 40 ekor)`;
    }
  } else {
    nisabLabel = '5 ekor';
    if (bil >= 5 && bil <= 9) {
      wajibEkor = 1;
      keteranganKadar = '1 ekor kambing';
    } else if (bil >= 10 && bil <= 14) {
      wajibEkor = 2;
      keteranganKadar = '2 ekor kambing';
    } else if (bil >= 15 && bil <= 19) {
      wajibEkor = 3;
      keteranganKadar = '3 ekor kambing';
    } else if (bil >= 20 && bil <= 24) {
      wajibEkor = 4;
      keteranganKadar = '4 ekor kambing';
    } else if (bil >= 25) {
      wajibEkor = Math.max(1, Math.floor(bil / 25));
      keteranganKadar = `${wajibEkor} ekor unta (rujuk Amil LZS untuk jadual usia tepat)`;
    }
  }

  const labelJenis =
    params.jenis === 'lembu'
      ? 'Lembu / Kerbau'
      : params.jenis === 'kambing'
        ? 'Kambing / Biri-biri'
        : 'Unta';

  const breakdown: CalculationLineItem[] = [
    { label: 'Jenis Ternakan', value: labelJenis },
    { label: 'Bilangan Ternakan', value: `${bil} ekor` },
    { label: 'Nisab Minimum', value: nisabLabel },
    { label: 'Kadar Wajib Keluar', value: wajibEkor > 0 ? `${wajibEkor} ekor` : '0 ekor', emphasis: 'highlight' },
  ];

  if (wajibEkor === 0) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Nisab Ternakan',
      statusNote: `Bilangan ${labelJenis.toLowerCase()} (${bil} ekor) belum mencapai nisab minimum (${nisabLabel}).`,
      breakdown,
    };
  }

  return {
    eligible: true,
    zakatAmount: wajibEkor * params.hargaSeekor,
    statusTitle: `Wajib Zakat Ternakan (${wajibEkor} Ekor)`,
    statusNote: `Kadar wajib: ${keteranganKadar}. Nilai tunai dianggarkan berdasarkan harga pasaran ${formatRM(params.hargaSeekor)} seekor.`,
    breakdown,
  };
}

export function calculateZakatPerak(params: {
  beratGram: number;
  hargaSegram: number;
}): ZakatCalculationResult {
  const nisabPerak = ZAKAT_CONSTANTS.NISAB_PERAK_GRAM;
  const nilaiKeseluruhan = params.beratGram * params.hargaSegram;
  const breakdown: CalculationLineItem[] = [
    { label: 'Berat Perak', value: `${params.beratGram.toLocaleString('ms-MY')} g` },
    { label: 'Nisab Perak', value: `${nisabPerak} g` },
    { label: 'Nilai Pasaran Keseluruhan', value: formatRM(nilaiKeseluruhan), emphasis: 'highlight' },
  ];

  if (params.beratGram < nisabPerak) {
    return {
      eligible: false,
      zakatAmount: 0,
      statusTitle: 'Belum Mencapai Nisab (595g)',
      statusNote: `Berat perak (${params.beratGram}g) masih di bawah paras nisab 595 gram.`,
      breakdown,
    };
  }

  return {
    eligible: true,
    zakatAmount: nilaiKeseluruhan * ZAKAT_CONSTANTS.ZAKAT_RATE,
    statusTitle: 'Wajib Zakat Perak (2.5%)',
    statusNote: 'Pemilikan perak anda mencapai nisab 595 gram dan dikenakan zakat sebanyak 2.5%.',
    breakdown,
  };
}
