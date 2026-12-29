-- Jalankan sekali di Supabase (setelah schema.sql). Aman diulang.
-- Absensi hari H, pintu masuk, suvenir, dan galeri foto.
create table if not exists public.hadir (
  slug text not null references public.undangan(slug) on delete cascade,
  name_key text not null,
  name text not null check (char_length(name) <= 60),
  count int not null default 1 check (count between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (slug, name_key)
);
alter table public.hadir add column if not exists gate text not null default '';
alter table public.hadir add column if not exists souvenir boolean not null default false;
alter table public.hadir add column if not exists staff text not null default '';
create table if not exists public.foto (
  slug text not null references public.undangan(slug) on delete cascade,
  n int not null,
  data text not null check (char_length(data) <= 420000),
  version bigint not null,
  primary key (slug, n)
);
-- Posisi foto (persen) untuk menggeser agar kepala tidak terpotong.
alter table public.foto add column if not exists x int not null default 50;
alter table public.foto add column if not exists y int not null default 50;
alter table public.foto drop constraint if exists foto_n_check;
alter table public.foto add constraint foto_n_check check (n between 0 and 11);
alter table public.hadir enable row level security;
alter table public.foto enable row level security;
grant select, insert, update, delete on public.hadir, public.foto to service_role;
notify pgrst, 'reload schema';
