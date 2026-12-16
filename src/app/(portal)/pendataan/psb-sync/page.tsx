'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { RegistrationRecord } from '@/lib/psb-config';
import { ensureSeeded, upsertRegistration } from '@/lib/psb-store';
import { ClassRoomRecord, StudentRecord } from '@/lib/students-mock';
import { listClasses, listStudents, migratePsbToStudent } from '@/lib/students-store';

export default function PsbSyncPage() {
  const [psbRows, setPsbRows] = useState<RegistrationRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'LULUS'>('ALL');
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [classes, setClasses] = useState<ClassRoomRecord[]>([]);
  const [selectedClass, setSelectedClass] = useState<Record<string, string>>({});
  const [justMigratedMsg, setJustMigratedMsg] = useState('');

  const loadData = () => {
    const allPsb = ensureSeeded().sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
    setPsbRows(allPsb);
    setStudents(listStudents());
    setClasses(listClasses());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMigrate = async (psb: RegistrationRecord) => {
    const defaultClass = psb.unitCode === 'TAUD' ? 'KB A' : 'Kelas 1';
    const targetClass = selectedClass[psb.regNumber] || defaultClass;
    if (psb.status !== 'LULUS') {
      await upsertRegistration({
        ...psb,
        status: 'LULUS',
        timeline: [
          ...(psb.timeline || []),
          {
            at: new Date().toISOString(),
            status: 'LULUS',
            note: 'Diterima & dimigrasi ke Buku Induk Digital.'
          }
        ]
      });
    }
    const created = migratePsbToStudent(psb, targetClass);
    loadData();
    setJustMigratedMsg(
      `${created.namaLengkap} berhasil diterima & dimigrasi ke Buku Induk (NIS ${created.nis}, ${created.kelasNama}).`
    );
  };

  const visibleRows = psbRows.filter(r => {
    if (statusFilter === 'LULUS') return r.status === 'LULUS';
    if (statusFilter === 'PENDING') return r.status !== 'LULUS';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Integrasi Portal PSB 2026/2027
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Sinkronisasi Pendaftar PSB Diterima
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Daftar calon santri berstatus <strong className="text-[#065F46]">Diterima / Lulus Seleksi</strong> dari portal PSB untuk dimigrasi sekali klik ke Buku Induk Siswa.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-[#065F46]" aria-hidden="true" />
          <span>Muat Ulang Data PSB</span>
        </button>
      </div>

      {justMigratedMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-[#065F46] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{justMigratedMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'ALL', label: `Semua Antrean (${psbRows.length})` },
            {
              id: 'PENDING',
              label: `Pendaftar Baru (${psbRows.filter(r => r.status !== 'LULUS').length})`
            },
            {
              id: 'LULUS',
              label: `Lulus Seleksi (${psbRows.filter(r => r.status === 'LULUS').length})`
            }
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              statusFilter === tab.id
                ? 'bg-[#0B3B24] text-white border-[#0B3B24]'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 font-semibold">Calon Santri &amp; No. PSB</th>
                <th className="py-3.5 px-4 font-semibold">Unit &amp; Status</th>
                <th className="py-3.5 px-4 font-semibold">Wali &amp; Domisili</th>
                <th className="py-3.5 px-4 font-semibold">Penempatan Kelas</th>
                <th className="py-3.5 px-4 font-semibold text-right">Status Migrasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-4 text-center text-slate-500">
                    Belum ada data pendaftar PSB pada filter ini.
                  </td>
                </tr>
              ) : (
                visibleRows.map(psb => {
                  const existing = students.find(
                    s => s.psbRegNumber === psb.regNumber || s.nik === psb.nikSantri
                  );
                  const targetJenjang = psb.unitCode === 'TAUD' ? 'KB SAWA' : 'SD SAWA ISC';
                  const classOpts = classes.filter(c => c.jenjang === targetJenjang);
                  const defaultClass = targetJenjang === 'KB SAWA' ? 'KB A' : 'Kelas 1';

                  return (
                    <tr key={psb.regNumber} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{psb.namaSantri}</p>
                        <p className="text-[11px] font-mono text-slate-500">{psb.regNumber}</p>
                      </td>
                      <td className="py-3.5 px-4 space-y-1">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#065F46] text-[11px] font-semibold">
                          {targetJenjang}
                        </span>
                        <p className="text-[10px] font-semibold text-[#D97706]">
                          {psb.status}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="font-medium text-slate-800">{psb.namaAyah} / {psb.namaIbu}</p>
                        <p className="text-slate-500">Kec. {psb.kecamatan} • WA {psb.noWa}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        {existing ? (
                          <span className="text-xs font-semibold text-slate-700">{existing.kelasNama}</span>
                        ) : (
                          <select
                            aria-label={`Pilih kelas untuk ${psb.namaSantri}`}
                            value={selectedClass[psb.regNumber] || defaultClass}
                            onChange={e =>
                              setSelectedClass(prev => ({
                                ...prev,
                                [psb.regNumber]: e.target.value
                              }))
                            }
                            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            {classOpts.map(c => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {existing ? (
                          <Link
                            href={`/pendataan/siswa/${existing.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#065F46] text-xs font-semibold hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Sudah di Buku Induk ({existing.nis})</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMigrate(psb)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold transition-colors"
                          >
                            <span>
                              {psb.status === 'LULUS'
                                ? 'Migrasi ke Buku Induk'
                                : 'Terima & Migrasi'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

