// ========================================================================
// PORTAL AKUN WALI SANTRI — YAYASAN AL-UMM TABALONG
// File: js/akun.js
// ========================================================================

const S = PSBStore;
const root = document.getElementById('akun-root');

const DOCS = [
  { key: 'akta', label: 'Akta Kelahiran Santri', required: true, icon: 'file-text' },
  { key: 'kk', label: 'Kartu Keluarga (KK)', required: true, icon: 'users' },
  { key: 'ktp', label: 'KTP Orang Tua / Wali', required: false, icon: 'credit-card' },
  { key: 'foto', label: 'Pas Foto 3x4 Calon Santri', required: false, icon: 'camera' }
];

let currentTab = 'pantau'; // 'pantau' | 'agenda' | 'berkas' | 'biaya' | 'timeline'

// ------------------------------------------------------------------------
// 1. TAMPILAN LOGIN KHUSUS WALI SANTRI (TERPISAH DARI ADMIN)
// ------------------------------------------------------------------------
function renderLogin() {
  root.innerHTML = `
    <section class="page-hero py-14 sm:py-20">
      <div class="max-w-6xl mx-auto px-4 relative z-10 grid lg:grid-cols-12 gap-10 items-center">
        <!-- Kolom Informasi Kiri -->
        <div class="lg:col-span-6 space-y-5 fade-up">
          <p class="font-arabic text-2xl text-amber-300">أَهْلًا وَسَهْلًا بِكُمْ</p>
          <div class="space-y-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-amber-300">
              <i data-lucide="user-check" class="w-4 h-4"></i> Portal Resmi Wali Santri
            </span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              Pantau Perkembangan &amp; Kegiatan Ananda
            </h1>
          </div>
          <p class="text-emerald-100/90 text-sm leading-relaxed">
            Portal terintegrasi bagi orang tua untuk memantau langsung hasil observasi Al-Qur'an, adab dan kemandirian, nilai seleksi, jadwal tes, hingga agenda orientasi santri baru di Yayasan Al-Umm Tabalong.
          </p>

          <div class="grid grid-cols-2 gap-3 pt-2 text-xs text-emerald-100">
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2.5">
              <i data-lucide="award" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <div>
                <strong class="text-white block">Pantau Nilai Anak</strong>
                <span>Al-Qur'an, Adab &amp; Kesiapan</span>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2.5">
              <i data-lucide="calendar" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <div>
                <strong class="text-white block">Jadwal &amp; Kegiatan</strong>
                <span>Observasi, Tes &amp; Matsama</span>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2.5">
              <i data-lucide="folder-check" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <div>
                <strong class="text-white block">Kelengkapan Berkas</strong>
                <span>Unggah &amp; Perbarui Data</span>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2.5">
              <i data-lucide="printer" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <div>
                <strong class="text-white block">Kartu Ujian &amp; SKL</strong>
                <span>Cetak Mandiri Kapan Saja</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Kolom Form Login Kanan (Murni Wali Santri) -->
        <div class="lg:col-span-6 fade-up" style="animation-delay: 0.1s">
          <form id="login-form" class="card p-7 sm:p-9 text-slate-800 shadow-2xl relative overflow-hidden">
            <div class="flex items-center justify-between border-b border-slate-100 pb-5 mb-5">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-[#065F46] flex items-center justify-center font-bold shadow-inner shrink-0">
                  <i data-lucide="user-round" class="w-6 h-6"></i>
                </div>
                <div>
                  <h2 class="font-extrabold text-lg text-slate-900 leading-tight">Masuk Akun Wali Santri</h2>
                  <p class="text-xs text-slate-500">Gunakan data saat pendaftaran santri baru</p>
                </div>
              </div>
              <span class="badge badge-emerald text-[11px]">T.A 2026/2027</span>
            </div>

            <!-- Input No Registrasi -->
            <div class="space-y-1 mb-4">
              <label class="label" for="login-reg">Nomor Registrasi Santri</label>
              <div class="relative flex items-center">
                <span class="absolute left-3.5 text-slate-400 font-mono text-xs">#</span>
                <input id="login-reg" class="field pl-9 font-mono uppercase font-bold text-[#065F46]" placeholder="Contoh: PSB-ALUMM-SDIT-1201" required autocomplete="off" />
              </div>
            </div>

            <!-- Input Nomor WhatsApp -->
            <div class="space-y-1 mb-2">
              <label class="label" for="login-wa">Nomor WhatsApp Terdaftar</label>
              <div class="relative flex items-center">
                <span class="absolute left-3.5 text-slate-400"><i data-lucide="phone" class="w-4 h-4"></i></span>
                <input id="login-wa" class="field pl-10 font-mono" inputmode="numeric" placeholder="08xxxxxxxxxx" required autocomplete="tel" />
              </div>
            </div>

            <!-- Pesan Error -->
            <div id="login-error" class="hidden mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i>
              <span id="login-error-text">Nomor registrasi atau WhatsApp tidak cocok.</span>
            </div>

            <!-- Tombol Submit -->
            <button type="submit" id="login-submit-btn" class="btn-primary w-full mt-5 py-3.5 text-sm font-bold shadow-lg shadow-emerald-900/20">
              <i data-lucide="log-in" class="w-4 h-4"></i>
              <span>Buka Dashboard Pemantauan Santri</span>
            </button>

            <!-- Akun Contoh / Demo Cepat -->
            <div class="mt-6 pt-4 border-t border-slate-100">
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-500"></i> Akun Santri Contoh (Klik Cepat):
              </p>
              <div class="grid grid-cols-2 gap-2 text-left">
                <button type="button" id="demo-fathan-btn" class="p-2.5 rounded-xl border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/70 text-xs transition-all flex flex-col">
                  <span class="font-extrabold text-[#065F46]">M. Fathan (SD IT)</span>
                  <span class="text-[10px] text-emerald-700 font-semibold">Status: DITERIMA (Lulus)</span>
                </button>
                <button type="button" id="demo-aisyah-btn" class="p-2.5 rounded-xl border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/70 text-xs transition-all flex flex-col">
                  <span class="font-extrabold text-[#065F46]">Aisyah (TAUD)</span>
                  <span class="text-[10px] text-amber-700 font-semibold">Status: Jadwal Observasi</span>
                </button>
              </div>
            </div>

            <!-- Pemisah Tautan Login Panitia Terpisah -->
            <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <a href="index.html#formulir-pendaftaran" class="hover:text-[#065F46] font-semibold flex items-center gap-1">
                <i data-lucide="user-plus" class="w-3.5 h-3.5"></i> Formulir Baru
              </a>
              <a href="admin.html" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#D97706] font-bold flex items-center gap-1 border border-amber-200/60">
                <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> Login Panitia PSB →
              </a>
            </div>
          </form>
        </div>
      </div>
    </section>`;

  refreshIcons();

  // Demo Buttons
  document.getElementById('demo-fathan-btn').onclick = async () => {
    const rows = await S.list();
    const fathan = rows.find(r => r.namaSantri.includes('Fathan')) || rows[0];
    if (fathan) {
      document.getElementById('login-reg').value = fathan.regNumber;
      document.getElementById('login-wa').value = fathan.noWa;
      toast(`Data ananda ${fathan.namaSantri} terisi. Silakan klik Buka Dashboard.`, 'info');
    }
  };

  document.getElementById('demo-aisyah-btn').onclick = async () => {
    const rows = await S.list();
    const aisyah = rows.find(r => r.namaSantri.includes('Aisyah')) || rows[1] || rows[0];
    if (aisyah) {
      document.getElementById('login-reg').value = aisyah.regNumber;
      document.getElementById('login-wa').value = aisyah.noWa;
      toast(`Data ananda ${aisyah.namaSantri} terisi. Silakan klik Buka Dashboard.`, 'info');
    }
  };

  // Login Submit
  document.getElementById('login-form').onsubmit = async e => {
    e.preventDefault();
    const reg = document.getElementById('login-reg').value.trim();
    const wa = document.getElementById('login-wa').value.trim();
    const res = await S.loginWali(reg, wa);
    const errBox = document.getElementById('login-error');
    const errText = document.getElementById('login-error-text');

    if (!res.ok) {
      errText.textContent = res.message;
      errBox.classList.remove('hidden');
      return;
    }

    toast(`Alhamdulillah, selamat datang Bapak/Ibu ${res.row?.namaAyah || 'Wali Santri'}.`, 'success');
    renderDashboard();
  };
}

