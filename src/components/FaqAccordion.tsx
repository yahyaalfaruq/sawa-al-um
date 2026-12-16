'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: '1. Bagaimana konsep Sekolah Islam Terpadu di SAWA ISC Tabalong?',
    a: 'SAWA ISC di bawah Yayasan Al Umm Tabalong memadukan kurikulum diniyah bermanhaj Ahlussunnah wal Jama\'ah (Aqidah, Adab, Fiqih, Tahfidz Al-Qur\'an) dengan pembelajaran aktif Kurikulum Nasional serta pembinaan karakter yang ramah terhadap fitrah anak.'
  },
  {
    q: '2. Apa perbedaan jenjang Kelompok Bermain (KB) dan Sekolah Dasar (SD SAWA ISC)?',
    a: 'KB SAWA diperuntukkan bagi usia 3 - 5 tahun dengan fokus stimulasi fitrah, pembiasaan adab, hafalan doa harian, dan surat pendek. SD SAWA ISC untuk usia 6 - 12 tahun memadukan target tahfidz 3 - 5 Juz, literasi-numerasi, karakter mandiri, dan pemisahan kelas putra-putri.'
  },
  {
    q: '3. Apakah calon santri harus sudah lancar membaca Al-Qur\'an dan Calistung?',
    a: 'Tidak wajib. Observasi masuk bertujuan memetakan kesiapan belajar dan mengenali fitrah anak agar guru dapat mendampingi secara tepat, bukan tes gugur akademik.'
  },
  {
    q: '4. Di mana lokasi kampus dan apakah tersedia konsultasi langsung sebelum mendaftar?',
    a: 'Kampus SAWA ISC dan Masjid Al-Umm berlokasi di Jl. Ir. PHM. Noor, Gunung Batu, Murung Pudak / Tanjung, Kab. Tabalong. Wali santri dipersilakan berkunjung pada jam layanan Senin - Sabtu pukul 08.00 - 16.00 WITA atau menghubungi WhatsApp Panitia PSB.'
  }
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq-section" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">Tanya Jawab PSB</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#022C22] leading-tight">
              Pertanyaan yang Sering Diajukan Orang Tua
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Informasi seputar pendekatan belajar Sekolah Islam Terpadu, pembinaan adab dan tahfidz, serta proses observasi santri di Tabalong.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-b border-stone-200 divide-y divide-stone-200">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-5 sm:py-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-[#022C22] text-sm sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#064E3B] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed pr-8">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
