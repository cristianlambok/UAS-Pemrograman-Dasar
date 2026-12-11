import * as readline from "node:readline";

// ============================================================================
// KANTINKU - APLIKASI CONSOLE KASIR KANTIN
// UAS Pemrograman Dasar - Program Studi Teknologi Informasi
// Fakultas Vokasi, Universitas Brawijaya (2026)
// ============================================================================

/**
 * Representasi entitas utama item menu pada kantin.
 */
interface MenuItem {
  id: string;
  nama: string;
  kategori: string;
  harga: number;
  stok: number;
  tersedia: boolean;
}

/**
 * Representasi item pada keranjang transaksi kasir.
 */
interface ItemKeranjang {
  menuId: string;
  nama: string;
  hargaSatuan: number;
  jumlah: number;
  subtotal: number;
}

// Konstanta konfigurasi bisnis kasir kantin
const NAMA_APLIKASI: string = "KANTINKU - SISTEM KASIR KANTIN";
const TARIF_DISKON_HEMAT: number = 0.1; // Diskon 10% untuk promo hemat
const BATAS_PROMO_BELANJA: number = 50000; // Minimal belanja Rp 50.000
const KELIPATAN_BONUS_PORSI: number = 5; // Setiap kelipatan 5 porsi mendapat potongan kemasan

// Array of object utama penyimpan data menu kantin (seed awal)
const daftarMenu: MenuItem[] = [
  {
    id: "MN01",
    nama: "Nasi Goreng Spesial",
    kategori: "Makanan",
    harga: 15000,
    stok: 20,
    tersedia: true,
  },
  {
    id: "MN02",
    nama: "Ayam Geprek Sambal Matah",
    kategori: "Makanan",
    harga: 18000,
    stok: 15,
    tersedia: true,
  },
  {
    id: "MN03",
    nama: "Es Teh Manis",
    kategori: "Minuman",
    harga: 5000,
    stok: 40,
    tersedia: true,
  },
  {
    id: "MN04",
    nama: "Es Jeruk Peras",
    kategori: "Minuman",
    harga: 7000,
    stok: 25,
    tersedia: true,
  },
  {
    id: "MN05",
    nama: "Risoles Mayo",
    kategori: "Snack",
    harga: 4000,
    stok: 0,
    tersedia: false,
  },
];

// ============================================================================
// UTILITAS INPUT TERMINAL (AMAN UNTUK MODE INTERAKTIF MAUPUN PIPED INPUT)
// ============================================================================

const rl: readline.Interface = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const antreanBaris: string[] = [];
const antreanMenunggu: Array<(nilai: string) => void> = [];
let inputDitutup: boolean = false;

rl.on("line", (baris: string): void => {
  const resolver = antreanMenunggu.shift();
  if (resolver !== undefined) {
    resolver(baris);
  } else {
    antreanBaris.push(baris);
  }
});

rl.on("close", (): void => {
  inputDitutup = true;
  while (antreanMenunggu.length > 0) {
    const resolver = antreanMenunggu.shift();
    if (resolver !== undefined) {
      resolver("0");
    }
  }
});

/**
 * Menampilkan prompt dan membaca satu baris input dari pengguna.
 */
function tanya(prompt: string): Promise<string> {
  process.stdout.write(prompt);
  if (antreanBaris.length > 0) {
    const baris = antreanBaris.shift() as string;
    if (!process.stdin.isTTY) {
      console.log(baris);
    }
    return Promise.resolve(baris.trim());
  }
  if (inputDitutup) {
    return Promise.resolve("0");
  }
  return new Promise<string>((resolve) => {
    antreanMenunggu.push((nilai: string) => {
      if (!process.stdin.isTTY) {
        console.log(nilai);
      }
      resolve(nilai.trim());
    });
  });
}

// ============================================================================
// FUNGSI HELPER PERHITUNGAN, FORMAT, DAN VALIDASI (BERTIPE RETURN & VOID)
// ============================================================================

/**
 * Memformat angka nominal menjadi format mata uang Rupiah.
 */
function formatRupiah(nominal: number): string {
  return `Rp ${Math.round(nominal).toLocaleString("id-ID")}`;
}

/**
 * Mencetak garis pemisah horizontal di terminal.
 */
