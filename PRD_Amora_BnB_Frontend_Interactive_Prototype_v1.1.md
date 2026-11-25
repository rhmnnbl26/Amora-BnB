# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Sistem Informasi Akuntansi Amora BnB — Frontend Interactive Prototype

| Metadata | Keterangan |
|---|---|
| Versi | 1.1 — Frontend Interactive Prototype |
| Tanggal | 17 November 2026 |
| Produk | Sistem Informasi Akuntansi Amora BnB |
| Platform | Responsive web application (desktop dan smartphone) |
| Tahap pengembangan | Frontend prototype saja |
| Status data | Mock data / in-memory; reset setelah refresh |
| Backend dan database | Tidak dikerjakan pada tahap ini |

---

## 1. Ringkasan Produk

Amora BnB membutuhkan aplikasi Sistem Informasi Akuntansi sederhana untuk menyatukan pencatatan penjualan Shopee dan COD, uang muka (DP) dan pelunasan, pembelian stok, persediaan per model/variasi, pengeluaran operasional, serta laporan penjualan dan laba rugi.

Aplikasi ini dirancang untuk menyelesaikan empat masalah utama yang ditemukan pada proses bisnis Amora BnB:

1. Stok per model sulit dipantau sehingga barang yang sudah habis berisiko tetap ditawarkan.
2. Data pembeli, DP, dan sisa pembayaran tersimpan di tempat berbeda sehingga rawan terlupa dan sulit ditelusuri.
3. Penjualan COD dicatat setelah pemilik pulang dan tidak disertai bukti transaksi.
4. Rekap keuangan belum menggambarkan laba usaha secara akurat dan status pencairan Shopee sulit dipantau.

**Hasil yang diminta pada tahap ini bukan aplikasi produksi yang sudah terhubung ke database.** Hasilnya adalah frontend interactive prototype yang tampilannya representatif dan alur utamanya bisa dicoba. Pengguna dapat berpindah halaman, membuka modal, mengisi form, menjalankan validasi, memfilter data, melihat perhitungan simulasi, dan mencoba skenario berhasil/gagal. Perubahan data hanya berada di memori selama sesi berjalan dan akan kembali ke mock data awal setelah halaman di-refresh.

---

## 2. Urutan Acuan dan Aturan Konflik Dokumen

Urutan acuan proyek ditetapkan sebagai berikut:

1. **WS11 terbaru** — acuan utama untuk data uji, query bisnis Q-01 sampai Q-14, hasil agregasi, metode HPP yang digunakan pada pengujian, dan skenario COMMIT, ROLLBACK, serta pembatalan transaksi.
2. **WS10** — acuan untuk aktor, use case, spesifikasi alur COD dan pembelian stok, class diagram, sequence diagram, serta pembagian hak akses.
3. **UTS** — acuan untuk latar belakang, proses bisnis saat ini, masalah, dan tujuan sistem. Bagian UTS yang bertentangan dengan WS10, WS11, atau keputusan eksplisit pemilik produk dalam PRD ini harus direvisi.

Keputusan eksplisit pemilik produk yang sudah dikonfirmasi dalam percakapan menjadi keputusan final PRD, termasuk keputusan yang memperjelas atau mengubah detail pada dokumen terdahulu.

**Catatan sumber WS11:** gunakan file paling baru `124230110_RahmanNabil_WS_P11 (2).docx` yang berisi 13 tabel data uji, Q-01 sampai Q-14, dan pengujian transaksi basis data. Jangan memakai worksheet P-11 versi sebelumnya sebagai sumber terbaru.

---

## 3. Tujuan Produk

- Membuat alur pencatatan COD dapat disimulasikan dari smartphone dengan cepat.
- Menunjukkan ketersediaan stok per model/variasi dan mencegah penjualan melebihi stok tersedia.
- Menyediakan alur DP, reservasi stok, pelunasan, dan penyerahan barang yang tidak menggandakan pengurangan stok.
- Menyediakan pencatatan penjualan Shopee multi-item serta status pencairan.
- Menampilkan riwayat pembelian, pengeluaran operasional, penyesuaian stok, dan log aktivitas.
- Menampilkan laporan yang mendukung pertanyaan bisnis dalam WS11.
- Memvalidasi pengalaman penggunaan sebelum backend dan integrasi database dikerjakan.

### 3.1 Indikator keberhasilan prototype

| Indikator | Kriteria penerimaan prototype |
|---|---|
| Navigasi | Semua menu utama dan tautan antarhalaman dapat digunakan; tidak ada tombol utama yang inert. |
| Simulasi COD | Pengguna dapat membuat simulasi transaksi COD, melihat validasi stok/pembayaran, dan membuka preview bukti. |
| Simulasi DP | Pengguna dapat membuat DP, melihat reservasi, sisa pembayaran, dan menjalankan simulasi penyerahan/pelunasan. |
| Simulasi Shopee | Pengguna dapat membuat transaksi multi-item dan mengganti status pencairan. |
| Persediaan | Stok fisik, stok reservasi, dan stok tersedia ditampilkan terpisah. |
| Laporan | Filter dan ringkasan Q-11 sampai Q-14 dapat dicoba memakai mock data. |
| Hak akses | Tampilan dan tindakan berubah sesuai role Owner, Admin, atau Karyawan. |
| Persistensi | Tidak ada persistensi lintas-refresh; refresh mengembalikan data awal. |
| Responsif | Alur COD dan DP dapat digunakan pada layar smartphone; seluruh modul dapat digunakan pada desktop. |

---

## 4. Pengguna dan Hak Akses

Sistem harus mendukung tiga role sesuai WS10 dan data pengguna pada WS11: **Owner, Admin, dan Karyawan**. Ketiganya aktif sebagai role pada prototype. Pengguna masuk melalui satu halaman login; menu dan tindakan menyesuaikan role yang sedang disimulasikan.

### 4.1 Matriks hak akses

