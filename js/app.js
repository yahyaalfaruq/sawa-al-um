/**
 * ============================================================================
 * PORTAL PSB ONLINE - YAYASAN AL-UMM TABALONG
 * Main Application Script (Multi-Step Form, Real-Time Validation,
 * Fee Calculator, Age Checker, Brochure Generator & Backend Adapter)
 * ============================================================================
 */

const PSB_CONFIG = {
  institutionName: 'Yayasan Al-Umm Tabalong',
  academicYear: '2026/2027',
  address: 'Jl. Ir. PHM. Noor, Gunung Batu, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan',
  // Nomor WhatsApp Panitia PSB (Format Internasional tanpa +)
  whatsappPanitia: '6281251002026',
  whatsappDisplay: '0812-5100-2026',
  // Konfigurasi Integrasi Backend (Siap dihubungkan ke Supabase / Google Sheets / Firebase)
  backend: {
    mode: 'LOCAL_AND_WA', // Pilihan: 'LOCAL_AND_WA' | 'SUPABASE' | 'GOOGLE_SHEETS' | 'CUSTOM_API'
    googleSheetsScriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
    supabaseUrl: 'https://YOUR_PROJECT.supabase.co',
    supabaseAnonKey: 'YOUR_SUPABASE_ANON_KEY',
    customApiEndpoint: '/api/v1/psb/register'
  },
  // Data Rincian Biaya per Unit Pendidikan
  feeStructure: {
    'TAUD': {
      unitCode: 'TAUD',
      unitName: 'PAUD / KB / TK Islam (TAUD Al-Umm)',
      subtitle: 'Tahfizh Anak Usia Dini (Usia 3,5 – 6 Tahun)',
      quota: '40 Santri (2 Rombel Putra & Putri)',
      ageRule: 'Minimal 4 tahun (TK-A) / 5 tahun (TK-B) per 1 Juli 2026',
      pendaftaran: 150000,
      uangGedungGel1: 1750000,
      uangGedungGel2: 2250000,
      seragamBuku: 850000,
      sppBulanan: 250000,
      benefits: [
        '4 Stel Seragam Sekolah & Olahraga Syar\'i',
        'Buku Paket Belajar, Iqra/Mushaf Juz Amma & Buku Penghubung',
        'Target Hafalan Juz 30 (Juz Amma) dengan Makhraj Shahih',
        'Pembiasaan Adab Harian, Doa Shahih & Praktik Ibadah'
      ]
    },
    'SDIT': {
      unitCode: 'SDIT',
      unitName: 'SD IT / Madrasah Ibtidaiyah Al-Umm',
      subtitle: 'Pendidikan Dasar Islam Terpadu Bermanhaj Salaf (Usia ≥ 6 Tahun)',
      quota: '56 Santri (Kelas Ikhwan & Akhwat Terpisah)',
      ageRule: 'Minimal 6 tahun per 1 Juli 2026 (Tanpa tes calistung memberatkan)',
      pendaftaran: 200000,
      uangGedungGel1: 2800000,
      uangGedungGel2: 3500000,
      seragamBuku: 1150000,
      sppBulanan: 325000,
      benefits: [
        '4 Stel Seragam Lengkap (Putih-Merah/Hijau, Pramuka, Batik, Olahraga)',
        'Modul Kurikulum Diknas + Diniyah (Aqidah, Fiqih, Siroh, Bahasa Arab)',
        'Target Lulus Hafal Minimal 3–5 Juz Mutqin',
        'Ruang Kelas Ikhwan & Akhwat Terpisah & Pembinaan Karakter'
      ]
    },
    'HALAQAH': {
      unitCode: 'HALAQAH',
      unitName: 'Program Halaqah Tahfidz Anak & Pra-Remaja',
      subtitle: 'Program Sore / Akhir Pekan Tahsin & Tahfidz Al-Qur\'an (Usia 6 – 15 Tahun)',
      quota: '60 Santri (Kelompok Pemula, Lanjutan & Takhassus)',
      ageRule: 'Usia 6 s.d. 15 tahun (SD – SMP Sederajat)',
      pendaftaran: 100000,
      uangGedungGel1: 350000,
      uangGedungGel2: 500000,
      seragamBuku: 250000,
      sppBulanan: 150000,
      benefits: [
        'Mushaf Tahfidz Standar Madinah & Buku Mutaba\'ah Harian',
        'Bimbingan Talaqqi Makharijul Huruf & Hukum Tajwid',
        'Halaqah Kecil (1 Muhaffizh/ah mendampingi 8–10 Santri)',
        'Syahadah / Sertifikat Tasmi\' per Juz bagi yang Lulus Ujian'
      ]
    }
  }
};