function cetakGaris(karakter: string = "=", panjang: number = 72): void {
  console.log(karakter.repeat(panjang));
}

/**
 * Menghitung total nilai aset inventaris seluruh menu (harga * stok).
 */
function hitungTotalNilaiInventaris(items: MenuItem[]): number {
  let totalNilai: number = 0;
  for (let i = 0; i < items.length; i++) {
    totalNilai += items[i].harga * items[i].stok;
  }
  return totalNilai;
}

/**
 * Menghitung rata-rata harga menu menggunakan operator compound '/='.
 */
function hitungRataRataHarga(items: MenuItem[]): number {
  if (items.length === 0) {
    return 0;
  }
  let rataRata: number = 0;
  items.forEach((item: MenuItem): void => {
    rataRata += item.harga;
  });
  rataRata /= items.length;
  return rataRata;
}

/**
 * Menghitung subtotal transaksi untuk satu item menu.
 */
function hitungSubtotal(hargaSatuan: number, jumlahBeli: number): number {
  return hargaSatuan * jumlahBeli;
}

/**
 * Menghitung total diskon promo hemat dan potongan kelipatan porsi.
 */
function hitungDiskonTransaksi(totalBelanja: number, totalPorsi: number): number {
  let diskon: number = 0;

  // Seleksi kondisi majemuk dengan operator perbandingan & logika
  if (totalBelanja >= BATAS_PROMO_BELANJA && totalPorsi >= 3) {
    let dasarDiskon: number = totalBelanja;
    dasarDiskon *= TARIF_DISKON_HEMAT;
    diskon += dasarDiskon;
  } else if (totalBelanja >= BATAS_PROMO_BELANJA || totalPorsi >= 5) {
    diskon += totalBelanja * 0.05;
  }

  // Operator modulo (%) untuk promo kelipatan 5 porsi (potongan Rp 2.000 per kelipatan)
  if (totalPorsi > 0 && totalPorsi % KELIPATAN_BONUS_PORSI === 0) {
    const jumlahKelipatan: number = totalPorsi / KELIPATAN_BONUS_PORSI;
    diskon += jumlahKelipatan * 2000;
  }

  return diskon;
}

/**
 * Memvalidasi kelengkapan dan kewajaran data input menu baru / pembaruan.
 */
function validasiDataMenu(
  id: string,
  nama: string,
  kategori: string,
  harga: number,
  stok: number
): boolean {
  const idValid: boolean = id.length >= 3 && !id.includes(" ");
  const namaValid: boolean = nama.length >= 2;
  const kategoriValid: boolean =
    kategori === "Makanan" || kategori === "Minuman" || kategori === "Snack";
  const angkaValid: boolean = !Number.isNaN(harga) && !Number.isNaN(stok);

  return idValid && namaValid && kategoriValid && angkaValid && harga > 0 && stok >= 0;
}

/**
 * Mencetak detail lengkap satu entitas MenuItem.
 */
function cetakDetailMenu(item: MenuItem): void {
  const statusTeks: string = item.tersedia ? "Tersedia" : "Tidak Tersedia";
  const nilaiStok: number = item.harga * item.stok;
  cetakGaris("-", 56);
  console.log(`ID Menu        : ${item.id}`);
  console.log(`Nama Menu      : ${item.nama}`);
  console.log(`Kategori       : ${item.kategori}`);
  console.log(`Harga Satuan   : ${formatRupiah(item.harga)}`);
  console.log(`Stok Tersedia  : ${item.stok} porsi`);
  console.log(`Status         : ${statusTeks}`);
  console.log(`Nilai Aset Stok: ${formatRupiah(nilaiStok)}`);
  cetakGaris("-", 56);
}

/**
 * Membaca pilihan kategori menggunakan switch-case.
 */
async function pilihKategoriMenu(): Promise<string> {
  console.log("Pilih Kategori:");
  console.log("  1. Makanan");
  console.log("  2. Minuman");
  console.log("  3. Snack");
  const pilihan: string = await tanya("Masukkan pilihan kategori (1-3): ");

  switch (pilihan) {
    case "1":
      return "Makanan";
    case "2":
      return "Minuman";
    case "3":
      return "Snack";
    default:
      return "";
  }
}

