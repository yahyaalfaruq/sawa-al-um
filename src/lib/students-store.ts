'use client';

import { RegistrationRecord } from './psb-config';
import { createSupabaseBrowserClient, isSupabaseConfigured } from './supabase/client';
import {
  getManagedSiakadAccounts,
  getSiakadRoleLabel,
  saveManagedSiakadAccounts
} from './siakad-rbac';
import {
  ClassRoomRecord,
  DOCUMENT_LABELS,
  DocumentType,
  JenjangPendidikan,
  MOCK_CLASSES,
  MOCK_MEDIA_LOGS,
  MOCK_PERIODIC_REPORTS,
  MOCK_STUDENTS,
  PeriodicReportRecord,
  PeriodicReportType,
  StudentDocumentItem,
  StudentMediaLog,
  StudentRecord
} from './students-mock';

const STORAGE_KEYS = {
  students: 'sawa_buku_induk_students_v5',
  classes: 'sawa_buku_induk_classes_v3',
  session: 'sawa_pendataan_operator_v1',
  periodicReports: 'sawa_siakad_periodic_reports_v1',
  mediaLogs: 'sawa_siakad_media_logs_v1'
};

export interface OperatorSession {
  mode: 'demo' | 'supabase';
  email: string;
  name: string;
  role: 'Admin' | 'Guru Mapel' | 'Operator TU' | 'Kepala Sekolah' | 'Wali Kelas';
  roleKey?: 'admin' | 'guru' | 'wali_kelas' | 'kepsek';
  assignedClass?: string;
  assignedSubjects?: string[];
  avatarUrl?: string;
  phone?: string;
  address?: string;
  loggedInAt: string;
}

export function getOperatorSession(): OperatorSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    return raw ? (JSON.parse(raw) as OperatorSession) : null;
  } catch {
    return null;
  }
}

export function enterDemoMode(
  role: OperatorSession['role'] = 'Operator TU',
  name = 'Ustadzah Aminah, S.Pd.',
  extra?: {
    roleKey?: OperatorSession['roleKey'];
    assignedClass?: string;
    assignedSubjects?: string[];
    email?: string;
  }
): OperatorSession {
  const inferredRoleKey: OperatorSession['roleKey'] =
    extra?.roleKey ||
    (role === 'Kepala Sekolah'
      ? 'kepsek'
      : role === 'Wali Kelas'
      ? 'wali_kelas'
      : role === 'Guru Mapel'
      ? 'guru'
      : 'admin');

  const session: OperatorSession = {
    mode: 'demo',
    email: extra?.email || 'operator@sawaisc.sch.id',
    name,
    role,
    roleKey: inferredRoleKey,
    assignedClass: extra?.assignedClass,
    assignedSubjects: extra?.assignedSubjects,
    loggedInAt: new Date().toISOString()
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    window.dispatchEvent(new CustomEvent('sawa-session-changed', { detail: session }));
  }
  return session;
}

export async function signInOperator(
  email: string,
  password: string
): Promise<{ session: OperatorSession | null; error: string | null }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { session: null, error: 'Email dan kata sandi wajib diisi.' };
  }

  if (isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    if (sb) {
      const { data, error } = await sb.auth.signInWithPassword({
        email: cleanEmail,
        password
      });
      if (error || !data.user) {
        return {
          session: null,
          error: error?.message || 'Gagal autentikasi Supabase. Periksa email & kata sandi.'
        };
      }
      const session: OperatorSession = {
        mode: 'supabase',
        email: data.user.email || cleanEmail,
        name:
          (data.user.user_metadata?.full_name as string | undefined) ||
          cleanEmail.split('@')[0],
        role:
          (data.user.user_metadata?.role as OperatorSession['role'] | undefined) ||
          'Operator TU',
        loggedInAt: new Date().toISOString()
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      }
      return { session, error: null };
    }
  }

  // Cek akun internal di Manajemen Akun (SIAKAD & Pendataan)
  if (typeof window !== 'undefined') {
    const accounts = getManagedSiakadAccounts();
    const matchedAcc = accounts.find(a => {
      const em = a.email.trim().toLowerCase();
      const uname = em.split('@')[0];
      return em === cleanEmail || uname === cleanEmail || a.name.trim().toLowerCase() === cleanEmail;
    });

    if (matchedAcc) {
      if (!matchedAcc.active) {
        return {
          session: null,
          error: 'Akun Anda sedang dinonaktifkan oleh Admin.'
        };
      }
      let customPass: string | undefined;
      try {
        const raw = localStorage.getItem(DEMO_PASSWORDS_KEY);
        const map: Record<string, string> = raw ? JSON.parse(raw) : {};
        customPass = map[matchedAcc.email.toLowerCase()] || map[matchedAcc.name];
      } catch {
        customPass = undefined;
      }

      const expectedPass = customPass || matchedAcc.password;
      if (expectedPass) {
        if (password !== expectedPass) {
          return {
            session: null,
            error: 'Kata sandi tidak sesuai untuk akun tersebut.'
          };
        }
      } else if (password !== 'sawa2026' && password.length < 4) {
        return {
          session: null,
          error: 'Kata sandi tidak valid (minimal 4 karakter atau gunakan sandi awal sawa2026).'
        };
      }

      const roleLabel = getSiakadRoleLabel(matchedAcc.roleKey) as OperatorSession['role'];
      const session: OperatorSession = {
        mode: 'demo',
        email: matchedAcc.email,
        name: matchedAcc.name,
        role: roleLabel,
        roleKey: matchedAcc.roleKey,
        assignedClass: matchedAcc.assignedClass,
        assignedSubjects: matchedAcc.assignedSubjects,
        phone: matchedAcc.phone,
        address: matchedAcc.address,
        avatarUrl: matchedAcc.avatarUrl,
        loggedInAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      window.dispatchEvent(new CustomEvent('sawa-session-changed', { detail: session }));
      return { session, error: null };
    }
  }

  // Fallback lokal saat .env Supabase belum dikonfigurasi
  if (password.length < 4) {
    return { session: null, error: 'Kata sandi minimal 4 karakter.' };
  }
  const session: OperatorSession = {
    mode: 'demo',
    email: cleanEmail,
    name: cleanEmail.includes('kepala') ? 'Sarah Yanuarsin' : 'Operator TU SAWA ISC',
    role: cleanEmail.includes('kepala') ? 'Kepala Sekolah' : 'Operator TU',
    roleKey: cleanEmail.includes('kepala') ? 'kepsek' : 'admin',
    loggedInAt: new Date().toISOString()
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  }
  return { session, error: null };
}