| Modul / tindakan | Owner | Admin | Karyawan |
|---|:---:|:---:|:---:|
| Login | Ya | Ya | Ya |
| Dashboard | Ya | Ya | Ya |
| Mengelola model/variasi tas | Lihat/kelola | Kelola | Lihat |
| Mengelola pemasok | Lihat/kelola | Kelola | Lihat |
| Mengelola pembeli | Lihat/kelola | Lihat | Kelola |
| Mengelola parameter biaya | Lihat/kelola | Kelola | Tidak |
| Mencatat penjualan Shopee | Lihat/kelola | Lihat | Kelola |
| Mencatat penjualan COD | Lihat/kelola | Lihat | Kelola |
| Mencatat DP dan pelunasan | Lihat/kelola | Lihat | Kelola |
| Melihat ketersediaan stok | Ya | Ya | Ya |
| Mencatat pembelian stok | Lihat/kelola | Kelola | Tidak |
| Penyesuaian stok dan retur | Lihat/kelola | Kelola | Tidak |
| Memperbarui status pencairan Shopee | Lihat | Kelola | Tidak |
| Mencatat pengeluaran operasional | Lihat | Kelola | Tidak |
| Mencetak/preview bukti transaksi | Ya | Ya | Ya |
| Membatalkan transaksi | Ya | Tidak | Tidak |
| Melihat laporan penjualan | Ya | Tidak | Tidak |
| Melihat laporan laba rugi | Ya | Tidak | Tidak |
| Melihat log aktivitas | Ya | Terbatas | Tidak |

Matriks ini mengikuti pembagian aktor pada use case WS10. Untuk prototype, tindakan yang tidak berhak diakses harus disembunyikan atau dibuat nonaktif dengan keterangan yang jelas; jangan hanya mengandalkan tombol yang tampak bisa diklik.

### 4.2 Login prototype

- Sediakan satu halaman login dengan identitas Amora BnB.
- Sediakan akun demo atau pemilih role demo untuk mencoba Owner, Admin, dan Karyawan.
- Login hanya simulasi frontend; jangan membuat autentikasi server, hashing password, session backend, atau klaim keamanan produksi.
- Tambahkan cara yang jelas untuk keluar dan berpindah akun demo.

---

## 5. Batasan Scope: Frontend Interactive Prototype

### 5.1 Termasuk

- Implementasi UI seluruh halaman yang tercantum di PRD.
- Navigasi dan route antarhalaman.
- Komponen interaktif: tombol, form, select, tab, filter, sort, pencarian, modal, confirmation dialog, toast, dropdown, dan preview bukti transaksi.
- Validasi form pada sisi frontend.
- Simulasi perhitungan subtotal, total, HPP, sisa pembayaran, stok tersedia, biaya, dan ringkasan laporan berdasarkan mock data.
- Simulasi perubahan status transaksi dan stok selama sesi aktif.
- Simulasi tiga role dan pembatasan menu/tindakan.
- Mock data yang mengikuti dataset dan hasil query WS11 terbaru.
- Layout responsive untuk laptop dan smartphone.
- State UI: default, hover/focus, disabled, empty, validation error, success, confirmation, dan error simulation.

### 5.2 Tidak termasuk

- Backend, REST/GraphQL API, server, autentikasi sungguhan, authorization server, dan integrasi MySQL.
- Query SQL yang benar-benar dieksekusi dari aplikasi.
- Penyimpanan ke localStorage, sessionStorage, IndexedDB, file lokal, atau database. **Semua perubahan reset setelah refresh.**
- Integrasi Shopee, Facebook, WhatsApp, payment gateway, bank, atau ekspedisi.
- Backup/restore produksi, enkripsi data server, dan audit trail server.
- Pengiriman notifikasi sungguhan melalui email, WhatsApp, atau push notification.
- Aplikasi native Android/iOS.

### 5.3 Aturan teknis untuk AI pembangun

1. Periksa repository dan tech stack yang sudah tersedia sebelum mengubah kode.
2. Pertahankan framework, bahasa, package manager, struktur folder, komponen, dan pola styling yang sudah ada.
3. Jangan menginisialisasi ulang proyek, mengganti framework, atau menghapus implementasi yang masih relevan.
4. Jika repository belum tersedia, jangan mengarang stack seolah sudah disepakati. Laporkan kebutuhan stack atau starter project yang belum disediakan.
5. Gunakan mock data lokal dan state in-memory. Jangan menambahkan API atau database sementara.
6. Hindari `localStorage`, `sessionStorage`, dan IndexedDB karena prototype harus reset setelah refresh.
7. Pisahkan mock data, komponen UI, dan fungsi perhitungan agar nantinya mudah diganti dengan API.
8. Jangan menampilkan pesan seolah transaksi benar-benar tersimpan di server. Gunakan istilah seperti **Simulasi berhasil** atau **Perubahan hanya berlaku pada sesi prototype**.

---

## 6. Arsitektur Informasi dan Navigasi

Menu harus dikelompokkan berdasarkan pekerjaan pengguna, bukan dibuat satu menu untuk setiap use case UML.

| Grup navigasi | Halaman | Fungsi |
|---|---|---|
| Ringkasan | Dashboard | KPI, aktivitas terakhir, stok menipis, DP belum lunas, Shopee belum cair, dan pintasan. |
| Penjualan | Daftar Penjualan | Daftar transaksi, pencarian, filter, sort, detail, status, dan pembatalan sesuai role. |
| Penjualan | Tambah Penjualan | Pilihan alur COD atau Shopee. |
| Penjualan | DP & Pelunasan | Daftar DP, detail reservasi, pembayaran, sisa, dan penyerahan barang. |
| Persediaan | Produk & Stok | Model/variasi, stok fisik, reservasi, tersedia, stok minimum, dan peringatan. |
| Persediaan | Pembelian Stok | Daftar dan form pembelian multi-item. |
| Persediaan | Penyesuaian Stok | Retur, cacat, selisih stok, alasan, dan riwayat. |
| Keuangan | Pengeluaran Operasional | Daftar dan form pengeluaran dengan cara bayar. |
| Keuangan | Laporan | Penjualan, model terlaris, penerimaan kas COD, status pencairan, dan laba rugi. |
| Data Master | Pembeli dan Pemasok | Pengelolaan data pembeli serta pemasok. |
| Pengaturan | Parameter Biaya | Persentase/nominal biaya dan tanggal berlaku. |
| Pengaturan | Log Aktivitas | Riwayat tindakan prototype sesuai role yang aktif. |

### 6.1 Dashboard

Dashboard menampilkan informasi yang paling berguna untuk mengambil tindakan dan wajib mengikuti hak akses:

