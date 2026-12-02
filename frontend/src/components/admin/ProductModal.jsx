import { useEffect, useState } from 'react'
import { adminApi } from '../../api/client'
import { cdn } from '../../lib'

const toHandle = (str = '') =>
  str
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export default function ProductModal({ open, product, categories = [], onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '',
    handle: '',
    category: '',
    description: '',
    sellingPrice: '',
    originalPrice: '',
    condition: 'New',
    brand: 'Brator',
    sku: '',
    stockQuantity: '10',
    status: 'active',
    featured: false,
  })
  const [handleEdited, setHandleEdited] = useState(false)
  const [existingImages, setExistingImages] = useState([])
  const [newFiles, setNewFiles] = useState([])
  const [urlInput, setUrlInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    const defaultCat = categories[0]?._id || ''
    if (product) {
      setForm({
        name: product.name || product.title || '',
        handle: product.handle || '',
        category: product.category?._id || product.categoryId || defaultCat,
        description: product.description || product.body_html || '',
        sellingPrice: product.sellingPrice ?? '',
        originalPrice: product.originalPrice ?? '',
        condition: product.condition || 'New',
        brand: product.brand || product.vendor || 'Brator',
        sku: product.sku || '',
        stockQuantity: product.stockQuantity ?? 0,
        status: product.status || 'active',
        featured: Boolean(product.featured),
      })
      setHandleEdited(true)
      setExistingImages(product.images || [])
    } else {
      setForm({
        name: '',
        handle: '',
        category: defaultCat,
        description: '',
        sellingPrice: '',
        originalPrice: '',
        condition: 'New',
        brand: 'Brator',
        sku: '',
        stockQuantity: '10',
        status: 'active',
        featured: false,
      })
      setHandleEdited(false)
      setExistingImages([])
    }
    setNewFiles([])
    setUrlInput('')
    setError('')
  }, [open, product, categories])

  if (!open) return null

  const handleNameChange = (val) => {
    setForm((prev) => ({
      ...prev,
      name: val,
      handle: handleEdited ? prev.handle : toHandle(val),
    }))
  }

  const handleFilePick = (e) => {
    const files = Array.from(e.target.files || [])
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    for (const f of files) {
      if (!allowed.includes(f.type)) {
        setError('Only JPG, JPEG, PNG, and WebP images are allowed.')
        return
      }
      if (f.size > 5 * 1024 * 1024) {
        setError(`"${f.name}" exceeds the 5MB size limit.`)
        return
      }
    }
    setError('')
    setNewFiles((prev) => [
      ...prev,
      ...files.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ])
    e.target.value = ''
  }

  const handleReplaceExisting = (idx, e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowed.includes(f.type)) {
      setError('Only JPG, JPEG, PNG, and WebP images are allowed.')
      return
    }
    setExistingImages((prev) => prev.filter((_, i) => i !== idx))
    setNewFiles((prev) => [...prev, { file: f, preview: URL.createObjectURL(f) }])
  }

  const addUrlImage = () => {
    const trimmed = urlInput.trim()
    if (!trimmed) return
    setExistingImages((prev) => [...prev, trimmed])
    setUrlInput('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Product name is required.')
    if (!form.category) return setError('Please select a category.')
    if (form.sellingPrice === '' || Number(form.sellingPrice) < 0) return setError('Valid selling price is required.')

    setSaving(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('name', form.name.trim())
      fd.append('handle', (form.handle || toHandle(form.name)).trim())
      fd.append('category', form.category)
      fd.append('description', form.description)
      fd.append('sellingPrice', String(form.sellingPrice))
      fd.append('originalPrice', form.originalPrice === '' || form.originalPrice === null ? '' : String(form.originalPrice))
      fd.append('condition', form.condition)
      fd.append('brand', form.brand.trim())
      fd.append('sku', form.sku.trim())
      fd.append('stockQuantity', String(form.stockQuantity))
      fd.append('status', form.status)
      fd.append('featured', String(form.featured))
      fd.append('images', JSON.stringify(existingImages))
      for (const item of newFiles) {
        fd.append('imageFiles', item.file)
      }

      if (product?._id) {
        await adminApi.put(`/products/${product._id}`, fd)
      } else {
        await adminApi.post('/products', fd)
      }
      onSaved?.()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[92vh] w-full max-w-[780px] overflow-y-auto rounded-[8px] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between border-b border-[#e5e5e5] pb-3">
          <h3 className="text-[20px] font-bold text-black">
            {product?._id ? 'Edit Product' : 'Add New Product'}
          </h3>
          <button type="button" onClick={onClose} className="text-[22px] text-[#666666] hover:text-black">×</button>
        </div>

        {error && <div className="mb-4 rounded bg-[#fff5f3] p-3 text-[13px] font-medium text-[#f73312]">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Product Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Brembo Performance Brake Kit"
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Product Handle *</label>
              <input
                type="text"
                required
                value={form.handle}
                onChange={(e) => { setHandleEdited(true); setForm({ ...form, handle: e.target.value }) }}
                placeholder="brembo-performance-brake-kit"
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none focus:border-[#f73312]"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Brand</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Condition</label>
              <select
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none focus:border-[#f73312]"
              >
                {['New', 'OEM', 'Aftermarket', 'Refurbished', 'Used'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Selling Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Original Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                placeholder="Optional"
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">SKU</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Stock Quantity *</label>
              <input
                type="number"
                min="0"
                required
                value={form.stockQuantity}
                onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Product Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="h-[42px] w-full rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none focus:border-[#f73312]"
              >
                <option value="active">Active (Visible on Storefront)</option>
                <option value="draft">Draft (Hidden from Storefront)</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-black">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#f73312]"
                />
                Featured Product
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detailed product description or HTML..."
              className="w-full rounded-[4px] border border-[#cccccc] p-3 text-[14px] outline-none focus:border-[#f73312]"
            />
          </div>

          {/* Product Images */}
          <div className="rounded-[6px] border border-[#e5e5e5] bg-[#f6f7fa] p-4">
            <label className="mb-2 block text-[13px] font-semibold text-black">
              Product Images (JPG, JPEG, PNG, WebP or Image URLs)
            </label>
            <div className="mb-3 flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#262627] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#f73312]">
                Upload Multiple Images
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
              <div className="flex flex-1 min-w-[220px] gap-2">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste Shopify CDN or image URL..."
                  className="h-[38px] flex-1 rounded border border-[#cccccc] bg-white px-3 text-[13px] outline-none"
                />
                <button
                  type="button"
                  onClick={addUrlImage}
                  className="rounded border border-[#262627] bg-white px-3 text-[13px] font-semibold text-black hover:bg-[#262627] hover:text-white"
                >
                  Add URL
                </button>
              </div>
            </div>

            {(existingImages.length > 0 || newFiles.length > 0) && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {existingImages.map((src, idx) => (
                  <div key={`${src}-${idx}`} className="group relative rounded border border-[#e5e5e5] bg-white p-1.5">
                    <img src={cdn(src, 240)} alt="" className="aspect-square w-full object-contain" />
                    <div className="mt-1 flex items-center justify-between gap-1 text-[11px]">
                      <label className="cursor-pointer font-semibold text-[#262627] hover:text-[#f73312]">
                        Replace
                        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={(e) => handleReplaceExisting(idx, e)} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => setExistingImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="font-semibold text-[#f73312] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                {newFiles.map((item, idx) => (
                  <div key={`new-${idx}`} className="relative rounded border border-[#f73312] bg-white p-1.5">
                    <img src={item.preview} alt="" className="aspect-square w-full object-contain" />
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#1b5e20]">New</span>
                      <button
                        type="button"
                        onClick={() => setNewFiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="font-semibold text-[#f73312] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-[#e5e5e5] pt-4">
            <button type="button" onClick={onClose} className="rounded-[4px] border border-[#cccccc] px-5 py-2.5 text-[14px] font-semibold text-black hover:bg-[#f2f2f7]">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-[4px] bg-[#262627] px-6 py-2.5 text-[14px] font-bold text-white hover:bg-[#f73312] disabled:opacity-60">
              {saving ? 'Saving...' : product?._id ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
