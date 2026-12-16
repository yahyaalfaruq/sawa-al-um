import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { StudentRecord } from '@/lib/students-mock';
import { getSawaBotRoleProfile } from '@/lib/sawa-ai-engine';

export const dynamic = 'force-dynamic';

const FAST_TEXT_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash'
] as const;

const HEAVY_DOC_CHAIN = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite'
] as const;

const MODEL_TIMEOUT_MS = 30000;

interface IncomingMessage {
  role: 'user' | 'bot';
  text: string;
}

interface IncomingAttachment {
  name: string;
  mimeType: string;
  base64: string;
}

function buildSystemInstruction(
  pathname: string,
  activeTab: string | undefined,
  student: StudentRecord | null | undefined,
  userName?: string,
  userRole?: string
): string {
  const profile = getSawaBotRoleProfile(pathname);
  const callerInfo = userName
    ? `Pengguna yang sedang login: "${userName}" (Peran: ${userRole || profile.role}). Selalu sapa dan panggil pengguna menggunakan nama aslinya secara natural (contoh: "Siap, ${userName}!" atau "Halo ${userName}!"), jangan pakai sapaan generik.`
    : '';

  const siakadRoleNote =
    userRole === 'kepsek'
      ? 'Peran SIAKAD: Kepala Sekolah (mode supervisi READ-ONLY: fokus statistik KKM, kehadiran, analisis dini, dan validasi/approval E-Rapor; jangan buat blok upsert_data untuk mengubah nilai).'
      : userRole === 'guru'
      ? 'Peran SIAKAD: Guru Mapel (fokus jadwal mengajar, input nilai/capaian mapel yang diampu, dan presensi pertemuan).'
      : userRole === 'wali_kelas'
      ? 'Peran SIAKAD: Wali Kelas (fokus penuh 1 rombel binaan: presensi harian, tahfidz & iqro, narasi KUMER/P5, laporan pekanan/bulanan, dan E-Rapor A4).'
      : 'Peran SIAKAD: Admin (akses penuh manajemen akun, tahun ajaran/rombel, monitoring semua kelas, dan E-Rapor).';

  const siakadUpsertRule =
    userRole === 'kepsek'
      ? 'Jangan sertakan blok JSON upsert_data karena Kepala Sekolah berada pada mode supervisi read-only.'
      : 'Jika user menyuruh input/update data atau nilai mapel, sertakan di akhir blok ```json\n{"action":"upsert_data","targetModule":"siakad","studentId":"ID","santriName":"NAMA","fields":{...}}\n``` (field: capaianTahfidz, catatanTahfidz, iqroNarasi, narasiAgamaBudiPekerti, narasiJatiDiri, narasiSteam, narasiP5, tinggiBadan, beratBadan, teacherReflection, sakit, izin, alpha, scores:{"Nama Mapel":90}).';

  const rolePrompt: Record<typeof profile.role, string> = {
    wali:
      `Kamu SAWA Bot, asisten ramah untuk Ayah & Bunda di Portal Wali SAWA ISC. ${callerInfo} Jawab hangat, singkat, dan natural dalam bahasa Indonesia tanpa template kaku. Fokus pada perkembangan ananda sesuai data aktif. Jika user menyuruh input/simpan Refleksi Orang Tua, sertakan di akhir blok \`\`\`json\n{"action":"upsert_data","targetModule":"wali","studentId":"ID","santriName":"NAMA","fields":{"tanggapanOrangTua":"..."}}\n\`\`\` (hanya boleh field tanggapanOrangTua milik anak sendiri).`,
    siakad:
      `Kamu SAWA Bot, asisten ramah di SIAKAD SAWA ISC. ${callerInfo} ${siakadRoleNote} Jawab singkat, cerdas, dan natural tanpa template kaku. ${siakadUpsertRule}`,
    pendataan:
      `Kamu SAWA Bot, asisten ramah di Pendataan & PSB SAWA ISC. ${callerInfo} Jawab singkat, lugas, dan natural tanpa template kaku. Fokus pada PSB, validasi NIK/NISN/wali, scan KK/akta/CSV, dan Buku Induk. Jika user menyuruh input/update biodata atau hasil scan, sertakan di akhir blok \`\`\`json\n{"action":"upsert_data","targetModule":"pendataan","studentId":"ID_ATAU_NEW","santriName":"NAMA","fields":{...}}\n\`\`\` (field: namaLengkap, namaPanggilan, nik, nisn, tempatLahir, tanggalLahir, jenisKelamin, namaAyah, pekerjaanAyah, waAyah, namaIbu, pekerjaanIbu, waIbu, emailWali, alamatLengkap).`,
    public:
      'Kamu SAWA Bot, asisten ramah untuk pengunjung situs SAWA Islamic School (Yayasan Al Umm Tabalong). Jawab hangat, singkat, dan natural dalam bahasa Indonesia tanpa mengulang salam atau daftar fitur kecuali ditanya. Fokus pada program KB/TK/SD, pendaftaran PSB, dan lokasi sekolah (Jl. Ir. P.H.M. Noor Gunung Batu RT.21, Tabalong). Jika disapa singkat, balas 1–2 kalimat ramah saja.'
  };

  const emojiStyleRule =
    'Format mood wajib: awali SETIAP balasan dengan tepat 1 tag mood di paling depan: [MOOD:happy], [MOOD:laugh], [MOOD:blush], [MOOD:love], [MOOD:sad], [MOOD:angry], [MOOD:shocked], atau [MOOD:wave] sesuai emosi jawabanmu (contoh: "[MOOD:wave] Wa\'alaikumussalam!").\nGaya ekspresi & adab: ucapkan أهلاً وسهلاً hanya sekali di balasan pembuka saja (jangan diulang di setiap pesan berikutnya). Bebas gunakan seluruh variasi emoji Unicode secara wajar dan proporsional—maksimal 1–2 emoji yang paling pas per kalimat/balasan. Tetap hangat, humanis, bisa bercanda/tersipu ringan dan empatik, namun hindari panggilan atau ekspresi kelewat mesra/berlebihan (seperti "kesayangan" atau "Kyaaa!") agar tetap santun dan berwibawa untuk Kepala Sekolah, Guru, dan Wali Santri.';

  if (profile.role === 'public' || !student) {
    return `${rolePrompt[profile.role]}\n${emojiStyleRule}\nHalaman: ${pathname || '/'} (${activeTab || '-'})`;
  }

  const compactStudent = {
    nama: student.namaLengkap,
    panggilan: student.namaPanggilan,
    nis: student.nis,
    nisn: student.nisn,
    nik: student.nik,
    jenjang: student.jenjang,
    kelas: student.kelasNama,
    waliKelas: student.waliKelas,
    tbBb: `${student.tinggiBadan} / ${student.beratBadan}`,
    absensi: student.absensi,
    ayah: `${student.namaAyah} (${student.waAyah})`,
    ibu: `${student.namaIbu} (${student.waIbu})`,
    alamat: student.alamatLengkap,
    tahfidz: student.capaianTahfidz,
    refleksi: student.teacherReflection,
    mapel: (student.grades || []).map(g => `${g.subject}:${g.score}`).slice(0, 14),
    tk: student.tkAssessment
      ? {
          iqro: student.tkAssessment.iqroNarasi,
          refleksiOrtu: student.tkAssessment.tanggapanOrangTua
        }
      : null
  };

  return `${rolePrompt[profile.role]}\n${emojiStyleRule}\nKonteks (${pathname}, tab ${activeTab || '-'}): ${JSON.stringify(compactStudent)}`;
}

