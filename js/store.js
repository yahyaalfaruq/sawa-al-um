/**
 * ============================================================================
 * PSB STORE — Lapisan Data Bersama (LocalStorage, siap migrasi ke Supabase)
 * Dipakai oleh: index, status, akun, pembayaran, kartu, pengumuman, admin
 * ============================================================================
 * Untuk migrasi ke Supabase: ganti implementasi fungsi di objek `driver`
 * (list / get / upsert / remove) dengan fetch ke REST API Supabase tabel
 * `psb_registrations`. Seluruh halaman hanya memanggil PSBStore.*.
 */
(function () {
  const KEYS = {
    db: 'psb_alumm_db_v2',
    legacy: 'psb_alumm_submissions',
    session: 'psb_alumm_wali_session',
    admin: 'psb_alumm_admin_session',
    settings: 'psb_alumm_settings'
  };

  const ADMIN_ACCOUNTS = [
    { username: 'admin', password: 'admin123', name: 'Administrator PSB', role: 'Super Admin' },
    { username: 'panitia', password: 'alumm2026', name: 'Ust. Ahmad Fauzi, S.Pd.I', role: 'Ketua Panitia PSB' },
    { username: 'bendahara', password: 'keuangan2026', name: 'Ust. Salman Al-Farisi', role: 'Bendahara PSB' },
    { username: 'penguji', password: 'tahfidz2026', name: 'Ust. Abdurrahman Al-Hafizh', role: 'Tim Penguji Observasi' }
  ];

  const UNITS = {
    TAUD: {
      code: 'TAUD', short: 'PAUD / TK TAUD', name: 'PAUD / KB / TK Islam (TAUD Al-Umm)',
      tagline: 'Tahfizh Anak Usia Dini', age: 'Usia 3,5 – 6 Tahun', quota: 40,
      image: 'assets/images/gedung-taud.jpg', pendaftaran: 150000, gedung1: 1750000, gedung2: 2250000, seragam: 850000, spp: 250000
    },
    SDIT: {
      code: 'SDIT', short: 'SD IT / MI Al-Umm', name: 'SD IT / Madrasah Ibtidaiyah Al-Umm',
      tagline: 'Pendidikan Dasar Islam Terpadu', age: 'Usia Minimal 6 Tahun', quota: 56,
      image: 'assets/images/ruang-tahfidz.jpg', pendaftaran: 200000, gedung1: 2800000, gedung2: 3500000, seragam: 1150000, spp: 325000
    },
    HALAQAH: {
      code: 'HALAQAH', short: 'Halaqah Tahfidz', name: 'Program Halaqah Tahfidz Anak & Pra-Remaja',
      tagline: 'Program Sore / Akhir Pekan', age: 'Usia 6 – 15 Tahun', quota: 60,
      image: 'assets/images/kajian-halaqah.png', pendaftaran: 100000, gedung1: 350000, gedung2: 500000, seragam: 250000, spp: 150000
    }
  };

  const STATUS = {
    MENUNGGU_VERIFIKASI: { label: 'Menunggu Verifikasi', color: 'amber', step: 1 },
    TERVERIFIKASI: { label: 'Berkas Terverifikasi', color: 'sky', step: 2 },
    JADWAL_TES: { label: 'Terjadwal Observasi', color: 'indigo', step: 3 },
    LULUS: { label: 'Diterima', color: 'emerald', step: 4 },
    CADANGAN: { label: 'Cadangan', color: 'orange', step: 4 },
    TIDAK_LULUS: { label: 'Belum Diterima', color: 'rose', step: 4 },
    DITOLAK: { label: 'Berkas Ditolak', color: 'rose', step: 1 }
  };

  const PAYMENT = {
    BELUM: { label: 'Belum Bayar', color: 'slate' },
    MENUNGGU: { label: 'Menunggu Konfirmasi', color: 'amber' },
    LUNAS: { label: 'Lunas', color: 'emerald' },
    DITOLAK: { label: 'Bukti Ditolak', color: 'rose' }
  };

  const BANKS = [
    { bank: 'Bank Syariah Indonesia (BSI)', number: '7212026001', holder: 'Yayasan Al-Umm Tabalong' },
    { bank: 'Bank Kalsel Syariah', number: '0260012026', holder: 'Yayasan Al-Umm Tabalong' }
  ];

  // ---------------------------------------------------------------- driver
  const driver = {
    _read() {
      try { return JSON.parse(localStorage.getItem(KEYS.db) || '[]'); } catch { return []; }
    },
    _write(rows) { localStorage.setItem(KEYS.db, JSON.stringify(rows)); },
    async list() { return this._read(); },
    async get(regNumber) {
      const key = String(regNumber || '').trim().toUpperCase();
      return this._read().find(r => r.regNumber.toUpperCase() === key) || null;
    },
    async upsert(row) {
      const rows = this._read();
      const i = rows.findIndex(r => r.regNumber === row.regNumber);
      row.updatedAt = new Date().toISOString();
      if (i >= 0) rows[i] = row; else rows.unshift(row);
      this._write(rows);
      return row;
    },
    async remove(regNumber) {
      this._write(this._read().filter(r => r.regNumber !== regNumber));
    }
  };

  // --------------------------------------------------------------- helpers
  const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);
  const fmtDate = (iso, withTime = true) => {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('id-ID', withTime
      ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normPhone = p => {
    const d = String(p || '').replace(/\D/g, '');
    return d.startsWith('62') ? '0' + d.slice(2) : d;
  };

  function feeFor(row) {
    const u = UNITS[row.unitCode] || UNITS.TAUD;
    const wave2 = /2/.test(row.gelombang || '');
    const gedung = wave2 ? u.gedung2 : u.gedung1;
    return { pendaftaran: u.pendaftaran, gedung, seragam: u.seragam, spp: u.spp, total: u.pendaftaran + gedung + u.seragam + u.spp };
  }

  function normalize(payload) {
    const now = new Date().toISOString();
    return {
      status: 'MENUNGGU_VERIFIKASI',
      createdAt: now,
      timeline: [{ at: now, status: 'MENUNGGU_VERIFIKASI', note: 'Formulir pendaftaran online diterima sistem.' }],
      payment: { status: 'BELUM', history: [] },
      jadwalTes: null,
      catatanAdmin: '',
      nilai: null,
      announced: false,
      ...payload,
      files: payload.files || {}
    };
  }

  /** Kompres gambar ke dataURL kecil agar muat di LocalStorage */
  function compressImage(file, maxSize = 900, quality = 0.72) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        // PDF: simpan metadata saja (demo). Di Supabase → upload ke Storage.
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------------------------------------------------------------- seeds
  function seedIfEmpty() {
    // Migrasi data lama dari app.js versi pertama
    const existing = driver._read();
    const legacy = JSON.parse(localStorage.getItem(KEYS.legacy) || '[]');
    if (legacy.length) {
      legacy.forEach(p => {
        if (!existing.find(r => r.regNumber === p.regNumber)) existing.unshift(normalize(p));
      });
      localStorage.removeItem(KEYS.legacy);
      driver._write(existing);
    }
    if (existing.length) return;

    const names = [
      ['Muhammad Fathan Al-Fatih', 'Laki-laki', 'SDIT', 'LULUS', 'LUNAS'],
      ['Aisyah Humaira Zahra', 'Perempuan', 'TAUD', 'JADWAL_TES', 'LUNAS'],
      ['Abdullah Hafizh Ramadhan', 'Laki-laki', 'HALAQAH', 'TERVERIFIKASI', 'MENUNGGU'],
      ['Fatimah Az-Zahra Nur', 'Perempuan', 'SDIT', 'MENUNGGU_VERIFIKASI', 'BELUM'],
      ['Umar Faruq Hanif', 'Laki-laki', 'TAUD', 'CADANGAN', 'LUNAS'],
      ['Khadijah Salsabila', 'Perempuan', 'HALAQAH', 'LULUS', 'LUNAS'],
      ['Yusuf Ibrahim Akbar', 'Laki-laki', 'SDIT', 'MENUNGGU_VERIFIKASI', 'MENUNGGU']
    ];
    const kec = ['Murung Pudak', 'Tanjung', 'Kelua', 'Tanta', 'Haruai'];
    const rows = names.map(([nama, jk, unit, status, pay], i) => {
      const created = new Date(Date.now() - (i + 1) * 86400000 * 2.3).toISOString();
      const reg = `PSB-ALUMM-${unit}-${1201 + i * 37}`;
      const row = normalize({
        regNumber: reg, unitCode: unit, unitName: UNITS[unit].name,
        gelombang: 'Gelombang 1', namaSantri: nama, jenisKelamin: jk,
        nikSantri: '630901' + String(1000000000 + i * 7919).slice(0, 10), noKk: '630901' + String(2000000000 + i * 3571).slice(0, 10),
        tempatLahir: 'Tanjung', tanggalLahir: unit === 'TAUD' ? '2021-0' + (i % 9 + 1) + '-12' : '2019-0' + (i % 9 + 1) + '-20',
        hafalanTerakhir: ['Iqra 3', 'Juz 30 (sebagian)', 'Juz 30 Lancar', 'Belum Bisa Membaca'][i % 4],
        asalSekolah: '-', namaAyah: 'Bpk. Ahmad ' + nama.split(' ')[1], namaIbu: 'Ibu Siti ' + nama.split(' ').pop(),
        pekerjaanOrtu: ['Karyawan Swasta', 'Wiraswasta', 'PNS', 'Pedagang'][i % 4],
        noWa: '08125100' + String(3000 + i * 11), kecamatan: kec[i % kec.length], alamatDomisili: 'Jl. Contoh RT 0' + (i + 1) + ', Mabuun',
        catatanKhusus: '-', skemaBeasiswa: i === 3,
        files: { akta: { name: 'Akta_Kelahiran.pdf', size: '420 KB' }, kk: { name: 'Kartu_Keluarga.pdf', size: '510 KB' } }
      });
      row.createdAt = created;
      row.timeline = [{ at: created, status: 'MENUNGGU_VERIFIKASI', note: 'Formulir pendaftaran online diterima sistem.' }];
      const flow = ['TERVERIFIKASI', 'JADWAL_TES'];
      const target = STATUS[status].step;
      flow.slice(0, Math.max(0, target - 1)).forEach((s, k) => row.timeline.push({ at: new Date(Date.parse(created) + (k + 1) * 86400000).toISOString(), status: s, note: s === 'JADWAL_TES' ? 'Dijadwalkan observasi & wawancara.' : 'Berkas dinyatakan lengkap.' }));
      if (target >= 3) row.jadwalTes = { tanggal: '2027-02-06', jam: '08:00', lokasi: 'Gedung TAUD Al-Umm, Gunung Batu' };
      if (target === 4) {
        row.timeline.push({ at: new Date(Date.parse(created) + 3 * 86400000).toISOString(), status, note: 'Hasil seleksi telah diumumkan.' });
        row.announced = true;
        row.nilai = { quran: 80 + i, adab: 85, kesiapan: 78 + i };
      }
      row.status = status;
      if (pay !== 'BELUM') {
        row.payment = { status: pay, amount: UNITS[unit].pendaftaran, bank: BANKS[0].bank, paidAt: created, proof: null, history: [{ at: created, status: pay, note: 'Bukti transfer biaya formulir diunggah.' }] };
      }
      return row;
    });
    driver._write(rows);
  }

  // ------------------------------------------------------------------ API
  const PSBStore = {
    KEYS, UNITS, STATUS, PAYMENT, BANKS, ADMIN_ACCOUNTS, driver,
    rupiah, fmtDate, esc, feeFor, compressImage, normPhone,

    async createRegistration(payload) {
      const row = normalize(payload);
      return driver.upsert(row);
    },
    list: () => driver.list(),
    get: reg => driver.get(reg),
    save: row => driver.upsert(row),
    remove: reg => driver.remove(reg),

    async setStatus(reg, status, note, extra = {}) {
      const row = await driver.get(reg);
      if (!row) throw new Error('Data tidak ditemukan');
      row.status = status;
      Object.assign(row, extra);
      row.timeline = row.timeline || [];
      row.timeline.push({ at: new Date().toISOString(), status, note: note || STATUS[status]?.label });
      return driver.upsert(row);
    },

    async setPayment(reg, patch, note) {
      const row = await driver.get(reg);
      if (!row) throw new Error('Data tidak ditemukan');
      row.payment = { ...(row.payment || { history: [] }), ...patch };
      row.payment.history = row.payment.history || [];
      row.payment.history.push({ at: new Date().toISOString(), status: row.payment.status, note: note || '' });
      return driver.upsert(row);
    },

    /** Login wali: No. Registrasi + No. WhatsApp */
    async loginWali(reg, phone) {
      const row = await driver.get(reg);
      if (!row) return { ok: false, message: 'Nomor registrasi tidak ditemukan.' };
      if (normPhone(row.noWa) !== normPhone(phone)) return { ok: false, message: 'Nomor WhatsApp tidak sesuai dengan data pendaftaran.' };
      sessionStorage.setItem(KEYS.session, row.regNumber);
      return { ok: true, row };
    },
    waliSession: () => sessionStorage.getItem(KEYS.session),
    logoutWali: () => sessionStorage.removeItem(KEYS.session),

    loginAdmin(u, p) {
      const cleanU = String(u || '').trim().toLowerCase();
      const found = ADMIN_ACCOUNTS.find(a => a.username.toLowerCase() === cleanU && a.password === p);
      if (found) {
        sessionStorage.setItem(KEYS.admin, JSON.stringify({ username: found.username, name: found.name, role: found.role, loginAt: new Date().toISOString() }));
        return true;
      }
      return false;
    },
    isAdmin: () => !!sessionStorage.getItem(KEYS.admin),
    getAdminUser() {
      try {
        const raw = sessionStorage.getItem(KEYS.admin);
        if (!raw) return null;
        if (raw === '1') return ADMIN_ACCOUNTS[1];
        return JSON.parse(raw);
      } catch {
        return ADMIN_ACCOUNTS[1];
      }
    },
    logoutAdmin: () => sessionStorage.removeItem(KEYS.admin),

    getSettings() {
      return { announcementOpen: true, ...JSON.parse(localStorage.getItem(KEYS.settings) || '{}') };
    },
    saveSettings(s) { localStorage.setItem(KEYS.settings, JSON.stringify({ ...this.getSettings(), ...s })); },

    badge(map, key, extra = '') {
      const m = map[key] || { label: key, color: 'slate' };
      return `<span class="badge badge-${m.color} ${extra}">${esc(m.label)}</span>`;
    }
  };

  seedIfEmpty();
  window.PSBStore = PSBStore;
})();
