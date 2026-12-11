# KantinKu — Aplikasi Console Kasir Kantin (TypeScript)

Aplikasi console berbasis **TypeScript** untuk pengelolaan menu dan transaksi kasir kantin (**CRUD + Search + Kasir Transaksi**), disusun sebagai Proyek Ujian Akhir Semester (UAS) Mata Kuliah **Pemrograman Dasar**.

**Program Studi Teknologi Informasi — Fakultas Vokasi — Universitas Brawijaya (2026)**
**Dosen Pengampu:** Salnan Ratih Asriningtias, ST., MT.

## Tim Penyusun

| No | Nama Lengkap | NIM | Peran |
|----|--------------|-----|-------|
| 1 | Cristian Lambok Marshel Rajagukguk | 263140707111077 | Setup Repo, Struktur Data, Menu Utama, Create, Kasir, & Dokumentasi |
| 2 | Bagas Febriato | 263140707111078 | Fitur Read, Update, Delete, Search, Flowchart, & Pengujian |

## Fitur Aplikasi

1. **Menu Utama (`mainMenu`)** — Navigasi berulang (`while` + `switch-case`) dengan penanganan input menu tidak valid.
2. **Create (`tambahMenu`)** — Menambahkan item menu kantin baru dengan validasi ID unik, kategori, harga, stok, dan status ketersediaan.
3. **Read (`tampilkanDataMenu`)** — Menampilkan seluruh daftar menu dalam tabel terminal, ringkasan inventaris (total stok, rata-rata harga, total nilai aset), serta detail item berdasarkan ID.
4. **Update (`ubahDataMenu`)** — Memperbarui data menu berdasarkan ID menggunakan `findIndex()`.
5. **Delete (`hapusDataMenu`)** — Menghapus menu berdasarkan ID dengan konfirmasi `Y/N` menggunakan `splice()`.
6. **Search (`cariMenu`)** — Pencarian kata kunci (nama/ID) dan filter tambahan (kategori, batas harga maksimal, dan status tersedia) dengan *nested if* 3 tingkat.
7. **Transaksi Kasir (`prosesTransaksiKasir`)** — Simulasi pemesanan pelanggan, pemotongan stok otomatis, perhitungan diskon promo, dan pencetakan struk pembayaran.

## Cara Menjalankan

```bash
# 1. Install dependencies
npm install

# 2. Jalankan aplikasi TypeScript secara langsung
npm start

# 3. Build TypeScript ke JavaScript (opsional)
npm run build
```

## Struktur Direktori

```text
.
├── docs/
│   ├── LAPORAN_UAS.md                  # Draft laporan Bab I–III
│   ├── Laporan_UAS_Pemrograman_Dasar.docx # Laporan UAS terisi lengkap
│   └── flowchart_menu_utama.png        # Flowchart alur menu utama (Bab II)
├── src/
│   └── index.ts                        # Kode utama aplikasi console TypeScript
├── package.json
├── tsconfig.json
└── README.md
```
