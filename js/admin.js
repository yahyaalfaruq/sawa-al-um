// ========================================================================
// SISTEM ADMINISTRASI & VERIFIKASI PSB YAYASAN AL-UMM TABALONG
// File: js/admin.js
// ========================================================================

const S = PSBStore;
const root = document.getElementById('admin-root');
const modal = document.getElementById('admin-modal');
const exModal = document.getElementById('excel-modal');
const state = { q: '', unit: 'ALL', status: 'ALL', pay: 'ALL' };

let currentPreviewRows = [];
let previewUnit = 'ALL';
let previewSearch = '';

// ------------------------------------------------------------------------
// 1. TAMPILAN LOGIN ADMIN / PANITIA
// ------------------------------------------------------------------------
function renderLogin() {
  root.innerHTML = `
    <section class="page-hero py-14 sm:py-20">
      <div class="max-w-5xl mx-auto px-4 relative z-10 grid lg:grid-cols-12 gap-10 items-center">
        <!-- Left Info Column -->
        <div class="lg:col-span-6 space-y-5 fade-up">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-amber-300">
            <i data-lucide="shield-check" class="w-4 h-4"></i> Portal Otentikasi Panitia
          </span>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
            Sistem Administrasi PSB Yayasan Al-Umm
          </h1>
          <p class="text-emerald-100/90 text-sm leading-relaxed">
            Ruang kendali khusus sekretariat dan panitia Penerimaan Santri Baru Tahun Ajaran 2026/2027. Kelola verifikasi berkas, konfirmasi setoran pembayaran, atur jadwal observasi, serta pengesahan kelulusan santri.
          </p>

          <div class="grid grid-cols-2 gap-3 pt-2 text-xs text-emerald-100">
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2">
              <i data-lucide="check-check" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <span>Verifikasi Berkas Fisik & Online</span>
            </div>
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2">
              <i data-lucide="wallet" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <span>Konfirmasi Pembayaran Formulir</span>
            </div>
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2">
              <i data-lucide="calendar" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <span>Penjadwalan Tes Observasi</span>
            </div>
            <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-start gap-2">
              <i data-lucide="file-spreadsheet" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
              <span>Rekapitulasi & Ekspor Excel</span>
            </div>
          </div>

          <div class="pt-2 text-xs text-emerald-200/80 flex items-center gap-2">
            <i data-lucide="info" class="w-4 h-4 text-amber-300 shrink-0"></i>
            <span>Wali Santri ingin cek berkas? <a href="akun.html" class="underline text-amber-300 font-bold hover:text-white">Masuk ke Akun Wali</a></span>
          </div>
        </div>

        <!-- Right Login Form Column -->
        <div class="lg:col-span-6 fade-up" style="animation-delay: 0.1s">
          <form id="admin-login-form" class="card p-7 sm:p-9 text-slate-800 shadow-2xl relative overflow-hidden">
            <div class="flex items-center justify-between border-b border-slate-100 pb-5 mb-5">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-[#065F46] flex items-center justify-center font-bold shadow-inner shrink-0">
                  <i data-lucide="lock-keyhole" class="w-6 h-6"></i>
                </div>
                <div>
                  <h2 class="font-extrabold text-lg text-slate-900 leading-tight">Masuk Panel Admin</h2>
                  <p class="text-xs text-slate-500">Gunakan akun resmi panitia PSB</p>
                </div>
              </div>
              <span class="badge badge-emerald text-[11px]">PSB 2026/2027</span>
            </div>

            <div class="space-y-1 mb-4">
              <label class="label" for="adm-user">Username Panitia</label>
              <div class="relative flex items-center">
                <span class="absolute left-3.5 text-slate-400"><i data-lucide="user" class="w-4 h-4"></i></span>
                <input id="adm-user" class="field pl-10" placeholder="Contoh: panitia / admin" required autocomplete="username" />
              </div>
            </div>

            <div class="space-y-1 mb-2">
              <div class="flex items-center justify-between">
                <label class="label" for="adm-pass">Kata Sandi</label>
              </div>
              <div class="relative flex items-center">
                <span class="absolute left-3.5 text-slate-400"><i data-lucide="key-round" class="w-4 h-4"></i></span>
                <input id="adm-pass" type="password" class="field pl-10 pr-10 font-mono" placeholder="••••••••" required autocomplete="current-password" />
                <button type="button" id="adm-toggle-pass" class="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none" aria-label="Lihat kata sandi">
                  <i data-lucide="eye" id="adm-pass-icon" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <div id="adm-err" class="hidden mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i>
              <span id="adm-err-text">Username atau kata sandi tidak sesuai.</span>
            </div>

            <button type="submit" id="adm-submit-btn" class="btn-primary w-full mt-5 py-3.5 text-sm font-bold shadow-lg shadow-emerald-900/20">
              <i data-lucide="log-in" class="w-4 h-4"></i>
              <span>Masuk ke Dashboard Panitia</span>
            </button>

            <!-- Quick Role Selector Demo -->
            <div class="mt-6 pt-5 border-t border-slate-100">
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-500"></i> Akun Demo Sekali Klik:
              </p>
              <div class="grid grid-cols-2 gap-2 text-left">
                <button type="button" data-user="panitia" data-pass="alumm2026" class="demo-role-btn p-2 rounded-xl border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/70 text-xs transition-all flex flex-col">
                  <span class="font-extrabold text-[#065F46]">Ketua Panitia</span>
                  <span class="text-[10px] text-slate-500 font-mono">panitia / alumm2026</span>
                </button>
                <button type="button" data-user="admin" data-pass="admin123" class="demo-role-btn p-2 rounded-xl border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/70 text-xs transition-all flex flex-col">
                  <span class="font-extrabold text-[#065F46]">Super Admin</span>
                  <span class="text-[10px] text-slate-500 font-mono">admin / admin123</span>
                </button>
                <button type="button" data-user="bendahara" data-pass="keuangan2026" class="demo-role-btn p-2 rounded-xl border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/70 text-xs transition-all flex flex-col">
                  <span class="font-extrabold text-[#065F46]">Bendahara PSB</span>
                  <span class="text-[10px] text-slate-500 font-mono">bendahara / keuangan2026</span>
                </button>
                <button type="button" data-user="penguji" data-pass="tahfidz2026" class="demo-role-btn p-2 rounded-xl border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/70 text-xs transition-all flex flex-col">
                  <span class="font-extrabold text-[#065F46]">Tim Penguji</span>
                  <span class="text-[10px] text-slate-500 font-mono">penguji / tahfidz2026</span>
                </button>
              </div>
            </div>

            <div class="mt-4 text-center">
              <a href="index.html" class="text-xs font-semibold text-slate-500 hover:text-[#065F46] inline-flex items-center gap-1">
                <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i> Kembali ke Beranda Portal
              </a>
            </div>
          </form>
        </div>
      </div>
    </section>`;
  refreshIcons();

  const passInput = document.getElementById('adm-pass');
  const toggleBtn = document.getElementById('adm-toggle-pass');
  const passIcon = document.getElementById('adm-pass-icon');
  if (toggleBtn && passInput) {
    toggleBtn.onclick = () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      passIcon.setAttribute('data-lucide', isPass ? 'eye-off' : 'eye');
      refreshIcons();
    };
  }

  document.querySelectorAll('.demo-role-btn').forEach(btn => {
    btn.onclick = () => {
      document.getElementById('adm-user').value = btn.dataset.user;
      document.getElementById('adm-pass').value = btn.dataset.pass;
      toast(`Akun demo ${btn.dataset.user} dipilih. Silakan klik Masuk.`, 'info');
    };
  });

  document.getElementById('admin-login-form').onsubmit = e => {
    e.preventDefault();
    const u = document.getElementById('adm-user').value.trim();
    const p = document.getElementById('adm-pass').value;
    const ok = S.loginAdmin(u, p);
    if (!ok) {
      const errBox = document.getElementById('adm-err');
      const errText = document.getElementById('adm-err-text');
      errText.textContent = 'Username atau kata sandi panitia tidak sesuai.';
      errBox.classList.remove('hidden');
      return;
    }
    const user = S.getAdminUser();
    toast(`Ahlan wa Sahlan, ${user?.name || 'Panitia'}.`, 'success');
    renderDashboard();
  };
}

