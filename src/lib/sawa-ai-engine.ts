import {
  getAverageScore,
  getGradePredicate,
  StudentRecord,
  TkScale
} from './students-mock';

// ============================================================================
// 1. AI DI SIAKAD: AUTO-COMPOSER REFLEKSI & ANALISIS DINI PENDAMPINGAN
// ============================================================================

export function composeStudentReflection(student: StudentRecord): string {
  const name = student.namaPanggilan || student.namaLengkap.split(' ')[0];
  const isTkOrKb = student.jenjang === 'TK SAWA ISc' || student.jenjang === 'KB SAWA';
  const totalAbsen =
    (student.absensi?.sakit ?? 0) +
    (student.absensi?.izin ?? 0) +
    (student.absensi?.alpha ?? 0);

  if (isTkOrKb) {
    const tk = student.tkAssessment;
    const allItems = [
      ...(tk?.tahfizh || []),
      ...(tk?.doa || []),
      ...(tk?.tarbiyah || []),
      ...(tk?.hadits || [])
    ];
    const bsbCount = allItems.filter(i => i.nilai === 'BSB').length;
    const needSupport = allItems
      .filter(i => i.nilai === 'BB' || i.nilai === 'MB')
      .slice(0, 2)
      .map(i => i.materi);

    const strengthPhrase =
      bsbCount > 0
        ? `Ananda ${name} menunjukkan perkembangan yang sangat baik pada ${bsbCount} materi hafalan dan pembiasaan adab islami.`
        : `Ananda ${name} menunjukkan semangat belajar yang baik dalam mengikuti talaqqi hafalan dan pembiasaan adab harian.`;

    const supportPhrase =
      needSupport.length > 0
        ? ` Di rumah, mohon pendampingan orang tua untuk mengulang secara bertahap pada materi ${needSupport.join(' dan ')}.`
        : ` Pertahankan rutinitas muroja'ah ringan ba'da Maghrib bersama keluarga agar hafalan semakin mutqin.`;

    const attendancePhrase =
      totalAbsen === 0
        ? ' Kehadiran ananda selama semester ini sangat tertib tanpa ketidakhadiran.'
        : ` Rekap ketidakhadiran tercatat ${student.absensi?.sakit ?? 0} sakit, ${student.absensi?.izin ?? 0} izin, dan ${student.absensi?.alpha ?? 0} tanpa keterangan.`;

    return `Alhamdulillah, ${strengthPhrase}${supportPhrase}${attendancePhrase} Semoga Allah memberkahi tumbuh kembang dan ilmu ananda.`;
  }

  // SD SAWA Islamic School
  const grades = student.grades || [];
  const sorted = [...grades].sort((a, b) => b.score - a.score);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];
  const avg = getAverageScore(grades);

  const highPhrase = highest
    ? `Ananda ${name} meraih capaian terbaik pada mata pelajaran ${highest.subject} (nilai ${highest.score}, predikat ${getGradePredicate(highest.score)}).`
    : `Ananda ${name} mengikuti pembelajaran semester ini dengan baik.`;

  const lowPhrase =
    lowest && lowest.score < 78
      ? ` Perlu penguatan dan latihan terarah pada ${lowest.subject} (nilai ${lowest.score}) agar melampaui KKM secara optimal.`
      : lowest
        ? ` Secara keseluruhan rata-rata nilai mencapai ${avg} dengan ketuntasan yang stabil termasuk pada ${lowest.subject}.`
        : '';

  const tahfidzPhrase = student.capaianTahfidz
    ? ` Dalam program Al-Qur'an, capaian ananda tercatat pada ${student.capaianTahfidz}.`
    : '';

  const attendancePhrase =
    (student.absensi?.alpha ?? 0) > 0
      ? ` Wali kelas mengimbau komunikasi lebih awal apabila ananda berhalangan hadir (${student.absensi.alpha} hari tanpa keterangan).`
      : ' Kedisiplinan kehadiran ananda sangat baik selama semester berjalan.';

  return `Alhamdulillah, ${highPhrase}${lowPhrase}${tahfidzPhrase}${attendancePhrase} Barakallahu fiikum.`;
}

export interface EarlySupportItem {
  studentId: string;
  nis: string;
  namaLengkap: string;
  kelasNama: string;
  severity: 'perhatian' | 'prioritas';
  reasons: string[];
  recommendation: string;
}

