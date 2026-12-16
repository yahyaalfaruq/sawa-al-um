export type JenjangPendidikan = 'KB SAWA' | 'TK SAWA ISc' | 'SD SAWA ISC';
export type StudentStatus = 'Aktif' | 'Lulus' | 'Mutasi/Pindah';
export type DocumentType = 'akta' | 'kk' | 'ktp' | 'foto';
export type TkScale = 'BB' | 'MB' | 'BSH' | 'BSB';

export interface TkMaterialItem {
  materi: string;
  nilai: TkScale;
}

export interface TkGrowthRow {
  bulan: string;
  bb: string;
  tb: string;
  lk: string;
}

export interface TkAssessmentData {
  usia: string;
  semesterTa: string;
  tahfizh: TkMaterialItem[];
  doa: TkMaterialItem[];
  tarbiyah: TkMaterialItem[];
  hadits: TkMaterialItem[];
  penunjang: TkMaterialItem[];
  iqroNarasi: string;
  narasiAgamaBudiPekerti: string;
  fotoAgamaBudiPekerti?: string;
  narasiJatiDiri: string;
  fotoJatiDiri?: string;
  narasiSteam: string;
  fotoSteam?: string;
  narasiP5: string;
  fotoP5?: string;
  pertumbuhanFisik: TkGrowthRow[];
  tanggapanOrangTua: string;
}

export interface SdRubrikScore {
  keterampilan: number; // 1-4 (30%)
  disiplin: number;     // 1-4 (20%)
  adab: number;         // 1-4 (20%)
  kerjaSama: number;    // 1-4 (15%)
  kejujuran: number;    // 1-4 (15%)
}

export interface StudentDocumentItem {
  docType: DocumentType;
  fileName: string;
  fileSize: string;
  mimeType: string;
  previewUrl: string;
  uploadedAt: string;
}

export interface StudentAttendance {
  sakit: number;
  izin: number;
  alpha: number;
}

export interface StudentGradeItem {
  subject: string;
  score: number;
  competency?: string;
}

export function getGradePredicate(score: number): 'A' | 'B' | 'C' | 'D' {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  return 'D';
}

export function getAverageScore(grades?: StudentGradeItem[]): number {
  if (!grades || grades.length === 0) return 0;
  const total = grades.reduce((sum, g) => sum + (Number(g.score) || 0), 0);
  return Math.round((total / grades.length) * 10) / 10;
}

export interface StudentRecord {
  id: string;
  nis: string;
  nisn: string;
  nik: string;
  noKk: string;
  namaLengkap: string;
  namaPanggilan: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  anakKe: number;
  jumlahSaudara: number;
  rtRw: string;
  kelurahan: string;
  kecamatan: string;
  alamatLengkap: string;

  tinggiBadan: string;
  beratBadan: string;
  absensi: StudentAttendance;

  namaAyah: string;
  nikAyah: string;
  pendidikanAyah: string;
  pekerjaanAyah: string;
  penghasilanAyah: string;
  waAyah: string;

  namaIbu: string;
  nikIbu: string;
  pendidikanIbu: string;
  pekerjaanIbu: string;
  waIbu: string;

  namaWali: string;
  hubunganWali: string;
  waWali: string;
  emailWali?: string;

  jenjang: JenjangPendidikan;
  kelasNama: string;
  fase: string;
  waliKelas: string;
  tahunMasuk: string;
  asalSekolah: string;
  capaianTahfidz: string;
  catatanTahfidz: string;
  semesterLabel: string;
  grades: StudentGradeItem[];
  teacherReflection: string;
  tkAssessment?: TkAssessmentData;
  sdRubrik?: SdRubrikScore;
  status: StudentStatus;
  psbRegNumber?: string;

  documents: Partial<Record<DocumentType, StudentDocumentItem>>;
  updatedAt: string;
}

export interface ClassRoomRecord {
  id: string;
  code: string;
  name: string;
  jenjang: JenjangPendidikan;
  waliKelas: string;
  kuota: number;
  ruang: string;
}

export const SCHOOL_INFO = {
  name: 'SD SAWA Islamic School (SAWA ISC)',
  yayasan: 'YAYASAN AL UMM TABALONG',
  address: 'Jl. Ir. P.H.M. Noor Gunung Batu RT.21, Kel. Belimbing, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan 71571',
  kepalaSekolah: 'Sarah Yanuarsin',
  academicYear: '2026/2027'
};

export const UNIT_INFO = {
  tk: {
    name: 'TK SAWA ISc',
    npsn: '71134000',
    yayasan: 'YAYASAN AL UMM TABALONG',
    address: 'Jl. Ir. P.H.M. Noor Gunung Batu RT.21, Kel. Belimbing, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan 71571',
    email: 'sawaistabalong@gmail.com',
    instagram: '@sawaislamicschool',
    youtube: '@SAWAISc',
    kepalaSekolah: 'Syamsiah Wati, S.Pd.',
    guruKelasTkB: 'Syamsiah Wati, S.Pd.'
  },
  sd: {
    name: 'SD SAWA Islamic School',
    yayasan: 'YAYASAN AL UMM TABALONG',
    address: 'Jl. Ir. P.H.M. Noor Gunung Batu RT.21, Kel. Belimbing, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan 71571',
    kepalaSekolah: 'Sarah Yanuarsin',
    waliKelas2: 'Irmawati, S.Pd.',
    waliKelas1: 'Tri Puspitasari',
    guruPjok: 'Hammad Abdul Muhsin'
  }
};

