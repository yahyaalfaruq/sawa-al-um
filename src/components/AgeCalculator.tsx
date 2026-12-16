'use client';

import { useState } from 'react';
import { calculateAgeOnJulyFirst } from '@/lib/psb-config';

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState('');
  const age = birthDate ? calculateAgeOnJulyFirst(birthDate, 2026) : null;

  let recommendation = '';
  let boxClass = 'bg-emerald-50 text-[#022C22] border-emerald-200';

  if (age && age.totalMonths >= 0) {
    if (age.years >= 6) {
      recommendation = 'Memenuhi syarat masuk jenjang Sekolah Dasar (SD SAWA ISC, usia 6 - 12 tahun).';
    } else if (age.years >= 3) {
      recommendation = 'Memenuhi syarat masuk jenjang Kelompok Bermain (KB SAWA, usia 3 - 5 tahun).';
      boxClass = 'bg-amber-50 text-amber-950 border-amber-200';
    } else {
      recommendation = 'Usia ananda belum mencapai 3 tahun per 1 Juli 2026. Silakan konsultasi dengan Panitia PSB.';
      boxClass = 'bg-rose-50 text-rose-900 border-rose-200';
    }
  }

  return (
    <div className="pt-5 border-t border-stone-200">
      <label htmlFor="age-calc-input" className="block text-xs font-semibold text-slate-800 mb-2">
        Cek Otomatis Kelayakan Usia per 1 Juli 2026:
      </label>
      <input
        type="date"
        id="age-calc-input"
        value={birthDate}
        onChange={e => setBirthDate(e.target.value)}
        className="input-field w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-stone-300 text-sm bg-white"
      />
      {age && age.totalMonths >= 0 && (
        <div id="age-calc-result" className={`mt-3 p-3.5 rounded-lg border text-xs sm:text-sm ${boxClass}`} aria-live="polite">
          <div className="font-bold mb-1">
            Usia per 1 Juli 2026: {age.years} Tahun {age.months} Bulan
          </div>
          <div>{recommendation}</div>
        </div>
      )}
    </div>
  );
}
