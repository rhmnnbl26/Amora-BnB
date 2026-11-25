import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KPICard } from '../components/common/KPICard';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatRupiah, formatTanggal, hitungUmurHari } from '../utils/format';
import { ReceiptModal } from '../components/common/ReceiptModal';
import { Penjualan } from '../types';
import {
  Banknote,
  CreditCard,
  Clock,
  AlertTriangle,
  Calendar,
  Store,
  ShoppingBag,
  TrendingUp,
  ArrowRight,
  Receipt,
  FileText,
  CheckCircle2,
} from 'lucide-react';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { currentUser, penjualan, modelTas, pembayaran, pengeluaran } = useApp();
  const [selectedTrx, setSelectedTrx] = useState<Penjualan | null>(null);

  // Metrics calculation from in-memory state
  const nonBatalSales = penjualan.filter((p) => p.statusPenjualan !== 'Batal');
  const totalPenjualanBruto = nonBatalSales.reduce((s, p) => s + p.totalBruto, 0);
  const totalTrxCount = nonBatalSales.length;

  const dpAktif = penjualan.filter((p) => p.statusPenjualan === 'DP' && p.sisaPembayaran > 0);
  const totalSisaDP = dpAktif.reduce((s, p) => s + p.sisaPembayaran, 0);

  const shopeeBelumCair = penjualan.filter(
    (p) => p.saluran === 'Shopee' && p.statusPenjualan !== 'Batal' && p.statusPencairan === 'Belum Cair'
  );
  const totalShopeeBelumCair = shopeeBelumCair.reduce((s, p) => s + p.totalBruto, 0);

  const lowStockItems = modelTas.filter((m) => m.stokTersedia <= m.stokMinimum);

  // Laba rugi mini summary for Owner (strictly following delivery recognition PRD 9.4)
  const deliveredSales = nonBatalSales.filter((p) => p.statusPenyerahan === 'Diserahkan');
  const deliveredRevenue = deliveredSales.reduce((s, p) => s + p.totalBruto, 0);
  const deliveredHPP = deliveredSales.reduce(
    (sum, p) => sum + p.items.reduce((itemSum, item) => itemSum + item.kuantitas * item.hppTercatat, 0),
    0
  );
  const grossProfit = deliveredRevenue - deliveredHPP;
  const potonganShopee = deliveredSales.reduce((s, p) => s + p.biayaAdminShopee + p.biayaPlatformShopee, 0);
  const estPacking = deliveredSales.reduce((s, p) => s + p.estimasiBiayaPacking, 0);
  const nonPackingExpenses = pengeluaran
    .filter((e) => !e.isBahanPackingMemo)
    .reduce((s, e) => s + e.nominal, 0);
  const netProfit = grossProfit - (potonganShopee + estPacking + nonPackingExpenses);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Quick Shortcuts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amora-900 via-amora-800 to-indigo-900 rounded-3xl p-6 text-white shadow-lg">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amora-200 text-xs font-semibold backdrop-blur-xs mb-3 border border-white/10">
            <Calendar className="w-3.5 h-3.5" />
            <span>Periode Data Uji: 1–14 Oktober 2026</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            Selamat Datang, {currentUser.name}!
          </h1>
          <p className="text-xs sm:text-sm text-amora-200 mt-1">
            Anda masuk sebagai <strong className="text-white underline">{currentUser.role}</strong>. Sistem siap
            mensimulasikan pencatatan COD, DP, persediaan, dan laporan.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(currentUser.role === 'Owner' || currentUser.role === 'Karyawan') && (
            <button
              onClick={() => setActiveTab('form-cod')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-amora-900 hover:bg-amora-50 font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Store className="w-4 h-4 text-amora-900" />
              <span>Tambah COD</span>
            </button>
          )}
          {(currentUser.role === 'Owner' || currentUser.role === 'Karyawan') && (
            <button
              onClick={() => setActiveTab('form-shopee')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amora-700/80 hover:bg-amora-600 text-white font-bold text-xs border border-white/20 transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-white" />
              <span>Tambah Shopee</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('dp-pelunasan')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amora-700/80 hover:bg-amora-600 text-white font-bold text-xs border border-white/20 transition-all active:scale-95 cursor-pointer"
          >
            <CreditCard className="w-4 h-4 text-white" />
            <span>DP & Pelunasan</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KPICard
          title="Total Penjualan"
          value={formatRupiah(totalPenjualanBruto)}
          subtitle={`${totalTrxCount} transaksi (COD & Shopee)`}
          icon={<Banknote className="w-5 h-5 text-emerald-600" />}
          badge="Q-11"
          badgeColor="green"
          onClick={() => setActiveTab('daftar-penjualan')}
        />
        <KPICard
          title="DP Belum Lunas"
          value={formatRupiah(totalSisaDP)}
          subtitle={`${dpAktif.length} transaksi DP belum lunas`}
          icon={<CreditCard className="w-5 h-5 text-indigo-600" />}
          badge="Q-03"
          badgeColor="amber"
          onClick={() => setActiveTab('dp-pelunasan')}
        />
        <KPICard
          title="Shopee Belum Cair"
          value={formatRupiah(totalShopeeBelumCair)}
          subtitle={`${shopeeBelumCair.length} pesanan Shopee tertunda`}
          icon={<Clock className="w-5 h-5 text-blue-600" />}
          badge="Q-02"
          badgeColor="blue"
          onClick={() => setActiveTab('daftar-penjualan')}
        />
        <KPICard
          title="Stok Menipis / Habis"
          value={`${lowStockItems.length} Model`}
          subtitle="Tersedia ≤ Stok Minimum"
          icon={<AlertTriangle className="w-5 h-5 text-amber-600" />}
          badge="Q-04"
          badgeColor={lowStockItems.length > 0 ? 'red' : 'green'}
          onClick={() => setActiveTab('produk-stok')}
        />
      </div>

      {/* Owner-Specific Financial KPI Row */}
      {currentUser.role === 'Owner' && (
        <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white rounded-2xl p-5 border border-emerald-200/80 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
                Ringkasan Keuangan Owner (Q-14 WS11)
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                Dihitung berdasarkan transaksi yang barangnya telah <strong>diserahkan</strong> (Moving Average HPP).
              </p>
            </div>
            <button
              onClick={() => setActiveTab('laporan')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              Lihat Laporan Lengkap <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs">
            <div>
              <div className="text-slate-400 font-medium">Pendapatan Diakui:</div>
              <div className="text-base font-bold text-slate-900 mt-0.5">{formatRupiah(deliveredRevenue)}</div>
            </div>
            <div>
              <div className="text-slate-400 font-medium">HPP Moving Average:</div>
              <div className="text-base font-bold text-slate-700 mt-0.5">{formatRupiah(deliveredHPP)}</div>
            </div>
            <div>
              <div className="text-slate-400 font-medium">Laba Kotor:</div>
              <div className="text-base font-bold text-emerald-700 mt-0.5">{formatRupiah(grossProfit)}</div>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-emerald-200 shadow-2xs">
              <div className="text-emerald-800 font-bold">Laba Bersih Estimasi:</div>
              <div className="text-lg font-black text-emerald-700 font-mono mt-0.5">{formatRupiah(netProfit)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid: Recent Sales & Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Transaksi Terbaru */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amora-50 text-amora-700 flex items-center justify-center shrink-0">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Transaksi Penjualan Terbaru</h2>
                <p className="text-xs text-slate-400">Klik baris untuk melihat preview bukti transaksi</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('daftar-penjualan')}
              className="text-xs font-semibold text-amora-600 hover:text-amora-800 flex items-center gap-1 cursor-pointer"
            >
              Semua Transaksi <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                  <th className="pb-2.5 pl-2">No. Trx</th>
                  <th className="pb-2.5">Waktu</th>
                  <th className="pb-2.5">Saluran</th>
                  <th className="pb-2.5">Pembeli</th>
                  <th className="pb-2.5 text-right">Total</th>
                  <th className="pb-2.5 text-center">Status</th>
                  <th className="pb-2.5 text-center pr-2">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {penjualan.slice(0, 6).map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedTrx(item)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="py-3 pl-2 font-mono font-bold text-slate-900 group-hover:text-amora-600">
                      {item.nomorTransaksi}
                    </td>
                    <td className="py-3 text-slate-500">{formatTanggal(item.tanggal)}</td>
                    <td className="py-3">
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
                    <td className="py-3 text-slate-700 truncate max-w-[120px]">
                      {item.pembeliNama || '-'}
                    </td>
                    <td className="py-3 text-right font-mono font-semibold text-slate-900">
                      {formatRupiah(item.totalBruto)}
                    </td>
                    <td className="py-3 text-center">
                      <StatusBadge type="penjualan" status={item.statusPenjualan} />
                    </td>
                    <td className="py-3 text-center pr-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTrx(item);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amora-100 text-slate-600 hover:text-amora-700 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Nota</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Warnings & DP Follow-up */}
        <div className="space-y-6">
          {/* Stok Menipis Widget (Q-04) */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Stok Perlu Perhatian
              </h2>
              <button
                onClick={() => setActiveTab('produk-stok')}
                className="text-[11px] font-semibold text-amora-600 hover:text-amora-800 flex items-center gap-0.5 cursor-pointer"
              >
                Detail <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2">
              {lowStockItems.length === 0 ? (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Semua stok tersedia di atas batas minimum.
                </div>
              ) : (
                lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{item.nama}</div>
                      <div className="text-[10px] text-slate-400">
                        Warna: {item.warna} • Min: {item.stokMinimum}
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.stokTersedia === 0
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        Tersedia: {item.stokTersedia}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* DP Perlu Tindak Lanjut (Q-03) */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-indigo-500" />
                DP Belum Lunas
              </h2>
              <button
                onClick={() => setActiveTab('dp-pelunasan')}
                className="text-[11px] font-semibold text-amora-600 hover:text-amora-800 flex items-center gap-0.5 cursor-pointer"
              >
                Kelola <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2">
              {dpAktif.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-400">
                  Tidak ada transaksi DP yang menunggu pelunasan.
                </div>
              ) : (
                dpAktif.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/70 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{item.pembeliNama}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                        {hitungUmurHari(item.tanggal)} hari lalu
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      Keep: {item.items.map((i) => `${i.modelNama} (${i.kuantitas})`).join(', ')}
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-amber-100 text-[11px]">
                      <span className="text-slate-500">Sisa Tagihan:</span>
                      <span className="font-bold font-mono text-rose-700">
                        {formatRupiah(item.sisaPembayaran)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal Preview */}
      <ReceiptModal penjualan={selectedTrx} onClose={() => setSelectedTrx(null)} />
    </div>
  );
};
