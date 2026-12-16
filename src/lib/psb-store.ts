'use client';

import {
  BANKS,
  PSB_CONFIG,
  RegistrationRecord,
  RegistrationStatus,
  STATUS_MAP,
  UNITS,
  UnitCode,
  PaymentInfo
} from './psb-config';

const KEYS = {
  db: 'psb_sawa_db_v1',
  legacy: 'psb_alumm_submissions',
  draft: 'psb_sawa_draft',
  settings: 'psb_sawa_settings'
};

function readRaw(): RegistrationRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEYS.db) || '[]');
  } catch {
    return [];
  }
}

function writeRaw(rows: RegistrationRecord[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.db, JSON.stringify(rows));
}

function normalize(payload: Partial<RegistrationRecord> & { regNumber: string; unitCode: UnitCode }): RegistrationRecord {
  const now = new Date().toISOString();
  return {
    unitName: UNITS[payload.unitCode]?.name || '',
    gelombang: 'Gelombang 1 (Prioritas)',
    namaSantri: '-',
    jenisKelamin: '-',
    nikSantri: '-',
    noKk: '-',
    tempatLahir: '-',
    tanggalLahir: '-',
    hafalanTerakhir: '-',
    namaAyah: '-',
    namaIbu: '-',
    pekerjaanOrtu: '-',
    noWa: '-',
    kecamatan: '-',
    alamatDomisili: '-',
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

export function ensureSeeded(): RegistrationRecord[] {
  if (typeof window === 'undefined') return [];
  const existing = readRaw();
  const legacyRaw = localStorage.getItem(KEYS.legacy);
  if (legacyRaw) {
    try {
      const legacy: RegistrationRecord[] = JSON.parse(legacyRaw);
      legacy.forEach(p => {
        if (!existing.find(r => r.regNumber === p.regNumber)) {
          existing.unshift(normalize(p));
        }
      });
      localStorage.removeItem(KEYS.legacy);
      writeRaw(existing);
    } catch {
      localStorage.removeItem(KEYS.legacy);
    }
  }
  if (existing.length) return existing;

  const seedSpecs: [string, string, UnitCode, RegistrationStatus, PaymentInfo['status']][] = [
    ['Muhammad Fathan Al-Fatih', 'Laki-laki', 'SDIT', 'LULUS', 'LUNAS'],
    ['Aisyah Humaira Zahra', 'Perempuan', 'TAUD', 'JADWAL_TES', 'LUNAS'],
    ['Abdullah Hafizh Ramadhan', 'Laki-laki', 'HALAQAH', 'TERVERIFIKASI', 'MENUNGGU'],
    ['Fatimah Az-Zahra Nur', 'Perempuan', 'SDIT', 'MENUNGGU_VERIFIKASI', 'BELUM'],
    ['Umar Faruq Hanif', 'Laki-laki', 'TAUD', 'CADANGAN', 'LUNAS'],
    ['Khadijah Salsabila', 'Perempuan', 'HALAQAH', 'LULUS', 'LUNAS'],
    ['Yusuf Ibrahim Akbar', 'Laki-laki', 'SDIT', 'MENUNGGU_VERIFIKASI', 'MENUNGGU']
  ];
  const kecList = ['Murung Pudak', 'Tanjung', 'Kelua', 'Tanta', 'Haruai'];

  const rows = seedSpecs.map(([nama, jk, unit, status, pay], i) => {
    const created = new Date(Date.now() - (i + 1) * 86400000 * 2.3).toISOString();
    const reg = `PSB-SAWA-${unit}-${1201 + i * 37}`;
    const row = normalize({
      regNumber: reg,
      unitCode: unit,
      unitName: UNITS[unit].name,
      gelombang: 'Gelombang 1',
      namaSantri: nama,
      jenisKelamin: jk,
      nikSantri: '630901' + String(1000000000 + i * 7919).slice(0, 10),
      noKk: '630901' + String(2000000000 + i * 3571).slice(0, 10),
      tempatLahir: 'Tanjung',
      tanggalLahir: unit === 'TAUD' ? `2021-0${(i % 9) + 1}-12` : `2019-0${(i % 9) + 1}-20`,
      hafalanTerakhir: ['Iqra 3', 'Juz 30 (sebagian)', 'Juz 30 Lancar', 'Belum Bisa Membaca'][i % 4],
      asalSekolah: '-',
      namaAyah: 'Bpk. Ahmad ' + nama.split(' ')[1],
      namaIbu: 'Ibu Siti ' + nama.split(' ').pop(),
      pekerjaanOrtu: ['Karyawan Swasta', 'Wiraswasta', 'PNS', 'Pedagang'][i % 4],
      noWa: '08125100' + String(3000 + i * 11),
      kecamatan: kecList[i % kecList.length],
      alamatDomisili: `Jl. Contoh RT 0${i + 1}, Mabuun`,
      catatanKhusus: '-',
      skemaBeasiswa: i === 3,
      files: {
        akta: { name: 'Akta_Kelahiran.pdf', size: '420 KB' },
        kk: { name: 'Kartu_Keluarga.pdf', size: '510 KB' }
      }
    });
    row.createdAt = created;
    row.timeline = [{ at: created, status: 'MENUNGGU_VERIFIKASI', note: 'Formulir pendaftaran online diterima sistem.' }];
    const flow: RegistrationStatus[] = ['TERVERIFIKASI', 'JADWAL_TES'];
    const target = STATUS_MAP[status].step;
    flow.slice(0, Math.max(0, target - 1)).forEach((s, k) =>
      row.timeline.push({
        at: new Date(Date.parse(created) + (k + 1) * 86400000).toISOString(),
        status: s,
        note: s === 'JADWAL_TES' ? 'Dijadwalkan observasi & wawancara.' : 'Berkas dinyatakan lengkap.'
      })
    );
    if (target >= 3) {
      row.jadwalTes = {
        tanggal: '2027-02-06',
        jam: '08:00',
        lokasi: 'Kampus SAWA Islamic School, Gunung Batu'
      };
    }
    if (target === 4) {
      row.timeline.push({
        at: new Date(Date.parse(created) + 3 * 86400000).toISOString(),
        status,
        note: 'Hasil seleksi telah diumumkan.'
      });
      row.announced = true;
      row.nilai = { quran: 80 + i, adab: 85, kesiapan: 78 + i };
    }
    row.status = status;
    if (pay !== 'BELUM') {
      row.payment = {
        status: pay,
        amount: UNITS[unit].pendaftaran,
        bank: BANKS[0].bank,
        paidAt: created,
        proof: null,
        history: [{ at: created, status: pay, note: 'Bukti transfer biaya formulir diunggah.' }]
      };
    }
    return row;
  });

  writeRaw(rows);
  return rows;
}

export async function listRegistrations(): Promise<RegistrationRecord[]> {
  return ensureSeeded();
}

export async function getRegistration(regNumber: string): Promise<RegistrationRecord | null> {
  const key = String(regNumber || '').trim().toUpperCase();
  return ensureSeeded().find(r => r.regNumber.toUpperCase() === key) || null;
}

export async function upsertRegistration(row: RegistrationRecord): Promise<RegistrationRecord> {
  const rows = ensureSeeded();
  const i = rows.findIndex(r => r.regNumber === row.regNumber);
  row.updatedAt = new Date().toISOString();
  if (i >= 0) rows[i] = row;
  else rows.unshift(row);
  writeRaw(rows);
  return row;
}

export async function createRegistration(
  payload: Partial<RegistrationRecord> & { regNumber: string; unitCode: UnitCode }
): Promise<RegistrationRecord> {
  const row = normalize(payload);
  await upsertRegistration(row);

  if (PSB_CONFIG.backend.mode === 'GOOGLE_SHEETS') {
    await fetch(PSB_CONFIG.backend.googleSheetsScriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row)
    });
  } else if (PSB_CONFIG.backend.mode === 'SUPABASE') {
    await fetch(`${PSB_CONFIG.backend.supabaseUrl}/rest/v1/psb_registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: PSB_CONFIG.backend.supabaseAnonKey,
        Authorization: `Bearer ${PSB_CONFIG.backend.supabaseAnonKey}`
      },
      body: JSON.stringify(row)
    });
  }

  return row;
}

export async function setPayment(reg: string, patch: Partial<PaymentInfo>, note?: string): Promise<RegistrationRecord> {
  const row = await getRegistration(reg);
  if (!row) throw new Error('Data tidak ditemukan');
  row.payment = { ...(row.payment || { status: 'BELUM', history: [] }), ...patch };
  row.payment.history = row.payment.history || [];
  row.payment.history.push({ at: new Date().toISOString(), status: row.payment.status, note: note || '' });
  return upsertRegistration(row);
}

export function getSettings(): { announcementOpen: boolean } {
  if (typeof window === 'undefined') return { announcementOpen: true };
  try {
    return { announcementOpen: true, ...JSON.parse(localStorage.getItem(KEYS.settings) || '{}') };
  } catch {
    return { announcementOpen: true };
  }
}

export function saveDraft(draft: Record<string, string>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.draft, JSON.stringify(draft));
}

export function loadDraft(): Record<string, string> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEYS.draft);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(KEYS.draft);
}

export function compressImage(file: File, maxSize = 900, quality = 0.72): Promise<string | null> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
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
        c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
