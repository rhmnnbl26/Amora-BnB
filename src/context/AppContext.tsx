import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  User,
  UserRole,
  ModelTas,
  Pemasok,
  Pembeli,
  ParameterBiaya,
  Penjualan,
  Pembayaran,
  Pembelian,
  PenyesuaianStok,
  PengeluaranOperasional,
  LogAktivitas,
  SaluranPenjualan,
  StatusPencairanShopee,
  MetodePembayaran,
  DetailPenjualan,
} from '../types';
import {
  initialUsers,
  initialModelTas,
  initialPemasok,
  initialPembeli,
  initialParameterBiaya,
  initialPenjualan,
  initialPembayaran,
  initialPembelian,
  initialPengeluaran,
  initialPenyesuaianStok,
  initialLogAktivitas,
} from '../data/mockData';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  currentUser: User;
  switchRole: (role: UserRole) => void;
  activeRole: UserRole;

  // Data states
  modelTas: ModelTas[];
  pemasok: Pemasok[];
  pembeli: Pembeli[];
  parameterBiaya: ParameterBiaya[];
  penjualan: Penjualan[];
  pembayaran: Pembayaran[];
  pembelian: Pembelian[];
  pengeluaran: PengeluaranOperasional[];
  penyesuaianStok: PenyesuaianStok[];
  logAktivitas: LogAktivitas[];

  // Active Parameter
  activeParameter: ParameterBiaya;

  // Actions
  simpanPenjualanCOD: (params: {
    items: { modelId: string; kuantitas: number; hargaSatuan: number }[];
    pembeliNama?: string;
    pembeliTelepon?: string;
    pembeliId?: string;
    metodeBayar: MetodePembayaran;
    jenisBayar: 'Lunas Langsung' | 'DP';
    nominalBayar: number;
    tanggal?: string;
  }) => { success: boolean; message: string; penjualanId?: string };

  simpanPenjualanShopee: (params: {
    nomorPesananShopee: string;
    items: { modelId: string; kuantitas: number; hargaSatuan: number }[];
    tanggal?: string;
    statusPencairan?: StatusPencairanShopee;
  }) => { success: boolean; message: string; penjualanId?: string };

  tambahPembayaranDP: (params: {
    penjualanId: string;
    nominal: number;
    metode: MetodePembayaran;
    tanggal?: string;
    catatan?: string;
  }) => { success: boolean; message: string };

  tandaiBarangDiserahkan: (penjualanId: string) => { success: boolean; message: string };

  batalkanTransaksi: (penjualanId: string, alasan: string) => { success: boolean; message: string };

  updateStatusPencairanShopee: (
    penjualanId: string,
    statusBaru: StatusPencairanShopee
  ) => { success: boolean; message: string };

  simpanPembelianStok: (params: {
    pemasokId: string;
    items: { modelId: string; kuantitas: number; hargaBeliSatuan: number }[];
    tanggal?: string;
    statusPembayaran: 'Lunas' | 'Belum Lunas';
  }) => { success: boolean; message: string };

  simpanPenyesuaianStok: (params: {
    modelId: string;
    jenis: 'Retur' | 'Barang Cacat' | 'Selisih Opname';
    arah: 'Masuk' | 'Keluar';
    kuantitas: number;
    alasan: string;
    tanggal?: string;
  }) => { success: boolean; message: string };

  simpanPengeluaran: (params: {
    kategori: 'Bahan Packing' | 'Transportasi' | 'Sewa' | 'Operasional Toko' | 'Lain-lain';
    keterangan: string;
    nominal: number;
    caraBayar: MetodePembayaran;
    isBahanPackingMemo?: boolean;
    tanggal?: string;
  }) => { success: boolean; message: string };

  simpanParameterBiaya: (params: {
    persenAdminShopee: number;
    biayaPlatformShopee: number;
    estimasiPackingCOD: number;
    estimasiPackingShopee: number;
  }) => { success: boolean; message: string };

  tambahPembeli: (data: { nama: string; telepon: string; alamat?: string }) => void;
  tambahPemasok: (data: { nama: string; telepon: string; alamat: string; kontakPerson?: string }) => void;
  tambahModelTas: (data: {
    nama: string;
    kategori: string;
    warna: string;
    hargaJualSaran: number;
    stokFisik: number;
    stokMinimum: number;
    hppAwal: number;
  }) => void;

  resetPrototype: () => void;

  // Toast
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(initialUsers[0]); // Nova (Owner) default
  const [modelTas, setModelTas] = useState<ModelTas[]>(initialModelTas);
  const [pemasok, setPemasok] = useState<Pemasok[]>(initialPemasok);
  const [pembeli, setPembeli] = useState<Pembeli[]>(initialPembeli);
  const [parameterBiaya, setParameterBiaya] = useState<ParameterBiaya[]>(initialParameterBiaya);
  const [penjualan, setPenjualan] = useState<Penjualan[]>(initialPenjualan);
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>(initialPembayaran);
  const [pembelian, setPembelian] = useState<Pembelian[]>(initialPembelian);
  const [pengeluaran, setPengeluaran] = useState<PengeluaranOperasional[]>(initialPengeluaran);
  const [penyesuaianStok, setPenyesuaianStok] = useState<PenyesuaianStok[]>(initialPenyesuaianStok);
  const [logAktivitas, setLogAktivitas] = useState<LogAktivitas[]>(initialLogAktivitas);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeParameter = parameterBiaya.find((p) => p.aktif) || parameterBiaya[0];

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const switchRole = (role: UserRole) => {
    const user = initialUsers.find((u) => u.role === role) || initialUsers[0];
    setCurrentUser(user);
    showToast(`Beralih peran ke: ${user.name} (${user.role})`, 'info');
  };

  const tambahLog = (aksi: string, objek: string, detail: string) => {
    const now = new Date();
    const timeStr = `2026-10-14 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newLog: LogAktivitas = {
      id: `LOG-${Date.now()}`,
      waktu: timeStr,
      penggunaNama: currentUser.name,
      role: currentUser.role,
      aksi,
      objek,
      detail,
    };
    setLogAktivitas((prev) => [newLog, ...prev]);
  };

  // 1. Simpan Penjualan COD
  const simpanPenjualanCOD = (params: {
    items: { modelId: string; kuantitas: number; hargaSatuan: number }[];
    pembeliNama?: string;
    pembeliTelepon?: string;
    pembeliId?: string;
    metodeBayar: MetodePembayaran;
    jenisBayar: 'Lunas Langsung' | 'DP';
    nominalBayar: number;
    tanggal?: string;
  }) => {
    // Validasi stok tersedia
    for (const item of params.items) {
      const p = modelTas.find((m) => m.id === item.modelId);
      if (!p) {
        showToast(`Produk tidak ditemukan!`, 'error');
        return { success: false, message: 'Produk tidak ditemukan' };
      }
      if (item.kuantitas > p.stokTersedia) {
        // ROLLBACK SIMULATION
        showToast(
          `Gagal: Stok "${p.nama}" tidak mencukupi! Tersedia: ${p.stokTersedia}, Diminta: ${item.kuantitas}. Transaksi dibatalkan (ROLLBACK).`,
          'error'
        );
        return {
          success: false,
          message: `Stok "${p.nama}" tidak mencukupi. Tersedia: ${p.stokTersedia}`,
        };
      }
    }

    if (params.jenisBayar === 'DP' && !params.pembeliNama) {
      showToast('Transaksi DP wajib menyertakan data nama pembeli!', 'error');
      return { success: false, message: 'Nama pembeli wajib untuk DP' };
    }

    const tgl = params.tanggal || '2026-10-14 11:00';
    const nextNum = penjualan.length + 1;
    const nomorTransaksi = `PJ-202610-${String(nextNum).padStart(3, '0')}`;
    const id = `PJ-${Date.now()}`;

    let totalBruto = 0;
    const detailItems: DetailPenjualan[] = params.items.map((item, idx) => {
      const p = modelTas.find((m) => m.id === item.modelId)!;
      const subtotal = item.kuantitas * item.hargaSatuan;
      totalBruto += subtotal;
      return {
        id: `DPJ-${Date.now()}-${idx}`,
        penjualanId: id,
        modelId: p.id,
        modelNama: p.nama,
        warna: p.warna,
        kuantitas: item.kuantitas,
        hargaSatuan: item.hargaSatuan,
        subtotal,
        hppTercatat: p.hppRataRata, // snapshot
      };
    });

    const isLunas = params.jenisBayar === 'Lunas Langsung';
    const totalTerbayar = isLunas ? totalBruto : params.nominalBayar;
    const sisaPembayaran = totalBruto - totalTerbayar;

    // Update stok
    setModelTas((prev) =>
      prev.map((m) => {
        const orderItem = params.items.find((i) => i.modelId === m.id);
        if (!orderItem) return m;

        if (isLunas) {
          // Lunas langsung: barang langsung diserahkan -> stok fisik berkurang, reservasi tidak berubah
          const newFisik = m.stokFisik - orderItem.kuantitas;
          return {
            ...m,
            stokFisik: newFisik,
            stokTersedia: newFisik - m.stokReservasi,
          };
        } else {
          // DP: barang di-keep -> stok fisik TIDAK berkurang, stok reservasi BERTAMBAH
          const newReservasi = m.stokReservasi + orderItem.kuantitas;
          return {
            ...m,
            stokReservasi: newReservasi,
            stokTersedia: m.stokFisik - newReservasi,
          };
        }
      })
    );

    const newPenjualan: Penjualan = {
      id,
      nomorTransaksi,
      saluran: 'COD',
      tanggal: tgl,
      pembeliId: params.pembeliId,
      pembeliNama: params.pembeliNama || '(Umum / COD Tunai)',
      pembeliTelepon: params.pembeliTelepon,
      totalBruto,
      biayaAdminShopee: 0,
      biayaPlatformShopee: 0,
      estimasiBiayaPacking: activeParameter.estimasiPackingCOD,
      totalNeto: totalBruto,
      statusPenjualan: isLunas ? 'Lunas' : 'DP',
      statusPenyerahan: isLunas ? 'Diserahkan' : 'Belum Diserahkan',
      tanggalPenyerahan: isLunas ? tgl.split(' ')[0] : undefined,
      items: detailItems,
      totalTerbayar,
      sisaPembayaran,
    };

    setPenjualan((prev) => [newPenjualan, ...prev]);

    // Tambah record pembayaran
    const newPembayaran: Pembayaran = {
      id: `BYR-${Date.now()}`,
      penjualanId: id,
      tanggal: tgl.split(' ')[0],
      nominal: totalTerbayar,
      metode: params.metodeBayar,
      jenis: isLunas ? 'Lunas Langsung' : 'DP',
      catatan: isLunas ? 'Pembayaran COD Lunas di tempat' : `Uang muka (DP) keep ${detailItems.map((d) => d.modelNama).join(', ')}`,
    };
    setPembayaran((prev) => [newPembayaran, ...prev]);

    tambahLog(
      isLunas ? 'Penjualan COD (Lunas)' : 'Penerimaan DP COD',
      nomorTransaksi,
      `Simulasi transaksi COD senilai ${totalBruto.toLocaleString('id-ID')} (${params.jenisBayar}, metode: ${params.metodeBayar}) COMMIT berhasil.`
    );

    showToast(`Simulasi transaksi COD ${nomorTransaksi} berhasil disimpan!`, 'success');
    return { success: true, message: 'Berhasil', penjualanId: id };
  };

  // 2. Simpan Penjualan Shopee
  const simpanPenjualanShopee = (params: {
    nomorPesananShopee: string;
    items: { modelId: string; kuantitas: number; hargaSatuan: number }[];
    tanggal?: string;
    statusPencairan?: StatusPencairanShopee;
  }) => {
    // Validasi stok
    for (const item of params.items) {
      const p = modelTas.find((m) => m.id === item.modelId);
      if (!p || item.kuantitas > p.stokTersedia) {
        showToast(`Stok "${p?.nama || 'Item'}" tidak mencukupi untuk pesanan Shopee!`, 'error');
        return { success: false, message: 'Stok tidak mencukupi' };
      }
    }

    const tgl = params.tanggal || '2026-10-14 14:00';
    const nextNum = penjualan.length + 1;
    const nomorTransaksi = `PJ-202610-${String(nextNum).padStart(3, '0')}`;
    const id = `PJ-${Date.now()}`;

    let totalBruto = 0;
    const detailItems: DetailPenjualan[] = params.items.map((item, idx) => {
      const p = modelTas.find((m) => m.id === item.modelId)!;
      const subtotal = item.kuantitas * item.hargaSatuan;
      totalBruto += subtotal;
      return {
        id: `DPJ-${Date.now()}-${idx}`,
        penjualanId: id,
        modelId: p.id,
        modelNama: p.nama,
        warna: p.warna,
        kuantitas: item.kuantitas,
        hargaSatuan: item.hargaSatuan,
        subtotal,
        hppTercatat: p.hppRataRata,
      };
    });

    const biayaAdmin = Math.round((totalBruto * activeParameter.persenAdminShopee) / 100);
    const biayaPlatform = activeParameter.biayaPlatformShopee;
    const estPacking = activeParameter.estimasiPackingShopee;
    const totalNeto = totalBruto - (biayaAdmin + biayaPlatform);

    // Pengurangan stok fisik karena pesanan Shopee dikirimkan (serah terima kurir)
    setModelTas((prev) =>
      prev.map((m) => {
        const orderItem = params.items.find((i) => i.modelId === m.id);
        if (!orderItem) return m;
        const newFisik = m.stokFisik - orderItem.kuantitas;
        return {
          ...m,
          stokFisik: newFisik,
          stokTersedia: newFisik - m.stokReservasi,
        };
      })
    );

    const newPenjualan: Penjualan = {
      id,
      nomorTransaksi,
      nomorPesananShopee: params.nomorPesananShopee,
      saluran: 'Shopee',
      tanggal: tgl,
      totalBruto,
      biayaAdminShopee: biayaAdmin,
      biayaPlatformShopee: biayaPlatform,
      estimasiBiayaPacking: estPacking,
      totalNeto,
      statusPenjualan: 'Lunas',
      statusPenyerahan: 'Diserahkan', // kurir serah terima
      tanggalPenyerahan: tgl.split(' ')[0],
      statusPencairan: params.statusPencairan || 'Belum Cair',
      items: detailItems,
      totalTerbayar: totalBruto,
      sisaPembayaran: 0,
    };

    setPenjualan((prev) => [newPenjualan, ...prev]);

    tambahLog(
      'Penjualan Shopee',
      nomorTransaksi,
      `Pesanan Shopee No. ${params.nomorPesananShopee} senilai Rp ${totalBruto.toLocaleString('id-ID')} disimpan.`
    );

    showToast(`Penjualan Shopee ${nomorTransaksi} berhasil disimpan!`, 'success');
    return { success: true, message: 'Berhasil', penjualanId: id };
  };

  // 3. Tambah Pembayaran DP / Pelunasan
  const tambahPembayaranDP = (params: {
    penjualanId: string;
    nominal: number;
    metode: MetodePembayaran;
    tanggal?: string;
    catatan?: string;
  }) => {
    const target = penjualan.find((p) => p.id === params.penjualanId);
    if (!target) return { success: false, message: 'Transaksi tidak ditemukan' };

    const tgl = params.tanggal || '2026-10-14';
    const newTotalTerbayar = target.totalTerbayar + params.nominal;
    const newSisa = Math.max(0, target.totalBruto - newTotalTerbayar);
    const isNowLunas = newSisa === 0;

    setPenjualan((prev) =>
      prev.map((p) =>
        p.id === params.penjualanId
          ? {
              ...p,
              totalTerbayar: newTotalTerbayar,
              sisaPembayaran: newSisa,
              statusPenjualan: isNowLunas ? 'Lunas' : 'DP',
              // Note: statusPenyerahan tetap terpisah sesuai aturan PRD Bagian 9.4!
            }
          : p
      )
    );

    const newPayment: Pembayaran = {
      id: `BYR-${Date.now()}`,
      penjualanId: target.id,
      tanggal: tgl,
      nominal: params.nominal,
      metode: params.metode,
      jenis: isNowLunas ? 'Pelunasan' : 'DP',
      catatan: params.catatan || (isNowLunas ? 'Pelunasan sisa tagihan' : 'Cicilan / Tambahan DP'),
    };
    setPembayaran((prev) => [...prev, newPayment]);

    tambahLog(
      isNowLunas ? 'Pelunasan Tagihan' : 'Tambah Pembayaran DP',
      target.nomorTransaksi,
      `Penerimaan pembayaran Rp ${params.nominal.toLocaleString('id-ID')} via ${params.metode}. Sisa tagihan: Rp ${newSisa.toLocaleString('id-ID')}`
    );

    showToast(
      `Pembayaran Rp ${params.nominal.toLocaleString('id-ID')} berhasil dicatat.${isNowLunas ? ' Status berubah menjadi LUNAS!' : ''}`,
      'success'
    );
    return { success: true, message: 'Berhasil' };
  };

  // 4. Tandai Barang Diserahkan (Pengakuan Pendapatan & HPP)
  const tandaiBarangDiserahkan = (penjualanId: string) => {
    const target = penjualan.find((p) => p.id === penjualanId);
    if (!target) return { success: false, message: 'Transaksi tidak ditemukan' };
    if (target.statusPenyerahan === 'Diserahkan') {
      return { success: false, message: 'Barang sudah diserahkan sebelumnya' };
    }

    // Aturan PRD Bagian 9.3:
    // Saat barang diserahkan: stok fisik berkurang, stok reservasi dilepas, stok tersedia tetap konsisten.
    setModelTas((prev) =>
      prev.map((m) => {
        const orderItem = target.items.find((i) => i.modelId === m.id);
        if (!orderItem) return m;
        const newFisik = m.stokFisik - orderItem.kuantitas;
        const newReservasi = Math.max(0, m.stokReservasi - orderItem.kuantitas);
        return {
          ...m,
          stokFisik: newFisik,
          stokReservasi: newReservasi,
          stokTersedia: newFisik - newReservasi,
        };
      })
    );

    const nowStr = '2026-10-14';
    setPenjualan((prev) =>
      prev.map((p) =>
        p.id === penjualanId
          ? {
              ...p,
              statusPenyerahan: 'Diserahkan',
              tanggalPenyerahan: nowStr,
            }
          : p
      )
    );

    tambahLog(
      'Serah Terima Barang',
      target.nomorTransaksi,
      `Barang pesanan ${target.nomorTransaksi} diserahkan ke pembeli. Reservasi dilepas, stok fisik berkurang, pendapatan & HPP resmi diakui dalam laporan laba rugi.`
    );

    showToast(`Barang transaksi ${target.nomorTransaksi} telah diserahkan! Pendapatan & HPP kini diakui.`, 'success');
    return { success: true, message: 'Berhasil' };
  };

  // 5. Batalkan Transaksi (Owner Only)
  const batalkanTransaksi = (penjualanId: string, alasan: string) => {
    if (currentUser.role !== 'Owner') {
      showToast('Akses ditolak: Hanya Owner yang berhak membatalkan transaksi!', 'error');
      return { success: false, message: 'Hanya Owner yang dapat membatalkan transaksi' };
    }

    const target = penjualan.find((p) => p.id === penjualanId);
    if (!target) return { success: false, message: 'Transaksi tidak ditemukan' };
    if (target.statusPenjualan === 'Batal') {
      return { success: false, message: 'Transaksi sudah berstatus Batal' };
    }

    // Pemulihan stok sesuai aturan PRD 9.3 & WS11:
    setModelTas((prev) =>
      prev.map((m) => {
        const orderItem = target.items.find((i) => i.modelId === m.id);
        if (!orderItem) return m;

        if (target.statusPenyerahan === 'Diserahkan') {
          // Jika sudah diserahkan, barang dikembalikan ke stok fisik
          const newFisik = m.stokFisik + orderItem.kuantitas;
          return {
            ...m,
            stokFisik: newFisik,
            stokTersedia: newFisik - m.stokReservasi,
          };
        } else {
          // Jika belum diserahkan (masih DP/reservasi), lepaskan reservasi
          const newReservasi = Math.max(0, m.stokReservasi - orderItem.kuantitas);
          return {
            ...m,
            stokReservasi: newReservasi,
            stokTersedia: m.stokFisik - newReservasi,
          };
        }
      })
    );

    const nowTime = new Date().toISOString();
    setPenjualan((prev) =>
      prev.map((p) =>
        p.id === penjualanId
          ? {
              ...p,
              statusPenjualan: 'Batal',
              alasanBatal: alasan,
              dibatalkanOleh: `${currentUser.name} (${currentUser.role})`,
              waktuBatal: nowTime,
            }
          : p
      )
    );

    tambahLog(
      'Pembatalan Transaksi',
      target.nomorTransaksi,
      `Transaksi ${target.nomorTransaksi} dibatalkan oleh Owner. Alasan: "${alasan}". Stok telah dipulihkan.`
    );

    showToast(`Transaksi ${target.nomorTransaksi} berhasil dibatalkan. Stok dipulihkan.`, 'info');
    return { success: true, message: 'Berhasil' };
  };

  // 6. Update Status Pencairan Shopee
  const updateStatusPencairanShopee = (penjualanId: string, statusBaru: StatusPencairanShopee) => {
    if (currentUser.role === 'Karyawan') {
      showToast('Karyawan tidak memiliki hak memperbarui status pencairan Shopee!', 'error');
      return { success: false, message: 'Akses ditolak' };
    }

    setPenjualan((prev) =>
      prev.map((p) => (p.id === penjualanId ? { ...p, statusPencairan: statusBaru } : p))
    );

    tambahLog(
      'Pencairan Shopee',
      penjualanId,
      `Status pencairan pesanan Shopee diubah menjadi: ${statusBaru}`
    );

    showToast(`Status pencairan Shopee berhasil diubah menjadi: ${statusBaru}`, 'success');
    return { success: true, message: 'Berhasil' };
  };

  // 7. Simpan Pembelian Stok (Moving Average Recalculation)
  const simpanPembelianStok = (params: {
    pemasokId: string;
    items: { modelId: string; kuantitas: number; hargaBeliSatuan: number }[];
    tanggal?: string;
    statusPembayaran: 'Lunas' | 'Belum Lunas';
  }) => {
    if (currentUser.role === 'Karyawan') {
      showToast('Karyawan tidak memiliki hak mencatat pembelian stok!', 'error');
      return { success: false, message: 'Akses ditolak' };
    }

    const pem = pemasok.find((s) => s.id === params.pemasokId);
    if (!pem) return { success: false, message: 'Pemasok tidak ditemukan' };

    const tgl = params.tanggal || '2026-10-14';
    const nextNum = pembelian.length + 1;
    const nomorPembelian = `PB-202610-${String(nextNum).padStart(3, '0')}`;
    const id = `PB-${Date.now()}`;

    let total = 0;
    const detailItems = params.items.map((item, idx) => {
      const p = modelTas.find((m) => m.id === item.modelId)!;
      const sub = item.kuantitas * item.hargaBeliSatuan;
      total += sub;
      return {
        id: `DPB-${Date.now()}-${idx}`,
        pembelianId: id,
        modelId: p.id,
        modelNama: p.nama,
        warna: p.warna,
        kuantitas: item.kuantitas,
        hargaBeliSatuan: item.hargaBeliSatuan,
        subtotal: sub,
      };
    });

    // Update stok fisik & Moving Average HPP:
    // new_hpp = (old_stock * old_hpp + new_qty * new_price) / (old_stock + new_qty)
    setModelTas((prev) =>
      prev.map((m) => {
        const itemBeli = params.items.find((i) => i.modelId === m.id);
        if (!itemBeli) return m;

        const oldNilaiPersediaan = m.stokFisik * m.hppRataRata;
        const newNilaiPembelian = itemBeli.kuantitas * itemBeli.hargaBeliSatuan;
        const totalQty = m.stokFisik + itemBeli.kuantitas;
        const newHPP = totalQty > 0 ? (oldNilaiPersediaan + newNilaiPembelian) / totalQty : m.hppRataRata;

        const newFisik = m.stokFisik + itemBeli.kuantitas;
        return {
          ...m,
          stokFisik: newFisik,
          stokTersedia: newFisik - m.stokReservasi,
          hppRataRata: Math.round(newHPP),
        };
      })
    );

    const newBeli: Pembelian = {
      id,
      nomorPembelian,
      pemasokId: pem.id,
      pemasokNama: pem.nama,
      tanggal: tgl,
      total,
      statusPembayaran: params.statusPembayaran,
      items: detailItems,
    };

    setPembelian((prev) => [newBeli, ...prev]);

    tambahLog(
      'Pembelian Stok',
      nomorPembelian,
      `Pembelian ${params.items.reduce((s, i) => s + i.kuantitas, 0)} pcs dari ${pem.nama} total Rp ${total.toLocaleString('id-ID')}. HPP Moving Average diperbarui.`
    );

    showToast(`Pembelian ${nomorPembelian} berhasil disimpan! Stok bertambah dan HPP disesuaikan.`, 'success');
    return { success: true, message: 'Berhasil' };
  };

  // 8. Simpan Penyesuaian Stok
  const simpanPenyesuaianStok = (params: {
    modelId: string;
    jenis: 'Retur' | 'Barang Cacat' | 'Selisih Opname';
    arah: 'Masuk' | 'Keluar';
    kuantitas: number;
    alasan: string;
    tanggal?: string;
  }) => {
    if (currentUser.role === 'Karyawan') {
      showToast('Karyawan tidak memiliki hak melakukan penyesuaian stok!', 'error');
      return { success: false, message: 'Akses ditolak' };
    }

    const p = modelTas.find((m) => m.id === params.modelId);
    if (!p) return { success: false, message: 'Produk tidak ditemukan' };

    const tgl = params.tanggal || '2026-10-14';
    const nextNum = penyesuaianStok.length + 1;
    const nomorPenyesuaian = `ADJ-202610-${String(nextNum).padStart(3, '0')}`;

    setModelTas((prev) =>
      prev.map((m) => {
        if (m.id !== p.id) return m;
        const delta = params.arah === 'Masuk' ? params.kuantitas : -params.kuantitas;
        const newFisik = Math.max(0, m.stokFisik + delta);
        return {
          ...m,
          stokFisik: newFisik,
          stokTersedia: newFisik - m.stokReservasi,
        };
      })
    );

    const newAdj: PenyesuaianStok = {
      id: `ADJ-${Date.now()}`,
      nomorPenyesuaian,
      tanggal: tgl,
      modelId: p.id,
      modelNama: p.nama,
      warna: p.warna,
      jenis: params.jenis,
      arah: params.arah,
      kuantitas: params.kuantitas,
      alasan: params.alasan,
      petugas: `${currentUser.name} (${currentUser.role})`,
    };

    setPenyesuaianStok((prev) => [newAdj, ...prev]);

    tambahLog(
      'Penyesuaian Stok',
      nomorPenyesuaian,
      `Koreksi stok ${p.nama} (${params.arah} ${params.kuantitas} pcs, Jenis: ${params.jenis}). Alasan: "${params.alasan}"`
    );

    showToast(`Penyesuaian stok ${nomorPenyesuaian} berhasil dicatat.`, 'success');
    return { success: true, message: 'Berhasil' };
  };

  // 9. Simpan Pengeluaran Operasional
  const simpanPengeluaran = (params: {
    kategori: 'Bahan Packing' | 'Transportasi' | 'Sewa' | 'Operasional Toko' | 'Lain-lain';
    keterangan: string;
    nominal: number;
    caraBayar: MetodePembayaran;
    isBahanPackingMemo?: boolean;
    tanggal?: string;
  }) => {
    if (currentUser.role === 'Karyawan') {
      showToast('Karyawan tidak memiliki hak mencatat pengeluaran operasional!', 'error');
      return { success: false, message: 'Akses ditolak' };
    }

    const tgl = params.tanggal || '2026-10-14';
    const nextNum = pengeluaran.length + 1;
    const nomorPengeluaran = `EXP-202610-${String(nextNum).padStart(3, '0')}`;

    const newExp: PengeluaranOperasional = {
      id: `EXP-${Date.now()}`,
      nomorPengeluaran,
      tanggal: tgl,
      kategori: params.kategori,
      keterangan: params.keterangan,
      nominal: params.nominal,
      caraBayar: params.caraBayar,
      isBahanPackingMemo: params.kategori === 'Bahan Packing' || params.isBahanPackingMemo,
    };

    setPengeluaran((prev) => [newExp, ...prev]);

    tambahLog(
      'Pengeluaran Operasional',
      nomorPengeluaran,
      `Catat biaya ${params.kategori} senilai Rp ${params.nominal.toLocaleString('id-ID')} via ${params.caraBayar}`
    );

    showToast(`Pengeluaran ${nomorPengeluaran} berhasil disimpan!`, 'success');
    return { success: true, message: 'Berhasil' };
  };

  // 10. Update Parameter Biaya
  const simpanParameterBiaya = (params: {
    persenAdminShopee: number;
    biayaPlatformShopee: number;
    estimasiPackingCOD: number;
    estimasiPackingShopee: number;
  }) => {
    if (currentUser.role === 'Karyawan') {
      showToast('Karyawan tidak memiliki hak mengubah parameter biaya!', 'error');
      return { success: false, message: 'Akses ditolak' };
    }

    const newParam: ParameterBiaya = {
      id: `PRM-${Date.now()}`,
      persenAdminShopee: params.persenAdminShopee,
      biayaPlatformShopee: params.biayaPlatformShopee,
      estimasiPackingCOD: params.estimasiPackingCOD,
      estimasiPackingShopee: params.estimasiPackingShopee,
      tanggalMulaiBerlaku: '2026-10-14',
      aktif: true,
    };

    // Nonaktifkan parameter sebelumnya
    setParameterBiaya((prev) => [newParam, ...prev.map((p) => ({ ...p, aktif: false }))]);

    tambahLog(
      'Parameter Biaya',
      newParam.id,
      `Parameter biaya aktif baru disetel: Admin Shopee ${params.persenAdminShopee}%, Platform Rp ${params.biayaPlatformShopee}`
    );

    showToast('Parameter biaya baru berhasil diaktifkan untuk transaksi mendatang!', 'success');
    return { success: true, message: 'Berhasil' };
  };

  const tambahPembeli = (data: { nama: string; telepon: string; alamat?: string }) => {
    const nextNum = pembeli.length + 1;
    const newBuyer: Pembeli = {
      id: `BYR-${Date.now()}`,
      kode: `BYR-${String(nextNum).padStart(2, '0')}`,
      nama: data.nama,
      telepon: data.telepon,
      alamat: data.alamat,
    };
    setPembeli((prev) => [...prev, newBuyer]);
    showToast(`Data pembeli "${data.nama}" berhasil ditambahkan.`, 'success');
  };

  const tambahPemasok = (data: { nama: string; telepon: string; alamat: string; kontakPerson?: string }) => {
    const nextNum = pemasok.length + 1;
    const newSup: Pemasok = {
      id: `SUP-${Date.now()}`,
      kode: `SUP-${String(nextNum).padStart(2, '0')}`,
      nama: data.nama,
      telepon: data.telepon,
      alamat: data.alamat,
      kontakPerson: data.kontakPerson,
    };
    setPemasok((prev) => [...prev, newSup]);
    showToast(`Data pemasok "${data.nama}" berhasil ditambahkan.`, 'success');
  };

  const tambahModelTas = (data: {
    nama: string;
    kategori: string;
    warna: string;
    hargaJualSaran: number;
    stokFisik: number;
    stokMinimum: number;
    hppAwal: number;
  }) => {
    const nextNum = modelTas.length + 1;
    const newModel: ModelTas = {
      id: `MDL-${Date.now()}`,
      kode: `MDL-${String(nextNum).padStart(2, '0')}`,
      nama: data.nama,
      kategori: data.kategori,
      warna: data.warna,
      hargaJualSaran: data.hargaJualSaran,
      hppRataRata: data.hppAwal,
      stokFisik: data.stokFisik,
      stokReservasi: 0,
      stokTersedia: data.stokFisik,
      stokMinimum: data.stokMinimum,
    };
    setModelTas((prev) => [...prev, newModel]);
    showToast(`Model tas baru "${data.nama}" berhasil ditambahkan.`, 'success');
  };

  const resetPrototype = () => {
    setModelTas(initialModelTas);
    setPemasok(initialPemasok);
    setPembeli(initialPembeli);
    setParameterBiaya(initialParameterBiaya);
    setPenjualan(initialPenjualan);
    setPembayaran(initialPembayaran);
    setPembelian(initialPembelian);
    setPengeluaran(initialPengeluaran);
    setPenyesuaianStok(initialPenyesuaianStok);
    setLogAktivitas(initialLogAktivitas);
    showToast('Mock data berhasil di-reset ke kondisi awal.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        switchRole,
        activeRole: currentUser.role,
        modelTas,
        pemasok,
        pembeli,
        parameterBiaya,
        penjualan,
        pembayaran,
        pembelian,
        pengeluaran,
        penyesuaianStok,
        logAktivitas,
        activeParameter,
        simpanPenjualanCOD,
        simpanPenjualanShopee,
        tambahPembayaranDP,
        tandaiBarangDiserahkan,
        batalkanTransaksi,
        updateStatusPencairanShopee,
        simpanPembelianStok,
        simpanPenyesuaianStok,
        simpanPengeluaran,
        simpanParameterBiaya,
        tambahPembeli,
        tambahPemasok,
        tambahModelTas,
        resetPrototype,
        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
