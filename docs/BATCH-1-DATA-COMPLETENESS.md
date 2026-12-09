# Batch 1 — Kelengkapan data performa

Tanggal: 2026-12-09. Sumber: audit UI/UX (temuan P0 nomor 1–5).

## 1. PM — Scope & tasklist

**Tujuan:** user langsung tahu data performa apa yang masih kosong per video/platform, mana yang akan terisi lewat sync dan mana yang harus diisi manual, dan bisa melengkapinya dengan cepat.

### In scope
| ID | Item | Asal audit |
|---|---|---|
| S1 | Indikator "data belum lengkap" per platform di kartu Published | P0-1 |
| S2 | Filter "Needs completing (N)" di halaman Published | P0-1 |
| S3 | Performance tracker menampilkan semua metrik kunci | P0-2 |
| S4 | Label sumber per metrik: Auto sync atau Manual | P0-3 |
| S5 | Tombol "Complete" membuka form observasi yang sudah terarah | P0-4 |
| S6 | Pesan hasil sync menyebut metrik yang tetap harus diisi manual | P0-5 |

### Out of scope (tidak dikerjakan di batch ini)
- Integrasi TikTok Business API (butuh cek syarat akun dulu).
- Perubahan skema sheet, kolom baru, atau migrasi data.
- Auto-sync terjadwal, auto-fill dari observasi lama, AI.
- Perapian bahasa, mobile layout, dan item P1/P2/P3 lain.

### Aturan yang tidak boleh dilanggar
Kosong ≠ 0. Analytics tetap per platform. Metrik lama tidak disalin ke snapshot baru. Tidak ada write otomatis dari membuka form. Version check, write lock, dan correction history tidak disentuh.

### Tasklist
| # | Task | Peran | Scope |
|---|---|---|---|
| T1 | Fungsi murni `metricCoverage` di `src/lib/performance.ts` | DEV | S1, S4 |
| T2 | Chip "Incomplete data" + tombol "Complete" di `PublishedPlatforms`; grid metrik diperluas | DEV | S1, S4, S5 |
| T3 | Filter "Needs completing" di halaman Published | DEV | S2 |
| T4 | Semua metrik kunci di `PerformanceTracker` | DEV | S3 |
| T5 | Pesan sync menyebut metrik manual | DEV | S6 |
| T6 | Unit test untuk T1 | DEV/QA | S1, S4 |
| T7 | Lint, typecheck, test, build | QA | semua |
| T8 | Uji alur di browser (mode demo) | QA | semua |

## 2. BA — Requirement

### R1. Metrik kunci dan sumbernya
Metrik kunci per platform (semua nilai kosong dianggap "belum ada"):

| Platform | Metrik yang diharapkan | Diisi sync | Manual |
|---|---|---|---|
| Instagram | views, likes, comments, shares, reposts, saves, avgWatch, watchedFull | views, likes, comments, shares, reposts, saves, avgWatch (Reels saja) | watchedFull |
| TikTok | views, likes, comments, shares, reposts, saves, avgWatch, watchedFull | views, likes, comments, shares | reposts, saves, avgWatch, watchedFull |
| YouTube | views, likes, comments, shares, avgWatch, watchedFull | tidak ada | semua |

Label di UI: "Auto" (ada di sync platform itu) atau "Manual". avgWatch Instagram diberi catatan "Reels only".

### R2. Aturan "belum lengkap"
- Dihitung per platform yang punya link atau punya observasi, memakai observasi terbaru platform itu.
- Metrik dianggap ada jika `number()` bukan `null`. Nol yang tercatat dianggap ada.
- avgWatch memakai fallback tampilan `watchObservation` (sama seperti kartu sekarang); fallback hanya untuk tampilan.
- Jika belum ada observasi sama sekali: semua metrik yang diharapkan dianggap belum ada, dan teksnya "No snapshots yet".
- Durasi aktual platform yang kosong dihitung sebagai item terpisah "Duration" (dibutuhkan untuk Avg. watched %).

