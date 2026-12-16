import type { Metadata } from 'next';
import { WaliShell } from '@/components/wali/WaliShell';

export const metadata: Metadata = {
  title: 'Portal Wali Santri – SAWA ISC | Yayasan Al Umm Tabalong',
  description:
    'Portal resmi orang tua/wali santri KB, TK, dan SD SAWA Islamic School Tabalong untuk memantau kehadiran, tahfidz, E-Rapor, dan portofolio perkembangan anak.'
};

export default function WaliLayout({ children }: { children: React.ReactNode }) {
  return <WaliShell>{children}</WaliShell>;
}