- **Owner:** ringkasan penjualan, transaksi COD/Shopee, DP belum lunas, status pencairan, stok menipis, serta ringkasan laba rugi.
- **Admin:** ringkasan stok, pembelian, penyesuaian, pengeluaran, dan status pencairan Shopee. Jangan tampilkan laporan laba rugi yang khusus untuk Owner.
- **Karyawan:** pintasan penjualan COD/Shopee, DP yang perlu ditindaklanjuti, stok tersedia, dan transaksi operasional. Jangan tampilkan laporan keuangan Owner.
- Semua role dapat melihat aktivitas yang relevan dengan kewenangannya dan pintasan yang diizinkan.

Nilai dashboard harus berasal dari mock data yang sama dengan halaman daftar dan laporan, bukan angka hardcode yang tidak berubah ketika pengguna melakukan simulasi.

---

## 7. App Flow Utama

```text
Login (pilih akun demo)
  -> Dashboard sesuai role
      -> Penjualan
          -> Daftar Penjualan
              -> Detail transaksi
              -> Preview bukti transaksi
              -> Batalkan transaksi (Owner saja)
          -> Tambah Penjualan
              -> Pilih COD
                  -> Pilih item dan jumlah
                  -> Masukkan harga sesuai kesepakatan
                  -> Pilih pembeli (opsional untuk COD tunai tanpa DP)
                  -> Validasi stok
                  -> Pilih pembayaran: lunas langsung atau DP
                  -> Simpan simulasi
                  -> Tampilkan detail dan bukti
              -> Pilih Shopee
                  -> Nomor pesanan dan tanggal
                  -> Tambah satu atau beberapa item
                  -> Hitung biaya dan HPP
                  -> Tentukan status pencairan
                  -> Simpan simulasi
          -> DP & Pelunasan
              -> Pilih transaksi DP
              -> Lihat item, reservasi, total bayar, total terbayar, sisa
              -> Tambah pembayaran
              -> Tandai barang diserahkan ketika serah terima terjadi
              -> Simulasi pengakuan pendapatan dan HPP
      -> Produk & Stok
          -> Lihat stok fisik / direservasi / tersedia
          -> Tambah atau ubah model/variasi (Admin/Owner)
          -> Penyesuaian stok dan retur (Admin/Owner)
      -> Pembelian Stok
          -> Pilih pemasok dan item
          -> Hitung subtotal dan total
          -> Status pembayaran
          -> Simpan simulasi dan tambah stok
      -> Pengeluaran Operasional
          -> Isi tanggal, kategori, keterangan, nominal, cara bayar
          -> Simpan simulasi
      -> Laporan
          -> Filter periode dan saluran
          -> Lihat agregasi Q-11 sampai Q-14
```

---

## 8. Spesifikasi Halaman

### 8.1 Dashboard

- Header berisi nama halaman, periode, akun/role aktif, dan menu profil.
- KPI cards untuk penjualan, jumlah transaksi, DP belum lunas, Shopee belum cair, dan stok menipis.
- Daftar transaksi terbaru dengan nomor transaksi, tanggal, saluran, total, dan status.
- Widget stok menipis dan daftar DP yang membutuhkan tindak lanjut.
- Tombol pintasan yang menyesuaikan role.
- Interaksi: ganti periode, klik KPI untuk membuka daftar terfilter, buka detail transaksi, dan buka produk yang stoknya menipis.

### 8.2 Daftar Penjualan

- Tabel/daftar transaksi dengan nomor, tanggal/waktu, saluran, pembeli jika ada, total bruto, status penjualan, status penyerahan, dan status pencairan jika Shopee.
- Filter: rentang tanggal, COD/Shopee, status DP/Lunas/Batal, status penyerahan, serta status pencairan Shopee.
- Search nomor transaksi, nomor pesanan Shopee, atau nama pembeli.
- Sort tanggal terbaru/terlama dan total transaksi.
- Klik baris membuka detail transaksi.
- Q-01 harus dapat dicoba lewat filter COD tanggal 1–7 Oktober 2026 dan urutan terbaru.

### 8.3 Form Penjualan COD

Prioritas utama untuk smartphone.

- Pilih satu atau lebih model/variasi.
- Tampilkan thumbnail/placeholder produk, nama model, warna/variasi, stok tersedia, jumlah, harga satuan, dan subtotal.
- Harga jual dapat diedit sesuai kesepakatan dengan pembeli.
- Pembeli bersifat opsional untuk COD tunai tanpa DP; wajib jika transaksi memakai DP.
- Tanggal/waktu diisi otomatis dalam simulasi.
- Metode pembayaran mengikuti data uji WS11: Tunai, Transfer, QRIS.
- Jenis pembayaran: Lunas Langsung atau DP.
- Validasi stok tersedia dan validasi jumlah bayar.
- Setelah sukses, buka ringkasan transaksi dan preview bukti.
- Target pengalaman: alur input COD ringkas dan dapat diselesaikan dalam batas lima menit pada pengujian usability.

### 8.4 Form Penjualan Shopee

- Nomor pesanan Shopee wajib dan unik pada mock data.
- Tanggal pesanan.
- Dapat menambahkan banyak model/variasi dalam satu header pesanan.
- Input jumlah dan harga jual per item.
- Sistem menghitung total bruto, biaya admin, biaya platform, biaya packing estimasi, HPP tercatat, dan total neto sesuai parameter mock.
- Status pencairan: Belum Cair, Sudah Cair, Sudah Ditarik.
- Sediakan status penyerahan barang secara terpisah dari status pencairan.
- Q-02 dan Q-10 harus dapat didemonstrasikan melalui filter dan detail pesanan.

### 8.5 DP & Pelunasan

- Daftar transaksi COD berstatus DP.
- Kolom: nomor penjualan, pembeli, item yang di-keep, tanggal DP, total transaksi, total DP/pembayaran, sisa, status penyerahan, dan umur transaksi.
- Detail transaksi menampilkan seluruh pembayaran secara kronologis.
- Tombol **Tambah Pembayaran** membuka form nominal, tanggal, metode, dan jenis pembayaran.
- Metode pembayaran: Tunai, Transfer, QRIS.
- Setelah pembayaran ditambahkan, hitung ulang total pembayaran dan sisa.
- Jika sisa menjadi nol, status pembayaran menjadi lunas; status penyerahan tetap harus dicatat terpisah.
- Tombol **Tandai Barang Diserahkan** menjadi tindakan tersendiri agar pengakuan pendapatan/HPP tidak hanya bergantung pada pembayaran penuh.
- Q-03 dan Q-09 harus dapat didemonstrasikan dari halaman ini.

### 8.6 Produk & Stok

Tampilkan tiga angka stok secara eksplisit:

