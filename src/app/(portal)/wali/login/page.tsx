'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Lock, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { enterWaliDemoMode, signInWali } from '@/lib/students-store';

export default function WaliLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [pinOrDob, setPinOrDob] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = signInWali(identifier, pinOrDob);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.push('/wali');
  };

  const handleDemo = (preset: 'sd' | 'tk' | 'multi') => {
    enterWaliDemoMode(preset);
    router.push('/wali');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-lg bg-white border border-[#E2E8F0] p-2 flex items-center justify-center">
            <img
              loading="lazy"
              src="/images/logo-sawa.png"
              width={56}
              height={56}
              alt="Logo SAWA ISC"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">
              Yayasan Al Umm Tabalong
            </p>
            <h1 className="text-2xl font-bold text-[#0F172A] mt-1">
              Portal Wali Santri SAWA ISC
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Pantau kehadiran, hafalan, laporan pekanan, E-Rapor, dan portofolio perkembangan ananda.
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="wali-identifier"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Email, No. WhatsApp, atau NIS
              </label>
              <div className="relative">
                <Phone
                  className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  id="wali-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="Contoh: wali@keluarga.id, 082251765925, atau 2526071019"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="wali-pin"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                PIN atau Tanggal Lahir Santri
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  id="wali-pin"
                  type="password"
                  required
                  value={pinOrDob}
                  onChange={e => setPinOrDob(e.target.value)}
                  placeholder="YYYY-MM-DD / DDMMYYYY / 123456"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-sm font-semibold transition-colors"
            >
              <KeyRound className="w-4 h-4" strokeWidth={1.5} />
              <span>Masuk Portal Wali Santri</span>
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E2E8F0]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2.5 bg-white text-[#475569] font-medium">
                Demo Masuk Wali Santri
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleDemo('tk')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-emerald-50 text-[#065F46] text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
              <span>Demo Wali TK B Jabal Qubais (Salma Humaira)</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemo('sd')}
                className="py-2 px-3 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-medium transition-colors"
              >
                Demo Wali SD (Abizar)
              </button>
              <button
                type="button"
                onClick={() => handleDemo('multi')}
                className="py-2 px-3 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-medium transition-colors"
              >
                Demo 2 Anak (TK &amp; SD)
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#065F46]" strokeWidth={1.5} />
              <span>Isolasi Data Anak Terjamin</span>
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium text-[#065F46] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
