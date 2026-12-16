import type { Metadata } from 'next';
import { PendataanShell } from '@/components/pendataan/PendataanShell';

export const metadata: Metadata = {
  title: 'Buku Induk Digital – SAWA ISC | Yayasan Al Umm Tabalong',
  description:
    'Sistem Pendataan Siswa dan Buku Induk Digital KB SAWA & SD SAWA ISC di bawah Yayasan Al Umm Tabalong.'
};

export default function PendataanLayout({ children }: { children: React.ReactNode }) {
  return <PendataanShell>{children}</PendataanShell>;
}

