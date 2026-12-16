'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Download,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload
} from 'lucide-react';
import {
  createDefaultTkAssessment,
  getAverageScore,
  getGradePredicate,
  SD_SAWA_SUBJECTS,
  SdRubrikScore,
  StudentGradeItem,
  StudentRecord,
  TK_SCALE_LABELS,
  TkAssessmentData,
  TkMaterialItem,
  TkScale
} from '@/lib/students-mock';
import {
  downloadCsvWithBom,
  getOperatorSession,
  listStudents,
  uploadDevelopmentPhoto,
  upsertStudent
} from '@/lib/students-store';
import {
  filterStudentsForSession,
  isReadOnlySiakadRole,
  normalizeSiakadRole
} from '@/lib/siakad-rbac';
import { useToast } from '@/components/ToastProvider';

const TK_SCALES: TkScale[] = ['BB', 'MB', 'BSH', 'BSB'];

const RUBRIK_FIELDS: {
  key: keyof SdRubrikScore;
  label: string;
  weight: number;
}[] = [
  { key: 'keterampilan', label: 'Keterampilan', weight: 30 },
  { key: 'disiplin', label: 'Disiplin', weight: 20 },
  { key: 'adab', label: 'Adab', weight: 20 },
  { key: 'kerjaSama', label: 'Kerja Sama', weight: 15 },
  { key: 'kejujuran', label: 'Kejujuran', weight: 15 }
];

type TkListKey = 'tahfizh' | 'doa' | 'tarbiyah' | 'hadits' | 'penunjang';

