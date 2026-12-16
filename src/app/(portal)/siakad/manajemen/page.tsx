'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Shield,
  SlidersHorizontal,
  Trash2,
  Users
} from 'lucide-react';
import {
  getManagedSiakadAccounts,
  getSiakadRoleLabel,
  ManagedSiakadAccount,
  saveManagedSiakadAccounts,
  SiakadRoleKey
} from '@/lib/siakad-rbac';
import { listClasses } from '@/lib/students-store';
import { ClassRoomRecord, SCHOOL_INFO } from '@/lib/students-mock';

export default function SiakadManajemenPage() {
  const [tab, setTab] = useState<'akun' | 'rombel'>('akun');
  const [accounts, setAccounts] = useState<ManagedSiakadAccount[]>([]);
  const [classes, setClasses] = useState<ClassRoomRecord[]>([]);
  const [academicYear, setAcademicYear] = useState(SCHOOL_INFO.academicYear);
  const [semester, setSemester] = useState('Semester I (Ganjil)');
  const [savedMsg, setSavedMsg] = useState('');

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<SiakadRoleKey>('guru');
  const [newClass, setNewClass] = useState('');
  const [newSubjects, setNewSubjects] = useState('');

  useEffect(() => {
    setAccounts(getManagedSiakadAccounts());
    setClasses(listClasses());
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'rombel') setTab('rombel');
    }
  }, []);

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const item: ManagedSiakadAccount = {
      id: `acc-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      password: newPassword.trim() || 'sawa2026',
      roleKey: newRole,
      assignedClass: newRole === 'wali_kelas' ? newClass || '1 SD "Abu Bakr"' : undefined,
      assignedSubjects:
        newRole === 'guru'
          ? newSubjects
              .split(',')
              .map(s => s.trim())
              .filter(Boolean)
          : undefined,
      active: true
    };
    const next = [...accounts, item];
    setAccounts(next);
    saveManagedSiakadAccounts(next);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewSubjects('');
    setSavedMsg(
      `Akun ${item.name} ditambahkan (Sandi awal: ${item.password}). Siap digunakan untuk login.`
    );
    setTimeout(() => setSavedMsg(''), 3500);
  };

  const handleRoleChange = (id: string, roleKey: SiakadRoleKey) => {
    const next = accounts.map(a => (a.id === id ? { ...a, roleKey } : a));
    setAccounts(next);
    saveManagedSiakadAccounts(next);
  };

  const handleToggleActive = (id: string) => {
    const next = accounts.map(a => (a.id === id ? { ...a, active: !a.active } : a));
    setAccounts(next);
    saveManagedSiakadAccounts(next);
  };

  const handleDelete = (id: string) => {
    const next = accounts.filter(a => a.id !== id);
    setAccounts(next);
    saveManagedSiakadAccounts(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Kontrol Sistem Admin SIAKAD
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Manajemen Akun, Role &amp; Rombel
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Atur hak akses 4 peran internal (Admin, Guru Mapel, Wali Kelas, Kepala Sekolah) dan tahun ajaran aktif.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('akun')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === 'akun' ? 'bg-[#0B3B24] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Akun &amp; Role</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('rombel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === 'rombel' ? 'bg-[#0B3B24] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Tahun Ajaran &amp; Rombel</span>
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#065F46]">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {tab === 'akun' ? (
        <div className="space-y-5">
          {/* Form Tambah Akun */}
          <form
            onSubmit={handleAddAccount}
            className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4"
          >
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#0B3B24]" strokeWidth={1.5} />
              <span>Tambah Akun Pengguna SIAKAD</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Nama lengkap & gelar"
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B3B24]"
              />
              <input
                type="text"
                required
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="email@sawaisc.sch.id / username"
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B3B24]"
              />
              <input
                type="text"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Sandi awal (default: sawa2026)"
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B3B24]"
              />
              <select
                value={newRole}
                onChange={e => setNewRole(e.target.value as SiakadRoleKey)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0B3B24]"
              >
                <option value="admin">Admin</option>
                <option value="guru">Guru Mapel</option>
                <option value="wali_kelas">Wali Kelas</option>
                <option value="kepsek">Kepala Sekolah</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {newRole === 'wali_kelas' && (
                <select
                  value={newClass}
                  onChange={e => setNewClass(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0B3B24]"
                >
                  <option value="">Pilih Rombel Binaan...</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
              {newRole === 'guru' && (
                <input
                  type="text"
                  value={newSubjects}
                  onChange={e => setNewSubjects(e.target.value)}
                  placeholder="Mapel diampu (pisahkan koma, mis: PJOK, Bahasa Arab)"
                  className="flex-1 min-w-[240px] px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B3B24]"
                />
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Simpan Akun</span>
              </button>
            </div>
          </form>

          {/* Tabel Akun */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3">Nama Pengguna</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role RBAC</th>
                    <th className="px-4 py-3">Penugasan</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {accounts.map(acc => (
                    <tr key={acc.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">{acc.name}</td>
                      <td className="px-4 py-3 text-slate-600">{acc.email}</td>
                      <td className="px-4 py-3">
                        <select
                          value={acc.roleKey}
                          onChange={e => handleRoleChange(acc.id, e.target.value as SiakadRoleKey)}
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded-md bg-white font-medium text-slate-800"
                        >
                          <option value="admin">Admin</option>
                          <option value="guru">Guru Mapel</option>
                          <option value="wali_kelas">Wali Kelas</option>
                          <option value="kepsek">Kepala Sekolah</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {acc.assignedClass ||
                          (acc.assignedSubjects?.length
                            ? acc.assignedSubjects.join(', ')
                            : getSiakadRoleLabel(acc.roleKey))}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(acc.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            acc.active
                              ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {acc.active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(acc.id)}
                          aria-label={`Hapus ${acc.name}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              Pengaturan Tahun Ajaran &amp; Semester Aktif
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tahun Ajaran
                </label>
                <input
                  type="text"
                  value={academicYear}
                  onChange={e => setAcademicYear(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Semester Aktif
                </label>
                <select
                  value={semester}
                  onChange={e => setSemester(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option>Semester I (Ganjil)</option>
                  <option>Semester II (Genap)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSavedMsg(`Tahun Ajaran ${academicYear} (${semester}) disimpan.`);
                  setTimeout(() => setSavedMsg(''), 2500);
                }}
                className="px-4 py-2 rounded-lg bg-[#0B3B24] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">
                Daftar Rombongan Belajar (KB / TK / SD SAWA ISC)
              </h2>
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Nama Rombel</th>
                    <th className="px-4 py-3">Jenjang</th>
                    <th className="px-4 py-3">Wali Kelas</th>
                    <th className="px-4 py-3">Ruang</th>
                    <th className="px-4 py-3 text-right">Kuota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {classes.map(cls => (
                    <tr key={cls.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-slate-600">{cls.code}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{cls.name}</td>
                      <td className="px-4 py-3 text-slate-600">{cls.jenjang}</td>
                      <td className="px-4 py-3 text-slate-800">{cls.waliKelas}</td>
                      <td className="px-4 py-3 text-slate-600">{cls.ruang}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-900">
                        {cls.kuota}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