export const TK_SCALE_LABELS: Record<TkScale, string> = {
  BB: 'Belum Berkembang',
  MB: 'Mulai Berkembang',
  BSH: 'Berkembang Sesuai Harapan',
  BSB: 'Berkembang Sangat Baik'
};

export const TK_TAHFIZH_SURAHS = [
  'QS. An-Nas',
  'QS. Al-Falaq',
  'QS. Al-Ikhlas',
  'QS. Al-Asr'
];

export const TK_DOA_HARIAN = [
  'Doa Sebelum Tidur',
  'Doa Setelah Wudhu',
  'Doa Masuk & Keluar Masjid',
  'Doa Ditambahkan Ilmu'
];

export const TK_TARBIYAH_MATERI = [
  'Dzikir Pagi (1–4)',
  'Rukun Iman & Rukun Islam',
  'Mengenal Silsilah Nabi'
];

export const TK_HADITS = [
  'Hadits Niat yang Ikhlas',
  'Hadits Keutamaan Menuntut Ilmu',
  'Hadits Kebaikan Menghapus Keburukan'
];

export const TK_PENUNJANG_TEMA = [
  'Aku Anak Indonesia (Arab & Inggris)',
  'Keluarga Muslim Indonesia (Arab & Inggris)',
  'Dunia Sekitarku (Arab & Inggris)'
];

export function createDefaultTkAssessment(empty = false): TkAssessmentData {
  const toRows = (items: string[], defaultScale: TkScale = 'BSH'): TkMaterialItem[] =>
    empty ? [] : items.map(materi => ({ materi, nilai: defaultScale }));

  return {
    usia: '6 Tahun',
    semesterTa: 'I (Ganjil) / 2026 / 2027',
    tahfizh: toRows(TK_TAHFIZH_SURAHS, 'BSH'),
    doa: toRows(TK_DOA_HARIAN, 'BSH'),
    tarbiyah: toRows(TK_TARBIYAH_MATERI, 'BSH'),
    hadits: toRows(TK_HADITS, 'BSH'),
    penunjang: toRows(TK_PENUNJANG_TEMA, 'BSH'),
    iqroNarasi: empty ? '' : 'Ananda membaca Iqro dengan makhraj yang semakin jelas.',
    narasiAgamaBudiPekerti: empty
      ? ''
      : 'Ananda mengenal dasar tauhid (Tsalatsatul Ushul), membiasakan adab islami, serta tertib berwudhu dan shalat berjamaah.',
    fotoAgamaBudiPekerti: empty ? '' : '/images/ruang-tahfidz.jpg',
    narasiJatiDiri: empty
      ? ''
      : 'Ananda menunjukkan kemandirian dalam merapikan perlengkapan pribadi, motorik halus dan kasar berkembang baik, serta santun berinteraksi.',
    fotoJatiDiri: empty ? '' : '/images/kajian-halaqah.png',
    narasiSteam: empty
      ? ''
      : 'Ananda mampu mengenal huruf hijaiyah dan abjad, berhitung sederhana dengan jarimatika, serta berkarya kreatif tanpa menggambar makhluk bernyawa.',
    fotoSteam: empty ? '' : '/images/gedung-taud.jpg',
    narasiP5: empty
      ? ''
      : 'Dalam Projek Penguatan Profil Pelajar Pancasila (P5), ananda aktif bekerja sama merawat tanaman kelas dan mempraktikkan budaya antre dengan tertib.',
    fotoP5: empty ? '' : '/images/nature-banner.jpg',
    pertumbuhanFisik: [
      { bulan: 'September', bb: empty ? '' : '18 kg', tb: empty ? '' : '117,4 cm', lk: empty ? '' : '50 cm' },
      { bulan: 'Desember', bb: empty ? '' : '19 kg', tb: empty ? '' : '118 cm', lk: empty ? '' : '50,5 cm' }
    ],
    tanggapanOrangTua: ''
  };
}

export const SD_SAWA_SUBJECTS = [
  'Pendidikan Agama Islam (Aqidah, Akhlak, Fikih)',
  'Iqro',
  'Tahfidz Al-Qur\'an',
  'Matan Tuhfatul Athfal',
  'Do\'a dan Adab',
  'Tarbiyah (Hadis 1–8)',
  'Bahasa Arab',
  'Bahasa Inggris',
  'Bahasa Indonesia',
  'Matematika',
  'Pendidikan Pancasila',
  'Pendidikan Jasmani dan Olahraga (PJOK)',
  'Seni Rupa',
  'Life Skill / STEAM'
];

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  akta: 'Akta Kelahiran',
  kk: 'Kartu Keluarga (KK)',
  ktp: 'KTP Orang Tua',
  foto: 'Pas Foto Siswa'
};

export const TABALONG_DISTRICTS = [
  'Murung Pudak',
  'Tanjung',
  'Tanta',
  'Kelua',
  'Haruai',
  'Banua Lawas',
  'Muara Uya',
  'Upau',
  'Bintang Ara',
  'Jaro',
  'Muara Harus',
  'Pugaan'
];