export async function signOutOperator(): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    await sb?.auth.signOut().catch(() => {});
  }
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.session);
  }
}

function readStudentsRaw(): StudentRecord[] {
  if (typeof window === 'undefined') return MOCK_STUDENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.students);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(MOCK_STUDENTS));
      return MOCK_STUDENTS;
    }
    const parsed = JSON.parse(raw) as StudentRecord[];
    return parsed.length ? parsed : MOCK_STUDENTS;
  } catch {
    return MOCK_STUDENTS;
  }
}

function writeStudentsRaw(rows: StudentRecord[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(rows));
}

export function listStudents(): StudentRecord[] {
  return [...readStudentsRaw()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getStudentById(id: string): StudentRecord | null {
  return readStudentsRaw().find(s => s.id === id) || null;
}

export function generateNextNis(jenjang: JenjangPendidikan, tahunMasuk = '2026'): string {
  const unitCode = jenjang === 'KB SAWA' ? '01' : jenjang === 'TK SAWA ISc' ? '03' : '02';
  const prefix = `${tahunMasuk}${unitCode}`;
  const allRows = readStudentsRaw();
  const existing = allRows
    .filter(s => s.nis.startsWith(prefix))
    .map(s => Number(s.nis.slice(prefix.length)) || 0);
  let nextSeq = (existing.length ? Math.max(...existing) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(3, '0')}`;
  while (allRows.some(s => s.nis === candidate)) {
    nextSeq += 1;
    candidate = `${prefix}${String(nextSeq).padStart(3, '0')}`;
  }
  return candidate;
}

export function upsertStudent(
  payload: Omit<StudentRecord, 'id' | 'updatedAt'> & { id?: string }
): StudentRecord {
  const rows = readStudentsRaw();
  const now = new Date().toISOString();
  const id = payload.id || `stu-${Date.now().toString(36)}`;
  const isExisting = rows.some(r => r.id === id);

  let finalNis = (payload.nis || '').trim();
  const nisCollision = rows.some(r => r.nis === finalNis && r.id !== id);
  if (!finalNis || (!isExisting && nisCollision) || nisCollision) {
    finalNis = generateNextNis(payload.jenjang, payload.tahunMasuk || '2026');
  }

  const record: StudentRecord = {
    ...payload,
    nis: finalNis,
    id,
    updatedAt: now
  };

  const idx = rows.findIndex(r => r.id === id);
  if (idx >= 0) {
    rows[idx] = record;
  } else {
    rows.unshift(record);
  }
  writeStudentsRaw(rows);

  // Sinkronisasi asinkron ke Supabase jika aktif dan login Supabase
  const session = getOperatorSession();
  if (session?.mode === 'supabase' && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    sb?.from('students')
      .upsert({
        nis: record.nis,
        nisn: record.nisn,
        nik: record.nik,
        no_kk: record.noKk,
        nama_lengkap: record.namaLengkap,
        nama_panggilan: record.namaPanggilan,
        tempat_lahir: record.tempatLahir,
        tanggal_lahir: record.tanggalLahir,
        jenis_kelamin: record.jenisKelamin,
        anak_ke: record.anakKe,
        jumlah_saudara: record.jumlahSaudara,
        rt_rw: record.rtRw,
        kelurahan: record.kelurahan,
        kecamatan: record.kecamatan,
        alamat_lengkap: record.alamatLengkap,
        nama_ayah: record.namaAyah,
        nik_ayah: record.nikAyah,
        pendidikan_ayah: record.pendidikanAyah,
        pekerjaan_ayah: record.pekerjaanAyah,
        penghasilan_ayah: record.penghasilanAyah,
        wa_ayah: record.waAyah,
        nama_ibu: record.namaIbu,
        nik_ibu: record.nikIbu,
        pendidikan_ibu: record.pendidikanIbu,
        pekerjaan_ibu: record.pekerjaanIbu,
        wa_ibu: record.waIbu,
        nama_wali: record.namaWali,
        hubungan_wali: record.hubunganWali,
        wa_wali: record.waWali,
        jenjang: record.jenjang,
        kelas_nama: record.kelasNama,
        tahun_masuk: record.tahunMasuk,
        asal_sekolah: record.asalSekolah,
        capaian_tahfidz: record.capaianTahfidz,
        catatan_tahfidz: record.catatanTahfidz,
        status: record.status,
        psb_reg_number: record.psbRegNumber || null
      })
      .then(() => {});
  }

  return record;
}

export function deleteStudent(id: string): void {
  const next = readStudentsRaw().filter(r => r.id !== id);
  writeStudentsRaw(next);
}

export function listClasses(): ClassRoomRecord[] {
  if (typeof window === 'undefined') return MOCK_CLASSES;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.classes);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.classes, JSON.stringify(MOCK_CLASSES));
      return MOCK_CLASSES;
    }
    return JSON.parse(raw) as ClassRoomRecord[];
  } catch {
    return MOCK_CLASSES;
  }
}

export function updateClassRoom(updated: ClassRoomRecord): ClassRoomRecord[] {
  const list = listClasses().map(c => (c.id === updated.id ? updated : c));
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.classes, JSON.stringify(list));
  }
  return list;
}

export function computeDocumentStatus(
  docs: Partial<Record<DocumentType, StudentDocumentItem>>
) {
  const keys: DocumentType[] = ['akta', 'kk', 'ktp', 'foto'];
  const uploaded = keys.filter(k => Boolean(docs[k]));
  const missingLabels = keys.filter(k => !docs[k]).map(k => DOCUMENT_LABELS[k]);
  return {
    uploadedCount: uploaded.length,
    totalCount: keys.length,
    isComplete: uploaded.length === keys.length,
    missingLabels
  };
}

export async function processDocumentFile(
  studentIdOrTemp: string,
  docType: DocumentType,
  file: File
): Promise<StudentDocumentItem> {
  const sizeKb = file.size >= 1024 * 1024
    ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
    : `${Math.max(1, Math.round(file.size / 1024))} KB`;

  let previewUrl = '';
  if (file.type.startsWith('image/')) {
    previewUrl = await new Promise<string>(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  const session = getOperatorSession();
  if (session?.mode === 'supabase' && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    if (sb) {
      const ext = file.name.split('.').pop() || 'bin';
      const storagePath = `${studentIdOrTemp}/${docType}-${Date.now()}.${ext}`;
      const { error } = await sb.storage
        .from('student-documents')
        .upload(storagePath, file, { upsert: true });
      if (!error) {
        const { data } = sb.storage.from('student-documents').getPublicUrl(storagePath);
        if (data?.publicUrl && !previewUrl) {
          previewUrl = data.publicUrl;
        }
      }
    }
  }

  return {
    docType,
    fileName: file.name,
    fileSize: sizeKb,
    mimeType: file.type || 'application/octet-stream',
    previewUrl,
    uploadedAt: new Date().toISOString()
  };
}

export function migratePsbToStudent(
  psb: RegistrationRecord,
  kelasNama?: string
): StudentRecord {
  const jenjang: JenjangPendidikan = psb.unitCode === 'TAUD' ? 'KB SAWA' : 'SD SAWA ISC';
  const assignedClass = kelasNama || (jenjang === 'KB SAWA' ? 'KB A' : 'Kelas 1');
  const jk: 'Laki-laki' | 'Perempuan' = psb.jenisKelamin.toLowerCase().includes('perempuan')
    ? 'Perempuan'
    : 'Laki-laki';

  const docs: Partial<Record<DocumentType, StudentDocumentItem>> = {};
  (['akta', 'kk', 'ktp', 'foto'] as DocumentType[]).forEach(k => {
    const f = psb.files?.[k];
    if (f) {
      docs[k] = {
        docType: k,
        fileName: f.name,
        fileSize: f.size || '-',
        mimeType: f.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
        previewUrl: f.preview || '',
        uploadedAt: new Date().toISOString()
      };
    }
  });

  return upsertStudent({
    nis: generateNextNis(jenjang, '2026'),
    nisn: '',
    nik: psb.nikSantri.replace(/\D/g, '').padEnd(16, '0').slice(0, 16),
    noKk: psb.noKk.replace(/\D/g, '').padEnd(16, '0').slice(0, 16),
    namaLengkap: psb.namaSantri,
    namaPanggilan: psb.namaSantri.split(' ')[0] || psb.namaSantri,
    tempatLahir: psb.tempatLahir || 'Tanjung',
    tanggalLahir: psb.tanggalLahir || '2020-01-01',
    jenisKelamin: jk,
    anakKe: 1,
    jumlahSaudara: 1,
    rtRw: '-',
    kelurahan: '-',
    kecamatan: psb.kecamatan || 'Murung Pudak',
    alamatLengkap: psb.alamatDomisili || '-',
    namaAyah: psb.namaAyah || '-',
    nikAyah: '',
    pendidikanAyah: '-',
    pekerjaanAyah: psb.pekerjaanOrtu || '-',
    penghasilanAyah: '-',
    waAyah: psb.noWa || '-',
    namaIbu: psb.namaIbu || '-',
    nikIbu: '',
    pendidikanIbu: '-',
    pekerjaanIbu: '-',
    waIbu: psb.noWa || '-',
    namaWali: '',
    hubunganWali: '',
    waWali: '',
    jenjang,
    kelasNama: assignedClass,
    fase: jenjang === 'KB SAWA' ? 'PAUD / Fondasi' : 'Fase A',
    waliKelas: jenjang === 'KB SAWA' ? 'Ustadzah Norhalimah, S.Pd.' : 'Tri Puspitasari / Ananda Rizka',
    tinggiBadan: '-',
    beratBadan: '-',
    absensi: { sakit: 0, izin: 0, alpha: 0 },
    tahunMasuk: '2026',
    asalSekolah: psb.asalSekolah || '-',
    capaianTahfidz: psb.hafalanTerakhir || '-',
    catatanTahfidz: `Dimigrasi dari PSB (${psb.regNumber}).`,
    semesterLabel: 'Sem. Ganjil 2026/2027',
    grades: [],
    teacherReflection: '',
    status: 'Aktif',
    psbRegNumber: psb.regNumber,
    documents: docs
  });
}

function escapeXml(val: string | number): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportStudentsToCsv(rows: StudentRecord[], filenamePrefix = 'buku-induk-sawa') {
  const headers = [
    'No',
    'NIS',
    'NISN',
    'NIK',
    'No. KK',
    'Nama Lengkap',
    'Panggilan',
    'L/P',
    'Tempat Lahir',
    'Tanggal Lahir',
    'Tinggi Badan',
    'Berat Badan',
    'Jenjang',
    'Kelas',
    'Fase',
    'Wali Kelas',
    'Tahun Masuk',
    'Status',
    'Sakit',
    'Izin',
    'Alpha',
    'Kecamatan',
    'Alamat Lengkap',
    'Nama Ayah',
    'WA Ayah',
    'Nama Ibu',
    'WA Ibu',
    'Capaian Tahfidz',
    'Status Berkas'
  ];

  const colWidths = [
    36, 85, 85, 115, 115, 175, 85, 40, 120, 85, 75, 70, 90, 70, 60, 145, 70, 85, 45, 45, 45, 105, 220, 160, 95, 160, 95, 260, 110
  ];

  const headerCells = headers
    .map(
      h =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
    )
    .join('');

  const dataRowsXml = rows
    .map((s, idx) => {
      const docInfo = computeDocumentStatus(s.documents);
      const cells: { v: string | number; type: 'String' | 'Number' }[] = [
        { v: idx + 1, type: 'Number' },
        { v: s.nis, type: 'String' },
        { v: s.nisn || '-', type: 'String' },
        { v: s.nik || '-', type: 'String' },
        { v: s.noKk || '-', type: 'String' },
        { v: s.namaLengkap, type: 'String' },
        { v: s.namaPanggilan || '-', type: 'String' },
        { v: s.jenisKelamin === 'Laki-laki' ? 'L' : 'P', type: 'String' },
        { v: s.tempatLahir || '-', type: 'String' },
        { v: s.tanggalLahir || '-', type: 'String' },
        { v: s.tinggiBadan || '-', type: 'String' },
        { v: s.beratBadan || '-', type: 'String' },
        { v: s.jenjang, type: 'String' },
        { v: s.kelasNama, type: 'String' },
        { v: s.fase || 'Fase A', type: 'String' },
        { v: s.waliKelas || '-', type: 'String' },
        { v: s.tahunMasuk || '-', type: 'String' },
        { v: s.status, type: 'String' },
        { v: s.absensi?.sakit ?? 0, type: 'Number' },
        { v: s.absensi?.izin ?? 0, type: 'Number' },
        { v: s.absensi?.alpha ?? 0, type: 'Number' },
        { v: s.kecamatan || '-', type: 'String' },
        { v: s.alamatLengkap || '-', type: 'String' },
        { v: s.namaAyah || '-', type: 'String' },
        { v: s.waAyah || '-', type: 'String' },
        { v: s.namaIbu || '-', type: 'String' },
        { v: s.waIbu || '-', type: 'String' },
        { v: s.capaianTahfidz || '-', type: 'String' },
        {
          v: docInfo.isComplete
            ? `Lengkap (${docInfo.uploadedCount}/4)`
            : `Belum Lengkap (${docInfo.uploadedCount}/4)`,
          type: 'String'
        }
      ];
      const styleId = idx % 2 === 1 ? 'CellAlt' : 'Cell';
      return `<Row ss:AutoFitHeight="1">${cells
        .map(
          c =>
            `<Cell ss:StyleID="${styleId}"><Data ss:Type="${c.type}">${escapeXml(
              c.v
            )}</Data></Cell>`
        )
        .join('')}</Row>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Title">
   <Font ss:FontName="Calibri" ss:Size="13" ss:Bold="1" ss:Color="#065F46"/>
  </Style>
  <Style ss:ID="Subtitle">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#475569"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#065F46" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#047857"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#047857"/>
   </Borders>
  </Style>
  <Style ss:ID="Cell">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
   <Alignment ss:Vertical="Center" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
   </Borders>
  </Style>
  <Style ss:ID="CellAlt">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
   <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
   </Borders>
  </Style>
 </Styles>
 <Worksheet ss:Name="Buku Induk Siswa">
  <Table>
   ${colWidths.map(w => `<Column ss:AutoFitWidth="0" ss:Width="${w}"/>`).join('\n   ')}
   <Row ss:Height="22">
    <Cell ss:MergeAcross="${headers.length - 1}" ss:StyleID="Title"><Data ss:Type="String">BUKU INDUK DIGITAL SISWA - SD SAWA ISLAMIC SCHOOL (SAWA ISC)</Data></Cell>
   </Row>
   <Row ss:Height="18">
    <Cell ss:MergeAcross="${headers.length - 1}" ss:StyleID="Subtitle"><Data ss:Type="String">Yayasan Al Umm Tabalong • Kabupaten Tabalong, Kalimantan Selatan • T.A. 2026/2027 (Total: ${rows.length} Siswa)</Data></Cell>
   </Row>
   <Row ss:Height="26">
    ${headerCells}
   </Row>
   ${dataRowsXml}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob(['\uFEFF' + xml], {
    type: 'application/vnd.ms-excel;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCsvWithBom(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCsv).join(','),
    ...rows.map(row => row.map(escapeCsv).join(','))
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvLines], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


export function getStudentByIdOrNis(idOrNis: string): StudentRecord | null {
  const key = decodeURIComponent(idOrNis).trim();
  return (
    listStudents().find(s => s.id === key || s.nis === key) || null
  );
}

// ============================================================================
// Laporan Pekanan & Bulanan (Periodic Reports)
// ============================================================================

function readPeriodicReportsRaw(): PeriodicReportRecord[] {
  if (typeof window === 'undefined') return MOCK_PERIODIC_REPORTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.periodicReports);
    if (!raw) {
      localStorage.setItem(
        STORAGE_KEYS.periodicReports,
        JSON.stringify(MOCK_PERIODIC_REPORTS)
      );
      return MOCK_PERIODIC_REPORTS;
    }
    const parsed = JSON.parse(raw) as PeriodicReportRecord[];
    return Array.isArray(parsed) ? parsed : MOCK_PERIODIC_REPORTS;
  } catch {
    return MOCK_PERIODIC_REPORTS;
  }
}

function writePeriodicReportsRaw(rows: PeriodicReportRecord[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.periodicReports, JSON.stringify(rows));
}

export function listPeriodicReports(
  studentId?: string,
  type?: PeriodicReportType
): PeriodicReportRecord[] {
  return readPeriodicReportsRaw()
    .filter(r => (!studentId || r.studentId === studentId || r.nis === studentId))
    .filter(r => (!type || r.type === type))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function upsertPeriodicReport(
  payload: Omit<PeriodicReportRecord, 'id' | 'createdAt'> & { id?: string }
): PeriodicReportRecord {
  const rows = readPeriodicReportsRaw();
  const now = new Date().toISOString();
  const id = payload.id || `rep-${Date.now().toString(36)}`;
  const record: PeriodicReportRecord = {
    ...payload,
    id,
    createdAt: now
  };

  const idx = rows.findIndex(r => r.id === id);
  if (idx >= 0) {
    rows[idx] = record;
  } else {
    rows.unshift(record);
  }
  writePeriodicReportsRaw(rows);

  const session = getOperatorSession();
  if (session?.mode === 'supabase' && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    sb?.from('periodic_reports')
      .upsert({
        student_nis: record.nis,
        report_type: record.type,
        period_label: record.periodLabel,
        report_date: record.date,
        ibadah_adab: record.ibadahAdab,
        tahfidz_iqro_progress: record.tahfidzIqroProgress,
        teacher_note: record.teacherNote,
        character_highlight: record.characterHighlight || '',
        monthly_avg_score: record.monthlyAvgScore ?? null,
        monthly_attendance: record.monthlyAttendance ?? null,
        author_name: record.authorName
      })
      .then(() => {});
  }

  return record;
}

export function deletePeriodicReport(id: string): void {
  const next = readPeriodicReportsRaw().filter(r => r.id !== id);
  writePeriodicReportsRaw(next);
}

// ============================================================================
// Galeri Foto & Video Perkembangan Pribadi (Student Media Logs)
// ============================================================================

function readMediaLogsRaw(): StudentMediaLog[] {
  if (typeof window === 'undefined') return MOCK_MEDIA_LOGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.mediaLogs);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.mediaLogs, JSON.stringify(MOCK_MEDIA_LOGS));
      return MOCK_MEDIA_LOGS;
    }
    const parsed = JSON.parse(raw) as StudentMediaLog[];
    return Array.isArray(parsed) ? parsed : MOCK_MEDIA_LOGS;
  } catch {
    return MOCK_MEDIA_LOGS;
  }
}