/**
 * Meminta input angka yang valid melalui perulangan do...while.
 */
async function bacaAngkaValid(prompt: string, minimal: number): Promise<number> {
  let nilai: number = -1;
  let valid: boolean = false;

  do {
    const teksInput: string = await tanya(prompt);
    nilai = Number(teksInput);

    if (teksInput !== "" && !Number.isNaN(nilai) && nilai >= minimal) {
      valid = true;
    } else {
      console.log(`[Validasi] Masukkan angka yang valid (minimal ${minimal}).`);
    }
  } while (!valid);

  return nilai;
}

// ============================================================================
// FITUR UTAMA CRUD + SEARCH + KASIR TRANSAKSI
// ============================================================================

/**
 * Fitur 1 (CREATE): Menambahkan data menu kantin baru ke array daftarMenu.
 */
async function tambahMenu(): Promise<void> {
  console.log("\n--- TAMBAH MENU KANTIN BARU (CREATE) ---");
  const idInput: string = (await tanya("Masukkan ID Menu (contoh MN06): ")).toUpperCase();

  if (idInput === "" || idInput.includes(" ") || idInput.length < 3) {
    console.log("[Gagal] ID menu minimal 3 karakter dan tidak boleh mengandung spasi.");
    return;
  }

  // Cek duplikasi ID menggunakan find()
  const duplikat: MenuItem | undefined = daftarMenu.find(
    (item: MenuItem): boolean => item.id === idInput
  );
  if (duplikat !== undefined) {
    console.log(`[Gagal] Menu dengan ID "${idInput}" sudah terdaftar (${duplikat.nama}).`);
    return;
  }

  const namaInput: string = await tanya("Masukkan Nama Menu            : ");
  if (namaInput.length < 2) {
    console.log("[Gagal] Nama menu minimal terdiri dari 2 karakter.");
    return;
  }

  const kategoriInput: string = await pilihKategoriMenu();
  if (kategoriInput === "") {
    console.log("[Gagal] Pilihan kategori tidak valid. Gunakan angka 1, 2, atau 3.");
    return;
  }

  const hargaInput: number = await bacaAngkaValid("Masukkan Harga (Rp, > 0)      : ", 1);
  const stokInput: number = await bacaAngkaValid("Masukkan Stok Awal (>= 0)     : ", 0);

  if (hargaInput % 500 !== 0) {
    console.log("[Info] Catatan: Harga bukan kelipatan Rp 500, tetap disimpan sesuai input.");
  }

  const konfirmasiTersedia: string = (
    await tanya("Status menu aktif dijual? (Y/N): ")
  ).toUpperCase();
  const statusAktif: boolean = konfirmasiTersedia === "Y" && stokInput > 0;

  if (!validasiDataMenu(idInput, namaInput, kategoriInput, hargaInput, stokInput)) {
    console.log("[Gagal] Data menu gagal melewati validasi akhir.");
    return;
  }

  const menuBaru: MenuItem = {
    id: idInput,
    nama: namaInput,
    kategori: kategoriInput,
    harga: hargaInput,
    stok: stokInput,
    tersedia: statusAktif,
  };

  daftarMenu.push(menuBaru);
  console.log(`\n[Berhasil] Menu "${menuBaru.nama}" (${menuBaru.id}) berhasil ditambahkan!`);
  cetakDetailMenu(menuBaru);
}

/**
 * Fitur 2 (READ): Menampilkan seluruh daftar menu & melihat detail berdasarkan ID.
 */