- **Stok fisik**: barang yang masih secara fisik berada dalam persediaan.
- **Stok direservasi**: barang yang sudah dialokasikan untuk pesanan/DP dan tidak boleh dijual ke pembeli lain.
- **Stok tersedia**: stok fisik dikurangi stok direservasi.

Tampilkan nama model, warna/variasi, kategori, harga jual saran, HPP Moving Average, stok fisik, stok reservasi, stok tersedia, dan stok minimum. Peringatan menipis/habis mengikuti `stok_tersedia <= stok_minimum`. Q-04 harus dapat didemonstrasikan.

### 8.7 Pembelian Stok

- Pilih pemasok dari master pemasok.
- Satu pembelian dapat memuat satu atau lebih model/variasi.
- Input tanggal, jumlah, harga beli satuan, dan status pembayaran Lunas/Belum Lunas.
- Sistem menghitung subtotal item dan total pembelian.
- Ketika simulasi disimpan, stok fisik bertambah dan HPP Moving Average diperbarui.
- Q-05 dan Q-08 harus dapat dicoba.

### 8.8 Penyesuaian Stok & Retur

- Jenis penyesuaian minimal mencakup retur, barang cacat/rusak, dan selisih stok opname sesuai jenis data uji WS11.
- Input model/variasi, tanggal, kuantitas, alasan/keterangan, dan arah perubahan stok.
- Preview perubahan sebelum konfirmasi.
- Tampilkan histori penyesuaian.

### 8.9 Pengeluaran Operasional

- Input tanggal, kategori biaya, keterangan, nominal, dan cara bayar.
- Daftar dapat difilter berdasarkan rentang tanggal dan diurutkan berdasarkan nominal.
- Q-06 harus dapat didemonstrasikan.
- Pengeluaran aktual pembelian bahan packing mengikuti perlakuan khusus di bagian perhitungan laba rugi agar tidak dihitung dua kali.

### 8.10 Laporan

Halaman laporan memiliki tab atau subhalaman berikut:

1. Penjualan harian per saluran (Q-11).
2. Model terlaris (Q-12).
3. Penerimaan kas COD per metode dan jenis pembayaran (Q-13).
4. Ringkasan laba rugi bulanan (Q-14).
5. Status pencairan Shopee dan total nilai pesanan per status (Q-02).
6. Ringkasan stok dan model menipis/habis (Q-04).

Sediakan filter periode dan tombol ekspor/unduh hanya sebagai simulasi UI apabila tidak ada implementasi ekspor nyata.

### 8.11 Data Master

- Pembeli: nama, nomor telepon, dan alamat bila tersedia. COD tunai tanpa DP tidak wajib memilih pembeli.
- Pemasok: nama, nomor telepon, dan alamat.
- Model/variasi: nama, kategori, warna/variasi, harga jual saran, HPP, dan batas stok minimum.

### 8.12 Parameter Biaya

- Persentase biaya admin Shopee.
- Biaya platform tetap per pesanan.
- Estimasi biaya packing per saluran.
- Tanggal mulai berlaku.
- Tampilkan histori parameter dan indikator parameter aktif.
- Perubahan parameter di sesi prototype hanya memengaruhi simulasi transaksi baru; transaksi mock historis menggunakan nilai snapshot yang sudah tersimpan di fixture.

### 8.13 Log Aktivitas

- Log aktivitas mock menampilkan role/pengguna demo yang melakukan tindakan, waktu, aksi, objek, dan ringkasan perubahan.
- Log merupakan simulasi frontend, bukan audit trail server.
- Pergantian Owner, Admin, dan Karyawan hanya merupakan fasilitas akun demo pada halaman login untuk menguji hak akses; fitur administrasi akun tidak dibangun karena bukan use case tersendiri pada WS10.

---

## 9. Aturan Bisnis Final

### 9.1 Peran dan autentikasi

- Tiga role wajib tersedia: Owner, Admin, Karyawan.
- Satu halaman login; tindakan dan navigasi berbasis role.
- Akun pembeli, pemasok, dan Shopee bukan akun sistem.

### 9.2 Penjualan dan pembayaran

- Satu transaksi memiliki satu header dan satu atau lebih detail item.
- Satu pesanan Shopee dapat memuat banyak model/variasi.
- COD tunai tanpa DP dapat disimpan tanpa data pembeli.
- Transaksi DP wajib memiliki data pembeli.
- Pembayaran DP dan pelunasan dicatat sebagai beberapa payment record yang tetap terhubung ke satu nomor penjualan.
- Sisa pembayaran = total transaksi - jumlah seluruh pembayaran yang terkait.
- Status pencairan Shopee terpisah dari status pembayaran penjualan dan status penyerahan barang.

### 9.3 Reservasi dan stok

- Ketika DP diterima untuk barang yang di-keep, jumlah tersebut langsung masuk stok direservasi. Barang tidak boleh dijual kepada transaksi lain.
- Stok tersedia = stok fisik - stok direservasi.
- Saat barang diserahkan, stok fisik berkurang sesuai jumlah barang dan reservasi untuk barang tersebut dilepas. Jangan mengurangi stok dua kali.
- Pada COD lunas langsung, serah terima terjadi dalam transaksi yang sama: stok fisik berkurang satu kali.
- Transaksi yang dibatalkan sebelum penyerahan melepaskan reservasi.
- Pembatalan setelah stok dikeluarkan mengikuti skenario WS11: stok dikembalikan ke stok tersedia melalui pembalikan yang tercatat. Catatan pembayaran tetap dipertahankan sebagai jejak; pengembalian dana belum memiliki struktur pencatatan pada WS11 dan tidak boleh direkayasa seolah sudah tersedia.
- Semua perubahan stok dalam prototype disimulasikan. Aturan ini harus disiapkan untuk diimplementasikan pada backend di tahap berikutnya.

### 9.4 Pengakuan pendapatan dan HPP

- Pendapatan dan HPP baru diakui setelah barang diserahkan.
- Pembayaran DP yang diterima sebelum penyerahan diperlakukan sebagai uang muka/penerimaan di muka, bukan pendapatan yang sudah diakui.
- Status pembayaran lunas tidak otomatis berarti barang sudah diserahkan. Prototype harus memisahkan status pembayaran dari status penyerahan.
- Untuk COD tunai lunas langsung, pembayaran dan penyerahan dapat terjadi bersamaan.
- Untuk DP, pendapatan dan HPP baru masuk laporan laba rugi setelah tindakan **Tandai Barang Diserahkan** dijalankan.
- Untuk Shopee, status pencairan dana tidak menentukan apakah pendapatan sudah diakui. Pengakuan ditentukan oleh status penyerahan barang.

