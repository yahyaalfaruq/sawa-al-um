import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PembayaranClient } from '@/components/PembayaranClient';

export const metadata: Metadata = {
  title: 'Pembayaran & Bukti Transfer - PSB SAWA Islamic School Tabalong',
  description: 'Instruksi pembayaran biaya formulir PSB SAWA Islamic School Tabalong dan unggah bukti transfer secara online.'
};

export default function PembayaranPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Memuat halaman pembayaran...</div>}>
      <PembayaranClient />
    </Suspense>
  );
}
