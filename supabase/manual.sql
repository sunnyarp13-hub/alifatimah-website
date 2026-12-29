-- Menandai absensi yang diketik petugas (bukan hasil scan QR). Aman dijalankan berulang.
alter table public.hadir add column if not exists manual boolean not null default false;
