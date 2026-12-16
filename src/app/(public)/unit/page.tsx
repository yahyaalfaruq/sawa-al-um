import type { Metadata } from 'next';
import { Suspense } from 'react';
import { UnitClient } from '@/components/UnitClient';

export const metadata: Metadata = {
  title: 'Profil & Kurikulum Unit Pendidikan - PSB SAWA Islamic School Tabalong',
  description:
    'Informasi lengkap kurikulum, target tahfidz, jadwal kegiatan harian, fasilitas, dan kuota unit pendidikan SAWA Islamic School Tabalong.'
};

export default function UnitPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat informasi unit pendidikan...</div>}>
      <UnitClient />
    </Suspense>
  );
}
