import React from 'react';
import { Penjualan } from '../../types';
import { formatRupiah, formatTanggal } from '../../utils/format';
import { StatusBadge } from './StatusBadge';
import { Receipt, X, Printer, AlertCircle } from 'lucide-react';

interface ReceiptModalProps {
  penjualan: Penjualan | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ penjualan, onClose }) => {
  if (!penjualan) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-amora-600" />
            <span className="text-sm font-semibold text-slate-800">Bukti Transaksi Penjualan</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Receipt Paper */}
        <div className="p-6 font-mono text-xs text-slate-800 space-y-4 printable-area">
          {/* Header */}
          <div className="text-center border-b border-dashed border-slate-300 pb-3">
            <div className="text-base font-bold text-slate-900 tracking-wider">AMORA BnB</div>
            <div className="text-[11px] text-slate-500 font-sans">Koleksi Tas & Aksesoris Elegan</div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">Kudus, Jawa Tengah • 0812-3456-7890</div>
          </div>

          {/* Meta Info */}
          <div className="grid grid-cols-2 gap-y-1 text-[11px] border-b border-dashed border-slate-300 pb-3">
            <div>
              <span className="text-slate-400">No. Trx:</span>
              <div className="font-semibold text-slate-900">{penjualan.nomorTransaksi}</div>
            </div>
            <div className="text-right">
              <span className="text-slate-400">Tanggal:</span>
              <div className="font-semibold text-slate-900">{penjualan.tanggal}</div>
            </div>
            <div>
              <span className="text-slate-400">Saluran:</span>
              <div className="font-semibold text-slate-900">{penjualan.saluran}</div>
            </div>
            <div className="text-right">
              <span className="text-slate-400">Pembeli:</span>
              <div className="font-semibold text-slate-900 truncate">{penjualan.pembeliNama || '(Umum)'}</div>
            </div>
            {penjualan.nomorPesananShopee && (
              <div className="col-span-2 pt-1">
                <span className="text-slate-400">No. Pesanan Shopee:</span>
                <div className="font-semibold text-slate-900">{penjualan.nomorPesananShopee}</div>
              </div>
            )}
          </div>

          {/* Item Table */}
          <div className="border-b border-dashed border-slate-300 pb-3 space-y-2">
            <div className="flex justify-between font-bold text-[11px] text-slate-500 border-b border-slate-200 pb-1">
              <span>PRODUK</span>
              <span>TOTAL</span>
            </div>
            {penjualan.items.map((item, i) => (
              <div key={i} className="text-[11px] space-y-0.5">
                <div className="font-semibold text-slate-800">{item.modelNama}</div>
                <div className="flex justify-between text-slate-500 text-[10px]">
                  <span>
                    {item.warna} • {item.kuantitas} x {formatRupiah(item.hargaSatuan)}
                  </span>
                  <span className="font-mono text-slate-900">{formatRupiah(item.subtotal)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="space-y-1 text-[11px] border-b border-dashed border-slate-300 pb-3">
            <div className="flex justify-between">
              <span className="text-slate-500">Total Bruto:</span>
              <span className="font-bold text-slate-900">{formatRupiah(penjualan.totalBruto)}</span>
            </div>
            {penjualan.saluran === 'Shopee' && (
              <>
                <div className="flex justify-between text-slate-500">
                  <span>Biaya Admin (5%):</span>
                  <span>-{formatRupiah(penjualan.biayaAdminShopee)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Biaya Platform:</span>
                  <span>-{formatRupiah(penjualan.biayaPlatformShopee)}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-800 pt-1 border-t border-slate-100">
                  <span>Total Neto Diterima:</span>
                  <span>{formatRupiah(penjualan.totalNeto)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-slate-600 pt-1">
              <span>Total Terbayar:</span>
              <span className="font-semibold text-emerald-700">{formatRupiah(penjualan.totalTerbayar)}</span>
            </div>
            {penjualan.sisaPembayaran > 0 && (
              <div className="flex justify-between text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded">
                <span>Sisa Pelunasan:</span>
                <span>{formatRupiah(penjualan.sisaPembayaran)}</span>
              </div>
            )}
          </div>

          {/* Status Badges in Receipt */}
          <div className="flex items-center justify-between text-[11px] pt-1 font-sans">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Bayar:</span>
              <StatusBadge type="penjualan" status={penjualan.statusPenjualan} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Barang:</span>
              <StatusBadge type="penyerahan" status={penjualan.statusPenyerahan} />
            </div>
          </div>

          {/* Footer Prototype Warning */}
          <div className="text-center text-[10px] text-slate-400 font-sans pt-3 border-t border-slate-100 leading-tight">
            Terima kasih atas kunjungan Anda!<br />
            <span className="text-amber-600 font-medium inline-flex items-center gap-1 mt-0.5">
              <AlertCircle className="w-3 h-3" />
              Prototype SIA Amora BnB (Data Mock In-Memory)
            </span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Bukti
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-amora-600 hover:bg-amora-700 text-white text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
