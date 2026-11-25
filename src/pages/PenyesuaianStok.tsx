import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JenisPenyesuaian, ArahStok } from '../types';
import { formatTanggal } from '../utils/format';
import { RotateCcw, Scale, Save } from 'lucide-react';

export const PenyesuaianStok: React.FC = () => {
  const { penyesuaianStok, modelTas, simpanPenyesuaianStok, currentUser } = useApp();

  const [modelId, setModelId] = useState(modelTas[0]?.id || '');
  const [jenis, setJenis] = useState<JenisPenyesuaian>('Retur');
  const [arah, setArah] = useState<ArahStok>('Masuk');
  const [kuantitas, setKuantitas] = useState(1);
  const [alasan, setAlasan] = useState('');
  const [tanggal, setTanggal] = useState('2026-10-14');

  const selectedProduct = modelTas.find((m) => m.id === modelId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alasan.trim()) {
      alert('Alasan penyesuaian wajib diisi!');
      return;
    }

    if (arah === 'Keluar' && selectedProduct && kuantitas > selectedProduct.stokFisik) {
      alert(`Kuantitas keluar melebihi stok fisik gudang (${selectedProduct.stokFisik} pcs)!`);
      return;
    }

    simpanPenyesuaianStok({
      modelId,
      jenis,
      arah,
      kuantitas,
      alasan: alasan.trim(),
      tanggal,
    });

    setAlasan('');
    setKuantitas(1);
  };

  const canEdit = currentUser.role === 'Owner' || currentUser.role === 'Admin';

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amora-50 text-amora-700 flex items-center justify-center shrink-0">
          <RotateCcw className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Penyesuaian Stok & Retur
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pencatatan barang cacat/rusak, retur pelanggan/suplier, dan koreksi selisih hasil stock opname.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Input (5 cols) */}
        {canEdit && (
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Scale className="w-4 h-4 text-amora-700" />
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Form Penyesuaian Fisik Stok
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pilih Model Tas</label>
                <select
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-amora-500"
                >
                  {modelTas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama} — {m.warna} (Stok Fisik: {m.stokFisik} pcs)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Penyesuaian</label>
                  <select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value as any)}
                    className="w-full p-2 border border-slate-300 rounded-xl bg-slate-50 font-medium"
                  >
                    <option value="Retur">Retur</option>
                    <option value="Barang Cacat">Barang Cacat</option>
                    <option value="Selisih Opname">Selisih Opname</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Arah Stok</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setArah('Masuk')}
                      className={`py-2 rounded-xl font-bold border text-xs ${
                        arah === 'Masuk'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      + Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => setArah('Keluar')}
                      className={`py-2 rounded-xl font-bold border text-xs ${
                        arah === 'Keluar'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      - Keluar
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jumlah Unit</label>
                  <input
                    type="number"
                    min="1"
                    value={kuantitas}
                    onChange={(e) => setKuantitas(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full p-2 border border-slate-300 rounded-xl font-mono text-center font-bold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alasan / Keterangan Penyesuaian <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Barang cacat resleting jebol dari suplier / retur ganti variasi warna"
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amora-500"
                ></textarea>
              </div>

              {/* Preview change */}
              {selectedProduct && (
                <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 space-y-1 text-slate-600">
                  <div className="font-bold text-slate-800 text-[11px]">Preview Perubahan Stok:</div>
                  <div className="flex justify-between">
                    <span>Stok Fisik Saat Ini:</span>
                    <span className="font-mono font-bold">{selectedProduct.stokFisik} pcs</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Penyesuaian ({arah}):</span>
                    <span
                      className={`font-mono font-bold ${
                        arah === 'Masuk' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {arah === 'Masuk' ? `+${kuantitas}` : `-${kuantitas}`} pcs
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-slate-900">
                    <span>Estimasi Stok Baru:</span>
                    <span className="font-mono">
                      {Math.max(
                        0,
                        selectedProduct.stokFisik + (arah === 'Masuk' ? kuantitas : -kuantitas)
                      )}{' '}
                      pcs
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-extrabold text-xs shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>SIMPAN PENYESUAIAN STOK</span>
              </button>
            </form>
          </div>
        )}

        {/* History Table (7 cols) */}
        <div
          className={`${
            canEdit ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-4`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Histori Penyesuaian Stok ({penyesuaianStok.length})
              </h2>
              <p className="text-[11px] text-slate-400">Jejak audit perubahan persediaan</p>
            </div>
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {penyesuaianStok.map((adj) => (
              <div
                key={adj.id}
                className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{adj.nomorPenyesuaian}</span>
                    <span className="text-[10px] text-slate-400">• {formatTanggal(adj.tanggal)}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      adj.arah === 'Masuk'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {adj.arah === 'Masuk' ? `+${adj.kuantitas} Masuk` : `-${adj.kuantitas} Keluar`}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-800">
                    {adj.modelNama} ({adj.warna})
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                    {adj.jenis}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-slate-200/60 text-slate-600 text-[11px]">
                  <strong>Alasan:</strong> "{adj.alasan}"
                </div>

                <div className="text-[10px] text-slate-400 text-right">
                  Dicatat oleh: {adj.petugas}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
