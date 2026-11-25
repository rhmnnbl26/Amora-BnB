export type UserRole = 'Owner' | 'Admin' | 'Karyawan';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  avatar?: string;
}

export interface ModelTas {
  id: string;
  kode: string;
  nama: string;
  kategori: string;
  warna: string;
  hargaJualSaran: number;
  hppRataRata: number; // Moving average
  stokFisik: number;
  stokReservasi: number;
  stokTersedia: number; // stokFisik - stokReservasi
  stokMinimum: number;
}

export interface Pemasok {
  id: string;
  kode: string;
  nama: string;
  telepon: string;
  alamat: string;
  kontakPerson?: string;
}

export interface Pembeli {
  id: string;
  kode: string;
  nama: string;
  telepon: string;
  alamat?: string;
}

export type SaluranPenjualan = 'COD' | 'Shopee';
export type StatusPenjualan = 'Lunas' | 'DP' | 'Batal';
export type StatusPenyerahan = 'Belum Diserahkan' | 'Diserahkan';
export type StatusPencairanShopee = 'Belum Cair' | 'Sudah Cair' | 'Sudah Ditarik';
export type MetodePembayaran = 'Tunai' | 'Transfer' | 'QRIS';
export type JenisPembayaran = 'Lunas Langsung' | 'DP' | 'Pelunasan';

export interface DetailPenjualan {
  id: string;
  penjualanId: string;
  modelId: string;
  modelNama: string;
  warna: string;
  kuantitas: number;
  hargaSatuan: number;
  subtotal: number;
  hppTercatat: number; // snapshot moving average at transaction time
}

export interface Pembayaran {
  id: string;
  penjualanId: string;
  tanggal: string;
  nominal: number;
  metode: MetodePembayaran;
  jenis: JenisPembayaran;
  catatan?: string;
}

export interface Penjualan {
  id: string;
  nomorTransaksi: string; // PJ-202610-xxx
  nomorPesananShopee?: string;
  saluran: SaluranPenjualan;
  tanggal: string; // ISO or YYYY-MM-DD HH:mm
  pembeliId?: string;
  pembeliNama?: string;
  pembeliTelepon?: string;
  totalBruto: number;
  biayaAdminShopee: number;
  biayaPlatformShopee: number;
  estimasiBiayaPacking: number;
  totalNeto: number; // Bruto - potongan shopee
  statusPenjualan: StatusPenjualan;
  statusPenyerahan: StatusPenyerahan;
  tanggalPenyerahan?: string;
  statusPencairan?: StatusPencairanShopee;
  items: DetailPenjualan[];
  totalTerbayar: number;
  sisaPembayaran: number;
  alasanBatal?: string;
  dibatalkanOleh?: string;
  waktuBatal?: string;
}

export interface DetailPembelian {
  id: string;
  pembelianId: string;
  modelId: string;
  modelNama: string;
  warna: string;
  kuantitas: number;
  hargaBeliSatuan: number;
  subtotal: number;
}

export interface Pembelian {
  id: string;
  nomorPembelian: string; // PB-202610-xxx
  pemasokId: string;
  pemasokNama: string;
  tanggal: string;
  total: number;
  statusPembayaran: 'Lunas' | 'Belum Lunas';
  items: DetailPembelian[];
}

export type JenisPenyesuaian = 'Retur' | 'Barang Cacat' | 'Selisih Opname';
export type ArahStok = 'Masuk' | 'Keluar';

export interface PenyesuaianStok {
  id: string;
  nomorPenyesuaian: string; // ADJ-202610-xxx
  tanggal: string;
  modelId: string;
  modelNama: string;
  warna: string;
  jenis: JenisPenyesuaian;
  arah: ArahStok;
  kuantitas: number;
  alasan: string;
  petugas: string;
}

export type KategoriPengeluaran = 'Bahan Packing' | 'Transportasi' | 'Sewa' | 'Operasional Toko' | 'Lain-lain';

export interface PengeluaranOperasional {
  id: string;
  nomorPengeluaran: string; // EXP-202610-xxx
  tanggal: string;
  kategori: KategoriPengeluaran;
  keterangan: string;
  nominal: number;
  caraBayar: MetodePembayaran;
  isBahanPackingMemo?: boolean; // True jika pembelian aktual bahan packing (tidak dihitung ganda di Laba Rugi Q-14)
}

export interface ParameterBiaya {
  id: string;
  persenAdminShopee: number; // e.g. 5
  biayaPlatformShopee: number; // e.g. 1000
  estimasiPackingCOD: number; // e.g. 500
  estimasiPackingShopee: number; // e.g. 1500
  tanggalMulaiBerlaku: string;
  aktif: boolean;
}

export interface LogAktivitas {
  id: string;
  waktu: string;
  penggunaNama: string;
  role: UserRole;
  aksi: string;
  objek: string;
  detail: string;
}
