export type ZakatCategoryId =
  | 'pendapatan'
  | 'perniagaan'
  | 'pelaburan'
  | 'simpanan'
  | 'kwsp'
  | 'emas'
  | 'ternakan'
  | 'perak';

export interface ZakatCategoryMeta {
  id: ZakatCategoryId;
  shortLabel: string;
  title: string;
  paymentType: string;
  summary: string;
}

export const INSTAQLIM_CONFIG = {
  brandName: 'INSTAQLIM',
  fullName: 'Institut Tahfiz Al-Quran lil Muttaqin',
  roleTitle: 'Penolong Amil Bertauliah Lembaga Zakat Selangor (LZS)',
  address: 'Kompleks Sumur Bakti, Jalan Sg. Lalang, Sg. Tekala, 43500 Semenyih, Selangor',
  phoneDisplay: '+60 13-207 90409',
  phoneHref: 'tel:+601320790409',
  email: 'amil.instaqlim@gmail.com',
  formspreeEndpoint: 'https://formspree.io/f/xjgkodqb',
  billplzCatalogUrl: 'https://catalog.billplz.com/zakatINSTAQLIM/zakat/zakat-lain',
  billplzDirectUrl: 'https://catalog.billplz.com/zakatINSTAQLIM/zakat/zakat-lain',
  lzsCalculatorUrl: 'https://www.zakatselangor.com.my/kira-zakat/',
  whatsappUrl: 'https://MUDIRinstaqlim.wasap.my',
  facebookUrl: 'https://web.facebook.com/instaqlim',
  instagramUrl: 'https://www.instagram.com/instaqlim.official/',
  images: {
    maahadLogo: 'https://arleta.site/interactivelink/2950/Logo-Maahad.JPG',
    lzsLogo: 'https://arleta.site/interactivelink/2950/Logo-LZS-dan-PA.png',
    heroBackdrop: 'https://arleta.site/interactivelink/2950/Agihan-Muallaf-edit.jpg',
    agihanFakir: 'https://arleta.site/interactivelink/2950/Kongsirezeki-03.jpg',
    agihanTahfiz: 'https://arleta.site/interactivelink/2950/Kongsirezeki-04.jpg',
    agihanFisabilillah: 'https://arleta.site/interactivelink/2950/Kongsirezeki-02.jpg',
  },
} as const;

export const ZAKAT_CONSTANTS = {
  NISAB_DEFAULT: 21960,
  HK_DIRI_TAHUNAN: 14400, // RM 1,200 / bulan
  HK_ISTERI_TAHUNAN: 14400, // RM 1,200 / bulan
  HK_TANGGUNGAN_TAHUNAN: 10800, // RM 900 / seorang / bulan
  URUF_EMAS_PERHIASAN_GRAM: 500,
  NISAB_EMAS_SIMPANAN_GRAM: 85,
  NISAB_PERAK_GRAM: 595,
  ZAKAT_RATE: 0.025,
  MIN_PAYMENT_RM: 10,
} as const;