// ============================================================================
// DATABASE ADAPTER (Siap dihubungkan ke Supabase / Google Sheets / Firebase)
// ============================================================================
const DatabaseAdapter = {
  async saveRegistration(payload) {
    // 1. Simpan ke PSBStore bersama (agar langsung terhubung ke status, akun, pembayaran, kartu, pengumuman & admin)
    if (window.PSBStore) {
      await window.PSBStore.createRegistration(payload);
      sessionStorage.setItem(window.PSBStore.KEYS.session, payload.regNumber);
    } else {
      const history = JSON.parse(localStorage.getItem('psb_alumm_submissions') || '[]');
      history.unshift(payload);
      localStorage.setItem('psb_alumm_submissions', JSON.stringify(history));
    }

    // 2. Jika mode backend diaktifkan oleh developer:
    if (PSB_CONFIG.backend.mode === 'GOOGLE_SHEETS') {
      const response = await fetch(PSB_CONFIG.backend.googleSheetsScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return { ok: true, provider: 'GOOGLE_SHEETS', response };
    }

    if (PSB_CONFIG.backend.mode === 'SUPABASE') {
      const response = await fetch(`${PSB_CONFIG.backend.supabaseUrl}/rest/v1/psb_registrations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': PSB_CONFIG.backend.supabaseAnonKey,
          'Authorization': `Bearer ${PSB_CONFIG.backend.supabaseAnonKey}`
        },
        body: JSON.stringify(payload)
      });
      return { ok: response.ok, provider: 'SUPABASE' };
    }

    // Default simulasi latensi jaringan agar UX terasa responsif & nyata
    await new Promise(resolve => setTimeout(resolve, 650));
    return { ok: true, provider: 'LOCAL_STORAGE' };
  }
};

// ============================================================================
// STATE MANAGEMENT
// ============================================================================
const appState = {
  currentStep: 1,
  totalSteps: 4,
  selectedFeeUnit: 'TAUD',
  selectedFeeWave: 1,
  uploadedFiles: {
    akta: null,
    kk: null,
    ktp: null,
    foto: null
  },
  lastSubmittedData: null
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

function calculateAgeOnJulyFirst(birthDateString, targetYear = 2026) {
  if (!birthDateString) return null;
  const birth = new Date(birthDateString);
  if (isNaN(birth.getTime())) return null;

  const julyFirst = new Date(targetYear, 6, 1); // Bulan 6 = Juli (0-indexed)
  let years = julyFirst.getFullYear() - birth.getFullYear();
  let months = julyFirst.getMonth() - birth.getMonth();

  if (julyFirst.getDate() < birth.getDate()) {
    months--;
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return { years, months, totalMonths: years * 12 + months };
}

function generateRegistrationNumber(unitCode) {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `PSB-ALUMM-${unitCode}-${randomDigits}`;
}

// ============================================================================
// INITIALIZATION
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  initMobileMenu();
  initFeeTabs();
  initAgeCalculatorWidget();
  initMultiStepForm();
  initFileUploads();
  initFaqAccordion();
  initGalleryLightbox();
  loadDraftFromStorage();

  // Preselect unit jika dikirim dari halaman unit.html (?unit=TAUD/SDIT/HALAQAH)
  const unitParam = new URLSearchParams(window.location.search).get('unit')?.toUpperCase();
  if (unitParam && ['TAUD', 'SDIT', 'HALAQAH'].includes(unitParam)) {
    const radio = document.querySelector(`input[name="jenjang"][value="${unitParam}"]`);
    if (radio) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change'));
    }
  }
});

// ============================================================================
// 1. MOBILE MENU & NAVIGATION
// ============================================================================
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
    });
  });
}

// Helper untuk tombol "Daftar Unit Ini" dari kartu jenjang/biaya
window.selectUnitAndScroll = function(unitCode) {
  const radio = document.querySelector(`input[name="jenjang"][value="${unitCode}"]`);
  if (radio) {
    radio.checked = true;
    radio.dispatchEvent(new Event('change'));
  }
  const formSection = document.getElementById('formulir-pendaftaran');
  if (formSection) {
    formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

// ============================================================================
// 2. ESTIMASI RINCIAN BIAYA INTERAKTIF
// ============================================================================
function initFeeTabs() {
  renderFeeDetails();
}

window.switchFeeUnit = function(unitCode) {
  appState.selectedFeeUnit = unitCode;
  document.querySelectorAll('.fee-unit-tab').forEach(btn => {
    const isSelected = btn.getAttribute('data-unit') === unitCode;
    if (isSelected) {
      btn.className = 'fee-unit-tab px-4 py-2.5 rounded-xl font-semibold text-sm transition-all bg-[#065F46] text-white shadow-md';
    } else {
      btn.className = 'fee-unit-tab px-4 py-2.5 rounded-xl font-semibold text-sm transition-all bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200';
    }
  });
  renderFeeDetails();
};

window.switchFeeWave = function(waveNumber) {
  appState.selectedFeeWave = waveNumber;
  document.querySelectorAll('.fee-wave-btn').forEach(btn => {
    const isSelected = Number(btn.getAttribute('data-wave')) === waveNumber;
    if (isSelected) {
      btn.className = 'fee-wave-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-amber-500 text-white shadow-sm';
    } else {
      btn.className = 'fee-wave-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 hover:text-slate-900';
    }
  });
  renderFeeDetails();
};

function renderFeeDetails() {
  const data = PSB_CONFIG.feeStructure[appState.selectedFeeUnit];
  if (!data) return;

  const isWave1 = appState.selectedFeeWave === 1;
  const infaqGedung = isWave1 ? data.uangGedungGel1 : data.uangGedungGel2;
  const hemat = data.uangGedungGel2 - data.uangGedungGel1;
  const totalMasuk = data.pendaftaran + infaqGedung + data.seragamBuku + data.sppBulanan;

  const titleEl = document.getElementById('fee-unit-title');
  const subtitleEl = document.getElementById('fee-unit-subtitle');
  const quotaEl = document.getElementById('fee-unit-quota');
  const pendaftaranEl = document.getElementById('fee-pendaftaran');
  const gedungEl = document.getElementById('fee-gedung');
  const gedungBadgeEl = document.getElementById('fee-gedung-badge');
  const seragamEl = document.getElementById('fee-seragam');
  const sppEl = document.getElementById('fee-spp');
  const totalEl = document.getElementById('fee-total');
  const benefitsListEl = document.getElementById('fee-benefits-list');
  const ctaBtnEl = document.getElementById('fee-cta-btn');

  if (titleEl) titleEl.textContent = data.unitName;
  if (subtitleEl) subtitleEl.textContent = data.subtitle;
  if (quotaEl) quotaEl.textContent = data.quota;
  if (pendaftaranEl) pendaftaranEl.textContent = formatRupiah(data.pendaftaran);
  if (gedungEl) gedungEl.textContent = formatRupiah(infaqGedung);
  if (gedungBadgeEl) {
    gedungBadgeEl.innerHTML = isWave1
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Hemat ${formatRupiah(hemat)} (Gelombang 1)</span>`
      : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">Tarif Normal Gelombang 2</span>`;
  }
  if (seragamEl) seragamEl.textContent = formatRupiah(data.seragamBuku);
  if (sppEl) sppEl.textContent = `${formatRupiah(data.sppBulanan)} / bln`;
  if (totalEl) totalEl.textContent = formatRupiah(totalMasuk);

  if (benefitsListEl) {
    benefitsListEl.innerHTML = data.benefits
      .map(item => `
        <li class="flex items-start gap-2.5 text-sm text-slate-700">
          <span class="w-5 h-5 rounded-full bg-emerald-100 text-[#065F46] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">✓</span>
          <span>${item}</span>
        </li>
      `)
      .join('');
  }

  if (ctaBtnEl) {
    ctaBtnEl.setAttribute('onclick', `selectUnitAndScroll('${data.unitCode}')`);
    ctaBtnEl.textContent = `Daftar ${data.unitName} Sekarang`;
  }
}

// ============================================================================
// 3. KALKULATOR CEK KELAYAKAN USIA PER 1 JULI
// ============================================================================
function initAgeCalculatorWidget() {
  const input = document.getElementById('age-calc-input');
  const resultBox = document.getElementById('age-calc-result');
  if (!input || !resultBox) return;

  input.addEventListener('change', () => {
    const age = calculateAgeOnJulyFirst(input.value, 2026);
    if (!age || age.totalMonths < 0) {
      resultBox.classList.add('hidden');
      return;
    }

    resultBox.classList.remove('hidden');
    let recommendation = '';
    let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';

    if (age.years >= 6) {
      recommendation = 'Memenuhi syarat masuk <strong>SD IT / MI Al-Umm</strong> maupun <strong>Program Halaqah Tahfidz</strong>.';
    } else if (age.years >= 4) {
      recommendation = 'Memenuhi syarat masuk <strong>TK Islam (TAUD Al-Umm)</strong> Kelompok A/B.';
    } else if (age.years >= 3) {
      recommendation = 'Memenuhi syarat masuk <strong>Kelompok Bermain (KB / PAUD TAUD Al-Umm)</strong>.';
      badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
    } else {
      recommendation = 'Usia ananda belum mencapai 3 tahun per 1 Juli 2026. Silakan konsultasi dengan Panitia PSB.';
      badgeClass = 'bg-rose-100 text-rose-800 border-rose-300';
    }

    resultBox.className = `mt-3 p-3.5 rounded-xl border text-xs sm:text-sm ${badgeClass}`;
    resultBox.innerHTML = `
      <div class="font-bold mb-1">Usia per 1 Juli 2026: ${age.years} Tahun ${age.months} Bulan</div>
      <div>${recommendation}</div>
    `;
  });
}

// ============================================================================
// 4. REAL-TIME VALIDATION & MULTI-STEP FORM
// ============================================================================
const validators = {
  jenjang: (val) => val ? '' : 'Silakan pilih unit pendidikan yang dituju.',
  gelombang: (val) => val ? '' : 'Pilih gelombang pendaftaran.',
  namaSantri: (val) => {
    if (!val || val.trim().length < 3) return 'Nama lengkap calon santri wajib diisi (minimal 3 huruf).';
    return '';
  },
  nikSantri: (val) => {
    const clean = (val || '').replace(/\D/g, '');
    if (!clean) return 'NIK calon santri wajib diisi.';
    if (clean.length !== 16) return `NIK harus terdiri dari 16 digit angka (saat ini: ${clean.length} digit).`;
    return '';
  },
  noKk: (val) => {
    const clean = (val || '').replace(/\D/g, '');
    if (!clean) return 'Nomor Kartu Keluarga (KK) wajib diisi.';
    if (clean.length !== 16) return `Nomor KK harus 16 digit angka (saat ini: ${clean.length} digit).`;
    return '';
  },
  tempatLahir: (val) => (!val || val.trim().length < 2) ? 'Tempat lahir wajib diisi.' : '',
  tanggalLahir: (val) => {
    if (!val) return 'Tanggal lahir calon santri wajib diisi.';
    const age = calculateAgeOnJulyFirst(val, 2026);
    if (!age || age.years < 2 || age.years > 18) {
      return 'Mohon periksa kembali tanggal lahir calon santri (rentang usia 3–16 tahun).';
    }
    return '';
  },
  jenisKelamin: (val) => val ? '' : 'Pilih jenis kelamin calon santri.',
  hafalanTerakhir: (val) => val ? '' : 'Pilih capaian bacaan / hafalan terakhir santri.',
  namaAyah: (val) => (!val || val.trim().length < 3) ? 'Nama lengkap Ayah / Wali wajib diisi.' : '',
  namaIbu: (val) => (!val || val.trim().length < 3) ? 'Nama lengkap Ibu kandung wajib diisi.' : '',
  pekerjaanOrtu: (val) => (!val || val.trim().length < 2) ? 'Pekerjaan orang tua wajib diisi.' : '',
  noWa: (val) => {
    const clean = (val || '').replace(/\D/g, '');
    if (!clean) return 'Nomor WhatsApp aktif wajib diisi (hanya angka).';
    if (!/^(08|628)\d{8,12}$/.test(clean)) {
      return 'Format nomor WhatsApp harus diawali 08xx atau 628xx (10–14 digit angka).';
    }
    return '';
  },
  kecamatan: (val) => val ? '' : 'Pilih kecamatan domisili di Tabalong / sekitarnya.',
  alamatDomisili: (val) => (!val || val.trim().length < 8) ? 'Alamat lengkap domisili (Jalan/RT/Kelurahan) wajib diisi.' : ''
};

function validateSingleField(fieldId) {
  const el = document.getElementById(fieldId);
  if (!el) return true;

  let value = el.value;

  // Sanitasi otomatis khusus input angka (NIK, KK, No. WA)
  if (['nikSantri', 'noKk', 'noWa'].includes(fieldId)) {
    const digitsOnly = value.replace(/\D/g, '');
    if (value !== digitsOnly) {
      el.value = digitsOnly;
      value = digitsOnly;
    }
  }

  // Update counter digit untuk NIK & KK
  if (fieldId === 'nikSantri' || fieldId === 'noKk') {
    const counterEl = document.getElementById(`${fieldId}-counter`);
    if (counterEl) {
      counterEl.textContent = `${value.length}/16 digit`;
      counterEl.className = value.length === 16
        ? 'text-xs font-semibold text-emerald-600'
        : 'text-xs text-slate-400';
    }
  }

  // Update info usia otomatis saat tanggal lahir diubah
  if (fieldId === 'tanggalLahir' && value) {
    const ageBadge = document.getElementById('form-age-badge');
    const age = calculateAgeOnJulyFirst(value, 2026);
    if (ageBadge && age && age.years >= 0) {
      ageBadge.textContent = `Usia per 1 Juli 2026: ${age.years} thn ${age.months} bln`;
      ageBadge.classList.remove('hidden');
    }
  }

  const validatorFn = validators[fieldId];
  if (!validatorFn) return true;

  const errorMessage = validatorFn(value);
  const errorEl = document.getElementById(`err-${fieldId}`);

  if (errorMessage) {
    el.classList.add('input-error');
    el.classList.remove('input-valid');
    if (errorEl) {
      errorEl.textContent = errorMessage;
      errorEl.classList.remove('hidden');
    }
    return false;
  } else {
    el.classList.remove('input-error');
    el.classList.add('input-valid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
    return true;
  }
}

function validateStep(stepNumber) {
  let isValid = true;

  if (stepNumber === 1) {
    const jenjangChecked = document.querySelector('input[name="jenjang"]:checked');
    const errJenjang = document.getElementById('err-jenjang');
    if (!jenjangChecked) {
      if (errJenjang) errJenjang.classList.remove('hidden');
      isValid = false;
    } else if (errJenjang) {
      errJenjang.classList.add('hidden');
    }

    const step1Fields = [
      'gelombang',
      'namaSantri',
      'nikSantri',
      'noKk',
      'tempatLahir',
      'tanggalLahir',
      'jenisKelamin',
      'hafalanTerakhir'
    ];
    step1Fields.forEach(id => {
      if (!validateSingleField(id)) isValid = false;
    });
  }

  if (stepNumber === 2) {
    const step2Fields = [
      'namaAyah',
      'namaIbu',
      'pekerjaanOrtu',
      'noWa',
      'kecamatan',
      'alamatDomisili'
    ];
    step2Fields.forEach(id => {
      if (!validateSingleField(id)) isValid = false;
    });
  }

  if (stepNumber === 3) {
    const errUpload = document.getElementById('err-upload-step');
    if (!appState.uploadedFiles.akta || !appState.uploadedFiles.kk) {
      if (errUpload) {
        errUpload.textContent = 'Mohon unggah minimal berkas wajib: Akta Kelahiran dan Kartu Keluarga (KK), atau klik tombol "Gunakan Contoh Berkas" untuk simulasi.';
        errUpload.classList.remove('hidden');
      }
      isValid = false;
    } else if (errUpload) {
      errUpload.classList.add('hidden');
    }
  }

  return isValid;
}

function initMultiStepForm() {
  const allValidatedIds = Object.keys(validators);
  allValidatedIds.forEach(fieldId => {
    const el = document.getElementById(fieldId);
    if (!el) return;

    el.addEventListener('input', () => {
      validateSingleField(fieldId);
      saveDraftToStorage();
    });
    el.addEventListener('blur', () => {
      validateSingleField(fieldId);
    });
  });

  document.querySelectorAll('input[name="jenjang"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const errJenjang = document.getElementById('err-jenjang');
      if (errJenjang) errJenjang.classList.add('hidden');
      saveDraftToStorage();
    });
  });

  const form = document.getElementById('psb-registration-form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
}

window.goToStep = function(targetStep) {
  if (targetStep > appState.currentStep) {
    for (let s = appState.currentStep; s < targetStep; s++) {
      if (!validateStep(s)) {
        showToast('Mohon lengkapi kolom wajib yang bertanda merah terlebih dahulu.', 'error');
        return;
      }
    }
  }

  appState.currentStep = targetStep;

  // Toggle visibilitas form-step
  for (let i = 1; i <= appState.totalSteps; i++) {
    const stepEl = document.getElementById(`step-${i}`);
    if (stepEl) {
      stepEl.classList.toggle('active', i === targetStep);
    }

    // Update indikator stepper di atas form
    const badgeEl = document.getElementById(`step-badge-${i}`);
    const labelEl = document.getElementById(`step-label-${i}`);
    if (badgeEl) {
      if (i < targetStep) {
        badgeEl.className = 'w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm bg-emerald-600 text-white shadow-sm transition-all';
        badgeEl.innerHTML = '✓';
      } else if (i === targetStep) {
        badgeEl.className = 'w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm bg-[#065F46] text-white ring-4 ring-emerald-100 shadow-md transition-all';
        badgeEl.textContent = i;
      } else {
        badgeEl.className = 'w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm bg-slate-100 text-slate-500 border border-slate-200 transition-all';
        badgeEl.textContent = i;
      }
    }
    if (labelEl) {
      labelEl.className = i <= targetStep
        ? 'text-xs font-bold text-[#065F46] mt-1.5 block'
        : 'text-xs font-medium text-slate-400 mt-1.5 block';
    }
  }

  // Update progress bar
  const progressFill = document.getElementById('step-progress-bar');
  if (progressFill) {
    const pct = ((targetStep - 1) / (appState.totalSteps - 1)) * 100;
    progressFill.style.width = `${pct}%`;
  }

  if (targetStep === 4) {
    populateConfirmationSummary();
  }

  const formCard = document.getElementById('form-card-container');
  if (formCard) {
    formCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
};

// ============================================================================
// 5. FILE PICKER & UPLOAD MOCKUP (STEP 3)
// ============================================================================
function initFileUploads() {
  const docTypes = ['akta', 'kk', 'ktp', 'foto'];

  docTypes.forEach(type => {
    const input = document.getElementById(`file-${type}`);
    const dropzone = document.getElementById(`dropzone-${type}`);
    if (!input || !dropzone) return;

    input.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFileSelected(type, e.target.files[0]);
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileSelected(type, e.dataTransfer.files[0]);
      }
    });
  });
}

