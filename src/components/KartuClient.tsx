'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarCheck2, FolderCheck, Printer, UserRound } from 'lucide-react';
import { feeFor, formatDate, formatRupiah, RegistrationRecord } from '@/lib/psb-config';
import { getRegistration, listRegistrations } from '@/lib/psb-store';
import { PaymentBadge, StatusBadge } from './StatusBadge';

export function KartuClient() {
  const searchParams = useSearchParams();
  const [record, setRecord] = useState<RegistrationRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qp = searchParams.get('reg');
    (async () => {
      if (qp) {
        setRecord(await getRegistration(qp));
      } else {
        const all = await listRegistrations();
        setRecord(all[0] || null);
      }
      setLoading(false);
    })();
  }, [searchParams]);

  const fee = record ? feeFor(record) : null;
  const fotoPreview = record?.files?.foto?.preview;
  const docs: [string, boolean][] = record
    ? [
        ['Akta Kelahiran', !!record.files?.akta],
        ['Kartu Keluarga (KK)', !!record.files?.kk],
        ['KTP Orang Tua / Wali', !!record.files?.ktp],
        ['Pas Foto 3x4', !!record.files?.foto]
      ]
    : [];

  return (
    <main>
      <div className="max-w-3xl mx-auto pt-6 px-4 mb-5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2">
          <Link href="/status" className="btn-ghost text-xs">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Cek Status
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => window.print()} className="btn-primary text-xs">
            <Printer className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pb-10" aria-live="polite">
        {loading ? (
          <div className="card p-8 text-center text-sm text-slate-500">Memuat kartu pendaftaran...</div>
        ) : !record || !fee ? (
          <div className="card p-8 text-center">
            <h1 className="font-extrabold text-lg text-slate-900">Data Kartu Pendaftaran Tidak Ditemukan</h1>
            <p className="text-sm text-slate-600 mt-1">
              Silakan masukkan nomor registrasi melalui halaman Cek Status.
            </p>
            <Link href="/status" className="btn-primary mt-4">
              Ke Halaman Cek Status
            </Link>
          </div>
        ) : (
          <article className="print-sheet bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="bg-[#064E3B] text-white p-6 sm:p-8 border-b-4 border-[#064E3B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  loading="lazy"
                  src="/images/logo-sawa.png"
                  width={64}
                  height={64}
                  alt="Logo SAWA ISC • YAYASAN AL UMM TABALONG"
                  className="w-16 h-16 rounded-lg bg-white p-1 object-contain shrink-0"
                />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#D97706]">
                    Panitia Penerimaan Santri Baru (PSB) T.A. 2026/2027
                  </p>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">SAWA ISC • YAYASAN AL UMM TABALONG</h1>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    Jl. Ir. PHM. Noor, Gunung Batu, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <span className="inline-block px-3 py-1 rounded-xl bg-white/10 border border-white/20 font-mono text-xs text-[#D97706] font-bold">
                  KARTU PESERTA PSB
                </span>
                <p className="text-[11px] text-emerald-200 mt-1">Dicetak: {formatDate(new Date().toISOString(), false)}</p>
              </div>
            </div>

            <div className="bg-[#F9F8F6]/70 px-6 sm:px-8 py-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Nomor Registrasi Resmi
                </span>
                <span className="font-mono text-xl sm:text-2xl font-extrabold text-[#065F46] tracking-wider">
                  {record.regNumber}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={record.status} />
                <PaymentBadge status={record.payment?.status || 'BELUM'} />
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-3 flex flex-col items-center">
                  <div className="w-32 h-40 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden flex flex-col items-center justify-center text-center p-2">
                    {fotoPreview ? (
                      <img loading="lazy" src={fotoPreview} width={128} height={160} alt="Pas Foto Santri" className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      <>
                        <UserRound className="w-10 h-10 text-slate-300 mb-1" aria-hidden="true" />
                        <span className="text-[11px] text-slate-500 font-semibold">
                          Pas Foto<br />3 x 4 cm
                        </span>
                      </>
                    )}
                  </div>
                  <span className="mt-2 font-mono text-[11px] text-slate-500 font-bold">
                    {record.unitCode} • {record.gelombang}
                  </span>
                </div>

                <div className="sm:col-span-9 grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  <div className="sm:col-span-2 pb-2 border-b border-slate-100">
                    <span className="text-xs text-slate-500 block">Unit Pendidikan Pilihan</span>
                    <strong className="text-base font-extrabold text-[#065F46]">{record.unitName}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Nama Lengkap Calon Santri</span>
                    <strong className="text-slate-900">{record.namaSantri}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Jenis Kelamin</span>
                    <strong className="text-slate-800">{record.jenisKelamin}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">NIK / No. Kartu Keluarga</span>
                    <strong className="font-mono text-xs text-slate-800">
                      {record.nikSantri} / {record.noKk}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Tempat, Tanggal Lahir</span>
                    <strong className="text-slate-800">
                      {record.tempatLahir}, {formatDate(record.tanggalLahir, false)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Capaian Bacaan / Hafalan</span>
                    <strong className="text-[#065F46]">{record.hafalanTerakhir}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Nama Ayah / Ibu</span>
                    <strong className="text-slate-800">
                      {record.namaAyah} / {record.namaIbu}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Nomor WhatsApp Wali</span>
                    <strong className="font-mono text-[#064E3B]">{record.noWa}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Domisili</span>
                    <strong className="text-slate-800">
                      {record.alamatDomisili}, Kec. {record.kecamatan}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#065F46] mb-2 flex items-center gap-1.5">
                    <CalendarCheck2 className="w-4 h-4" aria-hidden="true" /> Jadwal Observasi &amp; Wawancara
                  </h2>
                  {record.jadwalTes ? (
                    <>
                      <p className="text-sm font-extrabold text-slate-900">{formatDate(record.jadwalTes.tanggal, false)}</p>
                      <p className="text-xs font-semibold text-[#064E3B] mt-0.5">
                        Pukul {record.jadwalTes.jam} WITA sampai selesai
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{record.jadwalTes.lokasi}</p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Jadwal observasi akan ditetapkan oleh Panitia PSB setelah berkas dan biaya formulir ({formatRupiah(fee.pendaftaran)}) terverifikasi.
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#065F46] mb-2 flex items-center gap-1.5">
                    <FolderCheck className="w-4 h-4" aria-hidden="true" /> Checklist Kelengkapan Berkas
                  </h2>
                  <ul className="grid grid-cols-2 gap-1.5 text-xs">
                    {docs.map(([label, ok]) => (
                      <li key={label} className={`flex items-center gap-1.5 ${ok ? 'text-[#065F46] font-semibold' : 'text-slate-500'}`}>
                        <span>{ok ? '☑' : '☐'}</span>
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-6 border-t border-dashed border-slate-300 grid grid-cols-2 gap-6 text-xs text-center">
                <div>
                  <p className="text-slate-500">Orang Tua / Wali Calon Santri</p>
                  <div className="h-14" />
                  <p className="font-bold text-slate-800 underline">{record.namaAyah}</p>
                </div>
                <div>
                  <p className="text-slate-500">
                    Tabalong, {formatDate(record.createdAt, false)}
                    <br />
                    Panitia PSB SAWA ISC • YAYASAN AL UMM TABALONG
                  </p>
                  <div className="h-10 flex items-center justify-center">
                    <span className="px-2.5 py-0.5 rounded border border-stone-300 bg-[#F9F8F6] text-[10px] font-mono text-[#065F46]">
                      TEREGISTRASI SISTEM PSB ONLINE
                    </span>
                  </div>
                  <p className="font-bold text-[#065F46] underline">Sekretariat PSB SAWA</p>
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
