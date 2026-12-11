# LAPORAN UJIAN AKHIR SEMESTER (UAS)

**Mata Kuliah:** Pemrograman Dasar
**Dosen Pengampu:** Salnan Ratih Asriningtias, ST., MT.

**JUDUL / TEMA APLIKASI:**
“KantinKu — Aplikasi Console Kasir & Manajemen Menu Kantin Berbasis TypeScript”

**Disusun Oleh:**
Kelas: T1-___ | Kelompok: ___

| No. | Nama Lengkap Mahasiswa | NIM | Username GitHub |
|---|---|---|---|
| 1. | Cristian Lambok Marshel Rajagukguk | 263140707111077 | @cristianlambok |
| 2. | Bagas Febriato | 263140707111078 | @bagasvscode-svg |
| 1. | Danial Rajwa Harris Pratama | 263140707111057 | @dharrispratama-TI |
**Tautan Repository GitHub (Public):**
https://github.com/cristianlambok/UAS-Pemrograman-Dasar

**PROGRAM STUDI TEKNOLOGI INFORMASI**
**FAKULTAS VOKASI — UNIVERSITAS BRAWIJAYA — MALANG**
**2026**

---

## BAB I — PROBLEM SOLVING DAN COMPUTATIONAL THINKING

### 1.1 Deskripsi Masalah

| Komponen | Uraian Lengkap |
|---|---|
| **Latar Belakang Masalah** | Pengelolaan menu makanan, minuman, stok porsi, dan perhitungan pembayaran di kantin kampus sering kali masih dilakukan secara manual sehingga rentan terjadi kesalahan hitung subtotal, diskon promo, kembalian, maupun ketidaksinkronan sisa stok. Oleh karena itu dibutuhkan aplikasi console berbasis TypeScript (**KantinKu**) yang cepat, ringan, dan terstruktur untuk mengelola data menu (CRUD + Search) sekaligus memproses transaksi kasir secara otomatis melalui terminal. |
| **Pengguna Sistem (User)** | Kasir / Petugas Kantin yang bertugas mengelola daftar menu (menambah menu baru, memeriksa stok, mengubah harga/stok, menghapus menu, mencari item) dan melayani transaksi pembayaran pelanggan. |
| **Data Input** | 1. **Menu Utama:** pilihan angka menu (`0`–`6`).<br>2. **Create (`tambahMenu`):** ID menu (string unik), nama menu (string), pilihan kategori (`1`–`3`), harga satuan (number > 0), stok awal (number >= 0), status aktif dijual (`Y/N`).<br>3. **Read (`tampilkanDataMenu`):** pilihan lihat detail (`Y/N`) dan ID menu yang dicari.<br>4. **Update (`ubahDataMenu`):** ID menu target, nama baru (atau Enter untuk tetap), konfirmasi ubah kategori (`Y/N`), harga baru, stok baru, status aktif (`Y/N`).<br>5. **Delete (`hapusDataMenu`):** ID menu target dan konfirmasi penghapusan (`Y/N`).<br>6. **Search (`cariMenu`):** kata kunci nama/ID, filter kategori, batas harga maksimal, dan filter hanya tersedia (`Y/N`).<br>7. **Transaksi Kasir (`prosesTransaksiKasir`):** ID menu yang dipesan, jumlah porsi, konfirmasi tambah item (`Y/N`), dan nominal uang tunai pembayaran. |
| **Data Output** | 1. Daftar seluruh menu kantin dalam format tabel terminal beserta ringkasan inventaris (jumlah varian, total stok, rata-rata harga, total nilai aset stok).<br>2. Detail lengkap item menu berdasarkan ID.<br>3. Pesan konfirmasi berhasil/gagal/validasi input pada operasi Create, Update, Delete, Search, dan pemilihan menu utama.<br>4. Daftar hasil pencarian menu yang memenuhi seluruh kriteria filter.<br>5. Ringkasan pembayaran, nominal diskon promo, total akhir, kembalian, dan struk transaksi kasir. |
| **Entitas Data & Properti** | **Entitas Utama: `MenuItem`**<br>- `id: string` (kode unik item menu, contoh: `"MN01"`)<br>- `nama: string` (nama makanan/minuman, contoh: `"Nasi Goreng Spesial"`)<br>- `kategori: string` (jenis menu: `"Makanan"`, `"Minuman"`, atau `"Snack"`)<br>- `harga: number` (harga satuan dalam Rupiah)<br>- `stok: number` (jumlah porsi tersedia)<br>- `tersedia: boolean` (status ketersediaan item untuk dijual)<br><br>**Entitas Pendukung Transaksi: `ItemKeranjang`** (`menuId: string`, `nama: string`, `hargaSatuan: number`, `jumlah: number`, `subtotal: number`). |

