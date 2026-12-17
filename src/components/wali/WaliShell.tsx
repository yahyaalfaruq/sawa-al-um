'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Menu,
  MessageSquare,
  Minimize2,
  UserCircle,
  Users,
  X
} from 'lucide-react';
import { SawaNotificationBell } from '@/components/SawaNotificationBell';
import { buildRoleNotifications } from '@/lib/sawa-notifications';
import { StudentRecord } from '@/lib/students-mock';
import {
  getWaliAuthorizedStudents,
  getWaliSession,
  setActiveWaliStudent,
  signOutWali,
  WaliSession
} from '@/lib/students-store';

export type WaliTabId = 'ringkasan' | 'tahfidz' | 'laporan' | 'rapor' | 'profil';

const WALI_NAV_ITEMS: {
  id: WaliTabId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'tahfidz', label: "Tahfidz & Muroja'ah", icon: BookOpen },
  { id: 'laporan', label: 'Laporan Berkala & Izin', icon: Images },
  { id: 'rapor', label: 'Refleksi & E-Rapor A4', icon: FileText },
  { id: 'profil', label: 'Profil & Akun', icon: UserCircle }
];

export function WaliShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/wali/login';

  const [session, setSession] = useState<WaliSession | null>(null);
  const [authorizedStudents, setAuthorizedStudents] = useState<StudentRecord[]>([]);
  const [checked, setChecked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<WaliTabId>('ringkasan');
  const [todayLabel, setTodayLabel] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const sync = () => {
      const s = getWaliSession();
      setSession(s);
      setAuthorizedStudents(getWaliAuthorizedStudents(s));
      setChecked(true);
      if (!isLoginPage && !s) {
        router.replace('/wali/login');
      }
    };
    sync();
    window.addEventListener('sawa-wali-session-changed', sync);
    return () => window.removeEventListener('sawa-wali-session-changed', sync);
  }, [isLoginPage, pathname, router]);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<WaliTabId>;
      if (custom.detail) setActiveTab(custom.detail);
    };
    window.addEventListener('sawa-wali-tab-changed', handler);
    return () => window.removeEventListener('sawa-wali-tab-changed', handler);
  }, []);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!checked || !session) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#475569]">
          <span className="w-5 h-5 rounded-full border-2 border-[#065F46] border-t-transparent animate-spin" />
          <span>Memeriksa sesi Wali Santri...</span>
        </div>
      </div>
    );
  }

  const handleSelectTab = (tab: WaliTabId) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    window.dispatchEvent(new CustomEvent('sawa-wali-tab-changed', { detail: tab }));
  };

  const handleSwitchChild = (studentId: string) => {
    const next = setActiveWaliStudent(studentId);
    setSession(next);
    window.dispatchEvent(new CustomEvent('sawa-wali-student-changed', { detail: studentId }));
  };

  const handleLogout = () => {
    signOutWali();
    router.replace('/wali/login');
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

  const getInitials = (name: string) => {
    const parts = name
      .replace(/,.*$/, '')
      .replace(/^(Bapak|Ibu)\s+/i, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return 'WS';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const activeChild =
    authorizedStudents.find(s => s.id === session.activeStudentId) ||
    authorizedStudents[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex overflow-x-hidden">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden no-print"
          aria-hidden="true"
        />
      )}

      {/* Fixed Sidebar Desktop (Full / Mini w-20) & Drawer Mobile - Tema Hijau Tua #0B3B24 */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B3B24] text-white flex flex-col justify-between transition-all duration-200 lg:translate-x-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
        aria-label="Navigasi Portal Wali Santri"
      >
        <div className="flex flex-col min-h-0 overflow-y-auto overflow-x-hidden">
          <div
            className={`h-16 px-5 border-b border-white/15 flex items-center justify-between gap-2 ${
              sidebarCollapsed ? 'lg:px-3 lg:justify-center' : ''
            }`}
          >
            <button
              type="button"
              title="Portal Wali SAWA ISC"
              onClick={() => handleSelectTab('ringkasan')}
              className="flex items-center gap-3 min-w-0 text-left"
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
                  Portal Wali
                </p>
                <p className="text-[11px] font-medium text-amber-300 truncate">
                  SAWA ISC • Al Umm
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu"
              className="lg:hidden p-1.5 rounded-md text-emerald-100 hover:bg-white/10"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Kartu Switcher Ananda Dark-Emerald */}
          <div className={`px-3 pt-4 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
            <div className="rounded-lg bg-white/10 border border-white/15 p-3 space-y-1.5">
              <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-200">
                <Users className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.5} />
                <span>Ananda Terpilih</span>
              </label>
              {authorizedStudents.length > 1 ? (
                <select
                  value={session.activeStudentId}
                  onChange={e => handleSwitchChild(e.target.value)}
                  aria-label="Pilih Ananda"
                  className="w-full px-2.5 py-1.5 text-xs font-semibold border border-white/20 rounded-md bg-[#0B3B24] text-white focus:outline-none focus:border-amber-300"
                >
                  {authorizedStudents.map(st => (
                    <option key={st.id} value={st.id}>
                      {st.namaPanggilan || st.namaLengkap} ({st.kelasNama})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs font-semibold text-white truncate">
                  {authorizedStudents[0]?.namaLengkap || 'Santri Aktif'}
                </p>
              )}
            </div>
          </div>

          {/* Menu Navigasi Multi-Tab */}
          <div className="px-3 py-4 space-y-1">
            <p
              className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/75 ${
                sidebarCollapsed ? 'lg:hidden' : ''
              }`}
            >
              Menu Wali Santri
            </p>
            {WALI_NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                    sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
                  } ${
                    active
                      ? 'bg-[#15803D] text-white font-semibold'
                      : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-amber-300' : 'text-emerald-200'}`}
                    strokeWidth={1.5}
                  />
                  <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              title="SAWA Bot"
              onClick={() => {
                setSidebarOpen(false);
                window.dispatchEvent(new CustomEvent('sawa-bot-open'));
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-amber-200 bg-white/10 hover:bg-white/15 hover:text-white transition-colors text-left mt-2 ${
                sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
              }`}
            >
              <MessageSquare className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={1.5} />
              <span className={sidebarCollapsed ? 'lg:hidden' : ''}>SAWA Bot</span>
            </button>
          </div>
        </div>

        {/* Footer Website Utama & Keluar Sesi */}
        <div className="p-3 border-t border-white/15 space-y-1.5">
          <Link
            href="/"
            title="Website Utama"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-emerald-100 hover:bg-white/10 hover:text-white transition-colors ${
              sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={1.5} />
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
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.5} />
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
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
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
              aria-label="Toggle sidebar Portal Wali"
              className="p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] shrink-0"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <div className="hidden sm:block min-w-0">
              <p className="text-xs font-semibold text-[#0F172A] truncate">
                {todayLabel || 'Tahun Ajaran 2026/2027'}
              </p>
              <p className="text-[11px] text-[#475569] truncate">
                Portal Wali Santri • {activeChild?.namaLengkap || 'SAWA ISC'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <SawaNotificationBell
              title="Notifikasi Wali Santri"
              items={buildRoleNotifications({
                module: 'wali',
                activeChild
              })}
              onSelectItem={item => {
                if (item.tabTarget) {
                  handleSelectTab(item.tabTarget as WaliTabId);
                }
              }}
            />

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              className="hidden sm:inline-flex p-2 rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Maximize2 className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('profil')}
              title="Pengaturan Profil"
              className="flex items-center gap-2.5 pl-2 border-l border-[#E2E8F0] hover:opacity-85 transition-opacity"
            >
              {session.avatarUrl ? (
                <img
                  loading="lazy"
                  src={session.avatarUrl}
                  alt={session.parentName}
                  className="w-8 h-8 rounded-full object-cover border border-[#15803D] shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#0B3B24] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(session.parentName)}
                </div>
              )}
              <div className="hidden sm:block text-left leading-tight max-w-[160px]">
                <p className="text-xs font-bold text-[#0F172A] truncate">{session.parentName}</p>
                <p className="text-[11px] text-[#065F46] font-medium truncate">Wali Santri</p>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
