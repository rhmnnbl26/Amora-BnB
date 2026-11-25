import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../utils/format';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

export const ProdukStok: React.FC = () => {
  const { modelTas, currentUser, tambahModelTas } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New product form states
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState('Totebag');
  const [warna, setWarna] = useState('');
  const [hargaJualSaran, setHargaJualSaran] = useState(45000);
  const [stokFisik, setStokFisik] = useState(10);
  const [stokMinimum, setStokMinimum] = useState(3);
  const [hppAwal, setHppAwal] = useState(25000);

  const filteredProducts = modelTas.filter((item) => {
    if (onlyLowStock && item.stokTersedia > item.stokMinimum) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchNama = item.nama.toLowerCase().includes(q);
      const matchWarna = item.warna.toLowerCase().includes(q);
      const matchKode = item.kode.toLowerCase().includes(q);
      if (!matchNama && !matchWarna && !matchKode) return false;
    }
    return true;
  });

  const lowStockCount = modelTas.filter((m) => m.stokTersedia <= m.stokMinimum).length;

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !warna.trim()) {
      alert('Nama model tas dan warna/variasi wajib diisi!');
      return;
    }
    tambahModelTas({
      nama: nama.trim().toUpperCase(),
      kategori,
      warna: warna.trim(),
      hargaJualSaran,
      stokFisik,
      stokMinimum,
      hppAwal,
    });
    setShowAddModal(false);
    // Reset form
    setNama('');
    setWarna('');
  };

  const canEdit = currentUser.role === 'Owner' || currentUser.role === 'Admin';

  return (
    <div className="space-y-5 pb-16">
      {/* Title & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amora-50 text-amora-700 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Produk & Persediaan Stok
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Monitoring stok fisik, stok reservasi (DP), stok tersedia, dan peringatan batas minimum (Q-04).
            </p>
          </div>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-bold text-xs shadow-xs self-start sm:self-auto transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Model Tas</span>
          </button>
        )}
      </div>

      {/* Stock Legend Card */}
      <div className="p-4 rounded-2xl bg-slate-100/80 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-slate-700">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-slate-300"></span>
            <span>
              <strong>Stok Fisik:</strong> Barang di gudang
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-400"></span>
            <span>
              <strong>Stok Reservasi:</strong> Dikunci pesanan DP
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
            <span>
              <strong>Stok Tersedia:</strong> Fisik dikurangi Reservasi
            </span>
          </div>
        </div>

        <div className="text-[11px] font-semibold text-slate-500">
          Total Model Tas: <strong className="text-slate-900">{modelTas.length}</strong>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama model, warna, kode..."
            className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amora-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setOnlyLowStock((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              onlyLowStock
                ? 'bg-rose-100 text-rose-800 border-rose-300 shadow-2xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Hanya Stok Menipis (Q-04)</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white text-[10px] font-bold">
              {lowStockCount}
            </span>
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-3">Kode</th>
                <th className="py-3 px-3">Nama Model Tas</th>
                <th className="py-3 px-2">Warna</th>
                <th className="py-3 px-2">Kategori</th>
                <th className="py-3 px-2 text-right">Harga Saran</th>
                <th className="py-3 px-2 text-right">HPP Moving Avg</th>
                <th className="py-3 px-2 text-center bg-slate-100/60 font-black">Fisik</th>
                <th className="py-3 px-2 text-center bg-amber-50/60 text-amber-900 font-black">Reservasi</th>
                <th className="py-3 px-2 text-center bg-emerald-50/60 text-emerald-900 font-black">Tersedia</th>
                <th className="py-3 px-2 text-center">Batas Min</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((item) => {
                const isOutOfStock = item.stokTersedia === 0;
                const isLowStock = !isOutOfStock && item.stokTersedia <= item.stokMinimum;

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isOutOfStock ? 'bg-rose-50/30' : isLowStock ? 'bg-amber-50/20' : ''
                    }`}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                      {item.kode}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900">{item.nama}</td>
                    <td className="py-3 px-2 text-slate-600">{item.warna}</td>
                    <td className="py-3 px-2 text-slate-500">{item.kategori}</td>
                    <td className="py-3 px-2 text-right font-mono font-semibold text-slate-800">
                      {formatRupiah(item.hargaJualSaran)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-slate-500">
                      {formatRupiah(item.hppRataRata)}
                    </td>
                    <td className="py-3 px-2 text-center font-mono font-bold text-slate-800 bg-slate-50/50">
                      {item.stokFisik}
                    </td>
                    <td className="py-3 px-2 text-center font-mono font-bold text-amber-700 bg-amber-50/30">
                      {item.stokReservasi}
                    </td>
                    <td className="py-3 px-2 text-center font-mono font-black text-sm bg-emerald-50/40">
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          isOutOfStock
                            ? 'text-rose-700 bg-rose-100 font-extrabold'
                            : isLowStock
                            ? 'text-amber-800 bg-amber-100 font-bold'
                            : 'text-emerald-700'
                        }`}
                      >
                        {item.stokTersedia}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-slate-500">{item.stokMinimum}</td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          <AlertCircle className="w-3 h-3 text-rose-600" />
                          <span>Habis</span>
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <span>Menipis</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Aman</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Produk Baru */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amora-700" />
                <span className="font-bold text-slate-800 text-sm">Tambah Model Tas Baru</span>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Model Tas <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: TOTEBAG COACH VINTAGE"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl uppercase font-semibold focus:outline-none focus:ring-2 focus:ring-amora-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50"
                  >
                    <option value="Totebag">Totebag</option>
                    <option value="Handbag">Handbag</option>
                    <option value="Sling Bag">Sling Bag</option>
                    <option value="Shoulder Bag">Shoulder Bag</option>
                    <option value="Backpack">Backpack</option>
                    <option value="Clutch">Clutch</option>
                    <option value="Waist Bag">Waist Bag</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Warna / Variasi <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Coklat Tua"
                    value={warna}
                    onChange={(e) => setWarna(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amora-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Harga Jual Saran (Rp)</label>
                  <input
                    type="number"
                    step="1000"
                    value={hargaJualSaran}
                    onChange={(e) => setHargaJualSaran(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-right font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">HPP Awal (Rp)</label>
                  <input
                    type="number"
                    step="1000"
                    value={hppAwal}
                    onChange={(e) => setHppAwal(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-right font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stok Fisik Awal</label>
                  <input
                    type="number"
                    min="0"
                    value={stokFisik}
                    onChange={(e) => setStokFisik(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-center font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Batas Stok Minimum</label>
                  <input
                    type="number"
                    min="1"
                    value={stokMinimum}
                    onChange={(e) => setStokMinimum(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-center font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-bold shadow-xs"
                >
                  Simpan Model Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
