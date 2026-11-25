import React, { useState } from 'react';
import { Penjualan } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/format';
import { AlertTriangle, Lock, AlertOctagon } from 'lucide-react';

interface CancelModalProps {
  penjualan: Penjualan | null;
  onClose: () => void;
}

export const CancelModal: React.FC<CancelModalProps> = ({ penjualan, onClose }) => {
  const { batalkanTransaksi, currentUser } = useApp();
  const [alasan, setAlasan] = useState('');
  const [loading, setLoading] = useState(false);

  if (!penjualan) return null;

  const handleConfirm = () => {
    if (!alasan.trim()) {
      alert('Mohon masukkan alasan pembatalan transaksi!');
      return;
    }
    setLoading(true);
    batalkanTransaksi(penjualan.id, alasan.trim());
    setLoading(false);
    onClose();
  };

  const isOwner = currentUser.role === 'Owner';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95">
        {/* Header */}
        <div className="p-5 border-b border-rose-100 bg-rose-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Batalkan Transaksi?</h3>
              <p className="text-xs text-slate-600">
                {penjualan.nomorTransaksi} • {penjualan.saluran} • {formatRupiah(penjualan.totalBruto)}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs text-slate-700">
          {!isOwner ? (
            <div className="p-3 bg-amber-50 text-amber-800 rounded-xl border border-amber-200 font-medium flex items-start gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Akses Ditolak:</strong> Hanya pengguna dengan peran <strong>Owner (Nova)</strong> yang
                diizinkan membatalkan transaksi.
              </div>
            </div>
          ) : (
            <>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-semibold text-slate-800">Dampak Pembatalan:</div>
                <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                  <li>
                    Status transaksi berubah menjadi <span className="font-bold text-rose-600">Batal</span>.
                  </li>
                  {penjualan.statusPenyerahan === 'Diserahkan' ? (
                    <li>
                      Stok fisik dikembalikan sebanyak{' '}
                      <strong>{penjualan.items.reduce((s, i) => s + i.kuantitas, 0)} unit</strong> barang.
                    </li>
                  ) : (
                    <li>
                      Alokasi stok reservasi (DP) dilepas, stok kembali tersedia untuk umum.
                    </li>
                  )}
                  <li>Catatan jejak pembayaran tetap dipertahankan untuk audit trail.</li>
                  <li className="text-amber-700">
                    <em>Catatan:</em> Pengembalian dana belum didukung oleh skema WS11.
                  </li>
                </ul>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Alasan Pembatalan <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  placeholder="Contoh: Pembeli membatalkan pesanan di tempat / salah input transaksi"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                ></textarea>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-100 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            Kembali
          </button>
          {isOwner && (
            <button
              onClick={handleConfirm}
              disabled={loading || !alasan.trim()}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              Konfirmasi Pembatalan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
