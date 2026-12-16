-- ============================================================================
-- Buku Induk Digital & Sistem Pendataan Siswa - SAWA ISC
-- Yayasan Al Umm Tabalong (KB SAWA & SD SAWA ISC)
-- Database: Supabase PostgreSQL + Auth + Storage
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tahun Ajaran
create table if not exists public.academic_years (
  id uuid primary key default gen_random_uuid(),
  name text not null unique, -- contoh: '2026/2027'
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Kelas / Rombongan Belajar
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid references public.academic_years(id) on delete set null,
  code text not null unique,
  name text not null, -- 'KB A', 'KB B', 'Kelas 1' .. 'Kelas 6'
  jenjang text not null check (jenjang in ('KB SAWA', 'SD SAWA ISC')),
  wali_kelas text not null,
  kuota integer not null default 24 check (kuota > 0),
  ruang text not null default '-',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Data Induk Siswa
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  nis text not null unique,
  nisn text not null default '',
  nik char(16) not null,
  no_kk char(16) not null,
  nama_lengkap text not null,
  nama_panggilan text not null default '',
  tempat_lahir text not null,
  tanggal_lahir date not null,
  jenis_kelamin text not null check (jenis_kelamin in ('Laki-laki', 'Perempuan')),
  anak_ke integer not null default 1 check (anak_ke >= 1),
  jumlah_saudara integer not null default 1 check (jumlah_saudara >= 1),
  rt_rw text not null default '-',
  kelurahan text not null default '-',
  kecamatan text not null default 'Murung Pudak',
  alamat_lengkap text not null,

  -- Data Orang Tua & Wali
  nama_ayah text not null,
  nik_ayah text not null default '',
  pendidikan_ayah text not null default '-',
  pekerjaan_ayah text not null default '-',
  penghasilan_ayah text not null default '-',
  wa_ayah text not null default '',

  nama_ibu text not null,
  nik_ibu text not null default '',
  pendidikan_ibu text not null default '-',
  pekerjaan_ibu text not null default '-',
  wa_ibu text not null default '',

  nama_wali text not null default '',
  hubungan_wali text not null default '',
  wa_wali text not null default '',

  -- Akademik & Tahfidz
  jenjang text not null check (jenjang in ('KB SAWA', 'SD SAWA ISC')),
  class_id uuid references public.classes(id) on delete set null,
  kelas_nama text not null,
  tahun_masuk text not null default '2026',
  asal_sekolah text not null default '-',
  capaian_tahfidz text not null default '-',
  catatan_tahfidz text not null default '',
  status text not null default 'Aktif' check (status in ('Aktif', 'Lulus', 'Mutasi/Pindah')),
  psb_reg_number text unique,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Arsip Berkas Digital Siswa
create table if not exists public.student_documents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  doc_type text not null check (doc_type in ('akta', 'kk', 'ktp', 'foto')),
  file_name text not null,
  file_size text not null default '-',
  mime_type text not null default 'application/octet-stream',
  storage_path text not null,
  public_url text not null default '',
  uploaded_at timestamptz not null default now(),
  unique (student_id, doc_type)
);

-- Index pencarian cepat
create index if not exists idx_students_jenjang_kelas on public.students(jenjang, kelas_nama);
create index if not exists idx_students_status on public.students(status);
create index if not exists idx_students_nik on public.students(nik);
create index if not exists idx_student_documents_student on public.student_documents(student_id);

-- Trigger updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_classes_updated_at on public.classes;
create trigger trg_classes_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Row Level Security (RLS)
-- Hanya operator terautentikasi (Kepala Sekolah / Operator TU / Wali Kelas)
-- ============================================================================
alter table public.academic_years enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.student_documents enable row level security;

create policy "Authenticated staff manage academic_years"
  on public.academic_years for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated staff manage classes"
  on public.classes for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated staff manage students"
  on public.students for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated staff manage student_documents"
  on public.student_documents for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================================
-- Supabase Storage Bucket untuk Arsip Berkas Digital
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('student-documents', 'student-documents', false)
on conflict (id) do nothing;

create policy "Authenticated staff read student documents"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'student-documents');

create policy "Authenticated staff upload student documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'student-documents');

create policy "Authenticated staff update student documents"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'student-documents');

create policy "Authenticated staff delete student documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'student-documents');

-- ============================================================================
-- Seed Awal Tahun Ajaran & Rombongan Belajar SAWA ISC
-- ============================================================================
insert into public.academic_years (name, is_active)
values ('2026/2027', true)
on conflict (name) do update set is_active = excluded.is_active;

