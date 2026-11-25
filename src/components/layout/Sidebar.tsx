import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  ReceiptText,
  Store,
  ShoppingBag,
  CreditCard,
  Package,
  ShoppingCart,
  RotateCcw,
  WalletCards,
  TrendingUp,
  Users,
  SlidersHorizontal,
  History,
  X,
  Crown,
  Shield,
  User as UserIcon,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  roles: ('Owner' | 'Admin' | 'Karyawan')[];
  badge?: string;
  badgeColor?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const { currentUser, modelTas, penjualan } = useApp();

  const lowStockCount = modelTas.filter((m) => m.stokTersedia <= m.stokMinimum).length;
  const pendingDPCount = penjualan.filter(
    (p) => p.statusPenjualan === 'DP' && p.sisaPembayaran > 0
  ).length;

  const navigation: NavGroup[] = [
    {
      group: 'RINGKASAN',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: <LayoutDashboard size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin', 'Karyawan'],
        },
      ],
    },
    {
      group: 'PENJUALAN',
      items: [
        {
          id: 'daftar-penjualan',
          label: 'Daftar Penjualan',
          icon: <ReceiptText size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin', 'Karyawan'],
        },
        {
          id: 'form-cod',
          label: 'Tambah COD',
          icon: <Store size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Karyawan'],
        },
        {
          id: 'form-shopee',
          label: 'Tambah Shopee',
          icon: <ShoppingBag size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Karyawan'],
        },
        {
          id: 'dp-pelunasan',
          label: 'DP & Pelunasan',
          icon: <CreditCard size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin', 'Karyawan'],
          badge: pendingDPCount > 0 ? `${pendingDPCount} aktif` : undefined,
          badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        },
      ],
    },
    {
      group: 'PERSEDIAAN',
      items: [
        {
          id: 'produk-stok',
          label: 'Produk & Stok',
          icon: <Package size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin', 'Karyawan'],
          badge: lowStockCount > 0 ? `${lowStockCount} tipis` : undefined,
          badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
        },
        {
          id: 'pembelian-stok',
          label: 'Pembelian Stok',
          icon: <ShoppingCart size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin'],
        },
        {
          id: 'penyesuaian-stok',
          label: 'Penyesuaian Stok',
          icon: <RotateCcw size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin'],
        },
      ],
    },
    {
      group: 'KEUANGAN',
      items: [
        {
          id: 'pengeluaran',
          label: 'Pengeluaran Operasional',
          icon: <WalletCards size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin'],
        },
        {
          id: 'laporan',
          label: 'Laporan Keuangan',
          icon: <TrendingUp size={18} className="stroke-[2]" />,
          roles: ['Owner'],
        },
      ],
    },
    {
      group: 'DATA MASTER',
      items: [
        {
          id: 'data-master',
          label: 'Pembeli & Pemasok',
          icon: <Users size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin', 'Karyawan'],
        },
      ],
    },
    {
      group: 'PENGATURAN',
      items: [
        {
          id: 'parameter-biaya',
          label: 'Parameter Biaya',
          icon: <SlidersHorizontal size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin'],
        },
        {
          id: 'log-aktivitas',
          label: 'Log Aktivitas',
          icon: <History size={18} className="stroke-[2]" />,
          roles: ['Owner', 'Admin'],
        },
      ],
    },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  const getRoleIcon = () => {
    if (currentUser.role === 'Owner') return <Crown size={15} className="text-amber-500" />;
    if (currentUser.role === 'Admin') return <Shield size={15} className="text-blue-500" />;
    return <UserIcon size={15} className="text-emerald-500" />;
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed md:sticky top-0 md:top-16 left-0 z-40 h-full md:h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Header in drawer */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-amora-600" />
            <span className="font-bold text-slate-900">AMORA BnB</span>
          </div>
          <button onClick={onCloseMobile} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200">
            <X size={18} />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navigation.map((navGroup) => {
            const visibleItems = navGroup.items.filter((item) => item.roles.includes(currentUser.role));
            if (visibleItems.length === 0) return null;

            return (
              <div key={navGroup.group} className="space-y-1">
                <div className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  {navGroup.group}
                </div>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                          isActive
                            ? 'bg-amora-50 text-amora-700 shadow-2xs font-bold border border-amora-200/60'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 truncate">
                          <span
                            className={`transition-colors ${
                              isActive ? 'text-amora-600' : 'text-slate-400 group-hover:text-slate-600'
                            }`}
                          >
                            {item.icon}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                              item.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* User profile footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-amora-50 border border-amora-200/60 flex items-center justify-center shrink-0">
              {getRoleIcon()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</div>
              <div className="text-[10px] font-medium text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Role: {currentUser.role}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
