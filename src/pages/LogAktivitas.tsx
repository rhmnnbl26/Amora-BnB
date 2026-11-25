import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { History, Zap, Info } from 'lucide-react';

export const LogAktivitasPage: React.FC = () => {
  const { logAktivitas } = useApp();
  const [filterRole, setFilterRole] = useState('Semua');
  const [filterAksi, setFilterAksi] = useState('Semua');

  const filteredLogs = logAktivitas.filter((log) => {
    if (filterRole !== 'Semua' && log.role !== filterRole) return false;
    if (filterAksi !== 'Semua' && !log.aksi.toLowerCase().includes(filterAksi.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 pb-16 max-w-4xl">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
          <History className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Log Aktivitas Sistem (Simulasi)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Jejak audit interaksi pengguna, simulasi COMMIT transaksi, perubahan stok, dan pembatalan sesi prototype.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold">Filter Role:</span>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="p-1.5 border border-slate-200 rounded-lg bg-slate-50 font-semibold"
          >
            <option value="Semua">Semua Role</option>
            <option value="Owner">Owner</option>
            <option value="Admin">Admin</option>
            <option value="Karyawan">Karyawan</option>
          </select>
        </div>

        <div className="text-slate-400 text-[11px]">
          Menampilkan <strong>{filteredLogs.length}</strong> log kejadian
        </div>
      </div>

      {/* Timeline List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="space-y-3">
          {filteredLogs.map((log) => {
            let roleBadge = 'bg-slate-100 text-slate-700';
            if (log.role === 'Owner') roleBadge = 'bg-purple-100 text-purple-800 border-purple-200';
            if (log.role === 'Admin') roleBadge = 'bg-blue-100 text-blue-800 border-blue-200';
            if (log.role === 'Karyawan') roleBadge = 'bg-emerald-100 text-emerald-800 border-emerald-200';

            return (
              <div
                key={log.id}
                className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-1.5 text-xs hover:border-amora-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400">{log.waktu}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleBadge}`}>
                      {log.penggunaNama} ({log.role})
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-slate-200 text-slate-800 rounded">
                    {log.objek}
                  </span>
                </div>

                <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>{log.aksi}</span>
                </div>

                <p className="text-slate-600 text-[11px] leading-relaxed pl-4 border-l-2 border-amora-300">
                  {log.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center text-[10px] text-slate-500 leading-normal flex items-center justify-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Log ini adalah simulasi frontend in-memory untuk memverifikasi alur audit use case WS10/WS11, bukan audit trail server produksi.</span>
        </div>
      </div>
    </div>
  );
};
