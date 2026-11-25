import React from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { ShoppingBag, Crown, Shield, User as UserIcon, RotateCcw, Menu, Sparkles } from 'lucide-react';

interface NavbarProps {
  onOpenMobileMenu?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenMobileMenu }) => {
  const { currentUser, switchRole, resetPrototype } = useApp();

  const roles: { role: UserRole; name: string; icon: React.ReactNode }[] = [
    { role: 'Owner', name: 'Nova', icon: <Crown size={14} className="text-amber-500" /> },
    { role: 'Admin', name: 'Siti', icon: <Shield size={14} className="text-blue-500" /> },
    { role: 'Karyawan', name: 'Dewi', icon: <UserIcon size={14} className="text-emerald-500" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Left: Mobile hamburger & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none transition-colors"
            aria-label="Toggle Menu"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amora-700 via-amora-600 to-indigo-600 text-white flex items-center justify-center shadow-sm ring-2 ring-amora-200/50">
              <ShoppingBag size={20} className="stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-base tracking-tight font-sans">
                  AMORA <span className="text-amora-600">BnB</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amora-100 text-amora-800 border border-amora-200/60 flex items-center gap-1">
                  <Sparkles size={10} className="text-amora-600" />
                  SIA
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                Sistem Informasi Akuntansi & Persediaan
              </p>
            </div>
          </div>
        </div>

        {/* Right: Demo Role Switcher & Reset Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Role Pill Switcher */}
          <div className="hidden sm:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-400 px-2 uppercase tracking-wider">Peran Demo:</span>
            {roles.map((r) => {
              const isSelected = currentUser.role === r.role;
              return (
                <button
                  key={r.role}
                  onClick={() => switchRole(r.role)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/60'
                  }`}
                >
                  {r.icon}
                  <span>{r.name}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({r.role})</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Role Selector */}
          <div className="sm:hidden flex items-center">
            <select
              value={currentUser.role}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none"
            >
              <option value="Owner">Nova (Owner)</option>
              <option value="Admin">Siti (Admin)</option>
              <option value="Karyawan">Dewi (Karyawan)</option>
            </select>
          </div>

          {/* Reset Mock Data button */}
          <button
            onClick={() => {
              if (confirm('Reset seluruh data prototype ke kondisi awal data uji WS11?')) {
                resetPrototype();
              }
            }}
            title="Reset data ke mock fixture awal"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 bg-white shadow-2xs transition-all active:scale-95"
          >
            <RotateCcw size={14} className="text-slate-500" />
            <span className="hidden md:inline">Reset Mock</span>
          </button>
        </div>
      </div>
    </header>
  );
};