### R3. Kartu Published
- Grid metrik per platform: Duration, Views, Likes, Comments, Shares, Reposts, Saves, Avg. watched, Watched full. Nilai kosong tampil "—".
- Di bawah grid, jika ada yang kosong: baris "Incomplete data" berisi daftar metrik, masing-masing dengan label Auto atau Manual, dan tombol "Complete".
- Jika lengkap: baris "Data complete" kecil.

### R4. Tombol "Complete"
- Membuka editor observasi untuk video + platform tersebut.
- Jika sudah ada observasi tanggal hari ini (Jakarta) untuk video + platform itu, editor membuka observasi itu (mode edit, ID dipertahankan).
- Jika belum ada, editor membuka form baru dengan video dan platform terisi. Nilai lama tidak disalin.
- Jika yang kosong hanya Duration, tombol membuka editor video (Publishing details).
- Tombol nonaktif saat tidak writable, sama seperti "Add snapshot".
- Membuka editor tidak menyimpan apa pun.

### R5. Filter "Needs completing (N)"
- Tombol toggle di header halaman Published. N = jumlah video yang punya platform tampil dengan data belum lengkap, mengikuti filter platform, kategori, dan pencarian yang aktif.
- Aktif: hanya video itu yang tampil. Pesan kosong: "Everything is complete."

### R6. Performance tracker
- Setiap baris menampilkan: Views, Likes, Comments, Shares, Reposts, Saves, Avg. watch (sec), Watched full (%). Kosong tampil "—".

### R7. Pesan sync
- Setelah sync berhasil, pesan per platform ditambah: "Fill manually: <daftar metrik Manual platform itu>". Platform tanpa metrik manual tidak mendapat tambahan.
- Pesan error dan perilaku "tidak retry" tidak berubah.

### Acceptance criteria
1. Video demo dengan avg watch kosong menampilkan "Avg. watch — Manual/Auto" di chip.
2. Menekan "Complete" membuka editor dengan video dan platform benar, dan data tidak berubah sampai user menekan Save.
3. Filter "Needs completing" mengubah jumlah kartu sesuai N.
4. Tracker menampilkan 8 metrik per baris.
5. Nilai 0 tampil "0", bukan "—", dan tidak dihitung sebagai kosong.
6. Tidak ada perubahan pada API, repository, atau sheet.

## 3. DEV — Yang diubah

- `src/lib/performance.ts`: `metricLabels`, `manualMetrics`, `missingMetrics`, `shownPlatforms`, `needsCompleting` (fungsi murni, tanpa efek samping).
- `src/components/published-platforms.tsx`: grid metrik diperluas, baris "Incomplete data" + tombol "Complete", pesan sync menyebut metrik manual.
- `src/components/studio.tsx`: filter "Needs completing (N)", handler "Complete" (buka observasi hari ini jika ada, kalau tidak form kosong; hanya Duration yang kosong membuka editor video).
- `src/components/performance-tracker.tsx`: tambah Reposts, Saves, Avg. watch, Watched full.
- `src/app/globals.css`: dua aturan kecil untuk `.data-gap`.
- `tests/coverage.test.ts`: 6 test baru.
- Tidak ada perubahan pada API, repository, skema sheet, atau auth.

## 4. QA — Laporan

| Cek | Hasil |
|---|---|
| `npm test` | 146 lulus (12 file), termasuk 6 test baru |
| `npm run typecheck` | Bersih |
| `npx eslint src tests` | Bersih |
| `npm run lint` (seluruh repo) | 14 error + 2 warning, jumlahnya sama dengan sebelum perubahan; semuanya di `artifacts/` (file `.cjs` lama) |
| `npm run build` | Lulus |

