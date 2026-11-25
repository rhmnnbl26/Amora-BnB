import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatRupiah, formatRupiahDecimal } from '../utils/format';
import {
  TrendingUp,
  Download,
  Gem,
  CalendarDays,
  Trophy,
  Banknote,
  ShoppingBag,
  Package,
  Info,
  AlertTriangle,
  AlertCircle,
  Clock,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';

export const LaporanPage: React.FC = () => {
  const { penjualan, modelTas, pembayaran, pengeluaran, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'q14' | 'q11' | 'q12' | 'q13' | 'q02' | 'q04'>('q14');

  // Filter out Batal
  const activeSales = useMemo(() => penjualan.filter((p) => p.statusPenjualan !== 'Batal'), [penjualan]);

  // Q-11: Penjualan Harian per Saluran
  const dailyReport = useMemo(() => {
    const map: {
      [date: string]: {
        tanggal: string;
        codCount: number;
        codTotal: number;
        shopeeCount: number;
        shopeeBruto: number;
        shopeePotongan: number;
        shopeeNeto: number;
        totalBruto: number;
      };
    } = {};

    activeSales.forEach((p) => {
      const dateKey = p.tanggal.split(' ')[0];
      if (!map[dateKey]) {
        map[dateKey] = {
          tanggal: dateKey,
          codCount: 0,
          codTotal: 0,
          shopeeCount: 0,
          shopeeBruto: 0,
          shopeePotongan: 0,
          shopeeNeto: 0,
          totalBruto: 0,
        };
      }

      if (p.saluran === 'COD') {
        map[dateKey].codCount += 1;
        map[dateKey].codTotal += p.totalBruto;
      } else {
        map[dateKey].shopeeCount += 1;
        map[dateKey].shopeeBruto += p.totalBruto;
        map[dateKey].shopeePotongan += p.biayaAdminShopee + p.biayaPlatformShopee;
        map[dateKey].shopeeNeto += p.totalNeto;
      }
      map[dateKey].totalBruto += p.totalBruto;
    });

    return Object.values(map).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  }, [activeSales]);

  // Q-12: Model Terlaris
  const topModels = useMemo(() => {
    const map: { [modelNama: string]: { nama: string; totalQty: number; totalNilai: number } } = {};
    activeSales.forEach((p) => {
      p.items.forEach((item) => {
        if (!map[item.modelNama]) {
          map[item.modelNama] = { nama: item.modelNama, totalQty: 0, totalNilai: 0 };
        }
        map[item.modelNama].totalQty += item.kuantitas;
        map[item.modelNama].totalNilai += item.subtotal;
      });
    });
    return Object.values(map).sort((a, b) => b.totalQty - a.totalQty);
  }, [activeSales]);

  // Q-13: Penerimaan Kas COD
  const codCashReceipts = useMemo(() => {
    const map: { [metode: string]: { metode: string; total: number; count: number } } = {
      Tunai: { metode: 'Tunai', total: 0, count: 0 },
      Transfer: { metode: 'Transfer', total: 0, count: 0 },
      QRIS: { metode: 'QRIS', total: 0, count: 0 },
    };

    pembayaran.forEach((pay) => {
      // Find associated sale
      const sale = penjualan.find((p) => p.id === pay.penjualanId);
      if (sale && sale.statusPenjualan !== 'Batal' && sale.saluran === 'COD') {
        if (map[pay.metode]) {
          map[pay.metode].total += pay.nominal;
          map[pay.metode].count += 1;
        }
      }
    });

    const dpBelumLunas = activeSales.filter((p) => p.statusPenjualan === 'DP' && p.sisaPembayaran > 0);
    const totalSisaDP = dpBelumLunas.reduce((s, p) => s + p.sisaPembayaran, 0);

    return {
      methods: Object.values(map),
      totalKas: Object.values(map).reduce((s, m) => s + m.total, 0),
      dpBelumLunasCount: dpBelumLunas.length,
      totalSisaDP,
    };
  }, [pembayaran, activeSales, penjualan]);

  // Q-14: Laba Rugi Bulanan (Oktober 2026)
  // Delivery recognition strictly enforced according to PRD 9.4!
  const deliveredSales = useMemo(
    () => activeSales.filter((p) => p.statusPenyerahan === 'Diserahkan'),
    [activeSales]
  );

  const labaRugi = useMemo(() => {
    const penCODBruto = deliveredSales
      .filter((p) => p.saluran === 'COD')
      .reduce((s, p) => s + p.totalBruto, 0);

    const penShopeeBruto = deliveredSales
      .filter((p) => p.saluran === 'Shopee')
      .reduce((s, p) => s + p.totalBruto, 0);

    const totalPenjualanBruto = penCODBruto + penShopeeBruto;

    // HPP Moving Average
    const totalHPP = deliveredSales.reduce(
      (sum, p) => sum + p.items.reduce((itemSum, item) => itemSum + item.kuantitas * item.hppTercatat, 0),
      0
    );

    const labaKotor = totalPenjualanBruto - totalHPP;

    // Operational Deductions
    const potonganShopee = deliveredSales
      .filter((p) => p.saluran === 'Shopee')
      .reduce((s, p) => s + (p.biayaAdminShopee + p.biayaPlatformShopee), 0);

    const estimasiPacking = deliveredSales.reduce((s, p) => s + p.estimasiBiayaPacking, 0);

    const pengeluaranOperasionalNonPacking = pengeluaran
      .filter((e) => !e.isBahanPackingMemo)
      .reduce((s, e) => s + e.nominal, 0);

    const belanjaPackingMemo = pengeluaran
      .filter((e) => e.isBahanPackingMemo)
      .reduce((s, e) => s + e.nominal, 0);

    const totalBebanOperasional = potonganShopee + estimasiPacking + pengeluaranOperasionalNonPacking;
    const labaBersih = labaKotor - totalBebanOperasional;

    return {
      penCODBruto,
      penShopeeBruto,
      totalPenjualanBruto,
      totalHPP,
      labaKotor,
      potonganShopee,
      estimasiPacking,
      pengeluaranOperasionalNonPacking,
      belanjaPackingMemo,
      totalBebanOperasional,
      labaBersih,
      deliveredTrxCount: deliveredSales.length,
      undeliveredDPCount: activeSales.filter((p) => p.statusPenyerahan === 'Belum Diserahkan').length,
    };
  }, [deliveredSales, pengeluaran, activeSales]);

  // Q-02: Shopee Status Summary
  const shopeeStatusSummary = useMemo(() => {
    const shopeeOrders = activeSales.filter((p) => p.saluran === 'Shopee');
    const belumCair = shopeeOrders.filter((p) => p.statusPencairan === 'Belum Cair');
    const sudahCair = shopeeOrders.filter((p) => p.statusPencairan === 'Sudah Cair');
    const sudahDitarik = shopeeOrders.filter((p) => p.statusPencairan === 'Sudah Ditarik');

    return {
      belumCairCount: belumCair.length,
      belumCairTotal: belumCair.reduce((s, p) => s + p.totalBruto, 0),
      belumCairNeto: belumCair.reduce((s, p) => s + p.totalNeto, 0),
      sudahCairCount: sudahCair.length,
      sudahCairTotal: sudahCair.reduce((s, p) => s + p.totalBruto, 0),
      sudahDitarikCount: sudahDitarik.length,
      sudahDitarikTotal: sudahDitarik.reduce((s, p) => s + p.totalBruto, 0),
    };
  }, [activeSales]);

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amora-50 text-amora-700 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Laporan Akuntansi & Analisis Bisnis
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Laporan lengkap Q-11 sampai Q-14 WS11 dengan pengakuan pendapatan setelah serah terima barang.
            </p>
          </div>
        </div>

        <button
          onClick={() => alert('Simulasi: Berkas Laporan Keuangan berhasil di-generate ke format PDF/Excel.')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 self-start sm:self-auto shadow-2xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-slate-600" />
          <span>Unduh Simulasi Laporan</span>
        </button>
      </div>

      {/* Tabs Selector Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80 text-xs">
        {[
          { id: 'q14', label: 'Laba Rugi (Q-14)', icon: Gem },
          { id: 'q11', label: 'Penjualan Harian (Q-11)', icon: CalendarDays },
          { id: 'q12', label: 'Model Terlaris (Q-12)', icon: Trophy },
          { id: 'q13', label: 'Kas Masuk COD (Q-13)', icon: Banknote },
          { id: 'q02', label: 'Pencairan Shopee (Q-02)', icon: ShoppingBag },
          { id: 'q04', label: 'Monitoring Stok (Q-04)', icon: Package },
        ].map((tab) => {
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-amora-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LABA RUGI Q-14 */}
      {activeTab === 'q14' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs max-w-3xl mx-auto space-y-6">
          <div className="text-center pb-4 border-b border-slate-200">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">LAPORAN LABA RUGI KOMPREHENSIF</h2>
            <div className="text-xs font-semibold text-amora-600 mt-0.5">AMORA BnB — Periode 1–14 Oktober 2026</div>
            <div className="text-[11px] text-slate-400 mt-1">
              Metode Persediaan: <strong>Moving Average</strong> • Pengakuan: <strong>Setelah Serah Terima Barang</strong>
            </div>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* 1. Pendapatan */}
            <div>
              <div className="font-bold text-slate-900 font-sans uppercase tracking-wider text-xs pb-1 border-b border-slate-300 flex justify-between">
                <span>I. PENDAPATAN DARI PENJUALAN</span>
                <span className="font-mono text-slate-400 font-normal">({labaRugi.deliveredTrxCount} Trx Diserahkan)</span>
              </div>
              <div className="pt-2 space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="font-sans">Penjualan Saluran COD (Diserahkan):</span>
                  <span>{formatRupiah(labaRugi.penCODBruto)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">Penjualan Saluran Shopee (Diserahkan):</span>
                  <span>{formatRupiah(labaRugi.penShopeeBruto)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span className="font-sans">Total Pendapatan Diakui:</span>
                  <span className="text-emerald-700 font-bold">{formatRupiah(labaRugi.totalPenjualanBruto)}</span>
                </div>
              </div>
            </div>

            {/* 2. HPP */}
            <div>
              <div className="font-bold text-slate-900 font-sans uppercase tracking-wider text-xs pb-1 border-b border-slate-300">
                II. HARGA POKOK PENJUALAN (HPP)
              </div>
              <div className="pt-2 space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="font-sans">Beban Pokok Penjualan (Moving Average):</span>
                  <span className="text-rose-700 font-bold">-{formatRupiahDecimal(labaRugi.totalHPP)}</span>
                </div>
              </div>
            </div>

            {/* Laba Kotor */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-sm font-bold font-mono">
              <span className="font-sans text-slate-900">LABA KOTOR (GROSS PROFIT):</span>
              <span className="text-emerald-700">{formatRupiahDecimal(labaKotorVal(labaRugi.labaKotor))}</span>
            </div>

            {/* 3. Beban Operasional */}
            <div>
              <div className="font-bold text-slate-900 font-sans uppercase tracking-wider text-xs pb-1 border-b border-slate-300">
                III. BEBAN OPERASIONAL USAHA
              </div>
              <div className="pt-2 space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="font-sans">Potongan Administrasi & Layanan Shopee:</span>
                  <span className="text-rose-600">-{formatRupiah(labaRugi.potonganShopee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">Estimasi Biaya Bahan Packing per Pesanan:</span>
                  <span className="text-rose-600">-{formatRupiah(labaRugi.estimasiPacking)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans">Pengeluaran Operasional Non-Packing:</span>
                  <span className="text-rose-600">-{formatRupiah(labaRugi.pengeluaranOperasionalNonPacking)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span className="font-sans">Total Beban Operasional:</span>
                  <span className="text-rose-700">-{formatRupiah(labaRugi.totalBebanOperasional)}</span>
                </div>
              </div>
            </div>

            {/* Laba Bersih Final */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex justify-between items-center shadow-md font-mono">
              <div>
                <div className="font-sans text-xs uppercase tracking-wider font-extrabold text-emerald-100">
                  LABA BERSIH BULANAN (NET PROFIT)
                </div>
                <div className="text-[10px] font-sans text-emerald-200">Kueri Bisnis WS11 Q-14</div>
              </div>
              <span className="text-xl sm:text-2xl font-black">{formatRupiahDecimal(labaRugi.labaBersih)}</span>
            </div>

            {/* Footnotes Memo */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-sans text-[11px] text-slate-500 space-y-1.5 leading-relaxed">
              <div className="flex items-start gap-1.5">
                <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Catatan Memo Beban Packing:</strong> Pembelian bahan packing aktual sebesar{' '}
                  <strong>{formatRupiah(labaRugi.belanjaPackingMemo)}</strong> hanya dicatat sebagai memo referensi dan{' '}
                  <em>tidak dihitung sebagai beban pengurang laba</em> agar tidak terjadi perhitungan ganda dengan estimasi
                  packing per transaksi.
                </span>
              </div>
              {labaRugi.undeliveredDPCount > 0 && (
                <div className="text-amber-800 font-medium flex items-start gap-1.5 pt-1 border-t border-slate-200/60">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Terdapat {labaRugi.undeliveredDPCount} transaksi DP yang barangnya belum diserahkan. Nilai DP tersebut
                    diperlakukan sebagai uang muka di muka dan belum diakui dalam laporan laba rugi ini.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PENJUALAN HARIAN Q-11 */}
      {activeTab === 'q11' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Q-11: Penjualan Harian per Saluran (Oktober 2026)
              </h2>
              <p className="text-[11px] text-slate-400">
                Mengecualikan transaksi berstatus Batal (PJ-202610-002 senilai Rp35.000 tidak ikut)
              </p>
            </div>
            <div className="text-xs font-bold font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Total Non-Batal: {formatRupiah(activeSales.reduce((s, p) => s + p.totalBruto, 0))} ({activeSales.length} trx)
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-2 text-center">Trx COD</th>
                  <th className="py-2.5 px-2 text-right">Nilai COD</th>
                  <th className="py-2.5 px-2 text-center">Trx Shopee</th>
                  <th className="py-2.5 px-2 text-right">Shopee Bruto</th>
                  <th className="py-2.5 px-2 text-right">Potongan Shopee</th>
                  <th className="py-2.5 px-2 text-right">Shopee Neto</th>
                  <th className="py-2.5 px-3 text-right bg-emerald-50 text-emerald-900">Total Harian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {dailyReport.map((row) => (
                  <tr key={row.tanggal} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{row.tanggal}</td>
                    <td className="py-2.5 px-2 text-center text-slate-600">{row.codCount}</td>
                    <td className="py-2.5 px-2 text-right text-slate-700">{formatRupiah(row.codTotal)}</td>
                    <td className="py-2.5 px-2 text-center text-slate-600">{row.shopeeCount}</td>
                    <td className="py-2.5 px-2 text-right text-slate-700">{formatRupiah(row.shopeeBruto)}</td>
                    <td className="py-2.5 px-2 text-right text-rose-600">-{formatRupiah(row.shopeePotongan)}</td>
                    <td className="py-2.5 px-2 text-right text-slate-700">{formatRupiah(row.shopeeNeto)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 bg-emerald-50/40">
                      {formatRupiah(row.totalBruto)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MODEL TERLARIS Q-12 */}
      {activeTab === 'q12' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Q-12: Peringkat Model Tas Terlaris
              </h2>
              <p className="text-[11px] text-slate-400">Total akumulasi kuantitas unit terjual</p>
            </div>
          </div>

          <div className="space-y-2.5 max-w-xl">
            {topModels.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                      idx === 0
                        ? 'bg-amber-400 text-amber-950 font-black'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-800 font-bold'
                        : idx === 2
                        ? 'bg-amber-200 text-amber-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{item.nama}</div>
                    <div className="text-[11px] text-slate-400 font-mono">Nilai Omset: {formatRupiah(item.totalNilai)}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-sm text-amora-700">{item.totalQty} unit</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: KAS COD Q-13 */}
      {activeTab === 'q13' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5 max-w-xl">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Q-13: Penerimaan Kas COD Berdasarkan Metode & Jenis Pembayaran
            </h2>
            <p className="text-[11px] text-slate-400">Total penerimaan uang kas masuk dari transaksi COD</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {codCashReceipts.methods.map((m) => (
              <div key={m.metode} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">{m.metode}</span>
                <div className="text-base font-bold text-slate-900 font-mono">{formatRupiah(m.total)}</div>
                <div className="text-[10px] text-slate-500">{m.count} kali bayar</div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 text-white flex justify-between items-center font-mono">
            <span className="text-xs uppercase font-sans text-slate-300">Total Penerimaan Kas COD:</span>
            <span className="text-lg font-bold text-emerald-400">{formatRupiah(codCashReceipts.totalKas)}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex justify-between items-center">
            <span>Sisa Tagihan DP yang Belum Lunas ({codCashReceipts.dpBelumLunasCount} trx):</span>
            <span className="font-mono font-bold text-rose-700">{formatRupiah(codCashReceipts.totalSisaDP)}</span>
          </div>
        </div>
      )}

      {/* TAB 5: PENCAIRAN SHOPEE Q-02 */}
      {activeTab === 'q02' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5 max-w-2xl">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Q-02: Status Pencairan Dana Penjualan Shopee
            </h2>
            <p className="text-[11px] text-slate-400">Total pesanan dan nilai dana Shopee berdasarkan status pencairan</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
              <span className="text-[10px] font-bold text-blue-900 uppercase flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-700" />
                Belum Cair
              </span>
              <div className="text-base font-bold text-blue-900 font-mono">
                {formatRupiah(shopeeStatusSummary.belumCairTotal)}
              </div>
              <div className="text-[11px] text-blue-700 font-medium">
                {shopeeStatusSummary.belumCairCount} Pesanan (Neto: {formatRupiah(shopeeStatusSummary.belumCairNeto)})
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="text-[10px] font-bold text-emerald-900 uppercase flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                Sudah Cair
              </span>
              <div className="text-base font-bold text-emerald-900 font-mono">
                {formatRupiah(shopeeStatusSummary.sudahCairTotal)}
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                {shopeeStatusSummary.sudahCairCount} Pesanan
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-700 uppercase flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-slate-600" />
                Sudah Ditarik
              </span>
              <div className="text-base font-bold text-slate-900 font-mono">
                {formatRupiah(shopeeStatusSummary.sudahDitarikTotal)}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {shopeeStatusSummary.sudahDitarikCount} Pesanan
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: MONITORING STOK Q-04 */}
      {activeTab === 'q04' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Q-04: Ringkasan Model Tas Stok Menipis / Habis
            </h2>
            <p className="text-[11px] text-slate-400">Stok tersedia ≤ Batas stok minimum</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Nama Model</th>
                  <th className="py-2.5 px-2">Warna</th>
                  <th className="py-2.5 px-2 text-center">Fisik</th>
                  <th className="py-2.5 px-2 text-center text-amber-700">Reservasi</th>
                  <th className="py-2.5 px-2 text-center font-bold">Tersedia</th>
                  <th className="py-2.5 px-2 text-center">Batas Minimum</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {modelTas
                  .filter((m) => m.stokTersedia <= m.stokMinimum)
                  .map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{item.kode}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{item.nama}</td>
                      <td className="py-2.5 px-2 text-slate-500">{item.warna}</td>
                      <td className="py-2.5 px-2 text-center font-mono">{item.stokFisik}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-amber-700">{item.stokReservasi}</td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold text-rose-700">
                        {item.stokTersedia}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-400">{item.stokMinimum}</td>
                      <td className="py-2.5 px-3 text-center">
                        {item.stokTersedia === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <AlertCircle className="w-3 h-3 text-rose-600" />
                            <span>Habis</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            <span>Menipis</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

function labaKotorVal(v: number): number {
  return v;
}
