'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  FileX2,
  Hash,
  History,
  IdCard,
  ListChecks,
  Megaphone,
  MessageCircle,
  Search,
  Wallet
} from 'lucide-react';
import { feeFor, formatDate, formatRupiah, RegistrationRecord, STATUS_MAP, UNITS } from '@/lib/psb-config';
import { getRegistration, listRegistrations } from '@/lib/psb-store';
import { PaymentBadge, StatusBadge } from './StatusBadge';

export function StatusClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<RegistrationRecord | null>(null);
  const [recentList, setRecentList] = useState<RegistrationRecord[]>([]);

  const lookup = async (reg: string) => {
    const clean = reg.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setSearched(true);
    const found = await getRegistration(clean);
    setRecord(found);
    setLoading(false);
    router.replace(`/status?reg=${encodeURIComponent(clean)}`);
  };

  useEffect(() => {
    listRegistrations().then(rows => setRecentList(rows.slice(0, 4)));
    const qp = searchParams.get('reg');
    if (qp) {
      setQuery(qp);
      setLoading(true);
      setSearched(true);
      getRegistration(qp).then(found => {
        setRecord(found);
        setLoading(false);
      });
    }
  }, [searchParams]);

  const step = record ? STATUS_MAP[record.status]?.step || 1 : 1;
  const isFinal = step === 4;
  const fillPct = ((step - 1) / 3) * 75;
  const fee = record ? feeFor(record) : null;
  const unitInfo = record ? UNITS[record.unitCode] : null;

  return (
    <main>
      <section className="page-hero py-14 sm:py-18">
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold">Cek Status Pendaftaran</h1>
          <p className="text-emerald-100 mt-3 text-sm sm:text-base">
            Masukkan nomor registrasi yang Anda terima setelah mengisi formulir (contoh:{' '}
            <span className="font-mono bg-[#064E3B]/65 text-[#FDE68A] px-2 py-0.5 rounded-lg whitespace-nowrap">PSB-SAWA-SDIT-1201</span>).
          </p>

          <form
            onSubmit={e => {
              e.preventDefault();
              lookup(query);
            }}
            className="mt-7 bg-[#064E3B] border border-white/20 rounded-lg p-2 flex flex-col sm:flex-row gap-2"
          >
            <div className="flex-1 flex items-center gap-2 bg-white rounded-xl px-4">
              <label htmlFor="status-reg-input" className="sr-only">
                Nomor Registrasi PSB
              </label>
              <Hash className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                id="status-reg-input"
                required
                autoComplete="off"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="PSB-SAWA-XXXX-0000"
                className="w-full py-3 min-h-[44px] text-slate-900 font-mono uppercase tracking-wide focus:outline-none bg-transparent"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-gold px-6">
              <Search className="w-4 h-4" aria-hidden="true" />
              {loading ? 'Mencari...' : 'Lacak Status'}
            </button>
          </form>
          <p className="text-xs text-emerald-200/80 mt-3">
            Lupa nomor? Hubungi panitia via WhatsApp atau pilih dari data contoh di bawah.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 -mt-6 relative z-10">
        <div aria-live="polite">
          {!searched && (
            <div className="card p-8 text-center">
              <p className="font-bold text-slate-800">Siap melacak status pendaftaran</p>
              <p className="text-sm text-slate-500 mt-1">
                Masukkan nomor registrasi pada kolom di atas untuk melihat progres verifikasi, jadwal observasi, dan cetak kartu.
              </p>
            </div>
          )}

          {searched && loading && (
            <div className="card p-8 text-center text-sm text-slate-500">Memeriksa data registrasi...</div>
          )}

          {searched && !loading && !record && (
            <div className="card p-8 text-center" role="alert">
              <div className="w-14 h-14 mx-auto rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <FileX2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-extrabold mt-4 text-slate-900">Nomor registrasi tidak ditemukan</h2>
              <p className="text-sm text-slate-600 mt-1">
                Pastikan penulisan sudah benar termasuk tanda hubung (-), atau hubungi Panitia PSB via WhatsApp.
              </p>
            </div>
          )}

          {searched && !loading && record && fee && (
            <article className="card overflow-hidden">
              <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <img
                    loading="lazy"
                    src={unitInfo?.image || '/images/logo-sawa.png'}
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                    alt={record.unitName}
                  />
                  <div>
                    <p className="font-mono text-xs text-slate-500">{record.regNumber}</p>
                    <h2 className="text-xl font-extrabold text-slate-900">{record.namaSantri}</h2>
                    <p className="text-sm text-slate-500">
                      {record.unitName} • {record.gelombang}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-1.5">
                  <StatusBadge status={record.status} className="text-xs" />
                  <PaymentBadge status={record.payment?.status || 'BELUM'} />
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="tracker">
                  <div className="tracker-fill" style={{ width: `${fillPct}%` }} />
                  {['Pendaftaran', 'Verifikasi Berkas', 'Observasi & Wawancara', 'Pengumuman'].map((title, i) => {
                    const n = i + 1;
                    const cls = n < step || (isFinal && n === 4) ? 'done' : n === step ? 'current' : '';
                    return (
                      <div key={title} className={`tracker-step ${cls}`}>
                        <div className="tracker-dot">{cls === 'done' ? '✓' : n}</div>
                        <p className={`text-[11px] sm:text-xs font-bold mt-2 ${cls ? 'text-[#065F46]' : 'text-slate-400'}`}>
                          {title}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {record.status === 'DITOLAK' && (
                  <div className="mt-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    <strong>Berkas perlu diperbaiki.</strong>{' '}
                    {record.catatanAdmin || 'Silakan hubungi panitia PSB melalui WhatsApp untuk konfirmasi perbaikan berkas.'}
                  </div>
                )}

                {record.jadwalTes && (
                  <div className="mt-6 p-5 rounded-lg bg-[#F9F8F6] border border-[#E5E7EB] flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#065F46] text-white flex items-center justify-center shrink-0">
                      <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="text-sm">
                      <p className="font-extrabold text-slate-900">Jadwal Observasi &amp; Wawancara</p>
                      <p className="text-slate-800">
                        {formatDate(record.jadwalTes.tanggal, false)} • Pukul {record.jadwalTes.jam} WITA
                      </p>
                      <p className="text-slate-600 text-xs">{record.jadwalTes.lokasi}</p>
                    </div>
                  </div>
                )}

                {isFinal && record.announced && (
                  <Link
                    href={`/pengumuman?reg=${encodeURIComponent(record.regNumber)}`}
                    className="mt-6 flex items-center justify-between p-5 rounded-lg bg-[#064E3B] hover:bg-[#065F46] text-white transition-colors"
                  >
                    <div>
                      <p className="text-xs text-emerald-100">Hasil seleksi sudah tersedia</p>
                      <p className="font-extrabold">Lihat Pengumuman Resmi</p>
                    </div>
                    <Megaphone className="w-7 h-7 text-[#D97706]" aria-hidden="true" />
                  </Link>
                )}

                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 mb-4 flex items-center gap-2">
                      <History className="w-4 h-4 text-[#064E3B]" aria-hidden="true" />
                      Riwayat Proses
                    </h3>
                    <div className="timeline">
                      {(record.timeline || []).slice().reverse().map((t, idx) => (
                        <div key={idx} className="timeline-item">
                          <p className="text-xs text-slate-500">{formatDate(t.at)}</p>
                          <p className="text-sm font-bold text-slate-900">{STATUS_MAP[t.status]?.label || t.status}</p>
                          <p className="text-xs text-slate-600">{t.note || ''}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-extrabold text-sm text-slate-900 mb-1 flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-[#064E3B]" aria-hidden="true" />
                      Langkah Selanjutnya
                    </h3>
                    {record.payment?.status !== 'LUNAS' && (
                      <Link
                        href={`/pembayaran?reg=${encodeURIComponent(record.regNumber)}`}
                        className="flex items-center gap-3 p-4 rounded-lg border border-[#E5E7EB] bg-[#F9F8F6] hover:bg-stone-100 transition-colors"
                      >
                        <Wallet className="w-5 h-5 text-[#065F46]" aria-hidden="true" />
                        <div className="text-sm">
                          <p className="font-bold text-slate-900">Bayar biaya formulir {formatRupiah(fee.pendaftaran)}</p>
                          <p className="text-xs text-slate-600">Unggah bukti transfer</p>
                        </div>
                      </Link>
                    )}
                    <Link
                      href={`/kartu?reg=${encodeURIComponent(record.regNumber)}`}
                      target="_blank"
                      className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-[#064E3B] hover:bg-[#F9F8F6] transition-colors"
                    >
                      <IdCard className="w-5 h-5 text-[#064E3B]" aria-hidden="true" />
                      <div className="text-sm">
                        <p className="font-bold text-slate-900">Cetak Kartu Pendaftaran</p>
                        <p className="text-xs text-slate-500">Bawa saat observasi</p>
                      </div>
                    </Link>
                    <a
                      href={`https://wa.me/6281251002026?text=${encodeURIComponent(
                        `Assalamu'alaikum Panitia PSB SAWA ISC, saya wali dari ${record.namaSantri} (${record.regNumber}) ingin menanyakan status pendaftaran.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-[#064E3B] hover:bg-[#F9F8F6] transition-colors"
                    >
                      <MessageCircle className="w-5 h-5 text-[#064E3B]" aria-hidden="true" />
                      <div className="text-sm">
                        <p className="font-bold text-slate-900">Hubungi Panitia PSB</p>
                        <p className="text-xs text-slate-500">Konfirmasi berkas &amp; jadwal via WhatsApp</p>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </article>
          )}
        </div>

        {recentList.length > 0 && (
          <div className="mt-8">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Contoh nomor registrasi untuk uji coba:
            </p>
            <div className="flex flex-wrap gap-2">
              {recentList.map(r => (
                <button
                  key={r.regNumber}
                  type="button"
                  onClick={() => {
                    setQuery(r.regNumber);
                    lookup(r.regNumber);
                  }}
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-white border border-slate-200 hover:border-[#064E3B] font-mono text-xs"
                >
                  {r.regNumber}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
