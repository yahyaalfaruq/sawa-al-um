'use client';

import React, { useEffect, useState } from 'react';
import { SCHOOL_INFO } from '@/lib/students-mock';

interface SawaHeroBannerProps {
  userName: string;
  roleLabel: string;
  portalLabel: string;
  subLabel?: string;
  avatarUrl?: string;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/,.*$/, '')
    .replace(/^(Ustadz|Ustadzah|Bapak|Ibu)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function SawaHeroBanner({
  userName,
  roleLabel,
  portalLabel,
  subLabel,
  avatarUrl
}: SawaHeroBannerProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fullDateWita = now
    ? new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Makassar'
      }).format(now)
    : 'Memuat tanggal...';

  const digitalTimeWita = now
    ? new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Makassar'
      })
        .format(now)
        .replace(/\./g, ':')
    : '--:--:--';

  return (
    <section className="rounded-xl bg-gradient-to-r from-[#0B3B24] to-[#15803D] text-white p-5 sm:p-6 border border-[#0B3B24] flex flex-col md:flex-row md:items-center justify-between gap-5 no-print">
      <div className="flex items-start sm:items-center gap-4 min-w-0">
        {avatarUrl ? (
          <img
            loading="lazy"
            src={avatarUrl}
            alt={userName}
            className="w-14 h-14 rounded-xl object-cover border border-white/30 shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-lg font-bold text-white shrink-0">
            {getInitials(userName)}
          </div>
        )}
        <div className="min-w-0 space-y-1.5">
          <p className="text-[11px] font-bold tracking-wider text-amber-300 flex items-center gap-2">
            <span dir="rtl" className="text-sm font-bold">
              أهلاً وسهلاً
            </span>
            <span>•</span>
            <span className="uppercase tracking-[0.16em]">AHLAN WA SAHLAN</span>
          </p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
            {userName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 font-semibold">
              {roleLabel}
            </span>
            <span className="text-emerald-100/90 font-medium">{portalLabel}</span>
            {subLabel && <span className="text-emerald-100/90">• {subLabel}</span>}
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-950/50 border border-emerald-400/30 text-emerald-200 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Online
            </span>
          </div>
        </div>
      </div>

      <div className="md:text-right shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-white/15 space-y-0.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
          TAHUN AJARAN {SCHOOL_INFO.academicYear}
        </p>
        <p className="text-xs sm:text-sm font-medium text-emerald-50">{fullDateWita}</p>
        <p className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
          {digitalTimeWita}{' '}
          <span className="text-xs font-semibold text-emerald-200 uppercase">WITA</span>
        </p>
      </div>
    </section>
  );
}
