'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { StudentForm } from '@/components/pendataan/StudentForm';
import { StudentRecord } from '@/lib/students-mock';
import { getStudentById } from '@/lib/students-store';

export default function EditSiswaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [student, setStudent] = useState<StudentRecord | null | undefined>(undefined);

  useEffect(() => {
    setStudent(getStudentById(id));
  }, [id]);

  if (student === undefined) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat biodata siswa...</div>;
  }

  if (!student) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
        <p className="text-base font-bold text-slate-900">Data siswa tidak ditemukan</p>
        <Link href="/pendataan/siswa" className="text-sm font-semibold text-[#065F46] hover:underline">
          Kembali ke Daftar Siswa
        </Link>
      </div>
    );
  }

  return <StudentForm initialStudent={student} />;
}

