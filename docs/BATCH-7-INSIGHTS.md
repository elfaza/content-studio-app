# Batch 7: insight, laporan, dan brand deal (2026-12-10)

Sumber: [ANALYTICS-RESEARCH.md](ANALYTICS-RESEARCH.md), tahap 1 sampai 3.

## PM: scope
| ID | Item |
|---|---|
| A1 | Empat kartu di Analytics: video diposting, median views, median avg. watched, shares+saves per 1.000 views, dibanding periode sebelumnya |
| A2 | Daftar video: shares, saves, follows per 1.000 views dan tanda breakout |
| A3 | Tabel kategori memakai median |
| B1 | Sync `reach` Instagram ke Unique Viewers |
| B2 | Sync `reels_skip_rate` (Skip rate) |
| B3 | Export laporan bulanan (CSV) |
| C1 | Halaman Brand deals: brand, video, fee, deliverable, tenggat, status, views boosted |
| C2 | CPV, CPE, ketepatan waktu, sponsor dibanding organik |

Di luar scope: mengelola banyak creator, follower count, kurs selain Rupiah.

## Design
- Penyimpanan hanya menambah: tab baru `CS_Deals` (dibuat saat deal pertama disimpan, sama seperti `CS_Schedule`). Skip rate disimpan di `CS_Metadata`. Kolom sheet asli tidak berubah.
- Semua angka insight dihitung saat ditampilkan, tidak disimpan. Kosong tetap tidak diketahui, bukan 0.
- Median dipakai, dengan jumlah sampel ditampilkan.
- "Video baru" = video yang tanggal posting platformnya ada di periode; angkanya nilai terakhir yang tercatat. Periode sebelumnya sama panjang. Video lama punya waktu lebih banyak, jadi selisih bisa condong ke periode lama.
- Breakout: views ≥ 3 × median daftar yang ditampilkan.
- CPV = fee ÷ (views terakhir semua platform − views boosted). CPE = fee ÷ (likes+comments+shares+saves).