### 1.2 Decomposition (Dekomposisi Masalah)

Sistem aplikasi **KantinKu** dipecah menjadi sub-masalah/sub-proses utama yang modular di dalam `src/index.ts`:
1. **Inisialisasi Data & Utilitas Input/Format (`daftarMenu`, `tanya`, `formatRupiah`, `cetakGaris`, `bacaAngkaValid`, `validasiDataMenu`)** — Menyiapkan data awal menu kantin, mengelola pembacaan input terminal secara aman, validasi angka, serta pemformatan mata uang Rupiah.
2. **Menu Utama (`mainMenu`)** — Mengatur loop utama aplikasi (`while (berjalan)`), menampilkan pilihan menu `0`–`6`, dan mengarahkan eksekusi menggunakan `switch-case` termasuk penanganan input tidak valid (`default`).
3. **Create (`tambahMenu`)** — Menambah menu baru ke array `daftarMenu` dengan validasi ID unik (`find`), panjang teks, kategori, angka harga/stok, dan `push`.
4. **Read (`tampilkanDataMenu`)** — Menampilkan seluruh data menu menggunakan perulangan `for`, menghitung ringkasan statistik inventaris (`hitungTotalNilaiInventaris`, `hitungRataRataHarga`), dan menampilkan detail item berdasarkan ID (`find`).
5. **Update (`ubahDataMenu`)** — Mencari indeks menu (`findIndex`), menampilkan data lama, membaca pembaruan field, memvalidasi data, dan menyimpan pembaruan ke array.
6. **Delete (`hapusDataMenu`)** — Mencari indeks menu (`findIndex`), menampilkan detail menu target, meminta konfirmasi `Y/N`, lalu menghapus item menggunakan `splice`.
7. **Search (`cariMenu`)** — Menyaring data menggunakan `filter()` berdasarkan kata kunci & kategori, dilanjutkan penyaringan bertingkat (*nested if* 3 tingkat) untuk status tersedia & batas harga maksimal, lalu menampilkan hasil dengan `for...of`.
8. **Transaksi Kasir (`prosesTransaksiKasir`)** — Mengelola keranjang pembelian pelanggan, memotong stok (`-=`), menghitung diskon promo (`hitungDiskonTransaksi`), menghitung kembalian, dan mencetak struk menggunakan `forEach`.

### 1.3 Pattern Recognition (Pengenalan Pola)

Pola-pola berulang yang teridentifikasi pada perancangan aplikasi **KantinKu**:
1. **Pola Pencarian & Validasi ID (`find` / `findIndex`)**: Fitur Create (cek duplikasi ID), Read Detail, Update, Delete, dan Transaksi Kasir semuanya menggunakan pola pembacaan ID yang dinormalisasi ke huruf besar (`.toUpperCase()`) lalu dicocokkan terhadap properti `item.id` pada `daftarMenu`.
2. **Pola Validasi Input Numerik (`bacaAngkaValid`)**: Input harga, stok, jumlah porsi pembelian, dan nominal pembayaran selalu mengulangi permintaan input (`do...while`) sampai angka valid dan memenuhi batas minimal.
3. **Pola Tampilan Header, Tabel, dan Detail (`cetakGaris`, `cetakDetailMenu`, `formatRupiah`)**: Penampilan detail satu item menu selalu berulang di Create, Read Detail, Update, dan konfirmasi Delete sehingga diabstraksikan menjadi fungsi `cetakDetailMenu()`.
4. **Pola Navigasi Menu Berulang (`while` + `switch`)**: Setiap selesai menjalankan fitur apa pun, program selalu kembali ke tampilan menu utama hingga pengguna memilih `0`.

