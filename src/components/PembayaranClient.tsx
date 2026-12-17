'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Copy,
  FileSearch,
  ImageUp,
  Landmark,
  Printer,
  ReceiptText,
  Send
} from 'lucide-react';
import {
  BANKS,
  feeFor,
  formatDate,
  formatRupiah,
  RegistrationRecord,
  uniquePaymentCode,
  UNITS
} from '@/lib/psb-config';
import { compressImage, getRegistration, setPayment } from '@/lib/psb-store';
import { PaymentBadge } from './StatusBadge';
import { useToast } from './ToastProvider';

export function PembayaranClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [searchedReg, setSearchedReg] = useState('');
  const [record, setRecord] = useState<RegistrationRecord | null>(null);
  const [loading, setLoading] = useState(false);

  const [bank, setBank] = useState(BANKS[0].bank);
  const [sender, setSender] = useState('');
  const [proofData, setProofData] = useState<string | null>(null);
  const [proofName, setProofName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [sending, setSending] = useState(false);

  const lookup = async (reg: string) => {
    const clean = reg.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setSearchedReg(clean);
    const found = await getRegistration(clean);
    setRecord(found);
    if (found) setSender(found.namaAyah);
    setLoading(false);
    router.replace(`/pembayaran?reg=${encodeURIComponent(clean)}`);
  };

  useEffect(() => {
    const qp = searchParams.get('reg');
    if (qp) {
      setQuery(qp);
      setSearchedReg(qp.toUpperCase());
      setLoading(true);
      getRegistration(qp).then(found => {
        setRecord(found);
        if (found) setSender(found.namaAyah);
        setLoading(false);
      });
    }
  }, [searchParams]);

  const handleCopy = (val: string) => {
    navigator.clipboard?.writeText(val);
    showToast(`Disalin: ${val}`, 'success');
  };

  const handleProofFile = async (file?: File | null) => {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Mohon unggah file gambar (JPG/PNG).', 'error');
      return;
    }
    try {
      const compressed = await compressImage(file, 800, 0.7);
      setProofData(compressed);
      setProofName(file.name);
    } catch {
      showToast('Gagal memproses gambar bukti transfer.', 'error');
    }
  };

  const submitProof = async (e: React.FormEvent, total: number) => {
    e.preventDefault();
    if (!record) return;
    if (!proofData) {
      showToast('Bukti transfer belum diunggah.', 'error');
      return;
    }
    setSending(true);
    try {
      const updated = await setPayment(
        record.regNumber,
        {
          status: 'MENUNGGU',
          amount: total,
          bank,
          sender,
          proof: proofData,
          paidAt: new Date().toISOString(),
          note: ''
        },
        'Wali mengunggah bukti transfer.'
      );
      setRecord(updated);
      setProofData(null);
      setProofName('');
      showToast('Bukti pembayaran terkirim. Menunggu verifikasi panitia.', 'success');
    } catch {
      showToast('Gagal menyimpan. Coba gambar dengan ukuran file lebih kecil.', 'error');
    } finally {
      setSending(false);
    }
  };

  const fee = record ? feeFor(record) : null;
  const code = record ? uniquePaymentCode(record.regNumber) : 0;
  const total = fee ? fee.pendaftaran + code : 0;
  const pay = record?.payment || { status: 'BELUM' as const };
  const canUpload = ['BELUM', 'DITOLAK'].includes(pay.status);

  return (
    <main>
      <section className="page-hero py-14">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <p className="inline-block px-3 py-1 rounded-full bg-[#FEF3C7] text-[#064E3B] text-xs font-bold uppercase tracking-wider">Rekening Resmi Sekolah</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Pembayaran &amp; Bukti Transfer</h1>
          <p className="text-emerald-100 mt-2 max-w-2xl text-sm sm:text-base">
            Transfer biaya formulir ke rekening resmi sekolah, lalu unggah bukti transfer untuk diverifikasi oleh panitia maksimal 1x24 jam kerja.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 -mt-8 relative z-10 grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <form
            onSubmit={e => {
              e.preventDefault();
              lookup(query);
            }}
            className="card p-5 flex flex-col sm:flex-row gap-3"
          >
            <label htmlFor="pay-reg-input" className="sr-only">
              Nomor Registrasi Santri
            </label>
            <input
              id="pay-reg-input"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="field font-mono uppercase flex-1"
              placeholder="Nomor Registrasi (PSB-SAWA-...)"
              required
            />
            <button type="submit" className="btn-primary">
              <FileSearch className="w-4 h-4" aria-hidden="true" />
              Tampilkan Tagihan
            </button>
          </form>

          <div aria-live="polite">
            {!searchedReg && (
              <div className="card p-8 text-center">
                <ReceiptText className="w-10 h-10 mx-auto text-slate-300" aria-hidden="true" />
                <p className="text-sm text-slate-600 mt-2">
                  Masukkan nomor registrasi santri untuk menampilkan tagihan biaya formulir.
                </p>
              </div>
            )}

            {searchedReg && loading && (
              <div className="card p-8 text-center text-sm text-slate-500">Memuat rincian tagihan...</div>
            )}

            {searchedReg && !loading && !record && (
              <div className="card p-6 text-center text-sm text-rose-700 bg-rose-50 border-rose-200" role="alert">
                Nomor registrasi <strong>{searchedReg}</strong> tidak ditemukan. Periksa kembali nomor yang Anda terima saat pendaftaran.
              </div>
            )}

            {searchedReg && !loading && record && fee && (
              <div className="card overflow-hidden">
                <div className="p-6 bg-[#064E3B] text-white">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-emerald-200">Tagihan Biaya Formulir</p>
                      <p className="font-extrabold text-lg">{record.namaSantri}</p>
                      <p className="font-mono text-xs text-[#D97706]">{record.regNumber}</p>
                    </div>
                    <PaymentBadge status={pay.status} />
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-emerald-200">Total transfer (termasuk kode unik)</p>
                      <p className="text-3xl font-extrabold tracking-tight font-mono">{formatRupiah(total)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(String(total))}
                      className="text-xs font-bold bg-white/15 hover:bg-white/25 px-3.5 py-2 min-h-[36px] rounded-xl"
                    >
                      Salin Nominal
                    </button>
                  </div>
                </div>

                <div className="p-6 text-sm space-y-2 border-b border-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Biaya formulir {UNITS[record.unitCode]?.short || ''}</span>
                    <span className="font-mono font-semibold">{formatRupiah(fee.pendaftaran)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Kode unik verifikasi</span>
                    <span className="font-mono font-semibold">{formatRupiah(code)}</span>
                  </div>
                </div>

                {pay.status === 'LUNAS' && (
                  <div className="p-8 text-center">
                    <div className="w-14 h-14 mx-auto rounded-lg bg-[#F9F8F6] text-[#064E3B] flex items-center justify-center">
                      <BadgeCheck className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <p className="font-extrabold text-lg mt-3 text-slate-900">Jazakumullahu khairan, pembayaran lunas</p>
                    <p className="text-sm text-slate-600">
                      Pembayaran sudah dikonfirmasi panitia. Silakan cetak kartu pendaftaran Anda.
                    </p>
                    <Link href={`/kartu?reg=${encodeURIComponent(record.regNumber)}`} target="_blank" className="btn-primary mt-4">
                      <Printer className="w-4 h-4" aria-hidden="true" />
                      Cetak Kartu
                    </Link>
                  </div>
                )}

                {pay.status === 'MENUNGGU' && (
                  <div className="p-6 flex items-center gap-4">
                    {pay.proof && (
                      <img loading="lazy" src={pay.proof} width={80} height={80} className="w-20 h-20 rounded-lg object-cover border" alt="Bukti transfer" />
                    )}
                    <div className="text-sm">
                      <p className="font-bold text-slate-900">Bukti transfer sedang diverifikasi</p>
                      <p className="text-slate-500 text-xs">
                        Diunggah {formatDate(pay.paidAt)} • {pay.bank || ''}
                      </p>
                    </div>
                  </div>
                )}

                {canUpload && (
                  <form onSubmit={e => submitProof(e, total)} className="p-6 space-y-4">
                    {pay.status === 'DITOLAK' && (
                      <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs border border-rose-200">
                        <strong>Bukti sebelumnya ditolak:</strong> {pay.note || 'Nominal atau gambar kurang jelas.'}
                      </div>
                    )}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label" htmlFor="pay-bank">
                          Bank Tujuan
                        </label>
                        <select id="pay-bank" value={bank} onChange={e => setBank(e.target.value)} className="field">
                          {BANKS.map(b => (
                            <option key={b.bank}>{b.bank}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label" htmlFor="pay-sender">
                          Nama Pengirim
                        </label>
                        <input
                          id="pay-sender"
                          className="field"
                          required
                          value={sender}
                          onChange={e => setSender(e.target.value)}
                        />
                      </div>
                    </div>

                    <label
                      htmlFor="proof-file"
                      onDragOver={e => {
                        e.preventDefault();
                        setDragOver(true);
                      }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={e => {
                        e.preventDefault();
                        setDragOver(false);
                        handleProofFile(e.dataTransfer.files?.[0]);
                      }}
                      className={`dropzone block ${dragOver ? 'dragover' : ''} ${proofData ? 'uploaded' : ''}`}
                    >
                      <input
                        type="file"
                        id="proof-file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => handleProofFile(e.target.files?.[0])}
                      />
                      {proofData ? (
                        <div className="flex flex-col items-center gap-2">
                          <img loading="lazy" src={proofData} width={180} height={180} className="max-h-48 rounded-lg border border-slate-200" alt="Pratinjau bukti transfer" />
                          <p className="text-xs text-[#065F46] font-bold">{proofName} (klik untuk ganti)</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-slate-600">
                          <ImageUp className="w-8 h-8 text-[#064E3B]" aria-hidden="true" />
                          <p className="text-sm font-bold text-slate-800">Unggah bukti transfer</p>
                          <p className="text-xs text-slate-500">Klik atau seret gambar ke sini (JPG/PNG)</p>
                        </div>
                      )}
                    </label>

                    <button type="submit" disabled={sending} className="btn-gold w-full py-3.5">
                      <Send className="w-4 h-4" aria-hidden="true" />
                      {sending ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <h2 className="font-extrabold mb-4 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-[#064E3B]" aria-hidden="true" />
              Rekening Resmi Sekolah
            </h2>
            <div className="space-y-3">
              {BANKS.map(b => (
                <div key={b.number} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                  <p className="text-xs font-bold text-slate-600">{b.bank}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="font-mono text-lg font-extrabold tracking-wider text-slate-900">{b.number}</p>
                    <button
                      type="button"
                      onClick={() => handleCopy(b.number)}
                      className="text-xs font-bold text-[#065F46] px-3 py-1.5 min-h-[36px] rounded-xl hover:bg-stone-100 flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Salin
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">a.n. {b.holder}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Panitia <strong>tidak pernah</strong> meminta transfer ke rekening pribadi. Waspada penipuan.
              </span>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-extrabold text-sm mb-3">Cara Pembayaran</h3>
            <ol className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-md bg-[#F9F8F6] text-[#065F46] text-xs font-bold flex items-center justify-center shrink-0">1</span>
                Transfer sesuai nominal tagihan + 3 digit kode unik.
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-md bg-[#F9F8F6] text-[#065F46] text-xs font-bold flex items-center justify-center shrink-0">2</span>
                Tulis berita: nomor registrasi ananda.
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-md bg-[#F9F8F6] text-[#065F46] text-xs font-bold flex items-center justify-center shrink-0">3</span>
                Unggah foto/screenshot bukti transfer.
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-md bg-[#F9F8F6] text-[#065F46] text-xs font-bold flex items-center justify-center shrink-0">4</span>
                Tunggu konfirmasi panitia hingga status berubah menjadi <strong>Lunas</strong>.
              </li>
            </ol>
          </div>
        </aside>
      </section>
    </main>
  );
}
