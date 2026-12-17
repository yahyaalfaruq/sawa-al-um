'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Copy, MapPin, X } from 'lucide-react';
import { BANKS, PSB_CONFIG } from '@/lib/psb-config';
import { useToast } from './ToastProvider';

const PILLARS = [
  {
    num: '01',
    title: 'Aqidah Shahihah & Pembiasaan Adab',
    desc: 'Menanamkan tauhid yang lurus, kecintaan kepada Allah dan Rasul-Nya, serta pembiasaan adab harian di sekolah maupun rumah sesuai pemahaman Ahlussunnah wal Jama\'ah.'
  },
  {
    num: '02',
    title: 'Tahfidz & Talaqqi Al-Qur\'an',
    desc: 'Pembinaan halaqah talaqqi pagi secara bertahap bersama pengampu Al-Qur\'an agar makhraj terjaga, bacaan tartil, dan hafalan melekat kuat sesuai tahap usia anak.'
  },
  {
    num: '03',
    title: 'Pembelajaran Aktif & Karakter Mandiri',
    desc: 'Pendekatan kelas terstruktur dan partisipatif untuk melatih kedisiplinan, tanggung jawab pribadi, kemandirian ibadah, dan adab bermuamalah bersama teman.'
  },
  {
    num: '04',
    title: 'Kurikulum Terpadu (Nasional & Diniyah)',
    desc: 'Integrasi harmonis antara kompetensi literasi, numerasi, dan sains Kurikulum Nasional bersama pendidikan diniyah, fiqih ibadah praktis, serta dasar bahasa Arab.'
  }
];

const PROGRAMS = {
  KB: {
    code: 'TAUD',
    eyebrow: 'Kelompok Bermain Islam Terpadu',
    title: 'Kelompok Bermain (KB SAWA)',
    age: 'Usia 3 - 5 Tahun',
    image: '/images/gedung-taud.jpg',
    imageAlt: 'Gedung dan ruang kelas Kelompok Bermain KB SAWA Yayasan Al Umm Tabalong',
    lead: 'Masa awal pertumbuhan anak diarahkan dengan kelembutan, keteladanan adab, pengenalan huruf hijaiyah, dan pembiasaan doa harian dalam suasana belajar yang tenang dan menyenangkan.',
    focus: [
      'Pembiasaan adab kepada orang tua, guru, dan teman sebaya',
      'Tahsin dasar & hafalan surat pendek Juz Amma secara talaqqi',
      'Stimulasi motorik halus, bahasa, dan pra-literasi sesuai fitrah usia',
      'Pengenalan ibadah shalat dan doa-doa harian secara praktik'
    ],
    ratio: 'Pendampingan intensif kelompok kecil per kelas',
    schedule: 'Senin - Jumat, 07.45 - 11.15 WITA'
  },
  SD: {
    code: 'SDIT',
    eyebrow: 'Sekolah Dasar Islam Terpadu',
    title: 'Sekolah Dasar (SD SAWA ISC)',
    age: 'Usia 6 - 12 Tahun',
    image: '/images/ruang-tahfidz.jpg',
    imageAlt: 'Santri Sekolah Dasar SD SAWA ISC mengikuti halaqah tahfidz Al-Qur\'an',
    lead: 'Membentuk santri berkarakter Qur\'ani yang kokoh aqidahnya, disiplin shalat dan adabnya, serta cakap dalam literasi, numerasi, dan sains sebagai bekal jenjang pendidikan berikutnya.',
    focus: [
      'Target tahfidz terstruktur 3 - 5 Juz mutqin hingga lulus kelas VI',
      'Aqidah, adab penuntut ilmu, fiqih ibadah, sirah nabawiyah & bahasa Arab',
      'Penguatan literasi membaca, matematika terapan, dan sains Kurikulum Nasional',
      'Lingkungan kelas putra dan putri terpisah serta penguatan karakter amanah'
    ],
    ratio: 'Rombongan belajar tertib dengan pendampingan wali kelas & halaqah',
    schedule: 'Senin - Jumat, 07.15 - 14.00 WITA'
  }
} as const;

