'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import { getAverageScore, StudentRecord } from '@/lib/students-mock';
import { getOperatorSession, listStudents, OperatorSession } from '@/lib/students-store';
import {
  getRaporApprovals,
  RaporApprovalRecord,
  setRaporApproval
} from '@/lib/siakad-rbac';

export default function SiakadValidasiKepsekPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [session, setSession] = useState<OperatorSession | null>(null);
  const [approvals, setApprovals] = useState<Record<string, RaporApprovalRecord>>({});
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setStudents(listStudents());
    setSession(getOperatorSession());
    setApprovals(getRaporApprovals());
  }, []);

  const activeStudents = students.filter(s => s.status === 'Aktif');
  const kelasOptions = Array.from(new Set(activeStudents.map(s => s.kelasNama)));
  const visibleStudents =
    filterKelas === 'Semua'
      ? activeStudents
      : activeStudents.filter(s => s.kelasNama === filterKelas);

  const approvedTotal = activeStudents.filter(
    s => approvals[s.id]?.status === 'Disetujui'
  ).length;
  const revisionTotal = activeStudents.filter(
    s => approvals[s.id]?.status === 'Perlu Revisi'
  ).length;

  const handleUpdateApproval = (
    studentId: string,
    status: RaporApprovalRecord['status']
  ) => {
    const next = setRaporApproval(
      studentId,
      status,
      noteMap[studentId] || approvals[studentId]?.note || '',
      session?.name || 'Kepala Sekolah'
    );
    setApprovals(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Supervisi &amp; Pengesahan Kepala Sekolah
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Validasi &amp; Approval E-Rapor
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Tinjau kesiapan nilai, tahfidz, dan refleksi wali kelas sebelum E-Rapor diterbitkan (mode supervisi read-only).
          </p>
        </div>

        <select
          value={filterKelas}
          onChange={e => setFilterKelas(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white self-start"
        >
          <option value="Semua">Semua Kelas ({activeStudents.length})</option>
          {kelasOptions.map(k => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      {/* Ringkasan Progres */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-500">Total E-Rapor Aktif</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {activeStudents.length}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <p className="text-xs font-semibold text-[#065F46]">Sudah Disetujui</p>
          <p className="text-2xl font-bold text-[#065F46] mt-1 tabular-nums">
            {approvedTotal}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <p className="text-xs font-semibold text-[#D97706]">Menunggu / Revisi</p>
          <p className="text-2xl font-bold text-[#D97706] mt-1 tabular-nums">
            {activeStudents.length - approvedTotal} ({revisionTotal} revisi)
          </p>
        </div>
      </div>

      {/* Tabel Validasi */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3">Santri &amp; Kelas</th>
                <th className="px-4 py-3">Wali Kelas</th>
                <th className="px-4 py-3">Rata-rata / Kesiapan</th>
                <th className="px-4 py-3">Status Validasi</th>
                <th className="px-4 py-3">Catatan Supervisi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {visibleStudents.map(s => {
                const avg = getAverageScore(s.grades);
                const app = approvals[s.id];
                const status = app?.status || 'Menunggu Validasi';
                const hasReflection = Boolean(s.teacherReflection?.trim());

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{s.namaLengkap}</p>
                      <p className="text-[11px] text-slate-500">
                        {s.nis} • {s.kelasNama}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{s.waliKelas}</td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="font-semibold text-slate-900">
                        {s.jenjang === 'SD SAWA ISC' ? `Rata-rata: ${avg}` : 'Skala BB–BSB'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Refleksi: {hasReflection ? 'Lengkap' : 'Belum diisi'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          status === 'Disetujui'
                            ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
                            : status === 'Perlu Revisi'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {status === 'Disetujui' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : status === 'Perlu Revisi' ? (
                          <RotateCcw className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={noteMap[s.id] ?? app?.note ?? ''}
                        onChange={e =>
                          setNoteMap(prev => ({ ...prev, [s.id]: e.target.value }))
                        }
                        placeholder="Catatan untuk wali kelas..."
                        className="w-44 px-2.5 py-1 text-xs border border-slate-200 rounded-md"
                      />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <Link
                        href={`/siakad/rapor?studentId=${s.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Pratinjau</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleUpdateApproval(s.id, 'Disetujui')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B3B24] hover:bg-[#15803D] text-white font-semibold"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateApproval(s.id, 'Perlu Revisi')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                      >
                        <span>Revisi</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
