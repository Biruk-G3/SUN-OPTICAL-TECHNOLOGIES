import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

/** Picks the bilingual name/description based on the current language. */
export function productName(product, language) {
  if (!product) return ''
  return (language === 'am' ? product.name_am : product.name_en) || product.name_en
}
export function productDescription(product, language) {
  if (!product) return ''
  return (language === 'am' ? product.description_am : product.description_en) || product.description_en
}

/** Formats a price for display. Falls back to '—' if there's no price set. */
export function formatPrice(price) {
  if (price === null || price === undefined || price === '') return '—'
  const n = Number(price)
  if (Number.isNaN(n)) return '—'
  return `${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ETB`
}

function mapProductRow(row) {
  return {
    id: row.id,
    name_en: row.name_en,
    name_am: row.name_am,
    brand: row.brand,
    category: row.category,
    price: row.price,
    description_en: row.description_en,
    description_am: row.description_am,
    image_url: row.image_url,
    gallery: row.gallery || [],
    is_active: row.is_active,
    sort_order: row.sort_order,
    created_at: row.created_at,
    // Flatten the joined product_branches rows into a plain array of
    // branch ids, matching the same shape useBranches() uses for services.
    branchIds: (row.product_branches || []).map(pb => pb.branch_id),
  }
}

/**
 * Fetches products (with their branch availability) from Supabase.
 * Pass { activeOnly: true } on public-facing pages so deactivated/draft
 * products don't show up for customers. Admin views default to seeing
 * everything (drafts included).
 *
 * Usage:
 *   const { products, loading, error, refetch, getProductById,
 *           getProductsByBranch, brands, categories } = useProducts()
 */
export function useProducts({ activeOnly = false } = {}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let query = supabase
        .from('products')
        .select('*, product_branches(branch_id)')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
      if (activeOnly) query = query.eq('is_active', true)
      const { data, error } = await query
      if (error) throw error
      setProducts((data || []).map(mapProductRow))
    } catch (e) {
      console.error('[SOT] useProducts: failed to fetch products:', e)
      setError(e)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [activeOnly])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const getProductById = useCallback(
    (id) => products.find((p) => p.id === id),
    [products]
  )

  const getProductsByBranch = useCallback(
    (branchId) => {
      if (!branchId) return products
      return products.filter((p) => p.branchIds.includes(branchId))
    },
    [products]
  )

  // Distinct brands/categories currently in use, for filter dropdowns —
  // derived from live data rather than a fixed list, since admins add
  // these freely.
  const brands = [...new Set(products.map(p => p.brand).filter(Boolean))].sort()
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort()

  return {
    products, loading, error, refetch: fetchProducts,
    getProductById, getProductsByBranch, brands, categories,
  }
}

/**
 * Uploads a single image file to the product-images storage bucket and
 * returns its public URL. Used by the admin Products tab when adding or
 * editing a product's photo(s).
 */
export async function uploadProductImage(file) {
  const ext = file.name.split('.').pop()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from('product-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}

/** Deletes an image from the product-images bucket given its public URL. */
export async function deleteProductImage(publicUrl) {
  if (!publicUrl) return
  try {
    const path = publicUrl.split('/product-images/')[1]
    if (!path) return
    await supabase.storage.from('product-images').remove([path])
  } catch (e) {
    console.warn('[SOT] deleteProductImage: failed to remove old image:', e)
  }
}