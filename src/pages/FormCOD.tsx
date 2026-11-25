import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MetodePembayaran } from '../types';
import { formatRupiah } from '../utils/format';
import { ReceiptModal } from '../components/common/ReceiptModal';
import {
  Store,
  Calendar,
  AlertTriangle,
  AlertCircle,
  Trash2,
  CheckCircle2,
  CreditCard,
  Banknote,
  Building2,
  QrCode,
  Info,
  Save,
} from 'lucide-react';

interface FormCODProps {
  onSuccess?: () => void;
}

interface CartItem {
  modelId: string;
  kuantitas: number;
  hargaSatuan: number;
}

export const FormCOD: React.FC<FormCODProps> = ({ onSuccess }) => {
  const { modelTas, pembeli, simpanPenjualanCOD, penjualan } = useApp();

  // Form states
  const [cart, setCart] = useState<CartItem[]>([
    { modelId: modelTas[0]?.id || '', kuantitas: 1, hargaSatuan: modelTas[0]?.hargaJualSaran || 45000 },
  ]);
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>('');
  const [customBuyerName, setCustomBuyerName] = useState<string>('');
  const [customBuyerPhone, setCustomBuyerPhone] = useState<string>('');
  const [metodeBayar, setMetodeBayar] = useState<MetodePembayaran>('Tunai');
  const [jenisBayar, setJenisBayar] = useState<'Lunas Langsung' | 'DP'>('Lunas Langsung');
  const [nominalDP, setNominalDP] = useState<number>(20000);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Success Modal
  const [savedTrxId, setSavedTrxId] = useState<string | null>(null);

  // Calculate totals
  const totalBruto = cart.reduce((sum, item) => sum + item.kuantitas * item.hargaSatuan, 0);
  const sisaBayar = jenisBayar === 'DP' ? Math.max(0, totalBruto - nominalDP) : 0;

  // Handle adding new item row
  const addItemRow = () => {
    const firstAvailable = modelTas.find((m) => m.stokTersedia > 0) || modelTas[0];
    setCart((prev) => [
      ...prev,
      {
        modelId: firstAvailable.id,
        kuantitas: 1,
        hargaSatuan: firstAvailable.hargaJualSaran,
      },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (cart.length === 1) return;
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItemModel = (index: number, modelId: string) => {
    const p = modelTas.find((m) => m.id === modelId);
    if (!p) return;
    setCart((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              modelId,
              hargaSatuan: p.hargaJualSaran,
            }
          : item
      )
    );
  };

  const updateItemQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const newQty = Math.max(1, item.kuantitas + delta);
        return { ...item, kuantitas: newQty };
      })
    );
  };

  const updateItemPrice = (index: number, newPrice: number) => {
    setCart((prev) =>
      prev.map((item, i) => (i === index ? { ...item, hargaSatuan: Math.max(0, newPrice) } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Get buyer name
    let buyerName = customBuyerName.trim();
    let buyerPhone = customBuyerPhone.trim();

    if (selectedBuyerId) {
      const b = pembeli.find((p) => p.id === selectedBuyerId);
      if (b) {
        buyerName = b.nama;
        buyerPhone = b.telepon;
      }
    }

    if (jenisBayar === 'DP' && !buyerName) {
      setErrorMsg('Nama pembeli wajib diisi untuk transaksi DP agar reservasi stok terdata!');
      return;
    }

    if (jenisBayar === 'DP' && (nominalDP <= 0 || nominalDP >= totalBruto)) {
      setErrorMsg('Nominal DP harus lebih dari Rp 0 dan kurang dari total transaksi!');
      return;
    }

    const res = simpanPenjualanCOD({
      items: cart,
      pembeliId: selectedBuyerId || undefined,
      pembeliNama: buyerName || undefined,
      pembeliTelepon: buyerPhone || undefined,
      metodeBayar,
      jenisBayar,
      nominalBayar: jenisBayar === 'DP' ? nominalDP : totalBruto,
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
      <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white rounded-3xl p-5 sm:p-6 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-xs">
            <Store className="w-6 h-6 text-emerald-100" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight">Form Penjualan COD</h1>
            <p className="text-xs text-emerald-200 mt-0.5">
              Cepat & responsif untuk input langsung di smartphone saat transaksi di tempat.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5 shadow-2xs animate-in shake">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>{errorMsg}</div>
        </div>
      )}

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-6">
        {/* Meta Info: Time */}
        <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Waktu Transaksi: <strong>14 Oktober 2026, 11:00</strong></span>
          </span>
          <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[10px]">
            COD Tunai / DP
          </span>
        </div>

        {/* Product Picker List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Item Pesanan ({cart.length})
            </label>
            <button
              type="button"
              onClick={addItemRow}
              className="text-xs font-bold text-amora-600 hover:text-amora-800 flex items-center gap-1"
            >
              + Tambah Item Lain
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
                    isOverStock
                      ? 'bg-rose-50/50 border-rose-300 ring-2 ring-rose-200'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Pilih Model Tas</label>
                      <select
                        value={cartItem.modelId}
                        onChange={(e) => updateItemModel(idx, e.target.value)}
                        className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amora-500"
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

                  {/* Stock Availability Info Badge */}
                  {selectedProduct && (
                    <div className="flex items-center gap-2 text-[11px] mb-3">
                      <span className="text-slate-500">Stok Tersedia:</span>
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded-full ${
                          selectedProduct.stokTersedia === 0
                            ? 'bg-rose-100 text-rose-800'
                            : selectedProduct.stokTersedia <= selectedProduct.stokMinimum
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {selectedProduct.stokTersedia} pcs
                      </span>
                      <span className="text-slate-400 text-[10px]">
                        (Fisik: {selectedProduct.stokFisik}, Reservasi: {selectedProduct.stokReservasi})
                      </span>
                    </div>
                  )}

                  {/* Quantity and Price Inputs */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Jumlah</label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateItemQty(idx, -1)}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 flex items-center justify-center text-sm"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={cartItem.kuantitas}
                          onChange={(e) =>
                            setCart((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, kuantitas: Math.max(1, parseInt(e.target.value) || 1) } : it
                              )
                            )
                          }
                          className="w-14 text-center text-xs font-bold font-mono py-1.5 border border-slate-300 rounded-lg bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => updateItemQty(idx, 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 flex items-center justify-center text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">
                        Harga Kesepakatan (Rp)
                      </label>
                      <input
                        type="number"
                        step="1000"
                        value={cartItem.hargaSatuan}
                        onChange={(e) => updateItemPrice(idx, parseInt(e.target.value) || 0)}
                        className="w-full text-xs font-bold font-mono p-2 border border-slate-300 rounded-lg bg-white text-right"
                      />
                    </div>
                  </div>

                  {/* Row Subtotal */}
                  <div className="flex justify-between items-center text-xs font-semibold pt-2 text-slate-700">
                    <span className="text-[11px] text-slate-400">Subtotal Item:</span>
                    <span className="font-mono text-slate-900">
                      {formatRupiah(cartItem.kuantitas * cartItem.hargaSatuan)}
                    </span>
                  </div>

                  {isOverStock && (
                    <div className="mt-2 text-[11px] text-rose-700 font-bold bg-rose-100 p-2 rounded-lg flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Kuantitas melebihi stok tersedia ({selectedProduct.stokTersedia} pcs)!</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Total Bruto Banner */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 text-white shadow-xs font-mono">
          <span className="text-xs uppercase font-sans text-slate-300 font-bold">Total Transaksi:</span>
          <span className="text-xl font-bold text-emerald-400">{formatRupiah(totalBruto)}</span>
        </div>

        {/* Buyer Information Section */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
            Data Pembeli {jenisBayar === 'DP' ? <span className="text-rose-600 font-bold">* (Wajib untuk DP)</span> : <span className="text-slate-400 font-normal">(Opsional jika Tunai Lunas)</span>}
          </label>

          {/* Quick select from Master Pembeli */}
          <div>
            <select
              value={selectedBuyerId}
              onChange={(e) => {
                setSelectedBuyerId(e.target.value);
                if (e.target.value) {
                  const b = pembeli.find((p) => p.id === e.target.value);
                  if (b) {
                    setCustomBuyerName(b.nama);
                    setCustomBuyerPhone(b.telepon);
                  }
                } else {
                  setCustomBuyerName('');
                  setCustomBuyerPhone('');
                }
              }}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-amora-500"
            >
              <option value="">-- Pilih dari Master Pembeli atau Isi Manual di Bawah --</option>
              {pembeli.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama} • {b.telepon} ({b.alamat || 'Kudus'})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                placeholder="Nama Pembeli (mis: Ani Suryani)"
                value={customBuyerName}
                onChange={(e) => setCustomBuyerName(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-amora-500"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="No. WhatsApp / HP (mis: 0812-xxxx)"
                value={customBuyerPhone}
                onChange={(e) => setCustomBuyerPhone(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-amora-500"
              />
            </div>
          </div>
        </div>

        {/* Payment Configuration */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
            Skema Pembayaran
          </label>

          {/* Payment Type: Lunas Langsung vs DP */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setJenisBayar('Lunas Langsung')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                jenisBayar === 'Lunas Langsung'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-2xs ring-2 ring-emerald-200'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-0.5" />
              <span>Lunas Langsung</span>
              <span className="text-[10px] text-slate-400 font-normal">Serah terima di tempat</span>
            </button>

            <button
              type="button"
              onClick={() => setJenisBayar('DP')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                jenisBayar === 'DP'
                  ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-2xs ring-2 ring-amber-200'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CreditCard className="w-5 h-5 text-amber-600 mb-0.5" />
              <span>Uang Muka (DP)</span>
              <span className="text-[10px] text-slate-400 font-normal">Keep stok reservasi</span>
            </button>
          </div>

          {/* If DP selected: DP input & balance */}
          {jenisBayar === 'DP' && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-900">Nominal DP Diterima:</span>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-xs text-slate-500">Rp</span>
                  <input
                    type="number"
                    step="5000"
                    value={nominalDP}
                    onChange={(e) => setNominalDP(parseInt(e.target.value) || 0)}
                    className="w-28 font-mono font-bold text-xs p-1.5 border border-amber-300 rounded-lg bg-white text-right focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-amber-200/60">
                <span className="text-slate-600 font-medium">Sisa Pelunasan:</span>
                <span className="font-mono font-bold text-rose-700">{formatRupiah(sisaBayar)}</span>
              </div>

              <p className="text-[10px] text-amber-800 leading-relaxed flex items-start gap-1">
                <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Aturan Stok:</strong> Barang akan masuk ke <strong>Stok Reservasi</strong> dan tidak
                  dapat dijual ke pembeli lain. Stok fisik baru berkurang saat pelunasan dan penyerahan barang.
                </span>
              </p>
            </div>
          )}

          {/* Payment Method: Tunai, Transfer, QRIS */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5">Metode Bayar</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Tunai', 'Transfer', 'QRIS'] as MetodePembayaran[]).map((metode) => (
                <button
                  key={metode}
                  type="button"
                  onClick={() => setMetodeBayar(metode)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    metodeBayar === metode
                      ? 'bg-amora-600 text-white border-amora-600 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {metode === 'Tunai' ? (
                    <Banknote className="w-3.5 h-3.5" />
                  ) : metode === 'Transfer' ? (
                    <Building2 className="w-3.5 h-3.5" />
                  ) : (
                    <QrCode className="w-3.5 h-3.5" />
                  )}
                  <span>{metode}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>SIMPAN SIMULASI TRANSAKSI COD</span>
          </button>
          <p className="text-center text-[10px] text-slate-400 mt-2 font-medium flex items-center justify-center gap-1">
            <AlertCircle className="w-3 h-3 text-slate-400" />
            <span>Perubahan hanya berlaku pada sesi prototype in-memory ini.</span>
          </p>
        </div>
      </form>

      {/* Success Receipt Modal */}
      <ReceiptModal penjualan={savedPenjualan} onClose={() => setSavedTrxId(null)} />
    </div>
  );
};