### 1.4 Abstraction (Abstraksi)

- **Informasi Relevan (Dipertahankan dalam Sistem):**
  - Identitas item (`id`, `nama`, `kategori`), nilai numerik transaksi & inventaris (`harga`, `stok`), serta status kelayakan jual (`tersedia`).
  - Data transaksi keranjang (`menuId`, `jumlah`, `subtotal`) dan aturan promo (`TARIF_DISKON_HEMAT`, `BATAS_PROMO_BELANJA`, `KELIPATAN_BONUS_PORSI`).
- **Informasi Tidak Relevan (Diabaikan Sistem):**
  - Detail bahan baku/resep masakan per porsi, riwayat supplier bahan, jam buka-tutup shift pegawai, metode pembayaran non-tunai antarbank, serta tampilan grafis GUI karena aplikasi dirancang fokus sebagai aplikasi console kasir yang ringkas.

### 1.5 Algorithmic Thinking (Berpikir Algoritmik)

1. **Alur Menu Utama (`mainMenu`):**
   1. Inisialisasi array `daftarMenu` dengan 5 data awal dan set `berjalan = true`.
   2. Selama `berjalan === true`, tampilkan daftar menu utama (`1` Create, `2` Read, `3` Update, `4` Delete, `5` Search, `6` Transaksi Kasir, `0` Keluar).
   3. Baca input `pilihan`.
   4. Evaluasi `pilihan` dengan `switch`: jalankan fungsi fitur sesuai angka `1`–`6`; jika `0`, set `berjalan = false` dan tutup `rl`; jika selain `0`–`6` (`default`), tampilkan pesan error dan ulangi loop.
2. **Alur Create (`tambahMenu`):**
   1. Minta `idInput` (uppercase) dan cek panjang/spasi serta duplikasi dengan `daftarMenu.find()`.
   2. Minta `namaInput`, pilih `kategoriInput` (`pilihKategoriMenu()`), baca `hargaInput` (`>= 1`) dan `stokInput` (`>= 0`) via `bacaAngkaValid()`.
   3. Cek status aktif (`Y/N`), validasi ulang dengan `validasiDataMenu()`, buat objek `MenuItem`, dan tambahkan ke `daftarMenu` memakai `push()`.
3. **Alur Read (`tampilkanDataMenu`):**
   1. Cek jika `daftarMenu.length === 0`; jika ada data, iterasi dengan `for` untuk mencetak baris tabel dan menjumlahkan stok.
   2. Hitung dan tampilkan total nilai inventaris (`hitungTotalNilaiInventaris`) dan rata-rata harga (`hitungRataRataHarga`).
   3. Tanyakan apakah pengguna ingin melihat detail per ID (`Y/N`); jika `Y`, cari dengan `find()` dan tampilkan via `cetakDetailMenu()`.
4. **Alur Update (`ubahDataMenu`):**
   1. Minta ID target dan cari indeksnya via `daftarMenu.findIndex()`. Jika `-1`, tampilkan pesan gagal.
   2. Tampilkan data saat ini, lalu baca nama baru (kosong = pertahankan lama), opsi ubah kategori, harga baru, stok baru, dan status tersedia.
   3. Validasi dengan `validasiDataMenu()`, lalu perbarui elemen array pada indeks tersebut.
5. **Alur Delete (`hapusDataMenu`):**
   1. Minta ID target dan cari indeksnya via `daftarMenu.findIndex()`. Jika `-1`, tampilkan pesan gagal.
   2. Tampilkan detail item yang akan dihapus dan minta konfirmasi `Y/N`.
   3. Jika `Y`, hapus item dengan `daftarMenu.splice(indeks, 1)`; jika tidak, batalkan penghapusan.
6. **Alur Search (`cariMenu`):**
   1. Baca kata kunci (nama/ID), filter kategori, harga maksimal, dan filter `hanyaTersedia` (`Y/N`).
   2. Lakukan penyaringan tahap awal dengan `daftarMenu.filter()` untuk kata kunci dan kategori.
   3. Jalankan *nested if* 3 tingkat untuk menyaring hasil berdasarkan ketersediaan dan batas harga maksimal, lalu tampilkan hasil akhir memakai `for...of`.