async function tampilkanDataMenu(): Promise<void> {
  console.log("\n--- DAFTAR & DETAIL MENU KANTIN (READ) ---");

  if (daftarMenu.length === 0) {
    console.log("[Info] Belum ada data menu yang tersimpan.");
    return;
  }

  cetakGaris("=", 72);
  console.log(
    `${"No".padEnd(4)} ${"ID".padEnd(7)} ${"Nama Menu".padEnd(25)} ${"Kategori".padEnd(10)} ${"Harga".padEnd(11)} ${"Stok".padEnd(5)} ${"Status"}`
  );
  cetakGaris("-", 72);

  let totalStokKeseluruhan: number = 0;

  // Pengulangan for klasik untuk menampilkan tabel data
  for (let i = 0; i < daftarMenu.length; i++) {
    const item: MenuItem = daftarMenu[i];
    totalStokKeseluruhan += item.stok;
    const labelStatus: string = item.tersedia ? "Tersedia" : "Habis";
    const nomorUrut: string = String(i + 1).padEnd(4);
    console.log(
      `${nomorUrut} ${item.id.padEnd(7)} ${item.nama.slice(0, 24).padEnd(25)} ${item.kategori.padEnd(10)} ${formatRupiah(item.harga).padEnd(11)} ${String(item.stok).padEnd(5)} ${labelStatus}`
    );
  }

  cetakGaris("-", 72);
  const totalNilaiAset: number = hitungTotalNilaiInventaris(daftarMenu);
  const rataHarga: number = hitungRataRataHarga(daftarMenu);
  console.log(`Jumlah Varian Menu : ${daftarMenu.length} item`);
  console.log(`Total Seluruh Stok : ${totalStokKeseluruhan} porsi`);
  console.log(`Rata-rata Harga    : ${formatRupiah(rataHarga)}`);
  console.log(`Total Nilai Stok   : ${formatRupiah(totalNilaiAset)}`);
  cetakGaris("=", 72);

  const lihatDetail: string = (
    await tanya("Ingin melihat detail menu berdasarkan ID? (Y/N): ")
  ).toUpperCase();

  if (lihatDetail === "Y") {
    const cariId: string = (await tanya("Masukkan ID Menu yang ingin dilihat: ")).toUpperCase();
    const ditemukan: MenuItem | undefined = daftarMenu.find(
      (item: MenuItem): boolean => item.id === cariId
    );
    if (ditemukan !== undefined) {
      cetakDetailMenu(ditemukan);
    } else {
      console.log(`[Info] Menu dengan ID "${cariId}" tidak ditemukan.`);
    }
  }
}

/**
 * Fitur 3 (UPDATE): Mengubah data menu yang ada berdasarkan ID.
 */
async function ubahDataMenu(): Promise<void> {
  console.log("\n--- UBAH DATA MENU (UPDATE) ---");

  if (daftarMenu.length === 0) {
    console.log("[Info] Data menu kosong, tidak ada yang dapat diubah.");
    return;
  }

  const targetId: string = (await tanya("Masukkan ID Menu yang akan diubah: ")).toUpperCase();
  const indeks: number = daftarMenu.findIndex((item: MenuItem): boolean => item.id === targetId);

  if (indeks === -1) {
    console.log(`[Gagal] Menu dengan ID "${targetId}" tidak ditemukan.`);
    return;
  }

  const menuSaatIni: MenuItem = daftarMenu[indeks];
  console.log("\nData menu saat ini:");
  cetakDetailMenu(menuSaatIni);
  console.log("Catatan: Tekan Enter langsung jika tidak ingin mengubah field teks.");

  const namaBaruInput: string = await tanya(`Nama Baru [${menuSaatIni.nama}]: `);
  const namaBaru: string = namaBaruInput !== "" ? namaBaruInput : menuSaatIni.nama;

  const ubahKategori: string = (await tanya("Ubah kategori? (Y/N): ")).toUpperCase();
  let kategoriBaru: string = menuSaatIni.kategori;
  if (ubahKategori === "Y") {
    const pilihanKategori: string = await pilihKategoriMenu();
    if (pilihanKategori !== "") {
      kategoriBaru = pilihanKategori;
    } else {
      console.log("[Info] Kategori tidak valid, mempertahankan kategori lama.");
    }
  }

  const hargaBaru: number = await bacaAngkaValid(
    `Harga Baru (sebelumnya ${menuSaatIni.harga}): `,
    1
  );
  const stokBaru: number = await bacaAngkaValid(
    `Stok Baru (sebelumnya ${menuSaatIni.stok}): `,
    0
  );

  const statusInput: string = (
    await tanya(`Aktifkan status tersedia? (Y/N, saat ini ${menuSaatIni.tersedia ? "Y" : "N"}): `)
  ).toUpperCase();
  const statusBaru: boolean = statusInput === "Y" && stokBaru > 0;

  if (!validasiDataMenu(menuSaatIni.id, namaBaru, kategoriBaru, hargaBaru, stokBaru)) {
    console.log("[Gagal] Pembaruan dibatalkan karena data tidak valid.");
    return;
  }

  daftarMenu[indeks] = {
    id: menuSaatIni.id,
    nama: namaBaru,
    kategori: kategoriBaru,
    harga: hargaBaru,
    stok: stokBaru,
    tersedia: statusBaru,
  };

  console.log(`\n[Berhasil] Data menu ${menuSaatIni.id} berhasil diperbarui!`);
  cetakDetailMenu(daftarMenu[indeks]);
}

