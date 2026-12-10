# Riset analytics untuk creator, management, dan KOL management

Tanggal riset: 10 Desember 2026. Sumber utamanya blog vendor dan agensi, bukan studi independen. Angka benchmark antar sumber sering bertentangan, jadi pembanding utama yang disarankan adalah **riwayat sendiri**.

## 1. Prinsip

1. Pakai **median**, bukan rata-rata. Satu video viral menarik rata-rata ke atas.
2. Bandingkan per platform. Jangan campur Instagram dan TikTok.
3. Pilih satu pembagi engagement dan konsisten. Untuk video: per views.
4. Bandingkan video pada umur yang mirip. Video umur 3 hari tidak adil dibanding video umur 3 bulan.
5. Total views kumulatif cuma pelengkap, bukan dasar keputusan.

## 2. Metrik yang berguna

Kolom "Data lu" dihitung dari data live: Instagram 187 observasi, TikTok 364 observasi.

| Metrik | Rumus | Menjawab | Data lu |
|---|---|---|---|
| Median views per video baru | median views video yang diposting di periode | Performa normal naik atau turun? | Ada |
| Avg. watched % | avg watch ÷ durasi | Hook dan alur kuat? | Terbatas: durasi baru ada di 23 dari 104 video |
| Watched full % | dari analytics TikTok | Ditonton sampai habis? | TikTok 117/364 |
| Shares per 1.000 views | shares ÷ views × 1000 | Layak dikirim ke orang lain? | Ada |
| Saves per 1.000 views | saves ÷ views × 1000 | Dianggap berguna? | IG penuh, TikTok 109/364 |
| Engagement rate (views) | (likes+comments+shares+saves) ÷ views | Respons keseluruhan | Ada bila empat angka lengkap |
| Follows per 1.000 views | follows ÷ views × 1000 | Konten mana menambah follower? | IG 79, TikTok 105 observasi |
| Non-follower % | dari analytics platform | Menjangkau orang baru? | IG 68, TikTok 11 |
| Video breakout | views ≥ 3 × median (ambang pilihan sendiri) | Format apa yang perlu diulang? | Ada |
| Konsistensi | video per minggu | Disiplin posting? | Ada |
| Performa per kategori | median dan shares per kategori | Pilar mana yang diteruskan? | Ada, 104/104 berkategori |

## 3. Per peran

**Creator** (keputusan: bikin apa minggu depan)
- Median views per video baru, avg. watched %, shares dan saves per 1.000 views, kategori terbaik, daftar breakout.

**Management** (keputusan: creator sehat atau tidak)
- Semua di atas sebagai tren per periode, konsistensi posting dibanding target, follows per 1.000 views, laporan bulanan yang bisa diekspor.

**KOL management / brand deal** (keputusan: layak dibayar berapa, kampanye berhasil atau tidak)
- Median views 10 sampai 20 video terakhir sebagai perkiraan hasil.
- CPV = fee ÷ views. CPE = fee ÷ total engagement.
- Video sponsor dibanding organik (median views dan engagement).
- Pisahkan views organik dan boosted.
- Ketepatan deliverable.
- **Belum bisa di app ini:** tidak ada data fee, brand, penanda sponsor, atau follower, dan app dibuat untuk satu creator. Mengelola banyak KOL berarti perubahan data model besar.

## 4. Benchmark (arah saja)

- Engagement per views (median, satu indeks vendor): TikTok 7,83%, Instagram 2,83% (Kolect).
- Views per follower (median): TikTok 0,42×, Instagram 0,76× (OwlScran).
- Engagement tier nano 7–10%, micro 3–5% di Indonesia (Olakses, sumber data tidak jelas).
- Retensi: target di atas 55–60% untuk video di bawah 15 detik menurut satu rangkuman; studi lain melaporkan angka jauh berbeda.
- Watch time, likes per reach, dan sends per reach disebut sebagai sinyal ranking Instagram oleh Adam Mosseri. Ini dari sumber sekunder; postingan aslinya belum diverifikasi.

## 5. Saran urutan pengerjaan

**Tahap 1 (dari data yang sudah ada, tanpa ubah sheet)**
1. Empat kartu di atas Analytics: video diposting, median views, median avg. watched %, shares + saves per 1.000 views, masing-masing dibanding periode sebelumnya.
2. Daftar video: tambah shares/1.000, saves/1.000, follows/1.000, tanda breakout.
3. Tabel kategori memakai median.

**Tahap 2**
4. Sync `reach` dari Instagram ke kolom unique viewers yang sudah ada. API-nya menyediakan.
5. Ringkasan bulanan yang bisa diekspor untuk management atau media kit.
6. `reels_skip_rate` dari Instagram (perlu tempat simpan baru).

**Tahap 3 (hanya kalau memang mau jadi alat KOL management)**
7. Data brand deal: fee, brand, penanda sponsor, deliverable, lalu CPV dan CPE.

## Sumber

- https://www.kolect.ai/reports/creator-marketing-benchmarks-2026
- https://www.owlscran.com/creator-benchmarks
- https://techbullion.com/average-views-lie-learned-675-tiktok-creator-videos/
- https://influencerfee.com/blog/influencer-kpis-guide/
- https://olakses.com/rate-card-kol-indonesia-2026/
- https://urala.id/article/kol-management-bukan-soal-followers-begini-cara-mengukur-efisiensi-kol-yang-sebenarnya
- https://viral.app/blog/guides/social-media-campaign-reporting
- https://kinovela.com/insights/short-form-video-retention-benchmarks
- https://likesreal.com/blog/decoding-2026-platform-recommendation-algorithms-reels-shorts-fyp
