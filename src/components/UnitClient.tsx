'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, ClipboardPen, Clock, FilePenLine, Megaphone, SearchCheck } from 'lucide-react';
import { formatRupiah, UNIT_DETAILS, UNITS, UnitCode } from '@/lib/psb-config';
import { listRegistrations } from '@/lib/psb-store';

export function UnitClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const raw = searchParams.get('u')?.toUpperCase() as UnitCode | undefined;
  const currentUnit: UnitCode = raw && UNITS[raw] ? raw : 'TAUD';

  const [registeredCount, setRegisteredCount] = useState(0);

  useEffect(() => {
    listRegistrations().then(rows => {
      setRegisteredCount(rows.filter(r => r.unitCode === currentUnit && r.status !== 'DITOLAK').length);
    });
  }, [currentUnit]);

  const u = UNITS[currentUnit];
  const d = UNIT_DETAILS[currentUnit];
  const pct = Math.min(100, Math.round((registeredCount / u.quota) * 100));
  const totalWave1 = u.pendaftaran + u.gedung1 + u.seragam + u.spp;
  const totalWave2 = u.pendaftaran + u.gedung2 + u.seragam + u.spp;

  return (
    <main>
      <section className="page-hero py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="inline-block px-3 py-1 rounded-full bg-[#FEF3C7] text-[#064E3B] text-xs font-bold uppercase tracking-wider">Kurikulum &amp; Profil Jenjang</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Unit Pendidikan SAWA ISC</h1>
              <p className="text-emerald-100 mt-2 max-w-2xl text-sm sm:text-base">
                Pendidikan Islam bermanhaj Ahlussunnah wal Jama&apos;ah yang memadukan Tahfidzul Qur&apos;an mutqin, pembiasaan adab harian, dan kecakapan ilmu sesuai perkembangan usia santri.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 bg-[#064E3B] p-1.5 rounded-lg border border-white/15 shrink-0" role="tablist" aria-label="Pilih Unit Pendidikan">
              {(Object.keys(UNITS) as UnitCode[]).map(code => {
                const active = code === currentUnit;
                return (
                  <button
                    key={code}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => router.replace(`/unit?u=${code}`)}
                    className={`px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                      active ? 'bg-[#D97706] text-slate-950' : 'text-white hover:bg-white/10'
                    }`}
                  >
                    {UNITS[code].short}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 -mt-8 relative z-10 space-y-8">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[260px]">
              <img loading="lazy" src={u.image} width={640} height={440} alt={u.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#D97706] text-slate-950">{d.badge}</span>
                <h2 className="text-2xl font-extrabold mt-2">{u.name}</h2>
                <p className="text-xs text-emerald-200 mt-1">{u.tagline}</p>
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{d.summary}</p>
                <div className="grid sm:grid-cols-2 gap-3 mt-5 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 text-xs block">Hari &amp; Jam Belajar</span>
                    <strong className="text-slate-900">{d.scheduleDays}</strong>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 text-xs block">Rasio Kelas &amp; Pendampingan</span>
                    <strong className="text-slate-900">{d.classRatio}</strong>
                  </div>
                  <div className="sm:col-span-2 p-3.5 rounded-lg bg-[#F9F8F6] border border-[#E5E7EB]">
                    <span className="text-[#065F46] text-xs font-bold uppercase tracking-wider block">Target Capaian Utama</span>
                    <strong className="text-slate-900">{d.targetTahfidz}</strong>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#064E3B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-emerald-200 font-bold">Kuota T.A. 2026/2027</span>
                    <span className="font-mono text-[#D97706] font-bold">
                      Kapasitas {u.quota} Santri ({registeredCount} Terdaftar Online)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full bg-[#D97706] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <Link href={`/?unit=${u.code}#formulir-pendaftaran`} className="btn-gold shrink-0">
                  <FilePenLine className="w-4 h-4" aria-hidden="true" />
                  <span>Daftar Unit Ini</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 sm:p-7">
          <h3 className="font-extrabold text-lg text-slate-900 mb-4">Empat Fokus Pembinaan {u.short}</h3>
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:gap-6">
            {d.pillars.map((p, idx) => (
              <div key={p.title} className="py-3 md:p-4 md:rounded-lg md:bg-slate-50 md:border md:border-slate-200 flex items-start gap-3.5">
                <span className="w-8 h-8 rounded-xl bg-[#064E3B] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">{p.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 card p-6 sm:p-7">
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-[#064E3B]" aria-hidden="true" />
              Gambaran Aktivitas Harian Santri
            </h3>
            <div className="divide-y divide-slate-100">
              {d.dailySchedule.map(([time, act]) => (
                <div key={time} className="py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm">
                  <span className="font-mono text-xs font-bold text-[#065F46] bg-[#F9F8F6] px-2.5 py-1 rounded-md w-fit shrink-0">
                    {time}
                  </span>
                  <span className="text-slate-700 font-medium">{act}</span>
                </div>
              ))}
            </div>

            <h4 className="font-extrabold text-sm text-slate-900 mt-6 mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#064E3B]" aria-hidden="true" />
              Fasilitas &amp; Dukungan Pendidikan
            </h4>
            <ul className="grid sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
              {d.facilities.map(f => (
                <li key={f} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#064E3B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 card p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <span className="badge badge-emerald mb-2">Transparansi Biaya</span>
              <h3 className="font-extrabold text-lg text-slate-900">Rincian Biaya Masuk {u.short}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Pendaftaran pada Gelombang 1 mendapatkan potongan Infaq Pengembangan Gedung.
              </p>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <dt className="text-slate-600">Biaya Formulir &amp; Observasi</dt>
                  <dd className="font-bold text-slate-900 font-mono">{formatRupiah(u.pendaftaran)}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <dt className="text-slate-600">Infaq Gedung (Gelombang 1)</dt>
                  <dd className="font-bold text-[#064E3B] font-mono">{formatRupiah(u.gedung1)}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <dt className="text-slate-500 text-xs">Infaq Gedung (Gelombang 2 / Normal)</dt>
                  <dd className="text-slate-500 text-xs line-through font-mono">{formatRupiah(u.gedung2)}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <dt className="text-slate-600">Paket Seragam &amp; Buku Modul</dt>
                  <dd className="font-bold text-slate-900 font-mono">{formatRupiah(u.seragam)}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <dt className="text-slate-600">SPP / Syahriyah Bulan Pertama</dt>
                  <dd className="font-bold text-slate-900 font-mono">{formatRupiah(u.spp)} / bln</dd>
                </div>
                <div className="p-4 rounded-lg bg-[#064E3B] text-white flex items-center justify-between">
                  <div>
                    <span className="text-xs text-emerald-200 block">Total Estimasi Gelombang 1</span>
                    <strong className="text-xl font-extrabold text-[#D97706] font-mono">{formatRupiah(totalWave1)}</strong>
                  </div>
                  <span className="text-[11px] bg-white/15 px-2.5 py-1 rounded-md font-bold">
                    Hemat {formatRupiah(totalWave2 - totalWave1)}
                  </span>
                </div>
              </dl>
            </div>

            <div className="mt-6 space-y-2.5">
              <Link href={`/?unit=${u.code}#formulir-pendaftaran`} className="btn-primary w-full py-3.5">
                <ClipboardPen className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                <span>Isi Formulir {u.short}</span>
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/status" className="btn-ghost text-xs py-2.5">
                  <SearchCheck className="w-4 h-4" aria-hidden="true" />
                  Cek Status
                </Link>
                <Link href="/pengumuman" className="btn-ghost text-xs py-2.5">
                  <Megaphone className="w-4 h-4" aria-hidden="true" />
                  Pengumuman
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
