import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StatusClient } from '@/components/StatusClient';

export const metadata: Metadata = {
  title: 'Cek Status Pendaftaran - PSB SAWA Islamic School Tabalong',
  description: 'Lacak status pendaftaran santri baru SAWA Islamic School Tabalong secara real-time menggunakan nomor registrasi.'
};

export default function StatusPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat pelacakan status...</div>}>
      <StatusClient />
    </Suspense>
  );
}