function writeMediaLogsRaw(rows: StudentMediaLog[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.mediaLogs, JSON.stringify(rows));
}

export function listStudentMediaLogs(studentIdOrNis?: string): StudentMediaLog[] {
  return readMediaLogsRaw()
    .filter(
      m =>
        !studentIdOrNis ||
        m.studentId === studentIdOrNis ||
        m.nis === studentIdOrNis
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function addStudentMediaLog(
  payload: Omit<StudentMediaLog, 'id' | 'createdAt'>
): StudentMediaLog {
  const rows = readMediaLogsRaw();
  const record: StudentMediaLog = {
    ...payload,
    id: `med-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString()
  };
  rows.unshift(record);
  writeMediaLogsRaw(rows);

  const session = getOperatorSession();
  if (session?.mode === 'supabase' && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    sb?.from('student_media_logs')
      .insert({
        student_nis: record.nis,
        media_kind: record.kind,
        title: record.title,
        activity_date: record.date,
        category: record.category,
        media_url: record.mediaUrl,
        observation: record.observation,
        author_name: record.authorName
      })
      .then(() => {});
  }

  return record;
}

export function deleteStudentMediaLog(id: string): void {
  const next = readMediaLogsRaw().filter(m => m.id !== id);
  writeMediaLogsRaw(next);
}

export async function uploadDevelopmentPhoto(
  studentNis: string,
  file: File
): Promise<{ url: string; error: string | null }> {
  if (!file.type.startsWith('image/')) {
    return { url: '', error: 'Hanya file gambar (JPG, PNG, WEBP) yang diizinkan.' };
  }
  if (file.size > 3 * 1024 * 1024) {
    return { url: '', error: 'Ukuran foto maksimal 3 MB.' };
  }

  const session = getOperatorSession();
  if (session?.mode === 'supabase' && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    if (sb) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${studentNis}/${Date.now()}.${ext}`;
      const { error } = await sb.storage
        .from('student-media')
        .upload(path, file, { upsert: true });
      if (!error) {
        const { data } = sb.storage.from('student-media').getPublicUrl(path);
        if (data?.publicUrl) {
          return { url: data.publicUrl, error: null };
        }
      }
    }
  }

  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({ url: String(reader.result || ''), error: null });
    };
    reader.onerror = () => {
      resolve({ url: '', error: 'Gagal membaca file foto.' });
    };
    reader.readAsDataURL(file);
  });
}