export const MOCK_CLASSES: ClassRoomRecord[] = [
  {
    id: 'cls-kb-a',
    code: 'KB-A',
    name: 'KB A',
    jenjang: 'KB SAWA',
    waliKelas: 'Ustadzah Norhalimah, S.Pd.',
    kuota: 16,
    ruang: 'Ruang Raudhah 1'
  },
  {
    id: 'cls-kb-b',
    code: 'KB-B',
    name: 'KB B',
    jenjang: 'KB SAWA',
    waliKelas: 'Ustadzah Siti Rahmah, S.Pd.',
    kuota: 16,
    ruang: 'Ruang Raudhah 2'
  },
  {
    id: 'cls-tk-b',
    code: 'TK-B',
    name: 'TK B "Jabal Qubais"',
    jenjang: 'TK SAWA ISc',
    waliKelas: 'Syamsiah Wati, S.Pd.',
    kuota: 18,
    ruang: 'Ruang Jabal Qubais'
  },
  {
    id: 'cls-sd-1',
    code: 'SD-1',
    name: 'Kelas 1',
    jenjang: 'SD SAWA ISC',
    waliKelas: 'Tri Puspitasari / Ananda Rizka',
    kuota: 24,
    ruang: 'Ruang Fase A - 1'
  },
  {
    id: 'cls-sd-2',
    code: 'SD-2',
    name: 'Kelas 2',
    jenjang: 'SD SAWA ISC',
    waliKelas: 'Irmawati, S.Pd',
    kuota: 24,
    ruang: 'Ruang Fase A - 2'
  },
  {
    id: 'cls-sd-3',
    code: 'SD-3',
    name: 'Kelas 3',
    jenjang: 'SD SAWA ISC',
    waliKelas: 'Ustadz Ahmad Fauzi, S.Pd.',
    kuota: 24,
    ruang: 'Ruang Fase B - 3'
  },
  {
    id: 'cls-sd-4',
    code: 'SD-4',
    name: 'Kelas 4',
    jenjang: 'SD SAWA ISC',
    waliKelas: 'Ustadzah Khadijah Fitriani, S.Pd.',
    kuota: 24,
    ruang: 'Ruang Fase B - 4'
  },
  {
    id: 'cls-sd-5',
    code: 'SD-5',
    name: 'Kelas 5',
    jenjang: 'SD SAWA ISC',
    waliKelas: 'Ustadz Abdurrahman Hakim, Lc.',
    kuota: 24,
    ruang: 'Ruang Fase C - 5'
  },
  {
    id: 'cls-sd-6',
    code: 'SD-6',
    name: 'Kelas 6',
    jenjang: 'SD SAWA ISC',
    waliKelas: 'Ustadz Sulaiman Al-Banjari, S.Pd.I.',
    kuota: 24,
    ruang: 'Ruang Fase C - 6'
  }
];

function doc(docType: DocumentType, fileName: string, fileSize: string, previewUrl = ''): StudentDocumentItem {
  return {
    docType,
    fileName,
    fileSize,
    mimeType: fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
    previewUrl,
    uploadedAt: '2026-07-15T08:00:00.000Z'
  };
}

interface RealStudentSeed {
  nis: string;
  nama: string;
  kelas: string;
  wali: string;
  jk: 'Laki-laki' | 'Perempuan';
  tb: string;
  bb: string;
  sakit: number;
  izin: number;
  alpha: number;
  capaian: string;
  semesterLabel: string;
  grades: [string, number][];
  reflection: string;
  completeDocs?: boolean;
}