function handleFileSelected(type, file) {
  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxSizeBytes) {
    showToast(`Ukuran file ${file.name} melebihi batas maksimal 5 MB.`, 'error');
    return;
  }

  const sizeKB = Math.max(1, Math.round(file.size / 1024));
  appState.uploadedFiles[type] = {
    name: file.name,
    size: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`,
    timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  };

  renderUploadZoneState(type);
  const errUpload = document.getElementById('err-upload-step');
  if (errUpload && appState.uploadedFiles.akta && appState.uploadedFiles.kk) {
    errUpload.classList.add('hidden');
  }
}

function renderUploadZoneState(type) {
  const dropzone = document.getElementById(`dropzone-${type}`);
  const statusEl = document.getElementById(`status-${type}`);
  const fileInfo = appState.uploadedFiles[type];
  if (!dropzone || !statusEl) return;

  if (fileInfo) {
    dropzone.classList.add('uploaded');
    statusEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-emerald-200 mt-2 text-left">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">✓</span>
          <div class="truncate">
            <p class="text-xs font-bold text-slate-800 truncate">${fileInfo.name}</p>
            <p class="text-[11px] text-emerald-700">${fileInfo.size} • Siap dikirim</p>
          </div>
        </div>
        <button type="button" onclick="removeUploadedFile(event, '${type}')" class="text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 rounded hover:bg-rose-50 shrink-0">
          Hapus
        </button>
      </div>
    `;
  } else {
    dropzone.classList.remove('uploaded');
    statusEl.innerHTML = `<span class="text-xs text-slate-500">Klik untuk pilih file (JPG, PNG, atau PDF maks. 5MB)</span>`;
  }
}

