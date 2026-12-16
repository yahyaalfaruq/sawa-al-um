'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  FileCheck2,
  GraduationCap,
  Plus,
  RefreshCw,
  Users
} from 'lucide-react';
import { ClassRoomRecord, StudentRecord } from '@/lib/students-mock';
import {
  computeDocumentStatus,
  getOperatorSession,
  listClasses,
  listStudents,
  OperatorSession
} from '@/lib/students-store';
import { SawaHeroBanner } from '@/components/SawaHeroBanner';

export default function PendataanDashboardPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [classes, setClasses] = useState<ClassRoomRecord[]>([]);
  const [session, setSession] = useState<OperatorSession | null>(null);

  useEffect(() => {
    const sync = () => {
      setStudents(listStudents());
      setClasses(listClasses());
      setSession(getOperatorSession());
    };
    sync();
    window.addEventListener('sawa-session-changed', sync);
    return () => window.removeEventListener('sawa-session-changed', sync);
  }, []);

  const activeStudents = students.filter(s => s.status === 'Aktif');
  const kbCount = activeStudents.filter(s => s.jenjang === 'KB SAWA').length;
  const sdCount = activeStudents.filter(s => s.jenjang === 'SD SAWA ISC').length;

  const completeDocsCount = students.filter(s => computeDocumentStatus(s.documents).isComplete).length;
  const docPercentage = students.length
    ? Math.round((completeDocsCount / students.length) * 100)
    : 0;

  const recentStudents = students.slice(0, 6);

  return (
    <div className="space-y-6">
      <SawaHeroBanner
        userName={session?.name || 'Operator Pendataan'}
        roleLabel={session?.role || 'Operator TU'}
        portalLabel="Buku Induk Digital SAWA ISC"
        avatarUrl={session?.avatarUrl}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Ringkasan Data Induk • T.A. 2026/2027
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Dashboard Pendataan Santri
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/pendataan/psb-sync"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700"
          >
            <RefreshCw className="w-4 h-4 text-[#065F46]" aria-hidden="true" />
            <span>Sinkronisasi PSB</span>
          </Link>
          <Link
            href="/pendataan/siswa/tambah"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#047857] text-white text-xs sm:text-sm font-semibold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Siswa Baru</span>
          </Link>
        </div>
      </div>

      {/* 4 Kartu Statistik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Siswa Aktif</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{activeStudents.length}</p>
            <p className="text-xs text-slate-500 mt-1">
              Dari {students.length} total arsip buku induk
            </p>
          </div>
          <span className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-[#065F46] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Kelompok Bermain (KB SAWA)</p>
            <p className="text-3xl font-bold text-[#065F46] mt-1">{kbCount}</p>
            <p className="text-xs text-slate-500 mt-1">Kelas KB A &amp; KB B aktif</p>
          </div>
          <span className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 text-[#D97706] flex items-center justify-center shrink-0">
            <Baby className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Sekolah Dasar (SD SAWA ISC)</p>
            <p className="text-3xl font-bold text-[#047857] mt-1">{sdCount}</p>
            <p className="text-xs text-slate-500 mt-1">Kelas 1 s/d Kelas 6 aktif</p>
          </div>
          <span className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-[#047857] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Kelengkapan Berkas Digital</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{docPercentage}%</p>
            <p className="text-xs text-slate-500 mt-1">
              {completeDocsCount} dari {students.length} siswa berkas lengkap
            </p>
          </div>
          <span className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 text-[#D97706] flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Distribusi Rombel & Gender + Tabel Pemutakhiran Terbaru */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Distribusi Rombel & Gender */}
        <section className="xl:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Distribusi Rombel &amp; Gender</h2>
              <p className="text-xs text-slate-500">Santri aktif Putra (L) &amp; Putri (P) per kelas</p>
            </div>
            <Link href="/pendataan/kelas" className="text-xs font-semibold text-[#065F46] hover:underline">
              Kelola Kelas
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {classes.map(cls => {
              const inClass = activeStudents.filter(s => s.kelasNama === cls.name);
              const putra = inClass.filter(s => s.jenisKelamin === 'Laki-laki').length;
              const putri = inClass.filter(s => s.jenisKelamin === 'Perempuan').length;
              const fillPct = Math.min(100, Math.round((inClass.length / cls.kuota) * 100));

              return (
                <div key={cls.id} className="px-5 py-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{cls.name}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {cls.jenjang === 'KB SAWA'
                          ? 'KB'
                          : cls.jenjang === 'TK SAWA ISc'
                          ? 'TK'
                          : 'SD'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-600">L: <strong className="text-slate-900">{putra}</strong></span>
                      <span className="text-slate-600">P: <strong className="text-slate-900">{putri}</strong></span>
                      <span className="font-mono font-semibold text-[#065F46]">
                        {inClass.length}/{cls.kuota}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#047857] rounded-full"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tabel Pemutakhiran Terbaru */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pemutakhiran Data Terbaru</h2>
              <p className="text-xs text-slate-500">Biodata siswa terakhir ditambahkan atau diperbarui</p>
            </div>
            <Link
              href="/pendataan/siswa"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Santri</th>
                  <th className="py-3 px-4 font-semibold">Kelas</th>
                  <th className="py-3 px-4 font-semibold">Status Berkas</th>
                  <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentStudents.map(stu => {
                  const docInfo = computeDocumentStatus(stu.documents);
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{stu.namaLengkap}</p>
                        <p className="text-[11px] font-mono text-slate-500">NIS {stu.nis}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-800">{stu.kelasNama}</span>
                        <span className="block text-[11px] text-slate-500">{stu.jenjang}</span>
                      </td>
                      <td className="py-3 px-4">
                        {docInfo.isComplete ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#065F46] border border-emerald-200">
                            Lengkap ({docInfo.uploadedCount}/4)
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200">
                            Belum Lengkap ({docInfo.uploadedCount}/4)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/pendataan/siswa/${stu.id}`}
                          className="text-xs font-semibold text-[#065F46] hover:underline"
                        >
                          Detail / Cetak
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

