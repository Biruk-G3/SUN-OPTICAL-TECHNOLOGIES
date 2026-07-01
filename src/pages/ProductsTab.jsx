import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { uploadProductImage, deleteProductImage, formatPrice } from '../hooks/useProducts'

// ─── Small icon set for this tab's own chrome ──────────────────────────────
const Icon = {
  plus:   <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/>,
  trash:  <><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></>,
  edit:   <path d="M17.414 2.586a2 2 0 010 2.828l-1.086 1.086-2.828-2.828 1.086-1.086a2 2 0 012.828 0zM12.086 6.5L3 15.586V18.5h2.914l9.086-9.086-2.914-2.914z"/>,
  x:      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>,
  eyeOff: <path d="M2 4.27l1.28-1.27 16.72 16.72-1.27 1.27-3.02-3.02c-1.12.4-2.34.63-3.71.63-5 0-9.27-3.11-11-7.5.87-2.22 2.37-4.11 4.24-5.44L2 4.27zM12 7a5 5 0 015 5c0 .64-.13 1.24-.36 1.8l-1.55-1.55c.07-.24.11-.5.11-.75a3.19 3.19 0 00-3.19-3.19c-.25 0-.51.04-.75.11L9.71 7.07c.72-.24 1.49-.37 2.29-.37zm-1.94 3.19L12.94 13a3.16 3.16 0 01-2.88-2.81z"/>,
  eyeOn:  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>,
  image:  <path fillRule="evenodd" d="M4 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V4a1 1 0 00-1-1H4zm12 12H4V5h12v10zM8.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm-3.5 4l3-3.5 2 2.5 3-4 3.5 5H5z" clipRule="evenodd"/>,
  tag:    <path d="M20.59 13.41L13.42 20.58c-.36.36-.86.58-1.41.58s-1.05-.22-1.41-.58L2 12V2h10l8.59 8.59c.78.78.78 2.04 0 2.82zM6.5 5C5.67 5 5 5.67 5 6.5S5.67 8 6.5 8 8 7.33 8 6.5 7.33 5 6.5 5z"/>,
}

function Ico({ d, size = 'w-4 h-4', vb = '0 0 20 20' }) {
  return (
    <svg className={size} viewBox={vb} fill="currentColor">
      {typeof d === 'string' ? <path d={d} /> : d}
    </svg>
  )
}

