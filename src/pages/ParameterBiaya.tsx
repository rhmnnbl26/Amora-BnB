import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatRupiah, formatTanggal } from '../utils/format';
import { SlidersHorizontal, Pencil, Info, CheckCircle2 } from 'lucide-react';

export const ParameterBiayaPage: React.FC = () => {
  const { parameterBiaya, activeParameter, simpanParameterBiaya, currentUser } = useApp();

  const [persenAdmin, setPersenAdmin] = useState<number>(activeParameter.persenAdminShopee);
  const [biayaPlatform, setBiayaPlatform] = useState<number>(activeParameter.biayaPlatformShopee);
  const [packingCOD, setPackingCOD] = useState<number>(activeParameter.estimasiPackingCOD);
  const [packingShopee, setPackingShopee] = useState<number>(activeParameter.estimasiPackingShopee);

  const [isEditing, setIsEditing] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    simpanParameterBiaya({
      persenAdminShopee: persenAdmin,
      biayaPlatformShopee: biayaPlatform,
      estimasiPackingCOD: packingCOD,
      estimasiPackingShopee: packingShopee,
    });
    setIsEditing(false);
  };

  const canEdit = currentUser.role === 'Owner' || currentUser.role === 'Admin';

  return (
    <div className="space-y-6 pb-16 max-w-4xl">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
          <SlidersHorizontal className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Parameter Biaya Platform & Pengemasan
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengaturan persentase admin Shopee, biaya platform tetap, dan estimasi biaya bahan packing per pesanan.
          </p>
        </div>
      </div>

      {/* Active Parameter Card */}
      <div className="bg-gradient-to-br from-indigo-900 via-amora-900 to-slate-900 rounded-3xl p-6 text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs uppercase font-extrabold tracking-wider text-amora-200">
              Parameter Aktif Saat Ini
            </span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
              Berlaku sejak {formatTanggal(activeParameter.tanggalMulaiBerlaku)}
            </span>
          </div>

          {canEdit && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold shadow-xs self-start sm:self-auto transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5 text-slate-700" />
              <span>Sesuaikan Parameter</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-4 text-xs font-sans pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-amora-200 text-[10px] font-bold mb-1">
                  Biaya Admin Shopee (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={persenAdmin}
                  onChange={(e) => setPersenAdmin(parseFloat(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-amora-200 text-[10px] font-bold mb-1">Biaya Platform Shopee</label>
                <input
                  type="number"
                  step="100"
                  value={biayaPlatform}
                  onChange={(e) => setBiayaPlatform(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-amora-200 text-[10px] font-bold mb-1">Est. Packing COD</label>
                <input
                  type="number"
                  step="100"
                  value={packingCOD}
                  onChange={(e) => setPackingCOD(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-amora-200 text-[10px] font-bold mb-1">Est. Packing Shopee</label>
                <input
                  type="number"
                  step="100"
                  value={packingShopee}
                  onChange={(e) => setPackingShopee(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl border border-white/20 text-white hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
              >
                Simpan & Terapkan
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono pt-1">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-0.5">
              <span className="text-[10px] text-amora-300 font-sans block">Admin Shopee</span>
              <span className="text-xl font-bold text-white">{activeParameter.persenAdminShopee}%</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-0.5">
              <span className="text-[10px] text-amora-300 font-sans block">Biaya Platform Tetap</span>
              <span className="text-xl font-bold text-white">{formatRupiah(activeParameter.biayaPlatformShopee)}</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-0.5">
              <span className="text-[10px] text-amora-300 font-sans block">Est. Packing COD</span>
              <span className="text-xl font-bold text-white">{formatRupiah(activeParameter.estimasiPackingCOD)}</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-0.5">
              <span className="text-[10px] text-amora-300 font-sans block">Est. Packing Shopee</span>
              <span className="text-xl font-bold text-white">{formatRupiah(activeParameter.estimasiPackingShopee)}</span>
            </div>
          </div>
        )}

        <div className="text-[11px] text-amora-200 pt-1 font-sans flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 text-amora-300 shrink-0 mt-0.5" />
          <span>
            <strong>Aturan PRD 8.12:</strong> Perubahan parameter pada sesi prototype hanya memengaruhi transaksi baru
            yang dibuat. Transaksi historis tetap menggunakan nilai snapshot yang sudah tersimpan pada mock record.
          </span>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Histori Parameter Biaya ({parameterBiaya.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Mulai Berlaku</th>
                <th className="py-2.5 px-3 text-center">Admin Shopee</th>
                <th className="py-2.5 px-3 text-right">Biaya Platform</th>
                <th className="py-2.5 px-3 text-right">Est. Pack COD</th>
                <th className="py-2.5 px-3 text-right">Est. Pack Shopee</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {parameterBiaya.map((param) => (
                <tr key={param.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    {formatTanggal(param.tanggalMulaiBerlaku)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                    {param.persenAdminShopee}%
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatRupiah(param.biayaPlatformShopee)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatRupiah(param.estimasiPackingCOD)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatRupiah(param.estimasiPackingShopee)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-sans">
                    {param.aktif ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Aktif</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                        Histori
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
