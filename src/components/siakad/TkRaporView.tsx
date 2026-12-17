'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Check,
  FileText,
  Images,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  User
} from 'lucide-react';
import {
  createDefaultTkAssessment,
  StudentMediaLog,
  StudentRecord,
  TK_SCALE_LABELS,
  TkMaterialItem,
  TkScale,
  UNIT_INFO
} from '@/lib/students-mock';
import { MediaPreviewCard } from './MediaPreviewCard';
import { OfficialPrintFooter, OfficialPrintHeader } from './OfficialPrintHeader';

const TK_SCALES: TkScale[] = ['BB', 'MB', 'BSH', 'BSB'];

interface TkRaporViewProps {
  student: StudentRecord;
  verifyUrl: string;
  mediaLogs: StudentMediaLog[];
  isPublicVerify?: boolean;
  onSendWhatsApp: () => void;
}

export function TkRaporView({
  student,
  verifyUrl,
  mediaLogs,
  isPublicVerify = false,
  onSendWhatsApp
}: TkRaporViewProps) {
  const [activeTab, setActiveTab] = useState<'biodata' | 'hfln' | 'kumer' | 'portofolio'>('hfln');
  const [showA4Preview, setShowA4Preview] = useState(false);

  const tk = student.tkAssessment || createDefaultTkAssessment(false);
  const unit = UNIT_INFO.tk;

  const biodataRows: [string, string][] = [
    ['Nama Anak Didik', student.namaLengkap],
    ['Nama Panggilan', student.namaPanggilan],
    ['NIK', student.nik || '-'],
    ['NISN / NIS', `${student.nisn || '-'} / ${student.nis}`],
    ['Jenis Kelamin', student.jenisKelamin],
    ['Tempat, Tanggal Lahir', `${student.tempatLahir}, ${student.tanggalLahir}`],
    ['Agama', 'Islam'],
    ['Anak ke-', `Ke-${student.anakKe} dari ${student.jumlahSaudara} bersaudara`],
    ['Nama Ayah / Pekerjaan', `${student.namaAyah} (${student.pekerjaanAyah})`],
    ['Nama Ibu / Pekerjaan', `${student.namaIbu} (${student.pekerjaanIbu})`],
    ['Nomor HP Orang Tua', student.waAyah || student.waIbu || '-'],
    [
      'Alamat Lengkap',
      `${student.alamatLengkap} (${student.rtRw}, ${student.kelurahan}, Kec. ${student.kecamatan}, Kab. Tabalong, Kalimantan Selatan 71571)`
    ]
  ];

  const kumerBoxes = [
    {
      title: '1. Nilai Agama dan Budi Pekerti',
      text: tk.narasiAgamaBudiPekerti,
      photo: tk.fotoAgamaBudiPekerti
    },
    {
      title: '2. Jati Diri',
      text: tk.narasiJatiDiri,
      photo: tk.fotoJatiDiri
    },
    {
      title: '3. Dasar-Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa dan Seni',
      text: tk.narasiSteam,
      photo: tk.fotoSteam
    },
    {
      title: '4. Projek Penguatan Profil Pelajar Pancasila (P5)',
      text: tk.narasiP5,
      photo: tk.fotoP5
    }
  ];

  const renderHflnTable = (title: string, items: TkMaterialItem[], isPrint = false) => {
    const borderCls = isPrint ? 'border-black' : 'border-[#E2E8F0]';
    const headBg = isPrint ? 'bg-slate-100 text-black' : 'bg-[#F8FAFC] text-[#0F172A]';
    return (
      <div className="mb-3.5">
        <h4
          className={`text-[11px] font-bold uppercase tracking-wider mb-1 ${
            isPrint ? 'text-black' : 'text-[#065F46]'
          }`}
        >
          {title}
        </h4>
        <table className={`w-full text-[11px] border ${borderCls} border-collapse`}>
          <thead>
            <tr className={headBg}>
              <th className={`border ${borderCls} px-2 py-1 text-center w-8`}>No</th>
              <th className={`border ${borderCls} px-2.5 py-1 text-left`}>Materi</th>
              <th className={`border ${borderCls} px-2 py-1 text-center w-16`}>Nilai</th>
              <th className={`border ${borderCls} px-2.5 py-1 text-left w-48`}>
                Keterangan Otomatis
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={`${title}-${idx}`}>
                <td className={`border ${borderCls} px-2 py-1 text-center tabular-nums`}>
                  {idx + 1}
                </td>
                <td className={`border ${borderCls} px-2.5 py-1 font-medium`}>{item.materi}</td>
                <td
                  className={`border ${borderCls} px-2 py-1 text-center font-bold ${
                    isPrint ? 'text-black' : 'text-[#065F46]'
                  }`}
                >
                  {item.nilai}
                </td>
                <td className={`border ${borderCls} px-2.5 py-1`}>
                  {TK_SCALE_LABELS[item.nilai]}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className={`border ${borderCls} px-3 py-2 text-center`}>
                  Belum ada materi yang diinput.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPenunjangChecklist = (items: TkMaterialItem[], isPrint = false) => {
    const borderCls = isPrint ? 'border-black' : 'border-[#E2E8F0]';
    const headBg = isPrint ? 'bg-slate-100 text-black' : 'bg-[#F8FAFC] text-[#0F172A]';
    return (
      <div className="mb-3.5">
        <h4
          className={`text-[11px] font-bold uppercase tracking-wider mb-1 ${
            isPrint ? 'text-black' : 'text-[#065F46]'
          }`}
        >
          5. Materi Penunjang Bahasa Arab &amp; Bahasa Inggris
        </h4>
        <table className={`w-full text-[11px] border ${borderCls} border-collapse`}>
          <thead>
            <tr className={headBg}>
              <th className={`border ${borderCls} px-2 py-1 text-center w-8`}>No</th>
              <th className={`border ${borderCls} px-2.5 py-1 text-left`}>Tema Materi</th>
              {TK_SCALES.map(sc => (
                <th key={sc} className={`border ${borderCls} px-1.5 py-1 text-center w-11`}>
                  {sc}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={`penunjang-${idx}`}>
                <td className={`border ${borderCls} px-2 py-1 text-center tabular-nums`}>
                  {idx + 1}
                </td>
                <td className={`border ${borderCls} px-2.5 py-1 font-medium`}>{item.materi}</td>
                {TK_SCALES.map(sc => (
                  <td key={sc} className={`border ${borderCls} px-1.5 py-1 text-center`}>
                    {item.nilai === sc ? (
                      <Check
                        className={`w-3.5 h-3.5 mx-auto ${
                          isPrint ? 'text-black' : 'text-[#065F46]'
                        }`}
                        strokeWidth={2}
                      />
                    ) : (
                      ''
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const tabs = [
    { id: 'biodata' as const, label: 'Lembar 1 – Biodata', icon: User },
    { id: 'hfln' as const, label: 'Lembar 2 – HFLN', icon: BookOpen },
    { id: 'kumer' as const, label: 'Lembar 3 – KUMER', icon: FileText },
    { id: 'portofolio' as const, label: `Portofolio (${mediaLogs.length})`, icon: Images }
  ];

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#065F46]" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[#0F172A]">{student.namaLengkap}</h2>
              <span className="px-2 py-0.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-mono font-semibold text-[#065F46] tabular-nums">
                NIS {student.nis}
              </span>
            </div>
            <p className="text-xs text-[#475569]">
              {unit.name} • {student.kelasNama} • Guru Kelas: {student.waliKelas}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowA4Preview(v => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold transition-colors"
          >
            <QrCode className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
            <span>{showA4Preview ? 'Mode Pratinjau Interaktif' : 'Pratinjau Cetak 3 Lembar A4'}</span>
          </button>

          {!isPublicVerify && (
            <button
              type="button"
              onClick={onSendWhatsApp}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#065F46] text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
              <span>Kirim Rapor via WhatsApp</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" strokeWidth={1.5} />
            <span>Cetak Rapor A4</span>
          </button>
        </div>
      </div>

      {/* Interactive Tabs */}
      {!showA4Preview && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden no-print">
          <div className="border-b border-[#E2E8F0] px-2 pt-2 flex items-center gap-1 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#065F46] text-[#065F46]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5">
            {activeTab === 'biodata' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {biodataRows.map(([label, value]) => (
                  <div
                    key={label}
                    className="border border-[#E2E8F0] bg-[#F8FAFC] rounded p-3 flex justify-between gap-3"
                  >
                    <span className="text-[#475569] shrink-0">{label}</span>
                    <span className="font-semibold text-[#0F172A] text-right">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'hfln' && (
              <div className="space-y-4">
                {renderHflnTable('1. Tahfizh', tk.tahfizh, false)}
                {renderHflnTable('2. Hafalan Do\'a', tk.doa, false)}
                {renderHflnTable('3. Tarbiyah', tk.tarbiyah, false)}
                {renderHflnTable('4. Hafalan Hadits', tk.hadits, false)}
                {renderPenunjangChecklist(tk.penunjang, false)}
              </div>
            )}

            {activeTab === 'kumer' && (
              <div className="space-y-4">
                {kumerBoxes.map(box => (
                  <div
                    key={box.title}
                    className="border border-[#E2E8F0] rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="md:col-span-8 space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                        {box.title}
                      </h4>
                      <p className="text-xs text-[#0F172A] leading-relaxed">{box.text || '-'}</p>
                    </div>
                    <div className="md:col-span-4">
                      {box.photo && (
                        <img
                          loading="lazy"
                          src={box.photo}
                          alt={box.title}
                          className="w-full h-32 object-cover rounded border border-[#E2E8F0]"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'portofolio' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#475569]">
                    Linimasa foto &amp; video perkembangan pribadi {student.namaLengkap}
                  </p>
                  {!isPublicVerify && (
                    <Link
                      href={`/siakad/perkembangan?nis=${student.nis}`}
                      className="text-xs font-semibold text-[#065F46] hover:underline"
                    >
                      + Tambah Dokumentasi
                    </Link>
                  )}
                </div>
                {mediaLogs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mediaLogs.map(m => (
                      <MediaPreviewCard key={m.id} item={m} />
                    ))}
                  </div>
                ) : (
                  <div className="border border-[#E2E8F0] rounded p-8 text-center text-xs text-[#475569] bg-[#F8FAFC]">
                    Belum ada dokumentasi perkembangan untuk santri ini.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3 OFFICIAL PRINTABLE A4 SHEETS (Times New Roman + 1px solid #000) */}
      <div
        className={`${
          showA4Preview ? 'space-y-6' : 'hidden print:block space-y-6'
        } font-['Times_New_Roman',Times,serif] text-black`}
      >
        {/* LEMBAR 1: BIODATA & PETUNJUK */}
        <article className="print-sheet bg-white border border-black p-6 sm:p-10 max-w-[210mm] mx-auto print:border-0 break-after-page">
          <OfficialPrintHeader unitType="tk" />
          <h3 className="text-sm font-bold text-center uppercase tracking-wider mb-4">
            Biodata Anak Didik &amp; Petunjuk Penggunaan Rapor
          </h3>

          <table className="w-full text-xs border border-black border-collapse mb-5">
            <tbody>
              {biodataRows.map(([label, value], idx) => (
                <tr key={label}>
                  <td className="border border-black px-2 py-1.5 w-8 text-center tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="border border-black px-3 py-1.5 w-48 font-bold bg-slate-50">
                    {label}
                  </td>
                  <td className="border border-black px-3 py-1.5">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border border-black p-3.5 text-[11px] space-y-1.5 mb-8">
            <p className="font-bold uppercase">Petunjuk Penggunaan &amp; Skala Penilaian</p>
            <p>
              <strong>BB</strong> (Belum Berkembang) | <strong>MB</strong> (Mulai Berkembang) |{' '}
              <strong>BSH</strong> (Berkembang Sesuai Harapan) | <strong>BSB</strong> (Berkembang Sangat Baik).
            </p>
          </div>

          <div className="flex justify-end text-xs text-center">
            <div className="w-56">
              <p>Tabalong, Desember 2026</p>
              <p className="font-bold">Kepala TK SAWA ISc</p>
              <div className="h-14" />
              <p className="font-bold underline">{unit.kepalaSekolah}</p>
            </div>
          </div>

          <OfficialPrintFooter verifyUrl={verifyUrl} pageLabel="Lembar 1 • Biodata Anak Didik" />
        </article>

        {/* LEMBAR 2: HFLN */}
        <article className="print-sheet bg-white border border-black p-6 sm:p-10 max-w-[210mm] mx-auto print:border-0 break-after-page">
          <OfficialPrintHeader unitType="tk" />
          <h3 className="text-sm font-bold text-center uppercase tracking-wider mb-3">
            Laporan Pencapaian Hafalan &amp; Pertumbuhan (HFLN)
          </h3>

          <section className="grid grid-cols-2 gap-x-6 gap-y-1 text-[11px] border border-black p-2.5 mb-3.5">
            <div>Nama Anak Didik : <strong>{student.namaLengkap}</strong></div>
            <div>Semester / TA : <strong>{tk.semesterTa}</strong></div>
            <div>Kelas / Usia : <strong>{student.kelasNama} / {tk.usia}</strong></div>
            <div>Guru Kelas : <strong>{student.waliKelas}</strong></div>
          </section>

          {renderHflnTable('1. Tahfizh', tk.tahfizh, true)}
          {renderHflnTable('2. Hafalan Do\'a', tk.doa, true)}
          {renderHflnTable('3. Tarbiyah', tk.tarbiyah, true)}
          {renderHflnTable('4. Hafalan Hadits', tk.hadits, true)}
          {renderPenunjangChecklist(tk.penunjang, true)}

          <div className="grid grid-cols-2 gap-4 text-xs mt-3">
            <div className="border border-black p-2.5">
              <p className="font-bold uppercase text-[11px] mb-1">IQRO</p>
              <p>{tk.iqroNarasi || '-'}</p>
            </div>
            <div className="border border-black p-2.5">
              <p className="font-bold uppercase text-[11px] mb-1">Pertumbuhan Fisik</p>
              <table className="w-full text-[11px] border border-black border-collapse">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black px-2 py-1 text-left">Bulan</th>
                    <th className="border border-black px-2 py-1 text-left">BB</th>
                    <th className="border border-black px-2 py-1 text-left">TB</th>
                    <th className="border border-black px-2 py-1 text-left">Lingkar Kepala</th>
                  </tr>
                </thead>
                <tbody>
                  {tk.pertumbuhanFisik.map(r => (
                    <tr key={r.bulan}>
                      <td className="border border-black px-2 py-1 font-bold">{r.bulan}</td>
                      <td className="border border-black px-2 py-1 tabular-nums">{r.bb}</td>
                      <td className="border border-black px-2 py-1 tabular-nums">{r.tb}</td>
                      <td className="border border-black px-2 py-1 tabular-nums">{r.lk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <OfficialPrintFooter verifyUrl={verifyUrl} pageLabel="Lembar 2 • HFLN" />
        </article>

        {/* LEMBAR 3: KUMER */}
        <article className="print-sheet bg-white border border-black p-6 sm:p-10 max-w-[210mm] mx-auto print:border-0">
          <OfficialPrintHeader unitType="tk" />
          <h3 className="text-sm font-bold text-center uppercase tracking-wider mb-3">
            Laporan Capaian Pembelajaran Kurikulum Merdeka (KUMER)
          </h3>

          <div className="space-y-3 mb-4">
            {kumerBoxes.map(box => (
              <div
                key={box.title}
                className="border border-black p-3 grid grid-cols-12 gap-3 items-center text-xs"
              >
                <div className="col-span-8 space-y-1">
                  <p className="font-bold uppercase text-[11px]">{box.title}</p>
                  <p className="leading-relaxed">{box.text || '-'}</p>
                </div>
                <div className="col-span-4">
                  {box.photo && (
                    <img
                      loading="lazy"
                      src={box.photo}
                      alt={box.title}
                      className="w-full h-24 object-cover border border-black"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-12 gap-4 mb-5 text-xs break-inside-avoid">
            <div className="col-span-7 border border-black p-3">
              <p className="font-bold uppercase text-[11px] mb-1">Refleksi Orang Tua</p>
              <p className="min-h-[36px]">
                {tk.tanggapanOrangTua || '............................................................................'}
              </p>
            </div>
            <div className="col-span-5 border border-black p-3">
              <p className="font-bold uppercase text-[11px] mb-1">Ketidakhadiran</p>
              <table className="w-full text-[11px] border border-black border-collapse">
                <tbody>
                  <tr>
                    <td className="border border-black px-2 py-1">Sakit</td>
                    <td className="border border-black px-2 py-1 text-center font-bold tabular-nums">
                      {student.absensi?.sakit ?? 0}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-black px-2 py-1">Izin</td>
                    <td className="border border-black px-2 py-1 text-center font-bold tabular-nums">
                      {student.absensi?.izin ?? 0}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-black px-2 py-1">Tanpa Keterangan</td>
                    <td className="border border-black px-2 py-1 text-center font-bold tabular-nums">
                      {student.absensi?.alpha ?? 0}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <footer className="grid grid-cols-2 gap-8 text-xs text-center pt-2 break-inside-avoid">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Orang Tua / Wali</p>
              <div className="h-14" />
              <p className="font-bold underline">
                {student.namaAyah || student.namaIbu || '...........................'}
              </p>
            </div>
            <div>
              <p>Tabalong, Desember 2026</p>
              <p className="font-bold">Kepala TK &amp; Guru Kelas</p>
              <div className="h-14" />
              <p className="font-bold underline">{unit.kepalaSekolah}</p>
            </div>
          </footer>

          <OfficialPrintFooter verifyUrl={verifyUrl} pageLabel="Lembar 3 • KUMER" />
        </article>
      </div>
    </div>
  );
}