### 9.5 Metode HPP

- Gunakan **Moving Average** sesuai pemakaian `hpp_rata_rata` dan `hpp_tercatat` pada WS11 terbaru.
- `hpp_tercatat` pada detail penjualan menjadi snapshot biaya per unit yang terkait dengan transaksi, sehingga perubahan HPP rata-rata setelah pembelian berikutnya tidak mengubah histori HPP penjualan.
- Perhitungan rata-rata tertimbang saat pembelian baru dapat disimulasikan sebagai: `(nilai persediaan sebelum pembelian + nilai pembelian baru) / (kuantitas stok sebelum pembelian + kuantitas pembelian baru)`.
- Jangan mengimplementasikan FIFO sebagai metode HPP. Bagian UTS dan aturan WS10 yang masih menyebut FIFO harus direvisi agar tidak bertentangan dengan WS11 terbaru.

### 9.6 Status transaksi dan pencairan

- Status penjualan yang digunakan oleh query WS11 mencakup setidaknya DP, Lunas, dan Batal.
- Status penyerahan harus ditampilkan terpisah: Belum Diserahkan dan Diserahkan.
- Status pencairan Shopee tepat tiga: **Belum Cair**, **Sudah Cair**, **Sudah Ditarik**.
- Status pencairan hanya relevan untuk penjualan Shopee.
- Transaksi Batal tidak dihapus permanen dan dikecualikan dari laporan penjualan aktif sesuai Q-11.

### 9.7 Biaya packing dan pengeluaran operasional

- Ikuti perlakuan Q-14 WS11: estimasi biaya packing yang dialokasikan per transaksi (Rp24.500 pada ringkasan uji) masuk dalam perhitungan laba.
- Belanja packing aktual (Rp110.000 pada ringkasan uji) hanya menjadi memo/referensi pembelian bahan dan tidak dihitung lagi sebagai pengeluaran operasional pada laporan yang sama.
- Pengeluaran operasional non-packing pada ringkasan uji WS11 sebesar Rp110.000 dikurangkan dari laba.
- Jangan menjumlahkan estimasi biaya packing dan belanja bahan packing aktual sebagai dua beban untuk biaya yang sama.

### 9.8 Pembatalan dan audit

- Transaksi yang sudah dibuat tidak dihapus permanen; gunakan status Batal.
- Pembatalan hanya dapat dilakukan Owner dan memerlukan konfirmasi serta alasan.
- Catatan pembayaran tetap terlihat pada histori transaksi yang dibatalkan.
- Pada prototype, tampilkan log aktivitas simulasi untuk transaksi, perubahan stok, perubahan status pencairan, dan pembatalan.

---

## 10. Rumus dan Definisi Laporan

| Komponen | Aturan |
|---|---|
| Subtotal item | Jumlah x harga jual satuan. |
| Total bruto | Jumlah seluruh subtotal item dalam satu transaksi. |
| Potongan Shopee | Mengikuti parameter biaya yang aktif pada saat transaksi dibuat; simpan sebagai nilai snapshot pada mock record. |
| Total neto Shopee | Total bruto dikurangi potongan Shopee. Biaya packing ditampilkan terpisah sesuai struktur WS11. |
| HPP penjualan | Jumlah kuantitas yang diserahkan x `hpp_tercatat` per unit. |
| Laba kotor | Pendapatan yang diakui setelah penyerahan dikurangi HPP yang terkait dengan barang yang diserahkan. |
| Laba bersih | Laba kotor dikurangi biaya platform/potongan Shopee, estimasi biaya packing, dan pengeluaran operasional non-packing yang relevan. |
| Sisa pembayaran | Total transaksi dikurangi seluruh pembayaran terkait. |
| Stok tersedia | Stok fisik dikurangi stok direservasi. |

### 10.1 Referensi hasil agregasi WS11 terbaru

Data berikut menjadi angka referensi untuk merancang tampilan laporan dan memeriksa mock dataset:

| Query | Hasil yang dilaporkan WS11 |
|---|---|
| Q-11 Penjualan harian per saluran, Oktober 2026 | Penjualan non-Batal Rp1.901.000 dari 33 transaksi: Shopee 16 transaksi Rp1.080.000 (potongan Rp65.900, neto Rp1.014.100) dan COD 17 transaksi Rp821.000. Hari tertinggi 10 Oktober, Rp220.000. Satu transaksi Batal tidak ikut. |
| Q-12 Model terlaris | TOTEBAG COACH HITAM terlaris, 6 unit senilai Rp240.000; COACH ALMA TAN berikutnya, 5 unit. Harga jual per unit dapat berbeda karena kesepakatan COD. |
| Q-13 Penerimaan kas COD | Total Rp766.000: Tunai Rp576.000, Transfer Rp120.000, QRIS Rp70.000. Dua transaksi DP yang belum lunas memiliki sisa total Rp55.000. |
| Q-14 Laba rugi Oktober 2026 | Penjualan bruto Rp1.901.000; HPP Moving Average Rp1.068.775,41; laba kotor Rp832.224,59; potongan Shopee Rp65.900; estimasi packing Rp24.500; pengeluaran operasional non-packing Rp110.000; laba bersih Rp631.824,59. Belanja packing aktual Rp110.000 hanya memo agar tidak dihitung ganda. |

**Catatan penting untuk Q-14:** angka Q-14 di atas merupakan hasil agregasi yang dilaporkan pada WS11 terbaru. Pemilik produk kemudian menetapkan bahwa pendapatan dan HPP hanya diakui setelah barang diserahkan. Data uji WS11 tidak mencantumkan status/tanggal penyerahan secara eksplisit untuk seluruh transaksi. Karena itu, angka Q-14 tersebut harus diperlakukan sebagai referensi hasil worksheet saat ini, bukan angka penerimaan final apabila masih ada transaksi DP yang barangnya belum diserahkan. Pada prototype, laporan laba rugi wajib mengecualikan transaksi yang belum diserahkan. Query Q-14 perlu disesuaikan pada tahap backend agar menggunakan tanggal/status penyerahan sebagai dasar pengakuan.

---

## 11. Kebutuhan Query WS11 dan Pemetaan ke UI

