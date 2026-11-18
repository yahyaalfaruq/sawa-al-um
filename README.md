# Portal PSB Online 2026/2027 — Yayasan Al-Umm Tabalong

Portal resmi Penerimaan Santri Baru (PSB / PPDB Online) **Yayasan Al-Umm Tabalong** (Jl. Ir. PHM. Noor, Gunung Batu, Kec. Murung Pudak / Tanjung, Kab. Tabalong, Kalimantan Selatan).

## Unit Pendidikan yang Dilayani
1. **PAUD / KB / TK Islam (TAUD Al-Umm — Tahfizh Anak Usia Dini)**
2. **SD IT / Madrasah Ibtidaiyah Al-Umm**
3. **Program Halaqah Tahfidz Anak & Pra-Remaja**

## Struktur Folder
```text
psb-al-umm-tabalong/
├── index.html                 # Halaman utama Portal PSB & Multi-Step Form
├── css/
│   └── styles.css             # Custom stylesheet (Clean Islamic Education Theme)
├── js/
│   └── app.js                 # Logika Multi-Step Form, Validasi Real-Time, Kalkulator & Adapter DB
├── assets/
│   └── images/                # Aset foto asli & logo resmi Yayasan Al-Umm Tabalong
│       ├── logo-al-umm.png
│       ├── gedung-taud.jpg
│       ├── kawasan-udara.jpg
│       ├── kajian-halaqah.png
│       └── ruang-tahfidz.jpg
└── README.md
```

## Cara Menjalankan
Buka langsung file `index.html` di browser, atau jalankan local server menggunakan Node/Python/Live Server.

## Cara Menghubungkan ke Database (Supabase / Google Sheets)
Buka file `js/app.js` pada objek `PSB_CONFIG`:
- Ubah `whatsappPanitia` dengan nomor WhatsApp resmi admin PSB.
- Ubah `backend.mode` ke `'GOOGLE_SHEETS'` atau `'SUPABASE'` lalu masukkan URL endpoint/kredensial proyek Anda.

