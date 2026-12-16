'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Award, ClipboardList, Clock, Printer, ScrollText, Search, Wallet } from 'lucide-react';
import {
  avgScore,
  feeFor,
  formatRupiah,
  RegistrationRecord,
  STATUS_MAP,
  UNITS,
  UnitCode
} from '@/lib/psb-config';
import { getRegistration, getSettings, listRegistrations } from '@/lib/psb-store';
import { StatusBadge } from './StatusBadge';

export function PengumumanClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeUnit, setActiveUnit] = useState<'ALL' | UnitCode>('ALL');
  const [allRows, setAllRows] = useState<RegistrationRecord[]>([]);
  const [announcementOpen, setAnnouncementOpen] = useState(true);
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);
  const [searchedReg, setSearchedReg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPersonal = async (reg: string) => {
    const clean = reg.trim().toUpperCase();
    if (!clean) return;
    setSearchedReg(clean);
    const found = await getRegistration(clean);
    setSelected(found);
    router.replace(`/pengumuman?reg=${encodeURIComponent(clean)}`);
  };

  useEffect(() => {
    setAnnouncementOpen(getSettings().announcementOpen);
    listRegistrations().then(rows => {
      setAllRows(rows);
      setLoading(false);
    });
    const qp = searchParams.get('reg');
    if (qp) {
      setQuery(qp);
      setSearchedReg(qp.toUpperCase());
      getRegistration(qp).then(setSelected);
    }
  }, [searchParams]);

  const filtered = allRows.filter(r => activeUnit === 'ALL' || r.unitCode === activeUnit);
  const avg = selected ? avgScore(selected.nilai) : null;
  const fee = selected ? feeFor(selected) : null;

  return (
    <main>
      <section className="page-hero py-14 sm:py-18">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <p className="inline-block px-3 py-1 rounded-full bg-[#FEF3C7] text-[#064E3B] text-xs font-bold uppercase tracking-wider">SK Panitia PSB T.A. 2026/2027</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Pengumuman Hasil Seleksi Santri Baru</h1>
          <p className="text-emerald-100 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
            Masukkan nomor registrasi ananda untuk melihat hasil observasi dan wawancara, atau pilih santri pada daftar rekapitulasi di bawah.
          </p>

          <form
            onSubmit={e => {
              e.preventDefault();
              loadPersonal(query);
            }}
            className="mt-7 bg-[#064E3B] border border-white/20 rounded-lg p-2 flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto"
          >
            <div className="flex-1 flex items-center gap-2 bg-white rounded-xl px-4">
              <label htmlFor="announce-input" className="sr-only">
                Nomor Registrasi Santri
              </label>
              <Award className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                id="announce-input"
                required
                autoComplete="off"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Masukkan Nomor Registrasi (PSB-SAWA-...)"
                className="w-full py-3 min-h-[44px] text-slate-900 font-mono uppercase tracking-wide focus:outline-none bg-transparent text-sm"
              />
            </div>
            <button type="submit" className="btn-gold px-6">
              <Search className="w-4 h-4" aria-hidden="true" />
              Cek Hasil
            </button>
          </form>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 -mt-6 relative z-10 space-y-8">
        <div aria-live="polite">
          {searchedReg && !selected && (
            <div className="card p-6 text-center text-sm text-rose-700 bg-rose-50 border-rose-200" role="alert">
              Nomor registrasi <strong>{searchedReg}</strong> tidak ditemukan. Pastikan penulisan format nomor sudah benar.
            </div>
          )}

          {selected && fee && (
            <article
              className={`card overflow-hidden border-2 ${
                selected.status === 'LULUS'
                  ? 'border-[#064E3B]'
                  : selected.status === 'CADANGAN'
                  ? 'border-amber-400'
                  : 'border-slate-200'
              }`}
            >
              <div
                className={`p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  selected.status === 'LULUS' ? 'bg-[#064E3B] text-white' : 'bg-slate-900 text-white'
                }`}
              >
                <div>
                  <p className="font-arabic text-xl text-[#D97706]">
                    {selected.status === 'LULUS'
                      ? 'بَارَكَ اللَّهُ فِيكُمْ - الْحَمْدُ لِلَّهِ'
                      : 'قَدَّرَ اللَّهُ وَمَا شَاءَ فَعَلَ'}
                  </p>
                  <h2 className="text-2xl font-extrabold mt-1">{selected.namaSantri}</h2>
                  <p className="font-mono text-xs text-emerald-200 mt-0.5">
                    {selected.regNumber} • {selected.unitName} ({selected.gelombang})
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-[11px] uppercase tracking-wider text-emerald-200 block mb-1">Keputusan Panitia PSB</span>
                  <StatusBadge status={selected.status} className="text-sm px-4 py-1.5" />
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {selected.status === 'LULUS' ? (
                  <div className="p-5 rounded-lg bg-[#F9F8F6] border border-[#E5E7EB] text-slate-900 text-sm leading-relaxed">
                    <strong>Selamat &amp; Tahniah!</strong> Berdasarkan hasil verifikasi berkas, observasi kesiapan belajar, dan wawancara wali santri, ananda <strong>{selected.namaSantri}</strong> dinyatakan{' '}
                    <strong>DITERIMA (LULUS SELEKSI)</strong> pada <strong>{selected.unitName}</strong> Tahun Ajaran 2026/2027.
                  </div>
                ) : selected.status === 'CADANGAN' ? (
                  <div className="p-5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-sm leading-relaxed">
                    Ananda <strong>{selected.namaSantri}</strong> tercatat pada <strong>Daftar Tunggu (Cadangan)</strong> karena kuota utama gelombang ini telah penuh. Panitia akan menghubungi Bapak/Ibu apabila tersedia kursi kosong.
                  </div>
                ) : selected.status === 'TIDAK_LULUS' ? (
                  <div className="p-5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-sm leading-relaxed">
                    Mohon maaf, berdasarkan hasil evaluasi kuota dan kesiapan, ananda belum dapat diterima pada periode ini.
                  </div>
                ) : (
                  <div className="p-5 rounded-lg bg-[#F9F8F6] border border-[#E5E7EB] text-slate-900 text-sm leading-relaxed">
                    Proses seleksi ananda saat ini berada pada tahap{' '}
                    <strong>{STATUS_MAP[selected.status]?.label || selected.status}</strong>. Hasil akhir kelulusan akan tampil setelah tahap observasi selesai.
                  </div>
                )}

                {selected.nilai && (
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800 mb-3">Rincian Penilaian Observasi &amp; Wawancara</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-xs text-slate-500 block">Bacaan / Tahfidz</span>
                        <strong className="text-xl font-extrabold text-[#065F46] font-mono">{selected.nilai.quran ?? '-'}</strong>
                      </div>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-xs text-slate-500 block">Adab &amp; Sikap</span>
                        <strong className="text-xl font-extrabold text-[#065F46] font-mono">{selected.nilai.adab ?? '-'}</strong>
                      </div>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-xs text-slate-500 block">Kesiapan Belajar</span>
                        <strong className="text-xl font-extrabold text-[#065F46] font-mono">{selected.nilai.kesiapan ?? '-'}</strong>
                      </div>
                      <div className="p-3.5 rounded-lg bg-[#F9F8F6] border border-[#E5E7EB]">
                        <span className="text-xs text-[#065F46] font-bold block">Nilai Rata-Rata</span>
                        <strong className="text-xl font-extrabold text-[#064E3B] font-mono">{avg || '-'}</strong>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <div className="text-xs text-slate-500">
                    Total Estimasi Daftar Ulang: <strong className="text-slate-800 font-mono">{formatRupiah(fee.total)}</strong>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/kartu?reg=${encodeURIComponent(selected.regNumber)}`} target="_blank" className="btn-ghost text-xs">
                      <Printer className="w-4 h-4" aria-hidden="true" />
                      Cetak Kartu &amp; Bukti
                    </Link>
                    <Link href={`/pembayaran?reg=${encodeURIComponent(selected.regNumber)}`} className="btn-primary text-xs">
                      <Wallet className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                      Lanjut Pembayaran / Daftar Ulang
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          )}
        </div>

        <div className="card p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-[#064E3B]" aria-hidden="true" />
                Daftar Rekapitulasi Hasil Seleksi PSB
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Pilih tombol lihat pada baris santri untuk membuka rincian hasil observasi.
              </p>
            </div>
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0" role="group" aria-label="Filter unit pengumuman">
              {([
                ['ALL', 'Semua Unit'],
                ['TAUD', 'PAUD / TK TAUD'],
                ['SDIT', 'SD IT / MI'],
                ['HALAQAH', 'Halaqah Tahfidz']
              ] as ['ALL' | UnitCode, string][]).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setActiveUnit(code)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap ${
                    activeUnit === code ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700 hover:bg-[#F9F8F6]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {!announcementOpen ? (
            <div className="my-6 p-6 rounded-lg bg-[#F9F8F6] border border-[#E5E7EB] text-center text-[#022C22]">
              <Clock className="w-8 h-8 mx-auto text-[#065F46] mb-2" aria-hidden="true" />
              <p className="font-extrabold">Pengumuman Hasil Seleksi Belum Dibuka</p>
              <p className="text-xs mt-1">Panitia masih melakukan rekapitulasi nilai observasi &amp; wawancara.</p>
            </div>
          ) : (
            <div className="overflow-x-auto mt-4">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>No. Registrasi</th>
                    <th>Nama Calon Santri</th>
                    <th>Unit</th>
                    <th>Gelombang</th>
                    <th>Nilai</th>
                    <th>Status</th>
                    <th>Rincian</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center text-slate-500 py-8">
                        Memuat daftar hasil seleksi...
                      </td>
                    </tr>
                  ) : !filtered.length ? (
                    <tr>
                      <td colSpan={7} className="text-center text-slate-500 py-8">
                        Belum ada data pendaftar pada unit ini. Pilih filter &quot;Semua Unit&quot; atau daftarkan calon santri terlebih dahulu.
                      </td>
                    </tr>
                  ) : (
                    filtered.map(r => {
                      const rowAvg = avgScore(r.nilai);
                      return (
                        <tr key={r.regNumber}>
                          <td className="font-mono font-bold text-xs text-[#065F46] whitespace-nowrap">{r.regNumber}</td>
                          <td>
                            <p className="font-bold text-slate-900">{r.namaSantri}</p>
                            <p className="text-xs text-slate-500">Wali: {r.namaAyah}</p>
                          </td>
                          <td>
                            <span className="font-semibold text-slate-700">{UNITS[r.unitCode]?.short || r.unitCode}</span>
                          </td>
                          <td className="text-xs text-slate-500">{r.gelombang}</td>
                          <td className="font-mono font-bold text-slate-700">
                            {rowAvg || <span className="text-xs text-slate-500 font-sans">Proses</span>}
                          </td>
                          <td>
                            <StatusBadge status={r.status} />
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => {
                                setQuery(r.regNumber);
                                loadPersonal(r.regNumber);
                                window.scrollTo({ top: 180, behavior: 'smooth' });
                              }}
                              className="px-3 py-1.5 min-h-[36px] rounded-xl bg-[#F9F8F6] hover:bg-stone-100 text-[#065F46] font-bold text-xs"
                            >
                              Lihat
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card p-6 sm:p-8">
          <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-[#064E3B]" aria-hidden="true" />
            Tahapan Daftar Ulang Bagi Santri yang Dinyatakan Diterima
          </h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <span className="w-7 h-7 rounded-md bg-[#064E3B] text-white font-extrabold text-xs flex items-center justify-center mb-2.5">
                1
              </span>
              <p className="font-bold text-slate-900">Cetak Bukti Kelulusan &amp; Kartu</p>
              <p className="text-xs text-slate-600 mt-1">Unduh atau cetak Kartu Pendaftaran dari halaman Cek Status.</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <span className="w-7 h-7 rounded-md bg-[#065F46] text-white font-extrabold text-xs flex items-center justify-center mb-2.5">
                2
              </span>
              <p className="font-bold text-slate-900">Pelunasan Administrasi Daftar Ulang</p>
              <p className="text-xs text-slate-600 mt-1">
                Lakukan pembayaran Infaq Gedung, Seragam &amp; SPP Bulan I melalui rekening resmi sekolah.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <span className="w-7 h-7 rounded-md bg-[#065F46] text-white font-extrabold text-xs flex items-center justify-center mb-2.5">
                3
              </span>
              <p className="font-bold text-slate-900">Pengukuran Seragam &amp; Pengambilan Buku</p>
              <p className="text-xs text-slate-600 mt-1">Hadir di Kampus SAWA ISC Gunung Batu membawa berkas fisik asli.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