7. **Alur Transaksi Kasir (`prosesTransaksiKasir`):**
   1. Filter item yang tersedia (`tersedia && stok > 0`).
   2. Dalam loop `while`, pilih ID menu dan jumlah porsi, hitung `subtotal`, kurangi `stok` (`-=`), dan masukkan ke `keranjang`.
   3. Hitung `totalKotor` dan `totalPorsi` (`forEach`), hitung `diskon` (`hitungDiskonTransaksi`), baca uang tunai (`>= totalBayarAkhir`), hitung `kembalian`, dan cetak struk pembayaran.

---

## BAB II — FLOWCHART PROGRAM

### 2.1 Flowchart Alur Menu Utama

![Flowchart Alur Menu Utama](flowchart_menu_utama.png)

*Gambar 2.1 Flowchart Alur Menu Utama Aplikasi KantinKu*

### 2.2 Keterangan Alur Flowchart

Flowchart pada Gambar 2.1 merepresentasikan alur eksekusi fungsi `mainMenu()` pada `src/index.ts`. Program dimulai dari terminator **Mulai (Start)**, dilanjutkan proses inisialisasi array `daftarMenu` beserta variabel `berjalan = true`. Setelah itu program masuk ke blok Input/Output untuk menampilkan menu utama dan membaca `pilihan` pengguna. Struktur `switch (pilihan)` diwujudkan sebagai rangkaian percabangan keputusan (*Decision*) berurutan untuk memeriksa nilai `"1"` sampai `"6"` dan `"0"`. Setiap pilihan `"1"`–`"6"` memanggil sub-proses fungsinya masing-masing lalu kembali ke bus perulangan `while (berjalan === true)` menuju menu utama. Jika pengguna memasukkan nilai di luar `"0"`–`"6"` (*Default*), program menampilkan pesan error dan tetap berulang ke menu utama. Perulangan hanya berhenti saat `pilihan === "0"`, di mana `berjalan` diubah menjadi `false`, interface `readline` ditutup (`rl.close()`), pesan penutup ditampilkan, dan program berakhir pada terminator **Selesai (End)**.

---

## BAB III — IMPLEMENTASI KODE, KONTRIBUSI TIM, DAN DOKUMENTASI HASIL

### 3.1 Pemetaan Pemenuhan Ketentuan Project

| Kategori Materi | Ketentuan Minimal | Nama Fungsi / Baris Kode di `src/index.ts` |
|---|---|---|
| **Ekspresi & Operator** | Aritmatika (`+ - * / %`), Perbandingan (`> < >= <= === !==`), Logika (`&& \|\| !`), Compound (`+= -= *= /=`) | `hitungTotalNilaiInventaris()` baris 160–166 (`*`, `+=`, `<`); `hitungRataRataHarga()` baris 171–181 (`+=`, `/=`, `===`); `hitungSubtotal()` baris 186–188 (`*`); `hitungDiskonTransaksi()` baris 193–211 (`>=`, `&&`, `\|\|`, `*=`, `+=`, `>`, `%`, `/`); `validasiDataMenu()` baris 217–230 (`!`, `===`, `&&`, `\|\|`); `tambahMenu()` baris 339 (`!==`, `%`); `prosesTransaksiKasir()` baris 659 (`-=`), 702 (`-`). |
| **Seleksi Kondisi** | Min. 8 penggunaan: min. 4 `if` (min. 1 majemuk), min. 1 `switch` (min. 3 `case` + `default`), min. 1 nested 3 tingkat | `hitungDiskonTransaksi()` baris 197–203 (`if ... else if` majemuk); `pilihKategoriMenu()` baris 260–269 (`switch` 3 `case` + `default`); `mainMenu()` baris 754–779 (`switch` 7 `case` + `default`); `cariMenu()` baris 560–578 (**nested `if` 3 tingkat**); serta validasi `if` di `tambahMenu()`, `tampilkanDataMenu()`, `ubahDataMenu()`, `hapusDataMenu()`, dan `prosesTransaksiKasir()`. |
| **Tipe Data & Variabel** | `string`, `number`, `boolean`; `const` dan `let` | Deklarasi tipe & konstanta baris 12–89 (`MenuItem`, `ItemKeranjang`, `NAMA_APLIKASI`, `TARIF_DISKON_HEMAT`, `daftarMenu`); variabel `let` dan `const` bertipe eksplisit di seluruh fungsi (`mainMenu()` baris 736, `tambahMenu()` baris 302–360, `bacaAngkaValid()` baris 276–277). |
| **Pengulangan (Loop)** | Min. 3 jenis: `for`, `while` / `do...while`, dan `for...of` / `forEach` | `while`: `mainMenu()` baris 738 dan `prosesTransaksiKasir()` baris 620; `do...while`: `bacaAngkaValid()` baris 279–288; `for`: `hitungTotalNilaiInventaris()` baris 162 dan `tampilkanDataMenu()` baris 381; `for...of`: `cariMenu()` baris 564 & 592; `forEach`: `hitungRataRataHarga()` baris 176 dan `prosesTransaksiKasir()` baris 688 & 713. |
| **Array & Fungsi** | Array of object (`push`, `find`/`findIndex`, `filter`, `splice`) & min. 4 fungsi bertipe (return nilai hitung & `void`) | Array `daftarMenu` (baris 39): `push()` (baris 356, 568), `find()` (baris 310, 406, 633), `findIndex()` (baris 429, 499), `filter()` (baris 547, 608), `splice()` (baris 515). Fungsi bertipe return nilai: `formatRupiah(): string`, `hitungTotalNilaiInventaris(): number`, `hitungRataRataHarga(): number`, `hitungSubtotal(): number`, `hitungDiskonTransaksi(): number`, `validasiDataMenu(): boolean`. Fungsi `void`: `cetakGaris(): void`, `cetakDetailMenu(): void`, serta fungsi async fitur `Promise<void>`. |