export function analyzeEarlySupport(
  students: StudentRecord[],
  kkm = 75
): EarlySupportItem[] {
  const results: EarlySupportItem[] = [];

  for (const s of students) {
    if (s.status !== 'Aktif') continue;
    const reasons: string[] = [];
    let isPriority = false;

    const isTk = s.jenjang === 'TK SAWA ISc' || s.jenjang === 'KB SAWA';
    if (isTk) {
      const tk = s.tkAssessment;
      const all = [
        ...(tk?.tahfizh || []),
        ...(tk?.doa || []),
        ...(tk?.tarbiyah || []),
        ...(tk?.hadits || [])
      ];
      const bbItems = all.filter(i => i.nilai === 'BB');
      const mbItems = all.filter(i => i.nilai === 'MB');
      if (bbItems.length > 0) {
        isPriority = true;
        reasons.push(`${bbItems.length} materi hafalan berstatus BB (Belum Berkembang)`);
      }
      if (mbItems.length >= 2) {
        reasons.push(`${mbItems.length} materi masih berstatus MB (Mulai Berkembang)`);
      }
    } else {
      const belowKkm = (s.grades || []).filter(g => g.score < kkm);
      if (belowKkm.length > 0) {
        if (belowKkm.length >= 3) isPriority = true;
        reasons.push(
          `${belowKkm.length} mapel di bawah KKM ${kkm} (${belowKkm
            .slice(0, 2)
            .map(g => `${g.subject}: ${g.score}`)
            .join(', ')})`
        );
      }
    }

    const alpha = s.absensi?.alpha ?? 0;
    const totalAbsen = (s.absensi?.sakit ?? 0) + (s.absensi?.izin ?? 0) + alpha;
    if (alpha >= 2) {
      isPriority = true;
      reasons.push(`Alpha ${alpha} hari`);
    } else if (totalAbsen >= 5) {
      reasons.push(`Total ketidakhadiran ${totalAbsen} hari`);
    }

    if (reasons.length > 0) {
      results.push({
        studentId: s.id,
        nis: s.nis,
        namaLengkap: s.namaLengkap,
        kelasNama: s.kelasNama,
        severity: isPriority ? 'prioritas' : 'perhatian',
        reasons,
        recommendation: isTk
          ? 'Jadwalkan talaqqi pendampingan 1-on-1 selama 10 menit dan kirim panduan muroja\'ah ke wali murid.'
          : 'Berikan jam klinik remedial terfokus sebelum penilaian akhir dan koordinasikan pendampingan belajar dengan orang tua.'
      });
    }
  }

  return results.sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === 'prioritas' ? -1 : 1
  );
}

// ============================================================================
// 2. AI DI BUKU INDUK: AUDITOR KELENGKAPAN & NATURAL LANGUAGE FILTER
// ============================================================================

export interface JenjangAuditSummary {
  jenjang: string;
  total: number;
  completeCount: number;
  readinessPct: number;
}

export interface StudentAuditIssue {
  studentId: string;
  nis: string;
  namaLengkap: string;
  kelasNama: string;
  missingFields: string[];
}

export interface DataAuditReport {
  overallScore: number;
  totalStudents: number;
  byJenjang: JenjangAuditSummary[];
  issues: StudentAuditIssue[];
}

export function auditStudentDataCompleteness(
  students: StudentRecord[]
): DataAuditReport {
  const issues: StudentAuditIssue[] = [];
  const jenjangMap = new Map<string, { total: number; complete: number }>();

  let totalFieldsChecked = 0;
  let totalFieldsFilled = 0;

  for (const s of students) {
    const missing: string[] = [];
    const checks: [string, boolean][] = [
      ['NIK', Boolean(s.nik && s.nik.trim().length >= 12)],
      ['NISN', Boolean(s.nisn && s.nisn.trim().length >= 5)],
      ['TB/BB', Boolean(s.tinggiBadan?.trim() && s.beratBadan?.trim())],
      ['Alamat', Boolean(s.alamatLengkap && !s.alamatLengkap.includes('Lengkapi TU'))],
      ['Kontak Ortu', Boolean(s.waAyah?.trim() || s.waIbu?.trim() || s.waWali?.trim())]
    ];

    for (const [label, ok] of checks) {
      totalFieldsChecked += 1;
      if (ok) {
        totalFieldsFilled += 1;
      } else {
        missing.push(label);
      }
    }

    const entry = jenjangMap.get(s.jenjang) || { total: 0, complete: 0 };
    entry.total += 1;
    if (missing.length === 0) entry.complete += 1;
    jenjangMap.set(s.jenjang, entry);

    if (missing.length > 0) {
      issues.push({
        studentId: s.id,
        nis: s.nis,
        namaLengkap: s.namaLengkap,
        kelasNama: s.kelasNama,
        missingFields: missing
      });
    }
  }

  const byJenjang: JenjangAuditSummary[] = Array.from(jenjangMap.entries()).map(
    ([jenjang, stat]) => ({
      jenjang,
      total: stat.total,
      completeCount: stat.complete,
      readinessPct: stat.total ? Math.round((stat.complete / stat.total) * 100) : 0
    })
  );

  return {
    overallScore: totalFieldsChecked
      ? Math.round((totalFieldsFilled / totalFieldsChecked) * 100)
      : 100,
    totalStudents: students.length,
    byJenjang,
    issues
  };
}

