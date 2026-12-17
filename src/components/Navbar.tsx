'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/#filosofi', label: 'Filosofi & Kurikulum' },
  { href: '/#jenjang', label: 'Jenjang KB & SD' },
  { href: '/#kehidupan-santri', label: 'Kehidupan Santri' },
  { href: '/#yayasan', label: 'Yayasan Al-Umm' }
];

export function Navbar() {
  const pathname = usePathname();
  const isPendataan = pathname?.startsWith('/pendataan');
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY >= 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  if (isPendataan) return null;

  const isTransparent = isHome && !scrolled && !mobileOpen;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return false;
  };

  return (
    <header
      className={`${
        isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-40 transition-colors duration-300 no-print ${
        isTransparent
          ? 'bg-transparent border-b border-white/15 text-white'
          : 'bg-white/95 backdrop-blur-md max-sm:backdrop-blur-none border-b border-stone-200 text-slate-900 shadow-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <img
            loading="lazy"
            src="/images/logo-sawa.png"
            width={42}
            height={42}
            alt="Logo SAWA ISC Yayasan Al Umm Tabalong"
            className={`w-10 h-10 object-contain rounded-lg bg-white p-0.5 shrink-0 transition-shadow ${
              isTransparent ? 'ring-1 ring-white/25' : 'border border-stone-200'
            }`}
          />
          <div className="flex flex-col justify-center">
            <span
              className={`font-serif text-lg sm:text-xl font-bold tracking-tight leading-none whitespace-nowrap transition-colors ${
                isTransparent ? 'text-white' : 'text-[#022C22]'
              }`}
            >
              SAWA ISC
            </span>
            <span
              className={`text-[11px] font-medium tracking-wide mt-1 leading-none whitespace-nowrap transition-colors ${
                isTransparent ? 'text-emerald-100/85' : 'text-[#064E3B]'
              }`}
            >
              Yayasan Al Umm Tabalong
            </span>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-6 text-[13.5px] font-medium" aria-label="Navigasi Utama">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`py-2 whitespace-nowrap transition-colors border-b-2 ${
                isActive(item.href)
                  ? isTransparent
                    ? 'border-amber-400 text-white font-semibold'
                    : 'border-[#064E3B] text-[#022C22] font-semibold'
                  : isTransparent
                  ? 'border-transparent text-white/85 hover:text-white'
                  : 'border-transparent text-slate-600 hover:text-[#022C22]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/wali"
            className={`hidden md:inline-flex items-center px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              isTransparent
                ? 'text-emerald-100 hover:text-white'
                : 'text-slate-600 hover:text-[#022C22]'
            }`}
          >
            Portal Wali Santri
          </Link>
          <Link
            href="/status"
            className={`hidden md:inline-flex items-center px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              isTransparent
                ? 'text-emerald-100 hover:text-white'
                : 'text-slate-600 hover:text-[#022C22]'
            }`}
          >
            Cek Status
          </Link>
          <Link
            href="/psb"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] transition-colors whitespace-nowrap shadow-xs"
          >
            <span>Daftar PSB 2026/2027</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className={`xl:hidden p-2.5 min-h-[44px] min-w-[44px] rounded-lg border flex items-center justify-center transition-colors ${
              isTransparent
                ? 'text-white border-white/25 hover:bg-white/10'
                : 'text-[#022C22] border-stone-200 hover:bg-stone-100'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden bg-white text-slate-900 border-t border-stone-200 px-4 pt-4 pb-6 space-y-4 shadow-lg">
          <div className="divide-y divide-stone-100 border-b border-stone-200">
            {NAV_ITEMS.map(item => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between py-3 min-h-[44px] text-sm font-semibold ${
                  isActive(item.href) ? 'text-[#064E3B]' : 'text-slate-700 hover:text-[#022C22]'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            ))}
            <Link
              href="/wali"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3 min-h-[44px] text-sm font-semibold text-[#064E3B]"
            >
              <span>Portal Wali Santri</span>
            </Link>
            <Link
              href="/status"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3 min-h-[44px] text-sm font-semibold text-[#064E3B]"
            >
              <span>Cek Status &amp; Pembayaran</span>
            </Link>
          </div>
          <Link
            href="/psb"
            onClick={() => setMobileOpen(false)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309]"
          >
            <span>Daftar PSB 2026/2027</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </header>
  );
}
