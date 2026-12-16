'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Save, Search } from 'lucide-react';
import { StudentRecord } from '@/lib/students-mock';
import { getOperatorSession, listStudents, upsertStudent } from '@/lib/students-store';
import {
  filterStudentsForSession,
  isReadOnlySiakadRole,
  normalizeSiakadRole
} from '@/lib/siakad-rbac';
import { useToast } from '@/components/ToastProvider';

export default function SiakadTahfidzPage() {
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
        s.capaianTahfidz.toLowerCase().includes(q) ||
        s.kelasNama.toLowerCase().includes(q);
      return matchKelas && matchQuery;
    });
  }, [students, search, kelasFilter]);

  const updateField = (
    id: string,
    field: 'capaianTahfidz' | 'catatanTahfidz' | 'teacherReflection',
    val: string
  ) => {
    setStudents(prev => prev.map(s => (s.id === id ? { ...s, [field]: val } : s)));
  };

  const handleSave = (student: StudentRecord) => {
    if (readOnly) {
      showToast('Mode Supervisi Kepala Sekolah hanya baca.', 'info');
      return;
    }
    upsertStudent(student);
    showToast(`Progres tahfidz ${student.namaPanggilan || student.namaLengkap} disimpan.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
          SIAKAD • Al-Qur&apos;an &amp; Adab
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-0.5 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#064E3B]" aria-hidden="true" />
          <span>Monitoring Tahfidz Santri</span>
        </h1>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama santri atau capaian surat..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20"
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

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(student => (
          <div
            key={student.id}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-bold text-slate-900">{student.namaLengkap}</h2>
                <p className="text-xs text-slate-500">
                  {student.kelasNama} • NIS {student.nis} • Wali: {student.waliKelas}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSave(student)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white text-xs font-semibold transition-colors shrink-0"
              >
                <Save className="w-3.5 h-3.5 text-amber-300" />
                <span>Simpan</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Capaian Hafalan (Juz / Surat)
                </label>
                <input
                  type="text"
                  value={student.capaianTahfidz}
                  onChange={e => updateField(student.id, 'capaianTahfidz', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Tahfidz &amp; Tajwid
                </label>
                <textarea
                  rows={2}
                  value={student.catatanTahfidz}
                  onChange={e => updateField(student.id, 'catatanTahfidz', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Refleksi Wali Kelas (Untuk E-Rapor)
                </label>
                <textarea
                  rows={2}
                  value={student.teacherReflection}
                  onChange={e => updateField(student.id, 'teacherReflection', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
