# The Sacred Book — arsitektur dan rencana

## Arsitektur yang ada
Next.js 16.5 App Router (`cacheComponents`), React 19, TypeScript, Tailwind 4 (loader turbopack), Framer Motion.
Halaman statis; konten di `lib/site.ts`; belum ada database, API, atau autentikasi.

## Yang ditambahkan
```
app/undangan/page.tsx              daftar contoh (noindex)
app/undangan/[slug]/page.tsx       undangan
components/SiteChrome.tsx          sembunyikan header/footer di halaman undangan
components/undangan/SacredBook.tsx alur, tombol, fallback
components/undangan/book/          geometri, tekstur, buku, adegan (three.js)
lib/undangan/                      tipe, data contoh, tema
```
Perubahan pada kode lama hanya `app/layout.tsx` (membungkus Header, Footer, StickyCTA).

## Rencana berikutnya
- Fase 3-4: penyempurnaan gerak, balik halaman interaktif antar-bab, depth of field.
- Fase 5-6: transisi ke undangan dan seluruh bab, musik, navigasi bab.
- Fase 7: Supabase (skema + RLS: pemilik klien, admin, tamu).
- Fase 8-9: `/undangan/admin` dan `/undangan/dashboard` (slug `admin` dan `dashboard` harus dicadangkan).
- Fase 10: uji perangkat fisik dan optimasi.

## Aset produksi (opsional)
Buku saat ini prosedural, tanpa GLB. Jika membuat model:
- `sacred-book.glb` dengan node terpisah `BackCover`, `PageBlock`, `Spine`, `FrontCover`.
- Titik asal `FrontCover` tepat di engsel (tepi punggung), sumbu putar Z, satuan sama dengan `geometry.ts` (2.1 x 2.9).
- Teks pasangan tetap tekstur dinamis: sediakan bidang `CoverArt` dengan UV 0..1.
- Lembar yang dibalik tetap dibuat kode (`bendPage`), bukan dari GLB.
- Kompres dengan Draco/Meshopt, tekstur maks. 2048 px.

## Cara menguji
`npm run dev`, buka `/undangan`. Cek `npm run lint`, `npx tsc --noEmit`, `npm run build`.
Fallback: aktifkan "reduce motion" di sistem, atau nonaktifkan WebGL di browser.

## Undangan video bertema dan Studio
- `/undangan/tema` (16 tema), `/undangan/tema/[id]`, `/undangan/studio`, `/undangan/lihat#d=...`
- `lib/scene/`: konfigurasi + tema (`config.ts`), ilustrasi SVG (`art.ts`), gerak kamera (`renderer.ts`).
- Tema baru: tambah satu baris di `SPECS` pada `config.ts`.
- Desain disimpan di browser (localStorage) atau file JSON. Tautan berbagi tidak membawa gambar unggahan.
- Rekam video memakai MediaRecorder (MP4/WebM, tanpa audio).
- Belum ada penyimpanan server; tautan bergambar menunggu Supabase.
- Gaya cat air dibuat oleh filter SVG `watercolor()` di `lib/scene/art.ts`.
- Latar lukisan per tema: simpan di `public/undangan/bg/`, daftarkan di `PAINTINGS` (`lib/scene/config.ts`). `istana-blush.jpg` dibuat dengan AI (Seedream 5.0 Lite).

## Pemutar 3D

`lib/scene/three.ts` menyusun lapisan yang sama pada kedalaman berbeda (gapura, rumpun bunga, lantai, pengantin, kelopak) dan menerbangkan kamera menembusnya. Gerak mengikuti kursor atau kemiringan HP. Tanpa WebGL, `ScenePlayer` kembali ke renderer 2D; Studio dan thumbnail tetap 2D.

## Gerbang taman dan foto kepala

Gapura `taman` (mawar, tirai, pita) dipakai Istana Blush, Istana Sage, dan Gazebo Mawar. Di Studio > Pengantin, foto wajah pria dan wanita bisa ditempel ke badan ilustrasi (`withHeads` di `lib/scene/renderer.ts`, dengan filter sapuan kuas). Foto tidak ikut di tautan berbagi.

## Pilihan baju pengantin

`GROOM_STYLES`/`BRIDE_STYLES` di `lib/scene/config.ts`, gambarnya di `lib/scene/art.ts` (`groomBody`, `brideBody`). Pria: jas, tuxedo, beskap Jawa, adat Sunda, koko. Wanita (semua berhijab): gaun, syar’i, kebaya Sunda, kebaya Jawa. `headwear` ditempel di atas foto kepala.

## Gaya Sketsa Hangat