// ------------------------------------------------------------------------
// 2. DASHBOARD UTAMA PANITIA
// ------------------------------------------------------------------------
async function renderDashboard() {
  const rows = await S.list();
  const settings = S.getSettings();
  const curUser = S.getAdminUser() || { name: 'Panitia PSB', role: 'Petugas' };
  const total = rows.length;
  const waitingVerif = rows.filter(r => r.status === 'MENUNGGU_VERIFIKASI').length;
  const waitingPay = rows.filter(r => r.payment?.status === 'MENUNGGU').length;
  const lulusCount = rows.filter(r => r.status === 'LULUS').length;

  root.innerHTML = `
    <section class="page-hero pt-8 pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1.5">
            <span class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> Ruang Kendali Panitia PSB
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              ${S.esc(curUser.name)} (${S.esc(curUser.role)})
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold mt-1">Dashboard Verifikasi & Seleksi Santri</h1>
          <p class="text-emerald-100/85 text-xs sm:text-sm mt-1">Kelola berkas pendaftaran, bukti pembayaran formulir, jadwal observasi, dan pengumuman kelulusan.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="add-manual-btn" class="btn-primary text-xs bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/50">
            <i data-lucide="user-plus" class="w-4 h-4 text-amber-300"></i>
            <span>+ Pendaftar Baru</span>
          </button>
          <button id="preview-excel-btn" class="btn-primary text-xs bg-[#107C41] hover:bg-[#0b5e31] border border-emerald-400/40 shadow-md">
            <i data-lucide="table" class="w-4 h-4 text-emerald-200"></i>
            <span>Preview Excel</span>
          </button>
          <button id="export-excel-btn" class="btn-gold text-xs">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
            <span>Unduh Excel (.xls)</span>
          </button>
          <button id="toggle-announce-btn" class="btn-ghost text-xs bg-white/10 text-white hover:bg-white/20 border-white/20">
            <i data-lucide="${settings.announcementOpen ? 'eye' : 'eye-off'}" class="w-4 h-4"></i>
            <span>Pengumuman: ${settings.announcementOpen ? 'DIBUKA' : 'DITUTUP'}</span>
          </button>
          <button id="adm-logout-btn" class="btn-danger text-xs">
            <i data-lucide="log-out" class="w-4 h-4"></i><span>Keluar</span>
          </button>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 -mt-12 relative z-10 space-y-6">
      <!-- KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card p-5">
          <span class="text-xs font-bold text-slate-400 uppercase">Total Pendaftar</span>
          <p class="text-3xl font-extrabold text-slate-900 mt-1">${total}</p>
          <p class="text-xs text-slate-500 mt-1">TAUD: ${rows.filter(r => r.unitCode === 'TAUD').length} • SDIT: ${rows.filter(r => r.unitCode === 'SDIT').length} • Halaqah: ${rows.filter(r => r.unitCode === 'HALAQAH').length}</p>
        </div>
        <div class="card p-5">
          <span class="text-xs font-bold text-amber-700 uppercase">Menunggu Verifikasi Berkas</span>
          <p class="text-3xl font-extrabold text-amber-600 mt-1">${waitingVerif}</p>
          <p class="text-xs text-slate-500 mt-1">Perlu pemeriksaan berkas</p>
        </div>
        <div class="card p-5">
          <span class="text-xs font-bold text-sky-700 uppercase">Bukti Transfer Masuk</span>
          <p class="text-3xl font-extrabold text-sky-600 mt-1">${waitingPay}</p>
          <p class="text-xs text-slate-500 mt-1">Lunas: ${rows.filter(r => r.payment?.status === 'LUNAS').length} pendaftar</p>
        </div>
        <div class="card p-5">
          <span class="text-xs font-bold text-emerald-700 uppercase">Dinyatakan Diterima (Lulus)</span>
          <p class="text-3xl font-extrabold text-[#065F46] mt-1">${lulusCount}</p>
          <p class="text-xs text-slate-500 mt-1">Cadangan: ${rows.filter(r => r.status === 'CADANGAN').length} santri</p>
        </div>
      </div>

      <!-- Filter & Tabel Data -->
      <div class="card p-6">
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <input id="f-q" value="${S.esc(state.q)}" placeholder="Cari nama santri / No. Registrasi / WA..." class="field text-sm" />
          <select id="f-unit" class="field text-sm">
            <option value="ALL">Semua Unit Pendidikan</option>
            <option value="TAUD" ${state.unit === 'TAUD' ? 'selected' : ''}>PAUD / TK TAUD</option>
            <option value="SDIT" ${state.unit === 'SDIT' ? 'selected' : ''}>SD IT / MI Al-Umm</option>
            <option value="HALAQAH" ${state.unit === 'HALAQAH' ? 'selected' : ''}>Halaqah Tahfidz</option>
          </select>
          <select id="f-status" class="field text-sm">
            <option value="ALL">Semua Status Seleksi</option>
            ${Object.entries(S.STATUS).map(([k, v]) => `<option value="${k}" ${state.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <select id="f-pay" class="field text-sm">
            <option value="ALL">Semua Status Pembayaran</option>
            ${Object.entries(S.PAYMENT).map(([k, v]) => `<option value="${k}" ${state.pay === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </div>

        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Registrasi</th>
                <th>Calon Santri</th>
                <th>Unit & Gelombang</th>
                <th>Wali & WhatsApp</th>
                <th>Pembayaran</th>
                <th>Status Seleksi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody id="adm-tbody"></tbody>
          </table>
        </div>
      </div>
    </section>`;

  refreshIcons();
  bindControls(rows);
  renderRows(rows);
}

function bindControls(rows) {
  document.getElementById('adm-logout-btn').onclick = () => { S.logoutAdmin(); renderLogin(); };
  document.getElementById('toggle-announce-btn').onclick = () => {
    const cur = S.getSettings().announcementOpen;
    S.saveSettings({ announcementOpen: !cur });
    toast(`Pengumuman sekarang ${!cur ? 'DIBUKA' : 'DITUTUP'}.`, 'info');
    renderDashboard();
  };
  
  const prevBtn = document.getElementById('preview-excel-btn');
  if (prevBtn) prevBtn.onclick = () => openExcelPreview(rows);

  const expBtn = document.getElementById('export-excel-btn');
  if (expBtn) expBtn.onclick = () => exportExcel(rows);

  const addBtn = document.getElementById('add-manual-btn');
  if (addBtn) addBtn.onclick = () => openAddManualModal();

  ['q', 'unit', 'status', 'pay'].forEach(k => {
    const el = document.getElementById('f-' + k);
    if (el) {
      el.oninput = el.onchange = () => {
        state[k] = el.value;
        renderRows(rows);
      };
    }
  });
}

// ------------------------------------------------------------------------
// 3. TAMBAH PENDAFTAR OFFLINE / MANUAL
// ------------------------------------------------------------------------
function openAddManualModal() {
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="card max-w-lg w-full p-6 sm:p-8 my-auto space-y-4 fade-up" onclick="event.stopPropagation()">
      <div class="flex items-center justify-between border-b border-slate-200 pb-3">
        <div>
          <h3 class="font-extrabold text-lg text-slate-900">Tambah Pendaftar Offline / Manual</h3>
          <p class="text-xs text-slate-500">Input pendaftaran langsung oleh panitia sekretariat</p>
        </div>
        <button id="add-m-close" class="p-2 rounded-lg hover:bg-slate-100 text-slate-500"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <form id="add-manual-form" class="space-y-3 text-sm">
        <div>
          <label class="label">Pilihan Unit Pendidikan</label>
          <select id="am-unit" class="field" required>
            <option value="TAUD">PAUD / TK Islam (TAUD Al-Umm)</option>
            <option value="SDIT" selected>SD IT / MI Al-Umm Tabalong</option>
            <option value="HALAQAH">Halaqah Tahfidz Anak & Pra-Remaja</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label">Nama Lengkap Santri</label>
            <input id="am-nama" class="field" placeholder="Nama calon santri" required />
          </div>
          <div>
            <label class="label">Jenis Kelamin</label>
            <select id="am-jk" class="field">
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label">Nama Ayah / Wali</label>
            <input id="am-ayah" class="field" placeholder="Nama ayah" required />
          </div>
          <div>
            <label class="label">Nomor WhatsApp Wali</label>
            <input id="am-wa" class="field" placeholder="08xxxxxxxxxx" required />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label">Kecamatan Domisili</label>
            <input id="am-kec" class="field" value="Murung Pudak" required />
          </div>
          <div>
            <label class="label">Status Pembayaran</label>
            <select id="am-pay" class="field">
              <option value="BELUM">Belum Bayar</option>
              <option value="LUNAS">Sudah Bayar Lunas (Tunai/Transfer)</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn-primary w-full py-3 mt-4">
          <i data-lucide="save" class="w-4 h-4 text-amber-300"></i> Simpan Pendaftar Baru
        </button>
      </form>
    </div>`;

  refreshIcons();
  document.getElementById('add-m-close').onclick = () => modal.classList.add('hidden');

  document.getElementById('add-manual-form').onsubmit = async e => {
    e.preventDefault();
    const unit = document.getElementById('am-unit').value;
    const uObj = S.UNITS[unit] || S.UNITS.SDIT;
    const rand = Math.floor(1000 + Math.random() * 9000);
    const reg = `PSB-ALUMM-${unit}-${rand}`;
    const payStatus = document.getElementById('am-pay').value;

    const newRow = {
      regNumber: reg,
      unitCode: unit,
      unitName: uObj.name,
      gelombang: 'Gelombang 1',
      namaSantri: document.getElementById('am-nama').value.trim(),
      jenisKelamin: document.getElementById('am-jk').value,
      nikSantri: '630901' + Math.floor(1000000000 + Math.random() * 9000000000),
      noKk: '630901' + Math.floor(2000000000 + Math.random() * 9000000000),
      tempatLahir: 'Tabalong',
      tanggalLahir: '2020-05-15',
      hafalanTerakhir: 'Iqra 3',
      asalSekolah: '-',
      namaAyah: document.getElementById('am-ayah').value.trim(),
      namaIbu: 'Ibu ' + document.getElementById('am-nama').value.trim().split(' ')[0],
      pekerjaanOrtu: 'Wiraswasta',
      noWa: document.getElementById('am-wa').value.trim(),
      kecamatan: document.getElementById('am-kec').value.trim(),
      alamatDomisili: 'Kec. ' + document.getElementById('am-kec').value.trim() + ', Tabalong',
      catatanKhusus: 'Pendaftaran manual via Panitia Sekretariat',
      skemaBeasiswa: false,
      payment: {
        status: payStatus,
        amount: uObj.pendaftaran,
        bank: 'Tunai di Sekretariat',
        paidAt: payStatus === 'LUNAS' ? new Date().toISOString() : null,
        proof: null
      }
    };

    await S.createRegistration(newRow);
    toast(`Pendaftar baru ${newRow.namaSantri} (${reg}) berhasil disimpan.`, 'success');
    modal.classList.add('hidden');
    renderDashboard();
  };
}

// ------------------------------------------------------------------------
// 4. RENDER TABEL & MODAL DETAIL
// ------------------------------------------------------------------------
function renderRows(rows) {
  const q = state.q.trim().toLowerCase();
  const filtered = rows.filter(r => {
    if (state.unit !== 'ALL' && r.unitCode !== state.unit) return false;
    if (state.status !== 'ALL' && r.status !== state.status) return false;
    if (state.pay !== 'ALL' && (r.payment?.status || 'BELUM') !== state.pay) return false;
    if (q && !`${r.regNumber} ${r.namaSantri} ${r.namaAyah} ${r.noWa}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('adm-tbody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-slate-400">Tidak ada data pendaftar yang cocok dengan filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(r => `
    <tr data-reg="${S.esc(r.regNumber)}">
      <td class="font-mono font-bold text-xs text-[#065F46]">${S.esc(r.regNumber)}</td>
      <td>
        <p class="font-bold text-slate-900">${S.esc(r.namaSantri)}</p>
        <p class="text-xs text-slate-400">${S.esc(r.jenisKelamin)} • Hafalan: ${S.esc(r.hafalanTerakhir)}</p>
      </td>
      <td>
        <p class="font-semibold text-slate-800">${S.esc(S.UNITS[r.unitCode]?.short || r.unitCode)}</p>
        <p class="text-xs text-slate-400">${S.esc(r.gelombang)}</p>
      </td>
      <td>
        <p class="font-medium text-slate-800">${S.esc(r.namaAyah)}</p>
        <p class="font-mono text-xs text-emerald-700">${S.esc(r.noWa)}</p>
      </td>
      <td>${S.badge(S.PAYMENT, r.payment?.status || 'BELUM')}</td>
      <td>${S.badge(S.STATUS, r.status)}</td>
      <td>
        <button type="button" class="px-3 py-1.5 rounded-lg bg-emerald-50 text-[#065F46] hover:bg-emerald-100 font-bold text-xs">
          Kelola
        </button>
      </td>
    </tr>`).join('');

  tbody.querySelectorAll('tr[data-reg]').forEach(tr => {
    tr.onclick = () => openDetailModal(tr.dataset.reg);
  });
}

async function openDetailModal(reg) {
  const r = await S.get(reg);
  if (!r) return;
  const pay = r.payment || { status: 'BELUM' };
  const jt = r.jadwalTes || { tanggal: '2027-02-06', jam: '08:30', lokasi: 'Kampus Yayasan Al-Umm Gunung Batu, Murung Pudak' };
  const nilai = r.nilai || { quran: 85, adab: 88, kesiapan: 85 };

  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="card max-w-3xl w-full p-6 sm:p-8 my-auto space-y-6 fade-up" onclick="event.stopPropagation()">
      <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <span class="font-mono text-xs font-bold text-[#065F46]">${S.esc(r.regNumber)}</span>
          <h2 class="text-xl font-extrabold text-slate-900">${S.esc(r.namaSantri)}</h2>
          <p class="text-xs text-slate-500">${S.esc(r.unitName)} • Wali: ${S.esc(r.namaAyah)} (${S.esc(r.noWa)})</p>
        </div>
        <button id="m-close" class="p-2 rounded-lg hover:bg-slate-100 text-slate-500"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <div class="grid md:grid-cols-2 gap-5 text-sm">
        <!-- 1. Status & Verifikasi Berkas -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="font-extrabold text-xs uppercase tracking-wider text-[#065F46]">1. Status Seleksi & Berkas</h3>
          <select id="m-status" class="field text-sm">
            ${Object.entries(S.STATUS).map(([k, v]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <input id="m-note" class="field text-sm" placeholder="Catatan verifikasi untuk wali santri..." value="${S.esc(r.catatanAdmin || '')}" />
          <button id="m-save-status" class="btn-primary w-full text-xs py-2.5"><i data-lucide="check" class="w-4 h-4"></i>Simpan Status Seleksi</button>
        </div>

        <!-- 2. Verifikasi Pembayaran Formulir -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-extrabold text-xs uppercase tracking-wider text-[#065F46]">2. Pembayaran Formulir</h3>
            ${S.badge(S.PAYMENT, pay.status)}
          </div>
          ${pay.proof ? `<img src="${pay.proof}" class="h-24 rounded-xl object-cover border" alt="Bukti Transfer" />` : `<p class="text-xs text-slate-500">Pengirim: ${S.esc(pay.sender || r.namaAyah)} • ${S.esc(pay.bank || 'BSI / Kalsel Syariah')}</p>`}
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="m-pay-ok" class="btn-primary text-xs py-2"><i data-lucide="badge-check" class="w-4 h-4"></i>Set Lunas</button>
            <button id="m-pay-reject" class="btn-danger text-xs py-2"><i data-lucide="x-circle" class="w-4 h-4"></i>Tolak Bukti</button>
          </div>
        </div>

        <!-- 3. Jadwal Observasi & Wawancara -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="font-extrabold text-xs uppercase tracking-wider text-[#065F46]">3. Jadwal Observasi & Wawancara</h3>
          <div class="grid grid-cols-2 gap-2">
            <input id="m-jt-date" type="date" class="field text-xs" value="${S.esc(jt.tanggal)}" />
            <input id="m-jt-time" type="time" class="field text-xs" value="${S.esc(jt.jam)}" />
          </div>
          <input id="m-jt-loc" class="field text-xs" value="${S.esc(jt.lokasi)}" placeholder="Lokasi observasi" />
          <button id="m-save-jt" class="btn-ghost w-full text-xs py-2"><i data-lucide="calendar-check" class="w-4 h-4"></i>Tetapkan Jadwal Observasi</button>
        </div>

        <!-- 4. Penilaian Observasi & Kelulusan -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="font-extrabold text-xs uppercase tracking-wider text-[#065F46]">4. Nilai Observasi (0–100)</h3>
          <div class="grid grid-cols-3 gap-2 text-xs">
            <div><label class="label">Al-Qur'an</label><input id="m-n-quran" type="number" min="0" max="100" class="field text-xs" value="${nilai.quran}" /></div>
            <div><label class="label">Adab</label><input id="m-n-adab" type="number" min="0" max="100" class="field text-xs" value="${nilai.adab}" /></div>
            <div><label class="label">Kesiapan</label><input id="m-n-siap" type="number" min="0" max="100" class="field text-xs" value="${nilai.kesiapan}" /></div>
          </div>
          <button id="m-save-lulus" class="btn-gold w-full text-xs py-2.5"><i data-lucide="award" class="w-4 h-4"></i>Simpan Nilai & Nyatakan Diterima</button>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
        <div class="flex flex-wrap gap-2">
          <a href="kartu.html?reg=${encodeURIComponent(r.regNumber)}" target="_blank" class="btn-ghost text-xs"><i data-lucide="printer" class="w-4 h-4"></i>Cetak Kartu</a>
          <a href="https://wa.me/62${S.normPhone(r.noWa).slice(1)}?text=${encodeURIComponent(`Bismillah, Assalamu'alaikum Bapak/Ibu wali dari ananda *${r.namaSantri}* (No. Reg: *${r.regNumber}*). Kami dari Panitia PSB Yayasan Al-Umm Tabalong menginformasikan bahwa status pendaftaran ananda saat ini: *${S.STATUS[r.status]?.label || r.status}*.`)}" target="_blank" class="btn-ghost text-xs"><i data-lucide="message-circle" class="w-4 h-4 text-emerald-600"></i>Hubungi Wali</a>
        </div>
        <button id="m-delete" class="btn-danger text-xs"><i data-lucide="trash-2" class="w-4 h-4"></i>Hapus Data</button>
      </div>
    </div>`;

  refreshIcons();
  modal.onclick = () => modal.classList.add('hidden');
  document.getElementById('m-close').onclick = () => modal.classList.add('hidden');

  document.getElementById('m-save-status').onclick = async () => {
    const st = document.getElementById('m-status').value;
    const note = document.getElementById('m-note').value.trim();
    await S.setStatus(r.regNumber, st, note || `Status diperbarui menjadi ${S.STATUS[st]?.label}`, {
      catatanAdmin: note,
      announced: ['LULUS', 'CADANGAN', 'TIDAK_LULUS'].includes(st)
    });
    toast('Status seleksi berhasil diperbarui.', 'success');
    modal.classList.add('hidden');
    renderDashboard();
  };

  document.getElementById('m-pay-ok').onclick = async () => {
    await S.setPayment(r.regNumber, { status: 'LUNAS', paidAt: new Date().toISOString() }, 'Pembayaran biaya formulir dikonfirmasi LUNAS oleh panitia.');
    toast('Pembayaran dikonfirmasi Lunas.', 'success');
    modal.classList.add('hidden');
    renderDashboard();
  };

  document.getElementById('m-pay-reject').onclick = async () => {
    await S.setPayment(r.regNumber, { status: 'DITOLAK', note: 'Bukti transfer kurang jelas / nominal belum sesuai.' }, 'Bukti pembayaran ditolak panitia.');
    toast('Bukti pembayaran ditandai ditolak.', 'info');
    modal.classList.add('hidden');
    renderDashboard();
  };

  document.getElementById('m-save-jt').onclick = async () => {
    const jadwalTes = {
      tanggal: document.getElementById('m-jt-date').value,
      jam: document.getElementById('m-jt-time').value,
      lokasi: document.getElementById('m-jt-loc').value.trim()
    };
    await S.setStatus(r.regNumber, 'JADWAL_TES', `Dijadwalkan observasi pada ${jadwalTes.tanggal} pukul ${jadwalTes.jam} WITA.`, { jadwalTes });
    toast('Jadwal observasi berhasil disimpan.', 'success');
    modal.classList.add('hidden');
    renderDashboard();
  };

  document.getElementById('m-save-lulus').onclick = async () => {
    const nilaiBaru = {
      quran: Number(document.getElementById('m-n-quran').value || 85),
      adab: Number(document.getElementById('m-n-adab').value || 85),
      kesiapan: Number(document.getElementById('m-n-siap').value || 85)
    };
    await S.setStatus(r.regNumber, 'LULUS', 'Selamat! Dinyatakan DITERIMA berdasarkan hasil observasi & wawancara.', {
      nilai: nilaiBaru,
      announced: true
    });
    toast('Nilai disimpan & santri dinyatakan LULUS.', 'success');
    modal.classList.add('hidden');
    renderDashboard();
  };

  document.getElementById('m-delete').onclick = async () => {
    if (!confirm(`Hapus data pendaftaran ${r.namaSantri} (${r.regNumber})?`)) return;
    await S.remove(r.regNumber);
    toast('Data pendaftar dihapus.', 'info');
    modal.classList.add('hidden');
    renderDashboard();
  };
}

// ------------------------------------------------------------------------
// 5. FITUR EKSPOR EXCEL & CSV
// ------------------------------------------------------------------------
function exportExcel(rows) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const admin = S.getAdminUser() || { name: 'Panitia PSB' };

  const tableRows = rows.map((r, i) => {
    const fee = S.feeFor(r);
    const avg = r.nilai ? ((Number(r.nilai.quran || 0) + Number(r.nilai.adab || 0) + Number(r.nilai.kesiapan || 0)) / 3).toFixed(1) : '-';
    const st = S.STATUS[r.status] || { label: r.status };
    const pay = S.PAYMENT[r.payment?.status || 'BELUM'] || { label: 'Belum' };
    const bgRow = i % 2 === 0 ? '#FFFFFF' : '#F8FAFC';

    const stBg = r.status === 'LULUS' ? '#D1FAE5' : r.status === 'CADANGAN' ? '#FEF3C7' : (r.status === 'DITOLAK' || r.status === 'TIDAK_LULUS') ? '#FFE4E6' : '#E0F2FE';
    const stColor = r.status === 'LULUS' ? '#065F46' : r.status === 'CADANGAN' ? '#92400E' : (r.status === 'DITOLAK' || r.status === 'TIDAK_LULUS') ? '#9F1239' : '#075985';

    const payBg = r.payment?.status === 'LUNAS' ? '#D1FAE5' : r.payment?.status === 'MENUNGGU' ? '#FEF3C7' : '#F1F5F9';
    const payColor = r.payment?.status === 'LUNAS' ? '#065F46' : r.payment?.status === 'MENUNGGU' ? '#92400E' : '#475569';

    return `
      <tr style="background-color: ${bgRow};">
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${i + 1}</td>
        <td style="border: 1px solid #CBD5E1; mso-number-format:'\\@'; font-weight: bold; color: #065F46; padding: 6px;">${S.esc(r.regNumber)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(S.UNITS[r.unitCode]?.short || r.unitCode)}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${S.esc(r.gelombang)}</td>
        <td style="border: 1px solid #CBD5E1; font-weight: bold; padding: 6px;">${S.esc(r.namaSantri)}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${S.esc(r.jenisKelamin)}</td>
        <td style="border: 1px solid #CBD5E1; mso-number-format:'\\@'; text-align: center; padding: 6px;">${S.esc(r.nikSantri)}</td>
        <td style="border: 1px solid #CBD5E1; mso-number-format:'\\@'; text-align: center; padding: 6px;">${S.esc(r.noKk)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.tempatLahir)}, ${S.fmtDate(r.tanggalLahir, false)}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${S.esc(r.hafalanTerakhir)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.namaAyah)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.namaIbu)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.pekerjaanOrtu)}</td>
        <td style="border: 1px solid #CBD5E1; mso-number-format:'\\@'; text-align: center; color: #065F46; font-weight: bold; padding: 6px;">${S.esc(r.noWa)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.kecamatan)}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.alamatDomisili)}</td>
        <td style="border: 1px solid #CBD5E1; mso-number-format:'\\#\\,\\#\\#0'; text-align: right; padding: 6px;">${fee.pendaftaran}</td>
        <td style="border: 1px solid #CBD5E1; background-color: ${payBg}; color: ${payColor}; font-weight: bold; text-align: center; padding: 6px;">${S.esc(pay.label)}</td>
        <td style="border: 1px solid #CBD5E1; background-color: ${stBg}; color: ${stColor}; font-weight: bold; text-align: center; padding: 6px;">${S.esc(st.label)}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${r.nilai?.quran ?? '-'}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${r.nilai?.adab ?? '-'}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${r.nilai?.kesiapan ?? '-'}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; font-weight: bold; padding: 6px;">${avg}</td>
        <td style="border: 1px solid #CBD5E1; padding: 6px;">${S.esc(r.catatanAdmin || '-')}</td>
        <td style="border: 1px solid #CBD5E1; text-align: center; padding: 6px;">${S.fmtDate(r.createdAt)}</td>
      </tr>`;
  }).join('');

  const lunasCount = rows.filter(r => r.payment?.status === 'LUNAS').length;
  const lulusCount = rows.filter(r => r.status === 'LULUS').length;

  const excelTemplate = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
      <style>
        body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; font-size: 10pt; color: #1E293B; }
        .kop-1 { background-color: #04382B; color: #FFFFFF; font-size: 15pt; font-weight: bold; text-align: center; height: 35px; }
        .kop-2 { background-color: #065F46; color: #FEF3C7; font-size: 11pt; font-weight: bold; text-align: center; height: 26px; }
        .kop-3 { background-color: #F8FAFC; color: #64748B; font-size: 9pt; text-align: center; height: 22px; font-style: italic; }
        .th-col { background-color: #064E3B; color: #FFFFFF; font-size: 9.5pt; font-weight: bold; text-align: center; border: 1px solid #04382B; padding: 8px 6px; }
        .footer-summary { background-color: #ECFDF5; font-weight: bold; color: #065F46; font-size: 10pt; border: 1px solid #10B981; }
      </style>
    </head>
    <body>
      <table border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
        <tr>
          <td colspan="25" class="kop-1">YAYASAN AL-UMM TABALONG — SEKRETARIAT PSB ONLINE 2026/2027</td>
        </tr>
        <tr>
          <td colspan="25" class="kop-2">REKAPITULASI RESMI PENDAFTARAN SANTRI BARU (TAUD, SD IT, &amp; HALAQAH TAHFIDZ)</td>
        </tr>
        <tr>
          <td colspan="25" class="kop-3">Kampus: Jl. Ir. PHM. Noor, Gunung Batu, Murung Pudak, Tabalong • Diekspor pada: ${dateStr} pukul ${timeStr} WITA oleh: ${admin.name}</td>
        </tr>
        <tr><td colspan="25" style="height: 12px;"></td></tr>
        <thead>
          <tr>
            <th class="th-col" style="width: 40px;">No</th>
            <th class="th-col" style="width: 140px;">No. Registrasi</th>
            <th class="th-col" style="width: 130px;">Unit Pendidikan</th>
            <th class="th-col" style="width: 90px;">Gelombang</th>
            <th class="th-col" style="width: 180px;">Nama Calon Santri</th>
            <th class="th-col" style="width: 70px;">L / P</th>
            <th class="th-col" style="width: 140px;">NIK Santri</th>
            <th class="th-col" style="width: 140px;">Nomor KK</th>
            <th class="th-col" style="width: 150px;">Tempat, Tgl Lahir</th>
            <th class="th-col" style="width: 120px;">Capaian Hafalan</th>
            <th class="th-col" style="width: 140px;">Nama Ayah</th>
            <th class="th-col" style="width: 140px;">Nama Ibu</th>
            <th class="th-col" style="width: 120px;">Pekerjaan Ortu</th>
            <th class="th-col" style="width: 120px;">No. WhatsApp</th>
            <th class="th-col" style="width: 110px;">Kecamatan</th>
            <th class="th-col" style="width: 200px;">Alamat Domisili</th>
            <th class="th-col" style="width: 100px;">Biaya Formulir</th>
            <th class="th-col" style="width: 120px;">Status Pembayaran</th>
            <th class="th-col" style="width: 130px;">Status Seleksi</th>
            <th class="th-col" style="width: 70px;">Al-Qur'an</th>
            <th class="th-col" style="width: 60px;">Adab</th>
            <th class="th-col" style="width: 60px;">Kesiapan</th>
            <th class="th-col" style="width: 70px;">Rata-rata</th>
            <th class="th-col" style="width: 160px;">Catatan Panitia</th>
            <th class="th-col" style="width: 130px;">Tanggal Daftar</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4" class="footer-summary" style="padding: 8px; text-align: left;">TOTAL PENDAFTAR: ${rows.length} SANTRI</td>
            <td colspan="12" class="footer-summary" style="padding: 8px; text-align: left;">TERVERIFIKASI / LUNAS: ${lunasCount} Santri • DITERIMA (LULUS): ${lulusCount} Santri</td>
            <td colspan="9" class="footer-summary" style="padding: 8px; text-align: right;">Yayasan Al-Umm Tabalong</td>
          </tr>
        </tfoot>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF' + excelTemplate], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Rekapitulasi-PSB-Yayasan-Al-Umm-Tabalong-${now.toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('File Excel resmi (.xls) berhasil diunduh.', 'success');
}

function exportCsv(rows) {
  const headers = ['No Registrasi', 'Unit', 'Gelombang', 'Nama Santri', 'JK', 'NIK', 'No KK', 'Tanggal Lahir', 'Hafalan', 'Nama Ayah', 'Nama Ibu', 'No WA', 'Kecamatan', 'Alamat', 'Status Seleksi', 'Status Bayar'];
  const csvRows = [
    headers.join(','),
    ...rows.map(r => [
      r.regNumber, r.unitCode, r.gelombang, `"${(r.namaSantri || '').replace(/"/g, '""')}"`,
      r.jenisKelamin, `'${r.nikSantri}`, `'${r.noKk}`, r.tanggalLahir, `"${r.hafalanTerakhir}"`,
      `"${r.namaAyah}"`, `"${r.namaIbu}"`, `'${r.noWa}`, `"${r.kecamatan}"`, `"${(r.alamatDomisili || '').replace(/"/g, '""')}"`,
      r.status, r.payment?.status || 'BELUM'
    ].join(','))
  ];
  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Data-PSB-Al-Umm-Tabalong-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ------------------------------------------------------------------------
