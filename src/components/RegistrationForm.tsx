'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MessageCircle, Send, X } from 'lucide-react';
import {
  calculateAgeOnJulyFirst,
  generateRegistrationNumber,
  PSB_CONFIG,
  RegistrationRecord,
  UNITS,
  UnitCode,
  UploadedFileMeta
} from '@/lib/psb-config';
import { clearDraft, createRegistration, loadDraft, saveDraft } from '@/lib/psb-store';
import { useToast } from './ToastProvider';

type FileKey = 'akta' | 'kk' | 'ktp' | 'foto';

interface FormValues {
  unitCode: UnitCode;
  gelombang: string;
  namaSantri: string;
  nikSantri: string;
  noKk: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: string;
  hafalanTerakhir: string;
  asalSekolah: string;
  namaAyah: string;
  namaIbu: string;
  pekerjaanOrtu: string;
  noWa: string;
  kecamatan: string;
  alamatDomisili: string;
  skemaBeasiswa: boolean;
}

const INITIAL_VALUES: FormValues = {
  unitCode: 'TAUD',
  gelombang: 'Gelombang 1 (Prioritas)',
  namaSantri: '',
  nikSantri: '',
  noKk: '',
  tempatLahir: '',
  tanggalLahir: '',
  jenisKelamin: '',
  hafalanTerakhir: '',
  asalSekolah: '',
  namaAyah: '',
  namaIbu: '',
  pekerjaanOrtu: '',
  noWa: '',
  kecamatan: '',
  alamatDomisili: '',
  skemaBeasiswa: false
};

