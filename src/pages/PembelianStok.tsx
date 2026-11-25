import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatRupiah, formatTanggal } from '../utils/format';
import {
  ShoppingCart,
  FileEdit,
  Info,
  Save,
  Factory,
  Plus,
  Trash2,
} from 'lucide-react';

interface CartItem {
  modelId: string;
  kuantitas: number;
  hargaBeliSatuan: number;
}

export const PembelianStok: React.FC = () => {
  const { pembelian, pemasok, modelTas, simpanPembelianStok, currentUser } = useApp();

  const [pemasokId, setPemasokId] = useState(pemasok[0]?.id || '');
  const [tanggal, setTanggal] = useState('2026-10-14');
  const [statusBayar, setStatusBayar] = useState<'Lunas' | 'Belum Lunas'>('Lunas');
  const [cart, setCart] = useState<CartItem[]>([
    { modelId: modelTas[0]?.id || '', kuantitas: 10, hargaBeliSatuan: 25000 },
  ]);

  // Filter & Sort
  const [filterPemasok, setFilterPemasok] = useState('Semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'terbesar'>('terbaru');

  const addItemRow = () => {
    setCart((prev) => [
      ...prev,
      { modelId: modelTas[0]?.id || '', kuantitas: 5, hargaBeliSatuan: 25000 },
    ]);
  };

  const removeItemRow = (idx: number) => {
    if (cart.length === 1) return;
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalPembelian = cart.reduce((sum, item) => sum + item.kuantitas * item.hargaBeliSatuan, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pemasokId) {
      alert('Pilih pemasok terlebih dahulu!');
      return;
    }

    const res = simpanPembelianStok({
      pemasokId,
      items: cart,
      tanggal,
      statusPembayaran: statusBayar,
    });

    if (res.success) {
      // Reset cart to 1 item
      setCart([{ modelId: modelTas[0]?.id || '', kuantitas: 10, hargaBeliSatuan: 25000 }]);
    }
  };

  // Filtered purchases
  const filteredPembelian = pembelian
    .filter((p) => (filterPemasok === 'Semua' ? true : p.pemasokId === filterPemasok))
    .sort((a, b) => {
      if (sortBy === 'terbesar') return b.total - a.total;
      return b.tanggal.localeCompare(a.tanggal);
    });

  const canEdit = currentUser.role === 'Owner' || currentUser.role === 'Admin';

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
          <ShoppingCart className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Pembelian Stok Masuk
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pencatatan pembelian barang dagang, update otomatis stok fisik & penyesuaian Moving Average HPP (Q-05 & Q-08).
          </p>
        </div>
      </div>

      {/* Grid Form & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Pembelian Baru (5 cols) */}
        {canEdit && (
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <FileEdit className="w-4 h-4 text-amora-700" />
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Form Pembelian Stok Multi-Item
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pilih Pemasok <span className="text-rose-600">*</span>
                </label>
                <select
                  value={pemasokId}
                  onChange={(e) => setPemasokId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-amora-500"
                >
                  {pemasok.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.alamat})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status Bayar</label>
                  <select
                    value={statusBayar}
                    onChange={(e) => setStatusBayar(e.target.value as any)}
                    className="w-full p-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                  >
                    <option value="Lunas">Lunas</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                  </select>
                </div>
              </div>

              {/* Items in purchase */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 uppercase text-[10px]">Item Pembelian</span>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="text-[11px] font-bold text-amora-600 hover:text-amora-800"
                  >
                    + Tambah Item
                  </button>
                </div>

                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {cart.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <select
                          value={item.modelId}
                          onChange={(e) =>
                            setCart((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, modelId: e.target.value } : it))
                            )
                          }
                          className="w-full text-xs font-semibold p-1.5 border border-slate-300 rounded-lg bg-white"
                        >
                          {modelTas.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.nama} ({m.warna})
                            </option>
                          ))}
                        </select>
                        {cart.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 text-sm"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <label className="text-[10px] text-slate-400">Qty (pcs)</label>
                          <input
                            type="number"
                            min="1"
                            value={item.kuantitas}
                            onChange={(e) =>
                              setCart((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, kuantitas: Math.max(1, parseInt(e.target.value) || 1) } : it
                                )
                              )
                            }
                            className="w-full p-1.5 border border-slate-300 rounded-lg text-center font-bold bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">Harga Beli (Rp)</label>
                          <input
                            type="number"
                            step="500"
                            value={item.hargaBeliSatuan}
                            onChange={(e) =>
                              setCart((prev) =>
                                prev.map((it, i) =>
                                  i === idx
                                    ? { ...it, hargaBeliSatuan: Math.max(0, parseInt(e.target.value) || 0) }
                                    : it
                                )
                              )
                            }
                            className="w-full p-1.5 border border-slate-300 rounded-lg text-right font-mono font-semibold bg-white"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-200/50">
                        <span className="text-slate-400">Subtotal:</span>
                        <span className="font-mono font-bold text-slate-800">
                          {formatRupiah(item.kuantitas * item.hargaBeliSatuan)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Banner */}
              <div className="p-3 rounded-xl bg-slate-900 text-white flex justify-between items-center font-mono">
                <span className="text-xs uppercase font-sans text-slate-300">Total Pembelian:</span>
                <span className="text-base font-bold text-emerald-400">{formatRupiah(totalPembelian)}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-900 text-[10px] border border-indigo-100 leading-relaxed flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Perhitungan HPP:</strong> Ketika disimpan, stok fisik akan bertambah dan sistem akan
                  menghitung rata-rata tertimbang (Moving Average) secara otomatis.
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-extrabold text-xs shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>SIMPAN SIMULASI PEMBELIAN</span>
              </button>
            </form>
          </div>
        )}

        {/* Riwayat Pembelian Table (7 cols or 12 cols if Karyawan) */}
        <div
          className={`${
            canEdit ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-4`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Riwayat Pembelian dari Pemasok ({filteredPembelian.length})
              </h2>
              <p className="text-[11px] text-slate-400">Mendukung pengujian kueri WS11 Q-05 & Q-08</p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2 text-xs">
              <select
                value={filterPemasok}
                onChange={(e) => setFilterPemasok(e.target.value)}
                className="p-1.5 border border-slate-200 rounded-lg bg-slate-50 text-[11px] font-semibold"
              >
                <option value="Semua">Semua Pemasok</option>
                {pemasok.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="p-1.5 border border-slate-200 rounded-lg bg-slate-50 text-[11px] font-semibold"
              >
                <option value="terbaru">Terbaru</option>
                <option value="terbesar">Nilai Terbesar (Q-05)</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredPembelian.map((pb) => (
              <div
                key={pb.id}
                className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5 text-xs hover:border-amora-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{pb.nomorPembelian}</span>
                    <span className="text-[10px] text-slate-400">• {formatTanggal(pb.tanggal)}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      pb.statusPembayaran === 'Lunas'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {pb.statusPembayaran}
                  </span>
                </div>

                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Factory className="w-3.5 h-3.5 text-slate-500" />
                  <span>{pb.pemasokNama}</span>
                </div>

                {/* Items preview table */}
                <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden text-[11px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100/70 text-slate-500 font-semibold text-[10px]">
                      <tr>
                        <th className="py-1 px-2.5">Model</th>
                        <th className="py-1 px-1.5 text-center">Qty</th>
                        <th className="py-1 px-2 text-right">Harga Beli</th>
                        <th className="py-1 px-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pb.items.map((it, i) => (
                        <tr key={i}>
                          <td className="py-1 px-2.5 font-medium text-slate-700">
                            {it.modelNama} ({it.warna})
                          </td>
                          <td className="py-1 px-1.5 text-center font-bold text-slate-800">{it.kuantitas}</td>
                          <td className="py-1 px-2 text-right font-mono text-slate-500">
                            {formatRupiah(it.hargaBeliSatuan)}
                          </td>
                          <td className="py-1 px-2.5 text-right font-mono font-bold text-slate-900">
                            {formatRupiah(it.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center pt-1 font-mono">
                  <span className="text-slate-500 text-[11px]">Total Transaksi:</span>
                  <span className="font-bold text-slate-900 text-sm">{formatRupiah(pb.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