| ID WS11 | Pertanyaan bisnis / proses | Halaman prototype |
|---|---|---|
| Q-01 | Penjualan COD pada rentang tanggal, urutan terbaru | Daftar Penjualan: filter COD + tanggal + sort terbaru. |
| Q-02 | Pesanan Shopee yang dananya belum cair | Daftar Penjualan / ringkasan pencairan: filter status Belum Cair. |
| Q-03 | Penjualan COD yang masih DP dan belum lunas | DP & Pelunasan: filter status DP, tampilkan sisa. |
| Q-04 | Model tas yang stoknya menipis/habis | Produk & Stok: filter stok tersedia <= stok minimum. |
| Q-05 | Pembelian dari pemasok tertentu, nilai terbesar dahulu | Pembelian Stok: filter pemasok dan sort total. |
| Q-06 | Pengeluaran dalam rentang tanggal, biaya terbesar dahulu | Pengeluaran Operasional: filter tanggal dan sort nominal. |
| Q-07 | Nota/detail penjualan dengan item, harga, dan pembeli | Detail Penjualan dan Preview Bukti. Pembeli dapat kosong untuk COD tanpa DP. |
| Q-08 | Riwayat pembelian per pemasok dan model dengan status pembayaran | Detail Pembelian / Riwayat Pemasok. |
| Q-09 | Total pembayaran dan sisa bayar transaksi COD DP | DP & Pelunasan: ringkasan akumulasi pembayaran. |
| Q-10 | Pesanan Shopee belum cair, model yang dibeli, laba kotor per baris | Detail Pesanan Shopee dan daftar item. |
| Q-11 | Penjualan harian per saluran, mengecualikan Batal | Laporan Penjualan. |
| Q-12 | Model terlaris dengan minimum jumlah unit | Laporan Model Terlaris. |
| Q-13 | Penerimaan kas COD berdasarkan metode dan jenis pembayaran | Laporan Penerimaan Kas COD. |
| Q-14 | Ringkasan laba rugi bulanan | Laporan Laba Rugi, dengan aturan penyerahan yang sudah dikonfirmasi pemilik. |

### 11.1 Pengujian transaksi WS11 yang harus dapat didemonstrasikan

- **COMMIT:** simulasi transaksi COD yang menyimpan header, detail, pembayaran, mengubah stok, dan menambah log sebagai satu proses berhasil.
- **ROLLBACK:** simulasi penjualan kuantitas melebihi stok yang harus gagal tanpa meninggalkan perubahan parsial.
- **Pembatalan:** hanya Owner yang dapat membatalkan; status menjadi Batal; stok dipulihkan sesuai skenario uji; catatan pembayaran tetap terlihat; alasan dan log ditampilkan.
- **Batasan pengembalian dana:** WS11 menyebut pengembalian uang belum memiliki tempat pencatatan. Prototype harus menampilkan ini sebagai keterbatasan, bukan mengarang fitur refund yang seolah sudah didukung struktur data.

---

## 12. Kebutuhan Mock Data

Mock data harus mencerminkan struktur dan skala data uji WS11 terbaru, bukan hanya lima baris data generik. Gunakan data fiktif yang konsisten dengan bentuk data uji.

| Tabel/kelompok data | Jumlah yang harus disediakan |
|---|---:|
| pemasok | 10 |
| model_tas | 14 |
| pembeli | 10 |
| parameter_biaya | 5 |
| pengguna | 3 (Owner, Admin, Karyawan) |
| pembelian | 8 |
| detail_pembelian | 24 |
| penjualan | 34 (17 Shopee dan 17 COD) |
| detail_penjualan | 49 |
| pembayaran | 21 (COD: DP, pelunasan, lunas langsung) |
| pengeluaran_operasional | 8 |
| penyesuaian_stok | 4 (2 retur, 1 cacat, 1 selisih opname) |
| log_aktivitas | 12 contoh |

Tanggal data uji berada terutama pada 28 September sampai 14 Oktober 2026, sesuai keterangan tiap tabel WS11. Pastikan Q-01 sampai Q-14 menghasilkan tampilan dan agregasi yang masuk akal berdasarkan dataset yang digunakan.

### 12.1 Konsistensi mock data

- Gunakan ID dan nomor transaksi konsisten dengan pola WS11, misalnya `PJ-202610-xxx`, `PB-202610-xxx`, `MDL-xxx`, `BYR-xxx`, dan `SUP-xxx`.
- Pastikan setiap detail penjualan merujuk pada model yang benar.
- Pastikan satu nomor pesanan Shopee dapat memiliki banyak detail item.
- Pastikan pembayaran DP dan pelunasan terkait ke nomor penjualan yang sama.
- Pastikan stok berubah konsisten dengan pembelian, penjualan, reservasi, penyerahan, penyesuaian, dan pembatalan simulasi.
- Gunakan nilai `hpp_tercatat` per detail sebagai snapshot; jangan menghitung ulang transaksi historis memakai HPP master terbaru.
- Tambahkan properti mock untuk status/tanggal penyerahan agar kebijakan pengakuan pendapatan setelah penyerahan dapat diperagakan. Properti ini adalah kebutuhan frontend untuk keputusan bisnis final; belum menjadi bukti bahwa kolom tersebut sudah ada pada skema WS11.

---

## 13. Acceptance Criteria dan Skenario Uji Prototype

