'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CalendarPlus,
  CalendarRange,
  CheckSquare,
  FileText,
  Images,
  Printer,
  Save,
  Sparkles,
  Square
} from 'lucide-react';
import {
  createDefaultTkAssessment,
  PeriodicReportRecord,
  StudentMediaLog,
  StudentRecord,
  TkScale
} from '@/lib/students-mock';
import {
  getWaliAuthorizedStudents,
  getWaliSession,
  listPeriodicReports,
  listStudentMediaLogs,
  updateWaliProfile,
  upsertStudent
} from '@/lib/students-store';
import { generateHomeMurojaahPlan } from '@/lib/sawa-ai-engine';
import { ProfileSettingsPanel } from '@/components/ProfileSettingsPanel';
import { SawaHeroBanner } from '@/components/SawaHeroBanner';
import { DigitalRaporView } from '@/components/siakad/DigitalRaporView';
import { MediaPreviewCard } from '@/components/siakad/MediaPreviewCard';
import { useToast } from '@/components/ToastProvider';
import type { WaliTabId } from '@/components/wali/WaliShell';

const JUZ_30_SURAHS_16 = [
  'An-Nas',
  'Al-Falaq',
  'Al-Ikhlas',
  'Al-Lahab',
  'An-Nasr',
  'Al-Kafirun',
  'Al-Kautsar',
  'Al-Ma\'un',
  'Quraisy',
  'Al-Fiil',
  'Al-Humazah',
  'Al-Asr',
  'At-Takatsur',
  'Al-Qori\'ah',
  'Al-Adiyat',
  'Az-Zalzalah'
];

interface IzinRequestRecord {
  id: string;
  date: string;
  type: 'Sakit' | 'Izin';
  reason: string;
}