const GALLERY_ITEMS = [
  {
    src: '/images/kawasan-udara.jpg',
    title: 'Kompleks Pendidikan & Masjid Al-Umm, Murung Pudak',
    span: 'lg:col-span-7 lg:row-span-2 min-h-[260px] sm:min-h-[420px]'
  },
  {
    src: '/images/ruang-tahfidz.jpg',
    title: 'Halaqah Talaqqi & Tahfidz Al-Qur\'an Pagi',
    span: 'lg:col-span-5 min-h-[200px]'
  },
  {
    src: '/images/gedung-taud.jpg',
    title: 'Suasana Kampus KB & SD SAWA ISC Tabalong',
    span: 'lg:col-span-5 min-h-[200px]'
  },
  {
    src: '/images/kajian-halaqah.png',
    title: 'Majelis Ilmu & Sinergi Parenting Wali Santri di Masjid Al-Umm',
    span: 'lg:col-span-12 min-h-[240px] sm:min-h-[300px]'
  }
];

const KAJIAN_AGENDA = [
  {
    day: 'Selasa & Kamis',
    time: 'Ba\'da Maghrib - Selesai',
    topic: 'Aqidah Shahihah & Fiqih Ibadah Harian'
  },
  {
    day: 'Sabtu Pekan 1 & 3',
    time: '09.00 - 11.00 WITA',
    topic: 'Parenting Nabawi & Sinergi Wali Santri'
  },
  {
    day: 'Ahad Pagi',
    time: '06.00 - 07.30 WITA',
    topic: 'Tadabbur Al-Qur\'an & Tazkiyatun Nafs (Umum)'
  }
];

