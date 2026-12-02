import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../api/client'
import { useStore } from '../../context/StoreContext'
import CategoryModal from '../../components/admin/CategoryModal'
import { cdn } from '../../lib'

export default function AdminCategories() {
  const { refreshCatalog } = useStore()
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  // Safe delete dialog state
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [reassignId, setReassignId] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await adminApi.get('/categories', {
        params: { all: 'true', search: search.trim() || undefined },
      })
      setCategories(data.categories || [])
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load categories.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleToggleStatus = async (cat) => {
    const nextStatus = cat.status === 'active' ? 'inactive' : 'active'
    try {
      await adminApi.put(`/categories/${cat._id}`, { status: nextStatus })
      await fetchCategories()
      refreshCatalog()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update category status.')
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleteError('')
    try {
      const params = reassignId ? { reassignTo: reassignId } : undefined
      await adminApi.delete(`/categories/${deleteTarget._id}`, { params })
      setDeleteTarget(null)
      setReassignId('')
      await fetchCategories()
      refreshCatalog()
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Unable to delete category.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-black">Categories</h1>
          <p className="m-0 text-[14px] text-[#666666]">Manage automotive categories synced with MongoDB and the storefront.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditing(null); setModalOpen(true) }}
          className="rounded-[5px] bg-[#f73312] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-black"
        >
          + Add Category
        </button>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-3 rounded-[8px] border border-[#e5e5e5] bg-white p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories by name or description..."
          className="h-[42px] flex-1 min-w-[220px] rounded-[4px] border border-[#cccccc] px-4 text-[14px] outline-none focus:border-[#f73312]"
        />
        <span className="text-[13px] font-semibold text-[#666666]">{categories.length} category(s)</span>
      </div>

      {error && <div className="rounded bg-[#fff5f3] p-4 text-[14px] text-[#f73312]">{error}</div>}

      <div className="overflow-x-auto rounded-[8px] border border-[#e5e5e5] bg-white">
        <table className="w-full min-w-[780px] text-left text-[14px]">
          <thead className="border-b border-[#e5e5e5] bg-[#f6f7fa] text-[12px] font-bold uppercase text-[#666666]">
            <tr>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Description</th>
              <th className="px-5 py-3.5">Products</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Updated</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e5e5]">
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-[#666666]">Loading categories...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-[#666666]">No categories found.</td></tr>
            ) : (
              categories.map((c) => (
                <tr key={c._id} className="hover:bg-[#fafafa]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={cdn(c.image || 'files/categories-07.png', 100)} alt={c.name} className="h-11 w-11 rounded border border-[#e5e5e5] bg-white object-contain p-1" />
                      <div>
                        <p className="m-0 font-bold text-black">{c.name}</p>
                        <p className="m-0 text-[12px] text-[#999999]">/{c.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[260px] px-5 py-4 text-[13px] text-[#666666]">
                    <p className="m-0 line-clamp-2">{c.description || '—'}</p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-black">{c.productCount ?? 0}</td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(c)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                        c.status === 'active' ? 'bg-[#eef7ee] text-[#1b5e20]' : 'bg-[#f2f2f7] text-[#666666]'
                      }`}
                    >
                      {c.status}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-[12px] text-[#666666]">
                    <div>{new Date(c.updatedAt).toLocaleDateString()}</div>
                    <div className="text-[11px] text-[#999999]">Created {new Date(c.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => { setEditing(c); setModalOpen(true) }}
                        className="rounded border border-[#262627] px-3 py-1.5 text-[12px] font-semibold text-black hover:bg-[#262627] hover:text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => { setDeleteTarget(c); setReassignId(''); setDeleteError('') }}
                        className="rounded border border-[#f73312] px-3 py-1.5 text-[12px] font-semibold text-[#f73312] hover:bg-[#f73312] hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <CategoryModal
        open={modalOpen}
        category={editing}
        onClose={() => setModalOpen(false)}
        onSaved={() => { fetchCategories(); refreshCatalog() }}
      />

      {/* Safe Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-[460px] rounded-[8px] bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-[18px] font-bold text-black">Delete Category: {deleteTarget.name}</h3>
            {(deleteTarget.productCount ?? 0) > 0 ? (
              <div className="mb-4 space-y-3">
                <p className="m-0 rounded bg-[#fff5f3] p-3 text-[13px] font-medium text-[#f73312]">
                  This category currently contains <strong>{deleteTarget.productCount}</strong> product(s). To delete it safely without breaking product references, select another category to reassign those products to:
                </p>
                <select
                  value={reassignId}
                  onChange={(e) => setReassignId(e.target.value)}
                  className="h-[42px] w-full rounded border border-[#cccccc] bg-white px-3 text-[14px]"
                >
                  <option value="">-- Select target category --</option>
                  {categories
                    .filter((c) => c._id !== deleteTarget._id)
                    .map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                </select>
              </div>
            ) : (
              <p className="mb-4 text-[14px] text-[#666666]">
                Are you sure you want to permanently delete "{deleteTarget.name}"?
              </p>
            )}

            {deleteError && <p className="mb-3 text-[13px] font-semibold text-[#f73312]">{deleteError}</p>}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded border border-[#cccccc] px-4 py-2 text-[13px] font-semibold text-black">
                Cancel
              </button>
              <button type="button" onClick={handleDeleteConfirm} className="rounded bg-[#f73312] px-4 py-2 text-[13px] font-bold text-white hover:bg-black">
                {(deleteTarget.productCount ?? 0) > 0 ? 'Reassign & Delete' : 'Delete Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