export default function WaliDashboardPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [activeStudentId, setActiveStudentId] = useState('');
  const [activeTab, setActiveTab] = useState<WaliTabId>('ringkasan');

  const [periodicReports, setPeriodicReports] = useState<PeriodicReportRecord[]>([]);
  const [reportFilter, setReportFilter] = useState<'semua' | 'pekanan' | 'bulanan'>('semua');
  const [mediaLogs, setMediaLogs] = useState<StudentMediaLog[]>([]);
  const [parentNote, setParentNote] = useState('');

  // Interactive Muroja'ah & Adab checklist state (persisted per student)
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>({});

  // Izin / Sakit form state
  const [izinDate, setIzinDate] = useState('2026-12-17');
  const [izinType, setIzinType] = useState<'Sakit' | 'Izin'>('Izin');
  const [izinReason, setIzinReason] = useState('');
  const [izinHistory, setIzinHistory] = useState<IzinRequestRecord[]>([]);

  const loadForSession = (overrideId?: string) => {
    const s = getWaliSession();
    const list = getWaliAuthorizedStudents(s);
    setStudents(list);
    const targetId = overrideId || s?.activeStudentId || list[0]?.id || '';
    setActiveStudentId(targetId);
  };

  useEffect(() => {
    loadForSession();
    const stuHandler = (e: Event) => {
      const custom = e as CustomEvent<string>;
      loadForSession(custom.detail);
    };
    const tabHandler = (e: Event) => {
      const custom = e as CustomEvent<WaliTabId>;
      if (custom.detail) setActiveTab(custom.detail);
    };
    const dataHandler = () => loadForSession();

    window.addEventListener('sawa-wali-student-changed', stuHandler);
    window.addEventListener('sawa-wali-tab-changed', tabHandler);
    window.addEventListener('sawa-data-updated', dataHandler);
    return () => {
      window.removeEventListener('sawa-wali-student-changed', stuHandler);
      window.removeEventListener('sawa-wali-tab-changed', tabHandler);
      window.removeEventListener('sawa-data-updated', dataHandler);
    };
  }, []);

  const student = useMemo(
    () => students.find(s => s.id === activeStudentId) || null,
    [students, activeStudentId]
  );

  useEffect(() => {
    if (!student) return;
    setPeriodicReports(listPeriodicReports(student.id));
    setMediaLogs(listStudentMediaLogs(student.id));
    setParentNote(student.tkAssessment?.tanggapanOrangTua || '');

    if (typeof window !== 'undefined') {
      try {
        const rawChecks = localStorage.getItem(`sawa_wali_checks_${student.id}`);
        setCheckedHabits(rawChecks ? JSON.parse(rawChecks) : {});
        const rawIzin = localStorage.getItem(`sawa_wali_izin_${student.id}`);
        setIzinHistory(rawIzin ? JSON.parse(rawIzin) : []);
      } catch {
        setCheckedHabits({});
        setIzinHistory([]);
      }
    }
  }, [student]);

  const murojaahPlan = useMemo(
    () => (student ? generateHomeMurojaahPlan(student) : null),
    [student]
  );

  const switchTab = (tab: WaliTabId) => {
    setActiveTab(tab);
    window.dispatchEvent(new CustomEvent('sawa-wali-tab-changed', { detail: tab }));
  };

  const toggleHabitCheck = (key: string) => {
    if (!student) return;
    const next = { ...checkedHabits, [key]: !checkedHabits[key] };
    setCheckedHabits(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`sawa_wali_checks_${student.id}`, JSON.stringify(next));
    }
    showToast('Checklist muroja\'ah & adab diperbarui.', 'success');
  };

  const handleSaveParentFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const updated: StudentRecord = {
      ...student,
      tkAssessment: {
        ...(student.tkAssessment || createDefaultTkAssessment(false)),
        tanggapanOrangTua: parentNote.trim()
      }
    };
    upsertStudent(updated);
    setStudents(prev => prev.map(s => (s.id === updated.id ? updated : s)));
    showToast('Refleksi / tanggapan orang tua tersinkron ke SIAKAD guru.', 'success');
  };

  const handleSubmitIzin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !izinReason.trim()) return;

    const newRecord: IzinRequestRecord = {
      id: `izin-${Date.now().toString(36)}`,
      date: izinDate,
      type: izinType,
      reason: izinReason.trim()
    };
    const nextHistory = [newRecord, ...izinHistory];
    setIzinHistory(nextHistory);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`sawa_wali_izin_${student.id}`, JSON.stringify(nextHistory));
    }

    const updatedAbsensi = {
      ...student.absensi,
      sakit:
        izinType === 'Sakit'
          ? (student.absensi?.sakit ?? 0) + 1
          : student.absensi?.sakit ?? 0,
      izin:
        izinType === 'Izin'
          ? (student.absensi?.izin ?? 0) + 1
          : student.absensi?.izin ?? 0
    };
    const updatedStudent = { ...student, absensi: updatedAbsensi };
    upsertStudent(updatedStudent);
    setStudents(prev => prev.map(s => (s.id === updatedStudent.id ? updatedStudent : s)));
    setIzinReason('');
    showToast(`Pengajuan ${izinType} tanggal ${izinDate} tercatat di rekap.`, 'success');
  };

  const filteredReports = useMemo(() => {
    if (reportFilter === 'semua') return periodicReports;
    return periodicReports.filter(r => r.type === reportFilter);
  }, [periodicReports, reportFilter]);

  if (!student) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center text-xs text-[#475569]">
        Memuat data ananda...
      </div>
    );
  }

  // Build 16 Surah Juz 30 grid status
  const tkTahfizhMap = new Map<string, TkScale>(
    (student.tkAssessment?.tahfizh || []).map(item => [
      item.materi.replace(/^QS\.\s*/i, '').toLowerCase(),
      item.nilai
    ])
  );

  const surah16Rows = JUZ_30_SURAHS_16.map((surah, idx) => {
    const matched = tkTahfizhMap.get(surah.toLowerCase());
    const fallbackStatus: TkScale =
      student.jenjang === 'SD SAWA ISC'
        ? idx < 12
          ? 'BSH'
          : 'MB'
        : matched || 'BSH';
    return { surah, status: fallbackStatus };
  });

  return (
    <div className="space-y-6">
      {/* TAB 1: RINGKASAN */}
      {activeTab === 'ringkasan' && (() => {
        const currentWali = getWaliSession();
        return (
        <div className="space-y-6">
          <SawaHeroBanner
            userName={currentWali?.parentName || student.namaAyah || 'Wali Santri'}
            roleLabel="Wali Santri"
            portalLabel="Portal Wali SAWA ISC"
            subLabel={`Ananda: ${student.namaLengkap} (${student.kelasNama})`}
            avatarUrl={currentWali?.avatarUrl}
          />

          {/* Profil Ananda */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                {student.jenjang} • {student.kelasNama}
              </p>
              <h1 className="text-xl font-bold text-[#0F172A] mt-0.5">
                {student.namaLengkap}
              </h1>
              <p className="text-xs text-[#475569] mt-0.5">
                NIS <span className="font-mono tabular-nums">{student.nis}</span> • Wali Kelas:{' '}
                {student.waliKelas}
              </p>
            </div>
            <div className="text-xs text-[#475569] sm:text-right">
              <p className="font-semibold text-[#0F172A]">{student.semesterLabel}</p>
              <p className="tabular-nums mt-0.5">
                TB: <strong>{student.tinggiBadan || '-'}</strong> • BB:{' '}
                <strong>{student.beratBadan || '-'}</strong>
              </p>
            </div>
          </section>

          {/* 4 KPI Ringkas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475569]">Kehadiran (S/I/A)</span>
                <CalendarCheck className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
              </div>
              <p className="text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
                {student.absensi?.sakit ?? 0} / {student.absensi?.izin ?? 0} /{' '}
                {student.absensi?.alpha ?? 0}
              </p>
              <p className="text-[11px] text-[#475569] mt-1">Sakit • Izin • Alpha</p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475569]">Capaian Tahfidz</span>
                <BookOpen className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-bold text-[#0F172A] mt-2 line-clamp-2">
                {student.capaianTahfidz || 'Juz 30'}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475569]">Progres Iqro</span>
                <BookOpen className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
              </div>
              <p className="text-xs font-medium text-[#0F172A] mt-2 line-clamp-2">
                {student.tkAssessment?.iqroNarasi ||
                  student.catatanTahfidz ||
                  `Progres Iqro Ananda ${student.namaPanggilan || student.namaLengkap} sesuai target`}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475569]">Status E-Rapor</span>
                <FileText className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-bold text-[#065F46] mt-2">Siap Pratinjau &amp; Cetak</p>
              <p className="text-[11px] text-[#475569] mt-1">Terverifikasi QR Resmi</p>
            </div>
          </div>

          {/* Ringkasan Panduan Pekan Ini + Pintasan */}
          {murojaahPlan && (
            <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Ringkasan Panduan Pekan Ini
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab('tahfidz')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline"
                >
                  <span>Buka Checklist</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              <p className="text-xs text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3">
                {murojaahPlan.focusSummary}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => switchTab('tahfidz')}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A]"
                >
                  Tahfidz &amp; Muroja&apos;ah
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('laporan')}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A]"
                >
                  Laporan &amp; Ajukan Izin
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('rapor')}
                  className="px-3 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold"
                >
                  Refleksi &amp; E-Rapor A4
                </button>
              </div>
            </section>
          )}
        </div>
        );
      })()}

      {/* TAB 2: TAHFIDZ & MUROJA'AH */}
      {activeTab === 'tahfidz' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Status 16 Surah Juz 30 &amp; Progres Iqro
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {student.tkAssessment?.iqroNarasi || student.capaianTahfidz}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {surah16Rows.map((row, i) => (
                <div
                  key={row.surah}
                  className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-lg p-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-medium text-[#0F172A] truncate">
                    <span className="text-[#475569] tabular-nums mr-1">{i + 1}.</span>
                    {row.surah}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 ${
                      row.status === 'BSB' || row.status === 'BSH'
                        ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
                        : 'bg-amber-50 text-[#D97706] border-amber-200'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {murojaahPlan && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  Checklist Muroja&apos;ah Interaktif
                </h3>
                <div className="space-y-2">
                  {murojaahPlan.murojaahChecklist.map((item, idx) => {
                    const key = `mur-${idx}`;
                    const checked = Boolean(checkedHabits[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleHabitCheck(key)}
                        className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-emerald-50/40 text-left text-xs transition-colors"
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#065F46] shrink-0 mt-0.5" strokeWidth={1.5} />
                        ) : (
                          <Square className="w-4 h-4 text-[#475569] shrink-0 mt-0.5" strokeWidth={1.5} />
                        )}
                        <span className={checked ? 'line-through text-[#475569]' : 'text-[#0F172A]'}>
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                  Checklist Adab Harian di Rumah
                </h3>
                <div className="space-y-2">
                  {murojaahPlan.adabHabits.map((item, idx) => {
                    const key = `adab-${idx}`;
                    const checked = Boolean(checkedHabits[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleHabitCheck(key)}
                        className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-amber-50/40 text-left text-xs transition-colors"
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" strokeWidth={1.5} />
                        ) : (
                          <Square className="w-4 h-4 text-[#475569] shrink-0 mt-0.5" strokeWidth={1.5} />
                        )}
                        <span className={checked ? 'line-through text-[#475569]' : 'text-[#0F172A]'}>
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LAPORAN BERKALA & IZIN */}
      {activeTab === 'laporan' && (
        <div className="space-y-6">
          {/* Ajukan Izin / Sakit Ananda */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <CalendarPlus className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Ajukan Izin / Sakit Ananda
              </h2>
            </div>

            <form onSubmit={handleSubmitIzin} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={izinDate}
                  onChange={e => setIzinDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Jenis
                </label>
                <select
                  value={izinType}
                  onChange={e => setIzinType(e.target.value as 'Sakit' | 'Izin')}
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                >
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                </select>
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Keterangan
                </label>
                <input
                  type="text"
                  required
                  value={izinReason}
                  onChange={e => setIzinReason(e.target.value)}
                  placeholder="Contoh: Demam ringan / acara keluarga"
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold"
                >
                  Kirim Izin
                </button>
              </div>
            </form>

            {izinHistory.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                {izinHistory.slice(0, 3).map(iz => (
                  <div
                    key={iz.id}
                    className="flex items-center justify-between text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2"
                  >
                    <span>
                      <strong className="text-[#065F46]">{iz.type}</strong> • {iz.reason}
                    </span>
                    <span className="text-[#475569] tabular-nums">{iz.date}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Laporan Berkala + Filter */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <CalendarRange className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Laporan Pekanan &amp; Bulanan ({filteredReports.length})
                </h2>
              </div>
              <div className="inline-flex gap-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-1">
                {(['semua', 'pekanan', 'bulanan'] as const).map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setReportFilter(f)}
                    className={`px-3 py-1 rounded text-xs font-semibold capitalize ${
                      reportFilter === f
                        ? 'bg-[#065F46] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredReports.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReports.map(rep => (
                  <div
                    key={rep.id}
                    className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-lg p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#065F46] uppercase">
                        {rep.type === 'pekanan' ? 'Laporan Pekanan' : 'Laporan Bulanan'} •{' '}
                        {rep.periodLabel}
                      </span>
                      <span className="text-[#475569] tabular-nums">{rep.date}</span>
                    </div>
                    <p className="text-[#0F172A]">
                      <strong>Ibadah &amp; Adab:</strong> {rep.ibadahAdab}
                    </p>
                    <p className="text-[#0F172A]">
                      <strong>Tahfidz &amp; Iqro:</strong> {rep.tahfidzIqroProgress}
                    </p>
                    <p className="text-[#475569]">
                      <strong>Catatan Guru:</strong> {rep.teacherNote}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#475569]">
                Belum ada catatan laporan pada filter ini.
              </p>
            )}
          </section>

          {/* Galeri Foto & Video Perkembangan */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <Images className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Galeri Foto &amp; Video Kegiatan Ananda ({mediaLogs.length})
              </h2>
            </div>
            {mediaLogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mediaLogs.map(m => (
                  <MediaPreviewCard key={m.id} item={m} />
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#475569]">
                Belum ada dokumentasi foto atau video untuk ananda.
              </p>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: REFLEKSI & E-RAPOR A4 */}
      {activeTab === 'rapor' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveParentFeedback}
            className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3 no-print"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Refleksi Orang Tua (Tersinkron ke SIAKAD)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('sawa-bot-open'))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-emerald-50 text-[#065F46] text-xs font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
                  <span>Bantu Susun via SAWA Bot</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold"
                >
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Simpan Refleksi</span>
                </button>
              </div>
            </div>
            <textarea
              rows={3}
              value={parentNote}
              onChange={e => setParentNote(e.target.value)}
              placeholder="Tulis refleksi atau tanggapan orang tua untuk perkembangan ananda..."
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </form>

          <section className="space-y-3">
            <div className="flex items-center justify-between no-print">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Pratinjau &amp; Cetak E-Rapor A4 Resmi
              </h2>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold"
              >
                <Printer className="w-4 h-4" strokeWidth={1.5} />
                <span>Cetak / Simpan PDF A4</span>
              </button>
            </div>
            <DigitalRaporView student={student} isPublicVerify />
          </section>
        </div>
      )}
      {activeTab === 'profil' && (() => {
        const waliSession = getWaliSession();
        if (!waliSession) return null;
        return (
          <ProfileSettingsPanel
            key={`${waliSession.identifier}-${waliSession.parentName}`}
            name={waliSession.parentName}
            loginIdentifier={waliSession.identifier}
            loginLabel="Email, No. WhatsApp, atau NIS"
            roleLabel="Wali Santri"
            statusLabel={waliSession.mode === 'auth' ? 'Akun Terverifikasi' : 'Mode Demo Lokal'}
            scopeLabel={`Wali dari ${student.namaLengkap} (${student.kelasNama})`}
            phone={waliSession.phone || student.waAyah || student.waIbu}
            address={waliSession.address || student.alamatLengkap}
            avatarUrl={waliSession.avatarUrl}
            useSupabaseAuth={false}
            passwordAliasKeys={[
              student.nis,
              student.waAyah || '',
              student.waIbu || '',
              student.emailWali || ''
            ]}
            familyFields={{
              namaAyah: student.namaAyah || '',
              waAyah: student.waAyah || '',
              namaIbu: student.namaIbu || '',
              waIbu: student.waIbu || '',
              emailWali: student.emailWali || waliSession.emailWali || ''
            }}
            onSaveProfile={patch => {
              updateWaliProfile({
                parentName: patch.name,
                identifier: patch.loginIdentifier,
                phone: patch.phone,
                address: patch.address,
                avatarUrl: patch.avatarUrl,
                ...(patch.familyFields
                  ? {
                      namaAyah: patch.familyFields.namaAyah,
                      waAyah: patch.familyFields.waAyah,
                      namaIbu: patch.familyFields.namaIbu,
                      waIbu: patch.familyFields.waIbu,
                      emailWali: patch.familyFields.emailWali
                    }
                  : {})
              });
              if (patch.familyFields) {
                setStudents(prev =>
                  prev.map(s => ({
                    ...s,
                    namaAyah: patch.familyFields!.namaAyah,
                    waAyah: patch.familyFields!.waAyah,
                    namaIbu: patch.familyFields!.namaIbu,
                    waIbu: patch.familyFields!.waIbu,
                    emailWali: patch.familyFields!.emailWali,
                    alamatLengkap: patch.address
                  }))
                );
              }
              showToast(
                'Profil keluarga & kontak login Ayah/Ibu berhasil diperbarui.',
                'success'
              );
            }}
          />
        );
      })()}
    </div>
  );
}