// 6. MODAL PRATINJAU LEMBAR KERJA EXCEL INTERAKTIF
// ------------------------------------------------------------------------
function openExcelPreview(rows) {
  currentPreviewRows = rows;
  previewUnit = 'ALL';
  previewSearch = '';

  // Buka backdrop modal
  exModal.classList.remove('hidden');

  // Perbarui angka counter tab
  const tabAll = document.getElementById('ex-tab-count-all');
  const tabTaud = document.getElementById('ex-tab-count-taud');
  const tabSdit = document.getElementById('ex-tab-count-sdit');
  const tabHalaqah = document.getElementById('ex-tab-count-halaqah');

  if (tabAll) tabAll.textContent = `(${rows.length})`;
  if (tabTaud) tabTaud.textContent = `(${rows.filter(r => r.unitCode === 'TAUD').length})`;
  if (tabSdit) tabSdit.textContent = `(${rows.filter(r => r.unitCode === 'SDIT').length})`;
  if (tabHalaqah) tabHalaqah.textContent = `(${rows.filter(r => r.unitCode === 'HALAQAH').length})`;

  // Reset tab styling
  document.querySelectorAll('.ex-tab-btn').forEach(b => {
    if (b.dataset.sheet === 'ALL') {
      b.className = 'ex-tab-btn px-3 py-1 rounded-lg text-xs font-bold bg-white text-[#107C41] shadow-sm';
    } else {
      b.className = 'ex-tab-btn px-3 py-1 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900';
    }
  });

  const searchInput = document.getElementById('excel-prev-search');
  if (searchInput) {
    searchInput.value = '';
    searchInput.oninput = () => {
      previewSearch = searchInput.value;
      updateExcelGrid();
    };
  }

  // Setup tab click listeners
  document.querySelectorAll('.ex-tab-btn').forEach(btn => {
    btn.onclick = () => {
      previewUnit = btn.dataset.sheet;
      document.querySelectorAll('.ex-tab-btn').forEach(b => {
        if (b.dataset.sheet === previewUnit) {
          b.className = 'ex-tab-btn px-3 py-1 rounded-lg text-xs font-bold bg-white text-[#107C41] shadow-sm';
        } else {
          b.className = 'ex-tab-btn px-3 py-1 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900';
        }
      });
      const sheetNameEl = document.getElementById('excel-sheet-name');
      if (sheetNameEl) {
        sheetNameEl.textContent = previewUnit === 'ALL' ? 'Semua Unit' : (S.UNITS[previewUnit]?.name || previewUnit);
      }
      updateExcelGrid();
    };
  });

  // Action buttons
  const dlXlsBtn = document.getElementById('ex-prev-dl-xls');
  if (dlXlsBtn) {
    dlXlsBtn.onclick = () => {
      const filtered = previewUnit === 'ALL' ? rows : rows.filter(r => r.unitCode === previewUnit);
      exportExcel(filtered);
    };
  }

  const dlCsvBtn = document.getElementById('ex-prev-dl-csv');
  if (dlCsvBtn) {
    dlCsvBtn.onclick = () => {
      const filtered = previewUnit === 'ALL' ? rows : rows.filter(r => r.unitCode === previewUnit);
      exportCsv(filtered);
    };
  }

  const printBtn = document.getElementById('ex-prev-print');
  if (printBtn) {
    printBtn.onclick = () => window.print();
  }

  const closeBtn = document.getElementById('ex-prev-close');
  if (closeBtn) {
    closeBtn.onclick = () => exModal.classList.add('hidden');
  }

  exModal.onclick = (e) => {
    if (e.target === exModal) exModal.classList.add('hidden');
  };

  updateExcelGrid();
  refreshIcons();
}