export const ZAKAT_CATEGORIES: ZakatCategoryMeta[] = [
  {
    id: 'pendapatan',
    shortLabel: 'Pendapatan',
    title: 'Zakat Pendapatan',
    paymentType: 'Zakat Pendapatan',
    summary:
      'Kiraan berdasarkan (Pendapatan Kasar Tahunan + Bonus) ditolak cukai pendapatan, caruman KWSP, dan Hadh Kifayah isi rumah.',
  },
  {
    id: 'perniagaan',
    shortLabel: 'Perniagaan',
    title: 'Zakat Perniagaan',
    paymentType: 'Zakat Perniagaan',
    summary:
      'Taksiran modal kerja bersih merangkumi nilai inventori stok dan untung bersih tahunan ditolak liabiliti perniagaan semasa.',
  },
  {
    id: 'pelaburan',
    shortLabel: 'Pelaburan',
    title: 'Zakat Pelaburan',
    paymentType: 'Zakat Pelaburan',
    summary:
      'Taksiran saham, unit amanah (unit trust), dan instrumen pelaburan patuh syariah berdasarkan nilai pasaran semasa serta dividen.',
  },
  {
    id: 'simpanan',
    shortLabel: 'Simpanan',
    title: 'Zakat Simpanan',
    paymentType: 'Zakat Simpanan',
    summary:
      'Dikenakan pada kadar 2.5% ke atas baki simpanan tunai atau akaun bank yang mencukupi nisab dan cukup tempoh haul setahun.',
  },
  {
    id: 'kwsp',
    shortLabel: 'KWSP',
    title: 'Zakat KWSP',
    paymentType: 'Zakat KWSP',
    summary:
      'Kiraan zakat ke atas jumlah pengeluaran KWSP tahun semasa atau baki akaun yang layak dikeluarkan dan memenuhi syarat pemilikan sempurna.',
  },
  {
    id: 'emas',
    shortLabel: 'Emas',
    title: 'Zakat Emas',
    paymentType: 'Zakat Emas',
    summary:
      'Merangkumi emas perhiasan yang dipakai (melebihi uruf 500g) serta emas simpanan atau pelaburan (mencapai nisab 85g).',
  },
  {
    id: 'ternakan',
    shortLabel: 'Ternakan',
    title: 'Zakat Ternakan',
    paymentType: 'Zakat Ternakan',
    summary:
      'Kiraan zakat binatang ternakan (lembu, kerbau, kambing, biri-biri, atau unta) mengikut jadual nisab fiqh dan nilai pasaran semasa.',
  },
  {
    id: 'perak',
    shortLabel: 'Perak',
    title: 'Zakat Perak',
    paymentType: 'Zakat Perak',
    summary:
      'Dikenakan sebanyak 2.5% ke atas pemilikan perak sama ada disimpan atau dipakai apabila mencapai nisab 595 gram dan cukup haul.',
  },
];

export const PAYMENT_ZAKAT_OPTIONS = [
  'Zakat Pendapatan',
  'Zakat Fitrah',
  'Zakat Simpanan',
  'Zakat Emas',
  'Zakat Perniagaan',
  'Zakat Pelaburan',
  'Zakat KWSP',
  'Zakat Ternakan',
  'Zakat Perak',
] as const;

export const FOUR_STEPS = [
  {
    number: '01',
    title: 'Pilih Jenis Zakat',
    description: 'Tentukan kategori zakat harta atau zakat fitrah yang ingin ditunaikan.',
  },
  {
    number: '02',
    title: 'Kira Taksiran',
    description: 'Semak kelayakan nisab dan jumlah 2.5% menggunakan kalkulator komprehensif kami.',
  },
  {
    number: '03',
    title: 'Lafaz & Bayar',
    description: 'Sahkan maklumat diri, baca lafaz niat automatik, dan lengkapkan bayaran via Billplz.',
  },
  {
    number: '04',
    title: 'Terima Resit LHDN',
    description: 'Resit pengesahan digital dihantar ke emel atau whatsapp (pilihan) dan sah bagi tuntutan rebat cukai.',
  },
] as const;

export interface DistributionStory {
  id: string;
  category: string;
  title: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
}

export const DISTRIBUTION_STORIES: DistributionStory[] = [
  {
    id: 'asnaf-fakir',
    category: 'Asnaf Fakir & Miskin',
    title: 'Agihan Bantuan Sara Hidup Asnaf',
    caption:
      'Penyaluran bantuan keperluan asas dan sokongan bulanan kepada keluarga asnaf fakir dan miskin di sekitar Selangor.',
    imageUrl: INSTAQLIM_CONFIG.images.agihanFakir,
    imageAlt: 'Program agihan bantuan zakat kepada asnaf fakir oleh INSTAQLIM di Selangor',
  },
  {
    id: 'pendidikan-tahfiz',
    category: 'Asnaf Fisabilillah',
    title: 'Pembangunan Pendidikan Tahfiz Vokasional',
    caption:
      'Menyokong pembiayaan pengajian, kebajikan pelajar, serta latihan kemahiran vokasional di Institut Tahfiz Al-Quran lil Muttaqin.',
    imageUrl: INSTAQLIM_CONFIG.images.agihanTahfiz,
    imageAlt: 'Sokongan dana zakat untuk pendidikan pelajar Maahad Tahfiz Vokasional INSTAQLIM',
  },
  {
    id: 'bantuan-fisabilillah',
    category: 'Kebajikan Komuniti',
    title: 'Program Bantuan Ibadah & Fisabilillah',
    caption:
      'Pelaksanaan inisiatif kebajikan masyarakat, dakwah, dan sokongan prasarana ibadah komuniti setempat.',
    imageUrl: INSTAQLIM_CONFIG.images.agihanFisabilillah,
    imageAlt: 'Agihan bantuan fisabilillah dan aktiviti kebajikan komuniti oleh INSTAQLIM',
  },
];

