'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Edit3, GraduationCap, Users, X } from 'lucide-react';
import { ClassRoomRecord, StudentRecord } from '@/lib/students-mock';
import { listClasses, listStudents, updateClassRoom } from '@/lib/students-store';

export default function PendataanKelasPage() {
  const [classes, setClasses] = useState<ClassRoomRecord[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [editing, setEditing] = useState<ClassRoomRecord | null>(null);

  useEffect(() => {
    setClasses(listClasses());
    setStudents(listStudents());
  }, []);

  const activeStudents = students.filter(s => s.status === 'Aktif');

  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const next = updateClassRoom(editing);
    setClasses(next);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
          Manajemen Rombel • T.A. 2026/2027
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
          Kelas &amp; Rombongan Belajar
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Daftar rombongan belajar jenjang KB SAWA dan SD SAWA ISC beserta wali kelas, ruang, dan kapasitas santri.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {classes.map(cls => {
          const inClass = activeStudents.filter(s => s.kelasNama === cls.name);
          const putra = inClass.filter(s => s.jenisKelamin === 'Laki-laki').length;
          const putri = inClass.filter(s => s.jenisKelamin === 'Perempuan').length;
          const pct = Math.min(100, Math.round((inClass.length / cls.kuota) * 100));

          return (
            <article
              key={cls.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        cls.jenjang === 'KB SAWA'
                          ? 'bg-amber-50 text-[#B45309] border-amber-200'
                          : cls.jenjang === 'TK SAWA ISc'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-emerald-50 text-[#065F46] border-emerald-200'
                      }`}
                    >
                      {cls.jenjang}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 mt-1.5">{cls.name}</h2>
                    <p className="text-xs text-slate-500">{cls.ruang}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditing(cls)}
                    aria-label={`Edit kelas ${cls.name}`}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                  <p className="text-slate-500">Wali Kelas</p>
                  <p className="font-semibold text-slate-900 mt-0.5">{cls.waliKelas}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#065F46]" aria-hidden="true" />
                      <span>Terdaftar: <strong className="text-slate-900">{inClass.length}</strong> / {cls.kuota}</span>
                    </span>
                    <span className="text-slate-500">L: {putra} • P: {putri}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#065F46] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kode: {cls.code}</span>
                </span>
                <Link
                  href={`/pendataan/siswa?q=${encodeURIComponent(cls.name)}`}
                  className="font-semibold text-[#065F46] hover:underline"
                >
                  Lihat Siswa
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Rombongan Belajar"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <form
            onSubmit={handleSaveClass}
            className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">Edit {editing.name}</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="cls-wali" className="block text-xs font-semibold text-slate-700 mb-1">Nama Wali Kelas</label>
              <input
                id="cls-wali"
                type="text"
                required
                value={editing.waliKelas}
                onChange={e => setEditing({ ...editing, waliKelas: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cls-kuota" className="block text-xs font-semibold text-slate-700 mb-1">Kuota Siswa</label>
                <input
                  id="cls-kuota"
                  type="number"
                  min={1}
                  max={40}
                  value={editing.kuota}
                  onChange={e => setEditing({ ...editing, kuota: Number(e.target.value) || 20 })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="cls-ruang" className="block text-xs font-semibold text-slate-700 mb-1">Ruang Kelas</label>
                <input
                  id="cls-ruang"
                  type="text"
                  value={editing.ruang}
                  onChange={e => setEditing({ ...editing, ruang: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#047857] text-white text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