1. **Login role:** user dapat masuk sebagai Owner, Admin, atau Karyawan; sidebar dan tindakan menyesuaikan role.
2. **COD tunai tanpa pembeli:** Karyawan dapat mengisi COD tunai tanpa memilih pembeli; setelah simulasi sukses, detail dan preview bukti tampil.
3. **Validasi stok:** ketika jumlah melebihi stok tersedia, tombol simpan menolak proses dan menampilkan model/variasi yang bermasalah; data mock tidak berubah.
4. **COD dengan DP:** pembeli wajib dipilih; DP tersimpan di state sesi; stok direservasi; stok fisik tidak berkurang; stok tersedia berkurang.
5. **Tambah pembayaran:** pengguna dapat menambahkan pelunasan pada transaksi yang sama; riwayat pembayaran bertambah dan sisa dihitung ulang.
6. **Penyerahan DP:** ketika barang ditandai diserahkan, reservasi dilepas dan stok fisik berkurang satu kali; pendapatan/HPP baru masuk laporan laba rugi setelah tindakan ini.
7. **Shopee multi-item:** satu nomor pesanan dapat memiliki banyak item; subtotal, total, potongan, neto, dan HPP ditampilkan.
8. **Status pencairan:** Admin dapat mengubah status Shopee di antara Belum Cair, Sudah Cair, dan Sudah Ditarik; filter dan ringkasan ikut berubah.
9. **Pembelian multi-item:** Admin dapat menambahkan banyak item, subtotal/total dihitung, stok fisik dan HPP rata-rata mock diperbarui.
10. **Stok menipis:** produk dengan stok tersedia <= stok minimum muncul pada filter/peringatan Q-04.
11. **Pengeluaran:** Admin dapat mencatat tanggal, kategori, keterangan, nominal, cara bayar; filter dan sort Q-06 bekerja.
12. **Q-07 sampai Q-10:** detail nota, riwayat pemasok, total pembayaran/sisa DP, serta detail item Shopee dapat dibuka.
13. **Q-11 sampai Q-14:** tab laporan dan filter berfungsi; transaksi Batal tidak ikut laporan penjualan; laporan laba rugi hanya memasukkan penjualan yang sudah diserahkan.
14. **Pembatalan:** Karyawan dan Admin tidak melihat/menjalankan aksi pembatalan; Owner dapat membatalkan dengan alasan dan melihat konfirmasi dampak stok.
15. **Rollback simulation:** kegagalan validasi atau simulasi penyimpanan menampilkan error dan tidak mengubah state transaksi/stok.
16. **Refresh:** setelah browser di-refresh, mock data kembali ke kondisi awal; tidak ada data yang disimpan lintas sesi.
17. **Responsif:** form COD dan DP tetap mudah digunakan pada lebar smartphone; tabel desktop berubah menjadi list/card atau memiliki pola responsif yang jelas.
18. **No dead controls:** setiap tombol, menu, tab, filter, sort, dialog, dan action utama harus memiliki perilaku yang terlihat. Jika fungsi benar-benar di luar scope, tandai sebagai disabled dengan penjelasan, jangan tampilkan seolah aktif.

---

## 14. Arahan UI/UX

- Gunakan desain SaaS/SIA modern, bersih, jelas, dan berorientasi tugas.
- Utamakan keterbacaan angka uang, status transaksi, status stok, dan hierarki informasi.
- Gunakan bahasa Indonesia untuk label, menu, status, validasi, dan notifikasi.
- Desktop: sidebar yang konsisten, header ringkas, area konten dengan tabel, filter, dan ringkasan.
- Mobile: navigasi yang tidak memakan ruang, form satu kolom, tombol aksi utama mudah dijangkau, dan ringkasan transaksi yang selalu jelas.
- Jangan memenuhi dashboard dengan grafik dekoratif. Setiap grafik harus membantu menjawab pertanyaan bisnis.
- Bedakan secara visual status DP, Lunas, Batal, Belum Diserahkan, Diserahkan, dan status pencairan Shopee.
- Berikan konfirmasi untuk aksi berisiko seperti pembatalan dan penyesuaian stok.
- Gunakan empty state yang memberi tahu tindakan berikutnya; gunakan error state yang menjelaskan cara memperbaiki input.
- Jangan membuat tampilan seolah terdapat integrasi Shopee atau pembayaran otomatis.
- Jangan mengarang logo, foto produk, atau identitas brand yang belum tersedia; gunakan placeholder yang konsisten jika aset tidak disertakan.

---

## 15. Konflik Dokumen yang Harus Dibawa ke Revisi UTS

| Topik | Kondisi dokumen terdahulu | Acuan/keputusan final | Tindakan revisi UTS |
|---|---|---|---|
| Aktor | Sebagian uraian UTS menyebut hanya Owner; WS10 dan data uji WS11 memiliki Owner, Admin, Karyawan. | Tiga role aktif sesuai WS10/WS11. | Selaraskan uraian pengguna, kebutuhan, aktor, dan hak akses. |
| HPP/persediaan | UTS/WS10 masih memuat FIFO di beberapa bagian; WS11 memakai `hpp_rata_rata` dan `hpp_tercatat`, serta menyebut Moving Average pada Q-14. | Moving Average untuk HPP. | Ganti aturan HPP FIFO menjadi Moving Average; jangan mencampur dua metode. |
| Status pencairan Shopee | Beberapa atribut/relasi belum lengkap pada rancangan terdahulu. | Q-02 dan use case UC-11 memerlukan status pencairan. Nilai: Belum Cair, Sudah Cair, Sudah Ditarik. | Tegaskan field dan use case pembaruan status. |
| Stok minimum/warna | Query Q-04 membutuhkan warna dan stok minimum. | Tampilkan warna/variasi dan stok minimum; stok yang dibandingkan adalah stok tersedia. | Lengkapi atribut data dan penjelasan stok. |
| Pengeluaran operasional | Rancangan lama belum mencantumkan cara bayar. | Q-06 memerlukan `cara_bayar`. | Tambahkan cara bayar. |
| Reservasi DP | Aturan reservasi belum terdefinisi rinci. | DP langsung mengunci stok tersedia; stok fisik berkurang saat barang diserahkan. | Tambahkan aturan reservasi dan pelepasan reservasi. |
| Pengakuan pendapatan/HPP | Dokumen lama belum memisahkan pembayaran penuh dan penyerahan barang. | Pendapatan dan HPP diakui setelah barang diserahkan. | Tambahkan status/tanggal penyerahan; pisahkan status bayar, status penyerahan, dan status pencairan. |
| Laba rugi Q-14 | Hasil agregasi WS11 memakai seluruh data non-Batal; status penyerahan tidak tersedia eksplisit di dataset. | Laporan laba rugi final hanya menghitung barang yang sudah diserahkan. | Sesuaikan query Q-14 pada tahap backend; hasil worksheet tetap dicatat sebagai referensi, bukan kriteria final jika ada DP belum diserahkan. |
| Packing | Biaya packing estimasi dan belanja bahan packing berpotensi dihitung dua kali. | Ikuti Q-14: estimasi packing per transaksi dihitung; pembelian bahan packing pada contoh hanya memo. | Jelaskan anti-double-counting pada aturan biaya. |
| Scope teknologi saat ini | UTS/WS11 berorientasi MySQL dan transaksi basis data. | Tahap sekarang hanya frontend interactive prototype. | Implementasi MySQL, API, COMMIT/ROLLBACK nyata, dan backup ditunda ke backend. Perilakunya cukup disimulasikan di frontend. |