export interface SmartFilterResult {
  matched: StudentRecord[];
  parsedSummary: string;
}

export function parseAndFilterStudents(
  students: StudentRecord[],
  naturalQuery: string
): SmartFilterResult {
  const q = naturalQuery.trim().toLowerCase();
  if (!q) {
    return { matched: students, parsedSummary: '' };
  }

  const rules: string[] = [];
  let result = [...students];

  // Filter kelas: "kelas 1".."kelas 6", "tk b", "kb a", "kb b"
  const kelasMatch = q.match(/kelas\s*([1-6])/);
  if (kelasMatch) {
    const target = `Kelas ${kelasMatch[1]}`;
    result = result.filter(s => s.kelasNama.toLowerCase() === target.toLowerCase());
    rules.push(`Kelas = ${target}`);
  } else if (q.includes('tk b') || q.includes('jabal qubais')) {
    result = result.filter(s => s.jenjang === 'TK SAWA ISc' || s.kelasNama.toLowerCase().includes('tk'));
    rules.push('Unit = TK SAWA ISc');
  } else if (q.includes('kb')) {
    result = result.filter(s => s.jenjang === 'KB SAWA');
    rules.push('Unit = KB SAWA');
  }

  // Filter nilai di bawah X
  const belowMatch = q.match(/(?:di\s*bawah|kurang\s*dari|<)\s*(\d{2,3})/);
  if (belowMatch) {
    const threshold = Number(belowMatch[1]);
    result = result.filter(s => (s.grades || []).some(g => g.score < threshold));
    rules.push(`Ada nilai < ${threshold}`);
  }

  // Filter nilai di atas X
  const aboveMatch = q.match(/(?:di\s*atas|lebih\s*dari|>)\s*(\d{2,3})/);
  if (aboveMatch) {
    const threshold = Number(aboveMatch[1]);
    result = result.filter(s => getAverageScore(s.grades) >= threshold);
    rules.push(`Rata-rata >= ${threshold}`);
  }

  // Filter skala TK (BSB / BSH / MB / BB)
  const scaleMatch = q.match(/\b(bsb|bsh|mb|bb)\b/i);
  if (scaleMatch) {
    const targetScale = scaleMatch[1].toUpperCase() as TkScale;
    result = result.filter(s => {
      const tk = s.tkAssessment;
      if (!tk) return s.capaianTahfidz.toUpperCase().includes(targetScale);
      const all = [...tk.tahfizh, ...tk.doa, ...tk.tarbiyah, ...tk.hadits, ...tk.penunjang];
      return all.some(item => item.nilai === targetScale);
    });
    rules.push(`Skala TK = ${targetScale}`);
  }

  // Filter kelengkapan data
  if (q.includes('belum lengkap') || q.includes('kosong')) {
    result = result.filter(
      s => !s.nik || !s.nisn || s.alamatLengkap.includes('Lengkapi TU')
    );
    rules.push('Data belum lengkap');
  }

  // Filter alpha
  if (q.includes('alpha') || q.includes('absen')) {
    result = result.filter(s => (s.absensi?.alpha ?? 0) > 0);
    rules.push('Memiliki catatan Alpha');
  }

  // Fallback keyword text search jika tidak ada rule terdeteksi
  if (rules.length === 0) {
    result = result.filter(s =>
      `${s.namaLengkap} ${s.namaPanggilan} ${s.nis} ${s.kelasNama} ${s.capaianTahfidz}`
        .toLowerCase()
        .includes(q)
    );
    rules.push(`Kata kunci "${naturalQuery.trim()}"`);
  }

  return {
    matched: result,
    parsedSummary: `Filter AI aktif: ${rules.join(' • ')}`
  };
}

// ============================================================================
// 3. AI DI PORTAL WALI: PANDUAN MUROJAAH & PEMBIASAAN RUMAH
// ============================================================================

export interface HomeMurojaahPlan {
  focusSummary: string;
  murojaahChecklist: string[];
  adabHabits: string[];
}