const REAL_SEEDS: RealStudentSeed[] = [
  {
    nis: '2526071001',
    nama: 'Abizar Rafa Al Ghifari',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '119 cm',
    bb: '24 kg',
    sakit: 5,
    izin: 4,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 87 - Surah pendek selesai), Matan Tuhfatul Athfal (85), Iqro (80)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 88], ['Akhlak', 85], ['Bahasa Arab', 89], ['Bahasa Indonesia', 81],
      ['Bahasa Inggris', 80], ['Do\'a dan Adab', 80], ['Fikih', 82], ['Iqro', 71],
      ['Matematika', 83], ['PJOK', 85], ['Pendidikan Pancasila', 87], ['Seni Rupa', 84],
      ['STEAM', 85], ['Tahfizh', 87]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Abizar anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071002',
    nama: 'Adiba Mardia Shanum',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '112,5 cm',
    bb: '16 kg',
    sakit: 4,
    izin: 0,
    alpha: 0,
    capaian: 'Tahfidz (Surah Al-Lail), Matan Tuhfatul Athfal (80), Iqro (77)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 80], ['Akhlak', 90], ['Bahasa Arab', 89], ['Bahasa Indonesia', 75],
      ['Bahasa Inggris', 89], ['Do\'a dan Adab', 77], ['Fikih', 90], ['Iqro', 70],
      ['Matematika', 76], ['PJOK', 80], ['Pendidikan Pancasila', 74], ['Seni Rupa', 73],
      ['STEAM', 83], ['Tarbiyah', 78]
    ],
    reflection: 'Teruslah belajar dan berlatih dengan sabar. Semoga Allah memudahkan langkah Shanum dalam menuntut ilmu. Baarakallahu fiik, Aamiin.',
    completeDocs: true
  },
  {
    nis: '2526071003',
    nama: 'Afifah Azzahra',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '117 cm',
    bb: '19,5 kg',
    sakit: 3,
    izin: 5,
    alpha: 0,
    capaian: 'Tahfidz (Surah An-Nas s.d. Al-Kautsar), Matan Tuhfatul Athfal (70), Iqro 1 (70)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 67], ['Akhlak', 60], ['Bahasa Indonesia', 61], ['Matematika', 67],
      ['Life Skill', 85], ['Iqro', 70], ['Seni Rupa', 76], ['PJOK', 65],
      ['Do\'a dan Adab', 65], ['Matan Tuhfatul Athfal', 70], ['Tahfizh', 70],
      ['Bahasa Arab', 70], ['Bahasa Inggris', 66], ['Tarbiyah', 60]
    ],
    reflection: 'Teruslah belajar, rajinlah latihan membaca dan menulis, kurangi bermain dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah mudahkan setiap langkah Ananda Afifah dalam menuju keberhasilan, Aaamiin. Baarakallahu fiik',
    completeDocs: false
  },
  {
    nis: '2526071004',
    nama: 'Ahmad Kaysan Akbar',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '127 cm',
    bb: '25 kg',
    sakit: 5,
    izin: 3,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 84 - Surah pendek selesai), Matan Tuhfatul Athfal (84), Iqro (83)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 95], ['Akhlak', 85], ['Bahasa Indonesia', 81], ['Matematika', 81],
      ['Life Skill', 80], ['Iqro', 83], ['Seni Rupa', 91], ['PJOK', 77],
      ['Do\'a dan Adab', 81], ['Matan Tuhfatul Athfal', 84], ['Tahfizh', 84],
      ['Bahasa Arab', 72], ['Bahasa Inggris', 82], ['Tarbiyah', 76]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Akbar anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071005',
    nama: 'Aisyah',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '125 cm',
    bb: '20 kg',
    sakit: 0,
    izin: 1,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 87 - Surah pendek selesai), Matan Tuhfatul Athfal (79), Iqro (88)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 81], ['Akhlak', 75], ['Bahasa Indonesia', 80], ['Matematika', 73],
      ['Life Skill', 80], ['Iqro', 88], ['Seni Rupa', 86], ['PJOK', 72],
      ['Do\'a dan Adab', 89], ['Matan Tuhfatul Athfal', 79], ['Tahfizh', 87],
      ['Bahasa Arab', 82], ['Bahasa Inggris', 79], ['Tarbiyah', 83]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Aisyah anak yang salehah dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071006',
    nama: 'Aisyah Azkadina',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '116 cm',
    bb: '19 kg',
    sakit: 3,
    izin: 10,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 85 - Surah pendek selesai), Matan Tuhfatul Athfal (91), Iqro (81)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 96], ['Akhlak', 89], ['Bahasa Indonesia', 97], ['Matematika', 96],
      ['Iqro', 81], ['Seni Rupa', 84], ['PJOK', 79], ['Do\'a dan Adab', 87],
      ['Matan Tuhfatul Athfal', 91], ['Tahfidz', 85], ['Bahasa Arab', 83],
      ['Bahasa Inggris', 82], ['Tarbiyah', 85]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Aisyah anak yang salehah dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071007',
    nama: 'Aufar',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '121 cm',
    bb: '21 kg',
    sakit: 1,
    izin: 2,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 86 - Surah pendek selesai), Matan Tuhfatul Athfal (86), Iqro (87)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 90], ['Akhlak', 96], ['Bahasa Indonesia', 91], ['Matematika', 80],
      ['Life Skill', 78], ['Iqro', 87], ['Seni Rupa', 80], ['PJOK', 80],
      ['Do\'a dan Adab', 84], ['Matan Tuhfatul Athfal', 86], ['Tahfidz', 86],
      ['Bahasa Arab', 94], ['Bahasa Inggris', 93], ['Tarbiyah', 87]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Aufar anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: false
  },
  {
    nis: '2526071008',
    nama: 'Ibrohim',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '122,5 cm',
    bb: '21 kg',
    sakit: 1,
    izin: 15,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 80 - Surah pendek selesai), Matan Tuhfatul Athfal (84), Iqro (83)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 83], ['Akhlak', 91], ['Bahasa Indonesia', 90], ['Matematika', 85],
      ['Life Skill', 80], ['Iqro', 83], ['Seni Rupa', 82], ['PJOK', 70],
      ['Do\'a dan Adab', 80], ['Matan Tuhfatul Athfal', 84], ['Tahfidz', 80],
      ['Bahasa Arab', 82], ['Bahasa Inggris', 72], ['Tarbiyah', 81]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Ibrohim anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071009',
    nama: 'Ksatria Syailendra Nata Negara',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '135 cm',
    bb: '47 kg',
    sakit: 1,
    izin: 3,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 83 - Surah pendek selesai), Matan Tuhfatul Athfal (82), Iqro (90)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 99], ['Pendidikan Pancasila', 95], ['Bahasa Indonesia', 89], ['Matematika', 98],
      ['Life Skill', 87], ['Iqro', 90], ['Seni Rupa', 97], ['PJOK', 93],
      ['Do\'a dan Adab', 87], ['Matan Tuhfatul Athfal', 82], ['Tahfidz', 83],
      ['Bahasa Arab', 97], ['Bahasa Inggris', 95], ['Tarbiyah', 86]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Nata anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071010',
    nama: 'Marzia Ayesha Eleanor',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '125 cm',
    bb: '28,8 kg',
    sakit: 0,
    izin: 11,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 95 - Seluruh surah pendek selesai), Matan Tuhfatul Athfal (87), Iqro (90)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 98], ['Akhlak', 93], ['Bahasa Indonesia', 90], ['Matematika', 99],
      ['Life Skill', 86], ['Iqro', 90], ['Seni Rupa', 98], ['PJOK', 89],
      ['Do\'a dan Adab', 90], ['Matan Tuhfatul Athfal', 87], ['Tahfidz', 95],
      ['Bahasa Arab', 98], ['Bahasa Inggris', 99], ['Tarbiyah', 91]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Marzia anak yang salehah dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071011',
    nama: 'Muhammad Iyas',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '126 cm',
    bb: '30 kg',
    sakit: 2,
    izin: 7,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 95 - Surah pendek selesai), Matan Tuhfatul Athfal (90), Iqro (89)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 96], ['Akhlak', 93], ['Bahasa Indonesia', 95], ['Matematika', 96],
      ['Life Skill', 81], ['Iqro', 89], ['Seni Rupa', 95], ['PJOK', 90],
      ['Do\'a dan Adab', 90], ['Matan Tuhfatul Athfal', 90], ['Tahfidz', 95],
      ['Bahasa Arab', 93], ['Bahasa Inggris', 99], ['Tarbiyah', 99]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Iyas anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071012',
    nama: 'Qurrota A’yun',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '132 cm',
    bb: '23 kg',
    sakit: 0,
    izin: 3,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 90 - Surah pendek selesai), Matan Tuhfatul Athfal (90), Iqro (92)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 86], ['Akhlak', 90], ['Bahasa Indonesia', 95], ['Matematika', 97],
      ['Life Skill', 84], ['Iqro', 92], ['Seni Rupa', 95], ['PJOK', 88],
      ['Do\'a dan Adab', 93], ['Matan Tuhfatul Athfal', 90], ['Tahfidz', 90],
      ['Bahasa Arab', 92], ['Bahasa Inggris', 93], ['Tarbiyah', 89]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan A’yun anak yang salehah dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071013',
    nama: 'Rumaysha',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Perempuan',
    tb: '127 cm',
    bb: '26,6 kg',
    sakit: 1,
    izin: 4,
    alpha: 1,
    capaian: 'Tahfidz (Nilai 96 - Surah pendek selesai), Matan Tuhfatul Athfal (86), Iqro (94)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Pendidikan Agama Islam', 99], ['Akhlak', 91], ['Bahasa Indonesia', 90], ['Matematika', 91],
      ['Life Skill', 90], ['Iqro', 94], ['Seni Rupa', 98], ['PJOK', 90],
      ['Do\'a dan Adab', 93], ['Matan Tuhfatul Athfal', 86], ['Tahfidz', 96],
      ['Bahasa Arab', 90], ['Bahasa Inggris', 99], ['Tarbiyah', 93]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Rumaysha anak yang salehah dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071014',
    nama: 'Shaquille Abyan Daffa Fayzel',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '120 cm',
    bb: '20 kg',
    sakit: 1,
    izin: 3,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 83 - Surah pendek selesai), Matan Tuhfatul Athfal (86), Iqro (90)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 96], ['Akhlak', 88], ['Bahasa Indonesia', 93], ['Matematika', 97],
      ['Life Skill', 85], ['Iqro', 90], ['Seni Rupa', 85], ['PJOK', 80],
      ['Do\'a dan Adab', 88], ['Matan Tuhfatul Athfal', 86], ['Tahfidz', 83],
      ['Bahasa Arab', 85], ['Bahasa Inggris', 99], ['Tarbiyah', 74]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Daffa anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: false
  },
  {
    nis: '2526071015',
    nama: 'Sulthan Taqi Alfarizqi Boesroh',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '117 cm',
    bb: '18 kg',
    sakit: 4,
    izin: 4,
    alpha: 0,
    capaian: 'Tahfidz (Surah An-Nas s.d. Al-Fil), Matan Tuhfatul Athfal (77), Iqro 2 (75)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 78], ['Akhlak', 87], ['Bahasa Indonesia', 72], ['Matematika', 72],
      ['Life Skill', 88], ['Iqro', 75], ['Seni Rupa', 80], ['PJOK', 70],
      ['Do\'a dan Adab', 73], ['Matan Tuhfatul Athfal', 77], ['Tahfidz', 74],
      ['Bahasa Arab', 70], ['Bahasa Inggris', 75], ['Tarbiyah', 74]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Taqi anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum',
    completeDocs: true
  },
  {
    nis: '2526071016',
    nama: 'Uwais Al-Qarni',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '123,4 cm',
    bb: '22,25 kg',
    sakit: 7,
    izin: 16,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 90 - Surah pendek selesai), Matan Tuhfatul Athfal (83), Iqro (81)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Aqidah', 92], ['Akhlak', 89], ['Bahasa Indonesia', 93], ['Matematika', 87],
      ['Life Skill', 80], ['Iqro', 81], ['Seni Rupa', 91], ['PJOK', 78],
      ['Do\'a dan Adab', 84], ['Matan Tuhfatul Athfal', 83], ['Tahfidz', 90],
      ['Bahasa Arab', 82], ['Bahasa Inggris', 89], ['Tarbiyah', 87]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Uwais anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum.',
    completeDocs: true
  },
  {
    nis: '2526071017',
    nama: 'Zayd Abdurrahman Bahreisy',
    kelas: 'Kelas 2',
    wali: 'Irmawati, S.Pd',
    jk: 'Laki-laki',
    tb: '125 cm',
    bb: '24 kg',
    sakit: 4,
    izin: 13,
    alpha: 0,
    capaian: 'Tahfidz (Nilai 90 - Surah pendek selesai), Matan Tuhfatul Athfal (86), Iqro (91)',
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [
      ['Pendidikan Agama Islam', 94], ['Pendidikan Pancasila', 88], ['Bahasa Indonesia', 93], ['Matematika', 85],
      ['Life Skill', 85], ['Iqro', 91], ['Seni Rupa', 90], ['PJOK', 81],
      ['Do\'a dan Adab', 89], ['Matan Tuhfatul Athfal', 86], ['Tahfidz', 90],
      ['Bahasa Arab', 80], ['Bahasa Inggris', 93], ['Tarbiyah', 88]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Zayd anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum.',
    completeDocs: true
  },
  {
    nis: '2526071018',
    nama: 'Zubair Alfatih Wijaya',
    kelas: 'Kelas 1',
    wali: 'Tri Puspitasari',
    jk: 'Laki-laki',
    tb: '-',
    bb: '-',
    sakit: 7,
    izin: 5,
    alpha: 2,
    capaian: 'Tahfidz (Nilai 80 - Surah pendek selesai), Matan Tuhfatul Athfal (81), Iqro (80)',
    semesterLabel: 'Sem. Genap 2025/2026',
    grades: [
      ['Pendidikan Agama Islam', 79], ['Pendidikan Pancasila', 86], ['Bahasa Indonesia', 86], ['Matematika', 87],
      ['Life Skill', 76], ['Iqro', 80], ['Seni Rupa', 94], ['PJOK', 76],
      ['Do\'a dan Adab', 83], ['Matan Tuhfatul Athfal', 81], ['Tahfidz', 80],
      ['Bahasa Arab', 89], ['Bahasa Inggris', 72], ['Tarbiyah', 80]
    ],
    reflection: 'Teruslah Belajar dan bersungguh-sungguhlah dalam menuntut ilmu. Semoga Allah senantiasa memberikan kemudahan serta menjadikan Zubair anak yang saleh dan berakhlak mulia. Aamiin. Baarakallahu fiikum.',
    completeDocs: false
  }
];

