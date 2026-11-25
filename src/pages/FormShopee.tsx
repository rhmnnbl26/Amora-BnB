import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StatusPencairanShopee } from '../types';
import { formatRupiah } from '../utils/format';
import { ReceiptModal } from '../components/common/ReceiptModal';
import {
  ShoppingBag,
  AlertCircle,
  AlertTriangle,
  Trash2,
  Clock,
  CheckCircle2,
  CreditCard,
  Save,
  Plus,
  Calculator,
} from 'lucide-react';

interface FormShopeeProps {
  onSuccess?: () => void;
}

interface CartItem {
  modelId: string;
  kuantitas: number;
  hargaSatuan: number;
}

export const FormShopee: React.FC<FormShopeeProps> = ({ onSuccess }) => {
  const { modelTas, activeParameter, simpanPenjualanShopee, penjualan } = useApp();

  const [nomorPesanan, setNomorPesanan] = useState(`261014SHOPEE${Math.floor(10 + Math.random() * 89)}`);
  const [tanggal, setTanggal] = useState('2026-10-14 14:00');
  const [statusPencairan, setStatusPencairan] = useState<StatusPencairanShopee>('Belum Cair');
  const [cart, setCart] = useState<CartItem[]>([
    { modelId: modelTas[0]?.id || '', kuantitas: 1, hargaSatuan: modelTas[0]?.hargaJualSaran || 45000 },
  ]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedTrxId, setSavedTrxId] = useState<string | null>(null);

  // Fee calculations
  const totalBruto = cart.reduce((sum, item) => sum + item.kuantitas * item.hargaSatuan, 0);
  const biayaAdmin = Math.round((totalBruto * activeParameter.persenAdminShopee) / 100);
  const biayaPlatform = activeParameter.biayaPlatformShopee;
  const estPacking = activeParameter.estimasiPackingShopee;
  const totalNeto = totalBruto - (biayaAdmin + biayaPlatform);

  // Total HPP snapshot
  const totalHPP = cart.reduce((sum, item) => {
    const p = modelTas.find((m) => m.id === item.modelId);
    return sum + item.kuantitas * (p?.hppRataRata || 0);
  }, 0);
  const estLabaKotor = totalNeto - totalHPP;

  const addItemRow = () => {
    const p = modelTas.find((m) => m.stokTersedia > 0) || modelTas[0];
    setCart((prev) => [...prev, { modelId: p.id, kuantitas: 1, hargaSatuan: p.hargaJualSaran }]);
  };

  const removeItemRow = (idx: number) => {
    if (cart.length === 1) return;
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateItemModel = (index: number, modelId: string) => {
    const p = modelTas.find((m) => m.id === modelId);
    if (!p) return;
    setCart((prev) =>
      prev.map((item, i) => (i === index ? { ...item, modelId, hargaSatuan: p.hargaJualSaran } : item))
    );
  };

  const updateItemQty = (index: number, qty: number) => {
    setCart((prev) =>
      prev.map((item, i) => (i === index ? { ...item, kuantitas: Math.max(1, qty) } : item))
    );
  };

  const updateItemPrice = (index: number, price: number) => {
    setCart((prev) =>
      prev.map((item, i) => (i === index ? { ...item, hargaSatuan: Math.max(0, price) } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nomorPesanan.trim()) {
      setErrorMsg('Nomor pesanan Shopee wajib diisi!');
      return;
    }

    const res = simpanPenjualanShopee({
      nomorPesananShopee: nomorPesanan.trim(),
      items: cart,
      tanggal,
      statusPencairan,
    });

    if (res.success && res.penjualanId) {
      setSavedTrxId(res.penjualanId);
      if (onSuccess) onSuccess();
    } else {
      setErrorMsg(res.message);
    }
  };

  const savedPenjualan = penjualan.find((p) => p.id === savedTrxId) || null;

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-3xl p-5 sm:p-6 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-xs">
            <ShoppingBag className="w-6 h-6 text-orange-100" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight">Form Penjualan Shopee</h1>
            <p className="text-xs text-orange-100 mt-0.5">
              Multi-item order, perhitungan biaya admin ({activeParameter.persenAdminShopee}%), platform, dan status pencairan.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>{errorMsg}</div>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
        {/* Order Details Header */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nomor Pesanan Shopee <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={nomorPesanan}
              onChange={(e) => setNomorPesanan(e.target.value)}
              placeholder="Contoh: 261014SHOPEE17"
              className="w-full text-xs font-mono font-semibold p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal & Waktu Pesanan</label>
            <input
              type="text"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full text-xs font-medium p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Multi-item list */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Item Pesanan ({cart.length})
            </label>
            <button
              type="button"
              onClick={addItemRow}
              className="text-xs font-bold text-orange-600 hover:text-orange-800 flex items-center gap-1"
            >
              + Tambah Item Pesanan
            </button>
          </div>

          <div className="space-y-3">
            {cart.map((cartItem, idx) => {
              const selectedProduct = modelTas.find((m) => m.id === cartItem.modelId);
              const isOverStock = selectedProduct && cartItem.kuantitas > selectedProduct.stokTersedia;

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all ${
                    isOverStock ? 'bg-rose-50 border-rose-300' : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Produk Model Tas</label>
                      <select
                        value={cartItem.modelId}
                        onChange={(e) => updateItemModel(idx, e.target.value)}
                        className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        {modelTas.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nama} — {m.warna} (Tersedia: {m.stokTersedia} pcs)
                          </option>
                        ))}
                      </select>
                    </div>
                    {cart.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        className="mt-6 text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Hapus baris"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Jumlah (Qty)</label>
                      <input
                        type="number"
                        min="1"
                        value={cartItem.kuantitas}
                        onChange={(e) => updateItemQty(idx, parseInt(e.target.value) || 1)}
                        className="w-full text-xs font-bold font-mono p-2 border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Harga Jual Satuan (Rp)</label>
                      <input
                        type="number"
                        step="1000"
                        value={cartItem.hargaSatuan}
                        onChange={(e) => updateItemPrice(idx, parseInt(e.target.value) || 0)}
                        className="w-full text-xs font-bold font-mono p-2 border border-slate-300 rounded-lg bg-white text-right"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs font-semibold pt-2 text-slate-700">
                    <span className="text-[11px] text-slate-400">Subtotal Item:</span>
                    <span className="font-mono text-slate-900">
                      {formatRupiah(cartItem.kuantitas * cartItem.hargaSatuan)}
                    </span>
                  </div>

                  {isOverStock && (
                    <div className="mt-2 text-[11px] text-rose-700 font-bold flex items-center gap-1.5 bg-rose-100 p-2 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Kuantitas melebihi stok tersedia ({selectedProduct.stokTersedia} pcs)!</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Calculation Fee Card */}
        <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2 text-xs">
          <div className="font-bold text-orange-950 uppercase tracking-wider text-[11px] pb-1 border-b border-orange-200/60 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5 text-orange-700" />
            <span>Kalkulasi Biaya & Estimasi Margin Shopee</span>
          </div>

          <div className="flex justify-between text-slate-600">
            <span>Total Nilai Bruto:</span>
            <span className="font-bold text-slate-900 font-mono">{formatRupiah(totalBruto)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Biaya Administrasi ({activeParameter.persenAdminShopee}%):</span>
            <span className="font-mono text-rose-600">-{formatRupiah(biayaAdmin)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Biaya Layanan Platform:</span>
            <span className="font-mono text-rose-600">-{formatRupiah(biayaPlatform)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Estimasi Biaya Packing:</span>
            <span className="font-mono text-rose-600">-{formatRupiah(estPacking)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-orange-200 text-sm font-bold text-orange-950">
            <span>Total Neto Diterima:</span>
            <span className="font-mono text-emerald-700">{formatRupiah(totalNeto)}</span>
          </div>

          <div className="flex justify-between pt-1 text-[11px] text-slate-500 border-t border-dashed border-orange-200">
            <span>Snapshot HPP Moving Average:</span>
            <span className="font-mono">{formatRupiah(totalHPP)}</span>
          </div>
          <div className="flex justify-between text-[11px] font-semibold text-emerald-800">
            <span>Estimasi Laba Kotor:</span>
            <span className="font-mono">{formatRupiah(estLabaKotor)}</span>
          </div>
        </div>

        {/* Status Pencairan Dana */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Status Pencairan Dana</label>
          <div className="grid grid-cols-3 gap-2">
            {(['Belum Cair', 'Sudah Cair', 'Sudah Ditarik'] as StatusPencairanShopee[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusPencairan(st)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  statusPencairan === st
                    ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {st === 'Belum Cair' ? (
                  <Clock className="w-3.5 h-3.5" />
                ) : st === 'Sudah Cair' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                <span>{st}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>SIMPAN SIMULASI PENJUALAN SHOPEE</span>
          </button>
        </div>
      </form>

      <ReceiptModal penjualan={savedPenjualan} onClose={() => setSavedTrxId(null)} />
    </div>
  );
};