// ============================================================================
// Portal & Login Wali Santri (Strict Data Isolation)
// ============================================================================

const WALI_SESSION_KEY = 'sawa_wali_session_v1';

export interface WaliSession {
  mode: 'demo' | 'auth';
  identifier: string;
  parentName: string;
  emailWali?: string;
  studentIds: string[];
  activeStudentId: string;
  avatarUrl?: string;
  phone?: string;
  address?: string;
  loggedInAt: string;
}

export async function updateOperatorProfile(patch: {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
}): Promise<{ session: OperatorSession | null; error: string | null }> {
  const current = getOperatorSession();
  if (!current) return { session: null, error: 'Sesi tidak ditemukan.' };
  const next: OperatorSession = {
    ...current,
    name: patch.name !== undefined ? patch.name.trim() || current.name : current.name,
    email: patch.email !== undefined ? patch.email.trim() || current.email : current.email,
    phone: patch.phone !== undefined ? patch.phone.trim() : current.phone,
    address: patch.address !== undefined ? patch.address.trim() : current.address,
    avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl : current.avatarUrl
  };

  if (current.mode === 'supabase' && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    if (sb) {
      await sb.auth
        .updateUser({
          data: {
            full_name: next.name,
            phone: next.phone,
            address: next.address,
            avatar_url: next.avatarUrl
          }
        })
        .catch(() => {});
    }
  }

  if (typeof window !== 'undefined') {
    // Sinkronkan perubahan Bio Data ke daftar Manajemen Akun agar permanen saat login ulang
    const accounts = getManagedSiakadAccounts();
    const updatedAccounts = accounts.map(a => {
      const sameEmail = a.email.toLowerCase() === current.email.toLowerCase();
      const sameName = a.name.toLowerCase() === current.name.toLowerCase();
      if (!sameEmail && !sameName) return a;
      return {
        ...a,
        name: next.name,
        email: next.email.toLowerCase(),
        phone: next.phone,
        address: next.address,
        avatarUrl: next.avatarUrl
      };
    });
    saveManagedSiakadAccounts(updatedAccounts);

    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('sawa-session-changed', { detail: next }));
  }
  return { session: next, error: null };
}

