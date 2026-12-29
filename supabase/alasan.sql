-- Alasan tidak hadir. Hanya dibaca pemilik undangan lewat server. Aman dijalankan berulang.
alter table public.tamu add column if not exists reason text not null default '' check (char_length(reason) <= 200);
