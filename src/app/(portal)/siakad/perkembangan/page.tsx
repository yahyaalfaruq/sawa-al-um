'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Film, ImageIcon, Images, Plus, Upload } from 'lucide-react';
import {
  MEDIA_CATEGORIES,
  MediaCategory,
  MediaKind,
  StudentMediaLog,
  StudentRecord
} from '@/lib/students-mock';
import {
  addStudentMediaLog,
  deleteStudentMediaLog,
  getOperatorSession,
  listStudentMediaLogs,
  listStudents,
  uploadDevelopmentPhoto
} from '@/lib/students-store';
import { MediaPreviewCard } from '@/components/siakad/MediaPreviewCard';
import { useToast } from '@/components/ToastProvider';

function PerkembanganContent() {
  const searchParams = useSearchParams();
  const initialNis = searchParams.get('nis') || '';
  const { showToast } = useToast();

  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | MediaCategory>('Semua');
  const [logs, setLogs] = useState<StudentMediaLog[]>([]);

  // Form states
  const [kind, setKind] = useState<MediaKind>('foto');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-15');
  const [category, setCategory] = useState<MediaCategory>('Tahfidz/Talaqqi');
  const [mediaUrl, setMediaUrl] = useState('');
  const [observation, setObservation] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const active = listStudents().filter(s => s.status === 'Aktif');
    setStudents(active);
    if (active.length > 0) {
      const matched = initialNis
        ? active.find(s => s.nis === initialNis || s.id === initialNis)
        : null;
      setSelectedId((matched || active[0]).id);
    }
  }, [initialNis]);

  const selectedStudent = useMemo(
    () => students.find(s => s.id === selectedId) || null,
    [students, selectedId]
  );

  useEffect(() => {
    if (!selectedStudent) return;
    setLogs(listStudentMediaLogs(selectedStudent.id));
  }, [selectedStudent]);

  const filteredLogs = useMemo(() => {
    if (categoryFilter === 'Semua') return logs;
    return logs.filter(l => l.category === categoryFilter);
  }, [logs, categoryFilter]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedStudent) return;
    setUploading(true);
    const res = await uploadDevelopmentPhoto(selectedStudent.nis, file);
    setUploading(false);
    if (res.error) {
      showToast(res.error, 'error');
      return;
    }
    setMediaUrl(res.url);
    showToast('Foto berhasil dimuat dan siap disimpan.', 'success');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (!mediaUrl.trim()) {
      showToast('Unggah foto atau masukkan tautan video terlebih dahulu.', 'error');
      return;
    }

    const session = getOperatorSession();
    addStudentMediaLog({
      studentId: selectedStudent.id,
      nis: selectedStudent.nis,
      kind,
      title: title.trim(),
      date,
      category,
      mediaUrl: mediaUrl.trim(),
      observation: observation.trim(),
      authorName: session?.name || selectedStudent.waliKelas
    });

    setLogs(listStudentMediaLogs(selectedStudent.id));
    setTitle('');
    setMediaUrl('');
    setObservation('');
    showToast('Dokumentasi perkembangan berhasil ditambahkan ke portofolio.', 'success');
  };

  const handleDelete = (id: string) => {
    deleteStudentMediaLog(id);
    if (selectedStudent) {
      setLogs(listStudentMediaLogs(selectedStudent.id));
    }
    showToast('Dokumentasi dihapus.', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            SIAKAD • Portofolio Perkembangan Pribadi
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
            <Images className="w-6 h-6 text-[#065F46]" strokeWidth={1.5} />
            <span>Galeri Foto &amp; Video Santri</span>
          </h1>
        </div>

        <select
          value={selectedId}
          onChange={e => setSelectedId(e.target.value)}
          aria-label="Pilih Santri"
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#0F172A] focus:outline-none focus:border-[#065F46]"
        >
          {students.map(s => (
            <option key={s.id} value={s.id}>
              {s.namaLengkap} ({s.kelasNama} • {s.nis})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Upload / Embed */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4 self-start"
        >
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-sm font-bold text-[#0F172A]">Tambah Momen Perkembangan</h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Terhubung ke portofolio &amp; E-Rapor Digital{' '}
              <span className="font-semibold text-[#0F172A]">{selectedStudent?.namaLengkap}</span>
            </p>
          </div>

          {/* Media Type Switcher */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setKind('foto');
                setMediaUrl('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                kind === 'foto'
                  ? 'bg-[#065F46] text-white border-[#065F46]'
                  : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A]'
              }`}
            >
              <ImageIcon className="w-4 h-4" strokeWidth={1.5} />
              <span>Foto Kegiatan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('video');
                setMediaUrl('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                kind === 'video'
                  ? 'bg-[#065F46] text-white border-[#065F46]'
                  : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A]'
              }`}
            >
              <Film className="w-4 h-4" strokeWidth={1.5} />
              <span>Tautan Video</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Judul Momen
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Contoh: Setoran QS. An-Naba atau Proyek Sains"
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as MediaCategory)}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white focus:outline-none focus:border-[#065F46]"
              >
                {MEDIA_CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {kind === 'foto' ? (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Unggah Foto (Supabase Storage / Lokal)
              </label>
              <label className="flex items-center justify-center gap-2 border border-dashed border-[#CBD5E1] rounded-lg p-3 bg-[#F8FAFC] hover:bg-slate-100 cursor-pointer text-xs font-medium text-[#065F46]">
                <Upload className="w-4 h-4" strokeWidth={1.5} />
                <span>{uploading ? 'Mengunggah foto...' : 'Pilih File Foto (JPG/PNG/WEBP)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={mediaUrl}
                onChange={e => setMediaUrl(e.target.value)}
                placeholder="Atau tempel URL foto langsung..."
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Tautan Video (YouTube Unlisted / Google Drive / MP4)
              </label>
              <input
                type="url"
                required
                value={mediaUrl}
                onChange={e => setMediaUrl(e.target.value)}
                placeholder="https://youtu.be/... atau https://drive.google.com/file/d/..."
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Deskripsi Observasi Guru
            </label>
            <textarea
              rows={3}
              required
              value={observation}
              onChange={e => setObservation(e.target.value)}
              placeholder="Catat sikap, keterampilan, dan perkembangan anak saat momen ini..."
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Simpan ke Portofolio Santri</span>
          </button>
        </form>

        {/* Timeline Portofolio Anak */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-3 flex flex-wrap items-center gap-1.5">
            {(['Semua', ...MEDIA_CATEGORIES] as const).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#065F46] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredLogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLogs.map(item => (
                <MediaPreviewCard
                  key={item.id}
                  item={item}
                  studentName={selectedStudent?.namaLengkap}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center text-xs text-[#475569]">
              Belum ada dokumentasi perkembangan untuk kategori ini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SiakadPerkembanganPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center text-xs text-[#475569]">
          Memuat galeri perkembangan santri...
        </div>
      }
    >
      <PerkembanganContent />
    </Suspense>
  );
}
