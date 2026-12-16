'use client';

import type { OperatorSession } from './students-store';
import type { StudentRecord } from './students-mock';

export type SiakadRoleKey = 'admin' | 'guru' | 'wali_kelas' | 'kepsek';

export interface SiakadDemoAccount {
  roleKey: SiakadRoleKey;
  roleLabel: string;
  sessionRole: OperatorSession['role'];
  name: string;
  email: string;
  assignedClass?: string;
  assignedSubjects?: string[];
  unitLabel: string;
}

export const SIAKAD_DEMO_ACCOUNTS: SiakadDemoAccount[] = [
  {
    roleKey: 'admin',
    roleLabel: 'Admin',
    sessionRole: 'Admin',
    name: 'Ustadzah Aminah, S.Pd.',
    email: 'admin@sawaisc.sch.id',
    unitLabel: 'Semua Unit (KB/TK/SD)'
  },
  {
    roleKey: 'guru',
    roleLabel: 'Guru Mapel',
    sessionRole: 'Guru Mapel',
    name: 'Hammad Abdul Muhsin',
    email: 'guru.pjok@sawaisc.sch.id',
    assignedSubjects: [
      'Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)',
      'Bahasa Arab'
    ],
    unitLabel: 'SD SAWA ISC • Guru Mapel'
  },
  {
    roleKey: 'wali_kelas',
    roleLabel: 'Wali Kelas',
    sessionRole: 'Wali Kelas',
    name: 'Irmawati, S.Pd.',
    email: 'irmawati@sawaisc.sch.id',
    assignedClass: '2 SD "Umar bin Khattab"',
    unitLabel: '2 SD "Umar bin Khattab"'
  },
  {
    roleKey: 'kepsek',
    roleLabel: 'Kepala Sekolah',
    sessionRole: 'Kepala Sekolah',
    name: 'Sarah Yanuarsin',
    email: 'kepsek@sawaisc.sch.id',
    unitLabel: 'Kepala SD SAWA ISC'
  }
];

export function normalizeSiakadRole(session?: OperatorSession | null): SiakadRoleKey {
  if (!session) return 'wali_kelas';
  if (session.roleKey) return session.roleKey;
  const r = (session.role || '').toLowerCase();
  if (r === 'admin' || r.includes('operator')) return 'admin';
  if (r.includes('kepala') || r === 'kepsek') return 'kepsek';
  if (r.includes('guru')) return 'guru';
  return 'wali_kelas';
}

export function getSiakadRoleLabel(roleKey: SiakadRoleKey): string {
  switch (roleKey) {
    case 'admin':
      return 'Admin';
    case 'guru':
      return 'Guru Mapel';
    case 'wali_kelas':
      return 'Wali Kelas';
    case 'kepsek':
      return 'Kepala Sekolah';
  }
}

export function getDefaultDemoAccount(roleKey: SiakadRoleKey): SiakadDemoAccount {
  return (
    SIAKAD_DEMO_ACCOUNTS.find(a => a.roleKey === roleKey) || SIAKAD_DEMO_ACCOUNTS[2]
  );
}

export function getAssignedClassForSession(session?: OperatorSession | null): string | undefined {
  if (!session) return undefined;
  if (session.assignedClass) return session.assignedClass;
  if (normalizeSiakadRole(session) === 'wali_kelas') {
    return '2 SD "Umar bin Khattab"';
  }
  return undefined;
}

export function getAssignedSubjectsForSession(session?: OperatorSession | null): string[] {
  if (!session) return [];
  if (session.assignedSubjects && session.assignedSubjects.length > 0) {
    return session.assignedSubjects;
  }
  if (normalizeSiakadRole(session) === 'guru') {
    return ['Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)', 'Bahasa Arab'];
  }
  return [];
}

export function filterStudentsForSession(
  students: StudentRecord[],
  session?: OperatorSession | null
): StudentRecord[] {
  const roleKey = normalizeSiakadRole(session);
  if (roleKey === 'wali_kelas') {
    const cls = getAssignedClassForSession(session);
    if (cls) {
      const matched = students.filter(s => s.kelasNama === cls);
      if (matched.length > 0) return matched;
    }
  }
  return students;
}

export function isReadOnlySiakadRole(roleKey: SiakadRoleKey): boolean {
  return roleKey === 'kepsek';
}

export function canAccessSiakadRoute(roleKey: SiakadRoleKey, pathname: string): boolean {
  if (!pathname.startsWith('/siakad')) return true;
  if (pathname === '/siakad' || pathname === '/siakad/login' || pathname.startsWith('/siakad/profil')) {
    return true;
  }
  if (pathname.startsWith('/siakad/rapor/')) return true; // public QR verification

  switch (roleKey) {
    case 'admin':
      return true;
    case 'guru':
      return (
        pathname.startsWith('/siakad/jadwal') ||
        pathname.startsWith('/siakad/penilaian') ||
        pathname.startsWith('/siakad/nilai') ||
        pathname.startsWith('/siakad/presensi')
      );
    case 'wali_kelas':
      return (
        pathname.startsWith('/siakad/presensi') ||
        pathname.startsWith('/siakad/tahfidz') ||
        pathname.startsWith('/siakad/penilaian') ||
        pathname.startsWith('/siakad/nilai') ||
        pathname.startsWith('/siakad/laporan-berkala') ||
        pathname.startsWith('/siakad/perkembangan') ||
        pathname.startsWith('/siakad/rapor')
      );
    case 'kepsek':
      return (
        pathname.startsWith('/siakad/validasi') ||
        pathname.startsWith('/siakad/penilaian') ||
        pathname.startsWith('/siakad/nilai') ||
        pathname.startsWith('/siakad/presensi') ||
        pathname.startsWith('/siakad/tahfidz') ||
        pathname.startsWith('/siakad/rapor')
      );
  }
}