const KECAMATAN_LIST = ['Murung Pudak', 'Tanjung', 'Tanta', 'Kelua', 'Haruai'];
const KELURAHAN_LIST = ['Mabuun', 'Belimbing Raya', 'Jangkung', 'Sulingan', 'Pembataan'];

export const MOCK_STUDENTS: StudentRecord[] = REAL_SEEDS.map((s, idx) => {
  const num = idx + 1;
  const slug = s.nama.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const docs: Partial<Record<DocumentType, StudentDocumentItem>> = {
    akta: doc('akta', `Akta_${slug}.pdf`, '410 KB'),
    kk: doc('kk', `KK_${slug}.pdf`, '495 KB')
  };
  if (s.completeDocs) {
    docs.ktp = doc('ktp', `KTP_Ortu_${slug}.jpg`, '280 KB');
    docs.foto = doc('foto', `Foto_${slug}.jpg`, '165 KB', '/images/logo-sawa.png');
  }

  return {
    id: `stu-${String(num).padStart(3, '0')}`,
    nis: s.nis,
    nisn: `018${String(7100000 + num * 127).slice(0, 7)}`,
    nik: `630901${String(1000000000 + num * 4813).slice(0, 10)}`,
    noKk: `630901${String(2000000000 + num * 3191).slice(0, 10)}`,
    namaLengkap: s.nama,
    namaPanggilan: s.nama.split(' ')[0],
    tempatLahir: 'Tanjung (Placeholder TU)',
    tanggalLahir: s.kelas === 'Kelas 1' ? '2019-06-15' : `2018-0${(idx % 9) + 1}-${String((idx % 20) + 10).padStart(2, '0')}`,
    jenisKelamin: s.jk,
    anakKe: (idx % 3) + 1,
    jumlahSaudara: (idx % 3) + 2,
    rtRw: `RT 0${(idx % 6) + 1} / RW 01`,
    kelurahan: KELURAHAN_LIST[idx % KELURAHAN_LIST.length],
    kecamatan: KECAMATAN_LIST[idx % KECAMATAN_LIST.length],
    alamatLengkap: `Wilayah ${KELURAHAN_LIST[idx % KELURAHAN_LIST.length]}, Kab. Tabalong (Lengkapi TU)`,

    tinggiBadan: s.tb,
    beratBadan: s.bb,
    absensi: {
      sakit: s.sakit,
      izin: s.izin,
      alpha: s.alpha
    },

    namaAyah: `Wali Ayah ${s.nama.split(' ')[0]} (Lengkapi TU)`,
    nikAyah: '',
    pendidikanAyah: '-',
    pekerjaanAyah: 'Swasta / ASN Tabalong',
    penghasilanAyah: 'Rp 5.000.000 - Rp 7.500.000',
    waAyah: `08125100${String(4100 + num).padStart(4, '0')}`,

    namaIbu: `Wali Ibu ${s.nama.split(' ')[0]} (Lengkapi TU)`,
    nikIbu: '',
    pendidikanIbu: '-',
    pekerjaanIbu: 'Ibu Rumah Tangga',
    waIbu: `08125100${String(5100 + num).padStart(4, '0')}`,

    namaWali: '',
    hubunganWali: '',
    waWali: '',

    jenjang: 'SD SAWA ISC',
    kelasNama: s.kelas,
    fase: 'Fase A',
    waliKelas: s.wali,
    tahunMasuk: s.kelas === 'Kelas 1' ? '2026' : '2025',
    asalSekolah: 'TK/KB Islam Tabalong',
    capaianTahfidz: s.capaian,
    catatanTahfidz: `Rapor resmi Fase A • Sakit: ${s.sakit}, Izin: ${s.izin}, Alpha: ${s.alpha}.`,
    semesterLabel: s.semesterLabel,
    grades: s.grades.map(([subject, score]) => ({ subject, score })),
    teacherReflection: s.reflection,
    sdRubrik: {
      keterampilan: 4,
      disiplin: 4,
      adab: 4,
      kerjaSama: 3,
      kejujuran: 4
    },
    status: 'Aktif',
    documents: docs,
    updatedAt: new Date(Date.UTC(2026, 11, 12, 8, 0) - idx * 3600000).toISOString()
  };
});