---

## 16. Instruksi Implementasi Bertahap untuk AI Agent

### Tahap 0 — Audit proyek

- Baca struktur repository dan identifikasi tech stack saat ini.
- Catat halaman/komponen yang sudah ada dan gap terhadap PRD.
- Jangan mengubah stack atau melakukan rewrite sebelum audit selesai.

### Tahap 1 — Fondasi UI

- Susun design tokens, tipografi, spacing, warna, komponen dasar, layout desktop/mobile, sidebar, header, dan pola modal/toast.
- Implementasikan login demo dan role switching.
- Pastikan navigasi role-based berfungsi.

### Tahap 2 — Core workflow

- Implementasikan Dashboard.
- Implementasikan Produk & Stok.
- Implementasikan Penjualan COD, Penjualan Shopee, DP & Pelunasan, detail transaksi, dan preview bukti.
- Implementasikan simulasi reservasi, penyerahan, dan perubahan stok.

### Tahap 3 — Siklus pendukung

- Implementasikan Pembelian Stok, Penyesuaian Stok, Data Master, Pengeluaran Operasional, Parameter Biaya, dan Log Aktivitas.

### Tahap 4 — Laporan

- Implementasikan visualisasi dan tabel Q-11 sampai Q-14 serta filter untuk Q-01 sampai Q-10.
- Pastikan data yang tampil berasal dari mock fixture yang sama dan perhitungan in-memory yang konsisten.
- Terapkan aturan pengakuan pendapatan/HPP setelah penyerahan barang.

### Tahap 5 — QA

- Jalankan semua acceptance criteria Bagian 13.
- Periksa seluruh role, semua tombol, form validation, state error/success, responsivitas, dan reset setelah refresh.
- Laporkan fitur selesai, fitur belum selesai, asumsi yang digunakan, dan file yang diubah.

---

## 17. Master Prompt untuk AI Pembangun

> Anda adalah Senior Frontend Engineer dan Product Designer yang mengimplementasikan **Frontend Interactive Prototype Sistem Informasi Akuntansi Amora BnB** berdasarkan PRD ini.
>
> **Prioritas dokumen:** WS11 terbaru adalah acuan utama untuk dataset, Q-01 sampai Q-14, Moving Average, dan skenario transaksi; WS10 adalah acuan aktor, use case, hak akses, dan alur; UTS hanya menjadi sumber masalah bisnis dan konteks. Jika ada konflik, ikuti WS11 terbaru dan WS10. Ikuti keputusan final pemilik produk yang tercantum pada PRD.
>
> **Scope tegas:** kerjakan frontend interactive prototype saja. Jangan membuat backend, API, koneksi MySQL, autentikasi server, penyimpanan persisten, localStorage, sessionStorage, atau IndexedDB. Gunakan mock data dan state in-memory. Semua perubahan boleh memengaruhi tampilan selama sesi, tetapi harus reset setelah browser di-refresh. Jangan mengklaim data tersimpan di server.
>
> Audit repository terlebih dahulu dan pertahankan tech stack yang sudah ada. Jangan mengganti framework atau melakukan rewrite tanpa alasan dan persetujuan. Jika repository atau stack belum diberikan, laporkan kekurangannya sebelum mengasumsikan teknologi.
>
> Bangun navigasi dan halaman untuk Dashboard, Penjualan, Penjualan COD, Penjualan Shopee, DP & Pelunasan, Produk & Stok, Pembelian, Penyesuaian Stok, Pengeluaran Operasional, Laporan, Data Master, Parameter Biaya, dan Log Aktivitas. Terapkan tiga role Owner, Admin, dan Karyawan sesuai matriks akses.
>
> Pastikan semua kontrol utama berfungsi: navigasi, search, filter, sort, tab, modal, form, validasi, confirmation dialog, toast, preview bukti, role switching, dan simulasi perhitungan. Tidak boleh ada tombol utama yang hanya dekoratif.
>
> Gunakan data uji WS11 terbaru dengan jumlah dataset yang ditentukan pada Bagian 12. Buat alur COD cepat, penjualan Shopee multi-item, DP/reservasi, pelunasan, penyerahan, pembelian, penyesuaian, pengeluaran, pembatalan, serta laporan. Terapkan stok fisik, stok direservasi, dan stok tersedia secara terpisah. DP langsung mengurangi stok tersedia melalui reservasi; stok fisik berkurang satu kali ketika barang diserahkan.
>
> Terapkan Moving Average sebagai metode HPP. Simpan HPP per detail sebagai snapshot mock. Pendapatan dan HPP baru masuk laporan laba rugi setelah barang diserahkan; pembayaran lunas tidak otomatis berarti barang sudah diserahkan. Status pencairan Shopee harus terpisah dari status penyerahan dan memiliki tiga nilai: Belum Cair, Sudah Cair, Sudah Ditarik.
>
> Ikuti aturan Q-14 WS11 untuk biaya packing: biaya packing estimasi per transaksi masuk perhitungan, sedangkan belanja bahan packing yang menjadi referensi tidak dihitung lagi sebagai beban yang sama. Tandai keterbatasan refund sebagaimana dicatat pada WS11; jangan membuat fitur refund palsu.
>
> Bekerjalah bertahap: audit, fondasi UI, core workflow, modul pendukung, laporan, lalu QA. Setelah setiap tahap, tunjukkan perubahan yang dibuat dan hasil pengujian. Jangan menyatakan fitur selesai sebelum interaksinya diuji pada desktop dan smartphone.

---

## 18. Referensi Dokumen

1. `124230110_RahmanNabil_WS_P11 (2).docx` — WS11 terbaru; data uji, Q-01 sampai Q-14, hasil laporan, COMMIT, ROLLBACK, pembatalan transaksi, dan keterbatasan pengembalian uang.
2. `124230110_RahmanNabil_WS_P10(1).pdf` — WS10; use case diagram, aktor, spesifikasi UC-07 dan UC-13, class diagram, sequence diagram, serta tabel konsistensi.
3. `UTS_SIA_Kelompok[RahmanNabil]_AmoraBnB(3).docx` — UTS; profil dan proses bisnis Amora BnB, hasil wawancara/observasi/studi dokumen, masalah, serta kebutuhan awal yang harus diselaraskan dengan WS10 dan WS11.

---

**Akhir PRD — Amora BnB Frontend Interactive Prototype v1.1**
