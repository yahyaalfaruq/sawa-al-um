'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { StudentRecord } from '@/lib/students-mock';
import { listStudents } from '@/lib/students-store';
import { DigitalRaporView } from '@/components/siakad/DigitalRaporView';

export default function SiakadRaporPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    const active = listStudents().filter(s => s.status === 'Aktif');
    setStudents(active);
    if (active.length > 0) {
      setSelectedId(active[0].id);
    }
  }, []);

  const student = useMemo(
    () => students.find(s => s.id === selectedId) || null,
    [students, selectedId]
  );

  return (
    <div className="space-y-6">
      {/* Header & Student Selector - Hidden on Print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            SIAKAD • Laporan Hasil Belajar
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">
            E-Rapor Digital &amp; Cetak A4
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

      {student && <DigitalRaporView student={student} />}
    </div>
  );
}