const SALMA_TK_DATA: TkAssessmentData = (() => {
  const base = createDefaultTkAssessment();
  base.doa = base.doa.map((item, i) => ({
    ...item,
    nilai: i % 2 === 0 ? 'BSB' : 'BSH'
  }));
  base.hadits = base.hadits.map((item, i) => ({
    ...item,
    nilai: i % 2 === 0 ? 'BSH' : 'BSB'
  }));
  base.iqroNarasi =
    'Ananda Salma telah menyelesaikan Iqro Jilid 3 dan sedang melanjutkan Iqro Jilid 4 dengan pengucapan makhraj yang jelas.';
  return base;
})();

MOCK_STUDENTS.push({
  id: 'stu-019',
  nis: '2526071019',
  nisn: '3201404019',
  nik: '6309015404200001',
  noKk: '6309011205190004',
  namaLengkap: 'Salma Humaira',
  namaPanggilan: 'Salma',
  tempatLahir: 'Surakarta',
  tanggalLahir: '2020-04-14',
  jenisKelamin: 'Perempuan',
  anakKe: 1,
  jumlahSaudara: 2,
  rtRw: 'RT 14',
  kelurahan: 'Belimbing Raya',
  kecamatan: 'Murung Pudak',
  alamatLengkap: 'Linda Arum 3 RT 14 Belimbing Raya, Murung Pudak, Tabalong 71571',

  tinggiBadan: '118 cm',
  beratBadan: '19 kg',
  absensi: { sakit: 0, izin: 1, alpha: 0 },

  namaAyah: 'Chandra',
  nikAyah: '6309011005880002',
  pendidikanAyah: 'S1',
  pekerjaanAyah: 'Swasta',
  penghasilanAyah: 'Rp 5.000.000 - Rp 7.500.000',
  waAyah: '082251765925',

  namaIbu: 'Fatimah',
  nikIbu: '6309015208920003',
  pendidikanIbu: 'S1',
  pekerjaanIbu: 'Ibu Rumah Tangga',
  waIbu: '082251765925',

  namaWali: '',
  hubunganWali: '',
  waWali: '',

  jenjang: 'TK SAWA ISc',
  kelasNama: 'TK B "Jabal Qubais"',
  fase: 'PAUD / Fondasi',
  waliKelas: 'Syamsiah Wati, S.Pd.',
  tahunMasuk: '2025',
  asalSekolah: 'KB SAWA Tabalong',
  capaianTahfidz: '16 Surah Juz 30 (An-Nas s.d. Az-Zalzalah) • BSH',
  catatanTahfidz: 'Sangat tertib saat talaqqi pagi bersama Ustadzah Syamsiah.',
  semesterLabel: 'I (Ganjil) / 2026 / 2027',
  grades: [],
  teacherReflection:
    'Ananda Salma menunjukkan perkembangan nilai agama, budi pekerti, kemandirian, dan literasi awal yang sangat baik.',
  tkAssessment: SALMA_TK_DATA,
  status: 'Aktif',
  documents: {
    akta: {
      docType: 'akta',
      fileName: 'Akta_salma_humaira.pdf',
      fileSize: '420 KB',
      mimeType: 'application/pdf',
      previewUrl: '',
      uploadedAt: '2026-07-10T08:00:00.000Z'
    },
    kk: {
      docType: 'kk',
      fileName: 'KK_salma_humaira.pdf',
      fileSize: '510 KB',
      mimeType: 'application/pdf',
      previewUrl: '',
      uploadedAt: '2026-07-10T08:00:00.000Z'
    },
    ktp: {
      docType: 'ktp',
      fileName: 'KTP_Ortu_salma_humaira.jpg',
      fileSize: '275 KB',
      mimeType: 'image/jpeg',
      previewUrl: '',
      uploadedAt: '2026-07-10T08:00:00.000Z'
    },
    foto: {
      docType: 'foto',
      fileName: 'Foto_salma_humaira.jpg',
      fileSize: '180 KB',
      mimeType: 'image/jpeg',
      previewUrl: '/images/logo-sawa.png',
      uploadedAt: '2026-07-10T08:00:00.000Z'
    }
  },
  updatedAt: '2026-12-12T08:30:00.000Z'
});


