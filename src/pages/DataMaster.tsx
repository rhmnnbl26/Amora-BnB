import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  UserCheck,
  Factory,
  Search,
  Plus,
  X,
} from 'lucide-react';

export const DataMasterPage: React.FC = () => {
  const { pembeli, pemasok, tambahPembeli, tambahPemasok, currentUser } = useApp();
  const [tab, setTab] = useState<'pembeli' | 'pemasok'>('pembeli');
  const [search, setSearch] = useState('');

  // Modals
  const [showAddBuyer, setShowAddBuyer] = useState(false);
  const [showAddSupplier, setShowAddSupplier] = useState(false);

  // New buyer state
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');

  // New supplier state
  const [supName, setSupName] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supAddress, setSupAddress] = useState('');
  const [supContact, setSupContact] = useState('');

  const handleAddBuyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) {
      alert('Nama dan telepon pembeli wajib diisi!');
      return;
    }
    tambahPembeli({ nama: buyerName.trim(), telepon: buyerPhone.trim(), alamat: buyerAddress.trim() });
    setShowAddBuyer(false);
    setBuyerName('');
    setBuyerPhone('');
    setBuyerAddress('');
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !supPhone.trim()) {
      alert('Nama dan telepon pemasok wajib diisi!');
      return;
    }
    tambahPemasok({
      nama: supName.trim(),
      telepon: supPhone.trim(),
      alamat: supAddress.trim(),
      kontakPerson: supContact.trim(),
    });
    setShowAddSupplier(false);
    setSupName('');
    setSupPhone('');
    setSupAddress('');
    setSupContact('');
  };

  const filteredPembeli = pembeli.filter(
    (b) =>
      b.nama.toLowerCase().includes(search.toLowerCase()) ||
      b.telepon.includes(search) ||
      (b.alamat && b.alamat.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredPemasok = pemasok.filter(
    (s) =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.telepon.includes(search) ||
      s.alamat.toLowerCase().includes(search.toLowerCase())
  );

  // Permissions based on PRD Bagian 4.1:
  // Pembeli: Owner (kelola), Admin (lihat), Karyawan (kelola)
  const canManageBuyer = currentUser.role === 'Owner' || currentUser.role === 'Karyawan';
  // Pemasok: Owner (kelola), Admin (kelola), Karyawan (lihat)
  const canManageSupplier = currentUser.role === 'Owner' || currentUser.role === 'Admin';

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amora-50 text-amora-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Data Master: Pembeli & Pemasok
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manajemen direktori pelanggan COD/DP dan mitra suplier konveksi tas.
            </p>
          </div>
        </div>

        {tab === 'pembeli' && canManageBuyer && (
          <button
            onClick={() => setShowAddBuyer(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-bold text-xs shadow-xs self-start sm:self-auto transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pembeli</span>
          </button>
        )}

        {tab === 'pemasok' && canManageSupplier && (
          <button
            onClick={() => setShowAddSupplier(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amora-600 hover:bg-amora-700 text-white font-bold text-xs shadow-xs self-start sm:self-auto transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pemasok</span>
          </button>
        )}
      </div>

      {/* Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              setTab('pembeli');
              setSearch('');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'pembeli'
                ? 'bg-amora-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Data Pembeli ({pembeli.length})</span>
          </button>
          <button
            onClick={() => {
              setTab('pemasok');
              setSearch('');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'pemasok'
                ? 'bg-amora-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Factory className="w-4 h-4" />
            <span>Data Pemasok ({pemasok.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari ${tab === 'pembeli' ? 'nama/telepon pembeli...' : 'nama/alamat pemasok...'}`}
            className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-amora-500"
          />
        </div>
      </div>

      {/* Tab Content: Pembeli */}
      {tab === 'pembeli' && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Nama Pembeli</th>
                  <th className="py-2.5 px-3">Nomor Telepon</th>
                  <th className="py-2.5 px-3">Alamat / Lokasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPembeli.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{b.kode}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{b.nama}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{b.telepon}</td>
                    <td className="py-2.5 px-3 text-slate-500">{b.alamat || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content: Pemasok */}
      {tab === 'pemasok' && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Nama Pemasok / Konveksi</th>
                  <th className="py-2.5 px-3">Kontak Person</th>
                  <th className="py-2.5 px-3">Nomor Telepon</th>
                  <th className="py-2.5 px-3">Alamat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPemasok.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{s.kode}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{s.nama}</td>
                    <td className="py-2.5 px-3 text-slate-700 font-medium">{s.kontakPerson || '-'}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{s.telepon}</td>
                    <td className="py-2.5 px-3 text-slate-500">{s.alamat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add Buyer */}
      {showAddBuyer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-800">Tambah Pembeli Baru</span>
              <button
                onClick={() => setShowAddBuyer(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddBuyer} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Pembeli *</label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nomor Telepon / WhatsApp *</label>
                <input
                  type="text"
                  required
                  placeholder="0812-xxxx"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Alamat</label>
                <input
                  type="text"
                  placeholder="Kecamatan / Desa"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBuyer(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xl"
                >
                  Batal
                </button>
                <button type="submit" className="px-3 py-1.5 bg-amora-600 text-white rounded-xl font-bold">
                  Simpan Pembeli
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add Supplier */}
      {showAddSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-800">Tambah Pemasok Baru</span>
              <button
                onClick={() => setShowAddSupplier(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSupplier} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Pemasok *</label>
                <input
                  type="text"
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kontak Person</label>
                <input
                  type="text"
                  value={supContact}
                  onChange={(e) => setSupContact(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nomor Telepon *</label>
                <input
                  type="text"
                  required
                  value={supPhone}
                  onChange={(e) => setSupPhone(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kota / Alamat *</label>
                <input
                  type="text"
                  required
                  value={supAddress}
                  onChange={(e) => setSupAddress(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSupplier(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xl"
                >
                  Batal
                </button>
                <button type="submit" className="px-3 py-1.5 bg-amora-600 text-white rounded-xl font-bold">
                  Simpan Pemasok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