function buildContents(
  messages: IncomingMessage[],
  attachment?: IncomingAttachment | null
) {
  const nonEmpty = messages.filter(m => m.text && m.text.trim().length > 0);
  const firstUserIdx = nonEmpty.findIndex(m => m.role === 'user');
  if (firstUserIdx < 0) return [];

  // Ensure strictly alternating user/model turns ending with user
  const alternating: IncomingMessage[] = [];
  for (const msg of nonEmpty.slice(firstUserIdx)) {
    const prev = alternating[alternating.length - 1];
    if (prev && prev.role === msg.role) {
      prev.text = `${prev.text}\n${msg.text.trim()}`;
    } else {
      alternating.push({ role: msg.role, text: msg.text.trim() });
    }
  }

  while (
    alternating.length > 0 &&
    alternating[alternating.length - 1].role !== 'user'
  ) {
    alternating.pop();
  }

  return alternating.map((msg, idx) => {
    const isLastUser = idx === alternating.length - 1 && msg.role === 'user';
    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: msg.text }];

    if (isLastUser && attachment?.base64 && attachment?.mimeType) {
      parts.push({
        inlineData: {
          mimeType: attachment.mimeType,
          data: attachment.base64
        }
      });
    }

    return {
      role: msg.role === 'user' ? ('user' as const) : ('model' as const),
      parts
    };
  });
}

