import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { ToastContainer } from './components/common/Toast';

import { LoginPage } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { DaftarPenjualan } from './pages/DaftarPenjualan';
import { FormCOD } from './pages/FormCOD';
import { FormShopee } from './pages/FormShopee';
import { DPPelunasan } from './pages/DPPelunasan';
import { ProdukStok } from './pages/ProdukStok';
import { PembelianStok } from './pages/PembelianStok';
import { PenyesuaianStok } from './pages/PenyesuaianStok';
import { PengeluaranOperasionalPage } from './pages/PengeluaranOperasional';
import { LaporanPage } from './pages/Laporan';
import { DataMasterPage } from './pages/DataMaster';
import { ParameterBiayaPage } from './pages/ParameterBiaya';
import { LogAktivitasPage } from './pages/LogAktivitas';

const AppContent: React.FC = () => {
  const { currentUser } = useApp();
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default true for prototype instant access
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // If user chooses to view login screen
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // Fallback for role access control:
  // If user is Karyawan and on Laporan / Pembelian / etc., redirect to Dashboard
  const restrictedForKaryawan = [
    'laporan',
    'pembelian-stok',
    'penyesuaian-stok',
    'pengeluaran',
    'parameter-biaya',
    'log-aktivitas',
  ];
  if (currentUser.role === 'Karyawan' && restrictedForKaryawan.includes(activeTab)) {
    setActiveTab('dashboard');
  }

  // Render Page Content based on activeTab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'daftar-penjualan':
        return <DaftarPenjualan />;
      case 'form-cod':
        return <FormCOD onSuccess={() => setActiveTab('daftar-penjualan')} />;
      case 'form-shopee':
        return <FormShopee onSuccess={() => setActiveTab('daftar-penjualan')} />;
      case 'dp-pelunasan':
        return <DPPelunasan />;
      case 'produk-stok':
        return <ProdukStok />;
      case 'pembelian-stok':
        return <PembelianStok />;
      case 'penyesuaian-stok':
        return <PenyesuaianStok />;
      case 'pengeluaran':
        return <PengeluaranOperasionalPage />;
      case 'laporan':
        return <LaporanPage />;
      case 'data-master':
        return <DataMasterPage />;
      case 'parameter-biaya':
        return <ParameterBiayaPage />;
      case 'log-aktivitas':
        return <LogAktivitasPage />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex-1 flex">
        {/* Desktop & Mobile Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full mb-12 md:mb-0">
          {renderContent()}
        </main>
      </div>

      {/* Mobile Bottom Dock Navigation */}
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Global Toast System */}
      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