| Skenario browser (demo terpisah) | Hasil |
|---|---|
| Chip "Incomplete data" muncul per platform dengan label Auto/Manual | Lulus |
| Instagram: avg watch berlabel "Auto, Reels only"; TikTok: semua manual | Lulus |
| "Complete" di TikTok membuka form: video, platform, tanggal hari ini, dan angka hari ini benar | Lulus |
| Isi Reposts=3, Avg watch=12, Watched full=0 lalu simpan: chip TikTok tinggal "Duration (Manual)" | Lulus; nilai 0 dihitung ada |
| Tracker menampilkan 8 metrik; nilai 0 tampil "0%" | Lulus |
| Hanya Duration kosong: "Complete" membuka "Publishing details" | Lulus |
| Tombol filter berubah ke status tekan (`aria-pressed=true`) | Lulus |
| Filter mempersempit daftar | **Tidak teruji**: ketiga video di demo sama-sama belum lengkap |
| Pesan "Everything is complete." | **Tidak teruji di browser** (cabang kode saja) |
| Pesan sync menyebut metrik manual | **Tidak teruji**: sync dinonaktifkan di mode demo |
| Tampilan mobile 375 px | **Tidak teruji** |
| Mode gelap | **Tidak teruji** |

Catatan: satu klik awal meleset (koordinat) dan membuka dialog detail video; ditutup tanpa menyimpan. Data demo ada di file sementara yang sudah dihapus; Sheet asli tidak tersentuh.

## 5. BA — Cek laporan QA dan alur akhir

Alur akhir yang dijalankan: Published → lihat chip data kurang → Complete → isi → Save → chip berkurang → Performance tracker menampilkan angka baru. Berjalan sesuai R1–R4 dan R6.

| Acceptance criteria | Status |
|---|---|
| 1. Avg watch kosong tampil di chip dengan label sumber | Terpenuhi |
| 2. Complete membuka editor tanpa mengubah data sebelum Save | Terpenuhi (data baru berubah hanya setelah Save) |
| 3. Filter mengubah jumlah kartu sesuai N | **Sebagian**: tombol dan hitungan jalan, efek penyempitan terbukti lewat unit test `needsCompleting`, belum di browser |
| 4. Tracker menampilkan 8 metrik | Terpenuhi |
| 5. Nol tampil "0", tidak dianggap kosong | Terpenuhi (browser dan unit test) |
| 6. Tidak ada perubahan API/repository/sheet | Terpenuhi (diff hanya di UI, `performance.ts`, CSS, test) |

Temuan BA:
1. Label "(Auto)" pada metrik yang masih kosong bisa membingungkan, karena artinya "akan terisi kalau sync dijalankan". Usul: ubah jadi "Auto-sync" dan "Manual".
2. Video demo kosong semua, jadi tampilan "Data complete" belum pernah terlihat di browser.
3. Mobile belum dicek; grid sekarang sampai 9 kotak per platform dan kemungkinan memanjangkan kartu.

## 6. PM — Perbandingan scope dan hasil

| Scope | Hasil | Bukti |
|---|---|---|
| S1 Indikator belum lengkap | Selesai | Browser + unit test |
| S2 Filter "Needs completing" | Selesai, **verifikasi browser parsial** | Unit test + toggle |
| S3 Tracker 8 metrik | Selesai | Browser |
| S4 Label Auto/Manual | Selesai | Browser |
| S5 Tombol Complete | Selesai | Browser (edit hari ini, duration-only; form kosong lewat kode) |
| S6 Pesan sync menyebut metrik manual | **Diimplementasi, belum terverifikasi** | Hanya typecheck dan review kode; butuh sync nyata |

Task: T1–T8 semua dikerjakan. T8 punya celah yang tercatat di atas.

Di luar scope dan tidak disentuh: TikTok Business API, mobile layout, bahasa campur, item P1–P3.

### Putaran penutup (2026-12-09)
- Label "Auto" diubah jadi "Auto-sync".
- Filter "Needs completing" terbukti di browser: setelah VID-2 dilengkapi, hitungan 3→2 dan daftar hanya berisi 2 video; VID-2 menampilkan "Data complete" dan Avg. watched 36.7% (11 dari 30 detik).
- Mobile 375 px dan mode gelap: tidak ada overflow horizontal, teks terbaca.
- Lint src/tests, typecheck, 146 test, dan build lulus lagi.
- Catatan demo: semua video demo memakai link Instagram yang sama, jadi menyimpan editor video ditolak validasi duplikat sampai link diganti unik. Ini perilaku lama, bukan dari batch ini.

**Sisa sebelum rilis:** lihat pesan sync nyata (S6) setelah deploy dan sync satu video Instagram; belum bisa diuji di demo.