with ay as (select id from public.academic_years where name = '2026/2027' limit 1)
insert into public.classes (academic_year_id, code, name, jenjang, wali_kelas, kuota, ruang)
select ay.id, v.code, v.name, v.jenjang, v.wali_kelas, v.kuota, v.ruang
from ay,
(values
  ('KB-A', 'KB A', 'KB SAWA', 'Ustadzah Norhalimah, S.Pd.', 16, 'Ruang Raudhah 1'),
  ('KB-B', 'KB B', 'KB SAWA', 'Ustadzah Siti Rahmah, S.Pd.', 16, 'Ruang Raudhah 2'),
  ('SD-1', 'Kelas 1', 'SD SAWA ISC', 'Ustadz Muhammad Yusuf, S.Pd.I.', 24, 'Gedung Ibnu Sina Lt. 1'),
  ('SD-2', 'Kelas 2', 'SD SAWA ISC', 'Ustadzah Aulia Rahmawati, S.Pd.', 24, 'Gedung Ibnu Sina Lt. 1'),
  ('SD-3', 'Kelas 3', 'SD SAWA ISC', 'Ustadz Ahmad Fauzi, S.Pd.', 24, 'Gedung Al-Khawarizmi Lt. 1'),
  ('SD-4', 'Kelas 4', 'SD SAWA ISC', 'Ustadzah Khadijah Fitriani, S.Pd.', 24, 'Gedung Al-Khawarizmi Lt. 2'),
  ('SD-5', 'Kelas 5', 'SD SAWA ISC', 'Ustadz Abdurrahman Hakim, Lc.', 24, 'Gedung Al-Khawarizmi Lt. 2'),
  ('SD-6', 'Kelas 6', 'SD SAWA ISC', 'Ustadz Sulaiman Al-Banjari, S.Pd.I.', 24, 'Gedung Al-Fatih Lt. 2')
) as v(code, name, jenjang, wali_kelas, kuota, ruang)
on conflict (code) do nothing;


-- ============================================================================
-- 5. Laporan Pekanan & Bulanan Santri (SIAKAD Periodic Reports)
-- ============================================================================
create table if not exists public.periodic_reports (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  student_nis text not null,
  report_type text not null check (report_type in ('pekanan', 'bulanan')),
  period_label text not null,
  report_date date not null default current_date,
  ibadah_adab text not null default '',
  tahfidz_iqro_progress text not null default '',
  teacher_note text not null default '',
  character_highlight text not null default '',
  monthly_avg_score numeric(5,2),
  monthly_attendance jsonb,
  author_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_periodic_reports_nis_type
  on public.periodic_reports(student_nis, report_type, report_date desc);

drop trigger if exists trg_periodic_reports_updated_at on public.periodic_reports;
create trigger trg_periodic_reports_updated_at
  before update on public.periodic_reports
  for each row execute function public.set_updated_at();

alter table public.periodic_reports enable row level security;

create policy "Authenticated staff manage periodic_reports"
  on public.periodic_reports for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================================
-- 6. Galeri Foto & Video Perkembangan Pribadi Santri (Student Media Logs)
-- ============================================================================
create table if not exists public.student_media_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  student_nis text not null,
  media_kind text not null check (media_kind in ('foto', 'video')),
  title text not null,
  activity_date date not null default current_date,
  category text not null check (
    category in (
      'Tahfidz/Talaqqi',
      'Kemandirian & Life Skill',
      'STEAM/Karya',
      'Adab & Sosial'
    )
  ),
  media_url text not null,
  observation text not null default '',
  author_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_media_logs_nis_date
  on public.student_media_logs(student_nis, activity_date desc);

drop trigger if exists trg_student_media_logs_updated_at on public.student_media_logs;
create trigger trg_student_media_logs_updated_at
  before update on public.student_media_logs
  for each row execute function public.set_updated_at();

alter table public.student_media_logs enable row level security;

create policy "Authenticated staff manage student_media_logs"
  on public.student_media_logs for all
  to authenticated
  using (true)
  with check (true);

create policy "Public read student_media_logs for verified digital report"
  on public.student_media_logs for select
  to anon
  using (true);

-- ============================================================================
-- Supabase Storage Bucket untuk Foto Perkembangan Pribadi Santri
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('student-media', 'student-media', true)
on conflict (id) do nothing;

create policy "Public read student media"
  on storage.objects for select
  to public
  using (bucket_id = 'student-media');

create policy "Authenticated staff upload student media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'student-media');

create policy "Authenticated staff update student media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'student-media');

create policy "Authenticated staff delete student media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'student-media');