export interface AccordionItemData {
  id: string;
  question: string;
  answer: string;
  tag: 'fitrah' | 'faq';
}

export const FITRAH_GUIDE_ITEMS: AccordionItemData[] = [
  {
    id: 'fitrah-wajib',
    tag: 'fitrah',
    question: 'Siapakah yang wajib menunaikan Zakat Fitrah?',
    answer:
      'Setiap individu Muslim yang hidup pada sebahagian bulan Ramadhan dan Syawal serta memiliki lebihan makanan atau harta daripada keperluan harian diri dan tanggungannya pada malam dan hari raya 1 Syawal.',
  },
  {
    id: 'fitrah-kadar',
    tag: 'fitrah',
    question: 'Berapakah kadar bayaran Zakat Fitrah di Selangor?',
    answer:
      'Kadar asas bermula RM 7.00 seorang berdasarkan harga beras tempatan 2.7kg (tertakluk kepada ketetapan kadar tahunan rasmi Lembaga Zakat Selangor mengikut jenis beras yang dimakan).',
  },
  {
    id: 'fitrah-waktu',
    tag: 'fitrah',
    question: 'Bilakah waktu afdal dan wajib pembayaran Zakat Fitrah?',
    answer:
      'Waktu harus dan sunat bermula dari awal Ramadhan hingga akhir Ramadhan. Waktu wajib ialah apabila terbenam matahari akhir Ramadhan sehingga sebelum solat sunat Aidilfitri dilaksanakan.',
  },
];

export const FAQ_ITEMS: AccordionItemData[] = [
  {
    id: 'faq-lhdn',
    tag: 'faq',
    question: 'Adakah resit bayaran ini sah untuk tuntutan rebat cukai LHDN?',
    answer:
      'Ya. Bagi pembayar zakat individu, Slip Pengesahan Bayaran ini boleh dikemukakan kepada LHDN bagi tujuan tuntutan rebat cukai 100% di bawah Seksyen 6A(3), Akta Cukai Pendapatan 1967. Bagi pembayar zakat bukan individu (syarikat), slip ini boleh dikemukakan bagi tujuan tuntutan tolakan cukai di bawah Seksyen 44(11A), Akta Cukai Pendapatan 1967.',
  },
  {
    id: 'faq-ansuran',
    tag: 'faq',
    question: 'Bolehkah saya membayar Zakat Pendapatan secara ansuran bulanan?',
    answer:
      'Ya. Bagi Zakat Pendapatan, anda boleh membuat potongan gaji bulanan melalui majikan atau menunaikan bayaran bulanan secara berkala melalui portal pembayaran ini dengan membahagikan jumlah taksiran tahunan kepada 12 bulan.',
  },
  {
    id: 'faq-instaqlim',
    tag: 'faq',
    question: 'Apakah status lantikan INSTAQLIM bersama Lembaga Zakat Selangor?',
    answer:
      'INSTAQLIM (Institut Tahfiz Al-Quran lil Muttaqin) merupakan Maahad Tahfiz Vokasional yang berdaftar sah dan dilantik secara rasmi sebagai Penolong Amil Bertauliah Lembaga Zakat Selangor (LZS).',
  },
  {
    id: 'faq-nisab',
    tag: 'faq',
    question: 'Bagaimanakah kadar Nisab dan Hadh Kifayah dikira dalam kalkulator ini?',
    answer:
      'Kalkulator ini menggunakan paras rujukan Nisab Selangor (RM 21,960 — boleh dilaras mengikut kadar semasa LZS) serta tolakan asas Hadh Kifayah tahunan (Diri RM 14,400, Pasangan RM 14,400, dan Tanggungan RM 10,800 seorang). Untuk taksiran terperinci melibatkan kos perubatan atau pendidikan khusus, anda juga boleh merujuk kalkulator rasmi LZS.',
  },
];
