import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { ShoppingBag, Crown, Shield, User, ArrowRight, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const { switchRole } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('Owner');
  const [username, setUsername] = useState('owner');
  const [password, setPassword] = useState('password123');

  const demoAccounts: { role: UserRole; name: string; username: string; icon: React.ReactNode; desc: string }[] = [
    {
      role: 'Owner',
      name: 'Nova',
      username: 'owner',
      icon: <Crown className="w-5 h-5 text-amber-500" />,
      desc: 'Akses penuh seluruh modul, laporan laba rugi Q-14 & pembatalan transaksi.',
    },
    {
      role: 'Admin',
      name: 'Siti Aminah',
      username: 'admin',
      icon: <Shield className="w-5 h-5 text-indigo-600" />,
      desc: 'Kelola stok, pembelian suplier, penyesuaian stok, pengeluaran & status Shopee.',
    },
    {
      role: 'Karyawan',
      name: 'Dewi Lestari',
      username: 'karyawan',
      icon: <User className="w-5 h-5 text-emerald-600" />,
      desc: 'Kasir COD cepat di smartphone, input pesanan Shopee & penerimaan DP pembeli.',
    },
  ];

  const handleSelectRole = (acc: typeof demoAccounts[0]) => {
    setSelectedRole(acc.role);
    setUsername(acc.username);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    switchRole(selectedRole);
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amora-950 to-indigo-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/50 p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amora-700 to-indigo-600 text-white flex items-center justify-center shadow-lg">
            <ShoppingBag className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMORA BnB</h1>
          <p className="text-xs text-slate-500 font-medium">
            Sistem Informasi Akuntansi & Persediaan — Interactive Prototype v1.1
          </p>
        </div>

        {/* Quick Demo Role Cards */}
        <div className="space-y-2">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
            Pilih Akun Demo untuk Menguji Hak Akses:
          </label>
          <div className="grid grid-cols-1 gap-2">
            {demoAccounts.map((acc) => {
              const isSelected = selectedRole === acc.role;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleSelectRole(acc)}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-amora-50/80 border-amora-500 ring-2 ring-amora-200 shadow-xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-2xs shrink-0">
                    {acc.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{acc.name}</span>
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                          isSelected ? 'bg-amora-600 text-white' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{acc.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-3.5 pt-1 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amora-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amora-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amora-600 to-indigo-600 hover:from-amora-700 hover:to-indigo-700 text-white font-extrabold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>MASUK KE SIMULASI PROTOTYPE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Prototype Reset Notice */}
        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-[11px] leading-relaxed text-center flex items-center justify-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span><strong>Catatan Prototype:</strong> Semua perubahan data tersimpan di memori browser dan akan kembali ke kondisi awal saat halaman di-refresh.</span>
        </div>
      </div>
    </div>
  );
};
