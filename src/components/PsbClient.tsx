'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, SearchCheck, Wallet } from 'lucide-react';
import { UnitCode } from '@/lib/psb-config';
import { AgeCalculator } from './AgeCalculator';
import { FeeCalculator } from './FeeCalculator';
import { RegistrationForm } from './RegistrationForm';
import { FaqAccordion } from './FaqAccordion';

export function PsbClient() {
  const searchParams = useSearchParams();
  const [selectedUnit, setSelectedUnit] = useState<UnitCode>('TAUD');

  useEffect(() => {
    const raw = (searchParams.get('unit') || '').toUpperCase();
    if (raw === 'KB' || raw === 'TAUD') setSelectedUnit('TAUD');
    else if (raw === 'SD' || raw === 'SDIT') setSelectedUnit('SDIT');
  }, [searchParams]);

  const handleSelectUnitAndScroll = (code: UnitCode) => {
    setSelectedUnit(code);
    const el = document.getElementById('formulir-pendaftaran');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="bg-white text-slate-900">
      {/* HERO PSB EDITORIAL */}
      <section className="page-hero pt-14 sm:pt-20 pb-14 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-amber-400" aria-hidden="true" />
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  PSB Online 2026/2027 • SAWA ISC
                </p>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-[1.15]">
                Penerimaan Santri Baru Kelompok Bermain &amp; Sekolah Dasar
              </h1>
              <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed max-w-2xl">
                Daftarkan putra-putri Anda di SAWA ISC (Yayasan Al Umm Tabalong). Pelajari alur seleksi, ketentuan usia, estimasi biaya, dan kirim formulir resmi ke Panitia PSB.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#formulir-pendaftaran"
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors"
                >
                  <span>Isi Formulir Sekarang</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link
                  href="/status"
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-lg border border-white/30 hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <SearchCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Cek Status Pendaftaran</span>
                </Link>
                <Link
                  href="/pembayaran"
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-lg border border-white/30 hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Wallet className="w-4 h-4" aria-hidden="true" />
                  <span>Konfirmasi Pembayaran</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/20 pt-6 lg:pt-0 lg:pl-8 space-y-4 text-xs sm:text-sm">
              <p className="text-amber-300 font-bold uppercase tracking-[0.18em] text-xs">Jadwal Gelombang</p>
              <div>
                <p className="font-semibold text-base text-white">Gelombang 1 (Prioritas)</p>
                <p className="text-emerald-100/85">1 Nov 2026 - 31 Jan 2027</p>
              </div>
              <div className="pt-3 border-t border-white/15">
                <p className="font-semibold text-base text-white">Gelombang 2 (Reguler)</p>
                <p className="text-emerald-100/85">1 Feb - 30 Apr 2027 (selama kuota tersedia)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ALUR SELEKSI (EDITORIAL AGENDA ROWS) */}
      <section className="py-20 sm:py-24 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">Alur Seleksi</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#022C22]">
              Empat Tahapan Penerimaan Santri Baru
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-stone-200 pt-8">
            {[
              [
                '01',
                'Isi Formulir & Unggah Berkas',
                'Pilih jenjang KB atau SD SAWA ISC, lengkapi data calon santri dan orang tua, lalu unggah dokumen dasar.'
              ],
              [
                '02',
                'Konfirmasi Biaya Registrasi',
                'Transfer biaya pendaftaran ke rekening resmi Yayasan Al Umm Tabalong dan konfirmasi ke panitia.'
              ],
              [
                '03',
                'Observasi Anak & Sinergi Wali',
                'Observasi kesiapan belajar anak bersama guru serta wawancara penyelarasan visi pendidikan orang tua.'
              ],
              [
                '04',
                'Pengumuman & Daftar Ulang',
                'Cek hasil seleksi di portal status/pengumuman lalu selesaikan administrasi daftar ulang.'
              ]
            ].map(([num, title, desc]) => (
              <div key={num} className="space-y-3 border-b md:border-b-0 pb-6 md:pb-0 border-stone-200">
                <span className="font-serif text-3xl font-bold text-[#D97706] block">{num}</span>
                <h3 className="font-serif text-lg font-bold text-[#022C22]">{title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SYARAT BERKAS & KETENTUAN USIA */}
      <section id="syarat-ketentuan" className="py-20 sm:py-24 bg-[#F9F8F6] border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#064E3B]">Syarat &amp; Ketentuan Usia</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#022C22]">
              Persyaratan Pendaftaran KB &amp; SD SAWA ISC
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Ketentuan usia dihitung per 1 Juli 2026 dengan dokumen administrasi yang terbaca jelas untuk diverifikasi panitia.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 bg-white rounded-lg p-6 sm:p-7 border border-stone-200 space-y-6">
              <div className="space-y-4 divide-y divide-stone-200">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-[#022C22]">Kelompok Bermain (KB SAWA)</h3>
                    <span className="text-xs font-semibold text-[#D97706]">3 - 5 Tahun</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Usia 3 sampai 5 tahun per 1 Juli 2026. Tidak ada tes membaca/menulis; fokus pada kesiapan bersosialisasi dan kenyamanan anak.
                  </p>
                </div>

                <div className="pt-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-[#022C22]">Sekolah Dasar (SD SAWA ISC)</h3>
                    <span className="text-xs font-semibold text-[#064E3B]">6 - 12 Tahun</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Minimal 6 tahun per 1 Juli 2026 (atau 5 tahun 6 bulan dengan kesiapan emosi belajar). Tersedia jalur pindahan kelas 2-5.
                  </p>
                </div>
              </div>

              <AgeCalculator />
            </div>

            <div className="lg:col-span-7 bg-white rounded-lg p-6 sm:p-8 border border-stone-200 space-y-4">
              <div className="pb-3 border-b border-stone-200">
                <h3 className="font-serif text-xl font-bold text-[#022C22]">Kelengkapan Berkas Pendaftaran</h3>
              </div>

              <div className="divide-y divide-stone-200">
                {[
                  [
                    '1. Akta Kelahiran Calon Santri (Wajib)',
                    'Scan atau foto Akta Kelahiran asli untuk verifikasi nama dan tanggal lahir resmi (berlaku untuk KB maupun SD).'
                  ],
                  [
                    '2. Kartu Keluarga / KK (Wajib)',
                    'Memuat 16 digit NIK santri dan data orang tua untuk registrasi DAPODIK/EMIS serta administrasi sekolah.'
                  ],
                  [
                    '3. Pas Foto Terbaru 3x4 (Disarankan)',
                    'Foto rapi berlatar polos untuk kartu peserta observasi dan buku induk (putri dianjurkan mengenakan jilbab).'
                  ],
                  [
                    '4. Surat Keterangan Pindah / Rapor (Khusus Pindahan SD)',
                    'Dilampirkan apabila mendaftar sebagai santri pindahan kelas 2 sampai 5 SD SAWA ISC.'
                  ]
                ].map(([title, desc]) => (
                  <div key={title} className="py-4 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h4 className="font-semibold text-sm sm:text-base text-slate-900">{title}</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeeCalculator onSelectUnit={handleSelectUnitAndScroll} />
      <RegistrationForm selectedUnit={selectedUnit} onUnitChange={setSelectedUnit} />
      <FaqAccordion />
    </main>
  );
}
