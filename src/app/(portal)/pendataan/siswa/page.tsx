import { Suspense } from 'react';
import { SiswaListClient } from '@/components/pendataan/SiswaListClient';

export default function PendataanSiswaPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Memuat data siswa...</div>}>
      <SiswaListClient />
    </Suspense>
  );
}

