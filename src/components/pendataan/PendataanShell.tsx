'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  BookOpenCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  RefreshCw,
  Search,
  UserCircle,
  Users,
  X
} from 'lucide-react';
import { SawaNotificationBell } from '@/components/SawaNotificationBell';
import { buildRoleNotifications } from '@/lib/sawa-notifications';
import {
  computeDocumentStatus,
  getOperatorSession,
  listStudents,
  OperatorSession,
  signOutOperator
} from '@/lib/students-store';
import { StudentRecord } from '@/lib/students-mock';

const SIDEBAR_ITEMS = [
  { href: '/pendataan', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/pendataan/siswa', label: 'Data Induk Siswa', icon: Users, exact: false },
  { href: '/pendataan/kelas', label: 'Rombongan Belajar', icon: GraduationCap, exact: false },
  { href: '/pendataan/psb-sync', label: 'Sinkronisasi PSB', icon: RefreshCw, exact: false },
  { href: '/pendataan/profil', label: 'Profil & Akun', icon: UserCircle, exact: false }
];

function getInitials(name: string): string {
  const parts = name
    .replace(/,.*$/, '')
    .replace(/^(Ustadz|Ustadzah)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function PendataanShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/pendataan/login';

  const [session, setSession] = useState<OperatorSession | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [todayLabel, setTodayLabel] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [students, setStudents] = useState<StudentRecord[]>([]);

  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncAuth = () => {
      const s = getOperatorSession();
      setSession(s);
      setCheckedAuth(true);
      setStudents(listStudents());
      if (!isLoginPage && !s) {
        router.replace('/pendataan/login');
      }
    };
    syncAuth();
    window.addEventListener('sawa-session-changed', syncAuth);
    return () => window.removeEventListener('sawa-session-changed', syncAuth);
  }, [isLoginPage, pathname, router]);

  useEffect(() => {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Makassar'
    }).format(new Date());
    setTodayLabel(formatted);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const notifications = useMemo(() => {
    const items: { id: string; title: string; desc: string; href: string }[] = [];
    const incompleteCount = students.filter(
      s => !computeDocumentStatus(s.documents).isComplete
    ).length;
    if (incompleteCount > 0) {
      items.push({
        id: 'notif-docs',
        title: `${incompleteCount} Santri Berkas Belum Lengkap`,
        desc: 'Periksa kelengkapan Akta, KK, KTP Orang Tua, atau Foto.',
        href: '/pendataan/siswa'
      });
    }
    items.push({
      id: 'notif-psb',
      title: 'Sinkronisasi Pendaftar PSB',
      desc: 'Cek pendaftar PSB baru yang siap masuk ke Buku Induk.',
      href: '/pendataan/psb-sync'
    });
    return items;
  }, [students]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!checkedAuth || !session) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <span className="w-5 h-5 rounded-full border-2 border-[#0B3B24] border-t-transparent animate-spin" />
          <span>Memeriksa sesi operator...</span>
        </div>
      </div>
    );
  }

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    router.push(q ? `/pendataan/siswa?q=${encodeURIComponent(q)}` : '/pendataan/siswa');
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await signOutOperator();
    router.push('/pendataan/login');
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const isNavActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden no-print"
          aria-hidden="true"
        />
      )}

      {/* Fixed Sidebar (Full / Mini w-20 on desktop, Drawer on mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B3B24] text-white flex flex-col justify-between transition-all duration-200 lg:translate-x-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
        aria-label="Navigasi Buku Induk Digital"
      >
        <div className="overflow-y-auto overflow-x-hidden flex-1">
          <div
            className={`h-16 px-5 border-b border-white/15 flex items-center justify-between gap-2 ${
              sidebarCollapsed ? 'lg:px-3 lg:justify-center' : ''
            }`}
          >
            <Link
              href="/pendataan"
              title="Buku Induk Digital SAWA ISC"
              className="flex items-center gap-3 min-w-0"
            >
              <img
                loading="lazy"
                src="/images/logo-sawa.png"
                width={36}
                height={36}
                alt="Logo SAWA ISC"
                className="w-9 h-9 rounded-lg bg-white p-0.5 object-contain shrink-0"
              />
              <div className={`min-w-0 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                <p className="text-sm font-bold tracking-tight text-white truncate leading-tight">
                  Buku Induk Digital
                </p>
                <p className="text-[11px] text-amber-300 font-medium truncate">
                  SAWA ISC • Al Umm
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu"
              className="lg:hidden p-1.5 rounded-md text-emerald-100 hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-3 py-5 space-y-1">
            <p
              className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/75 ${
                sidebarCollapsed ? 'lg:hidden' : ''
              }`}
            >
              Menu Pendataan
            </p>
            {SIDEBAR_ITEMS.map(item => {
              const Icon = item.icon;
              const active = isNavActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
                  } ${
                    active
                      ? 'bg-[#15803D] text-white font-semibold border-l-4 border-[#D97706]'
                      : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-amber-300' : 'text-emerald-200'}`}
                    aria-hidden="true"
                  />
                  <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-3 border-t border-white/15 space-y-1.5">
          <Link
            href="/siakad"
            title="Buka Portal SIAKAD"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-white/10 text-amber-200 hover:bg-white/15 hover:text-white transition-colors ${
              sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <BookOpenCheck className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Buka Portal SIAKAD</span>
          </Link>
          <Link
            href="/"
            title="Website Utama"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-emerald-100 hover:bg-white/10 hover:text-white transition-colors ${
              sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Website Utama</span>
          </Link>
          <button
            type="button"
            title="Keluar Sesi Operator"
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-emerald-100/90 hover:bg-rose-500/20 hover:text-white transition-colors text-left ${
              sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Uniform Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                  setSidebarCollapsed(prev => !prev);
                } else {
                  setSidebarOpen(prev => !prev);
                }
              }}
              aria-label="Toggle sidebar"
              className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:block min-w-0">
              <p className="text-xs font-semibold text-slate-700 truncate">
                {todayLabel || 'Tahun Ajaran 2026/2027'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Buku Induk Digital &amp; PSB • {session.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <form onSubmit={handleQuickSearch} className="relative hidden md:block">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={quickSearch}
                onChange={e => setQuickSearch(e.target.value)}
                placeholder="Cari cepat siswa / NIS..."
                className="w-48 lg:w-56 pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B3B24] focus:bg-white"
              />
            </form>

            {/* Notifikasi Dinamis + PWA */}
            <SawaNotificationBell
              title="Notifikasi Pendataan"
              items={buildRoleNotifications({
                module: 'pendataan',
                scopedStudents: students
              })}
            />

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Avatar & Nama User Login -> Pengaturan Profil */}
            <Link
              href="/pendataan/profil"
              title="Pengaturan Profil"
              className="flex items-center gap-2.5 pl-2 border-l border-slate-200 hover:opacity-85 transition-opacity"
            >
              {session.avatarUrl ? (
                <img
                  loading="lazy"
                  src={session.avatarUrl}
                  alt={session.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#15803D] shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#0B3B24] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(session.name)}
                </div>
              )}
              <div className="hidden sm:block text-left leading-tight max-w-[160px]">
                <p className="text-xs font-bold text-slate-900 truncate">{session.name}</p>
                <p className="text-[11px] text-[#065F46] font-medium truncate">
                  {session.role}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
