'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ClipboardCheck,
  Edit3,
  FileSpreadsheet,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  User,
  X
} from 'lucide-react';
import { getAverageScore, SCHOOL_INFO, StudentRecord } from '@/lib/students-mock';
import {
  computeDocumentStatus,
  deleteStudent,
  downloadCsvWithBom,
  exportStudentsToCsv,
  listStudents
} from '@/lib/students-store';
import {
  auditStudentDataCompleteness,
  DataAuditReport,
  parseAndFilterStudents
} from '@/lib/sawa-ai-engine';
import { BukuIndukModal } from './BukuIndukModal';

type FilterPill =
  | 'Semua'
  | 'KB A'
  | 'KB B'
  | 'TK B "Jabal Qubais"'
  | 'Kelas 1'
  | 'Kelas 2'
  | 'Kelas 3'
  | 'Kelas 4'
  | 'Kelas 5'
  | 'Kelas 6'
  | 'Alumni'
  | 'Mutasi';

const FILTER_PILLS: FilterPill[] = [
  'Semua',
  'KB A',
  'KB B',
  'TK B "Jabal Qubais"',
  'Kelas 1',
  'Kelas 2',
  'Kelas 3',
  'Kelas 4',
  'Kelas 5',
  'Kelas 6',
  'Alumni',
  'Mutasi'
];