window.removeUploadedFile = function(event, type) {
  event.stopPropagation();
  event.preventDefault();
  appState.uploadedFiles[type] = null;
  const input = document.getElementById(`file-${type}`);
  if (input) input.value = '';
  renderUploadZoneState(type);
};

window.fillSampleDocuments = function() {
  const santriName = (document.getElementById('namaSantri')?.value || 'Calon_Santri')
    .trim()
    .replace(/\s+/g, '_');

  appState.uploadedFiles = {
    akta: { name: `Akta_Kelahiran_${santriName}.pdf`, size: '420 KB', timestamp: 'Baru saja' },
    kk: { name: `Kartu_Keluarga_${santriName}.pdf`, size: '510 KB', timestamp: 'Baru saja' },
    ktp: { name: `KTP_OrangTua_${santriName}.jpg`, size: '310 KB', timestamp: 'Baru saja' },
    foto: { name: `Pas_Foto_3x4_${santriName}.jpg`, size: '245 KB', timestamp: 'Baru saja' }
  };

  ['akta', 'kk', 'ktp', 'foto'].forEach(type => renderUploadZoneState(type));
  const errUpload = document.getElementById('err-upload-step');
  if (errUpload) errUpload.classList.add('hidden');
  showToast('Seluruh berkas persyaratan berhasil dilampirkan.', 'success');
};

