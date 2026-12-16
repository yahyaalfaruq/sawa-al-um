import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PengumumanClient } from '@/components/PengumumanClient';

export const metadata: Metadata = {
  title: 'Pengumuman Hasil Seleksi PSB - SAWA Islamic School Tabalong',
  description:
    'Pengumuman resmi hasil observasi dan seleksi Penerimaan Santri Baru (PSB) SAWA Islamic School Tabalong Tahun Ajaran 2026/2027.'
};

export default function PengumumanPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat pengumuman seleksi...</div>}>
      <PengumumanClient />
    </Suspense>
  );
}
