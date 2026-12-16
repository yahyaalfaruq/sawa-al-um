export type UnitCode = 'TAUD' | 'SDIT' | 'HALAQAH';

export type RegistrationStatus =
  | 'MENUNGGU_VERIFIKASI'
  | 'TERVERIFIKASI'
  | 'JADWAL_TES'
  | 'LULUS'
  | 'CADANGAN'
  | 'TIDAK_LULUS'
  | 'DITOLAK';

export type PaymentStatus = 'BELUM' | 'MENUNGGU' | 'LUNAS' | 'DITOLAK';

export type BadgeColor = 'amber' | 'sky' | 'indigo' | 'emerald' | 'orange' | 'rose' | 'slate';

export interface UploadedFileMeta {
  name: string;
  size: string;
  timestamp?: string;
  preview?: string | null;
}

export interface TimelineEntry {
  at: string;
  status: RegistrationStatus;
  note?: string;
}

export interface PaymentHistoryEntry {
  at: string;
  status: PaymentStatus;
  note?: string;
}

export interface PaymentInfo {
  status: PaymentStatus;
  amount?: number;
  bank?: string;
  sender?: string;
  proof?: string | null;
  paidAt?: string;
  note?: string;
  history?: PaymentHistoryEntry[];
}

export interface TestSchedule {
  tanggal: string;
  jam: string;
  lokasi: string;
}

export interface EvaluationScores {
  quran: number;
  adab: number;
  kesiapan: number;
}

export interface RegistrationRecord {
  regNumber: string;
  unitCode: UnitCode;
  unitName: string;
  gelombang: string;
  namaSantri: string;
  jenisKelamin: string;
  nikSantri: string;
  noKk: string;
  tempatLahir: string;
  tanggalLahir: string;
  hafalanTerakhir: string;
  asalSekolah?: string;
  namaAyah: string;
  namaIbu: string;
  pekerjaanOrtu: string;
  noWa: string;
  kecamatan: string;
  alamatDomisili: string;
  catatanKhusus?: string;
  skemaBeasiswa?: boolean;
  files: Partial<Record<'akta' | 'kk' | 'ktp' | 'foto', UploadedFileMeta | null>>;
  status: RegistrationStatus;
  createdAt: string;
  updatedAt?: string;
  submittedAt?: string;
  timeline: TimelineEntry[];
  payment: PaymentInfo;
  jadwalTes: TestSchedule | null;
  catatanAdmin: string;
  nilai: EvaluationScores | null;
  announced: boolean;
}

export interface UnitConfig {
  code: UnitCode;
  short: string;
  name: string;
  tagline: string;
  subtitle: string;
  age: string;
  quota: number;
  quotaLabel: string;
  ageRule: string;
  image: string;
  pendaftaran: number;
  gedung1: number;
  gedung2: number;
  seragam: number;
  spp: number;
  benefits: string[];
}

export const PSB_CONFIG = {
  institutionName: 'SAWA ISC - Yayasan Al Umm Tabalong',
  yayasanName: 'Yayasan Al Umm Tabalong',
  academicYear: '2026/2027',
  address: 'Jl. Ir. PHM. Noor, Gunung Batu, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan',
  whatsappPanitia: '6281251002026',
  whatsappDisplay: '0812-5100-2026',
  backend: {
    mode: 'LOCAL_AND_WA' as 'LOCAL_AND_WA' | 'GOOGLE_SHEETS' | 'SUPABASE',
    googleSheetsScriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
    supabaseUrl: 'https://YOUR_PROJECT.supabase.co',
    supabaseAnonKey: 'YOUR_SUPABASE_ANON_KEY'
  }
};

