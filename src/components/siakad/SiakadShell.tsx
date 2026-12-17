'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Database,
  Images,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Printer,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  UserCircle,
  Users,
  X
} from 'lucide-react';
import { SawaNotificationBell } from '@/components/SawaNotificationBell';
import { buildRoleNotifications } from '@/lib/sawa-notifications';
import {
  enterDemoMode,
  getOperatorSession,
  listStudents,
  OperatorSession,
  signOutOperator
} from '@/lib/students-store';
import {
  canAccessSiakadRoute,
  filterStudentsForSession,
  getAssignedClassForSession,
  getRaporApprovals,
  getSiakadRoleLabel,
  normalizeSiakadRole,
  SIAKAD_DEMO_ACCOUNTS,
  SiakadRoleKey
} from '@/lib/siakad-rbac';
import { getAverageScore, StudentRecord } from '@/lib/students-mock';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  exact: boolean;
}

function getSidebarItemsForRole(roleKey: SiakadRoleKey): NavItem[] {
  switch (roleKey) {
    case 'admin':
      return [
        { href: '/siakad', label: 'Dashboard Eksekutif', icon: LayoutDashboard, exact: true },
        { href: '/siakad/manajemen', label: 'Manajemen Akun & Role', icon: Users, exact: false },
        { href: '/siakad/manajemen?tab=rombel', label: 'Tahun Ajaran & Rombel', icon: SlidersHorizontal, exact: false },
        { href: '/siakad/presensi', label: 'Presensi Semua Kelas', icon: CalendarCheck, exact: false },
        { href: '/siakad/penilaian', label: 'Input Nilai & Penilaian', icon: ClipboardList, exact: false },
        { href: '/siakad/tahfidz', label: 'Monitoring Tahfidz', icon: BookOpen, exact: false },
        { href: '/siakad/laporan-berkala', label: 'Laporan Pekanan & Bulanan', icon: CalendarRange, exact: false },
        { href: '/siakad/perkembangan', label: 'Galeri Perkembangan', icon: Images, exact: false },
        { href: '/siakad/rapor', label: 'Cetak E-Rapor A4', icon: Printer, exact: false }
      ];
    case 'guru':
      return [
        { href: '/siakad', label: 'Dashboard Guru Mapel', icon: LayoutDashboard, exact: true },
        { href: '/siakad/jadwal', label: 'Jadwal Mengajar', icon: CalendarClock, exact: false },
        { href: '/siakad/penilaian', label: 'Input Nilai & Capaian', icon: ClipboardList, exact: false },
        { href: '/siakad/presensi', label: 'Presensi Pertemuan', icon: CalendarCheck, exact: false }
      ];
    case 'wali_kelas':
      return [
        { href: '/siakad', label: 'Dashboard Rombel', icon: LayoutDashboard, exact: true },
        { href: '/siakad/presensi', label: 'Presensi Harian Rombel', icon: CalendarCheck, exact: false },
        { href: '/siakad/tahfidz', label: 'Monitoring Tahfidz & Iqro', icon: BookOpen, exact: false },
        { href: '/siakad/penilaian', label: 'Narasi KUMER/P5 & Nilai', icon: ClipboardList, exact: false },
        { href: '/siakad/laporan-berkala', label: 'Laporan Pekanan & Bulanan', icon: CalendarRange, exact: false },
        { href: '/siakad/perkembangan', label: 'Foto Kegiatan Rombel', icon: Images, exact: false },
        { href: '/siakad/rapor', label: 'Cetak E-Rapor A4', icon: Printer, exact: false }
      ];
    case 'kepsek':
      return [
        { href: '/siakad', label: 'Dashboard Eksekutif', icon: LayoutDashboard, exact: true },
        { href: '/siakad/validasi', label: 'Validasi & Approval Rapor', icon: ShieldCheck, exact: false },
        { href: '/siakad/penilaian', label: 'Progres Nilai & KKM', icon: ClipboardList, exact: false },
        { href: '/siakad/presensi', label: 'Statistik Kehadiran', icon: CalendarCheck, exact: false },
        { href: '/siakad/tahfidz', label: 'Supervisi Tahfidz', icon: BookOpen, exact: false },
        { href: '/siakad/rapor', label: 'Pratinjau E-Rapor A4', icon: Printer, exact: false }
      ];
  }
}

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