export function SiswaListClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const PAGE_SIZE = 9;
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [activePill, setActivePill] = useState<FilterPill>('Semua');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [modalStudent, setModalStudent] = useState<StudentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudentRecord | null>(null);
  const [auditReport, setAuditReport] = useState<DataAuditReport | null>(null);

  useEffect(() => {
    setStudents(listStudents());
  }, []);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setQuery(qParam);
    }
  }, [searchParams]);

  const matchesPill = (s: StudentRecord, pill: FilterPill) => {
    if (pill === 'Semua') return true;
    if (pill === 'Alumni') return s.status === 'Lulus';
    if (pill === 'Mutasi') return s.status === 'Mutasi/Pindah';
    return s.status === 'Aktif' && s.kelasNama === pill;
  };

  const { filtered, aiFilterSummary } = useMemo(() => {
    const byPill = students.filter(s => matchesPill(s, activePill));
    if (!query.trim()) {
      return { filtered: byPill, aiFilterSummary: '' };
    }
    const res = parseAndFilterStudents(byPill, query);
    return { filtered: res.matched, aiFilterSummary: res.parsedSummary };
  }, [students, activePill, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = showAll
    ? filtered
    : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteStudent(deleteTarget.id);
    if (modalStudent?.id === deleteTarget.id) {
      setModalStudent(null);
    }
    setStudents(listStudents());
    setDeleteTarget(null);
  };

  return (
    <>
      <div className="space-y-6 no-print">
        {/* Page Heading */}
        <div className="text-center space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D97706]">
            BUKU INDUK DIGITAL SISWA • SAWA ISC
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Data Induk Siswa ({filtered.length})
          </h1>
        </div>

        {/* Centered Capsule Pill Bar */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Filter Kelas dan Status Santri"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-white border border-slate-200 rounded-2xl sm:rounded-full p-1.5 shadow-xs"
          >
            {FILTER_PILLS.map(pill => {
              const active = activePill === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActivePill(pill);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Search + Action Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-center gap-3 max-w-4xl mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder='Smart Filter AI: "kelas 2 nilai di bawah 75", "TK B hafalan BSB", atau NIS...'
              aria-label="Cari data santri"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-[#065F46]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setAuditReport(prev =>
                  prev ? null : auditStudentDataCompleteness(students)
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[#B45309] text-xs sm:text-sm font-semibold"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>{auditReport ? 'Tutup Audit' : 'Audit Data Santri'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-semibold disabled:opacity-50"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Cetak PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportStudentsToCsv(filtered)}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#065F46] text-xs sm:text-sm font-semibold disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>Expor Excel</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsvWithBom(
                  `buku-induk-sawa-${new Date().toISOString().slice(0, 10)}.csv`,
                  [
                    'No',
                    'NIS',
                    'NISN',
                    'NIK',
                    'Nama Lengkap',
                    'JK',
                    'Jenjang',
                    'Kelas',
                    'Wali Kelas',
                    'Nama Ayah',
                    'WA Ayah',
                    'Nama Ibu',
                    'WA Ibu',
                    'Email Wali',
                    'Status'
                  ],
                  filtered.map((s, idx) => [
                    idx + 1,
                    s.nis,
                    s.nisn || '-',
                    s.nik || '-',
                    s.namaLengkap,
                    s.jenisKelamin === 'Laki-laki' ? 'L' : 'P',
                    s.jenjang,
                    s.kelasNama,
                    s.waliKelas || '-',
                    s.namaAyah || '-',
                    s.waAyah || '-',
                    s.namaIbu || '-',
                    s.waIbu || '-',
                    s.emailWali || '-',
                    s.status
                  ])
                )
              }
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#065F46]" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <Link
              href="/pendataan/siswa/tambah"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Siswa</span>
            </Link>
          </div>
        </div>

        {/* Smart Filter Info */}
        {aiFilterSummary && (
          <div className="max-w-4xl mx-auto flex items-center gap-2 text-xs font-medium text-[#065F46] bg-white border border-[#E2E8F0] rounded-lg px-3.5 py-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0" strokeWidth={1.5} />
            <span>{aiFilterSummary}</span>
          </div>
        )}

        {/* Inline AI Audit Report Panel */}
        {auditReport && (
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Audit Kelengkapan Data Santri (SAWA AI Mandiri)
                </h2>
              </div>
              <span className="text-xs font-bold text-[#065F46] tabular-nums">
                Skor Kesiapan Keseluruhan: {auditReport.overallScore}% ({auditReport.totalStudents} santri)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {auditReport.byJenjang.map(j => (
                <div
                  key={j.jenjang}
                  className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-lg p-3"
                >
                  <p className="text-xs font-bold text-[#0F172A]">{j.jenjang}</p>
                  <p className="text-lg font-bold text-[#065F46] tabular-nums mt-0.5">
                    {j.readinessPct}% Lengkap
                  </p>
                  <p className="text-[11px] text-[#475569] tabular-nums">
                    {j.completeCount}/{j.total} santri siap cetak
                  </p>
                </div>
              ))}
            </div>

            {auditReport.issues.length > 0 && (
              <div className="space-y-1.5 max-h-52 overflow-y-auto border border-[#E2E8F0] rounded-lg p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                  Daftar Data Belum Lengkap ({auditReport.issues.length} santri)
                </p>
                {auditReport.issues.slice(0, 10).map(issue => (
                  <div
                    key={issue.studentId}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs py-1 border-b border-[#E2E8F0] last:border-0"
                  >
                    <span className="font-semibold text-[#0F172A]">
                      {issue.namaLengkap}{' '}
                      <span className="font-normal text-[#475569]">({issue.kelasNama})</span>
                    </span>
                    <span className="text-[11px] text-rose-700 font-medium">
                      Kurang: {issue.missingFields.join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Grid 3 Kolom Kartu Santri Clean */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">Tidak ada santri yang ditemukan</p>
            <p className="text-xs text-slate-500">
              Coba pilih tab filter lain atau ubah kata kunci pencarian.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedStudents.map(stu => {
                const photoUrl = stu.documents.foto?.previewUrl;
                const avgScore = getAverageScore(stu.grades);

                return (
                  <article
                    key={stu.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setModalStudent(stu)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setModalStudent(stu);
                      }
                    }}
                    className="group bg-white rounded-2xl border border-slate-200 hover:border-[#D97706] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between p-5 focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                  >
                    {/* Top: Portrait Avatar + Name & NISN/NIS */}
                    <div className="flex items-center gap-4">
                      {photoUrl ? (
                        <img
                          loading="lazy"
                          src={photoUrl}
                          width={56}
                          height={64}
                          alt={`Foto ${stu.namaLengkap}`}
                          className="w-14 h-16 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-16 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                          <User className="w-6 h-6" aria-hidden="true" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h2 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#065F46] transition-colors leading-snug line-clamp-2 uppercase">
                          {stu.namaLengkap}
                        </h2>
                        <p className="text-xs font-mono text-slate-500 mt-1 truncate">
                          NISN: <strong className="text-slate-700">{stu.nisn || '-'}</strong>
                          <span className="mx-1.5 text-slate-300">|</span>
                          NIS: <strong className="text-slate-700">{stu.nis}</strong>
                        </p>
                        {avgScore > 0 && (
                          <span className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#B45309] text-[11px] font-semibold">
                            Rata-rata: {avgScore.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom: Jenjang/Status Badge left + Kelas & subtle Edit/Hapus right */}
                    <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-semibold border ${
                          stu.status === 'Lulus'
                            ? 'bg-amber-50 text-[#B45309] border-amber-200'
                            : stu.status === 'Mutasi/Pindah'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-[#065F46] border-emerald-200'
                        }`}
                      >
                        {stu.status === 'Lulus'
                          ? 'Alumni'
                          : stu.status === 'Mutasi/Pindah'
                          ? 'Mutasi'
                          : stu.jenjang}
                      </span>

                      <div
                        onClick={e => e.stopPropagation()}
                        className="flex items-center gap-2 shrink-0"
                      >
                        <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                          {stu.kelasNama}
                        </span>
                        <Link
                          href={`/pendataan/siswa/${stu.id}/edit`}
                          title={`Edit ${stu.namaLengkap}`}
                          aria-label={`Edit ${stu.namaLengkap}`}
                          className="p-1 rounded-md text-slate-400 hover:text-[#065F46] hover:bg-emerald-50 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            setDeleteTarget(stu);
                          }}
                          title={`Hapus ${stu.namaLengkap}`}
                          aria-label={`Hapus ${stu.namaLengkap}`}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {filtered.length > PAGE_SIZE && (
              <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <p className="text-slate-600">
                  Menampilkan <strong className="text-slate-900">{paginatedStudents.length}</strong> dari{' '}
                  <strong className="text-slate-900">{filtered.length}</strong> santri
                  {!showAll && ` (Halaman ${safePage} dari ${totalPages})`}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  {!showAll && (
                    <>
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 disabled:opacity-40"
                      >
                        Sebelumnya
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setPage(n)}
                          className={`w-8 h-8 rounded-lg font-semibold ${
                            n === safePage
                              ? 'bg-[#065F46] text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 disabled:opacity-40"
                      >
                        Berikutnya
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowAll(v => !v)}
                    className="px-3 py-1.5 rounded-lg border border-[#D97706] text-[#B45309] hover:bg-amber-50 font-semibold ml-1"
                  >
                    {showAll ? 'Batasi 9 / Halaman' : `Lihat Semua (${filtered.length})`}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Lembar Cetak Rekapitulasi Daftar Siswa A4 (Hanya tampil saat print & modal tertutup) */}
      {!modalStudent && (
        <section className="hidden print:block bg-white text-slate-900 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#065F46] pb-3">
            <div className="flex items-center gap-3">
              <img
                loading="lazy"
                src="/images/logo-sawa.png"
                width={52}
                height={52}
                alt="Logo SAWA ISC"
                className="w-12 h-12 object-contain"
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#065F46]">
                  {SCHOOL_INFO.yayasan}
                </p>
                <h2 className="text-lg font-bold text-slate-900">
                  REKAPITULASI DATA INDUK SISWA — {SCHOOL_INFO.name}
                </h2>
                <p className="text-[11px] text-slate-600">{SCHOOL_INFO.address}</p>
              </div>
            </div>
            <div className="text-right text-xs">
              <p className="font-semibold text-[#065F46]">Filter: {activePill}</p>
              <p className="text-slate-600">Total: {filtered.length} Siswa</p>
            </div>
          </div>

          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr className="bg-[#065F46] text-white">
                <th className="border border-slate-300 px-2 py-1.5 text-center">No</th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">NIS / NISN</th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Lengkap</th>
                <th className="border border-slate-300 px-2 py-1.5 text-center">L/P</th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas</th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">TB / BB</th>
                <th className="border border-slate-300 px-2 py-1.5 text-center">S/I/A</th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">Capaian Qur&apos;an</th>
                <th className="border border-slate-300 px-2 py-1.5 text-center">Berkas</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, idx) => {
                const docInfo = computeDocumentStatus(s.documents);
                return (
                  <tr key={s.id} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="border border-slate-300 px-2 py-1 text-center">{idx + 1}</td>
                    <td className="border border-slate-300 px-2 py-1 font-mono">
                      <div>{s.nis}</div>
                      <div className="text-[9px] text-slate-500">{s.nisn || '-'}</div>
                    </td>
                    <td className="border border-slate-300 px-2 py-1 font-semibold">{s.namaLengkap}</td>
                    <td className="border border-slate-300 px-2 py-1 text-center">
                      {s.jenisKelamin === 'Laki-laki' ? 'L' : 'P'}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">{s.kelasNama}</td>
                    <td className="border border-slate-300 px-2 py-1">
                      {s.tinggiBadan || '-'} / {s.beratBadan || '-'}
                    </td>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono">
                      {s.absensi?.sakit ?? 0}/{s.absensi?.izin ?? 0}/{s.absensi?.alpha ?? 0}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">{s.capaianTahfidz || '-'}</td>
                    <td className="border border-slate-300 px-2 py-1 text-center">
                      {docInfo.uploadedCount}/4
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="flex justify-end pt-6 text-xs">
            <div className="text-center min-w-[200px]">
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
              <p className="font-bold underline underline-offset-4">{SCHOOL_INFO.kepalaSekolah}</p>
            </div>
          </div>
        </section>
      )}

      {/* Modal Buku Induk Siswa */}
      {modalStudent && (
        <BukuIndukModal
          student={modalStudent}
          onClose={() => setModalStudent(null)}
          onRequestDelete={stu => setDeleteTarget(stu)}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi hapus data siswa"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 no-print"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">Hapus Data Siswa?</h2>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600">
              Biodata <strong className="text-slate-900">{deleteTarget.namaLengkap}</strong> (NIS{' '}
              <span className="font-mono">{deleteTarget.nis}</span>) akan dihapus dari Buku Induk lokal.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Ya, Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