### 3.2 Tabel Kontribusi Anggota Tim (Bukti GitHub)

| Nama & NIM | Akun GitHub | Fitur / Bagian Kode yang Dikerjakan | Tautan Pull Request Utama |
|---|---|---|---|
| Cristian Lambok Marshel Rajagukguk<br>NIM: 263140707111077 | @cristianlambok | Setup repository, struktur data `MenuItem`, `mainMenu()`, fitur Create (`tambahMenu`), fitur Transaksi Kasir, & penyusunan laporan | *(Isi tautan PR setelah dibuat di GitHub)* |
| Bagas Febriato<br>NIM: 263140707111078 | @bagasvscode-svg  | Fitur Read (`tampilkanDataMenu`), Update (`ubahDataMenu`), Delete (`hapusDataMenu`), Search (`cariMenu`), Flowchart, & README | *(Isi tautan PR setelah dibuat di GitHub)* |
| Danial Rajwa Harris Pratama<br>NIM: 263140707111057 | @dharrispratama-TI |  |

### 3.3 Screenshot Hasil Pengujian Program

1. **Tampilan Menu Utama & Penanganan Input Menu Tidak Valid**
   ![Screenshot 1 Menu Utama](screenshots/screenshot_1_menu_utama.png)
2. **Fitur Create (Tambah Data Baru & Validasi Input)**
   ![Screenshot 2 Create](screenshots/screenshot_2_create.png)
3. **Fitur Read (Menampilkan Seluruh Data & Detail Berdasarkan ID)**
   ![Screenshot 3 Read](screenshots/screenshot_3_read.png)
4. **Fitur Update (Mengubah Data Berdasarkan ID)**
   ![Screenshot 4 Update](screenshots/screenshot_4_update.png)
5. **Fitur Delete (Menghapus Data dengan Konfirmasi Y/N)**
   ![Screenshot 5 Delete](screenshots/screenshot_5_delete.png)
6. **Fitur Search (Pencarian Kata Kunci + Filter Tambahan)**
   ![Screenshot 6 Search](screenshots/screenshot_6_search.png)
7. **Bukti Kontribusi GitHub (Halaman Commits & Insights > Contributors)**
   *(Ambil tangkapan layar halaman `Commits` dan `Insights > Contributors` dari https://github.com/cristianlambok/UAS-Pemrograman-Dasar setelah seluruh commit dan Pull Request masuk.)*