export const UNITS: Record<UnitCode, UnitConfig> = {
  TAUD: {
    code: 'TAUD',
    short: 'KB SAWA',
    name: 'Kelompok Bermain (KB SAWA)',
    tagline: 'Stimulasi Fitrah & Tahfidz Dini (3 - 5 Tahun)',
    subtitle: 'Stimulasi fitrah, pembiasaan adab harian, hafalan doa & surat pendek (Usia 3 - 5 Tahun)',
    age: 'Usia 3 - 5 Tahun',
    quota: 40,
    quotaLabel: '40 Santri (2 Kelompok Belajar Aktif)',
    ageRule: 'Usia 3 sampai 5 tahun per 1 Juli 2026',
    image: '/images/gedung-taud.jpg',
    pendaftaran: 150000,
    gedung1: 1750000,
    gedung2: 2250000,
    seragam: 850000,
    spp: 250000,
    benefits: [
      '4 Stel Seragam Sekolah & Lapangan Anak',
      'Buku Penghubung Mutaba\'ah, Paket Iqra & Alat Peraga Edukatif',
      'Hafalan Doa Harian, Hadits Pendek & Surat Pilihan Juz Amma',
      'Pembiasaan Adab Islami melalui Aktivitas Bermain di Ruang Terbuka'
    ]
  },
  SDIT: {
    code: 'SDIT',
    short: 'SD SAWA ISC',
    name: 'Sekolah Dasar (SD SAWA ISC)',
    tagline: 'Tahfidz & Kurikulum Terpadu (6 - 12 Tahun)',
    subtitle: 'Target tahfidz, literasi-numerasi, outing class, dan pembinaan karakter (Usia 6 - 12 Tahun)',
    age: 'Usia 6 - 12 Tahun',
    quota: 56,
    quotaLabel: '56 Santri (Kelas Putra & Putri Terpisah)',
    ageRule: 'Minimal 6 tahun per 1 Juli 2026 (Tanpa tes calistung memberatkan)',
    image: '/images/ruang-tahfidz.jpg',
    pendaftaran: 200000,
    gedung1: 2800000,
    gedung2: 3500000,
    seragam: 1150000,
    spp: 325000,
    benefits: [
      '4 Stel Seragam Lengkap (Putih-Toska, Pramuka, Batik, Olahraga)',
      'Modul Kurikulum Diknas + Diniyah (Aqidah, Fiqih, Siroh, Bahasa Arab)',
      'Target Lulus Hafal Minimal 3-5 Juz Mutqin',
      'Ruang Kelas Ikhwan & Akhwat Terpisah serta Pembinaan Karakter'
    ]
  },
  HALAQAH: {
    code: 'HALAQAH',
    short: 'Halaqah Tahfidz',
    name: 'Program Halaqah Tahfidz SAWA (Anak & Pra-Remaja)',
    tagline: 'Program Sore / Akhir Pekan',
    subtitle: 'Program Sore / Akhir Pekan Tahsin & Tahfidz Al-Qur\'an (Usia 6 - 15 Tahun)',
    age: 'Usia 6 - 15 Tahun',
    quota: 60,
    quotaLabel: '60 Santri (Kelompok Pemula, Lanjutan & Takhassus)',
    ageRule: 'Usia 6 s.d. 15 tahun (SD - SMP Sederajat)',
    image: '/images/kajian-halaqah.png',
    pendaftaran: 100000,
    gedung1: 350000,
    gedung2: 500000,
    seragam: 250000,
    spp: 150000,
    benefits: [
      'Mushaf Tahfidz Standar Madinah & Buku Mutaba\'ah Harian',
      'Bimbingan Talaqqi Makharijul Huruf & Hukum Tajwid',
      'Halaqah Kecil (1 Muhaffizh/ah mendampingi 8-10 Santri)',
      'Syahadah / Sertifikat Tasmi\' per Juz bagi yang Lulus Ujian'
    ]
  }
};

export interface UnitDetailInfo {
  code: UnitCode;
  badge: string;
  scheduleDays: string;
  classRatio: string;
  targetTahfidz: string;
  summary: string;
  pillars: { title: string; desc: string }[];
  dailySchedule: [string, string][];
  facilities: string[];
}

