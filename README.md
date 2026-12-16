# Portal PSB Online 2026/2027 - SAWA Islamic School Tabalong

Portal resmi Penerimaan Santri Baru (PSB / PPDB Online) **SAWA Islamic School Tabalong** (Jl. Ir. PHM. Noor, Gunung Batu, Kec. Murung Pudak / Tanjung, Kab. Tabalong, Kalimantan Selatan) dibangun menggunakan **Next.js (App Router)**, **React**, **TypeScript**, dan **Tailwind CSS**.

## Unit Pendidikan yang Dilayani
1. **PAUD / KB / TK Islam (TAUD SAWA, Tahfizh Anak Usia Dini)**
2. **SD IT / Madrasah Ibtidaiyah SAWA**
3. **Program Halaqah Tahfidz Anak & Pra-Remaja**

## Struktur Folder
```text
sawa-al-um/
├── public/
│   └── images/                # Logo SAWA Islamic School & foto kampus
├── src/
│   ├── app/
│   │   ├── globals.css        # Gaya global & token palet SAWA
│   │   ├── layout.tsx         # Root layout, Google Fonts, Navbar & Footer
│   │   ├── page.tsx           # Halaman utama Portal PSB & Multi-Step Form
│   │   ├── unit/page.tsx      # Profil & kurikulum per jenjang
│   │   ├── status/page.tsx    # Pelacakan status pendaftaran
│   │   ├── pengumuman/page.tsx# Pengumuman hasil seleksi & nilai
│   │   ├── pembayaran/page.tsx# Tagihan & unggah bukti transfer
│   │   └── kartu/page.tsx     # Cetak kartu peserta PSB
│   ├── components/            # Komponen UI interaktif & modular
│   └── lib/                   # Konfigurasi & lapisan data bersama (PSB Store)
└── package.json
```

## Cara Menjalankan
```bash
npm install
npm run dev
```

Untuk build produksi:
```bash
npm run build
npm start
```

## Cara Menghubungkan ke Database (Supabase / Google Sheets)
Buka file `src/lib/psb-config.ts` pada objek `PSB_CONFIG`:
- Ubah `whatsappPanitia` dengan nomor WhatsApp resmi admin PSB.
- Ubah `backend.mode` ke `'GOOGLE_SHEETS'` atau `'SUPABASE'` lalu masukkan URL endpoint/kredensial proyek Anda.