/**
 * Fitur 4 (DELETE): Menghapus data menu berdasarkan ID dengan konfirmasi Y/N.
 */
async function hapusDataMenu(): Promise<void> {
  console.log("\n--- HAPUS DATA MENU (DELETE) ---");

  if (daftarMenu.length === 0) {
    console.log("[Info] Data menu kosong, tidak ada yang dapat dihapus.");
    return;
  }

  const targetId: string = (await tanya("Masukkan ID Menu yang akan dihapus: ")).toUpperCase();
  const indeks: number = daftarMenu.findIndex((item: MenuItem): boolean => item.id === targetId);

  if (indeks === -1) {
    console.log(`[Gagal] Menu dengan ID "${targetId}" tidak ditemukan.`);
    return;
  }

  const targetMenu: MenuItem = daftarMenu[indeks];
  console.log("\nMenu yang akan dihapus:");
  cetakDetailMenu(targetMenu);

  const konfirmasi: string = (
    await tanya(`Apakah Anda yakin ingin menghapus "${targetMenu.nama}"? (Y/N): `)
  ).toUpperCase();

  if (konfirmasi === "Y") {
    const terhapus: MenuItem[] = daftarMenu.splice(indeks, 1);
    console.log(`[Berhasil] Menu "${terhapus[0].nama}" (${terhapus[0].id}) telah dihapus.`);
  } else {
    console.log("[Batal] Penghapusan data dibatalkan oleh pengguna.");
  }
}

/**
 * Fitur 5 (SEARCH): Pencarian kata kunci nama/ID + filter kategori, batas harga, dan status tersedia.
 * Mengandung nested if 3 tingkat sesuai ketentuan proyek.
 */
async function cariMenu(): Promise<void> {
  console.log("\n--- CARI & FILTER MENU KANTIN (SEARCH) ---");

  const kataKunci: string = (
    await tanya("Masukkan kata kunci nama atau ID (kosongkan untuk semua): ")
  ).toLowerCase();
  const filterKategori: string = (
    await tanya("Filter kategori (Makanan/Minuman/Snack, kosongkan untuk semua): ")
  ).toLowerCase();
  const batasHargaTeks: string = await tanya(
    "Filter harga maksimal Rp (kosongkan jika tanpa batas): "
  );
  const hanyaTersediaInput: string = (
    await tanya("Tampilkan hanya yang tersedia? (Y/N): ")
  ).toUpperCase();

  const batasHarga: number = batasHargaTeks !== "" ? Number(batasHargaTeks) : 0;
  const pakaiBatasHarga: boolean = batasHargaTeks !== "" && !Number.isNaN(batasHarga) && batasHarga > 0;
  const hanyaTersedia: boolean = hanyaTersediaInput === "Y";

  // Tahap 1: Filter dasar menggunakan Array.prototype.filter()
  const hasilFilterAwal: MenuItem[] = daftarMenu.filter((item: MenuItem): boolean => {
    const cocokKataKunci: boolean =
      kataKunci === "" ||
      item.nama.toLowerCase().includes(kataKunci) ||
      item.id.toLowerCase().includes(kataKunci);
    const cocokKategori: boolean =
      filterKategori === "" || item.kategori.toLowerCase() === filterKategori;
    return cocokKataKunci && cocokKategori;
  });

  const hasilAkhir: MenuItem[] = [];

  // Nested if 3 tingkat (Level 1 -> Level 2 -> Level 3)
  if (daftarMenu.length > 0) {
    // Level 1: Pastikan daftar menu tidak kosong
    if (hasilFilterAwal.length > 0) {
      // Level 2: Periksa hasil penyaringan awal kata kunci & kategori
      for (const item of hasilFilterAwal) {
        if (hanyaTersedia) {
          // Level 3: Filter status ketersediaan dan batas harga maksimal
          if (item.tersedia && (!pakaiBatasHarga || item.harga <= batasHarga)) {
            hasilAkhir.push(item);
          }
        } else {
          if (!pakaiBatasHarga || item.harga <= batasHarga) {
            hasilAkhir.push(item);
          }
        }
      }
    } else {
      console.log("[Info] Tidak ada menu yang cocok dengan kata kunci/kategori tersebut.");
    }
  } else {
    console.log("[Info] Database menu masih kosong.");
  }

  if (hasilAkhir.length === 0) {
    console.log("[Hasil] Tidak ditemukan menu yang memenuhi seluruh kriteria filter.");
    return;
  }

  console.log(`\nDitemukan ${hasilAkhir.length} menu yang cocok:`);
  cetakGaris("-", 72);
  // Pengulangan for...of untuk menampilkan hasil pencarian
  let nomor: number = 1;
  for (const menu of hasilAkhir) {
    const statusTeks: string = menu.tersedia ? "Tersedia" : "Habis";
    console.log(
      `${nomor}. [${menu.id}] ${menu.nama} | ${menu.kategori} | ${formatRupiah(menu.harga)} | Stok: ${menu.stok} (${statusTeks})`
    );
    nomor += 1;
  }
  cetakGaris("-", 72);
}

