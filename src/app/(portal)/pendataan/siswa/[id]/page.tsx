'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, Edit3, FileText, KeyRound, Printer } from 'lucide-react';
import {
  DOCUMENT_LABELS,
  DocumentType,
  getAverageScore,
  getGradePredicate,
  SCHOOL_INFO,
  SD_SAWA_SUBJECTS,
  StudentRecord
} from '@/lib/students-mock';
import { computeDocumentStatus, getStudentById } from '@/lib/students-store';

export default function DetailSiswaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [student, setStudent] = useState<StudentRecord | null | undefined>(undefined);
  const [copiedWaliMsg, setCopiedWaliMsg] = useState(false);

  useEffect(() => {
    setStudent(getStudentById(id));
  }, [id]);

  if (student === undefined) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat lembar Buku Induk...</div>;
  }

  if (!student) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
        <p className="text-base font-bold text-slate-900">Data siswa tidak ditemukan</p>
        <Link href="/pendataan/siswa" className="text-sm font-semibold text-[#065F46] hover:underline">
          Kembali ke Data Induk Siswa
        </Link>
      </div>
    );
  }

  const docInfo = computeDocumentStatus(student.documents);

  const dobParts = (student.tanggalLahir || '').trim().split('-');
  const initialWaliPassword =
    dobParts.length === 3 && dobParts[0].length === 4
      ? `${dobParts[2]}${dobParts[1]}${dobParts[0]}`
      : 'sawa2026';

  const handleCopyWaAccess = async () => {
    const loginOrigin =
      typeof window !== 'undefined' ? `${window.location.origin}/wali/login` : '/wali/login';
    const waList = [student.waAyah, student.waIbu].filter(Boolean).join(' / ') || '-';
    const msg =
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\n` +
      `Berikut akses *Portal Wali Santri SAWA ISC* untuk Ananda *${student.namaLengkap}* (${student.kelasNama}):\n` +
      `• Tautan Login: ${loginOrigin}\n` +
      `• ID Login (NIS / No. WA${student.emailWali ? ' / Email' : ''}): *${student.nis}*` +
      `${waList !== '-' ? ` atau *${waList}*` : ''}` +
      `${student.emailWali ? ` atau *${student.emailWali}*` : ''}\n` +
      `• Password Awal: *${initialWaliPassword}*\n\n` +
      `Silakan login untuk memantau kehadiran, tahfidz, laporan pekanan, dan E-Rapor A4. Jazakumullahu khairan.`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedWaliMsg(true);
      setTimeout(() => setCopiedWaliMsg(false), 2500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          href="/pendataan/siswa"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#065F46] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Data Induk Siswa</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/pendataan/siswa/${student.id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700"
          >
            <Edit3 className="w-4 h-4" aria-hidden="true" />
            <span>Edit Biodata</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#047857] text-white text-xs sm:text-sm font-semibold shadow-xs"
          >
            <Printer className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Cetak Lembar Buku Induk (A4)</span>
          </button>
        </div>
      </div>

      {/* Lembar Buku Induk A4 */}
      <article className="print-sheet bg-white rounded-xl border border-slate-200 p-6 sm:p-10 space-y-6 text-slate-900">
        {/* Kop Resmi Yayasan */}
        <header className="border-b-2 border-[#065F46] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              loading="lazy"
              src="/images/logo-sawa.png"
              width={64}
              height={64}
              alt="Logo SAWA ISC"
              className="w-16 h-16 object-contain shrink-0"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#065F46]">
                {SCHOOL_INFO.yayasan}
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                LEMBAR BUKU INDUK SISWA — {SCHOOL_INFO.name}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">{SCHOOL_INFO.address}</p>
            </div>
          </div>

          <div className="text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200 shrink-0">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Nomor Induk Siswa</p>
            <p className="font-mono text-lg font-bold text-[#065F46]">{student.nis}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#065F46] text-[11px] font-semibold">
              {student.fase || 'Fase A'} • {student.status}
            </span>
          </div>
        </header>

        {/* Foto & Identitas Pribadi */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
          <div className="sm:col-span-3 flex flex-col items-center">
            <div className="w-32 h-40 rounded-lg border border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center">
              {student.documents.foto?.previewUrl ? (
                <img
                  loading="lazy"
                  src={student.documents.foto.previewUrl}
                  alt={`Pas foto ${student.namaLengkap}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-slate-400 text-center px-2">Pas Foto 3x4</span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Berkas: {docInfo.uploadedCount}/4 ({docInfo.isComplete ? 'Lengkap' : 'Belum Lengkap'})
            </p>
          </div>

          <div className="sm:col-span-9">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#065F46] pb-2 border-b border-slate-200 mb-3">
              A. Identitas &amp; Data Fisik Siswa
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs sm:text-sm">
              <div><dt className="text-slate-500 text-xs">Nama Lengkap</dt><dd className="font-bold text-slate-900">{student.namaLengkap}</dd></div>
              <div><dt className="text-slate-500 text-xs">NIS / NISN</dt><dd className="font-mono font-semibold">{student.nis} / {student.nisn || '-'}</dd></div>
              <div><dt className="text-slate-500 text-xs">Jenis Kelamin</dt><dd className="font-medium">{student.jenisKelamin}</dd></div>

              <div><dt className="text-slate-500 text-xs">Tinggi Badan (TB)</dt><dd className="font-semibold">{student.tinggiBadan || '-'}</dd></div>
              <div><dt className="text-slate-500 text-xs">Berat Badan (BB)</dt><dd className="font-semibold">{student.beratBadan || '-'}</dd></div>
              <div><dt className="text-slate-500 text-xs">NIK</dt><dd className="font-mono">{student.nik}</dd></div>

              <div><dt className="text-slate-500 text-xs">Tempat, Tgl Lahir</dt><dd className="font-medium">{student.tempatLahir}, {student.tanggalLahir}</dd></div>
              <div><dt className="text-slate-500 text-xs">Anak ke- / Saudara</dt><dd className="font-medium">Ke-{student.anakKe} dari {student.jumlahSaudara}</dd></div>
              <div><dt className="text-slate-500 text-xs">Kecamatan</dt><dd className="font-medium">Kec. {student.kecamatan}</dd></div>

              <div className="sm:col-span-3">
                <dt className="text-slate-500 text-xs">Alamat Lengkap</dt>
                <dd className="font-medium">{student.alamatLengkap} ({student.rtRw}, {student.kelurahan}, Kec. {student.kecamatan})</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Data Orang Tua & Wali */}
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#065F46] pb-2 border-b border-slate-200 mb-3">
            B. Data Orang Tua &amp; Wali
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
            <dl className="space-y-2">
              <div><dt className="text-slate-500 text-xs">Nama Ayah Kandung</dt><dd className="font-semibold">{student.namaAyah}</dd></div>
              <div><dt className="text-slate-500 text-xs">Pekerjaan &amp; No. WA Ayah</dt><dd>{student.pekerjaanAyah} • <span className="font-mono">{student.waAyah || '-'}</span></dd></div>
            </dl>
            <dl className="space-y-2">
              <div><dt className="text-slate-500 text-xs">Nama Ibu Kandung</dt><dd className="font-semibold">{student.namaIbu}</dd></div>
              <div><dt className="text-slate-500 text-xs">Pekerjaan &amp; No. WA Ibu</dt><dd>{student.pekerjaanIbu} • <span className="font-mono">{student.waIbu || '-'}</span></dd></div>
            </dl>
          </div>

          {/* Akses Login Portal Wali */}
          <div className="mt-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B3B24]">
                <KeyRound className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                <span>Akses Login Portal Wali (/wali)</span>
              </div>
              <p className="text-xs text-slate-600">
                ID Login (NIS / No. WA / Email Wali):{' '}
                <strong className="font-mono text-slate-900">{student.nis}</strong>
                {(student.waAyah || student.waIbu) && (
                  <>
                    {' '}
                    / <strong className="font-mono text-slate-900">{student.waAyah || student.waIbu}</strong>
                  </>
                )}
                {' '}
                / <strong className="text-slate-900">{student.emailWali || '-'}</strong>
              </p>
              <p className="text-xs text-slate-600">
                Password Awal:{' '}
                <strong className="font-mono text-[#065F46]">{initialWaliPassword}</strong>{' '}
                <span className="text-[11px] text-slate-500">
                  (format DDMMYYYY tanggal lahir, atau sandi baru jika sudah diubah)
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyWaAccess}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors shrink-0 self-start sm:self-center"
            >
              {copiedWaliMsg ? (
                <>
                  <Check className="w-3.5 h-3.5 text-amber-300" />
                  <span>Pesan WA Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-amber-300" />
                  <span>Salin Pesan WA</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Akademik, Kehadiran & Tahfidz */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#065F46] pb-2 border-b border-slate-200">
            C. Akademik, Kehadiran &amp; Muatan Khas {SCHOOL_INFO.name}
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
            <div><dt className="text-slate-500 text-xs">Jenjang &amp; Kelas</dt><dd className="font-semibold">{student.jenjang} ({student.kelasNama})</dd></div>
            <div><dt className="text-slate-500 text-xs">Fase Pembelajaran</dt><dd className="font-semibold">{student.fase || 'Fase A'}</dd></div>
            <div><dt className="text-slate-500 text-xs">Wali Kelas</dt><dd className="font-semibold">{student.waliKelas || '-'}</dd></div>
            <div><dt className="text-slate-500 text-xs">Kehadiran Sem. Lalu</dt><dd className="font-semibold">S: {student.absensi?.sakit ?? 0} | I: {student.absensi?.izin ?? 0} | A: {student.absensi?.alpha ?? 0}</dd></div>

            <div className="sm:col-span-4 bg-emerald-50/60 border border-emerald-200 rounded-lg p-3.5">
              <dt className="text-xs font-bold text-[#065F46]">Capaian Qur&apos;an, Matan Tuhfatul Athfal &amp; Iqro</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">{student.capaianTahfidz || '-'}</dd>
            </div>
          </dl>

          <div>
            <p className="text-xs text-slate-500 mb-1.5">Daftar Mata Pelajaran / Muatan Khas SD SAWA ISC:</p>
            <div className="flex flex-wrap gap-1.5">
              {SD_SAWA_SUBJECTS.map(subj => (
                <span key={subj} className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-700">
                  {subj}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Rekap Nilai Akhir Semester & Refleksi Guru */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
              D. Rekap Nilai Akhir Semester &amp; Refleksi Guru
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {student.semesterLabel || 'Sem. Ganjil 2026/2027'}
            </span>
          </div>

          {student.grades && student.grades.length > 0 ? (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <th className="py-2 px-3 text-center w-10">No</th>
                    <th className="py-2 px-3">Muatan Pelajaran</th>
                    <th className="py-2 px-3 text-center w-24">Nilai Akhir</th>
                    <th className="py-2 px-3 text-center w-20">Predikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {student.grades.map((g, idx) => (
                    <tr key={`${g.subject}-${idx}`}>
                      <td className="py-1.5 px-3 text-center text-slate-500">{idx + 1}</td>
                      <td className="py-1.5 px-3 font-medium text-slate-900">{g.subject}</td>
                      <td className="py-1.5 px-3 text-center font-mono font-bold">{g.score}</td>
                      <td className="py-1.5 px-3 text-center font-bold text-[#065F46]">{getGradePredicate(g.score)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#065F46] text-white font-bold">
                    <td colSpan={2} className="py-2 px-3 uppercase">Rata-rata Nilai Akhir</td>
                    <td className="py-2 px-3 text-center font-mono text-amber-300">
                      {getAverageScore(student.grades).toFixed(1)}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {getGradePredicate(getAverageScore(student.grades))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Belum ada data nilai rapor.</p>
          )}

          {student.teacherReflection && (
            <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
              <p className="text-[11px] font-bold uppercase text-[#065F46]">Refleksi Wali Kelas</p>
              <p className="text-xs text-slate-800 italic mt-0.5">&ldquo;{student.teacherReflection}&rdquo;</p>
            </div>
          )}
        </section>

        {/* Arsip Berkas */}
        <section className="no-print">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#065F46] pb-2 border-b border-slate-200 mb-3">
            D. Arsip Berkas Digital Terlampir
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(['akta', 'kk', 'ktp', 'foto'] as DocumentType[]).map(key => {
              const d = student.documents[key];
              return (
                <div key={key} className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1">
                  <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#065F46]" aria-hidden="true" />
                    <span>{DOCUMENT_LABELS[key]}</span>
                  </p>
                  <p className={d ? 'text-[#065F46] font-medium truncate' : 'text-amber-700 font-medium'}>
                    {d ? `${d.fileName} (${d.fileSize})` : 'Belum diunggah'}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tanda Tangan Wali Kelas & Kepala Sekolah */}
        <footer className="pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs sm:text-sm">
          <div className="text-center">
            <p className="text-xs text-slate-600">Mengetahui,</p>
            <p className="font-semibold text-slate-900 mt-0.5">Wali Kelas {student.kelasNama}</p>
            <div className="h-16" />
            <p className="font-bold text-slate-900 underline underline-offset-4">{student.waliKelas || 'Irmawati, S.Pd'}</p>
          </div>

          <div className="text-center">
            <p className="text-xs text-slate-600">
              Tabalong, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <p className="font-semibold text-slate-900 mt-0.5">Kepala {SCHOOL_INFO.name}</p>
            <div className="h-16" />
            <p className="font-bold text-slate-900 underline underline-offset-4">{SCHOOL_INFO.kepalaSekolah}</p>
            <p className="text-[11px] text-slate-500">{SCHOOL_INFO.yayasan}</p>
          </div>
        </footer>
      </article>
    </div>
  );
}
