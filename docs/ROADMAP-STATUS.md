# Status roadmap audit UI/UX (2026-12-09)

Nomor mengikuti audit PM/UI-UX. Diuji di demo lokal, bukan di Sheet asli.

## Selesai
| # | Item | Batch |
|---|---|---|
| 1–5 | Kelengkapan data: indikator belum lengkap, filter "Needs completing", tracker 8 metrik, label Auto-sync/Manual, tombol Complete, pesan sync | 1 |
| 6 | Catatan internal "Phase 2" dihapus dari Analytics | 2 |
| 7 | Form ide baru tidak lagi menampilkan link post milik video lain | 2 |
| 8 | Placeholder kategori jadi bahasa Inggris | 2 |
| 9 | Overview memakai nama stage yang sama dengan Pipeline ("Ready") | 2 |
| 10 | Badge LIVE WORKSPACE hanya tampil di mode live | 2 |
| 11 | Teks dekoratif dihapus (footer, catatan Overview, Idea library) | 2 |
| 13 | Tombol Capture idea di header disembunyikan di mobile | 3 |
| 14 | Tombol mengambang Capture idea di mobile | 3 |
| 15 | Pipeline mobile: satu kolom per layar dengan snap (bukan tab) | 3 |
| 16 | Bottom nav memuat Published; Calendar pindah ke More | 3 |
| 20 | Overview memberi tahu jadwal yang lewat tanggal | 4 |
| 23 | Panel "Views by weekday posted" di Analytics | 4 |
| 27 | Export CSV di Performance tracker (blank tetap blank, anti formula) | 4 |
| 31 | Peringatan di Settings jika akses Instagram < 7 hari atau TikTok < 14 hari | 4 |
| 35 | Service worker: `/sw.js` 200 di production; error di dev hanya efek kompilasi | cek |

## Tidak dikerjakan, dengan alasan
| # | Item | Alasan |
|---|---|---|
| 12 | Tombol Platform di Overview | Perlu keputusan layout; efek kecil |
| 17–19, 21 | Checklist produksi, template, caption/hashtag, pillar | Butuh penyimpanan baru; aturan proyek melarang ubah struktur sheet atau tambah DB |
| 22, 24–26 | Perbandingan video, target, insight otomatis, tren per video | Perlu desain bersama; insight otomatis dilarang (tanpa AI) |
| 28–30 | Cari lintas halaman, aksi massal, undo | Menyentuh jalur tulis (version check, riwayat koreksi); risiko data |
| 32 | Sync YouTube | Butuh OAuth dan API baru, di luar scope |
| 33 | TikTok Business API | Syarat akun belum terkonfirmasi |
| 34 | Pecah `studio.tsx` dan `globals.css` | Refactor besar tanpa manfaat langsung; tunggu sesi sendiri |

## Verifikasi
Typecheck, eslint src dan tests, 148 unit test, build, dan 23 test Playwright (mode `DEMO_STORAGE=browser`) lulus. Pesan hasil sync (S6) belum teruji dengan sync nyata.