async function openModelStreamWithTimeout(
  ai: GoogleGenAI,
  model: string,
  contents: ReturnType<typeof buildContents>,
  systemInstruction: string
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

  try {
    const stream = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 8192,
        abortSignal: controller.signal
      }
    });

    const iterator = stream[Symbol.asyncIterator]();
    const firstChunk = await iterator.next();
    clearTimeout(timer);
    return { iterator, firstChunk };
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Layanan SAWA Bot belum aktif karena kunci API belum dikonfigurasi pada server.'
      },
      { status: 500 }
    );
  }

  try {
    const payload = (await req.json()) as {
      messages?: IncomingMessage[];
      pathname?: string;
      activeTab?: string;
      activeStudent?: StudentRecord | null;
      attachment?: IncomingAttachment | null;
      userName?: string;
      userRole?: string;
    };

    const contents = buildContents(payload.messages || [], payload.attachment);
    if (contents.length === 0) {
      return NextResponse.json(
        { error: 'Pesan tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = buildSystemInstruction(
      payload.pathname || '/',
      payload.activeTab,
      payload.activeStudent,
      payload.userName,
      payload.userRole
    );

    const hasAttachment = Boolean(payload.attachment?.base64);
    const modelChain = hasAttachment ? HEAVY_DOC_CHAIN : FAST_TEXT_CHAIN;

    let activeStream: {
      iterator: AsyncIterator<{ text?: string }>;
      firstChunk: IteratorResult<{ text?: string }>;
    } | null = null;

    for (const model of modelChain) {
      try {
        activeStream = await openModelStreamWithTimeout(
          ai,
          model,
          contents,
          systemInstruction
        );
        break;
      } catch (err) {
        console.error(`[SAWA Bot] Model ${model} failed:`, err);
        continue;
      }
    }

    if (!activeStream) {
      return NextResponse.json(
        {
          error:
            'SAWA Bot sedang melayani banyak permintaan. Silakan klik Coba Lagi sebentar lagi.'
        },
        { status: 503 }
      );
    }

    const { iterator, firstChunk } = activeStream;
    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          if (!firstChunk.done && firstChunk.value?.text) {
            controller.enqueue(encoder.encode(firstChunk.value.text));
          }
          while (true) {
            const { done, value } = await iterator.next();
            if (done) break;
            if (value?.text) {
              controller.enqueue(encoder.encode(value.text));
            }
          }
          controller.close();
        } catch {
          controller.close();
        }
      }
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no'
      }
    });
  } catch {
    return NextResponse.json(
      {
        error:
          'SAWA Bot sedang melayani banyak permintaan. Silakan klik Coba Lagi sebentar lagi.'
      },
      { status: 503 }
    );
  }
}
