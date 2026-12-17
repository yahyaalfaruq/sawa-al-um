'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import {
  getAverageScore,
  getGradePredicate,
  SCHOOL_INFO,
  StudentRecord,
  UNIT_INFO
} from '@/lib/students-mock';
import { getStudentByIdOrNis } from '@/lib/students-store';

export default function VerifikasiRaporPage({
  params
}: {
  params: Promise<{ nis: string }>;
}) {
  const { nis } = use(params);
  const [student, setStudent] = useState<StudentRecord | null | undefined>(undefined);

  useEffect(() => {
    setStudent(getStudentByIdOrNis(decodeURIComponent(nis)));
  }, [nis]);

  if (student === undefined) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#475569]">
          <span className="w-5 h-5 rounded-full border-2 border-[#0B3B24] border-t-transparent animate-spin" />
          <span>Memverifikasi dokumen E-Rapor...</span>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#0F172A]">
            Dokumen E-Rapor Tidak Ditemukan
          </p>
          <p className="text-xs text-[#475569]">
            NIS <span className="font-mono font-semibold">{nis}</span> tidak terdaftar pada sistem arsip E-Rapor SAWA ISC.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B3B24] text-white text-xs font-semibold"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const isTkOrKb = student.jenjang === 'TK SAWA ISc' || student.jenjang === 'KB SAWA';
  const avg = getAverageScore(student.grades);
  const pred = getGradePredicate(avg);
  const kepalaSekolah = isTkOrKb
    ? UNIT_INFO.tk.kepalaSekolah
    : SCHOOL_INFO.kepalaSekolah;

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header Yayasan */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              loading="lazy"
              src="/images/logo-sawa.png"
              width={40}
              height={40}
              alt="Logo SAWA ISC"
              className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] p-0.5 object-contain"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                {SCHOOL_INFO.yayasan}
              </p>
              <p className="text-sm font-bold text-[#0F172A]">
                Verifikasi Keaslian E-Rapor Resmi
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-[#065F46] hover:underline"
          >
            Website Utama
          </Link>
        </div>

        {/* Kartu Terverifikasi */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#0B3B24] to-[#15803D] text-white p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-amber-300" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Dokumen Sah &amp; Terdaftar
                </p>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                  E-Rapor Resmi Terverifikasi
                </h1>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-400/30 text-emerald-200 text-[11px] font-semibold shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Valid
            </span>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[#475569] font-medium">Nama Lengkap Santri</p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {student.namaLengkap}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[#475569] font-medium">Nomor Induk Santri (NIS)</p>
                <p className="text-sm font-mono font-bold text-[#0F172A] mt-0.5 tabular-nums">
                  {student.nis}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[#475569] font-medium flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#065F46]" />
                  <span>Jenjang &amp; Rombel</span>
                </p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {student.jenjang} • {student.kelasNama}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[#475569] font-medium">Semester &amp; Tahun Ajaran</p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5 tabular-nums">
                  {student.semesterLabel || 'Sem. Ganjil'} • {SCHOOL_INFO.academicYear}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-lg border border-[#E2E8F0] space-y-1">
                <p className="font-semibold text-[#475569] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Capaian Tahfidz</span>
                </p>
                <p className="text-sm font-bold text-[#0F172A]">
                  {student.capaianTahfidz || 'Sesuai target kurikulum tahfidz'}
                </p>
              </div>
              <div className="p-4 rounded-lg border border-[#E2E8F0] space-y-1">
                <p className="font-semibold text-[#475569] flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#065F46]" />
                  <span>{isTkOrKb ? 'Skala Penilaian' : 'Rata-rata Nilai Akhir'}</span>
                </p>
                <p className="text-sm font-bold text-[#065F46] tabular-nums">
                  {isTkOrKb
                    ? 'Skala BB / MB / BSH / BSB (Kurikulum Merdeka)'
                    : `${avg} (Predikat ${pred})`}
                </p>
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-[#065F46] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#475569]">Wali Kelas</p>
                  <p className="font-bold text-[#0F172A]">{student.waliKelas}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#475569]">
                    {isTkOrKb ? 'Kepala TK SAWA ISc' : 'Kepala SD SAWA Islamic School'}
                  </p>
                  <p className="font-bold text-[#0F172A]">{kepalaSekolah}</p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0]">
              <p className="text-[11px] text-[#475569]">
                Diterbitkan secara resmi oleh SAWA Islamic School Tabalong.
              </p>
              <Link
                href={`/siakad/rapor/${encodeURIComponent(student.nis)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>Lihat Dokumen E-Rapor</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