export function HomeClient() {
  const { showToast } = useToast();
  const [activeProgram, setActiveProgram] = useState<'KB' | 'SD'>('KB');
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const copyAccount = async (num: string, bankName: string) => {
    try {
      await navigator.clipboard.writeText(num);
      showToast(`Nomor rekening ${bankName} berhasil disalin.`, 'success');
    } catch {
      showToast(`Salin manual: ${num} (${bankName})`, 'info');
    }
  };

  const current = PROGRAMS[activeProgram];

  return (
    <>
      <main id="main-content" className="bg-white text-slate-900">
        {/* 1. FULL-BLEED EDITORIAL HERO */}
        <section className="relative min-h-[680px] lg:min-h-[90vh] flex items-center overflow-hidden bg-[#022C22]">
          <img
            loading="lazy"
            src="/images/ruang-tahfidz.jpg"
            width={1600}
            height={900}
            fetchPriority="high"
            alt="Santri SAWA ISC mengikuti pembelajaran dan halaqah tahfidz Al-Qur'an di Yayasan Al Umm Tabalong"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#022C22]/95 via-[#064E3B]/85 to-[#022C22]/75"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#022C22]/95 via-[#022C22]/35 to-[#022C22]/60"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 sm:pt-36 pb-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-10 bg-amber-400 shrink-0" aria-hidden="true" />
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
                    Sekolah Islam Terpadu • Tabalong, Kalimantan Selatan
                  </span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold text-white leading-[1.12] tracking-tight">
                  Membina Aqidah Shahihah, Adab Mulia &amp; Generasi Qur&apos;ani
                </h1>

                <p className="text-base sm:text-lg text-stone-200 max-w-2xl leading-relaxed font-normal">
                  Pendidikan terpadu jenjang <strong className="font-semibold text-white">Kelompok Bermain (KB SAWA)</strong> dan{' '}
                  <strong className="font-semibold text-white">Sekolah Dasar (SD SAWA ISC)</strong> di bawah naungan{' '}
                  <strong className="font-semibold text-white">Yayasan Al Umm Tabalong</strong>.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/psb"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-base transition-colors shadow-sm"
                  >
                    <span>Daftar PSB 2026/2027</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#jenjang"
                    className="inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-lg border border-white/45 hover:bg-white/10 text-white font-semibold text-sm sm:text-base transition-colors"
                  >
                    Jelajahi Jenjang Pendidikan
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      src: '/images/gedung-taud.jpg',
                      caption: 'Lingkungan Belajar KB & SD SAWA ISC Yayasan Al Umm Tabalong'
                    })
                  }
                  aria-label="Perbesar foto kampus SAWA ISC"
                  className="group relative block w-full overflow-hidden rounded-lg border border-white/20 shadow-2xl aspect-[4/3] text-left bg-[#064E3B]"
                >
                  <img
                    loading="lazy"
                    src="/images/gedung-taud.jpg"
                    width={800}
                    height={600}
                    fetchPriority="high"
                    alt="Gedung sekolah dan halaman hijau KB & SD SAWA ISC Tabalong"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                      Kampus Terpadu Tabalong
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-white mt-0.5">
                      Gedung Belajar KB &amp; SD SAWA ISC, Murung Pudak
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-12 pt-6 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 text-xs sm:text-sm text-emerald-100/90">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">Jenjang Pendidikan</p>
                <p className="font-medium text-white mt-0.5">KB SAWA (3-5 Thn) &amp; SD SAWA ISC (6-12 Thn)</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">Lokasi Kampus</p>
                <p className="font-medium text-white mt-0.5">Gunung Batu, Murung Pudak, Kab. Tabalong</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">Penerimaan Santri Baru</p>
                <p className="font-medium text-white mt-0.5">Gelombang 1 Tahun Ajaran {PSB_CONFIG.academicYear} Dibuka</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FILOSOFI & 4 PILAR PENDIDIKAN (ASYMMETRIC EDITORIAL LAYOUT) */}
        <section id="filosofi" className="bg-white py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">
                  Filosofi &amp; Kurikulum
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#022C22] leading-[1.18]">
                  Adab Sebelum Ilmu, Al-Qur&apos;an Sebagai Fondasi Karakter
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  Di SAWA ISC, pendidikan bukan semata mengejar capaian angka. Kami merawat fitrah anak melalui keteladanan adab harian, pembinaan ruhiyah bersama Al-Qur&apos;an, dan keseimbangan kurikulum terpadu.
                </p>
                <blockquote className="border-l-2 border-[#064E3B] pl-5 py-1 text-sm sm:text-base text-slate-700 font-serif italic leading-relaxed">
                  &ldquo;Melahirkan generasi yang teguh aqidahnya, santun adabnya kepada orang tua dan sesama, serta siap bertumbuh sebagai pembelajar sepanjang hayat.&rdquo;
                </blockquote>
              </div>

              <div className="lg:col-span-7 border-t border-b border-stone-200 divide-y divide-stone-200">
                {PILLARS.map(pillar => (
                  <article
                    key={pillar.num}
                    className="py-8 first:pt-6 last:pb-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                  >
                    <span className="sm:col-span-2 font-serif text-2xl sm:text-3xl font-bold text-[#D97706]">
                      {pillar.num}
                    </span>
                    <div className="sm:col-span-10 space-y-2">
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#022C22] leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. JENJANG PENDIDIKAN (KB SAWA & SD SAWA ISC) — INTERACTIVE SPLIT SHOWCASE */}
        <section id="jenjang" className="bg-[#F9F8F6] py-24 sm:py-32 border-t border-b border-stone-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">Jenjang Pendidikan</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#022C22] leading-tight">
                  Kelompok Bermain &amp; Sekolah Dasar Islam Terpadu
                </h2>
              </div>

              <div role="tablist" aria-label="Pilih Jenjang Pendidikan" className="inline-flex border border-stone-300 rounded-lg bg-white p-1 self-start lg:self-auto">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeProgram === 'KB'}
                  onClick={() => setActiveProgram('KB')}
                  className={`px-5 py-2.5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                    activeProgram === 'KB'
                      ? 'bg-[#064E3B] text-white'
                      : 'text-slate-700 hover:text-[#022C22]'
                  }`}
                >
                  KB SAWA (3-5 Thn)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeProgram === 'SD'}
                  onClick={() => setActiveProgram('SD')}
                  className={`px-5 py-2.5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                    activeProgram === 'SD'
                      ? 'bg-[#064E3B] text-white'
                      : 'text-slate-700 hover:text-[#022C22]'
                  }`}
                >
                  SD SAWA ISC (6-12 Thn)
                </button>
              </div>
            </div>

            <div role="tabpanel" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-lg bg-stone-200 aspect-[4/3]">
                  <img
                    src={current.image}
                    width={960}
                    height={720}
                    loading="lazy"
                    alt={current.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#064E3B]">
                    {current.eyebrow} • {current.age}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#022C22]">
                    {current.title}
                  </h3>
                </div>

                <p className="text-base text-slate-600 leading-relaxed">
                  {current.lead}
                </p>

                <ul className="space-y-2.5 border-t border-b border-stone-200 py-5 text-sm sm:text-base text-slate-700">
                  {current.focus.map(item => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-600">
                  <div>
                    <p className="font-semibold text-[#022C22]">Pendampingan Kelas</p>
                    <p className="mt-0.5">{current.ratio}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#022C22]">Waktu Belajar</p>
                    <p className="mt-0.5">{current.schedule}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={`/psb?unit=${current.code}`}
                    className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors"
                  >
                    <span>Daftar {current.title}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/unit"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] hover:text-[#022C22] underline underline-offset-4"
                  >
                    <span>Rincian Kurikulum &amp; Biaya</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. GALERI KEHIDUPAN SANTRI (CLEAN ARCHITECTURAL GRID) */}
        <section id="kehidupan-santri" className="bg-white py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">Kehidupan Santri</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#022C22] leading-tight">
                  Lingkungan Belajar yang Tertib, Hangat &amp; Menumbuhkan Fitrah
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                Potret keseharian santri SAWA ISC, kawasan kampus di Gunung Batu, serta sinergi kajian wali santri di Masjid Al-Umm Tabalong.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {GALLERY_ITEMS.map(item => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setLightbox({ src: item.src, caption: item.title })}
                  aria-label={`Lihat foto ${item.title}`}
                  className={`relative rounded-lg overflow-hidden group text-left bg-stone-100 ${item.span}`}
                >
                  <img
                    src={item.src}
                    width={900}
                    height={600}
                    loading="lazy"
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                    <p className="text-xs sm:text-sm font-medium text-white tracking-wide">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SECTION YAYASAN AL UMM TABALONG & INFORMASI PSB */}
        <section id="yayasan" className="bg-[#064E3B] text-white py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Profil Yayasan */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex items-center gap-4">
                  <img
                    src="/images/logo-al-umm.png"
                    width={56}
                    height={56}
                    loading="lazy"
                    alt="Logo Yayasan Al Umm Tabalong"
                    className="w-14 h-14 rounded-lg bg-white p-1.5 object-contain shrink-0"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Naungan Lembaga</p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-0.5">
                      Yayasan Al Umm Tabalong
                    </h2>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
                  Lembaga dakwah dan pendidikan Islam di Kabupaten Tabalong yang berkomitmen menghadirkan sekolah bermanhaj Ahlussunnah wal Jama&apos;ah, pembinaan keluarga santri, dan majelis ilmu bagi masyarakat Tanjung serta Murung Pudak.
                </p>

                <div className="pt-5 border-t border-white/20 space-y-1.5 text-sm text-emerald-100">
                  <p className="font-semibold text-amber-300 flex items-center gap-2">
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Kompleks Pendidikan &amp; Masjid Al-Umm</span>
                  </p>
                  <p className="text-emerald-100/85 leading-relaxed">{PSB_CONFIG.address}</p>
                </div>
              </div>

              {/* Jadwal Kajian & Infaq */}
              <div className="lg:col-span-7 space-y-12">
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 text-amber-300">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                      Jadwal Kajian Rutin Masjid Al-Umm
                    </h3>
                  </div>

                  <div className="border-t border-white/20 divide-y divide-white/15">
                    {KAJIAN_AGENDA.map(item => (
                      <div
                        key={item.day}
                        className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline text-sm"
                      >
                        <span className="sm:col-span-4 font-semibold text-white">{item.day}</span>
                        <span className="sm:col-span-3 text-emerald-200/85 text-xs sm:text-sm">{item.time}</span>
                        <span className="sm:col-span-5 text-emerald-100">{item.topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                      Ta&apos;awun Pendidikan
                    </p>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1">
                      Saluran Infaq Pendidikan Yayasan
                    </h3>
                    <p className="text-sm text-emerald-100/85 mt-1">
                      Infaq pengembangan sarana belajar, tahfidz, dan beasiswa santri yatim/dhuafa melalui rekening resmi yayasan:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {BANKS.map(b => (
                      <div
                        key={b.number}
                        className="rounded-lg bg-[#022C22]/60 border border-white/15 p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-amber-300">{b.bank}</p>
                          <p className="font-mono text-base font-bold text-white tracking-wide mt-0.5">{b.number}</p>
                          <p className="text-[11px] text-emerald-200/80 truncate mt-0.5">a.n. {b.holder}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyAccount(b.number, b.bank)}
                          className="px-3.5 py-2 min-h-[38px] rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Salin</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Callout PSB */}
            <div className="pt-10 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  Penerimaan Santri Baru {PSB_CONFIG.academicYear}
                </p>
                <p className="font-serif text-xl sm:text-2xl font-bold text-white mt-1">
                  Daftarkan Putra-Putri Anda di KB &amp; SD SAWA ISC Tabalong
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/psb"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-colors"
                >
                  <span>Isi Formulir PSB Online</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* LIGHTBOX MODAL */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto kehidupan santri"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#022C22]/92 p-4 backdrop-blur-sm max-sm:backdrop-blur-none"
        >
          <div className="max-w-4xl w-full text-center space-y-4" onClick={e => e.stopPropagation()}>
            <img
              loading="lazy"
              src={lightbox.src}
              alt={lightbox.caption}
              className="max-h-[78vh] mx-auto rounded-lg shadow-2xl object-contain"
            />
            <p className="text-xs sm:text-sm text-white/95 font-medium">{lightbox.caption}</p>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Tutup Foto</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
