import type { Metadata } from 'next';
import { SiakadShell } from '@/components/siakad/SiakadShell';

export const metadata: Metadata = {
  title: 'SIAKAD – SAWA ISC | Yayasan Al Umm Tabalong',
  description:
    'Sistem Informasi Akademik (Presensi, Nilai & KKM, Monitoring Tahfidz, dan E-Rapor A4) KB SAWA & SD SAWA ISC.'
};

export default function SiakadLayout({ children }: { children: React.ReactNode }) {
  return <SiakadShell>{children}</SiakadShell>;
}
