import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  ReceiptText,
  Store,
  CreditCard,
  Package,
} from 'lucide-react';

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, setActiveTab }) => {
  const { modelTas, penjualan } = useApp();

  const lowStockCount = modelTas.filter((m) => m.stokTersedia <= m.stokMinimum).length;
  const pendingDPCount = penjualan.filter(
    (p) => p.statusPenjualan === 'DP' && p.sisaPembayaran > 0
  ).length;

  const tabs = [
    { id: 'dashboard', label: 'Home', icon: <LayoutDashboard size={19} /> },
    { id: 'daftar-penjualan', label: 'Penjualan', icon: <ReceiptText size={19} /> },
    { id: 'form-cod', label: 'COD Cepat', icon: <Store size={19} />, highlight: true },
    { id: 'dp-pelunasan', label: 'DP', icon: <CreditCard size={19} />, badge: pendingDPCount > 0 ? pendingDPCount : null },
    { id: 'produk-stok', label: 'Stok', icon: <Package size={19} />, badge: lowStockCount > 0 ? lowStockCount : null },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1 shadow-lg">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all ${
                tab.highlight
                  ? 'bg-gradient-to-r from-amora-600 to-indigo-600 text-white font-bold px-4 shadow-sm'
                  : isActive
                  ? 'text-amora-600 font-bold'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <div className="relative">
                {tab.icon}
                {tab.badge && !tab.highlight && (
                  <span className="absolute -top-1.5 -right-2.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center border-2 border-white">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight ${tab.highlight ? 'text-white' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