export function RegistrationForm({
  selectedUnit,
  onUnitChange
}: {
  selectedUnit: UnitCode;
  onUnitChange: (code: UnitCode) => void;
}) {
  const { showToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [files, setFiles] = useState<Record<FileKey, UploadedFileMeta | null>>({
    akta: null,
    kk: null,
    ktp: null,
    foto: null
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadError, setUploadError] = useState('');
  const [agreement, setAgreement] = useState(true);
  const [agreementError, setAgreementError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [draftRegNumber, setDraftRegNumber] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<RegistrationRecord | null>(null);

  useEffect(() => {
    const saved = loadDraft();
    if (saved) {
      setValues(prev => ({
        ...prev,
        ...saved,
        unitCode: (saved.unitCode as UnitCode) || prev.unitCode,
        skemaBeasiswa: saved.skemaBeasiswa === 'true'
      }));
    }
  }, []);

  useEffect(() => {
    setValues(prev => ({ ...prev, unitCode: selectedUnit }));
  }, [selectedUnit]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && submittedRecord) {
        setSubmittedRecord(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submittedRecord]);

  const validateField = (key: keyof FormValues, raw: string): string => {
    const val = raw.trim();
    switch (key) {
      case 'namaSantri':
        return val.length < 3 ? 'Nama lengkap calon santri wajib diisi (minimal 3 huruf).' : '';
      case 'nikSantri': {
        const clean = val.replace(/\D/g, '');
        if (!clean) return 'NIK calon santri wajib diisi.';
        return clean.length !== 16 ? `NIK harus terdiri dari 16 digit angka (saat ini: ${clean.length} digit).` : '';
      }
      case 'noKk': {
        const clean = val.replace(/\D/g, '');
        if (!clean) return 'Nomor Kartu Keluarga (KK) wajib diisi.';
        return clean.length !== 16 ? `Nomor KK harus 16 digit angka (saat ini: ${clean.length} digit).` : '';
      }
      case 'tempatLahir':
        return val.length < 2 ? 'Tempat lahir wajib diisi.' : '';
      case 'tanggalLahir': {
        if (!val) return 'Tanggal lahir calon santri wajib diisi.';
        const age = calculateAgeOnJulyFirst(val, 2026);
        if (!age || age.years < 2 || age.years > 18) {
          return 'Mohon periksa kembali tanggal lahir calon santri (rentang usia 3-16 tahun).';
        }
        return '';
      }
      case 'jenisKelamin':
        return val ? '' : 'Pilih jenis kelamin calon santri.';
      case 'hafalanTerakhir':
        return val ? '' : 'Pilih capaian bacaan / hafalan terakhir santri.';
      case 'namaAyah':
        return val.length < 3 ? 'Nama lengkap Ayah / Wali wajib diisi.' : '';
      case 'namaIbu':
        return val.length < 3 ? 'Nama lengkap Ibu kandung wajib diisi.' : '';
      case 'pekerjaanOrtu':
        return val.length < 2 ? 'Pekerjaan orang tua wajib diisi.' : '';
      case 'noWa': {
        const clean = val.replace(/\D/g, '');
        if (!clean) return 'Nomor WhatsApp aktif wajib diisi (hanya angka).';
        return /^(08|628)\d{8,12}$/.test(clean)
          ? ''
          : 'Format nomor WhatsApp harus diawali 08xx atau 628xx (10-14 digit angka).';
      }
      case 'kecamatan':
        return val ? '' : 'Pilih kecamatan domisili di Tabalong / sekitarnya.';
      case 'alamatDomisili':
        return val.length < 8 ? 'Alamat lengkap domisili (Jalan/RT/Kelurahan) wajib diisi.' : '';
      default:
        return '';
    }
  };

  const updateField = (key: keyof FormValues, raw: string) => {
    const clean = ['nikSantri', 'noKk', 'noWa'].includes(key) ? raw.replace(/\D/g, '') : raw;
    const next = { ...values, [key]: clean };
    setValues(next);
    const err = validateField(key, clean);
    setErrors(prev => ({ ...prev, [key]: err }));

    const serializable: Record<string, string> = {};
    Object.entries(next).forEach(([k, v]) => {
      serializable[k] = String(v);
    });
    saveDraft(serializable);
  };

  const validateStepFields = (target: number): boolean => {
    const nextErrors: Record<string, string> = { ...errors };
    let valid = true;

    if (target === 1) {
      const s1: (keyof FormValues)[] = [
        'namaSantri',
        'nikSantri',
        'noKk',
        'tempatLahir',
        'tanggalLahir',
        'jenisKelamin',
        'hafalanTerakhir'
      ];
      s1.forEach(k => {
        const msg = validateField(k, String(values[k]));
        nextErrors[k] = msg;
        if (msg) valid = false;
      });
    } else if (target === 2) {
      const s2: (keyof FormValues)[] = [
        'namaAyah',
        'namaIbu',
        'pekerjaanOrtu',
        'noWa',
        'kecamatan',
        'alamatDomisili'
      ];
      s2.forEach(k => {
        const msg = validateField(k, String(values[k]));
        nextErrors[k] = msg;
        if (msg) valid = false;
      });
    } else if (target === 3) {
      if (!files.akta || !files.kk) {
        setUploadError(
          'Mohon unggah minimal berkas wajib: Akta Kelahiran dan Kartu Keluarga (KK), atau klik tombol "Gunakan Contoh Berkas".'
        );
        valid = false;
      } else {
        setUploadError('');
      }
    }

    setErrors(nextErrors);
    return valid;
  };

  const goToStep = (targetStep: 1 | 2 | 3 | 4) => {
    if (targetStep > step) {
      for (let s = step; s < targetStep; s++) {
        if (!validateStepFields(s)) {
          showToast('Mohon lengkapi kolom wajib yang bertanda merah terlebih dahulu.', 'error');
          return;
        }
      }
    }
    if (targetStep === 4 && !draftRegNumber) {
      setDraftRegNumber(generateRegistrationNumber(values.unitCode));
    }
    setStep(targetStep);
  };

  const handleFileChange = (type: FileKey, file?: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast(`Ukuran file ${file.name} melebihi batas maksimal 5 MB.`, 'error');
      return;
    }
    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    const sizeText = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    const baseMeta: UploadedFileMeta = {
      name: file.name,
      size: sizeText,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    const nextFiles = { ...files, [type]: baseMeta };
    setFiles(nextFiles);
    if (nextFiles.akta && nextFiles.kk) setUploadError('');

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFiles(prev => ({ ...prev, [type]: { ...baseMeta, preview: reader.result as string } }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const fillSampleDocs = () => {
    const safeName = (values.namaSantri || 'Calon_Santri').trim().replace(/\s+/g, '_');
    setFiles({
      akta: { name: `Akta_Kelahiran_${safeName}.pdf`, size: '420 KB', timestamp: 'Baru saja' },
      kk: { name: `Kartu_Keluarga_${safeName}.pdf`, size: '510 KB', timestamp: 'Baru saja' },
      ktp: { name: `KTP_OrangTua_${safeName}.jpg`, size: '310 KB', timestamp: 'Baru saja' },
      foto: { name: `Pas_Foto_3x4_${safeName}.jpg`, size: '245 KB', timestamp: 'Baru saja' }
    });
    setUploadError('');
    showToast('Seluruh berkas persyaratan berhasil dilampirkan.', 'success');
  };

  const buildWhatsAppUrl = (rec: RegistrationRecord) => {
    const lines = [
      '*KONFIRMASI PENDAFTARAN SANTRI BARU (PSB)*',
      `*SAWA ISLAMIC SCHOOL TABALONG T.A. ${PSB_CONFIG.academicYear}*`,
      '--------------------------------------------',
      'Bismillah, Assalamu\'alaikum Warahmatullahi Wabarakatuh.',
      'Panitia PSB SAWA Islamic School, berikut kami kirimkan data pendaftaran online putra/putri kami:',
      '',
      `*No. Registrasi:* ${rec.regNumber}`,
      `*Unit Pilihan:* ${rec.unitName}`,
      `*Gelombang:* ${rec.gelombang}`,
      '',
      '*DATA CALON SANTRI*',
      `Nama Lengkap: ${rec.namaSantri}`,
      `NIK: ${rec.nikSantri}`,
      `No. KK: ${rec.noKk}`,
      `Tempat, Tgl Lahir: ${rec.tempatLahir}, ${rec.tanggalLahir}`,
      `Jenis Kelamin: ${rec.jenisKelamin}`,
      `Hafalan/Bacaan Terakhir: ${rec.hafalanTerakhir}`,
      '',
      '*DATA ORANG TUA / WALI*',
      `Nama Ayah: ${rec.namaAyah}`,
      `Nama Ibu: ${rec.namaIbu}`,
      `Pekerjaan: ${rec.pekerjaanOrtu}`,
      `No. WA Aktif: ${rec.noWa}`,
      `Alamat Domisili: ${rec.alamatDomisili}, Kec. ${rec.kecamatan}, Tabalong`,
      rec.skemaBeasiswa ? 'Pengajuan Keringanan/Beasiswa: Ya' : null,
      '',
      'Mohon informasi jadwal observasi & langkah administrasi selanjutnya. Jazakumullahu Khairan.'
    ].filter(Boolean);
    return `https://wa.me/${PSB_CONFIG.whatsappPanitia}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreement) {
      setAgreementError('Mohon centang pernyataan komitmen di atas.');
      showToast('Mohon centang pernyataan komitmen wali santri terlebih dahulu.', 'error');
      return;
    }
    setAgreementError('');
    setSubmitting(true);

    const reg = draftRegNumber || generateRegistrationNumber(values.unitCode);
    const unitInfo = UNITS[values.unitCode];

    try {
      const saved = await createRegistration({
        regNumber: reg,
        unitCode: values.unitCode,
        unitName: unitInfo.name,
        gelombang: values.gelombang,
        namaSantri: values.namaSantri.trim(),
        nikSantri: values.nikSantri.trim(),
        noKk: values.noKk.trim(),
        tempatLahir: values.tempatLahir.trim(),
        tanggalLahir: values.tanggalLahir,
        jenisKelamin: values.jenisKelamin,
        hafalanTerakhir: values.hafalanTerakhir,
        asalSekolah: values.asalSekolah.trim() || '-',
        namaAyah: values.namaAyah.trim(),
        namaIbu: values.namaIbu.trim(),
        pekerjaanOrtu: values.pekerjaanOrtu.trim(),
        noWa: values.noWa.trim(),
        kecamatan: values.kecamatan,
        alamatDomisili: values.alamatDomisili.trim(),
        skemaBeasiswa: values.skemaBeasiswa,
        files
      });
      clearDraft();
      setSubmittedRecord(saved);
    } catch {
      showToast('Terjadi kendala penyimpanan, silakan kirim konfirmasi via WhatsApp.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    clearDraft();
    setValues({ ...INITIAL_VALUES, unitCode: selectedUnit });
    setFiles({ akta: null, kk: null, ktp: null, foto: null });
    setErrors({});
    setUploadError('');
    setDraftRegNumber('');
    setStep(1);
    showToast('Formulir telah dikosongkan.', 'info');
  };

  const agePreview = values.tanggalLahir ? calculateAgeOnJulyFirst(values.tanggalLahir, 2026) : null;
  const progressPct = ((step - 1) / 3) * 100;
  const regPreview = draftRegNumber || generateRegistrationNumber(values.unitCode);

  return (
    <section id="formulir-pendaftaran" className="py-20 sm:py-24 bg-[#F9F8F6] border-b border-stone-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">Formulir Resmi PSB Online 2026/2027</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#022C22]">
            Formulir Pendaftaran Santri Baru
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Isi data calon santri dalam 4 langkah ringkas. Isian tersimpan otomatis di perangkat dan terhubung ke WhatsApp Panitia PSB SAWA ISC - Yayasan Al Umm Tabalong.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
          {/* Progress Header */}
          <div className="bg-white border-b border-stone-200 px-4 sm:px-8 py-6">
            <div className="grid grid-cols-4 gap-2 text-center relative z-10">
              {([
                [1, 'Jenjang & Santri'],
                [2, 'Wali & Alamat'],
                [3, 'Upload Berkas'],
                [4, 'Rangkuman']
              ] as [1 | 2 | 3 | 4, string][]).map(([num, label]) => {
                const done = num < step;
                const current = num === step;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => goToStep(num)}
                    className="flex flex-col items-center"
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                        done
                          ? 'bg-[#064E3B] text-white'
                          : current
                          ? 'bg-[#D97706] text-white ring-4 ring-amber-100'
                          : 'bg-[#F9F8F6] text-slate-600 border border-stone-300'
                      }`}
                    >
                      {done ? '✓' : num}
                    </span>
                    <span
                      className={`text-xs mt-1.5 block ${
                        num <= step ? 'font-semibold text-[#022C22]' : 'font-medium text-slate-500'
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden mt-4">
              <div className="h-full bg-[#064E3B] transition-all duration-300" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-10">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Langkah 1 dari 4</span>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#022C22] mt-0.5">
                      Pilihan Jenjang &amp; Identitas Calon Santri
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="text-xs text-slate-500 hover:text-rose-600 font-semibold py-2 px-2"
                  >
                    Reset Form
                  </button>
                </div>

                <fieldset>
                  <legend className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2.5">
                    Pilih Jenjang Pendidikan <span className="text-rose-600">*</span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(['TAUD', 'SDIT'] as UnitCode[]).map(code => {
                      const u = UNITS[code];
                      const active = values.unitCode === code;
                      return (
                        <label key={code}>
                          <input
                            type="radio"
                            name="jenjang"
                            value={code}
                            checked={active}
                            onChange={() => {
                              setValues(prev => ({ ...prev, unitCode: code }));
                              onUnitChange(code);
                            }}
                            className="sr-only"
                          />
                          <div
                            className={`p-4 rounded-lg border-2 transition-colors h-full flex flex-col justify-between ${
                              active
                                ? 'border-[#064E3B] bg-[#F9F8F6]'
                                : 'border-stone-200 hover:border-stone-400 bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-[#D97706]">
                                {u.age}
                              </span>
                              <span
                                className={`w-5 h-5 rounded-full bg-[#064E3B] text-white flex items-center justify-center text-xs font-bold transition-opacity ${
                                  active ? 'opacity-100' : 'opacity-0'
                                }`}
                                aria-hidden="true"
                              >
                                ✓
                              </span>
                            </div>
                            <div className="mt-2">
                              <p className="font-serif font-bold text-base text-[#022C22]">{u.name}</p>
                              <p className="text-xs text-slate-600 mt-0.5">{u.tagline}</p>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="gelombang" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Gelombang Pendaftaran <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="gelombang"
                      value={values.gelombang}
                      onChange={e => updateField('gelombang', e.target.value)}
                      className="input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="Gelombang 1 (Prioritas)">Gelombang 1 (Prioritas)</option>
                      <option value="Gelombang 2 (Reguler)">Gelombang 2 (Reguler)</option>
                      <option value="Pindahan / Mutasi">Jalur Pindahan / Mutasi</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="namaSantri" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Nama Lengkap Calon Santri (Sesuai Akta) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="namaSantri"
                      type="text"
                      value={values.namaSantri}
                      onChange={e => updateField('namaSantri', e.target.value)}
                      placeholder="Nama lengkap calon santri"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.namaSantri ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.namaSantri && <p className="text-xs text-rose-600 mt-1">{errors.namaSantri}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="nikSantri" className="text-xs sm:text-sm font-bold text-slate-700">
                        NIK Calon Santri <span className="text-rose-600">*</span>
                      </label>
                      <span
                        className={`text-xs ${
                          values.nikSantri.length === 16 ? 'font-semibold text-teal-700' : 'text-slate-500'
                        }`}
                      >
                        {values.nikSantri.length}/16 digit
                      </span>
                    </div>
                    <input
                      id="nikSantri"
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      value={values.nikSantri}
                      onChange={e => updateField('nikSantri', e.target.value)}
                      placeholder="16 digit NIK pada Kartu Keluarga"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm font-mono ${
                        errors.nikSantri ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.nikSantri && <p className="text-xs text-rose-600 mt-1">{errors.nikSantri}</p>}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="noKk" className="text-xs sm:text-sm font-bold text-slate-700">
                        Nomor Kartu Keluarga (KK) <span className="text-rose-600">*</span>
                      </label>
                      <span
                        className={`text-xs ${
                          values.noKk.length === 16 ? 'font-semibold text-teal-700' : 'text-slate-500'
                        }`}
                      >
                        {values.noKk.length}/16 digit
                      </span>
                    </div>
                    <input
                      id="noKk"
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      value={values.noKk}
                      onChange={e => updateField('noKk', e.target.value)}
                      placeholder="16 digit Nomor KK"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm font-mono ${
                        errors.noKk ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.noKk && <p className="text-xs text-rose-600 mt-1">{errors.noKk}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="tempatLahir" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Tempat Lahir <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="tempatLahir"
                      type="text"
                      value={values.tempatLahir}
                      onChange={e => updateField('tempatLahir', e.target.value)}
                      placeholder="Kota / Kabupaten lahir"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.tempatLahir ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.tempatLahir && <p className="text-xs text-rose-600 mt-1">{errors.tempatLahir}</p>}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="tanggalLahir" className="text-xs sm:text-sm font-bold text-slate-700">
                        Tanggal Lahir <span className="text-rose-600">*</span>
                      </label>
                      {agePreview && agePreview.years >= 0 && (
                        <span className="text-[11px] font-semibold text-[#064E3B] bg-emerald-50 px-2 py-0.5 rounded">
                          {agePreview.years} thn {agePreview.months} bln
                        </span>
                      )}
                    </div>
                    <input
                      id="tanggalLahir"
                      type="date"
                      value={values.tanggalLahir}
                      onChange={e => updateField('tanggalLahir', e.target.value)}
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.tanggalLahir ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.tanggalLahir && <p className="text-xs text-rose-600 mt-1">{errors.tanggalLahir}</p>}
                  </div>

                  <div>
                    <label htmlFor="jenisKelamin" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Jenis Kelamin <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="jenisKelamin"
                      value={values.jenisKelamin}
                      onChange={e => updateField('jenisKelamin', e.target.value)}
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm bg-white ${
                        errors.jenisKelamin ? 'input-error' : 'border-slate-300'
                      }`}
                    >
                      <option value="">-- Pilih --</option>
                      <option value="Laki-laki (Ikhwan)">Laki-laki (Ikhwan)</option>
                      <option value="Perempuan (Akhwat)">Perempuan (Akhwat)</option>
                    </select>
                    {errors.jenisKelamin && <p className="text-xs text-rose-600 mt-1">{errors.jenisKelamin}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="hafalanTerakhir" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Capaian Bacaan / Hafalan Terakhir <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="hafalanTerakhir"
                      value={values.hafalanTerakhir}
                      onChange={e => updateField('hafalanTerakhir', e.target.value)}
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm bg-white ${
                        errors.hafalanTerakhir ? 'input-error' : 'border-slate-300'
                      }`}
                    >
                      <option value="">-- Pilih Kemampuan Saat Ini --</option>
                      <option value="Belum Mengenal Huruf Hijaiyah (Pemula)">Belum Mengenal Huruf Hijaiyah (Pemula)</option>
                      <option value="Iqra Jilid 1 - 3 (Hafal Surat Pendek)">Iqra Jilid 1 - 3 (Hafal Surat Pendek)</option>
                      <option value="Iqra Jilid 4 - 6 (Proses Juz 30)">Iqra Jilid 4 - 6 (Proses Juz 30)</option>
                      <option value="Lancar Al-Qur'an & Hafal Juz 30 (Juz Amma)">Lancar Al-Qur&apos;an &amp; Hafal Juz 30 (Juz &apos;Amma)</option>
                      <option value="Hafal 1 - 3 Juz Al-Qur'an">Hafal 1 - 3 Juz Al-Qur&apos;an</option>
                      <option value="Hafal Lebih dari 3 Juz Al-Qur'an">Hafal Lebih dari 3 Juz Al-Qur&apos;an</option>
                    </select>
                    {errors.hafalanTerakhir && <p className="text-xs text-rose-600 mt-1">{errors.hafalanTerakhir}</p>}
                  </div>

                  <div>
                    <label htmlFor="asalSekolah" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Asal PAUD / TK / Sekolah Sebelumnya <span className="text-slate-500 font-normal">(Opsional)</span>
                    </label>
                    <input
                      id="asalSekolah"
                      type="text"
                      value={values.asalSekolah}
                      onChange={e => updateField('asalSekolah', e.target.value)}
                      placeholder="Kosongkan jika belum pernah bersekolah"
                      className="input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-200 flex justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold text-sm transition-colors w-full sm:w-auto"
                  >
                    <span>Lanjut ke Data Orang Tua</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="border-b border-stone-200 pb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Langkah 2 dari 4</span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#022C22] mt-0.5">
                    Data Orang Tua / Wali &amp; Domisili Tabalong
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="namaAyah" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Nama Lengkap Ayah / Wali <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="namaAyah"
                      type="text"
                      value={values.namaAyah}
                      onChange={e => updateField('namaAyah', e.target.value)}
                      placeholder="Nama lengkap Ayah kandung/wali"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.namaAyah ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.namaAyah && <p className="text-xs text-rose-600 mt-1">{errors.namaAyah}</p>}
                  </div>

                  <div>
                    <label htmlFor="namaIbu" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Nama Lengkap Ibu Kandung <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="namaIbu"
                      type="text"
                      value={values.namaIbu}
                      onChange={e => updateField('namaIbu', e.target.value)}
                      placeholder="Nama lengkap Ibu kandung"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.namaIbu ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.namaIbu && <p className="text-xs text-rose-600 mt-1">{errors.namaIbu}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pekerjaanOrtu" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Pekerjaan Orang Tua <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="pekerjaanOrtu"
                      type="text"
                      value={values.pekerjaanOrtu}
                      onChange={e => updateField('pekerjaanOrtu', e.target.value)}
                      placeholder="Karyawan, Wiraswasta, ASN, Guru, dll."
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.pekerjaanOrtu ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.pekerjaanOrtu && <p className="text-xs text-rose-600 mt-1">{errors.pekerjaanOrtu}</p>}
                  </div>

                  <div>
                    <label htmlFor="noWa" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Nomor WhatsApp Aktif (Hanya Angka) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="noWa"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={values.noWa}
                      onChange={e => updateField('noWa', e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm font-mono ${
                        errors.noWa ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.noWa && <p className="text-xs text-rose-600 mt-1">{errors.noWa}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="kecamatan" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Kecamatan Domisili <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="kecamatan"
                      value={values.kecamatan}
                      onChange={e => updateField('kecamatan', e.target.value)}
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm bg-white ${
                        errors.kecamatan ? 'input-error' : 'border-slate-300'
                      }`}
                    >
                      <option value="">-- Pilih Kecamatan --</option>
                      <option value="Murung Pudak">Kec. Murung Pudak</option>
                      <option value="Tanjung">Kec. Tanjung</option>
                      <option value="Tanta">Kec. Tanta</option>
                      <option value="Kelua">Kec. Kelua</option>
                      <option value="Haruai">Kec. Haruai</option>
                      <option value="Banua Lawas">Kec. Banua Lawas</option>
                      <option value="Muara Uya">Kec. Muara Uya</option>
                      <option value="Upau / Bintang Ara / Jaro">Upau / Bintang Ara / Jaro</option>
                      <option value="Luar Kab. Tabalong">Luar Kabupaten Tabalong</option>
                    </select>
                    {errors.kecamatan && <p className="text-xs text-rose-600 mt-1">{errors.kecamatan}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="alamatDomisili" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      Alamat Lengkap Domisili Saat Ini <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="alamatDomisili"
                      type="text"
                      value={values.alamatDomisili}
                      onChange={e => updateField('alamatDomisili', e.target.value)}
                      placeholder="Nama Jalan / Komplek, RT/RW, Kelurahan/Desa"
                      className={`input-field w-full px-3.5 py-3 min-h-[44px] rounded-xl border text-sm ${
                        errors.alamatDomisili ? 'input-error' : 'border-slate-300'
                      }`}
                    />
                    {errors.alamatDomisili && <p className="text-xs text-rose-600 mt-1">{errors.alamatDomisili}</p>}
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#F9F8F6] border border-stone-200">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={values.skemaBeasiswa}
                      onChange={e => setValues(prev => ({ ...prev, skemaBeasiswa: e.target.checked }))}
                      className="mt-1 w-4 h-4 rounded text-[#064E3B]"
                    />
                    <span className="text-xs sm:text-sm text-slate-800">
                      <strong>Ajukan Skema Keringanan Infaq / Cicilan / Beasiswa Yatim &amp; Dhuafa</strong>
                      <span className="block text-xs text-slate-600 mt-0.5">
                        Centang jika Bapak/Ibu ingin berkonsultasi mengenai keringanan biaya masuk saat sesi wawancara.
                      </span>
                    </span>
                  </label>
                </div>

                <div className="pt-4 border-t border-stone-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-stone-300 text-slate-700 hover:bg-stone-50 font-semibold text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold text-sm"
                  >
                    <span>Lanjut ke Upload Berkas</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Langkah 3 dari 4</span>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#022C22] mt-0.5">Unggah Berkas Persyaratan</h3>
                  </div>
                  <button
                    type="button"
                    onClick={fillSampleDocs}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#F9F8F6] hover:bg-stone-100 text-slate-800 border border-stone-300 text-xs font-semibold transition-colors"
                  >
                    Gunakan Contoh Berkas (Simulasi)
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600">
                  Unggah foto atau scan dokumen dari perangkat Anda. Minimal lampirkan <strong>Akta Kelahiran</strong> dan{' '}
                  <strong>Kartu Keluarga (KK)</strong>.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {([
                    ['akta', '1. Akta Kelahiran Santri', true, '.jpg,.jpeg,.png,.pdf'],
                    ['kk', '2. Kartu Keluarga (KK)', true, '.jpg,.jpeg,.png,.pdf'],
                    ['ktp', '3. KTP Orang Tua / Wali', false, '.jpg,.jpeg,.png,.pdf'],
                    ['foto', '4. Pas Foto Santri 3x4', false, '.jpg,.jpeg,.png']
                  ] as [FileKey, string, boolean, string][]).map(([key, label, req, accept]) => {
                    const f = files[key];
                    return (
                      <label
                        key={key}
                        htmlFor={`file-${key}`}
                        className={`upload-zone p-4 rounded-2xl border-2 border-dashed border-slate-300 text-center block ${
                          f ? 'uploaded' : ''
                        }`}
                      >
                        <input
                          id={`file-${key}`}
                          type="file"
                          accept={accept}
                          className="hidden"
                          onChange={e => handleFileChange(key, e.target.files?.[0])}
                        />
                        <p className="text-sm font-bold text-slate-900">
                          {label} {req ? <span className="text-rose-600">*</span> : <span className="text-slate-500 font-normal text-xs">(Opsional)</span>}
                        </p>
                        {f ? (
                          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-emerald-200 mt-2 text-left">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {f.preview && (
                                <img
                                  loading="lazy"
                                  src={f.preview}
                                  alt={`Pratinjau ${f.name}`}
                                  className="w-10 h-10 rounded-lg object-cover border border-[#E7E1D8] shrink-0"
                                />
                              )}
                              <div className="truncate">
                                <p className="text-xs font-bold text-[#1E293B] truncate">{f.name}</p>
                                <p className="text-[11px] text-[#065F46]">{f.size} • Siap dikirim</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={e => {
                                e.preventDefault();
                                setFiles(prev => ({ ...prev, [key]: null }));
                              }}
                              className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 shrink-0"
                            >
                              Hapus
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 mt-1">Klik untuk pilih file (maks. 5MB)</p>
                        )}
                      </label>
                    );
                  })}
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-700 font-semibold bg-rose-50 border border-rose-200 p-3 rounded-xl" role="alert">
                    {uploadError}
                  </p>
                )}

                <div className="pt-4 border-t border-stone-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-stone-300 text-slate-700 hover:bg-stone-50 font-semibold text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold text-sm"
                  >
                    <span>Tinjau &amp; Konfirmasi Data</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="border-b border-stone-200 pb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">Langkah 4 dari 4</span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#022C22] mt-0.5">
                    Rangkuman Data &amp; Konfirmasi Pendaftaran
                  </h3>
                </div>

                <div className="bg-[#022C22] text-white p-5 rounded-lg flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-emerald-200 block">Nomor Pra-Registrasi</span>
                    <span className="text-lg font-bold tracking-wide text-amber-300 font-mono">{regPreview}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-emerald-200 block">Unit Pendidikan Pilihan</span>
                    <span className="text-sm font-semibold">{UNITS[values.unitCode].name}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="bg-[#F9F8F6] p-5 rounded-lg border border-stone-200">
                    <h4 className="font-semibold text-[#022C22] mb-3 pb-2 border-b border-stone-200 flex items-center justify-between">
                      <span>A. Data Calon Santri</span>
                      <button type="button" onClick={() => setStep(1)} className="text-xs text-[#D97706] hover:underline font-semibold">
                        Ubah
                      </button>
                    </h4>
                    <dl className="space-y-1.5 text-xs sm:text-sm">
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Gelombang:</dt><dd className="font-semibold text-slate-800 text-right">{values.gelombang}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Nama Lengkap:</dt><dd className="font-bold text-slate-900 text-right">{values.namaSantri}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">NIK / No. KK:</dt><dd className="font-mono text-slate-800 text-right">{values.nikSantri} / {values.noKk}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Tempat, Tgl Lahir:</dt><dd className="font-semibold text-slate-800 text-right">{values.tempatLahir}, {values.tanggalLahir}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Jenis Kelamin:</dt><dd className="font-semibold text-slate-800 text-right">{values.jenisKelamin}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Capaian Hafalan:</dt><dd className="font-semibold text-[#064E3B] text-right">{values.hafalanTerakhir}</dd></div>
                    </dl>
                  </div>

                  <div className="bg-[#F9F8F6] p-5 rounded-lg border border-stone-200">
                    <h4 className="font-semibold text-[#022C22] mb-3 pb-2 border-b border-stone-200 flex items-center justify-between">
                      <span>B. Data Orang Tua &amp; Berkas</span>
                      <button type="button" onClick={() => setStep(2)} className="text-xs text-[#D97706] hover:underline font-semibold">
                        Ubah
                      </button>
                    </h4>
                    <dl className="space-y-1.5 text-xs sm:text-sm">
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Nama Ayah:</dt><dd className="font-semibold text-slate-800 text-right">{values.namaAyah}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Nama Ibu:</dt><dd className="font-semibold text-slate-800 text-right">{values.namaIbu}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">No. WhatsApp:</dt><dd className="font-bold text-[#064E3B] text-right">{values.noWa}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Domisili:</dt><dd className="font-semibold text-slate-800 text-right">{values.alamatDomisili}, Kec. {values.kecamatan}</dd></div>
                      <div className="pt-2 mt-2 border-t border-stone-200">
                        <dt className="text-slate-500 text-xs mb-1">Berkas Terlampir:</dt>
                        <dd className="text-xs font-medium text-[#064E3B] space-y-0.5">
                          <div>{files.akta ? `✓ Akta (${files.akta.name})` : 'Akta belum diunggah'}</div>
                          <div>{files.kk ? `✓ KK (${files.kk.name})` : 'KK belum diunggah'}</div>
                          <div>{files.ktp ? `✓ KTP Ortu (${files.ktp.name})` : 'KTP Ortu (Menyusul saat wawancara)'}</div>
                          <div>{files.foto ? `✓ Pas Foto (${files.foto.name})` : 'Pas Foto (Menyusul saat wawancara)'}</div>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#F9F8F6] border border-stone-200">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={agreement}
                      onChange={e => setAgreement(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded text-[#064E3B]"
                    />
                    <span className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      Bismillah, saya menyatakan bahwa data yang diisikan di atas adalah benar, dan kami selaku Orang Tua / Wali siap bekerja sama dengan <strong>SAWA ISC - Yayasan Al Umm Tabalong</strong> dalam mendidik adab, aqidah, dan hafalan Al-Qur&apos;an putra/putri kami.
                    </span>
                  </label>
                  {agreementError && <p className="text-xs text-rose-600 font-semibold mt-1.5">{agreementError}</p>}
                </div>

                <div className="pt-4 border-t border-stone-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-stone-300 text-slate-700 hover:bg-stone-50 font-semibold text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[48px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-base transition-colors"
                  >
                    <Send className="w-5 h-5" aria-hidden="true" />
                    <span>{submitting ? 'Memproses Pendaftaran...' : 'Kirim Pendaftaran & Konfirmasi WA'}</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Success Modal */}
      {submittedRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#022C22]/80 p-4 backdrop-blur-xs max-sm:backdrop-blur-none"
        >
          <div className="bg-white rounded-lg max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 text-center space-y-5 relative">
            <button
              type="button"
              onClick={() => setSubmittedRecord(null)}
              aria-label="Tutup jendela konfirmasi"
              className="absolute top-4 right-4 p-2 min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 flex items-center justify-center"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Alhamdulillah, Data Terkirim
              </span>
              <h3 id="success-modal-title" className="font-serif text-xl sm:text-2xl font-bold text-[#022C22] mt-1">
                Formulir Pendaftaran Berhasil Disimpan
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Data pendaftaran ananda <strong className="text-slate-900">{submittedRecord.namaSantri}</strong> pada unit{' '}
                <strong className="text-[#064E3B]">{submittedRecord.unitName}</strong> telah tercatat.
              </p>
            </div>

            <div className="bg-[#022C22] text-white p-4 rounded-lg">
              <span className="text-[11px] uppercase tracking-widest text-emerald-200 block">Nomor Registrasi PSB Anda</span>
              <span className="text-xl sm:text-2xl font-bold text-amber-300 font-mono tracking-wider block mt-0.5">
                {submittedRecord.regNumber}
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <a
                href={buildWhatsAppUrl(submittedRecord)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[46px] rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-base transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Kirim Konfirmasi ke WhatsApp Panitia</span>
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Link
                  href={`/pembayaran?reg=${encodeURIComponent(submittedRecord.regNumber)}`}
                  className="inline-flex items-center justify-center px-3 py-2.5 min-h-[44px] rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold text-xs"
                >
                  Bayar Formulir
                </Link>
                <Link
                  href={`/status?reg=${encodeURIComponent(submittedRecord.regNumber)}`}
                  className="inline-flex items-center justify-center px-3 py-2.5 min-h-[44px] rounded-lg bg-[#F9F8F6] hover:bg-stone-100 border border-stone-200 text-[#022C22] font-semibold text-xs"
                >
                  Lacak Status
                </Link>
                <Link
                  href={`/kartu?reg=${encodeURIComponent(submittedRecord.regNumber)}`}
                  target="_blank"
                  className="inline-flex items-center justify-center px-3 py-2.5 min-h-[44px] rounded-lg border border-stone-300 hover:bg-stone-50 text-slate-700 font-semibold text-xs"
                >
                  Cetak Kartu
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
