'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Download, Save, Search } from 'lucide-react';
import { StudentAttendance, StudentRecord } from '@/lib/students-mock';
import {
  downloadCsvWithBom,
  getOperatorSession,
  listStudents,
  upsertStudent
} from '@/lib/students-store';
import {
  filterStudentsForSession,
  isReadOnlySiakadRole,
  normalizeSiakadRole
} from '@/lib/siakad-rbac';
import { useToast } from '@/components/ToastProvider';

export default function SiakadPresensiPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [search, setSearch] = useState('');
  const [kelasFilter, setKelasFilter] = useState('Semua');
  const [readOnly, setReadOnly] = useState(false);

  useEffect(() => {
    const sync = () => {
      const s = getOperatorSession();
      setReadOnly(isReadOnlySiakadRole(normalizeSiakadRole(s)));
      const active = listStudents().filter(st => st.status === 'Aktif');
      setStudents(filterStudentsForSession(active, s));
    };
    sync();
    window.addEventListener('sawa-session-changed', sync);
    const handleExportCsv = () => {
    downloadCsvWithBom(
      `rekap-presensi-sawa-${new Date().toISOString().slice(0, 10)}.csv`,
      ['No', 'NIS', 'Nama Santri', 'Kelas', 'Sakit', 'Izin', 'Alpha', 'Total'],
      filtered.map((s, idx) => {
        const sakit = s.absensi?.sakit ?? 0;
        const izin = s.absensi?.izin ?? 0;
        const alpha = s.absensi?.alpha ?? 0;
        return [idx + 1, s.nis, s.namaLengkap, s.kelasNama, sakit, izin, alpha, sakit + izin + alpha];
      })
    );
    showToast(`Rekap presensi ${filtered.length} santri diekspor ke CSV.`, 'success');
  };

  return () => window.removeEventListener('sawa-session-changed', sync);
  }, []);

  const kelasOptions = useMemo(() => {
    const set = new Set(students.map(s => s.kelasNama));
    return ['Semua', ...Array.from(set).sort()];
  }, [students]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter(s => {
      const matchKelas = kelasFilter === 'Semua' || s.kelasNama === kelasFilter;
      const matchQuery =
        !q ||
        s.namaLengkap.toLowerCase().includes(q) ||
        s.nis.toLowerCase().includes(q) ||
        s.kelasNama.toLowerCase().includes(q);
      return matchKelas && matchQuery;
    });
  }, [students, search, kelasFilter]);

  const updateAttendance = (studentId: string, field: keyof StudentAttendance, value: number) => {
    const safeVal = Math.max(0, Number.isNaN(value) ? 0 : value);
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? {
              ...s,
              absensi: {
                ...s.absensi,
                [field]: safeVal
              }
            }
          : s
      )
    );
  };

  const handleSaveRow = (student: StudentRecord) => {
    if (readOnly) {
      showToast('Mode Supervisi Kepala Sekolah hanya baca.', 'info');
      return;
    }
    upsertStudent(student);
    showToast(`Presensi ${student.namaPanggilan || student.namaLengkap} disimpan.`, 'success');
  };

  const handleSaveAll = () => {
    if (readOnly) {
      showToast('Mode Supervisi Kepala Sekolah hanya baca.', 'info');
      return;
    }
    filtered.forEach(s => upsertStudent(s));
    showToast(`Presensi ${filtered.length} santri berhasil disimpan.`, 'success');
  };

  const handleExportCsv = () => {
    downloadCsvWithBom(
      `rekap-presensi-sawa-${new Date().toISOString().slice(0, 10)}.csv`,
      ['No', 'NIS', 'Nama Santri', 'Kelas', 'Sakit', 'Izin', 'Alpha', 'Total'],
      filtered.map((s, idx) => {
        const sakit = s.absensi?.sakit ?? 0;
        const izin = s.absensi?.izin ?? 0;
        const alpha = s.absensi?.alpha ?? 0;
        return [idx + 1, s.nis, s.namaLengkap, s.kelasNama, sakit, izin, alpha, sakit + izin + alpha];
      })
    );
    showToast(`Rekap presensi ${filtered.length} santri diekspor ke CSV.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            SIAKAD • Rekap Kehadiran
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-[#064E3B]" aria-hidden="true" />
            <span>Presensi Santri</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#064E3B]" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Simpan Semua ({filtered.length})</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama santri, NIS, atau kelas..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B]"
          />
        </div>
        <select
          value={kelasFilter}
          onChange={e => setKelasFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20"
        >
          {kelasOptions.map(k => (
            <option key={k} value={k}>
              {k === 'Semua' ? 'Semua Rombel' : k}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">NIS</th>
                <th className="px-4 py-3 font-semibold">Nama Santri</th>
                <th className="px-4 py-3 font-semibold">Kelas</th>
                <th className="px-4 py-3 font-semibold text-center">Sakit</th>
                <th className="px-4 py-3 font-semibold text-center">Izin</th>
                <th className="px-4 py-3 font-semibold text-center">Alpha</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{student.nis}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{student.namaLengkap}</p>
                    <p className="text-xs text-slate-500">{student.jenjang}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{student.kelasNama}</td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      value={student.absensi?.sakit ?? 0}
                      onChange={e => updateAttendance(student.id, 'sakit', Number(e.target.value))}
                      className="w-16 text-center px-2 py-1 border border-slate-200 rounded-md text-sm"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      value={student.absensi?.izin ?? 0}
                      onChange={e => updateAttendance(student.id, 'izin', Number(e.target.value))}
                      className="w-16 text-center px-2 py-1 border border-slate-200 rounded-md text-sm"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      value={student.absensi?.alpha ?? 0}
                      onChange={e => updateAttendance(student.id, 'alpha', Number(e.target.value))}
                      className="w-16 text-center px-2 py-1 border border-slate-200 rounded-md text-sm"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSaveRow(student)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#064E3B] text-xs font-semibold transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500 text-sm">
                    Tidak ada santri aktif yang sesuai filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