/**
 * Fitur 6 (TRANSAKSI KASIR): Simulasi pembelian oleh pelanggan dengan pemotongan stok & cetak struk.
 */
async function prosesTransaksiKasir(): Promise<void> {
  console.log("\n--- PROSES TRANSAKSI KASIR KANTIN ---");

  const menuTersedia: MenuItem[] = daftarMenu.filter(
    (item: MenuItem): boolean => item.tersedia && item.stok > 0
  );

  if (menuTersedia.length === 0) {
    console.log("[Info] Tidak ada menu yang tersedia untuk transaksi saat ini.");
    return;
  }

  const keranjang: ItemKeranjang[] = [];
  let lanjutBelanja: boolean = true;

  while (lanjutBelanja) {
    console.log("\nMenu tersedia untuk dipesan:");
    for (const item of menuTersedia) {
      if (item.stok > 0) {
        console.log(`  [${item.id}] ${item.nama} - ${formatRupiah(item.harga)} (Stok: ${item.stok})`);
      }
    }

    const pilihId: string = (await tanya("\nMasukkan ID Menu yang dibeli (atau 'SELESAI'): ")).toUpperCase();
    if (pilihId === "SELESAI") {
      break;
    }

    const menuDipilih: MenuItem | undefined = daftarMenu.find(
      (item: MenuItem): boolean => item.id === pilihId
    );

    if (menuDipilih === undefined) {
      console.log(`[Gagal] ID Menu "${pilihId}" tidak ditemukan.`);
      continue;
    }

    if (!menuDipilih.tersedia || menuDipilih.stok <= 0) {
      console.log(`[Gagal] Menu "${menuDipilih.nama}" sedang habis atau tidak tersedia.`);
      continue;
    }

    const jumlahBeli: number = await bacaAngkaValid(
      `Jumlah porsi "${menuDipilih.nama}" (maks ${menuDipilih.stok}): `,
      1
    );

    if (jumlahBeli > menuDipilih.stok) {
      console.log(`[Gagal] Stok tidak mencukupi. Sisa stok hanya ${menuDipilih.stok} porsi.`);
      continue;
    }

    const subtotal: number = hitungSubtotal(menuDipilih.harga, jumlahBeli);
    // Kurangi stok menggunakan operator compound '-='
    menuDipilih.stok -= jumlahBeli;
    if (menuDipilih.stok === 0) {
      menuDipilih.tersedia = false;
    }

    keranjang.push({
      menuId: menuDipilih.id,
      nama: menuDipilih.nama,
      hargaSatuan: menuDipilih.harga,
      jumlah: jumlahBeli,
      subtotal,
    });

    console.log(`[Keranjang] + ${jumlahBeli}x ${menuDipilih.nama} (${formatRupiah(subtotal)})`);

    const tanyaLagi: string = (await tanya("Tambah item lain ke keranjang? (Y/N): ")).toUpperCase();
    if (tanyaLagi !== "Y") {
      lanjutBelanja = false;
    }
  }

  if (keranjang.length === 0) {
    console.log("[Batal] Keranjang kosong, transaksi dibatalkan.");
    return;
  }

  let totalKotor: number = 0;
  let totalPorsi: number = 0;

  keranjang.forEach((item: ItemKeranjang): void => {
    totalKotor += item.subtotal;
    totalPorsi += item.jumlah;
  });

  const diskon: number = hitungDiskonTransaksi(totalKotor, totalPorsi);
  const totalBayarAkhir: number = totalKotor - diskon;

  console.log("\n=== RINGKASAN PEMBAYARAN ===");
  console.log(`Total Porsi    : ${totalPorsi} porsi`);
  console.log(`Subtotal       : ${formatRupiah(totalKotor)}`);
  console.log(`Diskon / Promo : -${formatRupiah(diskon)}`);
  console.log(`Total Tagihan  : ${formatRupiah(totalBayarAkhir)}`);

  const uangPembeli: number = await bacaAngkaValid(
    "Masukkan uang pembayaran (Rp): ",
    Math.ceil(totalBayarAkhir)
  );
  const kembalian: number = uangPembeli - totalBayarAkhir;

  // Cetak struk transaksi
  console.log("");
  cetakGaris("=", 52);
  console.log("             STRUK PEMBAYARAN KANTINKU");
  cetakGaris("-", 52);
  keranjang.forEach((item: ItemKeranjang, idx: number): void => {
    console.log(
      `${idx + 1}. ${item.nama} (${item.jumlah} x ${formatRupiah(item.hargaSatuan)}) = ${formatRupiah(item.subtotal)}`
    );
  });
  cetakGaris("-", 52);
  console.log(`Subtotal       : ${formatRupiah(totalKotor)}`);
  console.log(`Diskon         : ${formatRupiah(diskon)}`);
  console.log(`Total Akhir    : ${formatRupiah(totalBayarAkhir)}`);
  console.log(`Tunai          : ${formatRupiah(uangPembeli)}`);
  console.log(`Kembalian      : ${formatRupiah(kembalian)}`);
  cetakGaris("=", 52);
  console.log("Terima kasih telah berbelanja di KantinKu!");
}