function updateExcelGrid() {
  const rows = currentPreviewRows;
  const q = previewSearch.trim().toLowerCase();
  const filtered = rows.filter(r => {
    if (previewUnit !== 'ALL' && r.unitCode !== previewUnit) return false;
    if (q && !`${r.regNumber} ${r.namaSantri} ${r.namaAyah} ${r.noWa} ${r.unitCode} ${r.status} ${r.payment?.status}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('excel-grid-tbody');
  if (!tbody) return;

  if (!filtered.length) {
    tbody.innerHTML = `
      <tr>
        <td class="excel-row-num">5</td>
        <td colspan="25" class="text-center py-8 text-slate-400 italic">Tidak ada baris data yang cocok dengan pencarian sheet ini.</td>
      </tr>`;
  } else {
    tbody.innerHTML = filtered.map((r, idx) => {
      const rowIdx = idx + 5;
      const fee = S.feeFor(r);
      const avg = r.nilai ? ((Number(r.nilai.quran || 0) + Number(r.nilai.adab || 0) + Number(r.nilai.kesiapan || 0)) / 3).toFixed(1) : '-';
      const st = S.STATUS[r.status] || { label: r.status, color: 'slate' };
      const pay = S.PAYMENT[r.payment?.status || 'BELUM'] || { label: 'Belum', color: 'slate' };

      return `
        <tr class="hover:bg-emerald-50/60 transition-colors">
          <td class="excel-row-num">${rowIdx}</td>
          <td class="text-center font-mono text-slate-500">${idx + 1}</td>
          <td class="font-mono font-bold text-[#065F46] bg-emerald-50/40">${S.esc(r.regNumber)}</td>
          <td class="font-semibold text-slate-800">${S.esc(S.UNITS[r.unitCode]?.short || r.unitCode)}</td>
          <td class="text-center text-slate-500">${S.esc(r.gelombang)}</td>
          <td class="font-bold text-slate-900">${S.esc(r.namaSantri)}</td>
          <td class="text-center">${S.esc(r.jenisKelamin)}</td>
          <td class="font-mono text-center text-slate-700">${S.esc(r.nikSantri)}</td>
          <td class="font-mono text-center text-slate-700">${S.esc(r.noKk)}</td>
          <td>${S.esc(r.tempatLahir)}, ${S.fmtDate(r.tanggalLahir, false)}</td>
          <td class="text-amber-800 font-semibold">${S.esc(r.hafalanTerakhir)}</td>
          <td>${S.esc(r.namaAyah)}</td>
          <td>${S.esc(r.namaIbu)}</td>
          <td>${S.esc(r.pekerjaanOrtu)}</td>
          <td class="font-mono font-bold text-emerald-700 text-center">${S.esc(r.noWa)}</td>
          <td>${S.esc(r.kecamatan)}</td>
          <td class="truncate max-w-[200px]" title="${S.esc(r.alamatDomisili)}">${S.esc(r.alamatDomisili)}</td>
          <td class="font-mono text-right font-semibold">${S.rupiah(fee.pendaftaran)}</td>
          <td class="text-center font-bold text-xs"><span class="badge badge-${pay.color}">${S.esc(pay.label)}</span></td>
          <td class="text-center font-bold text-xs"><span class="badge badge-${st.color}">${S.esc(st.label)}</span></td>
          <td class="text-center font-mono">${r.nilai?.quran ?? '-'}</td>
          <td class="text-center font-mono">${r.nilai?.adab ?? '-'}</td>
          <td class="text-center font-mono">${r.nilai?.kesiapan ?? '-'}</td>
          <td class="text-center font-mono font-bold text-[#065F46]">${avg}</td>
          <td class="text-xs text-slate-500 max-w-[160px] truncate" title="${S.esc(r.catatanAdmin || '')}">${S.esc(r.catatanAdmin || '-')}</td>
          <td class="text-center text-xs text-slate-500">${S.fmtDate(r.createdAt)}</td>
        </tr>`;
    }).join('');
  }

  const countEl = document.getElementById('excel-row-count');
  if (countEl) countEl.textContent = `${filtered.length} baris pendaftar`;

  const totalStripEl = document.getElementById('excel-info-total');
  if (totalStripEl) totalStripEl.textContent = `${filtered.length} Santri`;

  const rangeEl = document.getElementById('excel-cell-range');
  if (rangeEl) rangeEl.textContent = `A1:Y${filtered.length + 4}`;
}

// ------------------------------------------------------------------------
// INISIALISASI HALAMAN ADMIN
// ------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  if (S.isAdmin()) {
    renderDashboard();
  } else {
    renderLogin();
  }
});

