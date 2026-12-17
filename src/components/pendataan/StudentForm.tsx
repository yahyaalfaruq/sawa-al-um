'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  FileUp,
  Plus,
  Save,
  Trash2,
  User,
  Users
} from 'lucide-react';
import {
  ClassRoomRecord,
  DOCUMENT_LABELS,
  DocumentType,
  getGradePredicate,
  JenjangPendidikan,
  SD_SAWA_SUBJECTS,
  StudentDocumentItem,
  StudentGradeItem,
  StudentRecord,
  StudentStatus,
  TABALONG_DISTRICTS
} from '@/lib/students-mock';
import {
  generateNextNis,
  listClasses,
  processDocumentFile,
  upsertStudent
} from '@/lib/students-store';

type FormTab = 1 | 2 | 3 | 4 | 5;

export function StudentForm({ initialStudent }: { initialStudent?: StudentRecord | null }) {
  const router = useRouter();
  const isEdit = Boolean(initialStudent);

  const [tab, setTab] = useState<FormTab>(1);
  const [classes, setClasses] = useState<ClassRoomRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    nis: initialStudent?.nis || '',
    nisn: initialStudent?.nisn || '',
    nik: initialStudent?.nik || '',
    noKk: initialStudent?.noKk || '',
    namaLengkap: initialStudent?.namaLengkap || '',
    namaPanggilan: initialStudent?.namaPanggilan || '',
    tempatLahir: initialStudent?.tempatLahir || 'Tanjung',
    tanggalLahir: initialStudent?.tanggalLahir || '',
    jenisKelamin: (initialStudent?.jenisKelamin || 'Laki-laki') as 'Laki-laki' | 'Perempuan',
    anakKe: initialStudent?.anakKe || 1,
    jumlahSaudara: initialStudent?.jumlahSaudara || 1,
    rtRw: initialStudent?.rtRw || '',
    kelurahan: initialStudent?.kelurahan || '',
    kecamatan: initialStudent?.kecamatan || 'Murung Pudak',
    alamatLengkap: initialStudent?.alamatLengkap || '',
    tinggiBadan: initialStudent?.tinggiBadan || '',
    beratBadan: initialStudent?.beratBadan || '',
    sakit: initialStudent?.absensi?.sakit ?? 0,
    izin: initialStudent?.absensi?.izin ?? 0,
    alpha: initialStudent?.absensi?.alpha ?? 0,

    namaAyah: initialStudent?.namaAyah || '',
    nikAyah: initialStudent?.nikAyah || '',
    pendidikanAyah: initialStudent?.pendidikanAyah || 'S1',
    pekerjaanAyah: initialStudent?.pekerjaanAyah || '',
    penghasilanAyah: initialStudent?.penghasilanAyah || 'Rp 5.000.000 - Rp 7.500.000',
    waAyah: initialStudent?.waAyah || '',

    namaIbu: initialStudent?.namaIbu || '',
    nikIbu: initialStudent?.nikIbu || '',
    pendidikanIbu: initialStudent?.pendidikanIbu || 'S1',
    pekerjaanIbu: initialStudent?.pekerjaanIbu || '',
    waIbu: initialStudent?.waIbu || '',

    namaWali: initialStudent?.namaWali || '',
    hubunganWali: initialStudent?.hubunganWali || '',
    waWali: initialStudent?.waWali || '',
    emailWali: initialStudent?.emailWali || '',

    jenjang: (initialStudent?.jenjang || 'SD SAWA ISC') as JenjangPendidikan,
    kelasNama: initialStudent?.kelasNama || 'Kelas 2',
    fase: initialStudent?.fase || 'Fase A',
    waliKelas: initialStudent?.waliKelas || 'Irmawati, S.Pd',
    tahunMasuk: initialStudent?.tahunMasuk || '2026',
    asalSekolah: initialStudent?.asalSekolah || '',
    capaianTahfidz: initialStudent?.capaianTahfidz || '',
    catatanTahfidz: initialStudent?.catatanTahfidz || '',
    semesterLabel: initialStudent?.semesterLabel || 'Sem. Ganjil 2026/2027',
    teacherReflection: initialStudent?.teacherReflection || '',
    status: (initialStudent?.status || 'Aktif') as StudentStatus
  });

  const [grades, setGrades] = useState<StudentGradeItem[]>(
    initialStudent?.grades?.length
      ? initialStudent.grades
      : SD_SAWA_SUBJECTS.map(subject => ({ subject, score: 80 }))
  );

  const [documents, setDocuments] = useState<Partial<Record<DocumentType, StudentDocumentItem>>>(
    initialStudent?.documents || {}
  );

  useEffect(() => {
    setClasses(listClasses());
    if (!initialStudent && !form.nis) {
      setForm(prev => ({ ...prev, nis: generateNextNis(prev.jenjang, prev.tahunMasuk) }));
    }
  }, [initialStudent]);

  const availableClasses = useMemo(
    () => classes.filter(c => c.jenjang === form.jenjang),
    [classes, form.jenjang]
  );

  const handleJenjangChange = (nextJenjang: JenjangPendidikan) => {
    const firstClassObj = classes.find(c => c.jenjang === nextJenjang);
    const firstClass =
      firstClassObj?.name ||
      (nextJenjang === 'KB SAWA'
        ? 'KB A'
        : nextJenjang === 'TK SAWA ISc'
          ? 'TK B "Jabal Qubais"'
          : 'Kelas 1');
    setForm(prev => ({
      ...prev,
      jenjang: nextJenjang,
      kelasNama: firstClass,
      waliKelas: firstClassObj?.waliKelas || prev.waliKelas,
      fase: nextJenjang === 'SD SAWA ISC' ? 'Fase A' : 'PAUD / Fondasi',
      nis: isEdit ? prev.nis : generateNextNis(nextJenjang, prev.tahunMasuk)
    }));
  };

  const handleFileUpload = async (docType: DocumentType, file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran berkas maksimal 5 MB.');
      return;
    }
    setErrorMsg('');
    const item = await processDocumentFile(initialStudent?.id || form.nis || 'temp', docType, file);
    setDocuments(prev => ({ ...prev, [docType]: item }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.namaLengkap.trim() || !form.nis.trim()) {
      setErrorMsg('NIS dan Nama Lengkap siswa wajib diisi pada Tab 1.');
      setTab(1);
      return;
    }
    if (form.nik.replace(/\D/g, '').length !== 16) {
      setErrorMsg('NIK siswa harus terdiri dari 16 digit angka (Tab 1).');
      setTab(1);
      return;
    }
    if (!form.namaAyah.trim() || !form.namaIbu.trim()) {
      setErrorMsg('Nama Ayah dan Nama Ibu wajib diisi pada Tab 2.');
      setTab(2);
      return;
    }

    setSaving(true);
    const saved = upsertStudent({
      id: initialStudent?.id,
      ...form,
      emailWali: form.emailWali.trim().toLowerCase(),
      absensi: {
        sakit: Number(form.sakit) || 0,
        izin: Number(form.izin) || 0,
        alpha: Number(form.alpha) || 0
      },
      nik: form.nik.replace(/\D/g, ''),
      noKk: form.noKk.replace(/\D/g, '').padEnd(16, '0').slice(0, 16),
      psbRegNumber: initialStudent?.psbRegNumber,
      grades: grades.filter(g => g.subject.trim()),
      documents
    });
    setSaving(false);
    router.push(`/pendataan/siswa/${saved.id}`);
  };

  const tabs: { id: FormTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 1, label: '1. Identitas', icon: User },
    { id: 2, label: '2. Ortu & Wali', icon: Users },
    { id: 3, label: '3. Akademik', icon: BookOpen },
    { id: 4, label: '4. Nilai Rapor', icon: Award },
    { id: 5, label: '5. Berkas', icon: FileUp }
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/pendataan/siswa"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Daftar Siswa</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? `Edit Biodata: ${initialStudent?.namaLengkap}` : 'Tambah Siswa Baru ke Buku Induk'}
          </h1>
        </div>
      </div>

      {/* 5 Tabs Navigation */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-5 border-b border-slate-200 bg-slate-50" role="tablist">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                  active
                    ? 'border-[#065F46] bg-white text-[#065F46]'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm font-medium text-rose-700" role="alert">
              {errorMsg}
            </div>
          )}

          {/* TAB 1 */}
          {tab === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="f-nis" className="block text-xs font-semibold text-slate-700 mb-1">
                    NIS <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="f-nis"
                    type="text"
                    required
                    value={form.nis}
                    onChange={e => setForm(p => ({ ...p, nis: e.target.value }))}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-nisn" className="block text-xs font-semibold text-slate-700 mb-1">
                    NISN
                  </label>
                  <input
                    id="f-nisn"
                    type="text"
                    value={form.nisn}
                    onChange={e => setForm(p => ({ ...p, nisn: e.target.value }))}
                    placeholder="10 digit NISN (opsional)"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-nik" className="block text-xs font-semibold text-slate-700 mb-1">
                    NIK (16 Digit) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="f-nik"
                    type="text"
                    maxLength={16}
                    value={form.nik}
                    onChange={e => setForm(p => ({ ...p, nik: e.target.value.replace(/\D/g, '') }))}
                    placeholder="6309xxxxxxxxxxxx"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-kk" className="block text-xs font-semibold text-slate-700 mb-1">
                    No. KK (16 Digit)
                  </label>
                  <input
                    id="f-kk"
                    type="text"
                    maxLength={16}
                    value={form.noKk}
                    onChange={e => setForm(p => ({ ...p, noKk: e.target.value.replace(/\D/g, '') }))}
                    placeholder="6309xxxxxxxxxxxx"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="f-nama" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap (Sesuai Akta) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="f-nama"
                    type="text"
                    required
                    value={form.namaLengkap}
                    onChange={e => setForm(p => ({ ...p, namaLengkap: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-panggilan" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Panggilan
                  </label>
                  <input
                    id="f-panggilan"
                    type="text"
                    value={form.namaPanggilan}
                    onChange={e => setForm(p => ({ ...p, namaPanggilan: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div>
                  <label htmlFor="f-tmp" className="block text-xs font-semibold text-slate-700 mb-1">Tempat Lahir</label>
                  <input
                    id="f-tmp"
                    type="text"
                    value={form.tempatLahir}
                    onChange={e => setForm(p => ({ ...p, tempatLahir: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-tgl" className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Lahir</label>
                  <input
                    id="f-tgl"
                    type="date"
                    value={form.tanggalLahir}
                    onChange={e => setForm(p => ({ ...p, tanggalLahir: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-jk" className="block text-xs font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
                  <select
                    id="f-jk"
                    value={form.jenisKelamin}
                    onChange={e => setForm(p => ({ ...p, jenisKelamin: e.target.value as 'Laki-laki' | 'Perempuan' }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#065F46]"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="f-anak" className="block text-xs font-semibold text-slate-700 mb-1">Anak ke-</label>
                  <input
                    id="f-anak"
                    type="number"
                    min={1}
                    value={form.anakKe}
                    onChange={e => setForm(p => ({ ...p, anakKe: Number(e.target.value) || 1 }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-saudara" className="block text-xs font-semibold text-slate-700 mb-1">Jml Saudara</label>
                  <input
                    id="f-saudara"
                    type="number"
                    min={1}
                    value={form.jumlahSaudara}
                    onChange={e => setForm(p => ({ ...p, jumlahSaudara: Number(e.target.value) || 1 }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="f-rt" className="block text-xs font-semibold text-slate-700 mb-1">RT / RW</label>
                  <input
                    id="f-rt"
                    type="text"
                    value={form.rtRw}
                    onChange={e => setForm(p => ({ ...p, rtRw: e.target.value }))}
                    placeholder="RT 04 / RW 01"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-kel" className="block text-xs font-semibold text-slate-700 mb-1">Kelurahan / Desa</label>
                  <input
                    id="f-kel"
                    type="text"
                    value={form.kelurahan}
                    onChange={e => setForm(p => ({ ...p, kelurahan: e.target.value }))}
                    placeholder="Mabuun / Belimbing"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-kec" className="block text-xs font-semibold text-slate-700 mb-1">Kecamatan (Tabalong)</label>
                  <select
                    id="f-kec"
                    value={form.kecamatan}
                    onChange={e => setForm(p => ({ ...p, kecamatan: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#065F46]"
                  >
                    {TABALONG_DISTRICTS.map(d => (
                      <option key={d} value={d}>Kec. {d}</option>
                    ))}
                    <option value="Luar Kab. Tabalong">Luar Kab. Tabalong</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="f-alamat" className="block text-xs font-semibold text-slate-700 mb-1">Jalan / Komplek</label>
                  <input
                    id="f-alamat"
                    type="text"
                    value={form.alamatLengkap}
                    onChange={e => setForm(p => ({ ...p, alamatLengkap: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-tb" className="block text-xs font-semibold text-slate-700 mb-1">Tinggi Badan (TB)</label>
                  <input
                    id="f-tb"
                    type="text"
                    value={form.tinggiBadan}
                    onChange={e => setForm(p => ({ ...p, tinggiBadan: e.target.value }))}
                    placeholder="Contoh: 120 cm"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label htmlFor="f-bb" className="block text-xs font-semibold text-slate-700 mb-1">Berat Badan (BB)</label>
                  <input
                    id="f-bb"
                    type="text"
                    value={form.beratBadan}
                    onChange={e => setForm(p => ({ ...p, beratBadan: e.target.value }))}
                    placeholder="Contoh: 21 kg"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2 */}
          {tab === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-bold text-[#065F46] pb-2 border-b border-slate-200 mb-4">
                  A. Data Ayah Kandung
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="f-ayah" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Ayah <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="f-ayah"
                      type="text"
                      required
                      value={form.namaAyah}
                      onChange={e => setForm(p => ({ ...p, namaAyah: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-nik-ayah" className="block text-xs font-semibold text-slate-700 mb-1">NIK Ayah</label>
                    <input
                      id="f-nik-ayah"
                      type="text"
                      maxLength={16}
                      value={form.nikAyah}
                      onChange={e => setForm(p => ({ ...p, nikAyah: e.target.value.replace(/\D/g, '') }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-pend-ayah" className="block text-xs font-semibold text-slate-700 mb-1">Pendidikan</label>
                    <input
                      id="f-pend-ayah"
                      type="text"
                      value={form.pendidikanAyah}
                      onChange={e => setForm(p => ({ ...p, pendidikanAyah: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-pek-ayah" className="block text-xs font-semibold text-slate-700 mb-1">Pekerjaan Ayah</label>
                    <input
                      id="f-pek-ayah"
                      type="text"
                      value={form.pekerjaanAyah}
                      onChange={e => setForm(p => ({ ...p, pekerjaanAyah: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-hasil-ayah" className="block text-xs font-semibold text-slate-700 mb-1">Penghasilan</label>
                    <select
                      id="f-hasil-ayah"
                      value={form.penghasilanAyah}
                      onChange={e => setForm(p => ({ ...p, penghasilanAyah: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="< Rp 3.500.000">&lt; Rp 3.500.000</option>
                      <option value="Rp 3.500.000 - Rp 5.000.000">Rp 3.500.000 - Rp 5.000.000</option>
                      <option value="Rp 5.000.000 - Rp 7.500.000">Rp 5.000.000 - Rp 7.500.000</option>
                      <option value="Rp 7.500.000 - Rp 10.000.000">Rp 7.500.000 - Rp 10.000.000</option>
                      <option value="> Rp 10.000.000">&gt; Rp 10.000.000</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-wa-ayah" className="block text-xs font-semibold text-slate-700 mb-1">No. WA Ayah</label>
                    <input
                      id="f-wa-ayah"
                      type="tel"
                      value={form.waAyah}
                      onChange={e => setForm(p => ({ ...p, waAyah: e.target.value }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#065F46] pb-2 border-b border-slate-200 mb-4">
                  B. Data Ibu Kandung
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="f-ibu" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Ibu <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="f-ibu"
                      type="text"
                      required
                      value={form.namaIbu}
                      onChange={e => setForm(p => ({ ...p, namaIbu: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-nik-ibu" className="block text-xs font-semibold text-slate-700 mb-1">NIK Ibu</label>
                    <input
                      id="f-nik-ibu"
                      type="text"
                      maxLength={16}
                      value={form.nikIbu}
                      onChange={e => setForm(p => ({ ...p, nikIbu: e.target.value.replace(/\D/g, '') }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-pend-ibu" className="block text-xs font-semibold text-slate-700 mb-1">Pendidikan</label>
                    <input
                      id="f-pend-ibu"
                      type="text"
                      value={form.pendidikanIbu}
                      onChange={e => setForm(p => ({ ...p, pendidikanIbu: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-pek-ibu" className="block text-xs font-semibold text-slate-700 mb-1">Pekerjaan Ibu</label>
                    <input
                      id="f-pek-ibu"
                      type="text"
                      value={form.pekerjaanIbu}
                      onChange={e => setForm(p => ({ ...p, pekerjaanIbu: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-wa-ibu" className="block text-xs font-semibold text-slate-700 mb-1">No. WA Ibu</label>
                    <input
                      id="f-wa-ibu"
                      type="tel"
                      value={form.waIbu}
                      onChange={e => setForm(p => ({ ...p, waIbu: e.target.value }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-700 pb-2 border-b border-slate-200 mb-4">
                  C. Data Wali (Opsional)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="f-wali" className="block text-xs font-semibold text-slate-700 mb-1">Nama Wali</label>
                    <input
                      id="f-wali"
                      type="text"
                      value={form.namaWali}
                      onChange={e => setForm(p => ({ ...p, namaWali: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-hub-wali" className="block text-xs font-semibold text-slate-700 mb-1">Hubungan</label>
                    <input
                      id="f-hub-wali"
                      type="text"
                      value={form.hubunganWali}
                      onChange={e => setForm(p => ({ ...p, hubunganWali: e.target.value }))}
                      placeholder="Paman / Kakek / Kakak"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="f-wa-wali" className="block text-xs font-semibold text-slate-700 mb-1">No. WA Wali</label>
                    <input
                      id="f-wa-wali"
                      type="tel"
                      value={form.waWali}
                      onChange={e => setForm(p => ({ ...p, waWali: e.target.value }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="f-email-wali" className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Login Portal Wali (Opsional)
                    </label>
                    <input
                      id="f-email-wali"
                      type="email"
                      value={form.emailWali}
                      onChange={e => setForm(p => ({ ...p, emailWali: e.target.value }))}
                      placeholder="contoh: keluarga.budi@gmail.com"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3 */}
          {tab === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="f-jenjang" className="block text-xs font-semibold text-slate-700 mb-1">Jenjang Pendidikan</label>
                  <select
                    id="f-jenjang"
                    value={form.jenjang}
                    onChange={e => handleJenjangChange(e.target.value as JenjangPendidikan)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="KB SAWA">KB SAWA</option>
                    <option value="TK SAWA ISc">TK SAWA ISc</option>
                    <option value="SD SAWA ISC">SD SAWA ISC</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="f-kelas" className="block text-xs font-semibold text-slate-700 mb-1">Kelas / Rombel</label>
                  <select
                    id="f-kelas"
                    value={form.kelasNama}
                    onChange={e => setForm(p => ({ ...p, kelasNama: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {availableClasses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-tahun" className="block text-xs font-semibold text-slate-700 mb-1">Tahun Masuk</label>
                  <input
                    id="f-tahun"
                    type="text"
                    value={form.tahunMasuk}
                    onChange={e => setForm(p => ({ ...p, tahunMasuk: e.target.value }))}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="f-status" className="block text-xs font-semibold text-slate-700 mb-1">Status Siswa</label>
                  <select
                    id="f-status"
                    value={form.status}
                    onChange={e => setForm(p => ({ ...p, status: e.target.value as StudentStatus }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Lulus">Lulus</option>
                    <option value="Mutasi/Pindah">Mutasi/Pindah</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-asal" className="block text-xs font-semibold text-slate-700 mb-1">Asal TK / PAUD / Sekolah Sebelumnya</label>
                  <input
                    id="f-asal"
                    type="text"
                    value={form.asalSekolah}
                    onChange={e => setForm(p => ({ ...p, asalSekolah: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="f-tahfidz" className="block text-xs font-semibold text-slate-700 mb-1">Capaian Tahfidz, Matan &amp; Iqro</label>
                  <input
                    id="f-tahfidz"
                    type="text"
                    value={form.capaianTahfidz}
                    onChange={e => setForm(p => ({ ...p, capaianTahfidz: e.target.value }))}
                    placeholder="Contoh: Tahfidz (Nilai 87), Matan Tuhfatul Athfal (85)"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div>
                  <label htmlFor="f-fase" className="block text-xs font-semibold text-slate-700 mb-1">Fase Pembelajaran</label>
                  <input
                    id="f-fase"
                    type="text"
                    value={form.fase}
                    onChange={e => setForm(p => ({ ...p, fase: e.target.value }))}
                    placeholder="Fase A"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="f-wali-kls" className="block text-xs font-semibold text-slate-700 mb-1">Wali Kelas</label>
                  <input
                    id="f-wali-kls"
                    type="text"
                    value={form.waliKelas}
                    onChange={e => setForm(p => ({ ...p, waliKelas: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="f-sakit" className="block text-xs font-semibold text-slate-700 mb-1">Sakit (Sem. Lalu)</label>
                  <input
                    id="f-sakit"
                    type="number"
                    min={0}
                    value={form.sakit}
                    onChange={e => setForm(p => ({ ...p, sakit: Number(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="f-izin" className="block text-xs font-semibold text-slate-700 mb-1">Izin (Sem. Lalu)</label>
                  <input
                    id="f-izin"
                    type="number"
                    min={0}
                    value={form.izin}
                    onChange={e => setForm(p => ({ ...p, izin: Number(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="f-alpha" className="block text-xs font-semibold text-slate-700 mb-1">Tanpa Keterangan</label>
                  <input
                    id="f-alpha"
                    type="number"
                    min={0}
                    value={form.alpha}
                    onChange={e => setForm(p => ({ ...p, alpha: Number(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="f-cat-tahfidz" className="block text-xs font-semibold text-slate-700 mb-1">Catatan Perkembangan Tahfidz &amp; Adab</label>
                <textarea
                  id="f-cat-tahfidz"
                  rows={3}
                  value={form.catatanTahfidz}
                  onChange={e => setForm(p => ({ ...p, catatanTahfidz: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          )}

          {/* TAB 4: NILAI RAPOR & REFLEKSI GURU */}
          {tab === 4 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label htmlFor="f-sem" className="block text-xs font-semibold text-slate-700 mb-1">
                    Label Semester Rapor
                  </label>
                  <input
                    id="f-sem"
                    type="text"
                    value={form.semesterLabel}
                    onChange={e => setForm(p => ({ ...p, semesterLabel: e.target.value }))}
                    placeholder="Sem. Ganjil 2026/2027"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="flex justify-start sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setGrades(prev => [...prev, { subject: '', score: 80 }])}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#065F46] text-[#065F46] hover:bg-emerald-50 text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tambah Mata Pelajaran</span>
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-2.5 px-3 w-12 text-center">No</th>
                      <th className="py-2.5 px-3">Muatan Pelajaran</th>
                      <th className="py-2.5 px-3 w-28 text-center">Nilai (0-100)</th>
                      <th className="py-2.5 px-3 w-20 text-center">Predikat</th>
                      <th className="py-2.5 px-3 w-16 text-right">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {grades.map((g, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 text-center text-slate-500">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={g.subject}
                            onChange={e =>
                              setGrades(prev =>
                                prev.map((item, i) => (i === idx ? { ...item, subject: e.target.value } : item))
                              )
                            }
                            placeholder="Nama mata pelajaran"
                            className="w-full px-2.5 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-md"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={g.score}
                            onChange={e =>
                              setGrades(prev =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, score: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } : item
                                )
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-center font-mono text-xs sm:text-sm border border-slate-200 rounded-md"
                          />
                        </td>
                        <td className="py-2 px-3 text-center font-bold text-[#065F46]">
                          {getGradePredicate(g.score)}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setGrades(prev => prev.filter((_, i) => i !== idx))}
                            aria-label="Hapus mapel"
                            className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <label htmlFor="f-reflection" className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan / Refleksi Wali Kelas
                </label>
                <textarea
                  id="f-reflection"
                  rows={3}
                  value={form.teacherReflection}
                  onChange={e => setForm(p => ({ ...p, teacherReflection: e.target.value }))}
                  placeholder="Tuliskan motivasi & doa untuk ananda..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          )}

          {/* TAB 5 */}
          {tab === 5 && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-slate-600">
                Unggah dokumen digital (PDF/JPG/PNG, maks. 5 MB). Terhubung ke bucket <span className="font-mono text-xs">student-documents</span> saat mode Supabase aktif.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['akta', 'kk', 'ktp', 'foto'] as DocumentType[]).map(key => {
                  const docItem = documents[key];
                  return (
                    <div key={key} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{DOCUMENT_LABELS[key]}</span>
                        {docItem && (
                          <button
                            type="button"
                            onClick={() => setDocuments(prev => ({ ...prev, [key]: undefined }))}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>

                      {docItem ? (
                        <div className="bg-white p-3 rounded-lg border border-emerald-200 flex items-center gap-3">
                          {docItem.previewUrl && docItem.mimeType.startsWith('image/') ? (
                            <img
                              loading="lazy"
                              src={docItem.previewUrl}
                              alt={docItem.fileName}
                              className="w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-md bg-emerald-50 text-[#065F46] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                              PDF
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">{docItem.fileName}</p>
                            <p className="text-[11px] text-[#065F46]">{docItem.fileSize} • Tersimpan</p>
                          </div>
                        </div>
                      ) : (
                        <label
                          htmlFor={`doc-${key}`}
                          className="block border-2 border-dashed border-slate-300 hover:border-[#065F46] bg-white rounded-lg p-4 text-center cursor-pointer transition-colors"
                        >
                          <input
                            id={`doc-${key}`}
                            type="file"
                            accept={key === 'foto' ? '.jpg,.jpeg,.png' : '.jpg,.jpeg,.png,.pdf'}
                            className="hidden"
                            onChange={e => handleFileUpload(key, e.target.files?.[0])}
                          />
                          <p className="text-xs font-semibold text-[#065F46]">Pilih File {DOCUMENT_LABELS[key]}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">JPG, PNG, atau PDF</p>
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {tab > 1 && (
                <button
                  type="button"
                  onClick={() => setTab((tab - 1) as FormTab)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Tab Sebelumnya</span>
                </button>
              )}
              {tab < 5 && (
                <button
                  type="button"
                  onClick={() => setTab((tab + 1) as FormTab)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#065F46] text-xs sm:text-sm font-semibold text-[#065F46] hover:bg-emerald-50"
                >
                  <span>Tab Berikutnya</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan ke Buku Induk'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