Tema `sketsa-hangat` (`lib/scene/sketsa.ts`): gradasi bertekstur butiran, bingkai daun dan bunga, pasangan menghadap depan (`pose: "hadap"`), bisa dengan foto kepala.

## Membuat, membagikan, dan buku tamu

| Alamat | Untuk |
|---|---|
| `/undangan` | Halaman depan (tombol di menu dan hero) |
| `/undangan/buat` | Form 4 langkah, ramah HP |
| `/undangan/u/<slug>?to=Nama` | Tautan tamu: animasi, acara, RSVP, buku tamu |
| `/undangan/u/<slug>/tamu` | Buku tamu saja |
| `/undangan/kelola/<slug>#k=<kunci>` | Pemilik: rekap, kirim WA, unduh CSV, ubah |

Kepemilikan memakai tautan kelola berisi kunci acak (hanya hash-nya disimpan); belum ada akun login.

### Menyalakan penyimpanan online
1. Buat proyek Supabase, jalankan `supabase/schema.sql` di SQL Editor.
2. Di Vercel > Settings > Environment Variables isi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` (jangan pakai awalan `NEXT_PUBLIC_`).
3. Deploy ulang.

Tanpa keduanya, di komputer lokal data disimpan di `.data/undangan.json`; di Vercel fitur simpan mengembalikan pesan "belum disambungkan".

## Daftar undangan

Di halaman kelola: impor `.xlsx` / `.csv` atau tempel dari spreadsheet (kolom `Nama`, `Nomor WA`). Tiap nama mendapat tautan `?to=Nama`; maksimal 1000, satu nama satu tautan. Daftar disimpan di kolom `invitees` dan tidak pernah dikirim ke halaman publik.

## Google Sheet otomatis

Pemilik memasang Apps Script (kodenya ada di `components/undangan/SheetSync.tsx`) lalu menempel URL `/exec` di halaman kelola. Server mengirim seluruh tabel setiap ada konfirmasi atau perubahan daftar; tab `Undangan Digital` ditulis ulang. Hanya alamat `script.google.com` yang diterima.

## Lagu latar

`details.music`: tautan YouTube (pemutar resmi, tampil 200px di bawah) atau `"upload"` (MP3 maks. 4 MB di kolom `song`, dilayani `/api/undangan/<slug>/lagu`). Lagu mulai saat tamu menekan "Buka Undangan"; tidak ikut di video unduhan.

## Kode akses

Pembuatan undangan butuh kode (`supabase/kode-akses.sql`). Admin: `/undangan/admin`, kata sandi dari env `ADMIN_PASSWORD` (min. 8 karakter, server saja). Satu kode satu undangan; kode yang sama bisa memulihkan tautan kelola. Unduh video dan tautan pratinjau disembunyikan di perangkat yang belum punya undangan (pembatas tampilan saja).

## QR dan absensi hari H

Setiap tamu di daftar punya QR (`/undangan/hadir/<slug>?t=Nama`), tampil di halaman undangannya dan bisa dicetak. Petugas membuka tautan petugas (`#p=<kunci>`) sekali, lalu memindai dengan kamera HP. Tabel `hadir` ada di `supabase/absensi.sql`.

## Fitur tambahan

Jalankan `supabase/fitur-baru.sql` (pengganti `absensi.sql`). VIP, nomor meja, dan batas orang ada di daftar undangan. Tiket QR muncul setelah tamu menjawab hadir. Petugas: nama pintu, suvenir, layar sapa `/undangan/sapa/<slug>`. Galeri maks. 6 foto (≤300 KB, dikecilkan di perangkat). Lagu MP3 maks. 5 menit / 12 MB, diunggah per potongan 3 MB. Amplop digital hanya menampilkan rekening. Nama tautan sendiri hanya saat publikasi pertama.

## Tema Foto

`details.style`: "foto" (bawaan undangan baru) atau "kartun". Tempat foto: 0-5 galeri, 6 sampul, 7 pria, 8 wanita, 9-11 latar. Posisi x/y dalam persen. Sebelum publikasi foto disimpan sebagai draf di perangkat. Admin mengubah foto klien lewat `/undangan/foto/<slug>`.

Petugas mengisi nama (tercatat di kolom `staff` dan ekspor). Admin mengambil tautan petugas dari daftar kode.

## Susunan undangan (rombak)

Semua undangan memakai satu tampilan foto: sampul, kutipan, mempelai, love story, galeri, agenda (hitung mundur, peta), amplop, konfirmasi hadir, ucapan, bagikan. Bagian kosong tidak tampil. Data lama (jam akad/resepsi) otomatis menjadi agenda. Foto love story memakai nomor 12-15, jadi `supabase/fitur-baru.sql` terbaru harus dijalankan. Tema kartun tidak lagi dipakai di halaman tamu.
