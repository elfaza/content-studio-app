# Batch 6: perbaikan kelengkapan data (2026-12-10)

Sumber: tes baca di live (104/104 video ditandai belum lengkap; tombol Complete berisiko).

## 1. PM: scope dan tasklist
| ID | Masalah | Hasil yang diharapkan |
|---|---|---|
| F1 | "Complete" membuat observasi baru kosong, sehingga isi sebagian membuat angka lain tampil "—" | Mengisi satu metrik tidak mengosongkan angka lain |
| F2 | Reposts, Saves, Watched full tampil "—" setelah sync membuat snapshot baru, padahal pernah diisi | Nilai lama tetap terlihat, diberi tanggalnya |
| F3 | Filter menandai 104 dari 104, tidak bisa dipakai sebagai antrean kerja | Filter bisa memilih satu data yang kosong |

Tasklist: T1 fallback tampilan dan daftar field kosong (`performance.ts`), T2 kartu Published, T3 select filter, T4 Complete mengedit observasi terakhir, T5 unit test, T6 lint/typecheck/test/build/e2e, T7 tes browser, T8 rilis dan cek live.

Di luar scope: sync (S6), skema sheet, tombol "Add snapshot", Analytics.

## 2. BA: requirement
- R1. Untuk `avgWatch`, `watchedFull`, `reposts`, `saves`: jika observasi terbaru kosong, tampilkan nilai terbaru sebelumnya (video dan platform sama) dengan teks "Last available · tanggal". Hanya tampilan; tidak disalin ke data. Views, likes, comments, shares tidak memakai fallback.
- R2. Metrik dianggap kosong hanya jika tidak ada nilai setelah fallback R1. Nol dihitung ada.
- R3. "Complete" membuka observasi terbaru platform itu (mode edit, tanggal terlihat di judul). Form kosong hanya jika belum ada observasi sama sekali. Hanya Duration kosong: tetap membuka editor video.
- R4. Filter berupa pilihan: semua video, ada data kosong, atau satu field (Duration atau satu metrik), masing-masing dengan jumlah, mengikuti filter platform, kategori, dan pencarian.
- R5. Tidak ada perubahan API, repository, sheet, atau auth. Membuka form tidak menyimpan apa pun.

## 3. DEV
- `src/lib/performance.ts`: `lastKnown` (fallback tampilan), `missingFields` menggantikan `needsCompleting`.
- `published-platforms.tsx`: Reposts, Saves, Avg. watched, Watched full memakai fallback bertanggal.
- `studio.tsx`: select filter kelengkapan; Complete mengedit observasi terbaru.
- `globals.css`: ukuran select. `tests/coverage.test.ts`: test disesuaikan, 1 test baru.

## 4. QA
| Cek | Hasil |
|---|---|
| typecheck, eslint src/tests, build | Lulus |
| Unit test | 149 lulus |
| Playwright (demo browser) | 23 lulus |
| Nilai lama tampil dengan "Last available · 1 Dec" (Reposts, Watched full) | Lulus |
| Filter per field mempersempit daftar; pesan kosong | Lulus |
| Complete: mengedit observasi yang ada; isi Watched full saja, Views tetap 1860, riwayat koreksi tercatat | Lulus |
| Hanya Duration kosong: buka "Publishing details" | Lulus |
| Mobile 375 px: tanpa overflow | Lulus |

## 5. BA: cek laporan dan alur akhir
R1 sampai R5 terpenuhi lewat alur: Published, pilih filter, Complete, isi, Save correction, kartu terbarui. Catatan: nilai yang diisi lewat Complete tercatat pada tanggal observasi yang diedit (tertulis di judul form), bukan tanggal hari ini.

## 6. PM: scope vs hasil
F1, F2, F3 selesai. Di luar scope dan belum berubah: tombol "Add snapshot" masih membuat observasi kosong (Views/Likes bisa tampil "—" bila diisi sebagian), dan pesan sync (S6) belum teruji.
