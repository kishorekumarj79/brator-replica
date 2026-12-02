import { useEffect, useState } from 'react'
import { adminApi } from '../../api/client'
import { cdn } from '../../lib'

export default function CategoryModal({ open, category, onClose, onSaved }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('active')
  const [image, setImage] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(category?.name || '')
    setDescription(category?.description || '')
    setStatus(category?.status || 'active')
    setImage(category?.image || '')
    setImageFile(null)
    setPreview(category?.image ? cdn(category.image, 300) : '')
    setError('')
  }, [open, category])

  if (!open) return null

  const handleFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowed.includes(f.type)) {
      setError('Only JPG, JPEG, PNG, and WebP images are allowed.')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('Image size must be under 5MB.')
      return
    }
    setError('')
    setImageFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Category name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('name', name.trim())
      fd.append('description', description.trim())
      fd.append('status', status)
      fd.append('showInHomeCategories', 'true')
      if (imageFile) {
        fd.append('imageFile', imageFile)
      } else {
        fd.append('image', image.trim())
      }

      if (category?._id) {
        await adminApi.put(`/categories/${category._id}`, fd)
      } else {
        await adminApi.post('/categories', fd)
      }
      onSaved?.()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-[520px] rounded-[8px] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between border-b border-[#e5e5e5] pb-3">
          <h3 className="text-[20px] font-bold text-black">
            {category?._id ? 'Edit Category' : 'Add New Category'}
          </h3>
          <button type="button" onClick={onClose} className="text-[22px] text-[#666666] hover:text-black">×</button>
        </div>

        {error && <div className="mb-4 rounded bg-[#fff5f3] p-3 text-[13px] font-medium text-[#f73312]">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Category Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Suspension Kits"
              className="h-[44px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief category description..."
              className="w-full rounded-[4px] border border-[#cccccc] p-3 text-[14px] outline-none focus:border-[#f73312]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-[44px] w-full rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none focus:border-[#f73312]"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold text-black">Upload Image</label>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFile}
                className="block w-full text-[13px] text-[#666666] file:mr-3 file:rounded file:border-0 file:bg-[#262627] file:px-3 file:py-2 file:text-[12px] file:font-semibold file:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Or Image URL / CDN Path</label>
            <input
              type="text"
              value={image}
              onChange={(e) => {
                setImage(e.target.value)
                setImageFile(null)
                setPreview(e.target.value ? cdn(e.target.value, 300) : '')
              }}
              placeholder="https://... or files/categories-07.png"
              className="h-[44px] w-full rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
            />
          </div>

          {preview && (
            <div className="flex items-center gap-3 rounded border border-[#e5e5e5] bg-[#f6f7fa] p-3">
              <img src={preview} alt="Category preview" className="h-16 w-16 rounded bg-white object-contain p-1" />
              <div className="flex-1 text-[12px] text-[#666666]">Image Preview</div>
              <button
                type="button"
                onClick={() => { setImage(''); setImageFile(null); setPreview('') }}
                className="text-[12px] font-semibold text-[#f73312] hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[#e5e5e5] pt-4">
            <button type="button" onClick={onClose} className="rounded-[4px] border border-[#cccccc] px-5 py-2.5 text-[14px] font-semibold text-black hover:bg-[#f2f2f7]">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-[4px] bg-[#262627] px-6 py-2.5 text-[14px] font-bold text-white hover:bg-[#f73312] disabled:opacity-60">
              {saving ? 'Saving...' : category?._id ? 'Update Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
