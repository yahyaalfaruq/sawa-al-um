import type { Metadata } from 'next';
import { Suspense } from 'react';
import { KartuClient } from '@/components/KartuClient';

export const metadata: Metadata = {
  title: 'Kartu Bukti Pendaftaran & Observasi - PSB SAWA Islamic School Tabalong',
  description: 'Cetak kartu bukti pendaftaran dan observasi calon santri baru SAWA Islamic School Tabalong.'
};

export default function KartuPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat kartu pendaftaran...</div>}>
      <KartuClient />
    </Suspense>
  );
}