export const UNIT_DETAILS: Record<UnitCode, UnitDetailInfo> = {
  TAUD: {
    code: 'TAUD',
    badge: 'Jenjang Usia Dini (3,5 - 6 Tahun)',
    scheduleDays: 'Senin - Jumat (07.45 - 11.15 WITA)',
    classRatio: '1 Ustadzah : 10-12 Santri (2 Ustadzah per Kelas)',
    targetTahfidz: 'Hafal Juz 30 (Juz \'Amma) dengan Makharijul Huruf & Tajwid Dasar yang benar.',
    summary:
      'TAUD (Tahfizh Anak Usia Dini) SAWA dirancang khusus untuk menanamkan kecintaan kepada Al-Qur\'an, ketauhidan, serta adab Islami sejak usia emas dalam suasana belajar yang hangat dan ramah anak.',
    pillars: [
      {
        title: 'Talaqqi Tahfidz Juz 30',
        desc: 'Setoran dan muraja\'ah harian bersama ustadzah secara langsung (talaqqi) agar makhraj huruf tepat sejak dini.'
      },
      {
        title: 'Adab Harian & Doa Shahih',
        desc: 'Pembiasaan adab makan, masuk kamar mandi, berbakti kepada orang tua, serta hafalan doa dan hadits pendek shahih.'
      },
      {
        title: 'Praktik Ibadah Wudhu & Shalat',
        desc: 'Pengenalan tata cara bersuci dan gerakan/bacaan shalat sesuai sunnah Rasulullah.'
      },
      {
        title: 'Calistung & Motorik Tanpa Tekanan',
        desc: 'Pengenalan huruf hijaiyah, alfabet, berhitung dasar, dan aktivitas sensorik/motorik untuk kesiapan masuk SD.'
      }
    ],
    dailySchedule: [
      ['07.45 - 08.15', 'Penyambutan Santri, Dzikir Pagi & Muraja\'ah Bersama'],
      ['08.15 - 09.15', 'Halaqah Talaqqi Tahfidz Al-Qur\'an & Tahsin Iqra'],
      ['09.15 - 09.45', 'Istirahat, Cuci Tangan, Adab Makan Bekal & Bermain Terarah'],
      ['09.45 - 10.30', 'Materi Diniyah (Aqidah Anak, Siroh, Hadits & Doa Harian)'],
      ['10.30 - 11.15', 'Sentra Motorik / Calistung Dasar & Penutup Doa Majelis']
    ],
    facilities: [
      'Ruang kelas nyaman, bersih, dan dilengkapi alat peraga edukatif',
      'Area bermain anak yang aman di lingkungan Kampus Gunung Batu',
      'Buku penghubung mutaba\'ah harian antara ustadzah dan wali santri',
      'Pemeriksaan tumbuh kembang & kesehatan berkala'
    ]
  },
  SDIT: {
    code: 'SDIT',
    badge: 'Pendidikan Dasar 6 Tahun (Usia Min. 6 Tahun)',
    scheduleDays: 'Senin - Jumat (07.30 - 14.30 WITA) & Sabtu Ekstrakurikuler',
    classRatio: 'Maksimal 28 Santri per Rombel (Ikhwan & Akhwat Terpisah)',
    targetTahfidz: 'Lulus hafal minimal 3 - 5 Juz Al-Qur\'an mutqin beserta penguasaan hukum tajwid.',
    summary:
      'SD IT / Madrasah Ibtidaiyah SAWA Tabalong memadukan Kurikulum Nasional dengan Kurikulum Diniyah berbasis manhaj Salafus Shalih. Ruang belajar santri putra dan putri dipisahkan untuk menjaga fitrah dan adab pergaulan.',
    pillars: [
      {
        title: 'Tahfidz & Tahsin Terstruktur',
        desc: 'Jam khusus halaqah Al-Qur\'an setiap pagi dengan target hafalan bertahap, ujian tasmi\' per juz, dan buku mutaba\'ah.'
      },
      {
        title: 'Kurikulum Diniyah Kuat',
        desc: 'Mata pelajaran Aqidah Tauhid, Fiqih Ibadah, Akhlak/Adab, Siroh Nabawiyah, Hadits Arba\'in, dan Bahasa Arab dasar.'
      },
      {
        title: 'Akademik & Literasi Sains',
        desc: 'Matematika, Bahasa Indonesia, IPAS, dan kecakapan hidup sesuai standar pendidikan nasional.'
      },
      {
        title: 'Kelas Putra & Putri Terpisah',
        desc: 'Pembinaan karakter sesuai fitrah dengan pendampingan ustadz untuk kelas ikhwan dan ustadzah untuk kelas akhwat.'
      }
    ],
    dailySchedule: [
      ['07.30 - 08.00', 'Apel Pagi, Dzikir Pagi & Shalat Dhuha'],
      ['08.00 - 09.30', 'Halaqah Tahfidzul Qur\'an (Setoran Baru & Muraja\'ah)'],
      ['09.30 - 10.00', 'Istirahat Pertama & Kudapan Sehat'],
      ['10.00 - 12.15', 'Pelajaran Diniyah & Kurikulum Nasional Sesi I'],
      ['12.15 - 13.15', 'Shalat Dzuhur Berjamaah, Makan Siang & Istirahat'],
      ['13.15 - 14.30', 'Pelajaran Sesi II, Bahasa Arab & Evaluasi Adab Harian']
    ],
    facilities: [
      'Gedung belajar representatif dengan kelas Ikhwan & Akhwat terpisah',
      'Masjid / Mushalla kampus untuk pembiasaan shalat berjamaah',
      'Perpustakaan mini buku-buku Islam & bacaan anak terpilih',
      'Ekstrakurikuler memanah, olahraga sunnah, kaligrafi & bahasa Arab'
    ]
  },
  HALAQAH: {
    code: 'HALAQAH',
    badge: 'Program Non-Formal Sore (Usia 6 - 15 Tahun)',
    scheduleDays: 'Senin - Kamis / Selasa - Jumat (16.00 - 17.45 WITA)',
    classRatio: '1 Muhaffizh/ah mendampingi 8 - 10 Santri per Halaqah',
    targetTahfidz: 'Lulus perbaikan bacaan (Tahsin) & hafalan bertahap mulai Juz 30, 29, 28 hingga juz pilihan.',
    summary:
      'Program Halaqah Tahfidz Anak & Pra-Remaja diperuntukkan bagi siswa SD maupun SMP di Kabupaten Tabalong yang ingin memperdalam bacaan Al-Qur\'an (Tahsin) dan menghafal Al-Qur\'an secara terarah pada waktu sore hari.',
    pillars: [
      {
        title: 'Perbaikan Makhraj & Tajwid (Tahsin)',
        desc: 'Santri dikelompokkan sesuai kemampuan awal, mulai tingkat Iqra hingga lancar membaca Al-Qur\'an.'
      },
      {
        title: 'Setoran Hafalan & Tasmi\'',
        desc: 'Setiap santri menyetorkan hafalan baru (ziyadah) dan mengulang hafalan lama (muraja\'ah) di hadapan muhaffizh/ah.'
      },
      {
        title: 'Pembinaan Adab Penuntut Ilmu',
        desc: 'Sesi tausiyah singkat pekanan mengenai adab terhadap Al-Qur\'an, orang tua, dan sesama muslim.'
      },
      {
        title: 'Syahadah / Sertifikat per Juz',
        desc: 'Santri yang lulus ujian sekali duduk (tasmi\') memperoleh sertifikat kelulusan juz dari SAWA Islamic School.'
      }
    ],
    dailySchedule: [
      ['15.45 - 16.00', 'Kehadiran Santri, Persiapan & Shalat Ashar Berjamaah'],
      ['16.00 - 16.20', 'Dzikir Petang Bersama & Talaqqi Klasikal Makharijul Huruf'],
      ['16.20 - 17.25', 'Setoran Hafalan Individu (Ziyadah) & Simakan Muraja\'ah'],
      ['17.25 - 17.45', 'Nasihat Adab Harian, Pencatatan Buku Mutaba\'ah & Doa Penutup']
    ],
    facilities: [
      'Ruang halaqah dan serambi masjid yang tenang & kondusif untuk menghafal',
      'Mushaf standar Madinah & Buku Mutaba\'ah Harian Santri',
      'Laporan perkembangan capaian hafalan berkala kepada orang tua',
      'Wisuda & ujian terbuka Tasmi\' Al-Qur\'an setiap akhir semester'
    ]
  }
};

