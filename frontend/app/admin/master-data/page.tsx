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
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Master Data</h1>
        <p className="text-slate-500 mt-2">Kelola data referensi utama sistem AgriDirect.</p>
      </div>

      <div className="flex gap-4 mb-6 border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('categories')}
          className={`pb-4 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'categories' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Folder className="w-5 h-5" /> Kategori Produk
        </button>
        <button 
          onClick={() => setActiveTab('units')}
          className={`pb-4 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'units' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Scale className="w-5 h-5" /> Satuan Produk
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-emerald-600" /></div>
        ) : (
          <div className="p-6">
            <div className="flex justify-end mb-4">
              <button 
                onClick={() => activeTab === 'categories' ? openCategoryModal() : openUnitModal()}
                className="btn btn-primary"
              >
                <Plus className="w-5 h-5" /> Tambah {activeTab === 'categories' ? 'Kategori' : 'Satuan'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama</th>
                    {activeTab === 'categories' && <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Slug</th>}
                    {activeTab === 'units' && <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Simbol</th>}
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeTab === 'categories' && categories.map(cat => (
                    <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{cat.name}</td>
                      <td className="px-6 py-4 text-slate-500 font-mono text-sm">{cat.slug}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openCategoryModal(cat)} className="p-2 text-slate-400 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteCategory(cat.id)} disabled={isDeletingCategory === cat.id} className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors">
                            {isDeletingCategory === cat.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'units' && units.map(unit => (
                    <tr key={unit.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{unit.name}</td>
                      <td className="px-6 py-4 text-slate-500">
                        <span className="px-2 py-1 bg-slate-100 rounded-md font-mono text-sm">{unit.symbol}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openUnitModal(unit)} className="p-2 text-slate-400 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteUnit(unit.id)} disabled={isDeletingUnit === unit.id} className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors">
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
        <div className="modal-overlay">
          <div className="modal max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <button onClick={closeCategoryModal} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="input-label">Nama Kategori</label>
                <input 
                  type="text" 
                  className="input" 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Misal: Sayuran" 
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={closeCategoryModal} className="btn btn-ghost">Batal</button>
                <button onClick={saveCategory} disabled={isSaving || !newCategoryName.trim()} className="btn btn-primary">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unit Modal */}
      {isUnitModalOpen && (
        <div className="modal-overlay">
          <div className="modal max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editingUnit ? 'Edit Satuan' : 'Tambah Satuan'}</h2>
              <button onClick={closeUnitModal} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="input-label">Nama Satuan</label>
                <input 
                  type="text" 
                  className="input" 
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  placeholder="Misal: Kilogram" 
                />
              </div>
              <div>
                <label className="input-label">Simbol / Singkatan</label>
                <input 
                  type="text" 
                  className="input font-mono" 
                  value={newUnitSymbol}
                  onChange={(e) => setNewUnitSymbol(e.target.value)}
                  placeholder="Misal: kg" 
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={closeUnitModal} className="btn btn-ghost">Batal</button>
                <button onClick={saveUnit} disabled={isSaving || !newUnitName.trim() || !newUnitSymbol.trim()} className="btn btn-primary">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`fixed bottom-6 right-6 px-6 py-3 rounded-xl text-white font-bold shadow-lg z-[9999] ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-500'}`}>{toast.msg}</div>}
    </div>
  )
}