export function updateWaliProfile(patch: {
  parentName?: string;
  identifier?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  namaAyah?: string;
  waAyah?: string;
  namaIbu?: string;
  waIbu?: string;
  emailWali?: string;
}): WaliSession | null {
  const current = getWaliSession();
  if (!current) return null;

  const ayah = patch.namaAyah?.trim();
  const ibu = patch.namaIbu?.trim();
  const derivedParentName =
    ayah && ibu
      ? `${ayah} & ${ibu}`
      : ayah || ibu || patch.parentName?.trim() || current.parentName;

  const next: WaliSession = {
    ...current,
    parentName: derivedParentName,
    identifier:
      patch.emailWali?.trim() ||
      patch.waAyah?.trim() ||
      patch.waIbu?.trim() ||
      (patch.identifier !== undefined
        ? patch.identifier.trim() || current.identifier
        : current.identifier),
    emailWali:
      patch.emailWali !== undefined ? patch.emailWali.trim().toLowerCase() : current.emailWali,
    phone:
      patch.waAyah !== undefined
        ? patch.waAyah.trim()
        : patch.phone !== undefined
        ? patch.phone.trim()
        : current.phone,
    address: patch.address !== undefined ? patch.address.trim() : current.address,
    avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl : current.avatarUrl
  };

  if (typeof window !== 'undefined') {
    const rows = readStudentsRaw();
    let changed = false;
    const updatedRows = rows.map(s => {
      if (!current.studentIds.includes(s.id)) return s;
      changed = true;
      return {
        ...s,
        ...(patch.namaAyah !== undefined ? { namaAyah: patch.namaAyah.trim() } : {}),
        ...(patch.waAyah !== undefined ? { waAyah: patch.waAyah.trim() } : {}),
        ...(patch.namaIbu !== undefined ? { namaIbu: patch.namaIbu.trim() } : {}),
        ...(patch.waIbu !== undefined ? { waIbu: patch.waIbu.trim() } : {}),
        ...(patch.emailWali !== undefined
          ? { emailWali: patch.emailWali.trim().toLowerCase() }
          : {}),
        ...(patch.address !== undefined ? { alamatLengkap: patch.address.trim() } : {}),
        updatedAt: new Date().toISOString()
      };
    });
    if (changed) {
      writeStudentsRaw(updatedRows);
    }
    localStorage.setItem(WALI_SESSION_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('sawa-wali-session-changed', { detail: next }));
  }
  return next;
}