export const STATUS_MAP: Record<RegistrationStatus, { label: string; color: BadgeColor; step: number }> = {
  MENUNGGU_VERIFIKASI: { label: 'Menunggu Verifikasi', color: 'amber', step: 1 },
  TERVERIFIKASI: { label: 'Berkas Terverifikasi', color: 'sky', step: 2 },
  JADWAL_TES: { label: 'Terjadwal Observasi', color: 'indigo', step: 3 },
  LULUS: { label: 'Diterima', color: 'emerald', step: 4 },
  CADANGAN: { label: 'Cadangan', color: 'orange', step: 4 },
  TIDAK_LULUS: { label: 'Belum Diterima', color: 'rose', step: 4 },
  DITOLAK: { label: 'Berkas Ditolak', color: 'rose', step: 1 }
};

export const PAYMENT_MAP: Record<PaymentStatus, { label: string; color: BadgeColor }> = {
  BELUM: { label: 'Belum Bayar', color: 'slate' },
  MENUNGGU: { label: 'Menunggu Konfirmasi', color: 'amber' },
  LUNAS: { label: 'Lunas', color: 'emerald' },
  DITOLAK: { label: 'Bukti Ditolak', color: 'rose' }
};

export const BANKS = [
  { bank: 'Bank Syariah Indonesia (BSI)', number: '7212026001', holder: 'Yayasan Al Umm Tabalong' },
  { bank: 'Bank Kalsel Syariah', number: '0260012026', holder: 'Yayasan Al Umm Tabalong' }
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount || 0);
}