export interface RaporApprovalRecord {
  studentId: string;
  status: 'Disetujui' | 'Perlu Revisi' | 'Menunggu Validasi';
  note?: string;
  approvedBy?: string;
  updatedAt: string;
}

const APPROVALS_KEY = 'sawa_siakad_rapor_approvals_v1';

export function getRaporApprovals(): Record<string, RaporApprovalRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(APPROVALS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, RaporApprovalRecord>) : {};
  } catch {
    return {};
  }
}

export function setRaporApproval(
  studentId: string,
  status: RaporApprovalRecord['status'],
  note: string,
  approvedBy: string
): Record<string, RaporApprovalRecord> {
  const current = getRaporApprovals();
  const next: Record<string, RaporApprovalRecord> = {
    ...current,
    [studentId]: {
      studentId,
      status,
      note: note.trim(),
      approvedBy,
      updatedAt: new Date().toISOString()
    }
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(APPROVALS_KEY, JSON.stringify(next));
  }
  return next;
}

export interface ManagedSiakadAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  roleKey: SiakadRoleKey;
  assignedClass?: string;
  assignedSubjects?: string[];
  active: boolean;
}

const ACCOUNTS_KEY = 'sawa_siakad_accounts_v1';

const DEFAULT_MANAGED_ACCOUNTS: ManagedSiakadAccount[] = [
  {
    id: 'acc-admin-1',
    name: 'Ustadzah Aminah, S.Pd.',
    email: 'admin@sawaisc.sch.id',
    roleKey: 'admin',
    active: true
  },
  {
    id: 'acc-kepsek-1',
    name: 'Sarah Yanuarsin',
    email: 'kepsek@sawaisc.sch.id',
    roleKey: 'kepsek',
    active: true
  },
  {
    id: 'acc-kepsek-tk',
    name: 'Syamsiah Wati, S.Pd.',
    email: 'tk@sawaisc.sch.id',
    roleKey: 'wali_kelas',
    assignedClass: 'TK B "Jabal Qubais"',
    active: true
  },
  {
    id: 'acc-wali-2',
    name: 'Irmawati, S.Pd.',
    email: 'irmawati@sawaisc.sch.id',
    roleKey: 'wali_kelas',
    assignedClass: '2 SD "Umar bin Khattab"',
    active: true
  },
  {
    id: 'acc-wali-1',
    name: 'Tri Puspitasari',
    email: 'tripuspitasari@sawaisc.sch.id',
    roleKey: 'wali_kelas',
    assignedClass: '1 SD "Abu Bakr"',
    active: true
  },
  {
    id: 'acc-guru-pjok',
    name: 'Hammad Abdul Muhsin',
    email: 'guru.pjok@sawaisc.sch.id',
    roleKey: 'guru',
    assignedSubjects: ['Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)', 'Bahasa Arab'],
    active: true
  }
];

export function getManagedSiakadAccounts(): ManagedSiakadAccount[] {
  if (typeof window === 'undefined') return DEFAULT_MANAGED_ACCOUNTS;
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_MANAGED_ACCOUNTS));
      return DEFAULT_MANAGED_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as ManagedSiakadAccount[];
    return parsed.length ? parsed : DEFAULT_MANAGED_ACCOUNTS;
  } catch {
    return DEFAULT_MANAGED_ACCOUNTS;
  }
}

export function saveManagedSiakadAccounts(accounts: ManagedSiakadAccount[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }
}

export interface TeachingScheduleItem {
  id: string;
  hari: string;
  jam: string;
  kelas: string;
  mapel: string;
  ruang: string;
  pertemuanKe: number;
}

export const SIAKAD_TEACHING_SCHEDULE: TeachingScheduleItem[] = [
  {
    id: 'jdw-1',
    hari: 'Senin',
    jam: '08:00 – 09:10 WITA',
    kelas: '1 SD "Abu Bakr"',
    mapel: 'Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)',
    ruang: 'Lapangan Utama SAWA',
    pertemuanKe: 14
  },
  {
    id: 'jdw-2',
    hari: 'Selasa',
    jam: '08:00 – 09:10 WITA',
    kelas: '2 SD "Umar bin Khattab"',
    mapel: 'Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK)',
    ruang: 'Lapangan Utama SAWA',
    pertemuanKe: 14
  },
  {
    id: 'jdw-3',
    hari: 'Rabu',
    jam: '09:30 – 10:40 WITA',
    kelas: '1 SD "Abu Bakr"',
    mapel: 'Bahasa Arab',
    ruang: 'Ruang Kelas 1A',
    pertemuanKe: 12
  },
  {
    id: 'jdw-4',
    hari: 'Kamis',
    jam: '09:30 – 10:40 WITA',
    kelas: '2 SD "Umar bin Khattab"',
    mapel: 'Bahasa Arab',
    ruang: 'Ruang Kelas 2A',
    pertemuanKe: 12
  }
];
