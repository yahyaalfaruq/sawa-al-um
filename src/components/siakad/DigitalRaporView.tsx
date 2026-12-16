'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Images,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import {
  getAverageScore,
  getGradePredicate,
  SCHOOL_INFO,
  StudentMediaLog,
  StudentRecord
} from '@/lib/students-mock';
import { listStudentMediaLogs, upsertStudent } from '@/lib/students-store';
import { composeStudentReflection } from '@/lib/sawa-ai-engine';
import { useToast } from '@/components/ToastProvider';
import { QrCodeSvg } from './QrCodeSvg';
import { MediaPreviewCard } from './MediaPreviewCard';
import { TkRaporView } from './TkRaporView';
import { OfficialPrintFooter, OfficialPrintHeader } from './OfficialPrintHeader';

const DEFAULT_KKM = 75;

type RaporTab = 'nilai' | 'tahfidz' | 'kehadiran' | 'refleksi' | 'portofolio';

function formatWaNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return digits;
}

interface DigitalRaporViewProps {
  student: StudentRecord;
  isPublicVerify?: boolean;
}

export function DigitalRaporView({
  student,
  isPublicVerify = false
}: DigitalRaporViewProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<RaporTab>('nilai');
  const [showA4Preview, setShowA4Preview] = useState(false);
  const [origin, setOrigin] = useState('https://siakad.sawaisc.com');
  const [mediaLogs, setMediaLogs] = useState<StudentMediaLog[]>([]);
  const [reflectionText, setReflectionText] = useState(student.teacherReflection || '');

  useEffect(() => {
    setReflectionText(student.teacherReflection || '');
  }, [student.id, student.teacherReflection]);

  const handleComposeReflection = () => {
    const composed = composeStudentReflection(student);
    setReflectionText(composed);
    upsertStudent({ ...student, teacherReflection: composed });
    showToast('Refleksi wali kelas disusun otomatis oleh SAWA AI.', 'success');
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
    setMediaLogs(listStudentMediaLogs(student.id));
  }, [student.id]);

  const verifyUrl = `${origin}/verifikasi/${student.nis}`;
  const isTkOrKb = student.jenjang === 'TK SAWA ISc' || student.jenjang === 'KB SAWA';
  const avg = getAverageScore(student.grades);
  const pred = getGradePredicate(avg);
  const tuntasCount = (student.grades || []).filter(g => g.score >= DEFAULT_KKM).length;

  const handleSendWhatsApp = () => {
    const targetWa = formatWaNumber(
      student.waAyah || student.waIbu || student.waWali || ''
    );
    const lines = isTkOrKb
      ? [
          `*E-RAPOR DIGITAL TK SAWA ISc*`,
          `${SCHOOL_INFO.yayasan}`,
          `────────────────────────`,
          `Nama Anak   : *${student.namaLengkap}*`,
          `NIS         : ${student.nis}`,
          `Kelas       : ${student.kelasNama}`,
          `Semester    : ${student.tkAssessment?.semesterTa || student.semesterLabel}`,
          ``,
          `• Capaian Tahfidz : ${student.capaianTahfidz || '-'}`,
          `• Fisik (TB/BB)   : ${student.tinggiBadan} / ${student.beratBadan}`,
          ``,
          `Akses Rapor Digital & Portofolio Anak:`,
          verifyUrl,
          ``,
          `Jazakumullahu khairan.`,
          `Guru Kelas: ${student.waliKelas}`
        ]
      : [
          `*E-RAPOR DIGITAL SAWA ISC*`,
          `${SCHOOL_INFO.yayasan}`,
          `────────────────────────`,
          `Nama Santri : *${student.namaLengkap}*`,
          `NIS         : ${student.nis}`,
          `Kelas       : ${student.kelasNama} (${student.fase})`,
          `Semester    : ${student.semesterLabel}`,
          ``,
          `*Ringkasan Capaian:*`,
          `• Rata-rata Nilai : *${avg}* (Predikat ${pred})`,
          `• Ketuntasan KKM  : ${tuntasCount}/${(student.grades || []).length} Mapel`,
          `• Capaian Tahfidz : ${student.capaianTahfidz || '-'}`,
          `• Presensi (S/I/A): ${student.absensi?.sakit ?? 0} / ${student.absensi?.izin ?? 0} / ${student.absensi?.alpha ?? 0}`,
          ``,
          `Akses Rapor Digital & Portofolio Anak:`,
          verifyUrl,
          ``,
          `Jazakumullahu khairan.`,
          `Wali Kelas: ${student.waliKelas}`
        ];
    const encoded = encodeURIComponent(lines.join('\n'));
    const waUrl = targetWa
      ? `https://wa.me/${targetWa}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  if (isTkOrKb) {
    return (
      <TkRaporView
        student={student}
        verifyUrl={verifyUrl}
        mediaLogs={mediaLogs}
        isPublicVerify={isPublicVerify}
        onSendWhatsApp={handleSendWhatsApp}
      />
    );
  }

  const tabs: { id: RaporTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'nilai', label: 'Nilai Akhir 14 Mapel', icon: Award },
    { id: 'tahfidz', label: 'Capaian Tahfidz & Adab', icon: BookOpen },
    { id: 'kehadiran', label: 'Kehadiran & Fisik TB/BB', icon: Activity },
    { id: 'refleksi', label: 'Refleksi Wali Kelas', icon: FileText },
    { id: 'portofolio', label: `Portofolio Perkembangan (${mediaLogs.length})`, icon: Images }
  ];

  return (
    <div className="space-y-6">
      {/* Action Bar - Hidden on Print */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#065F46]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[#0F172A]">{student.namaLengkap}</h2>
              <span className="px-2 py-0.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-mono font-semibold text-[#065F46] tabular-nums">
                NIS {student.nis}
              </span>
            </div>
            <p className="text-xs text-[#475569]">
              {student.jenjang} • {student.kelasNama} • Wali Kelas: {student.waliKelas}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowA4Preview(v => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold transition-colors"
          >
            <QrCode className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
            <span>{showA4Preview ? 'Mode Pratinjau Interaktif' : 'Pratinjau Lembar A4'}</span>
          </button>

          {!isPublicVerify && (
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#065F46] text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
              <span>Kirim Rapor via WhatsApp</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" strokeWidth={1.5} />
            <span>Cetak Rapor A4</span>
          </button>
        </div>
      </div>

      {/* Interactive Digital Report Mode - Hidden on Print & when A4 Preview toggled */}
      {!showA4Preview && (
        <div className="space-y-4 no-print">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Rata-rata Nilai
              </p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                {avg} <span className="text-sm font-semibold text-[#065F46]">({pred})</span>
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Ketuntasan KKM {DEFAULT_KKM}
              </p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                {tuntasCount}/{(student.grades || []).length}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Presensi (S / I / A)
              </p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                {student.absensi?.sakit ?? 0} / {student.absensi?.izin ?? 0} / {student.absensi?.alpha ?? 0}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Fisik (TB / BB)
              </p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                {student.tinggiBadan || '-'} / {student.beratBadan || '-'}
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="border-b border-[#E2E8F0] px-2 pt-2 flex items-center gap-1 overflow-x-auto">
              {tabs.map(tab => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#065F46] text-[#065F46]'
                        : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5">
              {activeTab === 'nilai' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569] uppercase">
                        <th className="px-3 py-2.5 font-semibold w-10">No</th>
                        <th className="px-3 py-2.5 font-semibold">Mata Pelajaran</th>
                        <th className="px-3 py-2.5 font-semibold text-center w-20">KKM</th>
                        <th className="px-3 py-2.5 font-semibold text-center w-20">Nilai</th>
                        <th className="px-3 py-2.5 font-semibold text-center w-20">Predikat</th>
                        <th className="px-3 py-2.5 font-semibold text-center w-24">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {(student.grades || []).map((g, i) => {
                        const pass = g.score >= DEFAULT_KKM;
                        return (
                          <tr key={g.subject} className="hover:bg-[#F8FAFC]">
                            <td className="px-3 py-2.5 text-[#475569] tabular-nums">{i + 1}</td>
                            <td className="px-3 py-2.5 font-medium text-[#0F172A]">{g.subject}</td>
                            <td className="px-3 py-2.5 text-center font-mono text-[#475569] tabular-nums">
                              {DEFAULT_KKM}
                            </td>
                            <td className="px-3 py-2.5 text-center font-mono font-bold text-[#0F172A] tabular-nums">
                              {g.score}
                            </td>
                            <td className="px-3 py-2.5 text-center font-bold text-[#065F46]">
                              {getGradePredicate(g.score)}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold ${
                                  pass
                                    ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
                                    : 'bg-amber-50 text-[#D97706] border-amber-200'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
                                {pass ? 'Tuntas' : 'Remedial'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'tahfidz' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-[#E2E8F0] rounded-lg p-4 bg-[#F8FAFC] space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
                      Capaian Hafalan Al-Qur&apos;an
                    </p>
                    <p className="text-sm font-bold text-[#0F172A]">
                      {student.capaianTahfidz || '-'}
                    </p>
                  </div>
                  <div className="border border-[#E2E8F0] rounded-lg p-4 bg-[#F8FAFC] space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                      Catatan Tahfidz &amp; Adab
                    </p>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {student.catatanTahfidz || '-'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'kehadiran' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                      Rekap Ketidakhadiran Semester
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded p-3">
                        <p className="text-[11px] text-[#475569]">Sakit</p>
                        <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                          {student.absensi?.sakit ?? 0}
                        </p>
                      </div>
                      <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded p-3">
                        <p className="text-[11px] text-[#475569]">Izin</p>
                        <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                          {student.absensi?.izin ?? 0}
                        </p>
                      </div>
                      <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded p-3">
                        <p className="text-[11px] text-[#475569]">Alpha</p>
                        <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                          {student.absensi?.alpha ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="border border-[#E2E8F0] rounded-lg p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                      Pertumbuhan Fisik Santri
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded p-3">
                        <p className="text-[11px] text-[#475569]">Tinggi Badan</p>
                        <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                          {student.tinggiBadan || '-'}
                        </p>
                      </div>
                      <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded p-3">
                        <p className="text-[11px] text-[#475569]">Berat Badan</p>
                        <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                          {student.beratBadan || '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'refleksi' && (
                <div className="space-y-4">
                  <div className="border border-[#E2E8F0] rounded-lg p-4 bg-[#F8FAFC] space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
                        Refleksi &amp; Catatan Wali Kelas ({student.waliKelas})
                      </p>
                      {!isPublicVerify && (
                        <button
                          type="button"
                          onClick={handleComposeReflection}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-emerald-50 text-[#065F46] text-xs font-semibold transition-colors self-start"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
                          <span>Susun Refleksi Otomatis</span>
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[#0F172A] leading-relaxed">
                      {reflectionText ||
                        'Ananda menunjukkan perkembangan adab dan semangat belajar yang baik.'}
                    </p>
                  </div>
                  <div className="border border-[#E2E8F0] rounded-lg p-4 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
                        <span>Verifikasi Keaslian Rapor Digital</span>
                      </p>
                      <p className="text-xs text-[#475569] font-mono break-all">{verifyUrl}</p>
                    </div>
                    <QrCodeSvg value={verifyUrl} size={76} />
                  </div>
                </div>
              )}

              {activeTab === 'portofolio' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#475569]">
                      Linimasa foto &amp; video perkembangan pribadi {student.namaLengkap}
                    </p>
                    {!isPublicVerify && (
                      <Link
                        href={`/siakad/perkembangan?nis=${student.nis}`}
                        className="text-xs font-semibold text-[#065F46] hover:underline"
                      >
                        + Tambah Dokumentasi
                      </Link>
                    )}
                  </div>
                  {mediaLogs.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {mediaLogs.map(item => (
                        <MediaPreviewCard key={item.id} item={item} />
                      ))}
                    </div>
                  ) : (
                    <div className="border border-[#E2E8F0] rounded-lg p-8 text-center text-xs text-[#475569] bg-[#F8FAFC]">
                      Belum ada dokumentasi foto/video perkembangan untuk santri ini.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Official A4 Sheet: Visible when toggled OR during @media print */}
      <article
        className={`${
          showA4Preview ? 'block' : 'hidden print:block'
        } print-sheet bg-white border border-black p-6 sm:p-10 max-w-[210mm] mx-auto print:border-0 font-['Times_New_Roman',Times,serif] text-black`}
      >
        <OfficialPrintHeader unitType="sd" />

        <h3 className="text-sm font-bold text-center uppercase tracking-wider mb-3">
          Laporan Hasil Belajar Peserta Didik (E-Rapor)
        </h3>

        {/* Blok Identitas 2 Kolom */}
        <section className="grid grid-cols-2 gap-x-8 gap-y-1 text-xs mb-4 border border-black p-3">
          <div className="flex justify-between gap-2">
            <span>Nama Peserta Didik</span>
            <span className="font-bold">{student.namaLengkap}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Fase</span>
            <span className="font-bold">{student.fase}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>NIS / NISN</span>
            <span className="font-mono font-bold tabular-nums">
              {student.nis} / {student.nisn || '-'}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Semester</span>
            <span className="font-bold">{student.semesterLabel}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Kelas</span>
            <span className="font-bold">{student.kelasNama}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Tahun Pelajaran</span>
            <span className="font-bold tabular-nums">{SCHOOL_INFO.academicYear}</span>
          </div>
        </section>

        {/* Tabel Nilai Dinamis */}
        <section className="mb-4">
          <h4 className="text-xs font-bold uppercase tracking-wider mb-1.5">
            A. Capaian Kompetensi Akademik (KKM {DEFAULT_KKM})
          </h4>
          <table className="w-full text-xs border border-black border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-black px-2 py-1.5 text-center w-9">No</th>
                <th className="border border-black px-2.5 py-1.5 text-left">Muatan Pelajaran</th>
                <th className="border border-black px-2 py-1.5 text-center w-16">Nilai Akhir</th>
                <th className="border border-black px-2 py-1.5 text-center w-16">Predikat</th>
                <th className="border border-black px-2.5 py-1.5 text-left">Capaian Kompetensi</th>
              </tr>
            </thead>
            <tbody>
              {(student.grades || []).map((g, i) => (
                <tr key={g.subject}>
                  <td className="border border-black px-2 py-1 text-center tabular-nums">{i + 1}</td>
                  <td className="border border-black px-2.5 py-1 font-medium">{g.subject}</td>
                  <td className="border border-black px-2 py-1 text-center font-bold tabular-nums">
                    {g.score}
                  </td>
                  <td className="border border-black px-2 py-1 text-center font-bold">
                    {getGradePredicate(g.score)}
                  </td>
                  <td className="border border-black px-2.5 py-1">
                    {g.competency ||
                      (g.score >= DEFAULT_KKM
                        ? 'Tuntas menguasai kompetensi dengan baik.'
                        : 'Perlu penguatan kompetensi dasar.')}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold">
                <td colSpan={2} className="border border-black px-2.5 py-1.5 text-right">
                  Rata-Rata Nilai Keseluruhan
                </td>
                <td className="border border-black px-2 py-1.5 text-center tabular-nums">
                  {avg}
                </td>
                <td className="border border-black px-2 py-1.5 text-center">{pred}</td>
                <td className="border border-black px-2.5 py-1.5 text-[11px]">
                  {tuntasCount}/{(student.grades || []).length} Mapel Tuntas KKM
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Pertumbuhan Fisik & Ketidakhadiran */}
        <section className="grid grid-cols-2 gap-4 mb-4 text-xs break-inside-avoid">
          <div className="border border-black p-3">
            <h4 className="font-bold uppercase tracking-wider mb-1.5">
              B. Pertumbuhan Fisik &amp; Tahfidz
            </h4>
            <p className="tabular-nums">
              Tinggi Badan: <strong>{student.tinggiBadan || '-'}</strong> | Berat Badan:{' '}
              <strong>{student.beratBadan || '-'}</strong>
            </p>
            <p className="mt-1.5">
              Capaian Tahfidz: <strong>{student.capaianTahfidz || '-'}</strong>
            </p>
          </div>

          <div className="border border-black p-3">
            <h4 className="font-bold uppercase tracking-wider mb-1.5">
              C. Ketidakhadiran
            </h4>
            <table className="w-full text-[11px] border border-black border-collapse">
              <tbody>
                <tr>
                  <td className="border border-black px-2 py-1">Sakit</td>
                  <td className="border border-black px-2 py-1 text-center font-bold tabular-nums w-16">
                    {student.absensi?.sakit ?? 0} hari
                  </td>
                </tr>
                <tr>
                  <td className="border border-black px-2 py-1">Izin</td>
                  <td className="border border-black px-2 py-1 text-center font-bold tabular-nums w-16">
                    {student.absensi?.izin ?? 0} hari
                  </td>
                </tr>
                <tr>
                  <td className="border border-black px-2 py-1">Tanpa Keterangan</td>
                  <td className="border border-black px-2 py-1 text-center font-bold tabular-nums w-16">
                    {student.absensi?.alpha ?? 0} hari
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Refleksi Wali Kelas (Mulai Halaman 2 bersama Tanda Tangan & QR) */}
        <section className="print:break-before-page print:pt-10 mb-6 break-inside-avoid">
          <div className="border border-black p-3 text-xs">
            <h4 className="font-bold uppercase tracking-wider mb-1">
              D. Refleksi Wali Kelas
            </h4>
            <p className="leading-relaxed">
              {reflectionText ||
                'Ananda menunjukkan perkembangan adab dan semangat belajar yang baik.'}
            </p>
          </div>
        </section>

        {/* Tanda Tangan */}
        <footer className="space-y-4 break-inside-avoid">
          <div className="grid grid-cols-3 gap-4 text-xs text-center pt-2">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Orang Tua / Wali</p>
              <div className="h-14" />
              <p className="font-bold underline">
                {student.namaAyah || student.namaWali || '...........................'}
              </p>
            </div>
            <div>
              <p>Tabalong, Desember 2026</p>
              <p className="font-bold">Wali Kelas</p>
              <div className="h-14" />
              <p className="font-bold underline">{student.waliKelas}</p>
            </div>
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Kepala SD SAWA Islamic School</p>
              <div className="h-14" />
              <p className="font-bold underline">{SCHOOL_INFO.kepalaSekolah}</p>
            </div>
          </div>

          <OfficialPrintFooter verifyUrl={verifyUrl} pageLabel="E-Rapor Resmi • SD SAWA Islamic School" />
        </footer>
      </article>
    </div>
  );
}
