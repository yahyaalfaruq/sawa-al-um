'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { enterDemoMode, signInOperator } from '@/lib/students-store';
import { SIAKAD_DEMO_ACCOUNTS, SiakadDemoAccount } from '@/lib/siakad-rbac';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function SiakadLoginPage() {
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
    router.push('/siakad');
  };

  const handleDemoLogin = (acc: SiakadDemoAccount) => {
    enterDemoMode(acc.sessionRole, acc.name, {
      roleKey: acc.roleKey,
      assignedClass: acc.assignedClass,
      assignedSubjects: acc.assignedSubjects,
      email: acc.email
    });
    router.push('/siakad');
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">
              Yayasan Al Umm Tabalong
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Portal SIAKAD SAWA ISC
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Masuk untuk mengelola Presensi, Nilai &amp; KKM, Tahfidz, dan E-Rapor A4.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="siakad-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email atau Username Staff
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="siakad-email"
                  type="text"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@sawaisc.sch.id atau username"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/20 focus:border-[#065F46]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="siakad-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="siakad-password"
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/20 focus:border-[#065F46]"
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
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke SIAKAD'}</span>
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2.5 bg-white text-slate-500 font-medium">
                {supabaseReady ? 'Atau Mode Demo Cepat' : 'Mode Demo Lokal (Tanpa Supabase)'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-500 text-center">
              Pilih Akun Demo (4 Peran RBAC SIAKAD)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SIAKAD_DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.roleKey}
                  type="button"
                  onClick={() => handleDemoLogin(acc)}
                  className={`p-2.5 rounded-lg border text-left transition-colors ${
                    acc.roleKey === 'wali_kelas'
                      ? 'border-[#0B3B24]/30 bg-emerald-50/70 hover:bg-emerald-100/80 text-[#0B3B24]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold">{acc.roleLabel}</span>
                    {acc.roleKey === 'wali_kelas' && (
                      <Sparkles className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 truncate mt-0.5">{acc.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{acc.unitLabel}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Terintegrasi Buku Induk</span>
            </span>
            <Link href="/" className="inline-flex items-center gap-1 font-medium text-[#064E3B] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
