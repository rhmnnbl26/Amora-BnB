import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Penjualan, MetodePembayaran } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatRupiah, formatTanggal, hitungUmurHari } from '../utils/format';
import { ReceiptModal } from '../components/common/ReceiptModal';
import {
  CreditCard,
  FileText,
  Phone,
  Banknote,
  PackageCheck,
  Plus,
  X,
} from 'lucide-react';

export const DPPelunasan: React.FC = () => {
  const { penjualan, pembayaran, tambahPembayaranDP, tandaiBarangDiserahkan } = useApp();

  // All DP transactions (both ongoing and completed)
  const dpTransactions = penjualan.filter(
    (p) => p.saluran === 'COD' && (p.statusPenjualan === 'DP' || p.items.length > 0)
  );

  // Active DP (those where sisaPembayaran > 0 or not yet delivered)
  const [activeTrxId, setActiveTrxId] = useState<string>(
    penjualan.find((p) => p.statusPenjualan === 'DP' && p.sisaPembayaran > 0)?.id || penjualan[0]?.id || ''
  );

  // Payment Modal
  const [showPayModal, setShowPayModal] = useState(false);
  const [payNominal, setPayNominal] = useState<number>(0);
  const [payMetode, setPayMetode] = useState<MetodePembayaran>('Tunai');
  const [payCatatan, setPayCatatan] = useState('');

  // Receipt Modal
  const [receiptTrx, setReceiptTrx] = useState<Penjualan | null>(null);

  const selectedTrx = penjualan.find((p) => p.id === activeTrxId) || null;
  const trxPayments = selectedTrx ? pembayaran.filter((pay) => pay.penjualanId === selectedTrx.id) : [];

  const handleOpenPayModal = () => {
    if (!selectedTrx) return;
    setPayNominal(selectedTrx.sisaPembayaran);
    setPayCatatan(`Pelunasan pesanan ${selectedTrx.nomorTransaksi}`);
    setShowPayModal(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrx) return;
    if (payNominal <= 0 || payNominal > selectedTrx.sisaPembayaran) {
      alert(`Nominal harus di antara Rp 1 s/d Rp ${selectedTrx.sisaPembayaran.toLocaleString('id-ID')}`);
      return;
    }

    tambahPembayaranDP({
      penjualanId: selectedTrx.id,
      nominal: payNominal,
      metode: payMetode,
      catatan: payCatatan,
    });
    setShowPayModal(false);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              DP, Pelunasan & Serah Terima
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Kelola uang muka (DP), sisa tagihan (Q-09), pelepasan stok reservasi, dan serah terima barang (Q-03).
            </p>
          </div>
        </div>
      </div>

      {/* Grid: List of DP & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List of DP Transactions (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Daftar Pesanan DP ({dpTransactions.filter((p) => p.statusPenjualan === 'DP').length} Aktif)
            </h2>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
              Q-03 & Q-09
            </span>
          </div>

          <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1">
            {dpTransactions.map((trx) => {
              const isSelected = trx.id === activeTrxId;
              const umur = hitungUmurHari(trx.tanggal);

              return (
                <div
                  key={trx.id}
                  onClick={() => setActiveTrxId(trx.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amora-50/70 border-amora-400 ring-2 ring-amora-200 shadow-xs'
                      : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono font-bold text-xs text-slate-900">{trx.nomorTransaksi}</span>
                    <span className="text-[10px] text-slate-400">{umur} hari lalu</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-slate-800">{trx.pembeliNama}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {trx.items.map((i) => `${i.modelNama} x${i.kuantitas}`).join(', ')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400">Sisa Pelunasan:</div>
                      <div
                        className={`font-mono text-xs font-bold ${
                          trx.sisaPembayaran > 0 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {formatRupiah(trx.sisaPembayaran)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50">
                    <StatusBadge type="penjualan" status={trx.statusPenjualan} />
                    <StatusBadge type="penyerahan" status={trx.statusPenyerahan} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Transaction Detail & Actions (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6">
          {!selectedTrx ? (
            <div className="py-20 text-center text-slate-400 text-xs">
              Pilih transaksi di sisi kiri untuk melihat detail pembayaran dan penyerahan.
            </div>
          ) : (
            <>
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-base text-slate-900">
                      {selectedTrx.nomorTransaksi}
                    </span>
                    <StatusBadge type="penjualan" status={selectedTrx.statusPenjualan} />
                    <StatusBadge type="penyerahan" status={selectedTrx.statusPenyerahan} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Tanggal: {selectedTrx.tanggal} • Saluran: COD
                  </div>
                </div>

                <button
                  onClick={() => setReceiptTrx(selectedTrx)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-auto transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Preview Nota</span>
                </button>
              </div>

              {/* Buyer & Keep Item Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Data Pembeli (Pemesanan DP)
                  </div>
                  <div className="font-bold text-slate-900 text-sm">{selectedTrx.pembeliNama}</div>
                  <div className="text-slate-600 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedTrx.pembeliTelepon || '0812-xxxx-xxxx'}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Ringkasan Tagihan (Q-09)
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Transaksi:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatRupiah(selectedTrx.totalBruto)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Terbayar:</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {formatRupiah(selectedTrx.totalTerbayar)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 font-bold">
                    <span className="text-rose-800">Sisa Pembayaran:</span>
                    <span className="font-mono text-rose-700">
                      {formatRupiah(selectedTrx.sisaPembayaran)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Reserved Item List */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Barang yang di-keep (Stok Reservasi)
                </div>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Model Tas</th>
                        <th className="py-2.5 px-2">Warna</th>
                        <th className="py-2.5 px-2 text-center">Qty Keep</th>
                        <th className="py-2.5 px-2 text-right">Harga</th>
                        <th className="py-2.5 px-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedTrx.items.map((it, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-semibold text-slate-800">{it.modelNama}</td>
                          <td className="py-2.5 px-2 text-slate-500">{it.warna}</td>
                          <td className="py-2.5 px-2 text-center font-bold text-amber-700">
                            {it.kuantitas} unit
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                            {formatRupiah(it.hargaSatuan)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {formatRupiah(it.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Chronological Payment History */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Riwayat Pembayaran Kronologis ({trxPayments.length})
                  </div>
                </div>

                <div className="space-y-2">
                  {trxPayments.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
                      Belum ada catatan pembayaran.
                    </div>
                  ) : (
                    trxPayments.map((pay) => (
                      <div
                        key={pay.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                            <Banknote className="w-4 h-4 text-emerald-700" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">
                              {pay.jenis} — {pay.metode}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {formatTanggal(pay.tanggal)} • {pay.catatan || '-'}
                            </div>
                          </div>
                        </div>
                        <div className="font-mono font-bold text-sm text-emerald-700">
                          +{formatRupiah(pay.nominal)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                  {selectedTrx.statusPenyerahan === 'Diserahkan' ? (
                    <span className="text-teal-700 font-semibold">
                      ✓ Barang telah diserahkan. Pendapatan & HPP sudah tercatat di Laba Rugi.
                    </span>
                  ) : (
                    <span>
                      Barang masih direservasi. Lakukan pelunasan lalu tandai serah terima barang.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {selectedTrx.sisaPembayaran > 0 && (
                    <button
                      onClick={handleOpenPayModal}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs active:scale-95 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Pembayaran</span>
                    </button>
                  )}

                  {selectedTrx.statusPenyerahan === 'Belum Diserahkan' && (
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Konfirmasi serah terima barang untuk transaksi ${selectedTrx.nomorTransaksi}? Stok fisik akan dikurangi dan reservasi dilepas.`
                          )
                        ) {
                          tandaiBarangDiserahkan(selectedTrx.id);
                        }
                      }}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs active:scale-95 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>Tandai Barang Diserahkan</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Tambah Pembayaran */}
      {showPayModal && selectedTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-700" />
                <span className="font-bold text-slate-800 text-sm">Tambah Pembayaran</span>
              </div>
              <button
                onClick={() => setShowPayModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Pesanan</div>
                <div className="font-bold text-slate-900">
                  {selectedTrx.nomorTransaksi} • {selectedTrx.pembeliNama}
                </div>
                <div className="flex justify-between pt-1 text-slate-600">
                  <span>Sisa Pelunasan:</span>
                  <span className="font-mono font-bold text-rose-700">
                    {formatRupiah(selectedTrx.sisaPembayaran)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nominal Pembayaran (Rp)</label>
                <input
                  type="number"
                  step="5000"
                  max={selectedTrx.sisaPembayaran}
                  value={payNominal}
                  onChange={(e) => setPayNominal(parseInt(e.target.value) || 0)}
                  className="w-full p-2.5 font-mono font-bold text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Metode Bayar</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tunai', 'Transfer', 'QRIS'] as MetodePembayaran[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPayMetode(m)}
                      className={`py-2 rounded-xl border text-xs font-bold ${
                        payMetode === m
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Catatan</label>
                <input
                  type="text"
                  value={payCatatan}
                  onChange={(e) => setPayCatatan(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
                >
                  Simpan Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      <ReceiptModal penjualan={receiptTrx} onClose={() => setReceiptTrx(null)} />
    </div>
  );
};