// ============================================================================
// MENU UTAMA PROGRAM (MAIN LOOP)
// ============================================================================

/**
 * Menampilkan menu utama dan mengatur alur eksekusi program dalam perulangan while.
 */
async function mainMenu(): Promise<void> {
  let berjalan: boolean = true;

  while (berjalan) {
    console.log("");
    cetakGaris("=", 56);
    console.log(`         ${NAMA_APLIKASI}`);
    cetakGaris("=", 56);
    console.log("1. Tambah Menu Baru (Create)");
    console.log("2. Tampilkan Daftar & Detail Menu (Read)");
    console.log("3. Ubah Data Menu (Update)");
    console.log("4. Hapus Data Menu (Delete)");
    console.log("5. Cari & Filter Menu (Search)");
    console.log("6. Proses Transaksi Kasir");
    console.log("0. Keluar Aplikasi");
    cetakGaris("-", 56);

    const pilihan: string = await tanya("Pilih menu (0-6): ");

    switch (pilihan) {
      case "1":
        await tambahMenu();
        break;
      case "2":
        await tampilkanDataMenu();
        break;
      case "3":
        await ubahDataMenu();
        break;
      case "4":
        await hapusDataMenu();
        break;
      case "5":
        await cariMenu();
        break;
      case "6":
        await prosesTransaksiKasir();
        break;
      case "0":
        console.log("\nTerima kasih! Aplikasi Kasir KantinKu ditutup.");
        berjalan = false;
        break;
      default:
        console.log(`\n[Error] Pilihan "${pilihan}" tidak valid! Silakan masukkan angka 0 sampai 6.`);
        break;
    }
  }

  rl.close();
}

// Menjalankan titik masuk utama aplikasi
mainMenu().catch((error: unknown): void => {
  console.error("Terjadi kesalahan pada aplikasi:", error);
  rl.close();
});