// ============================================================================
// 6. STEP 4: SUMMARY, SUBMISSION & WHATSAPP REDIRECT
// ============================================================================
function collectFormData() {
  const jenjangRadio = document.querySelector('input[name="jenjang"]:checked');
  const unitCode = jenjangRadio ? jenjangRadio.value : 'TAUD';
  const unitInfo = PSB_CONFIG.feeStructure[unitCode] || PSB_CONFIG.feeStructure.TAUD;

  return {
    regNumber: appState.lastSubmittedData?.regNumber || generateRegistrationNumber(unitCode),
    submittedAt: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    unitCode,
    unitName: unitInfo.unitName,
    gelombang: document.getElementById('gelombang')?.value || 'Gelombang 1',
    namaSantri: document.getElementById('namaSantri')?.value.trim() || '-',
    nikSantri: document.getElementById('nikSantri')?.value.trim() || '-',
    noKk: document.getElementById('noKk')?.value.trim() || '-',
    tempatLahir: document.getElementById('tempatLahir')?.value.trim() || '-',
    tanggalLahir: document.getElementById('tanggalLahir')?.value || '-',
    jenisKelamin: document.getElementById('jenisKelamin')?.value || '-',
    hafalanTerakhir: document.getElementById('hafalanTerakhir')?.value || '-',
    asalSekolah: document.getElementById('asalSekolah')?.value.trim() || '-',
    namaAyah: document.getElementById('namaAyah')?.value.trim() || '-',
    namaIbu: document.getElementById('namaIbu')?.value.trim() || '-',
    pekerjaanOrtu: document.getElementById('pekerjaanOrtu')?.value.trim() || '-',
    noWa: document.getElementById('noWa')?.value.trim() || '-',
    kecamatan: document.getElementById('kecamatan')?.value || '-',
    alamatDomisili: document.getElementById('alamatDomisili')?.value.trim() || '-',
    catatanKhusus: document.getElementById('catatanKhusus')?.value.trim() || '-',
    skemaBeasiswa: document.getElementById('skemaBeasiswa')?.checked || false,
    files: { ...appState.uploadedFiles }
  };
}