export type PeriodicReportType = 'pekanan' | 'bulanan';

export interface PeriodicReportRecord {
  id: string;
  studentId: string;
  nis: string;
  type: PeriodicReportType;
  periodLabel: string;
  date: string;
  ibadahAdab: string;
  tahfidzIqroProgress: string;
  teacherNote: string;
  characterHighlight?: string;
  monthlyAvgScore?: number;
  monthlyAttendance?: StudentAttendance;
  authorName: string;
  createdAt: string;
}

export type MediaCategory =
  | 'Tahfidz/Talaqqi'
  | 'Kemandirian & Life Skill'
  | 'STEAM/Karya'
  | 'Adab & Sosial';

export type MediaKind = 'foto' | 'video';

export interface StudentMediaLog {
  id: string;
  studentId: string;
  nis: string;
  kind: MediaKind;
  title: string;
  date: string;
  category: MediaCategory;
  mediaUrl: string;
  observation: string;
  authorName: string;
  createdAt: string;
}

export const MEDIA_CATEGORIES: MediaCategory[] = [
  'Tahfidz/Talaqqi',
  'Kemandirian & Life Skill',
  'STEAM/Karya',
  'Adab & Sosial'
];

export const MOCK_PERIODIC_REPORTS: PeriodicReportRecord[] = [
  {
    id: 'rep-pek-001',
    studentId: 'stu-001',
    nis: '2526071001',
    type: 'pekanan',
    periodLabel: 'Pekan 2 • Desember 2026',
    date: '2026-12-11',
    ibadahAdab:
      'Shalat Dhuha dan Zhuhur berjamaah tertib tanpa diingatkan; membaca doa sebelum makan serta merapikan alat makan secara mandiri.',
    tahfidzIqroProgress:
      'Muroja\'ah QS. Al-Ghasyiyah ayat 1–26 lancar; Iqro Jilid 4 halaman 18 dengan makhraj huruf halqiyah semakin jelas.',
    teacherNote:
      'Ananda Abizar sangat antusias saat sesi praktik adab bertamu. Mohon orang tua mendampingi pengulangan muroja\'ah ba\'da Maghrib 10 menit.',
    authorName: 'Irmawati, S.Pd',
    createdAt: '2026-12-11T15:30:00.000Z'
  },
  {
    id: 'rep-pek-002',
    studentId: 'stu-002',
    nis: '2526071002',
    type: 'pekanan',
    periodLabel: 'Pekan 2 • Desember 2026',
    date: '2026-12-11',
    ibadahAdab:
      'Menjaga wudhu dengan rapi, berbicara lembut kepada teman sebaya, serta membantu merapikan rak sepatu kelas sebelum pulang.',
    tahfidzIqroProgress:
      'Setoran baru QS. Al-A\'la ayat 1–12 lancar dan tajwid mad thabi\'i terjaga; Iqro Jilid 5 halaman 9.',
    teacherNote:
      'Adiba menunjukkan empati yang baik ketika membantu teman yang kesulitan menulis huruf hijaiyah.',
    authorName: 'Irmawati, S.Pd',
    createdAt: '2026-12-11T15:45:00.000Z'
  },
  {
    id: 'rep-bul-001',
    studentId: 'stu-001',
    nis: '2526071001',
    type: 'bulanan',
    periodLabel: 'Desember 2026',
    date: '2026-12-12',
    ibadahAdab:
      'Konsisten melaksanakan shalat berjamaah di sekolah dan menjaga ketertiban saf selama satu bulan penuh.',
    tahfidzIqroProgress:
      'Tuntas muroja\'ah Juz 30 (QS. An-Naba s.d. Al-Ghasyiyah) dan naik ke Iqro Jilid 4 akhir.',
    teacherNote:
      'Perkembangan akademik dan kemandirian Abizar bulan ini sangat stabil. Fokus bulan depan pada ketelitian berhitung Matematika.',
    characterHighlight: 'Disiplin ibadah & tanggung jawab merawat perlengkapan pribadi',
    monthlyAvgScore: 88.5,
    monthlyAttendance: { sakit: 1, izin: 0, alpha: 0 },
    authorName: 'Irmawati, S.Pd',
    createdAt: '2026-12-12T09:00:00.000Z'
  }
];