export function SiakadShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/siakad/login';
  const isPublicVerifyRapor = Boolean(
    pathname && pathname.startsWith('/siakad/rapor/') && pathname !== '/siakad/rapor'
  );

  const [session, setSession] = useState<OperatorSession | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [todayLabel, setTodayLabel] = useState('');

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncAuth = () => {
      const s = getOperatorSession();
      setSession(s);
      setCheckedAuth(true);
      setStudents(listStudents());
      if (!isLoginPage && !isPublicVerifyRapor && !s) {
        router.replace('/siakad/login');
      }
    };
    syncAuth();
    window.addEventListener('sawa-session-changed', syncAuth);
    return () => window.removeEventListener('sawa-session-changed', syncAuth);
  }, [isLoginPage, isPublicVerifyRapor, pathname, router]);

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
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (switcherRef.current && !switcherRef.current.contains(target)) setRoleSwitcherOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const roleKey: SiakadRoleKey = useMemo(() => normalizeSiakadRole(session), [session]);
  const roleLabel = getSiakadRoleLabel(roleKey);
  const assignedClass = getAssignedClassForSession(session);
  const sidebarItems = useMemo(() => getSidebarItemsForRole(roleKey), [roleKey]);
  const scopedStudents = useMemo(
    () => filterStudentsForSession(students, session),
    [students, session]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return scopedStudents
      .filter(
        s =>
          s.namaLengkap.toLowerCase().includes(q) ||
          s.nis.toLowerCase().includes(q) ||
          s.kelasNama.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, scopedStudents]);

  const notifications = useMemo(() => {
    const items: { id: string; title: string; desc: string; href: string }[] = [];
    const approvals = getRaporApprovals();
    const active = scopedStudents.filter(s => s.status === 'Aktif');
    const belowKkm = active.filter(s => s.grades.length > 0 && getAverageScore(s.grades) < 75);

    if (roleKey === 'kepsek') {
      const pendingCount = active.filter(s => !approvals[s.id] || approvals[s.id].status !== 'Disetujui').length;
      items.push({
        id: 'notif-validasi',
        title: `${pendingCount} E-Rapor Menunggu Validasi`,
        desc: 'Tinjau dan setujui rapor semester sebelum diterbitkan.',
        href: '/siakad/validasi'
      });
    }
    if (belowKkm.length > 0) {
      items.push({
        id: 'notif-kkm',
        title: `${belowKkm.length} Santri Perlu Pendampingan KKM`,
        desc: 'Rata-rata nilai masih di bawah KKM 75.',
        href: '/siakad/penilaian'
      });
    }
    if (roleKey === 'wali_kelas') {
      items.push({
        id: 'notif-rombel',
        title: `Rombel ${assignedClass || 'Binaan'} Aktif`,
        desc: `${active.length} santri siap dipantau presensi & tahfidz hari ini.`,
        href: '/siakad/presensi'
      });
    }
    if (roleKey === 'guru') {
      items.push({
        id: 'notif-jadwal',
        title: 'Jadwal Mengajar Pekan Ini',
        desc: 'Cek jadwal kelas dan input capaian nilai mata pelajaran.',
        href: '/siakad/jadwal'
      });
    }
    if (roleKey === 'admin') {
      items.push({
        id: 'notif-admin',
        title: 'Pengaturan Akun & Rombel',
        desc: 'Kelola 4 peran RBAC SIAKAD & tahun ajaran 2026/2027.',
        href: '/siakad/manajemen'
      });
    }
    return items;
  }, [roleKey, scopedStudents, assignedClass]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isPublicVerifyRapor && checkedAuth && !session) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
        <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 h-16 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <img
              loading="lazy"
              src="/images/logo-sawa.png"
              width={36}
              height={36}
              alt="Logo SAWA ISC"
              className="w-9 h-9 rounded-lg border border-[#E2E8F0] p-0.5 object-contain bg-white"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                Yayasan Al Umm Tabalong
              </p>
              <p className="text-sm font-bold text-[#0F172A]">
                Verifikasi E-Rapor Digital • SAWA ISC
              </p>
            </div>
          </div>
          <Link href="/" className="text-xs font-semibold text-[#065F46] hover:underline">
            Website Utama
          </Link>
        </header>
        <main className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    );
  }

  if (!checkedAuth || !session) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <span className="w-5 h-5 rounded-full border-2 border-[#0B3B24] border-t-transparent animate-spin" />
          <span>Memeriksa sesi akademik...</span>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await signOutOperator();
    router.replace('/siakad/login');
  };

  const handleSwitchDemoRole = (targetRoleKey: SiakadRoleKey) => {
    const acc = SIAKAD_DEMO_ACCOUNTS.find(a => a.roleKey === targetRoleKey);
    if (!acc) return;
    enterDemoMode(acc.sessionRole, acc.name, {
      roleKey: acc.roleKey,
      assignedClass: acc.assignedClass,
      assignedSubjects: acc.assignedSubjects,
      email: acc.email
    });
    setRoleSwitcherOpen(false);
    router.push('/siakad');
    router.refresh();
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if browser blocks fullscreen
    }
  };

  const isNavActive = (href: string, exact: boolean) => {
    const baseHref = href.split('?')[0];
    if (exact) return pathname === baseHref;
    return pathname === baseHref || pathname?.startsWith(baseHref + '/');
  };

  const routeAllowed = canAccessSiakadRoute(roleKey, pathname || '/siakad');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden no-print"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B3B24] text-white flex flex-col justify-between transition-all duration-200 lg:translate-x-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
        aria-label="Navigasi Portal SIAKAD"
      >
        <div className="overflow-y-auto overflow-x-hidden flex-1">
          <div
            className={`h-16 px-5 border-b border-white/15 flex items-center justify-between gap-2 ${
              sidebarCollapsed ? 'lg:px-3 lg:justify-center' : ''
            }`}
          >
            <Link
              href="/siakad"
              title="SIAKAD SAWA ISC"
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
                  SIAKAD SAWA ISC
                </p>
                <p className="text-[11px] text-amber-300 font-medium truncate">
                  {roleLabel}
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

          {roleKey === 'wali_kelas' && assignedClass && (
            <div
              className={`mx-3 mt-3 px-3 py-2.5 rounded-lg bg-white/10 border border-white/15 ${
                sidebarCollapsed ? 'lg:hidden' : ''
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Rombel Binaan
              </p>
              <p className="text-xs font-semibold text-white truncate mt-0.5">
                {assignedClass}
              </p>
            </div>
          )}

          {roleKey === 'guru' && session.assignedSubjects?.length ? (
            <div
              className={`mx-3 mt-3 px-3 py-2.5 rounded-lg bg-white/10 border border-white/15 ${
                sidebarCollapsed ? 'lg:hidden' : ''
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Mapel Diampu
              </p>
              <p className="text-xs font-semibold text-white truncate mt-0.5">
                {session.assignedSubjects.join(', ')}
              </p>
            </div>
          ) : null}

          <div className="px-3 py-4 space-y-1">
            <p
              className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/75 ${
                sidebarCollapsed ? 'lg:hidden' : ''
              }`}
            >
              Menu {roleLabel}
            </p>
            {sidebarItems.map(item => {
              const Icon = item.icon;
              const active = isNavActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => setSidebarOpen(false)}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
                  } ${
                    active
                      ? 'bg-[#15803D] text-white font-semibold border-l-4 border-[#D97706]'
                      : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-amber-300' : 'text-emerald-200'}`}
                    aria-hidden={true}
                  />
                  <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}

            <Link
              href="/siakad/profil"
              title="Profil & Akun"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
              } ${
                isNavActive('/siakad/profil', false)
                  ? 'bg-[#15803D] text-white font-semibold border-l-4 border-[#D97706]'
                  : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <UserCircle
                className={`w-4 h-4 shrink-0 ${
                  isNavActive('/siakad/profil', false) ? 'text-amber-300' : 'text-emerald-200'
                }`}
                aria-hidden={true}
              />
              <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                Profil &amp; Akun
              </span>
            </Link>
          </div>
        </div>

        <div className="p-3 border-t border-white/15 space-y-1.5">
          {roleKey === 'admin' && (
            <Link
              href="/pendataan"
              title="Buku Induk & PSB"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-white/10 text-amber-200 hover:bg-white/15 hover:text-white transition-colors ${
                sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
              }`}
            >
              <Database className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
              <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Buku Induk &amp; PSB</span>
            </Link>
          )}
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
            title="Keluar Sesi"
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

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Bar */}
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
                SIAKAD SAWA ISC • {roleLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Search Cepat */}
            <div ref={searchRef} className="relative hidden md:block">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Cari santri / NIS..."
                  className="w-48 lg:w-56 pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#0B3B24]"
                />
              </div>
              {searchFocused && searchQuery.trim() && (
                <div className="absolute right-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-lg shadow-md py-1.5 z-50">
                  {searchResults.length > 0 ? (
                    searchResults.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery('');
                          const targetRoute =
                            roleKey === 'guru' ? '/siakad/penilaian' : '/siakad/rapor';
                          router.push(`${targetRoute}?studentId=${s.id}`);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {s.namaLengkap}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {s.nis} • {s.kelasNama}
                          </p>
                        </div>
                        <span className="text-[10px] font-semibold text-[#065F46] shrink-0">
                          Buka
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2 text-xs text-slate-500">
                      Santri tidak ditemukan.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Switcher Demo Role (Mode Demo Lokal) */}
            {session.mode === 'demo' && (
              <div ref={switcherRef} className="relative">
                <button
                  type="button"
                  onClick={() => setRoleSwitcherOpen(prev => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors"
                  title="Pindah peran demo SIAKAD"
                >
                  <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Demo: {roleLabel}</span>
                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                </button>
                {roleSwitcherOpen && (
                  <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-lg shadow-md p-1.5 z-50">
                    <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Pindah Akun Demo (4 Role)
                    </p>
                    {SIAKAD_DEMO_ACCOUNTS.map(acc => {
                      const active = acc.roleKey === roleKey;
                      return (
                        <button
                          key={acc.roleKey}
                          type="button"
                          onClick={() => handleSwitchDemoRole(acc.roleKey)}
                          className={`w-full px-2.5 py-2 rounded-md text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                            active
                              ? 'bg-emerald-50 text-[#0B3B24] font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate">{acc.roleLabel}</p>
                            <p className="text-[11px] text-slate-500 truncate">{acc.name}</p>
                          </div>
                          {active && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Notifikasi Dinamis + PWA */}
            <SawaNotificationBell
              title={`Notifikasi ${roleLabel}`}
              items={buildRoleNotifications({
                module: 'siakad',
                siakadRoleKey: roleKey,
                scopedStudents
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

            {/* Avatar & Nama User Login (Klik untuk Pengaturan Profil) */}
            <Link
              href="/siakad/profil"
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
                <p className="text-[11px] text-[#065F46] font-medium truncate">{roleLabel}</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8 max-w-7xl w-full mx-auto">
          {routeAllowed ? (
            children
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-lg mx-auto text-center space-y-4 mt-8">
              <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-[#D97706] flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">
                  Akses Terbatas untuk Peran {roleLabel}
                </h2>
                <p className="text-sm text-slate-600">
                  Halaman ini tidak termasuk dalam ruang lingkup kerja peran <strong>{roleLabel}</strong> di SIAKAD SAWA ISC.
                </p>
              </div>
              <Link
                href="/siakad"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Dashboard {roleLabel}</span>
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