export function formatDate(iso?: string | null, withTime = true): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(
    'id-ID',
    withTime
      ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { day: 'numeric', month: 'long', year: 'numeric' }
  );
}

export function calculateAgeOnJulyFirst(birthDateString: string, targetYear = 2026) {
  if (!birthDateString) return null;
  const birth = new Date(birthDateString);
  if (isNaN(birth.getTime())) return null;

  const julyFirst = new Date(targetYear, 6, 1);
  let years = julyFirst.getFullYear() - birth.getFullYear();
  let months = julyFirst.getMonth() - birth.getMonth();

  if (julyFirst.getDate() < birth.getDate()) {
    months--;
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return { years, months, totalMonths: years * 12 + months };
}

export function feeFor(row: { unitCode: UnitCode; gelombang?: string }) {
  const u = UNITS[row.unitCode] || UNITS.TAUD;
  const wave2 = /2/.test(row.gelombang || '');
  const gedung = wave2 ? u.gedung2 : u.gedung1;
  return {
    pendaftaran: u.pendaftaran,
    gedung,
    seragam: u.seragam,
    spp: u.spp,
    total: u.pendaftaran + gedung + u.seragam + u.spp
  };
}

export function uniquePaymentCode(regNumber: string): number {
  return Number(regNumber.replace(/\D/g, '').slice(-3)) || 111;
}

export function generateRegistrationNumber(_unitCode: UnitCode): string {
  const seq = String(Math.floor(14 + Math.random() * 980)).padStart(3, '0');
  return `SAWA-2026-${seq}`;
}

export function avgScore(nilai: EvaluationScores | null): string | null {
  if (!nilai) return null;
  const vals = [Number(nilai.quran || 0), Number(nilai.adab || 0), Number(nilai.kesiapan || 0)].filter(Boolean);
  if (!vals.length) return null;
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}
