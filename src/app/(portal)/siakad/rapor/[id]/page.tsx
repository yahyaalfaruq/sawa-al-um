'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { StudentRecord } from '@/lib/students-mock';
import { getStudentByIdOrNis } from '@/lib/students-store';
import { DigitalRaporView } from '@/components/siakad/DigitalRaporView';

export default function SiakadRaporVerifyPage() {
  const params = useParams<{ id: string }>();
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (params?.id) {
      setStudent(getStudentByIdOrNis(params.id));
      setLoaded(true);
    }
  }, [params?.id]);

  if (!loaded) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center text-xs text-[#475569]">
        Memuat data rapor digital santri...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[#D97706] mx-auto" strokeWidth={1.5} />
        <h1 className="text-base font-bold text-[#0F172A]">Data Rapor Tidak Ditemukan</h1>
        <p className="text-xs text-[#475569]">
          NIS atau ID santri <span className="font-mono">{params?.id}</span> tidak terdaftar pada sistem.
        </p>
        <Link
          href="/siakad/rapor"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Kembali ke E-Rapor</span>
        </Link>
      </div>
    );
  }

  return <DigitalRaporView student={student} isPublicVerify />;
}
