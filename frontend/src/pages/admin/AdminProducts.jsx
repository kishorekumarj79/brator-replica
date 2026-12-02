import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminApi } from '../../api/client'
import { useStore } from '../../context/StoreContext'
import ProductModal from '../../components/admin/ProductModal'
import { cdn, money } from '../../lib'

export default function AdminProducts() {
  const { refreshCatalog } = useStore()
  const [params] = useSearchParams()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [availability, setAvailability] = useState(params.get('availability') || 'all')
  const [status, setStatus] = useState(params.get('status') || 'all')
  const [sort, setSort] = useState('created-descending')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [prodRes, catRes] = await Promise.all([
        adminApi.get('/products', {
          params: {
            search: search.trim() || undefined,
            category: category !== 'all' ? category : undefined,
            availability: availability !== 'all' ? availability : undefined,
            status: status !== 'all' ? status : undefined,
            sort,
            limit: 200,
          },
        }),
        adminApi.get('/categories', { params: { all: 'true' } }),
      ])
      setProducts(prodRes.data.products || [])
      setCategories(catRes.data.categories || [])
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }, [search, category, availability, status, sort])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await adminApi.delete(`/products/${deleteTarget._id}`)
      setDeleteTarget(null)
      await fetchData()
      refreshCatalog()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold text-black">Products</h1>
          <p className="m-0 text-[14px] text-[#666666]">Manage inventory, pricing, images, draft/active status, and featured items.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditing(null); setModalOpen(true) }}
          className="rounded-[5px] bg-[#f73312] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-black"
        >
          + Add Product
        </button>
      </div>

      {/* Filters Bar */}
      <div className="grid gap-3 rounded-[8px] border border-[#e5e5e5] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, brand, SKU..."
          className="h-[42px] rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-[42px] rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="h-[42px] rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none"
        >
          <option value="all">All Availability</option>
          <option value="in-stock">In Stock</option>
          <option value="out-of-stock">Out of Stock</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-[42px] rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="draft">Draft Only</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-[42px] rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none"
        >
          <option value="created-descending">Newest First</option>
          <option value="created-ascending">Oldest First</option>
          <option value="price-ascending">Price: Low to High</option>
          <option value="price-descending">Price: High to Low</option>
          <option value="title-ascending">Name: A to Z</option>
        </select>
      </div>

      {error && <div className="rounded bg-[#fff5f3] p-4 text-[14px] text-[#f73312]">{error}</div>}

      <div className="overflow-x-auto rounded-[8px] border border-[#e5e5e5] bg-white">
        <table className="w-full min-w-[920px] text-left text-[14px]">
          <thead className="border-b border-[#e5e5e5] bg-[#f6f7fa] text-[12px] font-bold uppercase text-[#666666]">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Stock</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Updated</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e5e5]">
            {loading ? (
              <tr><td colSpan={7} className="px-5 py-10 text-center text-[#666666]">Loading products...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={7} className="px-5 py-10 text-center text-[#666666]">No products match your filters.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="hover:bg-[#fafafa]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={cdn(p.images?.[0] || 'files/logo.png', 120)} alt={p.name} className="h-12 w-12 shrink-0 rounded border border-[#e5e5e5] bg-white object-contain p-1" />
                      <div>
                        <p className="m-0 font-bold text-black">{p.name}</p>
                        <p className="m-0 text-[12px] text-[#666666]">
                          {p.brand} {p.sku ? `· SKU: ${p.sku}` : ''} {p.featured && <span className="ml-1 rounded bg-[#fff5f3] px-1.5 py-0.5 text-[10px] font-bold text-[#f73312]">FEATURED</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[13px] font-medium text-[#262627]">{p.type || '—'}</td>
                  <td className="px-5 py-4">
                    <div className="font-bold text-black">{money(p.sellingPrice)}</div>
                    {p.originalPrice > p.sellingPrice && (
                      <s className="text-[12px] text-[#999999]">{money(p.originalPrice)}</s>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`font-semibold ${p.stockQuantity > 0 ? 'text-[#1b5e20]' : 'text-[#d32f2f]'}`}>
                      {p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : 'Out of stock'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                      p.status === 'active' ? 'bg-[#eef7ee] text-[#1b5e20]' : 'bg-[#f2f2f7] text-[#666666]'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[12px] text-[#666666]">
                    {new Date(p.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => { setEditing(p); setModalOpen(true) }}
                        className="rounded border border-[#262627] px-3 py-1.5 text-[12px] font-semibold text-black hover:bg-[#262627] hover:text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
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

      <ProductModal
        open={modalOpen}
        product={editing}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={() => { fetchData(); refreshCatalog() }}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-[420px] rounded-[8px] bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-[18px] font-bold text-black">Delete Product</h3>
            <p className="mb-5 text-[14px] text-[#666666]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded border border-[#cccccc] px-4 py-2 text-[13px] font-semibold text-black">
                Cancel
              </button>
              <button type="button" onClick={handleDelete} className="rounded bg-[#f73312] px-4 py-2 text-[13px] font-bold text-white hover:bg-black">
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