function populateConfirmationSummary() {
  const data = collectFormData();
  appState.lastSubmittedData = data;

  const summaryContainer = document.getElementById('confirmation-summary-box');
  if (!summaryContainer) return;

  const age = calculateAgeOnJulyFirst(data.tanggalLahir, 2026);
  const ageText = age ? `${age.years} Tahun ${age.months} Bulan (per 1 Juli 2026)` : '-';

  const uploadedList = [
    data.files.akta ? `✓ Akta (${data.files.akta.name})` : '✗ Akta belum diunggah',
    data.files.kk ? `✓ KK (${data.files.kk.name})` : '✗ KK belum diunggah',
    data.files.ktp ? `✓ KTP Ortu (${data.files.ktp.name})` : '• KTP Ortu (Menyusul saat wawancara)',
    data.files.foto ? `✓ Pas Foto (${data.files.foto.name})` : '• Pas Foto (Menyusul saat wawancara)'
  ];

  summaryContainer.innerHTML = `
    <div class="bg-emerald-900 text-white p-4 rounded-xl flex flex-wrap items-center justify-between gap-2 mb-4">
      <div>
        <span class="text-xs uppercase tracking-wider text-emerald-200 block">Nomor Pra-Registrasi</span>
        <span class="text-lg font-extrabold tracking-wide text-amber-300">${data.regNumber}</span>
      </div>
      <div class="text-right">
        <span class="text-xs text-emerald-200 block">Unit Pendidikan Pilihan</span>
        <span class="text-sm font-bold">${data.unitName}</span>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
      <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <h4 class="font-bold text-[#065F46] mb-2.5 pb-1.5 border-b border-slate-200 flex items-center justify-between">
          <span>A. Data Calon Santri</span>
          <button type="button" onclick="goToStep(1)" class="text-xs text-amber-600 hover:underline font-semibold">Ubah</button>
        </h4>
        <dl class="space-y-1.5 text-xs sm:text-sm">
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Gelombang:</dt><dd class="font-semibold text-slate-800 text-right">${data.gelombang}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Nama Lengkap:</dt><dd class="font-bold text-slate-900 text-right">${data.namaSantri}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">NIK / No. KK:</dt><dd class="font-mono text-slate-800 text-right">${data.nikSantri} / ${data.noKk}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Tempat, Tgl Lahir:</dt><dd class="font-semibold text-slate-800 text-right">${data.tempatLahir}, ${data.tanggalLahir}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Usia (1 Juli 2026):</dt><dd class="font-semibold text-emerald-700 text-right">${ageText}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Jenis Kelamin:</dt><dd class="font-semibold text-slate-800 text-right">${data.jenisKelamin}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Capaian Hafalan:</dt><dd class="font-semibold text-amber-700 text-right">${data.hafalanTerakhir}</dd></div>
        </dl>
      </div>

      <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <h4 class="font-bold text-[#065F46] mb-2.5 pb-1.5 border-b border-slate-200 flex items-center justify-between">
          <span>B. Data Orang Tua & Berkas</span>
          <button type="button" onclick="goToStep(2)" class="text-xs text-amber-600 hover:underline font-semibold">Ubah</button>
        </h4>
        <dl class="space-y-1.5 text-xs sm:text-sm">
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Nama Ayah:</dt><dd class="font-semibold text-slate-800 text-right">${data.namaAyah}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Nama Ibu:</dt><dd class="font-semibold text-slate-800 text-right">${data.namaIbu}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Pekerjaan:</dt><dd class="font-semibold text-slate-800 text-right">${data.pekerjaanOrtu}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">No. WhatsApp:</dt><dd class="font-bold text-emerald-700 text-right">${data.noWa}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-500">Domisili:</dt><dd class="font-semibold text-slate-800 text-right">${data.alamatDomisili}, Kec. ${data.kecamatan}</dd></div>
          <div class="pt-2 mt-2 border-t border-slate-200">
            <dt class="text-slate-500 text-xs mb-1">Status Lampiran Berkas:</dt>
            <dd class="text-xs font-medium text-emerald-800 space-y-0.5">
              ${uploadedList.map(item => `<div>${item}</div>`).join('')}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  `;
}

