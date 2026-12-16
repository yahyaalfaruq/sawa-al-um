'use client';

import { useState } from 'react';
import { formatRupiah, UNITS, UnitCode } from '@/lib/psb-config';

export function FeeCalculator({ onSelectUnit }: { onSelectUnit: (code: UnitCode) => void }) {
  const [unitCode, setUnitCode] = useState<UnitCode>('TAUD');
  const [wave, setWave] = useState<1 | 2>(1);

  const data = UNITS[unitCode];
  const isWave1 = wave === 1;
  const infaqGedung = isWave1 ? data.gedung1 : data.gedung2;
  const hemat = data.gedung2 - data.gedung1;
  const totalMasuk = data.pendaftaran + infaqGedung + data.seragam + data.spp;

  return (
    <section id="rincian-biaya" className="py-20 sm:py-24 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-stone-200">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">Transparansi Biaya Pendidikan</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#022C22]">
              Estimasi Rincian Biaya Masuk &amp; SPP Bulanan
            </h2>
          </div>

          <div className="inline-flex border border-stone-300 rounded-lg bg-[#F9F8F6] p-1 self-start md:self-auto" role="tablist" aria-label="Pilih jenjang rincian biaya">
            {(['TAUD', 'SDIT'] as UnitCode[]).map(code => {
              const active = unitCode === code;
              const label = code === 'TAUD' ? 'KB SAWA' : 'SD SAWA ISC';
              return (
                <button
                  key={code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setUnitCode(code)}
                  className={`px-5 py-2.5 min-h-[42px] rounded-md font-semibold text-xs sm:text-sm transition-colors ${
                    active ? 'bg-[#064E3B] text-white' : 'text-slate-700 hover:text-[#022C22]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 border border-stone-200 rounded-lg overflow-hidden">
            <div className="bg-[#064E3B] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">Rincian Resmi T.A. 2026/2027</p>
                <h3 className="font-serif text-xl sm:text-2xl font-bold mt-0.5">{data.name}</h3>
                <p className="text-xs text-emerald-100/90 mt-0.5">{data.subtitle}</p>
              </div>
              <div className="bg-[#022C22]/60 p-1 rounded-lg inline-flex items-center gap-1 self-start sm:self-auto border border-white/15 shrink-0">
                <button
                  type="button"
                  aria-pressed={isWave1}
                  onClick={() => setWave(1)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    isWave1 ? 'bg-[#D97706] text-white' : 'text-emerald-100 hover:text-white'
                  }`}
                >
                  Gelombang 1
                </button>
                <button
                  type="button"
                  aria-pressed={!isWave1}
                  onClick={() => setWave(2)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    !isWave1 ? 'bg-[#D97706] text-white' : 'text-emerald-100 hover:text-white'
                  }`}
                >
                  Gelombang 2
                </button>
              </div>
            </div>

            <div className="divide-y divide-stone-200 bg-white">
              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">1. Uang Pendaftaran &amp; Observasi Fitrah</p>
                  <p className="text-xs text-slate-500">Dibayarkan saat registrasi awal</p>
                </div>
                <span className="text-base font-bold text-slate-900 font-mono shrink-0">
                  {formatRupiah(data.pendaftaran)}
                </span>
              </div>

              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">2. Infaq Gedung &amp; Sarana Pendidikan</p>
                  <p className="text-xs text-[#064E3B] font-medium mt-0.5">
                    {isWave1 ? `Hemat ${formatRupiah(hemat)} (Tarif Gelombang 1)` : 'Tarif Reguler Gelombang 2'}
                  </p>
                </div>
                <span className="text-base font-bold text-[#064E3B] font-mono shrink-0">
                  {formatRupiah(infaqGedung)}
                </span>
              </div>

              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">3. Paket Seragam &amp; Media Belajar</p>
                  <p className="text-xs text-slate-500">Seragam harian, seragam kegiatan, buku mutaba&apos;ah &amp; modul</p>
                </div>
                <span className="text-base font-bold text-slate-900 font-mono shrink-0">
                  {formatRupiah(data.seragam)}
                </span>
              </div>

              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">4. SPP / Syahriyah Bulanan (Juli 2026)</p>
                  <p className="text-xs text-slate-500">Infaq operasional pembinaan bulanan</p>
                </div>
                <span className="text-base font-bold text-[#022C22] font-mono shrink-0">
                  {formatRupiah(data.spp)} / bln
                </span>
              </div>
            </div>

            <div className="bg-[#022C22] text-white px-6 py-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-emerald-200 font-semibold block">
                  Total Estimasi Biaya Awal Masuk
                </span>
                <span className="text-[11px] text-emerald-100/80">
                  Dapat diangsur hingga 3x sesuai musyawarah wawancara
                </span>
              </div>
              <span className="text-xl sm:text-2xl font-bold text-amber-300 font-mono shrink-0">
                {formatRupiah(totalMasuk)}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6 bg-[#F9F8F6] p-6 sm:p-8 rounded-lg border border-stone-200">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#064E3B]">
                Fasilitas yang Didapatkan Santri
              </span>
              <ul className="mt-4 space-y-3 border-t border-stone-200 pt-4">
                {data.benefits.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-800">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-stone-200 space-y-1.5">
              <p className="text-[#022C22] font-bold text-sm">Program Keringanan &amp; Beasiswa Yatim / Dhuafa</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Yayasan Al Umm Tabalong menyediakan skema keringanan infaq masuk, cicilan bertahap, serta beasiswa santri Yatim dan keluarga Dhuafa. Centang opsi pengajuan keringanan pada formulir pendaftaran.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectUnit(data.code)}
              className="w-full py-3.5 px-5 min-h-[46px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-colors"
            >
              Pilih {data.name} pada Formulir
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
