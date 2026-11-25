import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Penjualan, SaluranPenjualan, StatusPenjualan, StatusPenyerahan, StatusPencairanShopee } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatRupiah, formatTanggal } from '../utils/format';
import { ReceiptModal } from '../components/common/ReceiptModal';
import { CancelModal } from '../components/common/CancelModal';
import {
  Receipt,
  Search,
  Filter,
  Clock,
  RotateCcw,
  X,
  SearchX,
  FileText,
  Ban,
} from 'lucide-react';

export const DaftarPenjualan: React.FC = () => {
  const { penjualan, currentUser, updateStatusPencairanShopee } = useApp();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSaluran, setFilterSaluran] = useState<string>('Semua');
  const [filterStatus, setFilterStatus] = useState<string>('Semua');
  const [filterPenyerahan, setFilterPenyerahan] = useState<string>('Semua');
  const [filterPencairan, setFilterPencairan] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'terlama' | 'terbesar' | 'terkecil'>('terbaru');

  // Modals
  const [receiptTrx, setReceiptTrx] = useState<Penjualan | null>(null);
  const [cancelTrx, setCancelTrx] = useState<Penjualan | null>(null);

  // Quick Preset Handlers (for WS11 questions validation)
  const applyPresetQ01 = () => {
    setFilterSaluran('COD');
    setFilterStatus('Semua');
    setFilterPenyerahan('Semua');
    setFilterPencairan('Semua');
    setSortBy('terbaru');
    setSearchTerm('');
  };

  const applyPresetQ02 = () => {
    setFilterSaluran('Shopee');
    setFilterPencairan('Belum Cair');
    setFilterStatus('Semua');
    setFilterPenyerahan('Semua');
    setSortBy('terbaru');
    setSearchTerm('');
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterSaluran('Semua');
    setFilterStatus('Semua');
    setFilterPenyerahan('Semua');
    setFilterPencairan('Semua');
    setSortBy('terbaru');
  };

  // Filter & Sort logic
  const filteredPenjualan = useMemo(() => {
    return penjualan
      .filter((p) => {
        // Search term
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const matchNo = p.nomorTransaksi.toLowerCase().includes(q);
          const matchShopee = p.nomorPesananShopee?.toLowerCase().includes(q) || false;
          const matchBuyer = p.pembeliNama?.toLowerCase().includes(q) || false;
          const matchItem = p.items.some((i) => i.modelNama.toLowerCase().includes(q));
          if (!matchNo && !matchShopee && !matchBuyer && !matchItem) return false;
        }

        // Saluran
        if (filterSaluran !== 'Semua' && p.saluran !== filterSaluran) return false;

        // Status Penjualan
        if (filterStatus !== 'Semua' && p.statusPenjualan !== filterStatus) return false;

        // Status Penyerahan
        if (filterPenyerahan !== 'Semua' && p.statusPenyerahan !== filterPenyerahan) return false;

        // Status Pencairan
        if (filterPencairan !== 'Semua') {
          if (p.saluran !== 'Shopee') return false;
          if (p.statusPencairan !== filterPencairan) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'terbaru') return b.tanggal.localeCompare(a.tanggal);
        if (sortBy === 'terlama') return a.tanggal.localeCompare(b.tanggal);
        if (sortBy === 'terbesar') return b.totalBruto - a.totalBruto;
        if (sortBy === 'terkecil') return a.totalBruto - b.totalBruto;
        return 0;
      });
  }, [penjualan, searchTerm, filterSaluran, filterStatus, filterPenyerahan, filterPencairan, sortBy]);

  const totalFilteredValue = filteredPenjualan
    .filter((p) => p.statusPenjualan !== 'Batal')
    .reduce((s, p) => s + p.totalBruto, 0);

  return (
    <div className="space-y-5 pb-12">
      {/* Page Title & WS11 Presets */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amora-50 text-amora-700 flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Daftar Transaksi Penjualan
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar lengkap transaksi COD dan Shopee beserta status pembayaran, penyerahan, dan pencairan.
            </p>
          </div>
        </div>

        {/* WS11 Presets Shortcut Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400">Preset WS11:</span>
          <button
            onClick={applyPresetQ01}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
            title="Q-01: Penjualan COD tanggal 1–7 Oktober urutan terbaru"
          >
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            <span>Q-01: COD Terbaru</span>
          </button>
          <button
            onClick={applyPresetQ02}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
            title="Q-02: Pesanan Shopee yang dananya belum cair"
          >
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>Q-02: Shopee Belum Cair</span>
          </button>
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nomor transaksi (PJ-...), no. pesanan Shopee, nama pembeli, atau model tas..."
            className="w-full pl-10 pr-10 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amora-500 focus:border-amora-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Selects Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1">Saluran</label>
            <select
              value={filterSaluran}
              onChange={(e) => setFilterSaluran(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-medium focus:outline-none focus:ring-1 focus:ring-amora-500"
            >
              <option value="Semua">Semua Saluran</option>
              <option value="COD">COD</option>
              <option value="Shopee">Shopee</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1">Status Bayar</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-medium focus:outline-none focus:ring-1 focus:ring-amora-500"
            >
              <option value="Semua">Semua Status</option>
              <option value="Lunas">Lunas</option>
              <option value="DP">DP (Keep)</option>
              <option value="Batal">Batal</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1">Penyerahan</label>
            <select
              value={filterPenyerahan}
              onChange={(e) => setFilterPenyerahan(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-medium focus:outline-none focus:ring-1 focus:ring-amora-500"
            >
              <option value="Semua">Semua Penyerahan</option>
              <option value="Diserahkan">Diserahkan</option>
              <option value="Belum Diserahkan">Belum Diserahkan</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1">Pencairan Shopee</label>
            <select
              value={filterPencairan}
              onChange={(e) => setFilterPencairan(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-medium focus:outline-none focus:ring-1 focus:ring-amora-500"
            >
              <option value="Semua">Semua Status Cair</option>
              <option value="Belum Cair">Belum Cair</option>
              <option value="Sudah Cair">Sudah Cair</option>
              <option value="Sudah Ditarik">Sudah Ditarik</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1">Urutan</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-medium focus:outline-none focus:ring-1 focus:ring-amora-500"
            >
              <option value="terbaru">Tanggal Terbaru</option>
              <option value="terlama">Tanggal Terlama</option>
              <option value="terbesar">Nilai Terbesar</option>
              <option value="terkecil">Nilai Terkecil</option>
            </select>
          </div>
        </div>
      </div>

      {/* Result Meta Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div>
          Menampilkan <strong>{filteredPenjualan.length}</strong> transaksi
          {filteredPenjualan.length !== penjualan.length && ' (terfilter)'}
        </div>
        <div className="font-mono">
          Total Nilai (Aktif): <strong className="text-slate-900">{formatRupiah(totalFilteredValue)}</strong>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-3">No. Trx</th>
                <th className="py-3 px-2">Tanggal</th>
                <th className="py-3 px-2">Saluran</th>
                <th className="py-3 px-3">Pembeli / Pesanan</th>
                <th className="py-3 px-2">Item</th>
                <th className="py-3 px-2 text-right">Total Bruto</th>
                <th className="py-3 px-2 text-center">Pembayaran</th>
                <th className="py-3 px-2 text-center">Penyerahan</th>
                <th className="py-3 px-2 text-center">Pencairan</th>
                <th className="py-3 px-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPenjualan.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <SearchX className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium">Tidak ada transaksi yang sesuai dengan filter.</p>
                    <button
                      onClick={resetFilters}
                      className="mt-2 text-amora-600 hover:underline font-semibold cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  </td>
                </tr>
              ) : (
                filteredPenjualan.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    onClick={() => setReceiptTrx(item)}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 group-hover:text-amora-600 whitespace-nowrap">
                      {item.nomorTransaksi}
                    </td>
                    <td className="py-3 px-2 text-slate-500 whitespace-nowrap">
                      {formatTanggal(item.tanggal)}
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.saluran === 'Shopee'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.saluran}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-800">
                      <div className="font-semibold truncate max-w-[130px]">
                        {item.pembeliNama || '-'}
                      </div>
                      {item.nomorPesananShopee && (
                        <div className="text-[10px] font-mono text-slate-400 truncate max-w-[130px]">
                          {item.nomorPesananShopee}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2 text-slate-600">
                      <div className="truncate max-w-[140px]" title={item.items.map((i) => `${i.modelNama} (${i.kuantitas})`).join(', ')}>
                        {item.items.length === 1
                          ? `${item.items[0].modelNama} (${item.items[0].kuantitas})`
                          : `${item.items.length} macam model tas`}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.totalBruto)}
                    </td>
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <StatusBadge type="penjualan" status={item.statusPenjualan} />
                    </td>
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <StatusBadge type="penyerahan" status={item.statusPenyerahan} />
                    </td>
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      {item.saluran === 'Shopee' ? (
                        currentUser.role !== 'Karyawan' && item.statusPenjualan !== 'Batal' ? (
                          <select
                            value={item.statusPencairan || 'Belum Cair'}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateStatusPencairanShopee(item.id, e.target.value as StatusPencairanShopee)
                            }
                            className="text-[10px] font-semibold bg-blue-50 border border-blue-200 rounded px-1.5 py-0.5 text-blue-900 focus:outline-none cursor-pointer"
                          >
                            <option value="Belum Cair">Belum Cair</option>
                            <option value="Sudah Cair">Sudah Cair</option>
                            <option value="Sudah Ditarik">Sudah Ditarik</option>
                          </select>
                        ) : (
                          <StatusBadge type="pencairan" status={item.statusPencairan || 'Belum Cair'} />
                        )
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setReceiptTrx(item)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-amora-100 text-slate-700 hover:text-amora-700 text-[10px] font-semibold transition-colors cursor-pointer"
                          title="Lihat Bukti Transaksi"
                        >
                          <FileText className="w-3 h-3 text-slate-500" />
                          <span>Nota</span>
                        </button>
                        {currentUser.role === 'Owner' && item.statusPenjualan !== 'Batal' && (
                          <button
                            onClick={() => setCancelTrx(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-semibold transition-colors cursor-pointer"
                            title="Batalkan Transaksi (Owner Only)"
                          >
                            <Ban className="w-3 h-3 text-rose-600" />
                            <span>Batal</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <ReceiptModal penjualan={receiptTrx} onClose={() => setReceiptTrx(null)} />
      <CancelModal penjualan={cancelTrx} onClose={() => setCancelTrx(null)} />
    </div>
  );
};
