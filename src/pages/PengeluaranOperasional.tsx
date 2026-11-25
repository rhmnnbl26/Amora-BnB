import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KategoriPengeluaran, MetodePembayaran } from '../types';
import { formatRupiah, formatTanggal } from '../utils/format';
import { WalletCards, Receipt, Info, Save } from 'lucide-react';

export const PengeluaranOperasionalPage: React.FC = () => {
  const { pengeluaran, simpanPengeluaran, currentUser } = useApp();

  const [kategori, setKategori] = useState<KategoriPengeluaran>('Transportasi');
  const [keterangan, setKeterangan] = useState('');
  const [nominal, setNominal] = useState<number>(20000);
  const [caraBayar, setCaraBayar] = useState<MetodePembayaran>('Tunai');
  const [tanggal, setTanggal] = useState('2026-10-14');

  // Filter & Sort
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [sortBy, setSortBy] = useState<'terbesar' | 'terbaru'>('terbesar');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keterangan.trim()) {
      alert('Keterangan pengeluaran wajib diisi!');
      return;
    }
    if (nominal <= 0) {
      alert('Nominal harus lebih dari 0!');
      return;
    }

    simpanPengeluaran({
      kategori,
      keterangan: keterangan.trim(),
      nominal,
      caraBayar,
      isBahanPackingMemo: kategori === 'Bahan Packing',
      tanggal,
    });

    setKeterangan('');
    setNominal(20000);
  };

  const filteredExpenses = pengeluaran
    .filter((e) => (filterKategori === 'Semua' ? true : e.kategori === filterKategori))
    .sort((a, b) => {
      if (sortBy === 'terbesar') return b.nominal - a.nominal; // Q-06
      return b.tanggal.localeCompare(a.tanggal);
    });

  const totalAll = pengeluaran.reduce((s, e) => s + e.nominal, 0);
  const totalNonPacking = pengeluaran
    .filter((e) => !e.isBahanPackingMemo)
    .reduce((s, e) => s + e.nominal, 0);

  const canEdit = currentUser.role === 'Owner' || currentUser.role === 'Admin';

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
          <WalletCards className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Pengeluaran Operasional
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pencatatan beban operasional usaha, cara bayar, dan pemisahan belanja packing memo (Q-06).
          </p>
        </div>
      </div>

      {/* Grid: Form & List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Input (5 cols) */}
        {canEdit && (
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Receipt className="w-4 h-4 text-emerald-700" />
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Catat Pengeluaran Baru
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori Beban</label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-amora-500"
                >
                  <option value="Transportasi">Transportasi (Bensin COD / Ongkir)</option>
                  <option value="Sewa">Sewa (Booth Bazar / Tempat)</option>
                  <option value="Operasional Toko">Operasional Toko (Pulsa / Internet)</option>
                  <option value="Bahan Packing">Bahan Packing (Lakban / Bubble Wrap) *Memo</option>
                  <option value="Lain-lain">Lain-lain</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Keterangan Pengeluaran <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bensin motor keliling antar COD ke Mejobo"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amora-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    step="1000"
                    value={nominal}
                    onChange={(e) => setNominal(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-right font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Cara Bayar (Q-06)</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tunai', 'Transfer', 'QRIS'] as MetodePembayaran[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCaraBayar(m)}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                        caraBayar === m
                          ? 'bg-amora-600 text-white border-amora-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {kategori === 'Bahan Packing' && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] leading-relaxed flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Aturan Anti-Double Counting (PRD 9.7 & Q-14):</strong> Belanja bahan packing aktual
                    dicatat sebagai referensi memo dan <em>tidak dikurangkan lagi</em> dari Laba Rugi karena beban
                    packing telah dialokasikan per transaksi (estimasi packing).
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-extrabold text-xs shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>SIMPAN PENGELUARAN</span>
              </button>
            </form>
          </div>
        )}

        {/* Expenses Table (7 cols) */}
        <div
          className={`${
            canEdit ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-4`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Daftar Pengeluaran ({filteredExpenses.length})
              </h2>
              <p className="text-[11px] text-slate-400">Pengurutan biaya terbesar dahulu (Kueri WS11 Q-06)</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="p-1.5 border border-slate-200 rounded-lg bg-slate-50 text-[11px]"
              >
                <option value="Semua">Semua Kategori</option>
                <option value="Transportasi">Transportasi</option>
                <option value="Sewa">Sewa</option>
                <option value="Operasional Toko">Operasional</option>
                <option value="Bahan Packing">Bahan Packing</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="p-1.5 border border-slate-200 rounded-lg bg-slate-50 text-[11px] font-semibold"
              >
                <option value="terbesar">Terbesar Dahulu (Q-06)</option>
                <option value="terbaru">Tanggal Terbaru</option>
              </select>
            </div>
          </div>

          {/* Quick Summary Pill */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Total Pengeluaran Kas:</span>
              <div className="text-base font-bold text-slate-900 font-mono mt-0.5">{formatRupiah(totalAll)}</div>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-emerald-800 text-[10px] uppercase font-bold">Beban Laba Rugi Q-14:</span>
              <div className="text-base font-bold text-emerald-900 font-mono mt-0.5">
                {formatRupiah(totalNonPacking)}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between text-xs hover:border-slate-300 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{exp.nomorPengeluaran}</span>
                    <span className="text-[10px] text-slate-400">• {formatTanggal(exp.tanggal)}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 font-semibold">
                      {exp.caraBayar}
                    </span>
                    {exp.isBahanPackingMemo && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">
                        Memo
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-slate-800">{exp.keterangan}</div>
                  <div className="text-[11px] text-slate-500">Kategori: {exp.kategori}</div>
                </div>

                <div className="text-right font-mono">
                  <span className="text-base font-bold text-rose-700">{formatRupiah(exp.nominal)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