export const MOCK_MEDIA_LOGS: StudentMediaLog[] = [
  {
    id: 'med-001',
    studentId: 'stu-001',
    nis: '2526071001',
    kind: 'foto',
    title: 'Setoran Talaqqi Juz 30 di Ruang Tahfidz',
    date: '2026-12-10',
    category: 'Tahfidz/Talaqqi',
    mediaUrl: '/images/ruang-tahfidz.jpg',
    observation:
      'Abizar duduk tenang menghadap musyrifah dan menyetorkan QS. Al-Ghasyiyah dengan tartil serta percaya diri.',
    authorName: 'Irmawati, S.Pd',
    createdAt: '2026-12-10T10:15:00.000Z'
  },
  {
    id: 'med-002',
    studentId: 'stu-001',
    nis: '2526071001',
    kind: 'foto',
    title: 'Halaqah Adab & Kisah Sahabat Pekan Ini',
    date: '2026-12-06',
    category: 'Adab & Sosial',
    mediaUrl: '/images/kajian-halaqah.png',
    observation:
      'Aktif menyimak kisah teladan Rasulullah dan berbagi alat tulis bersama teman satu kelompok.',
    authorName: 'Irmawati, S.Pd',
    createdAt: '2026-12-06T11:00:00.000Z'
  },
  {
    id: 'med-003',
    studentId: 'stu-002',
    nis: '2526071002',
    kind: 'foto',
    title: 'Praktik Kemandirian & Eksplorasi Lingkungan Sekolah',
    date: '2026-12-09',
    category: 'Kemandirian & Life Skill',
    mediaUrl: '/images/gedung-taud.jpg',
    observation:
      'Adiba memimpin barisan kelas menuju area taman sekolah dengan tertib serta merapikan perlengkapan proyek STEAM.',
    authorName: 'Irmawati, S.Pd',
    createdAt: '2026-12-09T09:30:00.000Z'
  }
];
