'use client';

import { ensureSeeded } from './psb-store';
import { getRaporApprovals, SiakadRoleKey } from './siakad-rbac';
import { getAverageScore, StudentRecord } from './students-mock';
import {
  computeDocumentStatus,
  listPeriodicReports,
  listStudents
} from './students-store';

export interface SawaNotificationItem {
  id: string;
  title: string;
  desc: string;
  href: string;
  tabTarget?: string;
}

const READ_NOTIFS_KEY = 'sawa_read_notifications_v1';
const PUSHED_NOTIFS_KEY = 'sawa_pushed_notifications_v1';

export function getReadNotificationIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(READ_NOTIFS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markAllNotificationsRead(ids: string[]): string[] {
  const merged = Array.from(new Set([...getReadNotificationIds(), ...ids]));
  if (typeof window !== 'undefined') {
    localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(merged));
  }
  return merged;
}

export function getPushedNotificationIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PUSHED_NOTIFS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markNotificationsPushed(ids: string[]): void {
  const merged = Array.from(new Set([...getPushedNotificationIds(), ...ids]));
  if (typeof window !== 'undefined') {
    localStorage.setItem(PUSHED_NOTIFS_KEY, JSON.stringify(merged));
  }
}

export function buildRoleNotifications(params: {
  module: 'siakad' | 'pendataan' | 'wali';
  siakadRoleKey?: SiakadRoleKey;
  scopedStudents?: StudentRecord[];
  activeChild?: StudentRecord | null;
}): SawaNotificationItem[] {
  const items: SawaNotificationItem[] = [];
  const allStudents = params.scopedStudents || listStudents();
  const activeStudents = allStudents.filter(s => s.status === 'Aktif');
  const approvals = getRaporApprovals();
  const psbList = ensureSeeded();
  const periodicReports = listPeriodicReports();

  if (params.module === 'siakad') {
    const roleKey = params.siakadRoleKey || 'wali_kelas';
    if (roleKey === 'kepsek') {
      const pending = activeStudents.filter(
        s => !approvals[s.id] || approvals[s.id].status !== 'Disetujui'
      ).length;
      if (pending > 0) {
        items.push({
          id: `siakad-approval-${pending}`,
          title: `${pending} E-Rapor Menunggu Approval`,
          desc: 'Tinjau kesiapan nilai & refleksi sebelum E-Rapor diterbitkan.',
          href: '/siakad/validasi'
        });
      }
    }

    const withParentReflection = activeStudents.filter(s =>
      Boolean(s.tkAssessment?.tanggapanOrangTua?.trim())
    );
    if (withParentReflection.length > 0 && (roleKey === 'wali_kelas' || roleKey === 'admin')) {
      items.push({
        id: `siakad-wali-refleksi-${withParentReflection.length}`,
        title: `${withParentReflection.length} Refleksi dari /wali Masuk`,
        desc: 'Orang tua telah mengisi tanggapan refleksi pada E-Rapor ananda.',
        href: '/siakad/rapor'
      });
    }

    const belowKkm = activeStudents.filter(
      s => s.grades.length > 0 && getAverageScore(s.grades) < 75
    );
    if (belowKkm.length > 0) {
      items.push({
        id: `siakad-kkm-${belowKkm.length}`,
        title: `${belowKkm.length} Santri Perlu Pendampingan KKM`,
        desc: 'Rata-rata nilai masih di bawah KKM 75.',
        href: '/siakad/penilaian'
      });
    }

    if (roleKey === 'admin') {
      const pendingPsb = psbList.filter(p => p.status !== 'LULUS').length;
      if (pendingPsb > 0) {
        items.push({
          id: `siakad-psb-${pendingPsb}`,
          title: `${pendingPsb} Pendaftar PSB Baru`,
          desc: 'Cek antrean PSB Online yang siap diverifikasi & dimigrasi.',
          href: '/pendataan/psb-sync'
        });
      }
    }
  } else if (params.module === 'pendataan') {
    const waitingPsb = psbList.filter(p => p.status !== 'LULUS').length;
    if (waitingPsb > 0) {
      items.push({
        id: `pendataan-psb-${waitingPsb}`,
        title: `${waitingPsb} Pendaftar PSB Baru Masuk`,
        desc: 'Buka Sinkronisasi PSB untuk menerima dan memigrasi ke Buku Induk.',
        href: '/pendataan/psb-sync'
      });
    }
    const incompleteDocs = activeStudents.filter(
      s => !computeDocumentStatus(s.documents).isComplete
    ).length;
    if (incompleteDocs > 0) {
      items.push({
        id: `pendataan-docs-${incompleteDocs}`,
        title: `${incompleteDocs} Santri Berkas Belum Lengkap`,
        desc: 'Lengkapi Akta, KK, KTP Orang Tua, atau Foto santri.',
        href: '/pendataan/siswa'
      });
    }
  } else if (params.module === 'wali' && params.activeChild) {
    const childReports = periodicReports.filter(
      r => r.studentId === params.activeChild!.id
    );
    if (childReports.length > 0) {
      items.push({
        id: `wali-laporan-${params.activeChild.id}-${childReports.length}`,
        title: `${childReports.length} Laporan Pekanan/Bulanan Terbit`,
        desc: `Laporan terbaru Ananda ${params.activeChild.namaPanggilan || params.activeChild.namaLengkap} siap dibaca.`,
        href: '/wali',
        tabTarget: 'laporan'
      });
    }
    const approval = approvals[params.activeChild.id];
    items.push({
      id: `wali-rapor-${params.activeChild.id}-${approval?.status || 'ready'}`,
      title:
        approval?.status === 'Disetujui'
          ? 'E-Rapor Resmi Telah Disetujui Kepsek'
          : 'E-Rapor & Refleksi Orang Tua',
      desc: 'Tinjau capaian ananda dan isi Refleksi Orang Tua.',
      href: '/wali',
      tabTarget: 'rapor'
    });
  }

  return items;
}