const DEMO_PASSWORDS_KEY = 'sawa_demo_passwords_v1';

export async function updateAccountPassword(
  accountKey: string,
  useSupabase: boolean,
  oldPassword: string,
  newPassword: string,
  extraKeys: string[] = []
): Promise<{ ok: boolean; error: string | null }> {
  if (!oldPassword || newPassword.length < 6) {
    return {
      ok: false,
      error: 'Sandi lama wajib diisi dan sandi baru minimal 6 karakter.'
    };
  }

  if (useSupabase && isSupabaseConfigured()) {
    const sb = createSupabaseBrowserClient();
    if (sb) {
      const { error } = await sb.auth.updateUser({ password: newPassword });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true, error: null };
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(DEMO_PASSWORDS_KEY);
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      const allKeys = Array.from(
        new Set([accountKey, ...extraKeys].map(k => k.trim().toLowerCase()).filter(Boolean))
      );
      const existingSaved = allKeys.map(k => map[k] || map[accountKey]).find(Boolean);
      if (existingSaved && existingSaved !== oldPassword) {
        return { ok: false, error: 'Sandi lama tidak sesuai.' };
      }
      for (const k of allKeys) {
        map[k] = newPassword;
      }
      if (accountKey) map[accountKey] = newPassword;
      localStorage.setItem(DEMO_PASSWORDS_KEY, JSON.stringify(map));
    } catch {
      return { ok: false, error: 'Gagal menyimpan kata sandi lokal.' };
    }
  }
  return { ok: true, error: null };
}

