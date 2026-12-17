'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  Edit3,
  FileDown,
  FileSpreadsheet,
  FileText,
  Printer,
  Trash2,
  User,
  Users,
  X
} from 'lucide-react';
import {
  DOCUMENT_LABELS,
  DocumentType,
  getAverageScore,
  getGradePredicate,
  SCHOOL_INFO,
  SD_SAWA_SUBJECTS,
  StudentRecord
} from '@/lib/students-mock';
import { computeDocumentStatus, exportStudentsToCsv } from '@/lib/students-store';

interface BukuIndukModalProps {
  student: StudentRecord;
  onClose: () => void;
  onRequestDelete: (student: StudentRecord) => void;
}

function FieldItem({
  label,
  value,
  mono = false,
  span2 = false
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  span2?: boolean;
}) {
  return (
    <div className={span2 ? 'sm:col-span-2' : ''}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div
        className={`text-sm sm:text-base font-bold text-slate-900 mt-0.5 break-words ${
          mono ? 'font-mono' : ''
        }`}
      >
        {value || '-'}
      </div>
    </div>
  );
}

export function BukuIndukModal({
  student,
  onClose,
  onRequestDelete
}: BukuIndukModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const docInfo = computeDocumentStatus(student.documents);
  const jenjangShort =
    student.jenjang === 'KB SAWA'
      ? 'KB'
      : student.jenjang === 'TK SAWA ISc'
        ? 'TK'
        : 'SD';
  const photoUrl = student.documents.foto?.previewUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="buku-induk-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 sm:p-6 backdrop-blur-xs max-sm:backdrop-blur-none print:static print:block print:bg-white print:p-0"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200 print:max-w-full print:max-h-none print:overflow-visible print:rounded-none print:shadow-none print:border-0"
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur max-sm:backdrop-blur-none border-b border-slate-200 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h2 id="buku-induk-modal-title" className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              Buku Induk Siswa
            </h2>
            <p className="tracking-widest text-[11px] font-semibold text-amber-600 uppercase mt-0.5">
              IDENTITAS PESERTA DIDIK • SAWA ISC
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Printer className="w-3.5 h-3.5 text-[#065F46]" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <FileDown className="w-3.5 h-3.5 text-[#065F46]" aria-hidden="true" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportStudentsToCsv([student], `buku-induk-${student.nis}`)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
              <span>Excel</span>
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(student)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </button>
            <Link
              href={`/pendataan/siswa/${student.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#065F46] hover:bg-[#047857] text-white text-xs font-semibold"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>Edit Data</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal buku induk"
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body & Print Sheet */}
        <div className="p-6 sm:p-8 space-y-6 print:p-0">
          {/* Kop Resmi Yayasan (Khusus Cetak A4) */}
          <div className="hidden print:flex items-center justify-between border-b-2 border-[#065F46] pb-4 mb-4">
            <div className="flex items-center gap-3.5">
              <img
                loading="lazy"
                src="/images/logo-sawa.png"
                width={56}
                height={56}
                alt="Logo SAWA ISC"
                className="w-14 h-14 object-contain"
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#065F46]">
                  {SCHOOL_INFO.yayasan}
                </p>
                <h1 className="text-xl font-bold text-slate-900">
                  BUKU INDUK SISWA — {SCHOOL_INFO.name}
                </h1>
                <p className="text-xs text-slate-600">{SCHOOL_INFO.address}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase text-slate-500 font-semibold">NIS</p>
              <p className="font-mono text-base font-bold text-[#065F46]">{student.nis}</p>
            </div>
          </div>

          {/* Centered Portrait Photo */}
          <div className="text-center space-y-3">
            {photoUrl ? (
              <img
                loading="lazy"
                src={photoUrl}
                alt={`Pas foto ${student.namaLengkap}`}
                className="w-36 h-44 object-cover rounded-2xl shadow-md border-4 border-slate-100 mx-auto bg-white"
              />
            ) : (
              <div className="w-36 h-44 rounded-2xl shadow-md border-4 border-slate-100 mx-auto bg-emerald-50 text-[#065F46] flex flex-col items-center justify-center">
                <User className="w-10 h-10 mb-1 opacity-75" aria-hidden="true" />
                <span className="text-xs font-semibold">Pas Foto 3x4</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#065F46] text-xs font-bold">
                {jenjangShort} • {student.kelasNama} ({student.fase || 'Fase A'})
              </span>
              <span
                className={`inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold border ${
                  docInfo.isComplete
                    ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
                    : 'bg-amber-50 text-[#B45309] border-amber-200'
                }`}
              >
                {docInfo.isComplete ? 'Berkas Lengkap' : 'Belum Lengkap'} ({docInfo.uploadedCount}/4)
              </span>
            </div>
          </div>

          {/* Bagian A – IDENTITAS PESERTA DIDIK & FISIK */}
          <section className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex items-center gap-2 text-[#065F46]">
              <User className="w-4 h-4" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-widest">
                Bagian A — Identitas &amp; Data Fisik Peserta Didik
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <FieldItem label="Nama Lengkap" value={student.namaLengkap} />
              <FieldItem label="NIS" value={student.nis} mono />
              <FieldItem label="NISN" value={student.nisn || '-'} mono />

              <FieldItem label="Jenis Kelamin" value={student.jenisKelamin} />
              <FieldItem label="Tinggi Badan (TB)" value={student.tinggiBadan || '-'} />
              <FieldItem label="Berat Badan (BB)" value={student.beratBadan || '-'} />

              <FieldItem label="NIK" value={student.nik} mono />
              <FieldItem
                label="Tempat, Tanggal Lahir"
                value={`${student.tempatLahir}, ${student.tanggalLahir}`}
              />
              <FieldItem
                label="Anak ke- / Jml Saudara"
                value={`Anak ke-${student.anakKe} dari ${student.jumlahSaudara} bersaudara`}
              />

              <FieldItem
                label="Alamat Lengkap"
                span2
                value={`${student.alamatLengkap}${student.rtRw ? ` (${student.rtRw}` : ''}${
                  student.kelurahan ? `, ${student.kelurahan}` : ''
                }${student.kecamatan ? `, Kec. ${student.kecamatan})` : ')'}`}
              />
              <FieldItem label="Status Siswa" value={student.status} />
            </div>
          </section>

          {/* Bagian B – AKADEMIK, KEHADIRAN & MUATAN KHAS SD SAWA ISC */}
          <section className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex items-center gap-2 text-[#065F46]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-widest">
                Bagian B — Akademik, Rapor &amp; Capaian Qur&apos;an
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <FieldItem
                label="Jenjang & Kelas"
                value={`${student.jenjang} (${student.kelasNama})`}
              />
              <FieldItem label="Fase Pembelajaran" value={student.fase || 'Fase A'} />
              <FieldItem label="Wali Kelas" value={student.waliKelas || '-'} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Ringkasan Kehadiran (Sem. Lalu)
                </p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  Sakit: {student.absensi?.sakit ?? 0} • Izin: {student.absensi?.izin ?? 0} • Alpha:{' '}
                  {student.absensi?.alpha ?? 0}
                </p>
              </div>
              <div className="sm:col-span-2 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                  Capaian Tahfidz, Matan Tuhfatul Athfal &amp; Iqro
                </p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {student.capaianTahfidz || '-'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Mata Pelajaran / Muatan Khas {SCHOOL_INFO.name}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SD_SAWA_SUBJECTS.map(subj => (
                  <span
                    key={subj}
                    className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                  >
                    {subj}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Bagian C – REKAP NILAI AKHIR SEMESTER & REFLEKSI GURU */}
          <section className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#065F46]">
                <Award className="w-4 h-4" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-widest">
                  Bagian C — Rekap Nilai Akhir Semester &amp; Refleksi Guru
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {student.semesterLabel || 'Sem. Ganjil 2026/2027'}
              </span>
            </div>

            {student.grades && student.grades.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3 w-12 text-center font-semibold">No</th>
                      <th className="py-2.5 px-3 font-semibold">Muatan Pelajaran</th>
                      <th className="py-2.5 px-3 text-center font-semibold w-28">Nilai Akhir</th>
                      <th className="py-2.5 px-3 text-center font-semibold w-24">Predikat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {student.grades.map((g, idx) => {
                      const pred = getGradePredicate(g.score);
                      const badgeCls =
                        pred === 'A'
                          ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
                          : pred === 'B'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : pred === 'C'
                          ? 'bg-amber-50 text-[#B45309] border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200';
                      return (
                        <tr key={`${g.subject}-${idx}`} className={idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}>
                          <td className="py-2 px-3 text-center text-slate-500">{idx + 1}</td>
                          <td className="py-2 px-3 font-medium text-slate-900">{g.subject}</td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">{g.score}</td>
                          <td className="py-2 px-3 text-center">
                            <span className={`inline-flex items-center justify-center w-7 h-6 rounded border text-xs font-bold ${badgeCls}`}>
                              {pred}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#065F46] text-white font-bold">
                      <td colSpan={2} className="py-2.5 px-3 text-xs uppercase tracking-wider">
                        Rata-rata Nilai Akhir
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-base text-amber-300">
                        {getAverageScore(student.grades).toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {getGradePredicate(getAverageScore(student.grades))}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Belum ada data nilai semester yang diinput.</p>
            )}

            {student.teacherReflection && (
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
                  Refleksi Wali Kelas ({student.waliKelas || 'Wali Kelas'})
                </p>
                <p className="text-xs sm:text-sm text-slate-800 italic leading-relaxed">
                  &ldquo;{student.teacherReflection}&rdquo;
                </p>
              </div>
            )}
          </section>

          {/* Bagian D – DATA ORANG TUA / WALI */}
          <section className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex items-center gap-2 text-[#065F46]">
              <Users className="w-4 h-4" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-widest">
                Bagian D — Data Orang Tua / Wali
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <FieldItem label="Nama Ayah" value={student.namaAyah} />
              <FieldItem label="NIK Ayah" value={student.nikAyah || '-'} mono />
              <FieldItem
                label="Pekerjaan & No. WA Ayah"
                value={`${student.pekerjaanAyah || '-'} • ${student.waAyah || '-'}`}
              />

              <FieldItem label="Nama Ibu" value={student.namaIbu} />
              <FieldItem label="NIK Ibu" value={student.nikIbu || '-'} mono />
              <FieldItem
                label="Pekerjaan & No. WA Ibu"
                value={`${student.pekerjaanIbu || '-'} • ${student.waIbu || '-'}`}
              />
            </div>
          </section>

          {/* Bagian D – ARSIP BERKAS DIGITAL */}
          <section className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex items-center gap-2 text-[#065F46]">
              <FileText className="w-4 h-4" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-widest">
                Bagian E — Arsip Berkas Digital
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(['akta', 'kk', 'ktp'] as DocumentType[]).map(key => {
                const d = student.documents[key];
                return (
                  <div
                    key={key}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{DOCUMENT_LABELS[key]}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          d
                            ? 'bg-emerald-50 text-[#065F46] border border-emerald-200'
                            : 'bg-amber-50 text-[#B45309] border border-amber-200'
                        }`}
                      >
                        {d ? 'Tersedia' : 'Belum Ada'}
                      </span>
                    </div>
                    {d ? (
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#065F46] truncate">{d.fileName}</p>
                        <p className="text-[11px] text-slate-500">{d.fileSize}</p>
                        {d.previewUrl && (
                          <a
                            href={d.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-[11px] font-semibold text-[#D97706] hover:underline no-print"
                          >
                            Buka Pratinjau Berkas
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">Dokumen belum diunggah.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Tanda Tangan Kepala Sekolah & Wali Kelas (Khusus Cetak A4) */}
          <div className="hidden print:grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 text-xs">
            <div className="text-center">
              <p className="text-slate-500">Mengetahui,</p>
              <p className="font-semibold mt-0.5">Wali Kelas {student.kelasNama}</p>
              <div className="h-14" />
              <p className="font-bold underline underline-offset-4">
                {student.waliKelas || 'Irmawati, S.Pd'}
              </p>
            </div>
            <div className="text-center">
              <p>
                Tabalong,{' '}
                {new Date().toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
              <p className="font-semibold mt-0.5">Kepala {SCHOOL_INFO.name}</p>
              <div className="h-14" />
              <p className="font-bold underline underline-offset-4">
                {SCHOOL_INFO.kepalaSekolah}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
