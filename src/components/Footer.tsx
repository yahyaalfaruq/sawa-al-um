'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { PSB_CONFIG } from '@/lib/psb-config';

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/pendataan')) return null;

  return (
    <footer className="bg-[#022C22] text-white border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/logo-sawa.png"
                width={48}
                height={48}
                loading="lazy"
                alt="Logo SAWA ISC Yayasan Al Umm Tabalong"
                className="w-12 h-12 rounded-lg bg-white p-1 object-contain shrink-0"
              />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                  {PSB_CONFIG.yayasanName}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold mt-0.5">SAWA ISC (KB &amp; SD)</h2>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{PSB_CONFIG.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>{PSB_CONFIG.whatsappDisplay} (Senin - Sabtu, 08.00 - 16.00 WITA)</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${PSB_CONFIG.whatsappPanitia}?text=Bismillah,%20Assalamu'alaikum%20Panitia%20PSB%20SAWA%20ISC%20Yayasan%20Al%20Umm%20Tabalong.%20Mohon%20informasi%20pendaftaran%20santri%20baru.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat Panitia PSB</span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Yayasan+Al+Umm+Tabalong+Jl.+Ir.+PHM.+Noor+Gunung+Batu+Murung+Pudak"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-white/25 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm transition-colors"
              >
                <Navigation className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-8 text-xs sm:text-sm">
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200/75 mb-4">
                Eksplorasi Sekolah
              </h3>
              <ul className="space-y-2.5 text-emerald-100/90">
                <li><Link href="/#filosofi" className="hover:text-amber-300">Filosofi &amp; Kurikulum</Link></li>
                <li><Link href="/#jenjang" className="hover:text-amber-300">Jenjang KB &amp; SD</Link></li>
                <li><Link href="/#kehidupan-santri" className="hover:text-amber-300">Kehidupan Santri</Link></li>
                <li><Link href="/#yayasan" className="hover:text-amber-300">Yayasan Al-Umm</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200/75 mb-4">
                Portal PSB 2026/2027
              </h3>
              <ul className="space-y-2.5 text-emerald-100/90">
                <li><Link href="/psb" className="hover:text-amber-300">Formulir PSB Online</Link></li>
                <li><Link href="/status" className="hover:text-amber-300">Cek Status &amp; Kartu</Link></li>
                <li><Link href="/pembayaran" className="hover:text-amber-300">Konfirmasi Pembayaran</Link></li>
                <li><Link href="/pengumuman" className="hover:text-amber-300">Pengumuman Seleksi</Link></li>
                <li><Link href="/pendataan" className="hover:text-amber-300 font-semibold text-amber-200">Portal Pendataan / Admin</Link></li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-lg border border-white/15 bg-[#064E3B]/40">
              <img
                src="/images/kawasan-udara.jpg"
                width={480}
                height={300}
                loading="lazy"
                alt="Lokasi Kampus SAWA ISC Yayasan Al Umm Tabalong Murung Pudak"
                className="w-full h-36 object-cover"
              />
              <div className="px-3.5 py-2.5 text-[11px] text-emerald-100 flex items-center justify-between gap-2">
                <span>Kampus Gunung Batu</span>
                <span className="text-amber-300 font-semibold">Murung Pudak</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 pb-8 sm:pb-2 sm:pr-20 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/75">
          <p>© 2026 <strong>SAWA ISC • Yayasan Al Umm Tabalong</strong>. Hak Cipta Dilindungi.</p>
          <p>Membina Aqidah Shahihah, Adab Mulia &amp; Generasi Qur&apos;ani</p>
        </div>
      </div>

      {/* Floating WhatsApp Panitia button */}
      <a
        id="floating-wa"
        href={`https://wa.me/${PSB_CONFIG.whatsappPanitia}?text=Bismillah,%20Assalamu'alaikum%20Panitia%20PSB%20SAWA%20ISC%20Yayasan%20Al%20Umm%20Tabalong.%20Saya%20ingin%20bertanya%20seputar%20pendaftaran%20santri%20baru.`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Panitia PSB"
        title="Tanya Panitia PSB"
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-xl border-2 border-white flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </a>
    </footer>
  );
}
