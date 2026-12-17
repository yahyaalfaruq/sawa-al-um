'use client';

import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User
} from 'lucide-react';
import { updateAccountPassword } from '@/lib/students-store';

export interface WaliFamilyProfileFields {
  namaAyah: string;
  waAyah: string;
  namaIbu: string;
  waIbu: string;
  emailWali: string;
}

export interface ProfileSettingsPanelProps {
  name: string;
  loginIdentifier: string;
  loginLabel?: string;
  roleLabel: string;
  statusLabel: string;
  scopeLabel?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  useSupabaseAuth?: boolean;
  passwordAliasKeys?: string[];
  familyFields?: WaliFamilyProfileFields;
  onSaveProfile: (patch: {
    name: string;
    loginIdentifier: string;
    phone: string;
    address: string;
    avatarUrl?: string;
    familyFields?: WaliFamilyProfileFields;
  }) => Promise<void> | void;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/,.*$/, '')
    .replace(/^(Ustadz|Ustadzah|Bapak|Ibu)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function ProfileSettingsPanel({
  name,
  loginIdentifier,
  loginLabel = 'Email / Username Login',
  roleLabel,
  statusLabel,
  scopeLabel,
  phone = '',
  address = '',
  avatarUrl,
  useSupabaseAuth = false,
  passwordAliasKeys = [],
  familyFields,
  onSaveProfile
}: ProfileSettingsPanelProps) {
  const [rightTab, setRightTab] = useState<'biodata' | 'sandi'>('biodata');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(name);
  const [identifier, setIdentifier] = useState(loginIdentifier);
  const [waPhone, setWaPhone] = useState(phone);
  const [domicile, setDomicile] = useState(address);

  const [namaAyah, setNamaAyah] = useState(familyFields?.namaAyah || '');
  const [waAyah, setWaAyah] = useState(familyFields?.waAyah || '');
  const [namaIbu, setNamaIbu] = useState(familyFields?.namaIbu || '');
  const [waIbu, setWaIbu] = useState(familyFields?.waIbu || '');
  const [emailWali, setEmailWali] = useState(familyFields?.emailWali || '');

  const [photoPreview, setPhotoPreview] = useState<string | undefined>(avatarUrl);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileNotice({ type: 'err', text: 'Pilih file gambar (JPG/PNG/WebP).' });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (!dataUrl) return;
      setPhotoPreview(dataUrl);
      await onSaveProfile({
        name: fullName,
        loginIdentifier: identifier,
        phone: waPhone,
        address: domicile,
        avatarUrl: dataUrl,
        ...(familyFields
          ? {
              familyFields: {
                namaAyah,
                waAyah,
                namaIbu,
                waIbu,
                emailWali
              }
            }
          : {})
      });
      setProfileNotice({ type: 'ok', text: 'Foto profil berhasil diperbarui.' });
    };
    reader.readAsDataURL(file);
  };

  const handleBioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyFields && !fullName.trim()) {
      setProfileNotice({ type: 'err', text: 'Nama lengkap wajib diisi.' });
      return;
    }
    if (familyFields && !namaAyah.trim() && !namaIbu.trim()) {
      setProfileNotice({ type: 'err', text: 'Nama Ayah atau Nama Ibu wajib diisi.' });
      return;
    }
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const nextFamily = familyFields
        ? {
            namaAyah: namaAyah.trim(),
            waAyah: waAyah.trim(),
            namaIbu: namaIbu.trim(),
            waIbu: waIbu.trim(),
            emailWali: emailWali.trim().toLowerCase()
          }
        : undefined;
      const derivedName = nextFamily
        ? [nextFamily.namaAyah, nextFamily.namaIbu].filter(Boolean).join(' & ')
        : fullName.trim();
      if (nextFamily) setFullName(derivedName);
      await onSaveProfile({
        name: derivedName,
        loginIdentifier: nextFamily
          ? nextFamily.emailWali || nextFamily.waAyah || nextFamily.waIbu || identifier.trim()
          : identifier.trim(),
        phone: nextFamily ? nextFamily.waAyah || nextFamily.waIbu : waPhone.trim(),
        address: domicile.trim(),
        avatarUrl: photoPreview,
        ...(nextFamily ? { familyFields: nextFamily } : {})
      });
      setProfileNotice({ type: 'ok', text: 'Perubahan bio data profil berhasil disimpan.' });
    } catch {
      setProfileNotice({ type: 'err', text: 'Gagal menyimpan perubahan profil.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (!oldPassword) {
      setPasswordNotice({ type: 'err', text: 'Sandi lama wajib diisi.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordNotice({ type: 'err', text: 'Sandi baru minimal 6 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice({
        type: 'err',
        text: 'Konfirmasi sandi baru tidak cocok.'
      });
      return;
    }

    setSavingPassword(true);
    const res = await updateAccountPassword(
      identifier || name,
      useSupabaseAuth,
      oldPassword,
      newPassword,
      [
        ...passwordAliasKeys,
        ...(familyFields ? [emailWali, waAyah, waIbu] : [])
      ].filter(Boolean)
    );
    setSavingPassword(false);

    if (!res.ok) {
      setPasswordNotice({ type: 'err', text: res.error || 'Gagal memperbarui sandi.' });
      return;
    }
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordNotice({
      type: 'ok',
      text: useSupabaseAuth
        ? 'Kata sandi berhasil diperbarui di Supabase Auth.'
        : 'Kata sandi akun lokal berhasil diperbarui.'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
          Akun &amp; Keamanan
        </p>
        <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">
          Pengaturan Profil
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          Kelola foto profil, informasi bio data, dan kata sandi akun Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kartu Kiri: Identitas & Foto */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-6 flex flex-col items-center text-center space-y-4">
          <div className="relative">
            {photoPreview ? (
              <img
                loading="lazy"
                src={photoPreview}
                alt={fullName}
                className="w-28 h-28 rounded-full object-cover border-2 border-[#15803D]"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#0B3B24] to-[#15803D] text-white text-2xl font-bold flex items-center justify-center border-2 border-emerald-200">
                {getInitials(fullName)}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-[#0F172A]">{fullName}</h2>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#065F46] text-xs font-semibold">
                {roleLabel}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium">
                <ShieldCheck className="w-3 h-3" strokeWidth={1.5} />
                {statusLabel}
              </span>
            </div>
            {scopeLabel && (
              <p className="text-xs text-[#475569] pt-1">{scopeLabel}</p>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-emerald-50 hover:border-[#15803D]/40 text-xs font-semibold text-[#0B3B24] transition-colors"
          >
            <Camera className="w-4 h-4 text-[#15803D]" strokeWidth={1.5} />
            <span>Unggah Foto</span>
          </button>
        </section>

        {/* Kartu Kanan: 2 Tab (Bio Data & Keamanan Sandi) */}
        <section className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 pt-3 flex items-center gap-2 bg-[#F8FAFC]">
            <button
              type="button"
              onClick={() => setRightTab('biodata')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                rightTab === 'biodata'
                  ? 'border-[#0B3B24] text-[#0B3B24] bg-white rounded-t-md'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Bio Data</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('sandi')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                rightTab === 'sandi'
                  ? 'border-[#0B3B24] text-[#0B3B24] bg-white rounded-t-md'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Keamanan Sandi</span>
            </button>
          </div>

          {rightTab === 'biodata' ? (
            <form onSubmit={handleBioSubmit} className="p-6 space-y-4">
              {familyFields ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Nama Ayah
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="text"
                        value={namaAyah}
                        onChange={e => setNamaAyah(e.target.value)}
                        placeholder="Nama lengkap Ayah"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      No. WA Ayah
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="tel"
                        value={waAyah}
                        onChange={e => setWaAyah(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:border-[#0B3B24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Nama Ibu
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="text"
                        value={namaIbu}
                        onChange={e => setNamaIbu(e.target.value)}
                        placeholder="Nama lengkap Ibu"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      No. WA Ibu
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="tel"
                        value={waIbu}
                        onChange={e => setWaIbu(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:border-[#0B3B24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Email Login Wali
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="email"
                        value={emailWali}
                        onChange={e => setEmailWali(e.target.value)}
                        placeholder="wali@keluarga.id"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Alamat Domisili
                    </label>
                    <div className="relative">
                      <MapPin
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="text"
                        value={domicile}
                        onChange={e => setDomicile(e.target.value)}
                        placeholder="Alamat lengkap domisili"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {loginLabel}
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={e => setIdentifier(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    No WhatsApp
                  </label>
                  <div className="relative">
                    <Phone
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="tel"
                      value={waPhone}
                      onChange={e => setWaPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:border-[#0B3B24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Alamat Domisili
                  </label>
                  <div className="relative">
                    <MapPin
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      value={domicile}
                      onChange={e => setDomicile(e.target.value)}
                      placeholder="Kecamatan / Kabupaten"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                    />
                  </div>
                </div>
              </div>
              )}

              {profileNotice && (
                <div
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium border ${
                    profileNotice.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-[#065F46]'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{profileNotice.text}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  <Save className="w-4 h-4" strokeWidth={1.5} />
                  <span>{savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div className="space-y-3 max-w-md">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Sandi Lama
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type={showOld ? 'text' : 'password'}
                      required
                      value={oldPassword}
                      onChange={e => setOldPassword(e.target.value)}
                      placeholder="Masukkan sandi lama"
                      className="w-full pl-9 pr-9 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOld(p => !p)}
                      aria-label={showOld ? 'Sembunyikan sandi lama' : 'Lihat sandi lama'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Sandi Baru
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type={showNew ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full pl-9 pr-9 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(p => !p)}
                      aria-label={showNew ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Konfirmasi Sandi Baru
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi sandi baru"
                      className="w-full pl-9 pr-9 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B3B24]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(p => !p)}
                      aria-label={showConfirm ? 'Sembunyikan konfirmasi' : 'Lihat konfirmasi'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-[11px] text-rose-600 mt-1">
                      Konfirmasi sandi baru belum cocok.
                    </p>
                  )}
                </div>
              </div>

              {passwordNotice && (
                <div
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium border ${
                    passwordNotice.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-[#065F46]'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{passwordNotice.text}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4" strokeWidth={1.5} />
                  <span>{savingPassword ? 'Memperbarui...' : 'Perbarui Kata Sandi'}</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