export function generateHomeMurojaahPlan(
  student: StudentRecord,
  kkm = 75
): HomeMurojaahPlan {
  const name = student.namaPanggilan || student.namaLengkap.split(' ')[0];
  const isTk = student.jenjang === 'TK SAWA ISc' || student.jenjang === 'KB SAWA';

  if (isTk) {
    const tk = student.tkAssessment;
    const all = [
      ...(tk?.tahfizh || []),
      ...(tk?.doa || []),
      ...(tk?.tarbiyah || []),
      ...(tk?.hadits || [])
    ];
    const focusItems = all.filter(i => i.nilai === 'BB' || i.nilai === 'MB');
    const bshItems = all.filter(i => i.nilai === 'BSH').slice(0, 2);

    const checklist =
      focusItems.length > 0
        ? focusItems.slice(0, 3).map(
            i =>
              `Ulangi ${i.materi} (status saat ini: ${i.nilai}) selama 5–10 menit ba'da Maghrib dengan metode talqin.`
          )
        : [
            ...bshItems.map(
              i => `Jaga kelancaran ${i.materi} dengan muroja'ah santai 2x sehari.`
            ),
            `Dampingi membaca Iqro / At-Tibyan 1 halaman setiap sore.`
          ];

    return {
      focusSummary:
        focusItems.length > 0
          ? `Fokus pekan ini untuk ${name}: penguatan ${focusItems.length} materi bertahap (BB/MB) agar meningkat ke BSH.`
          : `Alhamdulillah capaian hafalan ${name} stabil pada BSH/BSB. Fokus pekan ini adalah menjaga kelancaran muroja'ah.`,
      murojaahChecklist: checklist,
      adabHabits: [
        'Membiasakan doa sebelum & sesudah makan serta merapikan alat makan sendiri.',
        'Mempraktikkan adab berbicara lembut dan salam saat masuk rumah.',
        'Menyiapkan perlengkapan sekolah malam hari sebelum tidur.'
      ]
    };
  }

  // SD
  const belowKkm = (student.grades || []).filter(g => g.score < kkm);
  const lowestTwo = [...(student.grades || [])]
    .sort((a, b) => a.score - b.score)
    .slice(0, 2);

  const checklist: string[] = [
    `Muroja'ah hafalan Al-Qur'an (${student.capaianTahfidz || 'Juz 30'}) minimal 10 menit setelah shalat Maghrib.`
  ];

  if (belowKkm.length > 0) {
    belowKkm.slice(0, 2).forEach(g => {
      checklist.push(
        `Latihan soal & pendampingan ringan mata pelajaran ${g.subject} (nilai saat ini ${g.score}, target KKM ${kkm}).`
      );
    });
  } else if (lowestTwo.length > 0) {
    checklist.push(
      `Pengayaan mandiri 15 menit pada ${lowestTwo[0].subject} untuk menjaga konsistensi nilai di atas KKM.`
    );
  }

  return {
    focusSummary:
      belowKkm.length > 0
        ? `Rekomendasi pekan ini untuk ${name}: penguatan ${belowKkm.length} mata pelajaran di bawah KKM ${kkm} serta konsistensi muroja'ah.`
        : `Capaian akademik ${name} sudah tuntas KKM ${kkm}. Fokus pekan ini adalah menjaga kedisiplinan ibadah dan pengayaan hafalan.`,
    murojaahChecklist: checklist,
    adabHabits: [
      'Menjaga shalat 5 waktu tepat waktu dan berjamaah bersama keluarga.',
      'Membaca doa keluar/masuk rumah dan menjaga adab kepada orang tua.',
      'Membiasakan waktu belajar teratur 20–30 menit setelah Maghrib tanpa gawai.'
    ]
  };
}


// ============================================================================
// 4. SAWA BOT: CONTEXT-AWARE FLOATING BUBBLE & FULL APP KNOWLEDGE ASSISTANT
// ============================================================================

export type SawaBotExpression = 'happy' | 'thinking' | 'celebrate' | 'alert';

export interface SawaBotContext {
  pathname: string;
  activeTab?: string;
  activeStudent?: StudentRecord | null;
  totalStudents?: number;
}

export interface SawaBotHint {
  badge: string;
  message: string;
  expression: SawaBotExpression;
  quickPrompts: string[];
}

function getMissingStudentFields(student: StudentRecord): string[] {
  const missing: string[] = [];
  if (!student.nik || student.nik.trim().length < 12) missing.push('NIK');
  if (!student.tinggiBadan?.trim() || !student.beratBadan?.trim()) missing.push('TB/BB');
  if (!student.namaAyah?.trim() || !student.namaIbu?.trim()) missing.push('Nama Ayah/Ibu');
  if (!student.pekerjaanAyah?.trim()) missing.push('Pekerjaan Ortu');
  if (!student.waAyah?.trim() && !student.waIbu?.trim()) missing.push('Nomor HP/WA');
  if (!student.alamatLengkap?.trim() || student.alamatLengkap.includes('Lengkapi TU')) {
    missing.push('Alamat Lengkap');
  }
  const isTk = student.jenjang === 'TK SAWA ISc' || student.jenjang === 'KB SAWA';
  if (isTk) {
    const lk = student.tkAssessment?.pertumbuhanFisik?.[0]?.lk;
    if (!lk?.trim()) missing.push('Lingkar Kepala');
  }
  return missing;
}

