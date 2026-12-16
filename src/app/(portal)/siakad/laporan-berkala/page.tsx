'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarRange,
  CheckCircle2,
  MessageCircle,
  Plus,
  Printer,
  Trash2
} from 'lucide-react';
import {
  getAverageScore,
  PeriodicReportRecord,
  PeriodicReportType,
  SCHOOL_INFO,
  StudentRecord
} from '@/lib/students-mock';
import {
  deletePeriodicReport,
  getOperatorSession,
  listPeriodicReports,
  listStudents,
  upsertPeriodicReport
} from '@/lib/students-store';
import { useToast } from '@/components/ToastProvider';

function formatWaNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

export default function SiakadLaporanBerkalaPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [activeTab, setActiveTab] = useState<PeriodicReportType>('pekanan');
  const [reports, setReports] = useState<PeriodicReportRecord[]>([]);

  // Form states
  const [periodLabel, setPeriodLabel] = useState('Pekan 3 • Desember 2026');
  const [date, setDate] = useState('2026-12-15');
  const [ibadahAdab, setIbadahAdab] = useState('');
  const [tahfidzIqroProgress, setTahfidzIqroProgress] = useState('');
  const [teacherNote, setTeacherNote] = useState('');
  const [characterHighlight, setCharacterHighlight] = useState('');

  useEffect(() => {
    const active = listStudents().filter(s => s.status === 'Aktif');
    setStudents(active);
    if (active.length > 0) {
      setSelectedId(active[0].id);
    }
  }, []);

  const selectedStudent = useMemo(
    () => students.find(s => s.id === selectedId) || null,
    [students, selectedId]
  );

  useEffect(() => {
    if (!selectedStudent) return;
    setReports(listPeriodicReports(selectedStudent.id, activeTab));
    setPeriodLabel(
      activeTab === 'pekanan' ? 'Pekan 3 • Desember 2026' : 'Desember 2026'
    );
  }, [selectedStudent, activeTab]);

  const avgScore = selectedStudent ? getAverageScore(selectedStudent.grades) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    const session = getOperatorSession();
    upsertPeriodicReport({
      studentId: selectedStudent.id,
      nis: selectedStudent.nis,
      type: activeTab,
      periodLabel: periodLabel.trim(),
      date,
      ibadahAdab: ibadahAdab.trim(),
      tahfidzIqroProgress: tahfidzIqroProgress.trim(),
      teacherNote: teacherNote.trim(),
      characterHighlight:
        activeTab === 'bulanan' ? characterHighlight.trim() : undefined,
      monthlyAvgScore: activeTab === 'bulanan' ? avgScore : undefined,
      monthlyAttendance:
        activeTab === 'bulanan' ? selectedStudent.absensi : undefined,
      authorName: session?.name || selectedStudent.waliKelas
    });

    setReports(listPeriodicReports(selectedStudent.id, activeTab));
    setIbadahAdab('');
    setTahfidzIqroProgress('');
    setTeacherNote('');
    setCharacterHighlight('');
    showToast(
      `Laporan ${activeTab} ${selectedStudent.namaPanggilan} berhasil disimpan.`,
      'success'
    );
  };

  const handleDelete = (id: string) => {
    deletePeriodicReport(id);
    if (selectedStudent) {
      setReports(listPeriodicReports(selectedStudent.id, activeTab));
    }
    showToast('Catatan laporan dihapus.', 'info');
  };

  const handleSendWhatsApp = (rep: PeriodicReportRecord) => {
    if (!selectedStudent) return;
    const targetWa = formatWaNumber(
      selectedStudent.waAyah || selectedStudent.waIbu || selectedStudent.waWali || ''
    );
    const lines = [
      `*LAPORAN ${rep.type === 'pekanan' ? 'PEKANAN' : 'BULANAN'} SANTRI*`,
      `${SCHOOL_INFO.name}`,
      `────────────────────────`,
      `Nama Santri : *${selectedStudent.namaLengkap}*`,
      `Kelas       : ${selectedStudent.kelasNama} (NIS ${selectedStudent.nis})`,
      `Periode     : ${rep.periodLabel}`,
      ``,
      `1. *Mutaba'ah Ibadah & Adab:*`,
      rep.ibadahAdab,
      ``,
      `2. *Progres Hafalan & Iqro:*`,
      rep.tahfidzIqroProgress,
      ...(rep.type === 'bulanan'
        ? [
            ``,
            `3. *Rekap Bulanan:*`,
            `• Rata-rata Evaluasi: ${rep.monthlyAvgScore ?? avgScore}`,
            `• Kehadiran (S/I/A): ${rep.monthlyAttendance?.sakit ?? selectedStudent.absensi.sakit} / ${rep.monthlyAttendance?.izin ?? selectedStudent.absensi.izin} / ${rep.monthlyAttendance?.alpha ?? selectedStudent.absensi.alpha}`,
            `• Sorotan Karakter: ${rep.characterHighlight || '-'}`
          ]
        : []),
      ``,
      `*Catatan Wali Kelas:*`,
      rep.teacherNote,
      ``,
      `Wali Kelas: ${rep.authorName}`
    ];
    const encoded = encodeURIComponent(lines.join('\n'));
    const waUrl = targetWa
      ? `https://wa.me/${targetWa}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            SIAKAD • Komunikasi Wali Murid
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
            <CalendarRange className="w-6 h-6 text-[#065F46]" strokeWidth={1.5} />
            <span>Laporan Pekanan &amp; Bulanan</span>
          </h1>
        </div>

        <select
          value={selectedId}
          onChange={e => setSelectedId(e.target.value)}
          aria-label="Pilih Santri"
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#0F172A] focus:outline-none focus:border-[#065F46]"
        >
          {students.map(s => (
            <option key={s.id} value={s.id}>
              {s.namaLengkap} ({s.kelasNama} • {s.nis})
            </option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-1.5 inline-flex gap-1 no-print">
        <button
          type="button"
          onClick={() => setActiveTab('pekanan')}
          className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
            activeTab === 'pekanan'
              ? 'bg-[#065F46] text-white'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Laporan Pekanan
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bulanan')}
          className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
            activeTab === 'bulanan'
              ? 'bg-[#065F46] text-white'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Laporan Bulanan
        </button>
      </div>

      {/* Monthly Auto Summary Strip */}
      {activeTab === 'bulanan' && selectedStudent && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Akumulasi Kehadiran Bulan Ini
            </p>
            <p className="text-xl font-bold text-[#0F172A] mt-1 tabular-nums">
              S: {selectedStudent.absensi?.sakit ?? 0} • I: {selectedStudent.absensi?.izin ?? 0} • A:{' '}
              {selectedStudent.absensi?.alpha ?? 0}
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Rata-rata Evaluasi Akademik
            </p>
            <p className="text-xl font-bold text-[#065F46] mt-1 tabular-nums">{avgScore}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Cetak Ringkasan
              </p>
              <p className="text-xs text-[#475569] mt-0.5">Format PDF / Print A4</p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold no-print"
            >
              <Printer className="w-4 h-4" strokeWidth={1.5} />
              <span>Cetak PDF</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Input */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4 self-start no-print"
        >
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Tambah Catatan {activeTab === 'pekanan' ? 'Pekanan' : 'Bulanan'}
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Santri: <span className="font-semibold text-[#0F172A]">{selectedStudent?.namaLengkap}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Periode
              </label>
              <input
                type="text"
                required
                value={periodLabel}
                onChange={e => setPeriodLabel(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          {activeTab === 'bulanan' && (
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Sorotan Karakter Anak Bulan Ini
              </label>
              <input
                type="text"
                required
                value={characterHighlight}
                onChange={e => setCharacterHighlight(e.target.value)}
                placeholder="Contoh: Disiplin shalat berjamaah & tanggung jawab"
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Mutaba&apos;ah Ibadah &amp; Adab Harian
            </label>
            <textarea
              rows={3}
              required
              value={ibadahAdab}
              onChange={e => setIbadahAdab(e.target.value)}
              placeholder="Shalat dhuha/zhuhur, adab makan, berbicara santun, kemandirian..."
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Progres Hafalan &amp; Iqro
            </label>
            <textarea
              rows={2}
              required
              value={tahfidzIqroProgress}
              onChange={e => setTahfidzIqroProgress(e.target.value)}
              placeholder="Surat/ayat hafalan baru, muroja'ah, dan halaman Iqro..."
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Catatan Singkat Wali Kelas untuk Orang Tua
            </label>
            <textarea
              rows={3}
              required
              value={teacherNote}
              onChange={e => setTeacherNote(e.target.value)}
              placeholder="Arahan pendampingan di rumah atau apresiasi perkembangan santri..."
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Simpan Laporan {activeTab === 'pekanan' ? 'Pekanan' : 'Bulanan'}</span>
          </button>
        </form>

        {/* History List */}
        <div className="lg:col-span-7 space-y-4">
          {reports.map(rep => (
            <article
              key={rep.id}
              className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#065F46]">
                      <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
                      <span>{rep.periodLabel}</span>
                    </span>
                    <span className="text-[11px] text-[#475569] tabular-nums">{rep.date}</span>
                  </div>
                  <p className="text-xs text-[#475569] mt-1">Wali Kelas: {rep.authorName}</p>
                </div>

                <div className="flex items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => handleSendWhatsApp(rep)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#065F46] text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
                    <span>Kirim WA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rep.id)}
                    aria-label="Hapus laporan"
                    className="p-1.5 rounded border border-[#E2E8F0] text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {rep.characterHighlight && (
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                    Sorotan Karakter Bulan Ini
                  </p>
                  <p className="text-xs font-semibold text-[#0F172A] mt-0.5">
                    {rep.characterHighlight}
                  </p>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div>
                  <p className="font-bold text-[#0F172A]">Mutaba&apos;ah Ibadah &amp; Adab Harian</p>
                  <p className="text-[#475569] leading-relaxed mt-0.5">{rep.ibadahAdab}</p>
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">Progres Hafalan &amp; Iqro</p>
                  <p className="text-[#475569] leading-relaxed mt-0.5">{rep.tahfidzIqroProgress}</p>
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">Catatan Wali Kelas</p>
                  <p className="text-[#475569] leading-relaxed mt-0.5">{rep.teacherNote}</p>
                </div>
              </div>
            </article>
          ))}

          {reports.length === 0 && (
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center text-xs text-[#475569]">
              Belum ada catatan laporan {activeTab} untuk santri ini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
