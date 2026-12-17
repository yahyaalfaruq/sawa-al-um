'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { enterDemoMode, signInOperator } from '@/lib/students-store';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function PendataanLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabaseReady = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signInOperator(email, password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.push('/pendataan');
  };

  const handleDemoLogin = (role: 'Operator TU' | 'Kepala Sekolah' | 'Wali Kelas') => {
    const names = {
      'Operator TU': 'Ustadzah Aminah, S.Pd.',
      'Kepala Sekolah': 'Ustadz Ahmad Fauzan, M.Pd.',
      'Wali Kelas': 'Ustadz Muhammad Yusuf, S.Pd.I.'
    };
    enterDemoMode(role, names[role]);
    router.push('/pendataan');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-xl bg-white border border-slate-200 p-2 shadow-xs flex items-center justify-center">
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
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D97706]">
              Yayasan Al Umm Tabalong
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Buku Induk Digital – SAWA ISC
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Portal internal Kepala Sekolah, Operator TU, dan Wali Kelas.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#065F46]">
              <ShieldCheck className="w-4 h-4 text-[#047857]" aria-hidden="true" />
              <span>Akses Terproteksi</span>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
              {supabaseReady ? 'Supabase Auth Aktif' : 'Mode Lokal / Simulasi'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="op-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Operator / Guru
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="op-email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="operator@sawaisc.sch.id"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="op-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="op-pass"
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#065F46] hover:bg-[#047857] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke Buku Induk'}</span>
            </button>
          </form>

          <div className="pt-5 border-t border-slate-200 space-y-3">
            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              <span>Akses Cepat Demo Mode (Data 18 Siswa Riil SD SAWA ISC):</span>
            </p>
            <button
              type="button"
              onClick={() => handleDemoLogin('Operator TU')}
              className="w-full py-2.5 px-4 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors"
            >
              Masuk Demo Mode (Operator TU)
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('Kepala Sekolah')}
                className="py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                Demo Kepala Sekolah
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('Wali Kelas')}
                className="py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                Demo Wali Kelas
              </button>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#065F46]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Website Utama SAWA ISC</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