export function getSawaBotContextHint(ctx: SawaBotContext): SawaBotHint {
  const path = ctx.pathname || '';
  const st = ctx.activeStudent;
  const stName = st ? st.namaPanggilan || st.namaLengkap.split(' ')[0] : 'santri';

  // 1. Pratinjau A4 / Cetak PDF (/siakad/rapor)
  if (path.startsWith('/siakad/rapor')) {
    if (st) {
      const missing = getMissingStudentFields(st);
      if (missing.length > 0) {
        return {
          badge: 'Pratinjau A4 & Cetak PDF',
          message: `Sebelum mencetak E-Rapor A4 ${stName}, masih ada data kosong: ${missing.slice(0, 3).join(', ')}.`,
          expression: 'alert',
          quickPrompts: [
            'Cek kesiapan cetak A4',
            'Susun refleksi wali kelas',
            'Format pesan WhatsApp rapor'
          ]
        };
      }
    }
    return {
      badge: 'Pratinjau A4 & Cetak PDF',
      message: `Data ${stName} siap dicetak ke PDF A4 berkop resmi Yayasan Al Umm & SAWA ISC lengkap dengan QR verifikasi.`,
      expression: 'celebrate',
      quickPrompts: [
        'Cara cetak A4 tanpa margin berlebih',
        'Susun refleksi wali kelas',
        'Kirim link rapor ke WhatsApp'
      ]
    };
  }

  // 2. Laporan Berkala & Dokumentasi Foto/Video
  if (path.startsWith('/siakad/laporan-berkala') || path.startsWith('/siakad/perkembangan')) {
    const isMedia = path.startsWith('/siakad/perkembangan');
    return {
      badge: isMedia ? 'Dokumentasi Foto & Video' : 'Laporan Pekanan & Bulanan',
      message: isMedia
        ? `Unggah foto kegiatan atau tautan video perkembangan ${stName}, lalu tambahkan caption observasi guru agar tampil di Portal Wali.`
        : `Siap bantu menyusun catatan mutaba'ah pekanan, rekap bulanan, atau ringkasan WhatsApp untuk orang tua ${stName}.`,
      expression: 'happy',
      quickPrompts: [
        'Draft catatan pekanan wali kelas',
        'Format ringkasan bulanan WA',
        'Tips upload foto & video'
      ]
    };
  }

  // 3. Penilaian, Hafalan & KUMER (/siakad/penilaian, /nilai, /tahfidz, /presensi)
  if (
    path.startsWith('/siakad/penilaian') ||
    path.startsWith('/siakad/nilai') ||
    path.startsWith('/siakad/tahfidz') ||
    path.startsWith('/siakad/presensi')
  ) {
    if (ctx.activeTab === 'kumer') {
      return {
        badge: 'KUMER & P5',
        message: `Saya bisa bantu merapikan narasi Nilai Agama, Jati Diri, Literasi/STEAM, & P5 untuk ${stName}.`,
        expression: 'thinking',
        quickPrompts: [
          'Contoh narasi Nilai Agama & Budi Pekerti',
          'Contoh narasi P5 TK/KB',
          'Tips foto dokumentasi KUMER'
        ]
      };
    }

    const isTk = st?.jenjang === 'TK SAWA ISc' || st?.jenjang === 'KB SAWA';
    if (isTk && st?.tkAssessment) {
      const emptyCount =
        (st.tkAssessment.tahfizh.length === 0 ? 1 : 0) +
        (st.tkAssessment.doa.length === 0 ? 1 : 0) +
        (st.tkAssessment.tarbiyah.length === 0 ? 1 : 0) +
        (st.tkAssessment.hadits.length === 0 ? 1 : 0);
      if (emptyCount > 0) {
        return {
          badge: 'Hafalan & PL',
          message: `Ada ${emptyCount} kategori hafalan (Tahfizh/Do'a/Tarbiyah/Hadits) yang masih kosong. Gunakan + Tambah Baris atau Import/Scan.`,
          expression: 'alert',
          quickPrompts: [
            'Cara isi nilai BB/MB/BSH/BSB',
            'Tips scan foto tabel hafalan',
            'Panduan mode produksi kosong'
          ]
        };
      }
    }

    return {
      badge: 'Hafalan & Penilaian',
      message: `Ingin cek materi Tahfizh/Do'a/Hadits yang belum lengkap atau merapikan rubrik & nilai mapel ${stName}?`,
      expression: 'happy',
      quickPrompts: [
        'Cek kelengkapan penilaian',
        'Jelaskan bobot rubrik 1–4 SD',
        'Cara import atau scan nilai'
      ]
    };
  }

  // 4. Kurikulum, Pengaturan, Backup & SIAKAD (/pendataan/kelas, /psb-sync, /siakad)
  if (
    path.startsWith('/pendataan/kelas') ||
    path.startsWith('/pendataan/psb-sync') ||
    path === '/siakad'
  ) {
    return {
      badge: 'Kurikulum & Backup SIAKAD',
      message:
        'Pastikan data siswa, wali kelas, dan rombel sudah sinkron. Jangan lupa ekspor cadangan JSON/CSV secara berkala sebelum cetak rapor.',
      expression: 'thinking',
      quickPrompts: [
        'Cara backup & restore data JSON',
        'Alur sinkron PSB ke Buku Induk & SIAKAD',
        'Cek santri perlu pendampingan dini'
      ]
    };
  }

  // 5. Portal Wali (/wali)
  if (path.startsWith('/wali')) {
    return {
      badge: 'Portal Wali Santri',
      message: `Assalamu'alaikum! Pantau kehadiran, progres hafalan, E-Rapor resmi, serta panduan muroja'ah rumah untuk ${stName}.`,
      expression: 'happy',
      quickPrompts: [
        'Panduan muroja\'ah pekan ini',
        'Cara isi refleksi orang tua',
        'Cek E-Rapor resmi ananda'
      ]
    };
  }

  // 6. Default: Biodata & Pendataan Orang Tua / Wali (/pendataan, /pendataan/siswa...)
  if (st) {
    const missing = getMissingStudentFields(st);
    if (missing.length > 0) {
      return {
        badge: 'Biodata & Pendataan Wali',
        message: `Data ${stName} masih belum lengkap: ${missing.slice(0, 3).join(', ')}. Mau saya bantu format atau siapkan panduan scan KK/formulir?`,
        expression: 'alert',
        quickPrompts: [
          'Cek field biodata yang kosong',
          'Tips scan foto KK & Akta',
          'Format nomor WA orang tua'
        ]
      };
    }
  }

  return {
    badge: 'Biodata & Pendataan Wali',
    message:
      'Semua modul Buku Induk, Pendataan Wali, dan SIAKAD terhubung. Tanyakan apa saja atau ketik filter pintar di halaman siswa.',
    expression: 'happy',
    quickPrompts: [
      'Cara filter pintar data siswa',
      'Audit kelengkapan data santri',
      'Alur koneksi ke SIAKAD & Rapor'
    ]
  };
}