function buildWhatsAppMessageUrl(data) {
  const lines = [
    `*KONFIRMASI PENDAFTARAN SANTRI BARU (PSB)*`,
    `*YAYASAN AL-UMM TABALONG T.A. ${PSB_CONFIG.academicYear}*`,
    `--------------------------------------------`,
    `Bismillah, Assalamu'alaikum Warahmatullahi Wabarakatuh.`,
    `Panitia PSB Yayasan Al-Umm Tabalong, berikut kami kirimkan data pendaftaran online putra/putri kami:`,
    ``,
    `*No. Registrasi:* ${data.regNumber}`,
    `*Unit Pilihan:* ${data.unitName}`,
    `*Gelombang:* ${data.gelombang}`,
    ``,
    `*DATA CALON SANTRI*`,
    `• Nama Lengkap: ${data.namaSantri}`,
    `• NIK: ${data.nikSantri}`,
    `• No. KK: ${data.noKk}`,
    `• Tempat, Tgl Lahir: ${data.tempatLahir}, ${data.tanggalLahir}`,
    `• Jenis Kelamin: ${data.jenisKelamin}`,
    `• Hafalan/Bacaan Terakhir: ${data.hafalanTerakhir}`,
    ``,
    `*DATA ORANG TUA / WALI*`,
    `• Nama Ayah: ${data.namaAyah}`,
    `• Nama Ibu: ${data.namaIbu}`,
    `• Pekerjaan: ${data.pekerjaanOrtu}`,
    `• No. WA Aktif: ${data.noWa}`,
    `• Alamat Domisili: ${data.alamatDomisili}, Kec. ${data.kecamatan}, Tabalong`,
    data.skemaBeasiswa ? `• Pengajuan Keringanan/Beasiswa: Ya (Mohon informasi lebih lanjut)` : null,
    ``,
    `Mohon informasi jadwal observasi & langkah administrasi selanjutnya. Syukran, Jazakumullahu Khairan.`
  ].filter(Boolean);

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${PSB_CONFIG.whatsappPanitia}?text=${encoded}`;
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const agreementCheckbox = document.getElementById('agreement-check');
  const errAgreement = document.getElementById('err-agreement');
  if (agreementCheckbox && !agreementCheckbox.checked) {
    if (errAgreement) errAgreement.classList.remove('hidden');
    showToast('Mohon centang pernyataan komitmen wali santri terlebih dahulu.', 'error');
    return;
  } else if (errAgreement) {
    errAgreement.classList.add('hidden');
  }

  const submitBtn = document.getElementById('btn-final-submit');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="inline-block animate-spin mr-2">⟳</span> Memproses Pendaftaran...`;
  }

  const payload = collectFormData();
  appState.lastSubmittedData = payload;

  try {
    await DatabaseAdapter.saveRegistration(payload);
    localStorage.removeItem('psb_alumm_draft');
    openSuccessModal(payload);
  } catch (err) {
    showToast('Terjadi kendala penyimpanan, namun Anda tetap dapat mengirim via WhatsApp.', 'error');
    openSuccessModal(payload);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

function openSuccessModal(data) {
  const modal = document.getElementById('success-modal');
  if (!modal) return;

  const regCodeEl = document.getElementById('modal-reg-code');
  const santriNameEl = document.getElementById('modal-santri-name');
  const unitNameEl = document.getElementById('modal-unit-name');
  const waBtn = document.getElementById('modal-wa-redirect-btn');
  const payBtn = document.getElementById('modal-pay-btn');
  const statusBtn = document.getElementById('modal-status-btn');
  const kartuBtn = document.getElementById('modal-kartu-btn');

  if (regCodeEl) regCodeEl.textContent = data.regNumber;
  if (santriNameEl) santriNameEl.textContent = data.namaSantri;
  if (unitNameEl) unitNameEl.textContent = data.unitName;
  if (waBtn) {
    waBtn.href = buildWhatsAppMessageUrl(data);
  }
  const encodedReg = encodeURIComponent(data.regNumber);
  if (payBtn) payBtn.href = `pembayaran.html?reg=${encodedReg}`;
  if (statusBtn) statusBtn.href = `status.html?reg=${encodedReg}`;
  if (kartuBtn) kartuBtn.href = `kartu.html?reg=${encodedReg}`;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

window.closeSuccessModal = function() {
  const modal = document.getElementById('success-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
};

window.printRegistrationReceipt = function() {
  const data = appState.lastSubmittedData || collectFormData();
  const printWin = window.open('', '_blank', 'width=850,height=900');
  if (!printWin) {
    window.print();
    return;
  }

  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Bukti Pendaftaran PSB - ${data.regNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #1e293b; padding: 32px; line-height: 1.5; }
        .header { display: flex; align-items: center; gap: 16px; border-bottom: 3px solid #065F46; padding-bottom: 16px; margin-bottom: 24px; }
        .header img { width: 72px; height: 72px; object-fit: contain; }
        .title { font-size: 20px; font-weight: bold; color: #065F46; margin: 0; }
        .subtitle { font-size: 13px; color: #475569; margin: 4px 0 0; }
        .badge { background: #ECFDF5; border: 1px solid #065F46; color: #065F46; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; display: flex; justify-content: space-between; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; }
        th, td { padding: 8px 12px; border: 1px solid #cbd5e1; text-align: left; }
        th { background: #f8fafc; width: 35%; color: #334155; }
        .footer { font-size: 12px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 16px; margin-top: 24px; }
      </style>
    </head>
    <body>
      <div class="header">
        <img src="assets/images/logo-al-umm.png" alt="Logo Yayasan Al-Umm Tabalong">
        <div>
          <p class="title">PANITIA PENERIMAAN SANTRI BARU (PSB) T.A. ${PSB_CONFIG.academicYear}</p>
          <p class="title">YAYASAN AL-UMM TABALONG</p>
          <p class="subtitle">${PSB_CONFIG.address} • WA Panitia: ${PSB_CONFIG.whatsappDisplay}</p>
        </div>
      </div>
      <div class="badge">
        <div><strong>NOMOR REGISTRASI:</strong> ${data.regNumber}</div>
        <div><strong>Waktu Daftar:</strong> ${data.submittedAt}</div>
      </div>
      <h3>I. Data Calon Santri</h3>
      <table>
        <tr><th>Unit Pendidikan Pilihan</th><td><strong>${data.unitName}</strong> (${data.gelombang})</td></tr>
        <tr><th>Nama Lengkap Calon Santri</th><td>${data.namaSantri}</td></tr>
        <tr><th>NIK / Nomor KK</th><td>${data.nikSantri} / ${data.noKk}</td></tr>
        <tr><th>Tempat, Tanggal Lahir</th><td>${data.tempatLahir}, ${data.tanggalLahir}</td></tr>
        <tr><th>Jenis Kelamin</th><td>${data.jenisKelamin}</td></tr>
        <tr><th>Capaian Bacaan / Hafalan</th><td>${data.hafalanTerakhir}</td></tr>
      </table>
      <h3>II. Data Orang Tua / Wali</h3>
      <table>
        <tr><th>Nama Ayah / Ibu</th><td>${data.namaAyah} / ${data.namaIbu}</td></tr>
        <tr><th>Pekerjaan Orang Tua</th><td>${data.pekerjaanOrtu}</td></tr>
        <tr><th>Nomor WhatsApp Aktif</th><td>${data.noWa}</td></tr>
        <tr><th>Alamat Domisili</th><td>${data.alamatDomisili}, Kec. ${data.kecamatan}, Tabalong</td></tr>
      </table>
      <div class="footer">
        <p><strong>Langkah Selanjutnya:</strong> Silakan tunjukkan bukti pendaftaran ini kepada Panitia PSB Yayasan Al-Umm Tabalong saat pelaksanaan Observasi & Wawancara di Kampus Gunung Batu, Murung Pudak.</p>
      </div>
      <script>window.onload = () => { window.print(); };</script>
    </body>
    </html>
  `);
  printWin.document.close();
};

// ============================================================================
// 7. LOCAL STORAGE DRAFT AUTO-SAVE
// ============================================================================
function saveDraftToStorage() {
  const fields = [
    'gelombang', 'namaSantri', 'nikSantri', 'noKk', 'tempatLahir',
    'tanggalLahir', 'jenisKelamin', 'hafalanTerakhir', 'asalSekolah',
    'namaAyah', 'namaIbu', 'pekerjaanOrtu', 'noWa', 'kecamatan',
    'alamatDomisili', 'catatanKhusus'
  ];
  const draft = {};
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) draft[id] = el.value;
  });
  const jenjangRadio = document.querySelector('input[name="jenjang"]:checked');
  if (jenjangRadio) draft.jenjang = jenjangRadio.value;

  localStorage.setItem('psb_alumm_draft', JSON.stringify(draft));
}

function loadDraftFromStorage() {
  const raw = localStorage.getItem('psb_alumm_draft');
  if (!raw) return;
  try {
    const draft = JSON.parse(raw);
    if (draft.jenjang) {
      const radio = document.querySelector(`input[name="jenjang"][value="${draft.jenjang}"]`);
      if (radio) radio.checked = true;
    }
    Object.keys(draft).forEach(key => {
      if (key === 'jenjang') return;
      const el = document.getElementById(key);
      if (el && draft[key]) {
        el.value = draft[key];
      }
    });
  } catch (e) {
    // Ignore corrupted draft
  }
}

window.resetRegistrationForm = function() {
  localStorage.removeItem('psb_alumm_draft');
  const form = document.getElementById('psb-registration-form');
  if (form) form.reset();
  appState.uploadedFiles = { akta: null, kk: null, ktp: null, foto: null };
  ['akta', 'kk', 'ktp', 'foto'].forEach(type => renderUploadZoneState(type));
  goToStep(1);
  showToast('Formulir telah dikosongkan.', 'info');
};

// ============================================================================
// 8. FAQ ACCORDION & GALLERY LIGHTBOX & BROCHURE MODAL
// ============================================================================
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach(other => other.classList.remove('open'));
      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });
}

function initGalleryLightbox() {
  window.openLightbox = function(imgSrc, caption) {
    const modal = document.getElementById('lightbox-modal');
    const imgEl = document.getElementById('lightbox-img');
    const capEl = document.getElementById('lightbox-caption');
    if (!modal || !imgEl) return;
    imgEl.src = imgSrc;
    if (capEl) capEl.textContent = caption || '';
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closeLightbox = function() {
    const modal = document.getElementById('lightbox-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };
}

window.openBrochureModal = function() {
  const modal = document.getElementById('brochure-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.closeBrochureModal = function() {
  const modal = document.getElementById('brochure-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
};

// ============================================================================
// 9. TOAST NOTIFICATION
// ============================================================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const colors = {
    success: 'bg-emerald-800 text-white border-emerald-600',
    error: 'bg-rose-700 text-white border-rose-500',
    info: 'bg-slate-800 text-white border-slate-600'
  };

  const toast = document.createElement('div');
  toast.className = `px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-all duration-300 ${colors[type] || colors.info}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