function normalizePhoneOrId(val: string): string {
  const trimmed = val.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('62')) return `0${digits.slice(2)}`;
  return digits || trimmed;
}

export function getWaliSession(): WaliSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(WALI_SESSION_KEY);
    return raw ? (JSON.parse(raw) as WaliSession) : null;
  } catch {
    return null;
  }
}

export function setActiveWaliStudent(studentId: string): WaliSession | null {
  const session = getWaliSession();
  if (!session || !session.studentIds.includes(studentId)) return session;
  const updated: WaliSession = { ...session, activeStudentId: studentId };
  if (typeof window !== 'undefined') {
    localStorage.setItem(WALI_SESSION_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function signInWali(
  identifier: string,
  pinOrDob: string
): { session: WaliSession | null; error: string | null } {
  const trimmed = identifier.trim();
  const cleanPin = pinOrDob.trim();
  if (!trimmed || !cleanPin) {
    return {
      session: null,
      error: 'Email / No. WhatsApp / NIS dan PIN / Tanggal Lahir wajib diisi.'
    };
  }

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  const cleanPhone = normalizePhoneOrId(trimmed);
  const allStudents = readStudentsRaw();

  const directMatches = allStudents.filter(s => {
    if (isEmail) {
      return Boolean(s.emailWali && s.emailWali.trim().toLowerCase() === trimmed.toLowerCase());
    }
    const nisMatch = s.nis === trimmed;
    const waMatch =
      Boolean(cleanPhone) &&
      (normalizePhoneOrId(s.waAyah || '') === cleanPhone ||
        normalizePhoneOrId(s.waIbu || '') === cleanPhone ||
        normalizePhoneOrId(s.waWali || '') === cleanPhone);
    return nisMatch || waMatch;
  });

  if (directMatches.length === 0) {
    return {
      session: null,
      error: 'Email, No. WhatsApp, atau NIS tidak ditemukan pada data santri aktif.'
    };
  }

  // Kumpulkan seluruh anak dalam 1 akun keluarga (berdasarkan KK, emailWali, atau WA Ayah/Ibu)
  const seed = directMatches[0];
  const seedEmail = seed.emailWali?.trim().toLowerCase();
  const seedWaAyah = normalizePhoneOrId(seed.waAyah || '');
  const seedWaIbu = normalizePhoneOrId(seed.waIbu || '');
  const matchedStudents = allStudents.filter(s => {
    if (directMatches.some(d => d.id === s.id)) return true;
    if (seed.noKk && s.noKk && s.noKk === seed.noKk) return true;
    if (seedEmail && s.emailWali?.trim().toLowerCase() === seedEmail) return true;
    if (seedWaAyah && normalizePhoneOrId(s.waAyah || '') === seedWaAyah) return true;
    if (seedWaIbu && normalizePhoneOrId(s.waIbu || '') === seedWaIbu) return true;
    return false;
  });

  // Cek custom password jika pernah diubah di Pengaturan Profil (Keamanan Sandi)
  let savedCustomPass: string | undefined;
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(DEMO_PASSWORDS_KEY);
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      const keysToCheck = [
        trimmed.toLowerCase(),
        cleanPhone,
        seedEmail || '',
        seed.nis,
        normalizePhoneOrId(seed.waAyah || ''),
        normalizePhoneOrId(seed.waIbu || '')
      ].filter(Boolean);
      savedCustomPass = keysToCheck.map(k => map[k]).find(Boolean);
    } catch {
      savedCustomPass = undefined;
    }
  }

  // Jika sandi sudah diubah di Pengaturan Profil, wajib pakai sandi baru;
  // jika belum diubah, gunakan tanggal lahir (DDMMYYYY / YYYY-MM-DD), sawa2026 (jika TTL kosong), atau 123456.
  const pinValid = savedCustomPass
    ? cleanPin === savedCustomPass
    : matchedStudents.some(s => {
        const dobIso = (s.tanggalLahir || '').trim();
        if (!dobIso) {
          return cleanPin === 'sawa2026' || cleanPin === '123456';
        }
        const [y, m, d] = dobIso.split('-');
        const dobCompact = d && m && y ? `${d}${m}${y}` : '';
        return (
          cleanPin === dobIso ||
          cleanPin === dobCompact ||
          cleanPin === 'sawa2026' ||
          cleanPin === '123456'
        );
      });

  if (!pinValid) {
    return {
      session: null,
      error: 'PIN atau Tanggal Lahir tidak sesuai. Gunakan format YYYY-MM-DD / DDMMYYYY atau PIN demo 123456.'
    };
  }

  const parentLabel =
    seed.namaAyah && seed.namaIbu
      ? `${seed.namaAyah} & ${seed.namaIbu}`
      : seed.namaAyah || seed.namaIbu || seed.namaWali || 'Wali Santri';

  const session: WaliSession = {
    mode: 'auth',
    identifier: isEmail ? trimmed.toLowerCase() : cleanPhone || trimmed,
    parentName: parentLabel,
    emailWali: seed.emailWali,
    phone: seed.waAyah || seed.waIbu || seed.waWali,
    address: seed.alamatLengkap,
    studentIds: matchedStudents.map(s => s.id),
    activeStudentId: seed.id,
    loggedInAt: new Date().toISOString()
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(WALI_SESSION_KEY, JSON.stringify(session));
  }
  return { session, error: null };
}

export function enterWaliDemoMode(preset: 'sd' | 'tk' | 'multi' = 'sd'): WaliSession {
  const all = readStudentsRaw();
  const sdStudent = all.find(s => s.nis === '2526071001') || all[0];
  const tkStudent = all.find(s => s.nis === '2526071019') || all[all.length - 1];

  let selected: StudentRecord[] = [];
  let parentName = 'Wali Santri';

  if (preset === 'tk' && tkStudent) {
    selected = [tkStudent];
    parentName = `${tkStudent.namaAyah} & ${tkStudent.namaIbu}`;
  } else if (preset === 'multi' && sdStudent && tkStudent) {
    selected = [sdStudent, tkStudent];
    parentName = 'Keluarga Wali Santri (KB/TK & SD)';
  } else if (sdStudent) {
    selected = [sdStudent];
    parentName = sdStudent.namaAyah || 'Wali Santri SD';
  }

  const session: WaliSession = {
    mode: 'demo',
    identifier: selected[0]?.nis || '',
    parentName,
    studentIds: selected.map(s => s.id),
    activeStudentId: selected[0]?.id || '',
    loggedInAt: new Date().toISOString()
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(WALI_SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function signOutWali(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(WALI_SESSION_KEY);
  }
}

export function getWaliAuthorizedStudents(session: WaliSession | null): StudentRecord[] {
  if (!session) return [];
  const allowed = new Set(session.studentIds);
  return readStudentsRaw().filter(s => allowed.has(s.id));
}