// ------------------------------------------------------------------------
// 2. DASHBOARD PEMANTAUAN SANTRI (UNTUK WALI)
// ------------------------------------------------------------------------
async function renderDashboard() {
  const row = await S.get(S.waliSession());
  if (!row) {
    S.logoutWali();
    return renderLogin();
  }

  const fee = S.feeFor(row);
  const filesDone = DOCS.filter(d => row.files?.[d.key]).length;
  const pct = Math.round((filesDone / DOCS.length) * 100);
  const editable = ['MENUNGGU_VERIFIKASI', 'DITOLAK'].includes(row.status);

  // Perhitungan Nilai Observasi
  const nilai = row.nilai || null;
  const avgNilai = nilai ? ((Number(nilai.quran || 0) + Number(nilai.adab || 0) + Number(nilai.kesiapan || 0)) / 3).toFixed(1) : null;
  const predikat = avgNilai >= 90 ? 'Mumtaz (Istimewa)' : avgNilai >= 80 ? 'Jayyid Jiddan (Sangat Baik)' : avgNilai >= 70 ? 'Jayyid (Baik)' : 'Maqbul (Cukup)';

  root.innerHTML = `
    <!-- Top Hero Profil Santri -->
    <section class="page-hero pt-8 pb-20">
      <div class="max-w-6xl mx-auto px-4 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div class="flex items-start gap-4">
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border-2 border-white/20 p-1 flex items-center justify-center shrink-0 shadow-lg">
            ${row.files?.foto?.preview
              ? `<img src="${row.files.foto.preview}" class="w-full h-full object-cover rounded-xl" alt="Foto Santri" />`
              : `<span class="font-extrabold text-2xl text-amber-300 font-arabic">${row.jenisKelamin === 'Laki-laki' ? 'بَنِيْن' : 'بَنَات'}</span>`}
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 text-amber-300 border border-white/20">
                ${S.esc(row.unitName)}
              </span>
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                ${S.esc(row.gelombang)}
              </span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 leading-tight">${S.esc(row.namaSantri)}</h1>
            <p class="text-emerald-100/85 text-xs sm:text-sm mt-0.5">
              No. Reg: <strong class="font-mono text-amber-300">${S.esc(row.regNumber)}</strong> • Wali: <strong>${S.esc(row.namaAyah)}</strong> (${S.esc(row.noWa)})
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <a href="kartu.html?reg=${encodeURIComponent(row.regNumber)}" target="_blank" class="btn-gold text-xs py-2 px-3.5 shadow-md">
            <i data-lucide="printer" class="w-4 h-4"></i> Cetak Kartu PSB
          </a>
          <a href="https://wa.me/6281251002026?text=${encodeURIComponent(`Assalamu'alaikum Panitia PSB Al-Umm, saya wali dari santri ${row.namaSantri} (${row.regNumber}). Ingin bertanya terkait perkembangan ananda.`)}" target="_blank" class="btn-ghost text-xs py-2 px-3.5 bg-white/10 text-white hover:bg-white/20 border-white/20">
            <i data-lucide="message-circle" class="w-4 h-4 text-emerald-300"></i> Hubungi Panitia
          </a>
          <button id="logout-btn" class="btn-danger text-xs py-2 px-3.5">
            <i data-lucide="log-out" class="w-4 h-4"></i> Keluar
          </button>
        </div>
      </div>
    </section>

    <!-- Main Content Body -->
    <section class="max-w-6xl mx-auto px-4 -mt-12 relative z-10 space-y-6 pb-16">
      
      <!-- KPI Status Quick Bar -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="card p-4 sm:p-5 flex flex-col justify-between">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Status Seleksi</span>
          <div class="my-2">${S.badge(S.STATUS, row.status)}</div>
          <p class="text-[11px] text-slate-500 truncate">${S.esc(row.catatanAdmin || 'Proses seleksi berlangsung')}</p>
        </div>

        <div class="card p-4 sm:p-5 flex flex-col justify-between">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Biaya Formulir</span>
          <div class="my-2">${S.badge(S.PAYMENT, row.payment?.status || 'BELUM')}</div>
          <p class="text-[11px] text-slate-500 font-mono">${S.rupiah(fee.pendaftaran)}</p>
        </div>

        <div class="card p-4 sm:p-5 flex flex-col justify-between">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Nilai Rata-rata</span>
          <div class="my-1 flex items-baseline gap-2">
            <span class="text-2xl sm:text-3xl font-extrabold ${avgNilai ? 'text-[#065F46]' : 'text-slate-300'}">${avgNilai || '-'}</span>
            ${avgNilai ? `<span class="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">${predikat.split(' ')[0]}</span>` : '<span class="text-xs text-slate-400">Belum diuji</span>'}
          </div>
          <p class="text-[11px] text-slate-500">${nilai ? "Al-Qur'an, Adab & Kesiapan" : 'Menunggu pelaksanaan tes'}</p>
        </div>

        <div class="card p-4 sm:p-5 flex flex-col justify-between">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Jadwal Observasi</span>
          <div class="my-2 font-bold text-xs sm:text-sm text-slate-800">
            ${row.jadwalTes ? `<span class="text-[#065F46] flex items-center gap-1.5"><i data-lucide="calendar" class="w-4 h-4 text-amber-600"></i>${S.fmtDate(row.jadwalTes.tanggal, false)}</span>` : '<span class="text-slate-400">Belum ditentukan</span>'}
          </div>
          <p class="text-[11px] text-slate-500 truncate">${row.jadwalTes ? (row.jadwalTes.jam + ' WITA • ' + row.jadwalTes.lokasi) : 'Menunggu verifikasi berkas'}</p>
        </div>
      </div>

      <!-- Banner Kelulusan Jika Sudah Diumumkan -->
      ${row.announced ? `
        <div class="card p-5 sm:p-6 bg-gradient-to-r ${row.status === 'LULUS' ? 'from-emerald-50 via-teal-50 to-amber-50 border-emerald-300' : 'from-amber-50 to-orange-50 border-amber-300'} border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm fade-up">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-2xl ${row.status === 'LULUS' ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'} flex items-center justify-center font-bold shadow-md shrink-0">
              <i data-lucide="${row.status === 'LULUS' ? 'award' : 'alert-circle'}" class="w-6 h-6"></i>
            </div>
            <div>
              <span class="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${row.status === 'LULUS' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">Pengumuman Resmi Seleksi</span>
              <h3 class="text-base sm:text-lg font-extrabold text-slate-900 leading-snug mt-0.5">
                ${row.status === 'LULUS' ? `Alhamdulillah! Ananda Dinyatakan DITERIMA di ${row.unitName}` : `Status Hasil Seleksi: ${S.STATUS[row.status]?.label || row.status}`}
              </h3>
              <p class="text-xs text-slate-600 mt-0.5">${S.esc(row.catatanAdmin || 'Silakan lanjutkan ke proses daftar ulang dan penyelesaian seragam.')}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <a href="pengumuman.html?reg=${encodeURIComponent(row.regNumber)}" class="btn-primary text-xs py-2 px-4 w-full sm:w-auto text-center">
              <span>Buka Surat Pengumuman →</span>
            </a>
          </div>
        </div>` : ''}

      <!-- TAB NAVIGATION MENU WALI SANTRI -->
      <div class="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200 flex flex-wrap items-center gap-1" id="wali-tabs-bar">
        <button type="button" data-tab="pantau" class="wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${currentTab === 'pantau' ? 'bg-[#065F46] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}">
          <i data-lucide="activity" class="w-4 h-4"></i>
          <span>Pantau Nilai &amp; Hasil</span>
        </button>
        <button type="button" data-tab="agenda" class="wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${currentTab === 'agenda' ? 'bg-[#065F46] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}">
          <i data-lucide="calendar-check" class="w-4 h-4"></i>
          <span>Jadwal &amp; Agenda Anak</span>
        </button>
        <button type="button" data-tab="berkas" class="wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${currentTab === 'berkas' ? 'bg-[#065F46] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}">
          <i data-lucide="folder-up" class="w-4 h-4"></i>
          <span>Data Diri &amp; Berkas (${filesDone}/${DOCS.length})</span>
        </button>
        <button type="button" data-tab="biaya" class="wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${currentTab === 'biaya' ? 'bg-[#065F46] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}">
          <i data-lucide="wallet" class="w-4 h-4"></i>
          <span>Rincian Biaya</span>
        </button>
        <button type="button" data-tab="timeline" class="wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${currentTab === 'timeline' ? 'bg-[#065F46] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}">
          <i data-lucide="history" class="w-4 h-4"></i>
          <span>Riwayat Tahapan</span>
        </button>
      </div>

      <!-- TAB CONTENT CONTAINER -->
      <div id="tab-content-area" class="fade-up"></div>

    </section>`;

  refreshIcons();

  // Handler Tab Switcher
  document.querySelectorAll('.wali-tab-btn').forEach(btn => {
    btn.onclick = () => {
      currentTab = btn.dataset.tab;
      document.querySelectorAll('.wali-tab-btn').forEach(b => {
        if (b.dataset.tab === currentTab) {
          b.className = 'wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 bg-[#065F46] text-white shadow-sm';
        } else {
          b.className = 'wali-tab-btn flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50';
        }
      });
      renderActiveTabContent(row, fee, editable);
      refreshIcons();
    };
  });

  document.getElementById('logout-btn').onclick = () => {
    S.logoutWali();
    renderLogin();
  };

  renderActiveTabContent(row, fee, editable);
}

// ------------------------------------------------------------------------
// 3. RENDER ISI TAB SESUAI PILIHAN WALI SANTRI
// ------------------------------------------------------------------------
function renderActiveTabContent(row, fee, editable) {
  const container = document.getElementById('tab-content-area');
  if (!container) return;

  const nilai = row.nilai || null;
  const avgNilai = nilai ? ((Number(nilai.quran || 0) + Number(nilai.adab || 0) + Number(nilai.kesiapan || 0)) / 3).toFixed(1) : null;
  const jt = row.jadwalTes;

  // TAB 1: PANTAU NILAI & PERKEMBANGAN
  if (currentTab === 'pantau') {
    container.innerHTML = `
      <div class="space-y-6">
        <!-- Rapor Observasi & Nilai Seleksi -->
        <div class="card p-6 sm:p-8">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-5 mb-6">
            <div>
              <div class="flex items-center gap-2">
                <h2 class="font-extrabold text-lg text-slate-900">Rapor Observasi &amp; Pemetaan Anak</h2>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${nilai ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}">
                  ${nilai ? '✓ Selesai Dinilai' : 'Menunggu Pelaksanaan Observasi'}
                </span>
              </div>
              <p class="text-xs text-slate-500 mt-1">Penilaian oleh Tim Penguji dan Asatidzah Yayasan Al-Umm Tabalong</p>
            </div>
            ${avgNilai ? `
              <div class="flex items-center gap-3 bg-emerald-50 border border-emerald-200/80 px-4 py-2.5 rounded-2xl">
                <div class="text-right">
                  <span class="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">Nilai Komposit</span>
                  <span class="text-xs text-emerald-700 font-semibold">${avgNilai >= 85 ? 'Sangat Layak' : 'Layak'}</span>
                </div>
                <div class="text-3xl font-extrabold text-[#065F46] font-mono">${avgNilai}</div>
              </div>` : ''}
          </div>

          ${nilai ? `
            <!-- Grid 3 Aspek Utama -->
            <div class="grid md:grid-cols-3 gap-5 mb-6">
              <!-- Aspek 1: Al-Quran & Tajwid -->
              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between space-y-3">
                <div>
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                      <i data-lucide="book-open" class="w-4 h-4 text-emerald-600"></i> 1. Al-Qur'an / Iqra
                    </span>
                    <span class="text-lg font-mono font-extrabold text-emerald-700">${nilai.quran}</span>
                  </div>
                  <p class="text-xs text-slate-600 mt-2">Makharijul huruf, kelancaran bacaan, dan pengenalan huruf hijaiyah.</p>
                </div>
                <div>
                  <div class="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div class="bg-emerald-600 h-full rounded-full" style="width: ${nilai.quran}%"></div>
                  </div>
                  <div class="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Target: 70</span>
                    <strong class="text-emerald-700 font-bold">${nilai.quran >= 85 ? 'Sangat Baik' : 'Baik'}</strong>
                  </div>
                </div>
              </div>

              <!-- Aspek 2: Adab & Perilaku -->
              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between space-y-3">
                <div>
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                      <i data-lucide="heart-handshake" class="w-4 h-4 text-emerald-600"></i> 2. Adab &amp; Akhlak
                    </span>
                    <span class="text-lg font-mono font-extrabold text-emerald-700">${nilai.adab}</span>
                  </div>
                  <p class="text-xs text-slate-600 mt-2">Sopan santun kepada guru, doa harian, dan interaksi dengan teman sebaya.</p>
                </div>
                <div>
                  <div class="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div class="bg-teal-600 h-full rounded-full" style="width: ${nilai.adab}%"></div>
                  </div>
                  <div class="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Target: 75</span>
                    <strong class="text-teal-700 font-bold">${nilai.adab >= 85 ? 'Sangat Santun' : 'Santun'}</strong>
                  </div>
                </div>
              </div>

              <!-- Aspek 3: Kesiapan Belajar & Motorik -->
              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between space-y-3">
                <div>
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                      <i data-lucide="brain" class="w-4 h-4 text-emerald-600"></i> 3. Kesiapan Belajar
                    </span>
                    <span class="text-lg font-mono font-extrabold text-emerald-700">${nilai.kesiapan}</span>
                  </div>
                  <p class="text-xs text-slate-600 mt-2">Daya fokus, kemandirian motorik halus/kasar, dan komunikasi verbal.</p>
                </div>
                <div>
                  <div class="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div class="bg-amber-500 h-full rounded-full" style="width: ${nilai.kesiapan}%"></div>
                  </div>
                  <div class="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Target: 70</span>
                    <strong class="text-amber-700 font-bold">${nilai.kesiapan >= 80 ? 'Mandiri' : 'Cukup Mandiri'}</strong>
                  </div>
                </div>
              </div>
            </div>

            <!-- Catatan Evaluasi Asatidzah -->
            <div class="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 text-sm">
              <h4 class="font-extrabold text-xs uppercase tracking-wider text-[#065F46] flex items-center gap-1.5 mb-2">
                <i data-lucide="message-square" class="w-4 h-4"></i> Catatan &amp; Saran Asatidzah Penguji:
              </h4>
              <p class="text-slate-700 text-xs sm:text-sm leading-relaxed italic">
                "${S.esc(row.catatanAdmin || `Alhamdulillah, ananda ${row.namaSantri} menunjukkan antusiasme yang sangat baik selama observasi. Memiliki potensi hafalan Al-Qur'an yang kuat serta karakter santun.`)}"
              </p>
              <div class="mt-3 pt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs text-slate-500">
                <span>Tim Penguji: <strong>Ustadz Penguji PSB Yayasan Al-Umm</strong></span>
                <span class="text-emerald-800 font-bold">Terverifikasi Resmi</span>
              </div>
            </div>` : `
            <!-- State Belum Ada Nilai -->
            <div class="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
              <div class="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <i data-lucide="clock" class="w-6 h-6"></i>
              </div>
              <h3 class="font-bold text-slate-800 text-sm sm:text-base">Nilai Observasi Belum Diinput</h3>
              <p class="text-xs text-slate-500 max-w-md mx-auto">
                Penilaian akan muncul secara otomatis di panel ini setelah ananda mengikuti sesi observasi &amp; wawancara bersama tim penguji Yayasan Al-Umm.
              </p>
              ${jt ? `
                <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#065F46] shadow-sm">
                  <i data-lucide="calendar" class="w-4 h-4 text-amber-600"></i>
                  Jadwal: ${S.fmtDate(jt.tanggal, false)} pukul ${jt.jam} WITA
                </div>` : ''}
            </div>`}
        </div>

        <!-- Capaian Target & Kemandirian Santri -->
        <div class="grid md:grid-cols-2 gap-6">
          <div class="card p-6">
            <h3 class="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-4">
              <i data-lucide="sparkles" class="w-4 h-4 text-amber-500"></i> Target Capaian Santri ${row.unitName}
            </h3>
            <ul class="space-y-3 text-xs text-slate-600">
              <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></i>
                <div>
                  <strong class="text-slate-800 block">Hafalan Masuk Saat Ini:</strong>
                  <span class="text-amber-800 font-bold">${S.esc(row.hafalanTerakhir || 'Iqra')}</span>
                </div>
              </li>
              <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <i data-lucide="target" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></i>
                <div>
                  <strong class="text-slate-800 block">Target Semester I:</strong>
                  <span>Khatam Iqra Jilid Lanjutan &amp; Hafalan Surat An-Nas s/d Al-Kafirun + Doa Harian.</span>
                </div>
              </li>
              <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <i data-lucide="smile" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></i>
                <div>
                  <strong class="text-slate-800 block">Pembiasaan Adab Islami:</strong>
                  <span>Makan/minum duduk dengan tangan kanan, mengucap salam, dan merapikan perlengkapan sendiri.</span>
                </div>
              </li>
            </ul>
          </div>

          <div class="card p-6">
            <h3 class="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-4">
              <i data-lucide="file-check-2" class="w-4 h-4 text-[#065F46]"></i> Layanan Informasi &amp; Dokumen Kelulusan
            </h3>
            <div class="space-y-3 text-xs text-slate-600">
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <p class="font-bold text-slate-800">Kartu Pendaftaran Resmi</p>
                  <p class="text-[11px] text-slate-500">Wajib dibawa saat hadir observasi</p>
                </div>
                <a href="kartu.html?reg=${encodeURIComponent(row.regNumber)}" target="_blank" class="btn-ghost text-xs py-1.5 px-3">
                  <i data-lucide="printer" class="w-3.5 h-3.5"></i> Cetak
                </a>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <p class="font-bold text-slate-800">Surat Keterangan Diterima</p>
                  <p class="text-[11px] text-slate-500">${row.status === 'LULUS' ? 'Sudah diterbitkan panitia' : 'Tersedia setelah dinyatakan diterima'}</p>
                </div>
                ${row.status === 'LULUS' ? `
                  <a href="pengumuman.html?reg=${encodeURIComponent(row.regNumber)}" class="btn-primary text-xs py-1.5 px-3">
                    <i data-lucide="download" class="w-3.5 h-3.5"></i> Unduh SK
                  </a>` : `<span class="badge badge-slate text-[10px]">Terkunci</span>`}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // TAB 2: JADWAL & AGENDA ANAK
  else if (currentTab === 'agenda') {
    container.innerHTML = `
      <div class="space-y-6">
        <!-- Jadwal Observasi & Wawancara Khusus Santri Ini -->
        <div class="card p-6 sm:p-8 border-l-4 border-l-[#065F46]">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 mb-5">
            <div>
              <span class="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-[#065F46]">Tahap Seleksi Langsung</span>
              <h2 class="text-lg font-extrabold text-slate-900 mt-1">Jadwal Observasi &amp; Wawancara Ananda</h2>
              <p class="text-xs text-slate-500">Diharapkan hadir tepat waktu bersama kedua orang tua/wali santri.</p>
            </div>
            ${jt ? `<span class="badge badge-emerald text-xs">Jadwal Terkonfirmasi</span>` : `<span class="badge badge-amber text-xs">Menunggu Penjadwalan</span>`}
          </div>

          ${jt ? `
            <div class="grid sm:grid-cols-3 gap-4 mb-6">
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-100 text-[#065F46] flex items-center justify-center shrink-0">
                  <i data-lucide="calendar" class="w-5 h-5"></i>
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 uppercase font-bold block">Hari / Tanggal</span>
                  <strong class="text-xs sm:text-sm text-slate-900">${S.fmtDate(jt.tanggal, false)}</strong>
                </div>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-100 text-[#065F46] flex items-center justify-center shrink-0">
                  <i data-lucide="clock" class="w-5 h-5"></i>
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 uppercase font-bold block">Waktu Sesi</span>
                  <strong class="text-xs sm:text-sm text-slate-900">${jt.jam} WITA (Pagi)</strong>
                </div>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-100 text-[#065F46] flex items-center justify-center shrink-0">
                  <i data-lucide="map-pin" class="w-5 h-5"></i>
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 uppercase font-bold block">Ruang / Lokasi</span>
                  <strong class="text-xs sm:text-sm text-slate-900 truncate block">${S.esc(jt.lokasi)}</strong>
                </div>
              </div>
            </div>

            <!-- Perlengkapan yang harus dibawa -->
            <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
              <p class="font-extrabold flex items-center gap-1.5 text-amber-950">
                <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600"></i> Perlengkapan yang Wajib Dibawa Saat Observasi:
              </p>
              <ul class="list-disc list-inside space-y-1 text-amber-900 pl-1">
                <li>Kartu Tanda Pendaftaran PSB (sudah dicetak)</li>
                <li>Buku Iqra / Al-Qur'an yang biasa dibaca ananda di rumah</li>
                <li>Fotokopi Akta Kelahiran dan Kartu Keluarga (1 lembar)</li>
                <li>Memakai pakaian muslim/muslimah rapi, sopan, dan menutup aurat</li>
              </ul>
            </div>` : `
            <div class="p-6 rounded-xl bg-slate-50 text-center text-slate-500 text-xs">
              Jadwal observasi sedang diproses panitia. Anda akan mendapatkan notifikasi WhatsApp otomatis begitu jadwal diterbitkan.
            </div>`}
        </div>

        <!-- Kalender Tahapan Penerimaan Santri Baru -->
        <div class="card p-6 sm:p-8">
          <h3 class="font-extrabold text-base text-slate-900 mb-5 flex items-center gap-2">
            <i data-lucide="milestone" class="w-5 h-5 text-[#065F46]"></i> Kalender Agenda Santri Baru T.A 2026/2027
          </h3>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span class="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Tahap 1</span>
              <strong class="text-slate-900 text-sm block mt-1">Pendaftaran &amp; Berkas</strong>
              <p class="text-slate-500 mt-1">1 Okt 2025 – 31 Jan 2026</p>
              <span class="inline-block mt-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">Sedang Berjalan</span>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tahap 2</span>
              <strong class="text-slate-900 text-sm block mt-1">Observasi &amp; Wawancara</strong>
              <p class="text-slate-500 mt-1">6 – 8 Februari 2026</p>
              <span class="inline-block mt-2 text-slate-500 text-[10px]">Tes Tahfidz &amp; Karakter</span>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tahap 3</span>
              <strong class="text-slate-900 text-sm block mt-1">Pengumuman &amp; Daftar Ulang</strong>
              <p class="text-slate-500 mt-1">15 – 25 Februari 2026</p>
              <span class="inline-block mt-2 text-slate-500 text-[10px]">Ukur Seragam &amp; Buku</span>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tahap 4</span>
              <strong class="text-slate-900 text-sm block mt-1">Matsama &amp; Masuk Asrama</strong>
              <p class="text-slate-500 mt-1">12 – 14 Juli 2026</p>
              <span class="inline-block mt-2 text-slate-500 text-[10px]">Orientasi Santri Baru</span>
            </div>
          </div>
        </div>
      </div>`;
  }

  // TAB 3: DATA DIRI & BERKAS
  else if (currentTab === 'berkas') {
    container.innerHTML = `
      <div class="grid lg:grid-cols-12 gap-6">
        <!-- Berkas Persyaratan -->
        <div class="lg:col-span-7 space-y-6">
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <i data-lucide="folder-up" class="w-4 h-4 text-[#065F46]"></i> Unggah Dokumen Kelengkapan
                </h3>
                <p class="text-xs text-slate-500">Format: JPG, PNG, atau PDF (maksimal 5MB per berkas)</p>
              </div>
            </div>

            <div class="grid sm:grid-cols-2 gap-3.5">
              ${DOCS.map(d => {
                const f = row.files?.[d.key];
                return `
                <label class="dropzone ${f ? 'uploaded' : ''} block cursor-pointer transition-all hover:border-[#065F46]" id="akun-drop-${d.key}">
                  <input type="file" class="hidden doc-input" data-key="${d.key}" accept="image/*,.pdf" />
                  <div class="flex items-center gap-3 text-left">
                    <div class="w-10 h-10 rounded-xl ${f ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 border'} flex items-center justify-center shrink-0">
                      <i data-lucide="${f ? 'check' : d.icon}" class="w-5 h-5"></i>
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="text-xs font-bold text-slate-900">${d.label} ${d.required ? '<span class="text-rose-500">*</span>' : ''}</p>
                      <p class="text-[11px] truncate ${f ? 'text-emerald-700 font-semibold' : 'text-slate-400'}">${f ? S.esc(f.name) + ' (' + S.esc(f.size || '') + ')' : 'Klik untuk pilih file'}</p>
                    </div>
                    ${f?.preview ? `<img src="${f.preview}" class="w-9 h-9 rounded-lg object-cover border" alt="" />` : ''}
                  </div>
                </label>`;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Data Pendaftaran (Editable jika belum diverifikasi) -->
        <div class="lg:col-span-5 space-y-6">
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <i data-lucide="user-cog" class="w-4 h-4 text-[#065F46]"></i> Identitas Santri
              </h3>
              ${editable ? '<button id="edit-toggle-btn" class="btn-ghost text-xs py-1.5 px-2.5"><i data-lucide="pencil" class="w-3.5 h-3.5"></i>Ubah Data</button>' : '<span class="text-[11px] text-slate-400 flex items-center gap-1"><i data-lucide="lock" class="w-3 h-3"></i>Terkunci panitia</span>'}
            </div>

            <form id="data-form" class="space-y-3 text-xs">
              ${field('namaSantri', 'Nama Lengkap Santri', row)}
              <div class="grid grid-cols-2 gap-2">
                ${field('tempatLahir', 'Tempat Lahir', row)}
                ${field('tanggalLahir', 'Tanggal Lahir', row, 'date')}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${field('hafalanTerakhir', 'Hafalan Terakhir', row)}
                ${field('jenisKelamin', 'Jenis Kelamin', row)}
              </div>
              ${field('namaAyah', 'Nama Ayah / Wali', row)}
              ${field('noWa', 'No. WhatsApp', row)}
              ${field('alamatDomisili', 'Alamat Lengkap', row)}
              
              <div class="hidden pt-2" id="data-save-row">
                <button type="submit" class="btn-primary w-full py-2.5 text-xs"><i data-lucide="save" class="w-4 h-4"></i>Simpan Perubahan Data</button>
              </div>
            </form>
          </div>
        </div>
      </div>`;

    // Bind Upload Listener
    document.querySelectorAll('.doc-input').forEach(inp => {
      inp.addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) return toast('Ukuran file melebihi batas 5MB.', 'error');
        const preview = await S.compressImage(file, 320, 0.6).catch(() => null);
        const kb = Math.round(file.size / 1024);
        row.files = row.files || {};
        row.files[inp.dataset.key] = {
          name: file.name,
          size: kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB',
          preview,
          uploadedAt: new Date().toISOString()
        };
        if (row.status === 'DITOLAK') {
          row.status = 'MENUNGGU_VERIFIKASI';
          row.timeline.push({ at: new Date().toISOString(), status: 'MENUNGGU_VERIFIKASI', note: 'Wali mengunggah ulang berkas perbaikan.' });
        }
        try {
          await S.save(row);
          toast('Berkas berhasil diperbarui.', 'success');
        } catch {
          toast('Penyimpanan lokal penuh, coba gunakan file yang lebih kecil.', 'error');
        }
        renderDashboard();
      });
    });

    if (editable) {
      const form = document.getElementById('data-form');
      const editBtn = document.getElementById('edit-toggle-btn');
      if (editBtn) {
        editBtn.onclick = () => {
          form.querySelectorAll('input').forEach(i => { i.disabled = false; i.classList.remove('bg-slate-50'); });
          document.getElementById('data-save-row').classList.remove('hidden');
          form.querySelector('input').focus();
        };
      }
      form.onsubmit = async e => {
        e.preventDefault();
        new FormData(form).forEach((v, k) => { row[k] = String(v).trim() || '-'; });
        row.timeline.push({ at: new Date().toISOString(), status: row.status, note: 'Wali santri memperbarui data identitas.' });
        await S.save(row);
        toast('Data pendaftar berhasil diperbarui.', 'success');
        renderDashboard();
      };
    }
  }

  // TAB 4: BIAYA & PEMBAYARAN
  else if (currentTab === 'biaya') {
    container.innerHTML = `
      <div class="grid md:grid-cols-2 gap-6">
        <!-- Biaya Pendaftaran Formulir -->
        <div class="card p-6 sm:p-7 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 class="font-extrabold text-base text-slate-900">1. Biaya Formulir Pendaftaran</h3>
              <p class="text-xs text-slate-500">Wajib dibayar sebelum mengikuti observasi</p>
            </div>
            ${S.badge(S.PAYMENT, row.payment?.status || 'BELUM')}
          </div>

          <div class="p-4 rounded-xl bg-slate-50 flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-600">Nominal Biaya Pendaftaran</span>
            <strong class="text-lg font-mono font-extrabold text-[#065F46]">${S.rupiah(fee.pendaftaran)}</strong>
          </div>

          ${row.payment?.status === 'LUNAS' ? `
            <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
              <strong class="flex items-center gap-1.5"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600"></i> Pembayaran Terverifikasi Lunas</strong>
              <p class="text-slate-600">Dikonfirmasi oleh bendahara PSB Yayasan Al-Umm pada ${S.fmtDate(row.payment.paidAt)}.</p>
            </div>` : `
            <a href="pembayaran.html" class="btn-gold w-full text-center py-3">
              <i data-lucide="upload" class="w-4 h-4"></i> Unggah Bukti Bayar Sekarang
            </a>`}
        </div>

        <!-- Biaya Masuk & Daftar Ulang -->
        <div class="card p-6 sm:p-7 space-y-4">
          <div class="border-b border-slate-200 pb-3">
            <h3 class="font-extrabold text-base text-slate-900">2. Rincian Biaya Daftar Ulang</h3>
            <p class="text-xs text-slate-500">Dibayarkan setelah ananda dinyatakan DITERIMA (LULUS)</p>
          </div>

          <dl class="text-xs space-y-2.5">
            <div class="flex justify-between py-1 border-b border-slate-100">
              <dt class="text-slate-500">Infaq Pengembangan Gedung</dt>
              <dd class="font-mono font-semibold">${S.rupiah(fee.gedung)}</dd>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-100">
              <dt class="text-slate-500">Paket Seragam &amp; Buku Paket</dt>
              <dd class="font-mono font-semibold">${S.rupiah(fee.seragam)}</dd>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-100">
              <dt class="text-slate-500">SPP Bulan Pertama (Juli 2026)</dt>
              <dd class="font-mono font-semibold">${S.rupiah(fee.spp)}</dd>
            </div>
            <div class="flex justify-between pt-2 text-sm font-extrabold text-[#065F46]">
              <dt>Total Biaya Masuk</dt>
              <dd class="font-mono">${S.rupiah(fee.total)}</dd>
            </div>
          </dl>
          <p class="text-[11px] text-slate-400 italic">*Dapat diangsur sesuai kebijakan bagian keuangan Yayasan Al-Umm Tabalong.</p>
        </div>
      </div>`;
  }

  // TAB 5: RIWAYAT TAHAPAN (TIMELINE)
  else if (currentTab === 'timeline') {
    container.innerHTML = `
      <div class="card p-6 sm:p-8">
        <h3 class="font-extrabold text-base text-slate-900 mb-6 flex items-center gap-2">
          <i data-lucide="history" class="w-5 h-5 text-[#065F46]"></i> Riwayat Tahapan Seleksi Santri
        </h3>
        <div class="timeline">
          ${(row.timeline || []).slice().reverse().map(t => `
            <div class="timeline-item">
              <span class="text-[11px] font-mono text-slate-400">${S.fmtDate(t.at)}</span>
              <p class="text-sm font-bold text-slate-900 mt-0.5">${S.esc(S.STATUS[t.status]?.label || t.status)}</p>
              <p class="text-xs text-slate-500 mt-1">${S.esc(t.note || '-')}</p>
            </div>`).join('')}
        </div>
      </div>`;
  }
}

function field(key, label, row, type = 'text') {
  return `
    <div>
      <label class="label font-semibold text-slate-700" for="f-${key}">${label}</label>
      <input id="f-${key}" name="${key}" type="${type}" value="${S.esc(row[key] === '-' ? '' : (row[key] || ''))}" class="field text-xs bg-slate-50" disabled />
    </div>`;
}

// Inisialisasi
document.addEventListener('DOMContentLoaded', () => {
  S.waliSession() ? renderDashboard() : renderLogin();
});
