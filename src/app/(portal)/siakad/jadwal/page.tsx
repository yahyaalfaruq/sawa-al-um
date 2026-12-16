'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, CalendarClock, ClipboardList, MapPin } from 'lucide-react';
import { getOperatorSession, OperatorSession } from '@/lib/students-store';
import { getAssignedSubjectsForSession, SIAKAD_TEACHING_SCHEDULE } from '@/lib/siakad-rbac';

export default function SiakadJadwalGuruPage() {
  const [session, setSession] = useState<OperatorSession | null>(null);

  useEffect(() => {
    setSession(getOperatorSession());
  }, []);

  const subjects = getAssignedSubjectsForSession(session);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Jadwal Guru Mata Pelajaran
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Jadwal Mengajar Pekan Ini
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Pengampu: <strong>{session?.name || 'Guru Mapel'}</strong> •{' '}
            {subjects.join(', ')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/siakad/presensi"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-[#0B3B24]" />
            <span>Presensi Pertemuan</span>
          </Link>
          <Link
            href="/siakad/penilaian"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold"
          >
            <ClipboardList className="w-3.5 h-3.5 text-amber-300" />
            <span>Input Nilai Mapel</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SIAKAD_TEACHING_SCHEDULE.map(item => (
          <div
            key={item.id}
            className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#065F46] border border-emerald-200 text-[11px] font-bold">
                <CalendarClock className="w-3 h-3" />
                {item.hari} • {item.jam}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                Pertemuan ke-{item.pertemuanKe}
              </span>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">{item.mapel}</h2>
              <p className="text-xs font-semibold text-[#D97706] mt-0.5">{item.kelas}</p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {item.ruang}
              </span>
              <div className="flex items-center gap-3">
                <Link href="/siakad/presensi" className="font-semibold text-[#065F46] hover:underline">
                  Absen
                </Link>
                <Link href="/siakad/penilaian" className="font-semibold text-[#065F46] hover:underline">
                  Nilai
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
