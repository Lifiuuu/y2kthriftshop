'use client'

import { useState } from 'react'
import { Loader2, Plus, Edit2, Trash2, Folder, Scale, X } from 'lucide-react'
import { useAdminMasterData } from './useAdminMasterData'

export default function AdminMasterDataPage() {
  const [activeTab, setActiveTab] = useState<'categories' | 'units'>('categories')
  
  const {
    categories, units, isLoading, toast,
    isCategoryModalOpen, editingCategory, newCategoryName, setNewCategoryName,
    openCategoryModal, closeCategoryModal, saveCategory, deleteCategory, isDeletingCategory,
    isUnitModalOpen, editingUnit, newUnitName, setNewUnitName, newUnitSymbol, setNewUnitSymbol,
    openUnitModal, closeUnitModal, saveUnit, deleteUnit, isDeletingUnit,
    isSaving
  } = useAdminMasterData()

  return (
    <div className="font-sans">
      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Master Data</h1>
        <p className="text-[#1A3626]/60 font-medium text-lg">Kelola data referensi utama sistem AgriDirect.</p>
      </div>

      <div className="flex gap-6 mb-8 border-b border-[#EAE5D9]">
        <button 
          onClick={() => setActiveTab('categories')}
          className={`pb-4 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'categories' ? 'border-amber-600 text-amber-600' : 'border-transparent text-[#1A3626]/50 hover:text-[#1A3626]'
          }`}
        >
          <Folder className="w-5 h-5" /> Kategori Produk
        </button>
        <button 
          onClick={() => setActiveTab('units')}
          className={`pb-4 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'units' ? 'border-amber-600 text-amber-600' : 'border-transparent text-[#1A3626]/50 hover:text-[#1A3626]'
          }`}
        >
          <Scale className="w-5 h-5" /> Satuan Produk
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center py-24"><Loader2 className="w-10 h-10 animate-spin text-amber-600" /></div>
        ) : (
          <div className="p-8">
            <div className="flex justify-end mb-6">
              <button 
                onClick={() => activeTab === 'categories' ? openCategoryModal() : openUnitModal()}
                className="px-6 py-3 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> Tambah {activeTab === 'categories' ? 'Kategori' : 'Satuan'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFAF8] border-b border-[#EAE5D9]">
                    <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Nama</th>
                    {activeTab === 'categories' && <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Slug</th>}
                    {activeTab === 'units' && <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Simbol</th>}
                    <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5D9]">
                  {activeTab === 'categories' && categories.map(cat => (
                    <tr key={cat.id} className="hover:bg-[#F4EFE6]/30 transition-colors group">
                      <td className="px-8 py-6 font-bold text-[#1A3626]">{cat.name}</td>
                      <td className="px-8 py-6 text-[#1A3626]/50 font-mono text-sm">{cat.slug}</td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-3">
                          <button onClick={() => openCategoryModal(cat)} className="p-2.5 text-[#1A3626]/40 hover:text-amber-600 bg-[#FAFAF8] hover:bg-[#F4EFE6] border border-transparent hover:border-[#EAE5D9] rounded-xl transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteCategory(cat.id)} disabled={isDeletingCategory === cat.id} className="p-2.5 text-[#1A3626]/40 hover:text-red-600 bg-[#FAFAF8] hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl transition-all">
                            {isDeletingCategory === cat.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'units' && units.map(unit => (
                    <tr key={unit.id} className="hover:bg-[#F4EFE6]/30 transition-colors group">
                      <td className="px-8 py-6 font-bold text-[#1A3626]">{unit.name}</td>
                      <td className="px-8 py-6 text-[#1A3626]/50">
                        <span className="px-3 py-1.5 bg-[#FAFAF8] border border-[#EAE5D9] rounded-lg font-mono text-sm font-bold text-[#1A3626]">{unit.symbol}</span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-3">
                          <button onClick={() => openUnitModal(unit)} className="p-2.5 text-[#1A3626]/40 hover:text-amber-600 bg-[#FAFAF8] hover:bg-[#F4EFE6] border border-transparent hover:border-[#EAE5D9] rounded-xl transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteUnit(unit.id)} disabled={isDeletingUnit === unit.id} className="p-2.5 text-[#1A3626]/40 hover:text-red-600 bg-[#FAFAF8] hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl transition-all">
                            {isDeletingUnit === unit.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A3626]/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-[#EAE5D9]">
            <div className="flex justify-between items-center px-8 py-6 bg-[#FAFAF8] border-b border-[#EAE5D9]">
              <h2 className="text-xl font-serif font-bold text-[#1A3626]">{editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <button onClick={closeCategoryModal} className="p-2 text-[#1A3626]/40 hover:bg-[#F4EFE6] hover:text-amber-600 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Nama Kategori</label>
                <input 
                  type="text" 
                  className="w-full px-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium" 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Misal: Sayuran" 
                />
              </div>
              <div className="flex justify-end gap-4 mt-8">
                <button onClick={closeCategoryModal} className="px-6 py-3 font-bold text-[#1A3626]/60 hover:text-[#1A3626] transition-colors">Batal</button>
                <button onClick={saveCategory} disabled={isSaving || !newCategoryName.trim()} className="px-8 py-3 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full font-bold shadow-md active:scale-95 transition-all flex items-center gap-2">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unit Modal */}
      {isUnitModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A3626]/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-[#EAE5D9]">
            <div className="flex justify-between items-center px-8 py-6 bg-[#FAFAF8] border-b border-[#EAE5D9]">
              <h2 className="text-xl font-serif font-bold text-[#1A3626]">{editingUnit ? 'Edit Satuan' : 'Tambah Satuan'}</h2>
              <button onClick={closeUnitModal} className="p-2 text-[#1A3626]/40 hover:bg-[#F4EFE6] hover:text-amber-600 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Nama Satuan</label>
                <input 
                  type="text" 
                  className="w-full px-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium" 
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  placeholder="Misal: Kilogram" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Simbol / Singkatan</label>
                <input 
                  type="text" 
                  className="w-full px-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] font-mono placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-bold" 
                  value={newUnitSymbol}
                  onChange={(e) => setNewUnitSymbol(e.target.value)}
                  placeholder="Misal: kg" 
                />
              </div>
              <div className="flex justify-end gap-4 mt-8">
                <button onClick={closeUnitModal} className="px-6 py-3 font-bold text-[#1A3626]/60 hover:text-[#1A3626] transition-colors">Batal</button>
                <button onClick={saveUnit} disabled={isSaving || !newUnitName.trim() || !newUnitSymbol.trim()} className="px-8 py-3 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full font-bold shadow-md active:scale-95 transition-all flex items-center gap-2">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`fixed bottom-6 right-6 px-8 py-4 rounded-2xl font-bold shadow-xl z-[9999] text-sm ${toast.type === 'success' ? 'bg-[#1A3626] text-[#F4EFE6] border border-[#2A4A38]' : 'bg-red-600 text-white border border-red-700'}`}>{toast.msg}</div>}
    </div>
  )
}