export function answerSawaBotQuery(
  rawQuery: string,
  ctx: SawaBotContext
): string {
  const q = rawQuery.trim().toLowerCase();
  const st = ctx.activeStudent;
  const stName = st ? st.namaLengkap : 'santri aktif';

  if (!q) {
    return 'Silakan ketik pertanyaan seputar Biodata, Pendataan Wali, Hafalan, KUMER/P5, Laporan Pekanan/Bulanan, Foto/Video, Cetak PDF A4, Backup, atau SIAKAD.';
  }

  // Cek kesiapan cetak A4 / kelengkapan siswa aktif
  if (
    (q.includes('cek') || q.includes('siap') || q.includes('kosong') || q.includes('audit')) &&
    (q.includes('biodata') || q.includes('cetak') || q.includes('a4') || q.includes('lengkap') || q.includes('siswa'))
  ) {
    if (!st) {
      return 'Pilih salah satu santri terlebih dahulu di halaman SIAKAD/Pendataan, atau klik tombol "Audit Data Santri" di Data Induk Siswa untuk melihat persentase kelengkapan NIK, NISN, TB/BB, Alamat, dan Kontak Orang Tua per jenjang.';
    }
    const missing = getMissingStudentFields(st);
    if (missing.length === 0) {
      return `Data biodata & orang tua ${stName} (${st.kelasNama}) sudah lengkap (NIK, TB/BB, Nama Ayah/Ibu, Pekerjaan, Nomor WA, Alamat). Siap untuk dicetak ke format PDF A4 di menu E-Rapor A4.`;
    }
    return `Pada data ${stName} (${st.kelasNama}), field yang masih perlu dilengkapi: ${missing.join(', ')}. Anda dapat melengkapinya di menu Buku Induk (/pendataan/siswa) atau melalui form Penilaian.`;
  }

  // Refleksi wali kelas otomatis
  if (q.includes('refleksi') && (q.includes('wali kelas') || q.includes('susun') || q.includes('otomatis'))) {
    if (st) {
      return `Berikut draf refleksi otomatis untuk ${stName}:\n\n"${composeStudentReflection(st)}"`;
    }
    return 'Buka menu E-Rapor A4 (/siakad/rapor), pilih santri, lalu klik tombol "Susun Refleksi Otomatis" pada tab Refleksi Wali Kelas.';
  }

  // Refleksi orang tua
  if (q.includes('refleksi orang tua') || q.includes('tanggapan')) {
    return 'Orang tua dapat mengisi Refleksi / Tanggapan Orang Tua langsung di Portal Wali (/wali). Tanggapan tersebut otomatis tersinkron ke lembar KUMER / E-Rapor guru di SIAKAD.';
  }

  // KUMER & P5
  if (q.includes('kumer') || q.includes('p5') || q.includes('jati diri') || q.includes('nilai agama') || q.includes('steam')) {
    return 'Modul KUMER (Kurikulum Merdeka) untuk KB & TK memiliki 4 kotak narasi + slot foto kegiatan: (1) Nilai Agama & Budi Pekerti, (2) Jati Diri, (3) Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa & Seni, serta (4) Projek Penguatan Profil Pelajar Pancasila (P5). Anda dapat mengedit narasi & unggah foto di /siakad/penilaian.';
  }

  // Hafalan, BB/MB/BSH/BSB, dan Rubrik SD
  if (q.includes('hafalan') || q.includes('tahfizh') || q.includes('doa') || q.includes('hadits') || q.includes('bsh') || q.includes('bsb') || q.includes('rubrik')) {
    return 'Untuk KB/TK, penilaian HFLN menggunakan skala kualitatif BB (Belum Berkembang), MB (Mulai Berkembang), BSH (Berkembang Sesuai Harapan), dan BSB (Berkembang Sangat Baik) dengan tombol + Tambah Baris & Reset Data Kosong. Untuk SD, tersedia Rubrik Praktik 1–4 (Keterampilan 30%, Disiplin 20%, Adab 20%, Kerja Sama 15%, Kejujuran 15%) serta daftar dinamis mata pelajaran (0–100).';
  }

  // Pekanan, Bulanan, WA, Foto/Video
  if (q.includes('pekan') || q.includes('bulan') || q.includes('whatsapp') || q.includes('wa') || q.includes('foto') || q.includes('video')) {
    return 'Di menu Laporan Pekanan & Bulanan (/siakad/laporan-berkala), guru dapat mencatat Mutaba\'ah Ibadah, Progres Hafalan/Iqro, serta mengirim ringkasan langsung via WhatsApp. Dokumentasi Foto & Video kegiatan (YouTube Unlisted/Google Drive/MP4 atau upload foto) dikelola di /siakad/perkembangan dan otomatis muncul di E-Rapor & Portal Wali.';
  }

  // Scan / Import AI
  if (q.includes('scan') || q.includes('import') || q.includes('kk') || q.includes('akta')) {
    return 'Tips agar pembacaan dokumen (KK, Akta, atau foto tabel nilai/hafalan) akurat: pastikan foto terang, tidak buram, teks lurus (tidak miring ekstrem), dan seluruh kolom terlihat utuh. Anda juga bisa mengunggah arsip KK/Akta/KTP/Foto langsung di profil siswa pada Buku Induk.';
  }

  // Backup, Restore, Kurikulum, Ekspor & Koneksi SIAKAD
  if (q.includes('backup') || q.includes('restore') || q.includes('ekspor') || q.includes('csv') || q.includes('excel') || q.includes('siakad') || q.includes('kurikulum') || q.includes('psb')) {
    return 'Seluruh data antara PSB Online, Buku Induk (/pendataan), SIAKAD (/siakad), dan Portal Wali (/wali) berbagi satu sumber data terpadu (localStorage & Supabase). Di /pendataan/siswa Anda dapat Ekspor Excel/CSV dan Cetak PDF; di /pendataan/psb-sync pendaftar PSB yang diterima dapat dimigrasi 1-klik menjadi santri aktif.';
  }

  // Muroja'ah rumah (Portal Wali)
  if (q.includes('muroja') || q.includes('rumah') || q.includes('panduan')) {
    if (st) {
      const plan = generateHomeMurojaahPlan(st);
      return `${plan.focusSummary}\n\nChecklist:\n• ${plan.murojaahChecklist.join('\n• ')}`;
    }
    return 'Di Portal Wali (/wali), SAWA AI otomatis menyusun Panduan Muroja\'ah & Pembiasaan Rumah berdasarkan materi hafalan (BB/MB) atau mapel di bawah KKM.';
  }

  // Cetak PDF A4
  if (q.includes('cetak') || q.includes('pdf') || q.includes('print')) {
    return 'Untuk mencetak E-Rapor A4, buka /siakad/rapor, pilih santri, lalu klik "Cetak Rapor A4". Pada dialog print browser, pilih ukuran kertas A4 dan aktifkan opsi "Background graphics" bila diperlukan. Kop ganda Yayasan Al Umm & SAWA ISC serta QR verifikasi otomatis tercetak rapi.';
  }

  // Filter pintar
  if (q.includes('filter')) {
    return 'Di /pendataan/siswa, ketik kalimat natural pada kotak pencarian, misalnya: "kelas 2 nilai di bawah 75", "TK B hafalan BSB", atau "data belum lengkap" untuk memfilter santri secara instan.';
  }

  return `SAWA Bot siap membantu untuk ${stName}! Anda dapat menanyakan tentang: kelengkapan Biodata & Wali, penilaian Hafalan (BB/MB/BSH/BSB) & Rubrik SD, narasi KUMER & P5, Laporan Pekanan/Bulanan & WhatsApp, Dokumentasi Foto/Video, Cetak PDF A4, atau integrasi Buku Induk ↔ SIAKAD ↔ Portal Wali.`;
}