// ─── Create / edit form ─────────────────────────────────────────────────────
function ProductForm({ initial, branches, onCancel, onSaved }) {
  const isEdit = !!initial
  const [form, setForm] = useState({
    name_en: initial?.name_en || '',
    name_am: initial?.name_am || '',
    brand: initial?.brand || '',
    category: initial?.category || '',
    price: initial?.price ?? '',
    description_en: initial?.description_en || '',
    description_am: initial?.description_am || '',
    is_active: initial?.is_active ?? true,
    branchIds: initial?.branchIds || [],
  })
  const [imageUrl, setImageUrl] = useState(initial?.image_url || '')
  const [gallery, setGallery] = useState(initial?.gallery || [])
  const [uploadingMain, setUploadingMain] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function toggleBranch(branchId) {
    setForm(prev => ({
      ...prev,
      branchIds: prev.branchIds.includes(branchId)
        ? prev.branchIds.filter(id => id !== branchId)
        : [...prev.branchIds, branchId],
    }))
  }

  async function handleMainImage(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingMain(true)
    setError(null)
    try {
      const url = await uploadProductImage(file)
      setImageUrl(url)
    } catch (e) {
      console.error('[SOT] main image upload:', e)
      setError('Failed to upload the image. Please try again.')
    } finally {
      setUploadingMain(false)
    }
  }

  async function handleGalleryAdd(e) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploadingGallery(true)
    setError(null)
    try {
      const urls = await Promise.all(files.map(uploadProductImage))
      setGallery(prev => [...prev, ...urls])
    } catch (e) {
      console.error('[SOT] gallery upload:', e)
      setError('Failed to upload one or more images. Please try again.')
    } finally {
      setUploadingGallery(false)
    }
  }

  function removeGalleryImage(url) {
    setGallery(prev => prev.filter(u => u !== url))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name_en.trim()) {
      setError('Please enter the product name in English.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name_en: form.name_en.trim(),
        name_am: form.name_am.trim() || null,
        brand: form.brand.trim() || null,
        category: form.category.trim() || null,
        price: form.price === '' ? null : Number(form.price),
        description_en: form.description_en.trim() || null,
        description_am: form.description_am.trim() || null,
        image_url: imageUrl || null,
        gallery,
        is_active: form.is_active,
      }

      let productId = initial?.id
      if (isEdit) {
        const { error: err } = await supabase.from('products').update(payload).eq('id', productId)
        if (err) throw err
      } else {
        const { data, error: err } = await supabase.from('products').insert([payload]).select('id').single()
        if (err) throw err
        productId = data.id
      }

      // Sync product_branches: replace the full set with whatever is
      // currently checked. Simple and correct for the sizes this list
      // will realistically reach.
      const { error: delErr } = await supabase.from('product_branches').delete().eq('product_id', productId)
      if (delErr) throw delErr
      if (form.branchIds.length) {
        const rows = form.branchIds.map(branch_id => ({ product_id: productId, branch_id }))
        const { error: insErr } = await supabase.from('product_branches').insert(rows)
        if (insErr) throw insErr
      }

      onSaved()
    } catch (e) {
      console.error('[SOT] ProductForm save:', e)
      setError('Failed to save the product. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const inp = 'w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all'
  const label = 'block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2'

  return (
    <div className="bg-gray-50 dark:bg-gray-700/40 rounded-2xl border border-gray-200 dark:border-gray-600 p-6 mb-6">
      <h3 className="font-bold text-gray-900 dark:text-white mb-1">{isEdit ? 'Edit Product' : 'New Product'}</h3>
      <p className="text-gray-400 dark:text-gray-500 text-sm mb-5">
        {isEdit
          ? 'Changes apply immediately across the site.'
          : 'The product becomes visible on the public catalog right away (unless marked inactive).'}
      </p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Name (English)</label>
            <input type="text" className={inp} placeholder="e.g. Ray-Ban Aviator Classic"
              value={form.name_en} onChange={e => set('name_en', e.target.value)} required />
          </div>
          <div>
            <label className={label}>Name (Amharic) — optional</label>
            <input type="text" className={inp} placeholder="የፍሬም ስም"
              value={form.name_am} onChange={e => set('name_am', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={label}>Brand</label>
            <input type="text" className={inp} placeholder="e.g. Ray-Ban"
              value={form.brand} onChange={e => set('brand', e.target.value)} />
          </div>
          <div>
            <label className={label}>Category / Style</label>
            <input type="text" className={inp} placeholder="e.g. Aviator, Sunglasses"
              value={form.category} onChange={e => set('category', e.target.value)} />
          </div>
          <div>
            <label className={label}>Price (ETB)</label>
            <input type="number" min="0" step="0.01" className={inp} placeholder="e.g. 2500"
              value={form.price} onChange={e => set('price', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Description (English)</label>
            <textarea rows={3} className={inp} placeholder="Short description shown to customers"
              value={form.description_en} onChange={e => set('description_en', e.target.value)} />
          </div>
          <div>
            <label className={label}>Description (Amharic) — optional</label>
            <textarea rows={3} className={inp} placeholder="ለደንበኞች የሚታይ አጭር መግለጫ"
              value={form.description_am} onChange={e => set('description_am', e.target.value)} />
          </div>
        </div>

        {/* Main image */}
        <div>
          <label className={label}>Main Photo</label>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 flex items-center justify-center shrink-0">
              {imageUrl
                ? <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                : <Ico d={Icon.image} size="w-6 h-6" className="text-gray-300" />}
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 cursor-pointer transition-all">
              {uploadingMain ? <div className="spinner w-4 h-4" /> : <Ico d={Icon.plus} size="w-4 h-4" />}
              {imageUrl ? 'Replace photo' : 'Upload photo'}
              <input type="file" accept="image/*" className="hidden" onChange={handleMainImage} disabled={uploadingMain} />
            </label>
          </div>
        </div>

        {/* Gallery */}
        <div>
          <label className={label}>Additional Photos — optional</label>
          <div className="flex flex-wrap items-center gap-3">
            {gallery.map(url => (
              <div key={url} className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600 group">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeGalleryImage(url)}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-all">
                  <Ico d={Icon.x} size="w-4 h-4" />
                </button>
              </div>
            ))}
            <label className="w-16 h-16 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-300 dark:text-gray-500 hover:text-primary hover:border-primary/40 cursor-pointer transition-all">
              {uploadingGallery ? <div className="spinner w-4 h-4" /> : <Ico d={Icon.plus} size="w-5 h-5" />}
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryAdd} disabled={uploadingGallery} />
            </label>
          </div>
        </div>

        {/* Branch availability */}
        <div>
          <label className={label}>Available At</label>
          {branches.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">No branches found.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {branches.map(b => (
                <button key={b.id} type="button" onClick={() => toggleBranch(b.id)}
                  className={`text-sm font-medium px-3.5 py-2 rounded-xl border transition-all ${
                    form.branchIds.includes(b.id)
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-primary/40'
                  }`}>
                  {b.name}
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            {form.branchIds.length === 0
              ? "Not assigned to any branch yet — it won't show as available anywhere."
              : `Available at ${form.branchIds.length} branch${form.branchIds.length !== 1 ? 'es' : ''}.`}
          </p>
        </div>

        <label className="flex items-center gap-3 cursor-pointer w-fit">
          <button type="button" role="switch" aria-checked={form.is_active}
            onClick={() => set('is_active', !form.is_active)}
            className="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none"
            style={{ background: form.is_active ? '#29ABE2' : '#cbd5e1' }}>
            <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300"
              style={{ transform: form.is_active ? 'translateX(20px)' : 'translateX(0)' }} />
          </button>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
            {form.is_active ? 'Active — visible on the public catalog' : 'Inactive — hidden from customers'}
          </span>
        </label>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" disabled={saving || uploadingMain || uploadingGallery} className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold disabled:opacity-60">
            {saving ? <span className="flex items-center gap-2"><div className="spinner w-4 h-4" />Saving…</span> : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
          <button type="button" onClick={onCancel} className="px-6 py-3 rounded-xl text-sm font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

// ─── Single product row ─────────────────────────────────────────────────────
function ProductRow({ product, branches, busy, onEdit, onToggleActive, onDelete }) {
  const branchNames = product.branchIds
    .map(id => branches.find(b => b.id === id)?.name)
    .filter(Boolean)

  return (
    <div className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-700 flex items-center justify-center shrink-0">
        {product.image_url
          ? <img src={product.image_url} alt="" className="w-full h-full object-cover" />
          : <Ico d={Icon.image} size="w-5 h-5" className="text-gray-300 dark:text-gray-600" />}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900 dark:text-white text-sm truncate">{product.name_en}</span>
          {!product.is_active && (
            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 px-2 py-0.5 rounded-full shrink-0">
              Inactive
            </span>
          )}
        </div>
        <div className="text-xs text-gray-400 dark:text-gray-500 truncate">
          {[product.brand, product.category].filter(Boolean).join(' · ') || '—'}
          {' · '}{formatPrice(product.price)}
        </div>
        <div className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">
          {branchNames.length ? `Available at ${branchNames.join(', ')}` : 'Not assigned to any branch'}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={() => onToggleActive(product)} disabled={busy === 'toggle'}
          title={product.is_active ? 'Deactivate (hide from customers)' : 'Activate (show to customers)'}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50">
          {busy === 'toggle' ? <div className="spinner w-3.5 h-3.5" /> : <Ico d={product.is_active ? Icon.eyeOn : Icon.eyeOff} size="w-4 h-4" />}
        </button>
        <button onClick={() => onEdit(product)}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
          <Ico d={Icon.edit} size="w-4 h-4" />
        </button>
        <button onClick={() => onDelete(product)} disabled={busy === 'delete'}
          title="Delete permanently"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all disabled:opacity-50">
          {busy === 'delete' ? <div className="spinner w-3.5 h-3.5" /> : <Ico d={Icon.trash} size="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

// ─── Main tab ────────────────────────────────────────────────────────────────
// Receives `products` / `loading` / `error` / `refetch` as props — owned by a
// single useProducts() call in AdminPage.jsx, the same pattern used for
// services and branches — so edits made here are immediately visible to the
// public catalog's filters without a page reload.
export default function ProductsTab({ products = [], loading, error, refetch, branches = [] }) {
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [busyId, setBusyId] = useState(null) // { id, action: 'toggle' | 'delete' }
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort()

  const filtered = products.filter(p => {
    if (categoryFilter && p.category !== categoryFilter) return false
    if (search) {
      const q = search.toLowerCase()
      const haystack = `${p.name_en} ${p.name_am || ''} ${p.brand || ''} ${p.category || ''}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })

  function startCreate() {
    setEditingProduct(null)
    setShowForm(true)
  }
  function startEdit(product) {
    setEditingProduct(product)
    setShowForm(true)
  }
  function closeForm() {
    setShowForm(false)
    setEditingProduct(null)
  }
  async function onSaved() {
    closeForm()
    await refetch()
  }

  async function toggleActive(product) {
    setBusyId({ id: product.id, action: 'toggle' })
    try {
      const { error: err } = await supabase
        .from('products')
        .update({ is_active: !product.is_active })
        .eq('id', product.id)
      if (err) throw err
      await refetch()
    } catch (e) {
      console.error('[SOT] toggleActive product:', e)
      alert('Failed to update the product status. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  async function deleteProduct(product) {
    if (!confirm(`Permanently delete "${product.name_en}"? This can't be undone.`)) return
    setBusyId({ id: product.id, action: 'delete' })
    try {
      const { error: err } = await supabase.from('products').delete().eq('id', product.id)
      if (err) throw err
      // Best-effort cleanup of the uploaded photos — not blocking on failure.
      await Promise.all([
        deleteProductImage(product.image_url),
        ...(product.gallery || []).map(deleteProductImage),
      ])
      await refetch()
    } catch (e) {
      console.error('[SOT] deleteProduct:', e)
      alert('Failed to delete the product. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  const sel = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all'

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Products</h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-0.5">
            Manage the frame catalog and which branches carry each product. Inactive products stay editable but are hidden from the public site.
          </p>
        </div>
        {!showForm && (
          <button onClick={startCreate}
            className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-primary text-white hover:opacity-90 shadow-sm shrink-0">
            <Ico d={Icon.plus} size="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      {showForm && (
        <ProductForm
          initial={editingProduct}
          branches={branches}
          onCancel={closeForm}
          onSaved={onSaved}
        />
      )}

      {!showForm && products.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input type="text" placeholder="Search by name, brand, category…" value={search}
            onChange={e => setSearch(e.target.value)} className={`${sel} flex-1`} />
          <select className={sel} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-gray-300 dark:text-gray-600">
          <div className="spinner w-5 h-5" /><span className="text-sm">Loading…</span>
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Couldn't load products</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Check your connection and try refreshing.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">No products yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Add your first product above.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">No products match your search</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Try a different search term or category.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map(product => (
            <ProductRow
              key={product.id}
              product={product}
              branches={branches}
              busy={busyId?.id === product.id ? busyId.action : null}
              onEdit={startEdit}
              onToggleActive={toggleActive}
              onDelete={deleteProduct}
            />
          ))}
        </div>
      )}
    </div>
  )
}