export function PenilaianClient() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');

  // Shared physical & attendance + reflection
  const [tinggiBadan, setTinggiBadan] = useState('');
  const [beratBadan, setBeratBadan] = useState('');
  const [absensi, setAbsensi] = useState({ sakit: 0, izin: 0, alpha: 0 });
  const [teacherReflection, setTeacherReflection] = useState('');

  // SD State
  const [kkm, setKkm] = useState(75);
  const [grades, setGrades] = useState<StudentGradeItem[]>([]);
  const [sdRubrik, setSdRubrik] = useState<SdRubrikScore>({
    keterampilan: 4,
    disiplin: 4,
    adab: 4,
    kerjaSama: 3,
    kejujuran: 4
  });

  // TK / KB State
  const [tkData, setTkData] = useState<TkAssessmentData>(() =>
    createDefaultTkAssessment(false)
  );
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [readOnly, setReadOnly] = useState(false);

  useEffect(() => {
    const sync = () => {
      const s = getOperatorSession();
      setReadOnly(isReadOnlySiakadRole(normalizeSiakadRole(s)));
      const active = filterStudentsForSession(
        listStudents().filter(st => st.status === 'Aktif'),
        s
      );
      setStudents(active);
      if (active.length > 0) {
        setSelectedId(prev => (active.some(a => a.id === prev) ? prev : active[0].id));
      }
    };
    sync();
    window.addEventListener('sawa-session-changed', sync);
    return () => window.removeEventListener('sawa-session-changed', sync);
  }, []);

  const selectedStudent = useMemo(
    () => students.find(s => s.id === selectedId) || null,
    [students, selectedId]
  );

  const isTkOrKb =
    selectedStudent?.jenjang === 'TK SAWA ISc' ||
    selectedStudent?.jenjang === 'KB SAWA';

  useEffect(() => {
    if (!selectedStudent) return;
    setTinggiBadan(selectedStudent.tinggiBadan || '');
    setBeratBadan(selectedStudent.beratBadan || '');
    setAbsensi(selectedStudent.absensi || { sakit: 0, izin: 0, alpha: 0 });
    setTeacherReflection(selectedStudent.teacherReflection || '');

    if (
      selectedStudent.jenjang === 'TK SAWA ISc' ||
      selectedStudent.jenjang === 'KB SAWA'
    ) {
      setTkData(selectedStudent.tkAssessment || createDefaultTkAssessment(false));
    } else {
      const existing = selectedStudent.grades || [];
      if (existing.length > 0) {
        setGrades(existing.map(g => ({ ...g })));
      } else {
        setGrades(
          SD_SAWA_SUBJECTS.map(subject => ({
            subject,
            score: 80,
            competency: 'Tuntas menguasai kompetensi dasar dengan baik.'
          }))
        );
      }
      setSdRubrik(
        selectedStudent.sdRubrik || {
          keterampilan: 4,
          disiplin: 4,
          adab: 4,
          kerjaSama: 3,
          kejujuran: 4
        }
      );
    }
  }, [selectedStudent]);

  // Reset to Empty Production Mode
  const handleResetEmpty = () => {
    if (!selectedStudent) return;
    if (isTkOrKb) {
      setTkData(createDefaultTkAssessment(true));
    } else {
      setGrades([]);
      setTeacherReflection('');
    }
    showToast('Data dikosongkan (Mode Produksi). Silakan tambah item materi/mapel sesuai kebutuhan.', 'info');
  };

  // TK Dynamic Row Helpers
  const addTkRow = (key: TkListKey) => {
    setTkData(prev => ({
      ...prev,
      [key]: [...prev[key], { materi: '', nilai: 'BSH' as TkScale }]
    }));
  };

  const updateTkRow = (
    key: TkListKey,
    index: number,
    patch: Partial<TkMaterialItem>
  ) => {
    setTkData(prev => {
      const next = [...prev[key]];
      next[index] = { ...next[index], ...patch };
      return { ...prev, [key]: next };
    });
  };

  const removeTkRow = (key: TkListKey, index: number) => {
    setTkData(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const handleTkPhotoUpload = async (
    slot: 'fotoAgamaBudiPekerti' | 'fotoJatiDiri' | 'fotoSteam' | 'fotoP5',
    file?: File
  ) => {
    if (!file || !selectedStudent) return;
    setUploadingSlot(slot);
    const res = await uploadDevelopmentPhoto(selectedStudent.nis, file);
    setUploadingSlot(null);
    if (res.error) {
      showToast(res.error, 'error');
      return;
    }
    setTkData(prev => ({ ...prev, [slot]: res.url }));
    showToast('Foto dokumentasi berhasil diunggah.', 'success');
  };

  // SD Dynamic Subject Helpers
  const addSdSubject = () => {
    setGrades(prev => [
      ...prev,
      {
        subject: '',
        score: 80,
        competency: 'Menunjukkan penguasaan kompetensi yang baik.'
      }
    ]);
  };

  const updateSdSubject = (index: number, patch: Partial<StudentGradeItem>) => {
    setGrades(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const removeSdSubject = (index: number) => {
    setGrades(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (readOnly) {
      showToast('Mode Supervisi Kepala Sekolah hanya baca.', 'info');
      return;
    }
    if (!selectedStudent) return;
    const cleanGrades = grades.filter(g => g.subject.trim() !== '');
    const cleanTk: TkAssessmentData = {
      ...tkData,
      tahfizh: tkData.tahfizh.filter(r => r.materi.trim() !== ''),
      doa: tkData.doa.filter(r => r.materi.trim() !== ''),
      tarbiyah: tkData.tarbiyah.filter(r => r.materi.trim() !== ''),
      hadits: tkData.hadits.filter(r => r.materi.trim() !== ''),
      penunjang: tkData.penunjang.filter(r => r.materi.trim() !== '')
    };

    const updated: StudentRecord = isTkOrKb
      ? {
          ...selectedStudent,
          absensi,
          tkAssessment: cleanTk,
          beratBadan:
            cleanTk.pertumbuhanFisik[1]?.bb ||
            beratBadan ||
            selectedStudent.beratBadan,
          tinggiBadan:
            cleanTk.pertumbuhanFisik[1]?.tb ||
            tinggiBadan ||
            selectedStudent.tinggiBadan
        }
      : {
          ...selectedStudent,
          tinggiBadan,
          beratBadan,
          absensi,
          teacherReflection,
          grades: cleanGrades,
          sdRubrik
        };

    upsertStudent(updated);
    setStudents(prev => prev.map(s => (s.id === updated.id ? updated : s)));
    showToast(
      `Penilaian ${selectedStudent.namaLengkap} (${selectedStudent.jenjang}) disimpan.`,
      'success'
    );
  };

  const sdAverage = getAverageScore(grades);
  const sdTuntasCount = grades.filter(g => g.score >= kkm).length;
  const rubrikTotalWeighted =
    Math.round(
      RUBRIK_FIELDS.reduce(
        (acc, f) => acc + ((sdRubrik[f.key] || 0) / 4) * f.weight,
        0
      ) * 10
    ) / 10;

  const renderTkDynamicTable = (
    title: string,
    key: TkListKey,
    showAutoDesc = true
  ) => {
    const rows = tkData[key] || [];
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
            {title}
          </h3>
          <button
            type="button"
            onClick={() => addTkRow(key)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#065F46] text-[11px] font-semibold"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Tambah Baris</span>
          </button>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#475569] bg-white">
                <th className="px-3 py-2 font-semibold w-10">No</th>
                <th className="px-3 py-2 font-semibold">Materi</th>
                <th className="px-3 py-2 font-semibold text-center w-48">
                  Nilai [BB/MB/BSH/BSB]
                </th>
                {showAutoDesc && (
                  <th className="px-3 py-2 font-semibold w-52">Keterangan Otomatis</th>
                )}
                <th className="px-2 py-2 w-10 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {rows.map((row, idx) => (
                <tr key={`${key}-${idx}`} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2 text-[#475569] tabular-nums">{idx + 1}</td>
                  <td className="px-3 py-1.5">
                    <input
                      type="text"
                      value={row.materi}
                      onChange={e =>
                        updateTkRow(key, idx, { materi: e.target.value })
                      }
                      placeholder="Tulis nama surah / doa / materi..."
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs focus:outline-none focus:border-[#065F46]"
                    />
                  </td>
                  <td className="px-3 py-1.5 text-center">
                    <div className="inline-flex gap-1">
                      {TK_SCALES.map(sc => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => updateTkRow(key, idx, { nilai: sc })}
                          className={`w-9 py-1 rounded border text-[11px] font-bold transition-colors ${
                            row.nilai === sc
                              ? 'bg-[#065F46] text-white border-[#065F46]'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#065F46]'
                          }`}
                        >
                          {sc}
                        </button>
                      ))}
                    </div>
                  </td>
                  {showAutoDesc && (
                    <td className="px-3 py-2 text-[#475569]">
                      {TK_SCALE_LABELS[row.nilai]}
                    </td>
                  )}
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => removeTkRow(key, idx)}
                      aria-label="Hapus baris"
                      className="p-1 text-rose-700 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={showAutoDesc ? 5 : 4}
                    className="px-4 py-5 text-center text-[#475569]"
                  >
                    Belum ada baris materi. Klik <strong>+ Tambah Baris</strong> untuk mengisi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            SIAKAD • Input Penilaian Dinamis ({isTkOrKb ? 'KB / TK' : 'SD'})
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-[#065F46]" strokeWidth={1.5} />
            <span>Penilaian Santri</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              downloadCsvWithBom(
                `rekap-penilaian-sawa-${new Date().toISOString().slice(0, 10)}.csv`,
                [
                  'No',
                  'NIS',
                  'Nama Santri',
                  'Jenjang',
                  'Kelas',
                  'Rata-rata Nilai',
                  'Predikat',
                  'Status KKM',
                  'Capaian Tahfidz',
                  'Sakit',
                  'Izin',
                  'Alpha'
                ],
                students.map((s, idx) => {
                  const isTk = s.jenjang === 'TK SAWA ISc' || s.jenjang === 'KB SAWA';
                  const avg = getAverageScore(s.grades);
                  return [
                    idx + 1,
                    s.nis,
                    s.namaLengkap,
                    s.jenjang,
                    s.kelasNama,
                    isTk ? 'Skala BB-BSB' : avg,
                    isTk ? '-' : getGradePredicate(avg),
                    isTk ? 'KUMER' : avg >= kkm ? 'Tuntas' : 'Belum Tuntas',
                    s.capaianTahfidz || '-',
                    s.absensi?.sakit ?? 0,
                    s.absensi?.izin ?? 0,
                    s.absensi?.alpha ?? 0
                  ];
                })
              );
              showToast(`Rekap penilaian ${students.length} santri diekspor ke CSV.`, 'success');
            }}
            disabled={students.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#065F46]" strokeWidth={1.5} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleResetEmpty}
            disabled={readOnly}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
            <span>Reset Data Kosong (Mode Produksi)</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!selectedStudent || readOnly}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            <span>{readOnly ? 'Mode Supervisi (Read-Only)' : 'Simpan Penilaian'}</span>
          </button>
        </div>
      </div>

      {readOnly && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-xs text-amber-900 font-medium">
          <strong>Mode Supervisi Kepala Sekolah:</strong> Anda dapat meninjau progres nilai, KKM, dan narasi KUMER seluruh santri secara read-only. Untuk menyetujui E-Rapor, buka menu <strong>Validasi &amp; Approval Rapor</strong>.
        </div>
      )}

      {/* Selector */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className={isTkOrKb ? 'md:col-span-3' : 'md:col-span-2'}>
          <label
            htmlFor="select-student-penilaian"
            className="block text-xs font-semibold text-[#0F172A] mb-1.5"
          >
            Pilih Santri (Otomatis Menyesuaikan Jenjang KB/TK atau SD)
          </label>
          <select
            id="select-student-penilaian"
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#0F172A] focus:outline-none focus:border-[#065F46]"
          >
            {students.map(s => (
              <option key={s.id} value={s.id}>
                [{s.jenjang}] {s.namaLengkap} ({s.kelasNama} • NIS {s.nis})
              </option>
            ))}
          </select>
        </div>

        {!isTkOrKb && (
          <div>
            <label
              htmlFor="input-kkm"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              KKM Dinamis Sekolah
            </label>
            <input
              id="input-kkm"
              type="number"
              min={50}
              max={95}
              value={kkm}
              onChange={e =>
                setKkm(Math.max(50, Math.min(95, Number(e.target.value) || 75)))
              }
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:border-[#065F46]"
            />
          </div>
        )}
      </div>

      {/* TK / KB FORM (BAGIAN 1 HFLN + BAGIAN 2 KUMER) */}
      {selectedStudent && isTkOrKb && (
        <div className="space-y-6">
          {/* BAGIAN 1: HFLN */}
          <div className="space-y-4">
            <div className="border-b border-[#E2E8F0] pb-2">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Bagian 1 – HFLN (Hafalan &amp; Pertumbuhan)
              </h2>
            </div>

            {renderTkDynamicTable('1. Tahfizh', 'tahfizh', true)}
            {renderTkDynamicTable('2. Hafalan Do\'a', 'doa', true)}
            {renderTkDynamicTable('3. Tarbiyah', 'tarbiyah', true)}
            {renderTkDynamicTable('4. Hafalan Hadits', 'hadits', true)}
            {renderTkDynamicTable(
              '5. Materi Penunjang Bahasa Arab & Bahasa Inggris',
              'penunjang',
              false
            )}

            {/* IQRO & Pertumbuhan Fisik */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  Catatan IQRO
                </label>
                <textarea
                  rows={4}
                  value={tkData.iqroNarasi}
                  onChange={e =>
                    setTkData(prev => ({ ...prev, iqroNarasi: e.target.value }))
                  }
                  placeholder="Catatan capaian jilid Iqro / At-Tibyan..."
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  Pertumbuhan Fisik
                </h3>
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[520px] text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                      <th className="px-2 py-2 text-left">Bulan</th>
                      <th className="px-2 py-2 text-left">BB (kg)</th>
                      <th className="px-2 py-2 text-left">TB (cm)</th>
                      <th className="px-2 py-2 text-left">Lingkar Kepala</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {tkData.pertumbuhanFisik.map((row, idx) => (
                      <tr key={row.bulan}>
                        <td className="px-2 py-2 font-semibold text-[#0F172A]">
                          {row.bulan}
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.bb}
                            onChange={e =>
                              setTkData(prev => {
                                const next = [...prev.pertumbuhanFisik];
                                next[idx] = { ...next[idx], bb: e.target.value };
                                return { ...prev, pertumbuhanFisik: next };
                              })
                            }
                            className="w-full px-2 py-1 border border-[#E2E8F0] rounded text-xs tabular-nums"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.tb}
                            onChange={e =>
                              setTkData(prev => {
                                const next = [...prev.pertumbuhanFisik];
                                next[idx] = { ...next[idx], tb: e.target.value };
                                return { ...prev, pertumbuhanFisik: next };
                              })
                            }
                            className="w-full px-2 py-1 border border-[#E2E8F0] rounded text-xs tabular-nums"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.lk}
                            onChange={e =>
                              setTkData(prev => {
                                const next = [...prev.pertumbuhanFisik];
                                next[idx] = { ...next[idx], lk: e.target.value };
                                return { ...prev, pertumbuhanFisik: next };
                              })
                            }
                            className="w-full px-2 py-1 border border-[#E2E8F0] rounded text-xs tabular-nums"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          </div>

          {/* BAGIAN 2: KUMER (4 KOTAK NARASI + FOTO + REFLEKSI ORTU + ABSENSI) */}
          <div className="space-y-4">
            <div className="border-b border-[#E2E8F0] pb-2">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Bagian 2 – KUMER (Kurikulum Merdeka)
              </h2>
            </div>

            {(
              [
                {
                  title: '1. Nilai Agama dan Budi Pekerti',
                  textKey: 'narasiAgamaBudiPekerti',
                  photoKey: 'fotoAgamaBudiPekerti'
                },
                {
                  title: '2. Jati Diri',
                  textKey: 'narasiJatiDiri',
                  photoKey: 'fotoJatiDiri'
                },
                {
                  title:
                    '3. Dasar-Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa dan Seni',
                  textKey: 'narasiSteam',
                  photoKey: 'fotoSteam'
                },
                {
                  title: '4. Projek Penguatan Profil Pelajar Pancasila (P5)',
                  textKey: 'narasiP5',
                  photoKey: 'fotoP5'
                }
              ] as const
            ).map(box => (
              <div
                key={box.textKey}
                className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  {box.title}
                </h3>
                <textarea
                  rows={3}
                  value={tkData[box.textKey]}
                  onChange={e =>
                    setTkData(prev => ({ ...prev, [box.textKey]: e.target.value }))
                  }
                  placeholder="Tulis narasi capaian perkembangan anak..."
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
                />
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold text-[#065F46] cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {uploadingSlot === box.photoKey
                        ? 'Mengunggah...'
                        : 'Slot Foto Dokumentasi Pribadi'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e =>
                        handleTkPhotoUpload(box.photoKey, e.target.files?.[0])
                      }
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={tkData[box.photoKey] || ''}
                    onChange={e =>
                      setTkData(prev => ({ ...prev, [box.photoKey]: e.target.value }))
                    }
                    placeholder="Atau URL foto (/images/...)"
                    className="flex-1 px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
            ))}

            {/* Refleksi Orang Tua & Ketidakhadiran */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  Refleksi Orang Tua
                </label>
                <textarea
                  rows={3}
                  value={tkData.tanggapanOrangTua}
                  onChange={e =>
                    setTkData(prev => ({ ...prev, tanggapanOrangTua: e.target.value }))
                  }
                  placeholder="Catatan atau refleksi orang tua / wali murid..."
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  Rincian Ketidakhadiran
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'sakit', label: 'Sakit' },
                      { key: 'izin', label: 'Izin' },
                      { key: 'alpha', label: 'Tanpa Keterangan' }
                    ] as const
                  ).map(item => (
                    <div key={item.key}>
                      <label className="block text-[11px] text-[#475569] mb-1">
                        {item.label}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={absensi[item.key]}
                        onChange={e =>
                          setAbsensi(prev => ({
                            ...prev,
                            [item.key]: Math.max(0, Number(e.target.value) || 0)
                          }))
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SD FORM (RUBRIK SKOR 1-4 + DAFTAR DINAMIS MAPEL + TB/BB + S/I/A + REFLEKSI) */}
      {selectedStudent && !isTkOrKb && (
        <div className="space-y-6">
          {/* Summary KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-xs text-[#475569] font-medium">Rata-rata Mapel</p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                {sdAverage}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-xs text-[#475569] font-medium">Predikat Umum</p>
              <p className="text-2xl font-bold text-[#065F46] mt-1">
                {getGradePredicate(sdAverage)}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-xs text-[#475569] font-medium">Ketuntasan KKM ({kkm})</p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                {sdTuntasCount}/{grades.length}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
              <p className="text-xs text-[#475569] font-medium">Bobot Rubrik Praktik</p>
              <p className="text-2xl font-bold text-[#D97706] mt-1 tabular-nums">
                {rubrikTotalWeighted}%
              </p>
            </div>
          </div>

          {/* Rubrik Skor 1-4 */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Rubrik Praktik &amp; Sikap (Skor 1–4)
                </h2>
                <p className="text-xs text-[#475569]">
                  Keterampilan 30%, Disiplin 20%, Adab 20%, Kerja Sama 15%, Kejujuran 15%
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[#065F46] tabular-nums">
                Total: {rubrikTotalWeighted} / 100
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {RUBRIK_FIELDS.map(field => (
                <div
                  key={field.key}
                  className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-lg p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0F172A]">{field.label}</span>
                    <span className="font-mono text-[#D97706] tabular-nums">
                      {field.weight}%
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          setSdRubrik(prev => ({ ...prev, [field.key]: val }))
                        }
                        className={`py-1 rounded border text-xs font-bold tabular-nums transition-colors ${
                          sdRubrik[field.key] === val
                            ? 'bg-[#065F46] text-white border-[#065F46]'
                            : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#065F46]'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daftar Dinamis Muatan Pelajaran SD */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                Daftar Dinamis Muatan Pelajaran SD SAWA Islamic School
              </h2>
              <button
                type="button"
                onClick={addSdSubject}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#065F46] text-[11px] font-semibold"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Tambah Item Mapel</span>
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs text-left">
                <thead className="bg-white border-b border-[#E2E8F0] uppercase text-[#475569]">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold w-10">No</th>
                    <th className="px-3 py-2.5 font-semibold">Mata Pelajaran</th>
                    <th className="px-2 py-2.5 font-semibold text-center w-20">Nilai</th>
                    <th className="px-2 py-2.5 font-semibold text-center w-16">Predikat</th>
                    <th className="px-2 py-2.5 font-semibold text-center w-24">Status</th>
                    <th className="px-3 py-2.5 font-semibold">Capaian Kompetensi</th>
                    <th className="px-2 py-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {grades.map((item, idx) => {
                    const pred = getGradePredicate(item.score);
                    const pass = item.score >= kkm;
                    return (
                      <tr key={idx} className="hover:bg-[#F8FAFC]">
                        <td className="px-3 py-2 text-[#475569] tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-1.5">
                          <input
                            type="text"
                            value={item.subject}
                            onChange={e =>
                              updateSdSubject(idx, { subject: e.target.value })
                            }
                            placeholder="Nama mata pelajaran..."
                            className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs focus:outline-none focus:border-[#065F46]"
                          />
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={item.score}
                            onChange={e =>
                              updateSdSubject(idx, {
                                score: Math.max(
                                  0,
                                  Math.min(100, Number(e.target.value) || 0)
                                )
                              })
                            }
                            className="w-16 text-center px-2 py-1 border border-[#E2E8F0] rounded font-mono font-semibold tabular-nums"
                          />
                        </td>
                        <td className="px-2 py-2 text-center font-bold text-[#065F46]">
                          {pred}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {pass ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold bg-emerald-50 text-[#065F46] border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
                              Tuntas
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold bg-amber-50 text-[#D97706] border-amber-200">
                              <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />
                              Remedial
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-1.5">
                          <input
                            type="text"
                            value={item.competency || ''}
                            onChange={e =>
                              updateSdSubject(idx, { competency: e.target.value })
                            }
                            placeholder="Deskripsi capaian kompetensi..."
                            className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs focus:outline-none focus:border-[#065F46]"
                          />
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => removeSdSubject(idx)}
                            aria-label="Hapus mapel"
                            className="p-1 text-rose-700 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {grades.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-[#475569]">
                        Daftar mapel kosong. Klik <strong>+ Tambah Item Mapel</strong> untuk menambahkan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* TB/BB, S/I/A, dan Refleksi Wali Kelas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                Data Fisik (TB/BB) &amp; Absensi (S/I/A)
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#475569] mb-1">
                    Tinggi Badan
                  </label>
                  <input
                    type="text"
                    value={tinggiBadan}
                    onChange={e => setTinggiBadan(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#475569] mb-1">
                    Berat Badan
                  </label>
                  <input
                    type="text"
                    value={beratBadan}
                    onChange={e => setBeratBadan(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[#475569] mb-1">Sakit</label>
                  <input
                    type="number"
                    min={0}
                    value={absensi.sakit}
                    onChange={e =>
                      setAbsensi(prev => ({
                        ...prev,
                        sakit: Math.max(0, Number(e.target.value) || 0)
                      }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#475569] mb-1">Izin</label>
                  <input
                    type="number"
                    min={0}
                    value={absensi.izin}
                    onChange={e =>
                      setAbsensi(prev => ({
                        ...prev,
                        izin: Math.max(0, Number(e.target.value) || 0)
                      }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#475569] mb-1">Alpha</label>
                  <input
                    type="number"
                    min={0}
                    value={absensi.alpha}
                    onChange={e =>
                      setAbsensi(prev => ({
                        ...prev,
                        alpha: Math.max(0, Number(e.target.value) || 0)
                      }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#065F46]">
                Refleksi Wali Kelas
              </label>
              <textarea
                rows={4}
                value={teacherReflection}
                onChange={e => setTeacherReflection(e.target.value)}
                placeholder="Catatan perkembangan akademik, adab, dan motivasi untuk santri..."
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
