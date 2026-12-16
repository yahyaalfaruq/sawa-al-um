'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CalendarRange,
  ClipboardList,
  Database,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users
} from 'lucide-react';
import {
  getAverageScore,
  SCHOOL_INFO,
  StudentRecord
} from '@/lib/students-mock';
import { getOperatorSession, listStudents, OperatorSession } from '@/lib/students-store';
import { analyzeEarlySupport } from '@/lib/sawa-ai-engine';
import {
  filterStudentsForSession,
  getAssignedClassForSession,
  getAssignedSubjectsForSession,
  getRaporApprovals,
  getSiakadRoleLabel,
  normalizeSiakadRole,
  SIAKAD_TEACHING_SCHEDULE,
  SiakadRoleKey
} from '@/lib/siakad-rbac';

const DEFAULT_KKM = 75;

function getInitials(name: string): string {
  const parts = name
    .replace(/,.*$/, '')
    .replace(/^(Ustadz|Ustadzah)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function SiakadDashboardPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [session, setSession] = useState<OperatorSession | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [approvals, setApprovals] = useState<ReturnType<typeof getRaporApprovals>>({});

  useEffect(() => {
    const refresh = () => {
      setStudents(listStudents());
      setSession(getOperatorSession());
      setApprovals(getRaporApprovals());
    };
    refresh();
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    window.addEventListener('sawa-session-changed', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('sawa-session-changed', refresh);
    };
  }, []);

  const roleKey: SiakadRoleKey = useMemo(() => normalizeSiakadRole(session), [session]);
  const roleLabel = getSiakadRoleLabel(roleKey);
  const assignedClass = getAssignedClassForSession(session);
  const assignedSubjects = getAssignedSubjectsForSession(session);

  const scopedStudents = useMemo(
    () => filterStudentsForSession(students, session),
    [students, session]
  );

  const activeStudents = scopedStudents.filter(s => s.status === 'Aktif');
  const totalSakit = activeStudents.reduce((acc, s) => acc + (s.absensi?.sakit || 0), 0);
  const totalIzin = activeStudents.reduce((acc, s) => acc + (s.absensi?.izin || 0), 0);
  const totalAlpha = activeStudents.reduce((acc, s) => acc + (s.absensi?.alpha || 0), 0);

  const avgScores = activeStudents.map(s => getAverageScore(s.grades));
  const overallAvg = avgScores.length
    ? Math.round((avgScores.reduce((a, b) => a + b, 0) / avgScores.length) * 10) / 10
    : 0;
  const kkmPassCount = activeStudents.filter(s => getAverageScore(s.grades) >= DEFAULT_KKM).length;
  const earlySupportList = analyzeEarlySupport(scopedStudents, DEFAULT_KKM);

  const approvedCount = activeStudents.filter(
    s => approvals[s.id]?.status === 'Disetujui'
  ).length;

  const fullDateWita = now
    ? new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Makassar'
      }).format(now)
    : 'Memuat tanggal...';

  const digitalTimeWita = now
    ? new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Makassar'
      })
        .format(now)
        .replace(/\./g, ':')
    : '--:--:--';

  const userName = session?.name || 'Pengguna SIAKAD';

  return (
    <div className="space-y-6">
      {/* Hero Banner أهلاً وسهلاً */}
      <section className="rounded-xl bg-gradient-to-r from-[#0B3B24] to-[#15803D] text-white p-5 sm:p-6 border border-[#0B3B24] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-lg font-bold text-white shrink-0">
            {getInitials(userName)}
          </div>
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-bold tracking-wider text-amber-300 flex items-center gap-2">
              <span dir="rtl" className="text-sm font-bold">
                أهلاً وسهلاً
              </span>
              <span>•</span>
              <span className="uppercase tracking-[0.16em]">AHLAN WA SAHLAN</span>
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
              {userName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 font-semibold">
                {roleLabel}
              </span>
              <span className="text-emerald-100/90 font-medium">
                SIAKAD SAWA ISC
              </span>
              {roleKey === 'wali_kelas' && assignedClass && (
                <span className="text-emerald-100/90">• {assignedClass}</span>
              )}
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-950/50 border border-emerald-400/30 text-emerald-200 text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Online
              </span>
            </div>
          </div>
        </div>

        <div className="md:text-right shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-white/15 space-y-0.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
            TAHUN AJARAN {SCHOOL_INFO.academicYear}
          </p>
          <p className="text-xs sm:text-sm font-medium text-emerald-50">
            {fullDateWita}
          </p>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
            {digitalTimeWita}{' '}
            <span className="text-xs font-semibold text-emerald-200 uppercase">WITA</span>
          </p>
        </div>
      </section>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {roleKey === 'wali_kelas' ? 'Santri Rombel Binaan' : 'Santri Aktif'}
            </span>
            <Users className="w-4 h-4 text-[#0B3B24]" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
            {activeStudents.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 truncate">
            {roleKey === 'wali_kelas' && assignedClass
              ? assignedClass
              : 'KB SAWA, TK SAWA ISc & SD SAWA ISC'}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rata-rata Nilai</span>
            <Award className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">{overallAvg}</p>
          <p className="text-xs text-[#065F46] font-medium mt-1 tabular-nums">
            {kkmPassCount}/{activeStudents.length} tuntas KKM ({DEFAULT_KKM})
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rekap Ketidakhadiran</span>
            <CalendarCheck className="w-4 h-4 text-sky-700" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
            {totalSakit + totalIzin + totalAlpha}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            S: {totalSakit} • I: {totalIzin} • A: {totalAlpha}
          </p>
        </div>

        {roleKey === 'kepsek' ? (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Validasi E-Rapor</span>
              <ShieldCheck className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
              {approvedCount}/{activeStudents.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Rapor telah disetujui Kepsek</p>
          </div>
        ) : roleKey === 'guru' ? (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Mapel Diampu</span>
              <CalendarClock className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
              {assignedSubjects.length || 2}
            </p>
            <p className="text-xs text-slate-500 mt-1 truncate">
              {SIAKAD_TEACHING_SCHEDULE.length} sesi mengajar / pekan
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Monitoring Tahfidz</span>
              <BookOpen className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
              {activeStudents.filter(s => Boolean(s.capaianTahfidz?.trim())).length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Santri memiliki catatan hafalan</p>
          </div>
        )}
      </div>

      {/* Role-Specific Quick Modules */}
      {roleKey === 'admin' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/siakad/manajemen"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <SlidersHorizontal className="w-4 h-4 text-[#0B3B24]" strokeWidth={1.5} />
                <span>Manajemen Akun &amp; Rombel</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kelola 4 peran RBAC, pengaturan tahun ajaran 2026/2027, dan daftar rombongan belajar.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/pendataan"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <Database className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                <span>Buku Induk &amp; PSB</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sinkronisasi data induk santri KB/TK/SD, berkas NIK/NISN, dan pendaftaran PSB.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/rapor"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <Printer className="w-4 h-4 text-sky-700" strokeWidth={1.5} />
                <span>Cetak E-Rapor A4</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pratinjau &amp; cetak rapor resmi seluruh unit KB/TK/SD berkop Yayasan Al Umm Tabalong.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>
        </div>
      )}

      {roleKey === 'guru' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/siakad/jadwal"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <CalendarClock className="w-4 h-4 text-[#0B3B24]" strokeWidth={1.5} />
                <span>Jadwal Mengajar</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lihat jadwal mengajar mingguan per kelas dan jumlah pertemuan terlaksana.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/penilaian"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <ClipboardList className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                <span>Input Nilai &amp; Capaian Mapel</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Input skor rubrik dan nilai mata pelajaran yang diampu per kelas ajar.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/presensi"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <CalendarCheck className="w-4 h-4 text-sky-700" strokeWidth={1.5} />
                <span>Presensi Pertemuan</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Catat kehadiran santri pada pertemuan mata pelajaran Anda.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>
        </div>
      )}

      {roleKey === 'wali_kelas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/siakad/presensi"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <CalendarCheck className="w-4 h-4 text-[#0B3B24]" strokeWidth={1.5} />
                <span>Presensi Harian Rombel</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kelola Sakit, Izin, dan Alpha santri di kelas {assignedClass || 'binaan'}.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/tahfidz"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <BookOpen className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
                <span>Monitoring Tahfidz &amp; Iqro</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Perbarui capaian surah, Iqro, dan catatan muroja&apos;ah santri rombel Anda.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/laporan-berkala"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <CalendarRange className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                <span>Laporan Pekanan &amp; Foto</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Susun catatan pekanan/bulanan wali kelas dan kirim ringkasan ke orang tua.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>
        </div>
      )}

      {roleKey === 'kepsek' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/siakad/validasi"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <ShieldCheck className="w-4 h-4 text-[#0B3B24]" strokeWidth={1.5} />
                <span>Validasi &amp; Approval E-Rapor</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tinjau progres pengisian guru dan berikan persetujuan resmi sebelum rapor terbit.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/penilaian"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <ClipboardList className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                <span>Supervisi Nilai &amp; KKM</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pantau statistik ketuntasan KKM per jenjang dan kelas secara read-only.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>

          <Link
            href="/siakad/rapor"
            className="group bg-white border border-[#E2E8F0] hover:border-[#0B3B24]/50 rounded-lg p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#0B3B24]">
                <Printer className="w-4 h-4 text-sky-700" strokeWidth={1.5} />
                <span>Pratinjau E-Rapor A4</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Periksa tampilan akhir dokumen E-Rapor resmi sebelum disahkan.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B3B24] shrink-0 mt-1" />
          </Link>
        </div>
      )}

      {/* Inline AI: Analisis Dini Pendampingan (untuk Admin, Wali Kelas, Kepsek) */}
      {roleKey !== 'guru' && (
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Analisis Dini Pendampingan Santri (SAWA AI Mandiri)
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-[#065F46] tabular-nums">
              {earlySupportList.length} santri terdeteksi perlu perhatian
            </span>
          </div>

          {earlySupportList.length > 0 ? (
            <div className="divide-y divide-[#E2E8F0]">
              {earlySupportList.slice(0, 6).map(item => (
                <div
                  key={item.studentId}
                  className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className={`w-3.5 h-3.5 ${
                          item.severity === 'prioritas' ? 'text-rose-600' : 'text-[#D97706]'
                        }`}
                        strokeWidth={1.5}
                      />
                      <span className="text-xs font-bold text-[#0F172A]">
                        {item.namaLengkap}
                      </span>
                      <span className="text-[11px] text-[#475569]">• {item.kelasNama}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          item.severity === 'prioritas'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.severity === 'prioritas' ? 'Prioritas' : 'Perhatian'}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-1">
                      Temuan: {item.reasons.join('; ')}
                    </p>
                    <p className="text-xs text-[#065F46] mt-0.5">
                      Rekomendasi: {item.recommendation}
                    </p>
                  </div>
                  <Link
                    href={`/siakad/rapor?studentId=${item.studentId}`}
                    className="text-xs font-semibold text-[#065F46] hover:underline shrink-0"
                  >
                    Tinjau Rapor
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#475569]">
              Seluruh santri berada pada capaian nilai &amp; kehadiran yang baik.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