export type SawaBotRole = 'wali' | 'siakad' | 'pendataan' | 'public';

export interface SawaBotRoleProfile {
  role: SawaBotRole;
  title: string;
  greeting: string;
  placeholder: string;
  quickPrompts: string[];
  applyLabel: string;
}

export function getSawaBotRoleProfile(pathname: string): SawaBotRoleProfile {
  const path = pathname || '/';

  if (path.startsWith('/wali')) {
    return {
      role: 'wali',
      title: 'SAWA Bot • Asisten Wali Santri',
      greeting:
        "Assalamu'alaikum Ayah & Bunda! Saya SAWA Bot, siap membantu memantau hafalan & kehadiran ananda, memberi panduan muroja'ah di rumah, serta membantu menyusun Refleksi Orang Tua.",
      placeholder:
        "Tanya perkembangan ananda, panduan muroja'ah, atau bantu tulis refleksi...",
      quickPrompts: [
        "Panduan muroja'ah di rumah",
        'Bantu tulis Refleksi Orang Tua',
        'Cek hafalan & kehadiran ananda'
      ],
      applyLabel: 'Terapkan ke Refleksi Orang Tua'
    };
  }

  if (
    path.startsWith('/siakad') ||
    path.startsWith('/guru') ||
    path.startsWith('/rapor')
  ) {
    return {
      role: 'siakad',
      title: 'SAWA Bot • Asisten Guru & SIAKAD',
      greeting:
        "Assalamu'alaikum Ustadz/Ustadzah! Saya SAWA Bot, siap membantu scan tabel nilai, merapikan narasi KUMER/P5, membuat laporan pekanan/bulanan, dan menyiapkan E-Rapor A4.",
      placeholder:
        'Scan foto/PDF nilai, rapikan narasi KUMER/P5, atau tanya fitur SIAKAD...',
      quickPrompts: [
        'Susun refleksi wali kelas',
        'Rapikan narasi KUMER / P5',
        'Cek kesiapan cetak E-Rapor A4'
      ],
      applyLabel: 'Terapkan ke Refleksi Rapor'
    };
  }

  if (
    path.startsWith('/pendataan') ||
    path.startsWith('/psb') ||
    path.startsWith('/buku-induk') ||
    path.startsWith('/admin')
  ) {
    return {
      role: 'pendataan',
      title: 'SAWA Bot • Asisten Pendataan & PSB',
      greeting:
        "Assalamu'alaikum Admin! Saya SAWA Bot, siap membantu pendataan santri baru, memindai foto/PDF Kartu Keluarga & akta, serta memeriksa kelengkapan Buku Induk & data wali.",
      placeholder:
        'Scan foto/PDF KK, cek kelengkapan NIK/NISN, atau tanya alur pendataan...',
      quickPrompts: [
        'Cek kelengkapan NIK & data wali',
        'Panduan scan foto KK / Akta',
        'Alur sinkron PSB ke Buku Induk'
      ],
      applyLabel: 'Terapkan ke Pendataan'
    };
  }

  return {
    role: 'public',
    title: 'SAWA Bot • Informasi SAWA ISC',
    greeting:
      "Assalamu'alaikum! Ada yang ingin ditanyakan seputar KB/TK/SD SAWA Islamic School atau pendaftaran santri baru?",
    placeholder:
      'Tanya program sekolah, syarat pendaftaran PSB, atau kontak SAWA ISC...',
    quickPrompts: [
      'Program KB, TK & SD SAWA ISC',
      'Syarat & alur pendaftaran PSB',
      'Lokasi & kontak sekolah'
    ],
    applyLabel: ''
  };
}
