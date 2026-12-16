import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PsbClient } from '@/components/PsbClient';

export const metadata: Metadata = {
  title: 'PSB Online 2026/2027 - SAWA ISC | Yayasan Al Umm Tabalong',
  description:
    'Formulir pendaftaran online, alur seleksi, syarat usia KB & SD, serta rincian biaya PSB 2026/2027 SAWA ISC di bawah Yayasan Al Umm Tabalong.'
};

export default function PsbPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PsbClient />
    </Suspense>
  );
}
