'use client'

import { useState, useEffect } from 'react'
import { api, Category, Unit } from '@/lib/api'

export function useAdminMasterData() {
  const [categories, setCategories] = useState<Category[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  
  // Category State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [isDeletingCategory, setIsDeletingCategory] = useState<string | null>(null)

  // Unit State
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null)
  const [newUnitName, setNewUnitName] = useState('')
  const [newUnitSymbol, setNewUnitSymbol] = useState('')
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false)
  const [isDeletingUnit, setIsDeletingUnit] = useState<string | null>(null)

  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [catRes, unitRes] = await Promise.all([
        api.categories.list(),
        api.units.list()
      ])
      setCategories(catRes.categories || [])
      setUnits(unitRes.units || [])
    } catch (err) {
      console.error(err)
      setToast({ msg: 'Gagal memuat master data', type: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  // --- Categories ---
  const openCategoryModal = (cat: Category | null = null) => {
    setEditingCategory(cat)
    setNewCategoryName(cat ? cat.name : '')
    setIsCategoryModalOpen(true)
  }

  const closeCategoryModal = () => {
    setIsCategoryModalOpen(false)
    setEditingCategory(null)
    setNewCategoryName('')
  }

  const saveCategory = async () => {
    if (!newCategoryName.trim()) return
    setIsSaving(true)
    try {
      if (editingCategory) {
        await api.admin.updateCategory(editingCategory.id, newCategoryName)
        setToast({ msg: 'Kategori berhasil diperbarui', type: 'success' })
      } else {
        await api.admin.createCategory(newCategoryName)
        setToast({ msg: 'Kategori berhasil ditambahkan', type: 'success' })
      }
      await loadData()
      closeCategoryModal()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menyimpan kategori', type: 'error' })
    } finally {
      setIsSaving(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const deleteCategory = async (id: string) => {
    if (!confirm('Hapus kategori ini?')) return
    setIsDeletingCategory(id)
    try {
      await api.admin.deleteCategory(id)
      setToast({ msg: 'Kategori berhasil dihapus', type: 'success' })
      await loadData()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menghapus kategori', type: 'error' })
    } finally {
      setIsDeletingCategory(null)
      setTimeout(() => setToast(null), 3000)
    }
  }

  // --- Units ---
  const openUnitModal = (unit: Unit | null = null) => {
    setEditingUnit(unit)
    setNewUnitName(unit ? unit.name : '')
    setNewUnitSymbol(unit ? unit.symbol : '')
    setIsUnitModalOpen(true)
  }

  const closeUnitModal = () => {
    setIsUnitModalOpen(false)
    setEditingUnit(null)
    setNewUnitName('')
    setNewUnitSymbol('')
  }

  const saveUnit = async () => {
    if (!newUnitName.trim() || !newUnitSymbol.trim()) return
    setIsSaving(true)
    try {
      if (editingUnit) {
        await api.admin.updateUnit(editingUnit.id, { name: newUnitName, symbol: newUnitSymbol })
        setToast({ msg: 'Satuan berhasil diperbarui', type: 'success' })
      } else {
        await api.admin.createUnit({ name: newUnitName, symbol: newUnitSymbol })
        setToast({ msg: 'Satuan berhasil ditambahkan', type: 'success' })
      }
      await loadData()
      closeUnitModal()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menyimpan satuan', type: 'error' })
    } finally {
      setIsSaving(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const deleteUnit = async (id: string) => {
    if (!confirm('Hapus satuan ini?')) return
    setIsDeletingUnit(id)
    try {
      await api.admin.deleteUnit(id)
      setToast({ msg: 'Satuan berhasil dihapus', type: 'success' })
      await loadData()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menghapus satuan', type: 'error' })
    } finally {
      setIsDeletingUnit(null)
      setTimeout(() => setToast(null), 3000)
    }
  }

  return {
    categories, units, isLoading, toast,
    
    // Category Modal Props
    isCategoryModalOpen, editingCategory, newCategoryName, setNewCategoryName,
    openCategoryModal, closeCategoryModal, saveCategory, deleteCategory, isDeletingCategory,

    // Unit Modal Props
    isUnitModalOpen, editingUnit, newUnitName, setNewUnitName, newUnitSymbol, setNewUnitSymbol,
    openUnitModal, closeUnitModal, saveUnit, deleteUnit, isDeletingUnit,

    isSaving
  }
}
