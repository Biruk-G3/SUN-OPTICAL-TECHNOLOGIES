import { useState, useMemo, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useProducts, productName, productDescription, formatPrice } from '../hooks/useProducts'
import { useBranches } from '../hooks/useBranches'

// ─── Icons ───────────────────────────────────────────────────────────────────
const Icon = {
  search:  <path fillRule="evenodd" d="M8 3a5 5 0 100 10A5 5 0 008 3zM0 8a8 8 0 1114.32 4.906l3.387 3.387a1 1 0 01-1.414 1.414l-3.387-3.387A8 8 0 010 8z" clipRule="evenodd"/>,
  x:       <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>,
  image:   <path fillRule="evenodd" d="M4 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V4a1 1 0 00-1-1H4zm12 12H4V5h12v10zM8.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm-3.5 4l3-3.5 2 2.5 3-4 3.5 5H5z" clipRule="evenodd"/>,
  pin:     <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>,
  chevron: <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>,
}
function Ico({ d, size = 'w-4 h-4', vb = '0 0 20 20' }) {
  return <svg className={size} viewBox={vb} fill="currentColor">{typeof d === 'string' ? <path d={d} /> : d}</svg>
}

// ─── Product Card ────────────────────────────────────────────────────────────
function ProductCard({ product, language, t, onSelect }) {
  const name = productName(product, language)
  return (
    <button
      onClick={() => onSelect(product)}
      className="group text-left bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
    >
      <div className="aspect-square bg-sot-gray relative overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <Ico d={Icon.image} size="w-10 h-10" />
          </div>
        )}
        {product.brand && (
          <span className="absolute top-3 left-3 badge bg-white/90 text-sot-dark text-[10px] shadow-sm">
            {product.brand}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-sot-dark text-[15px] leading-tight line-clamp-2 min-h-[38px]">
          {name}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-primary font-bold text-sm">{formatPrice(product.price)}</span>
          {product.category && (
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">
              {product.category}
            </span>
          )}
        </div>
        <p className="text-[11px] text-gray-400 mt-2 flex items-center gap-1">
          <Ico d={Icon.pin} size="w-3 h-3" />
          {t('products.card.available_at').replace('{count}', product.branchIds.length)}
        </p>
      </div>
    </button>
  )
}

// ─── Product Detail Modal ────────────────────────────────────────────────────
function ProductModal({ product, branches, language, t, onClose }) {
  const [activeImage, setActiveImage] = useState(product.image_url || (product.gallery?.[0] ?? ''))
  const images = [product.image_url, ...(product.gallery || [])].filter(Boolean)
  const availableBranches = branches.filter(b => product.branchIds.includes(b.id))

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 shadow-md text-gray-500 hover:text-sot-dark transition-colors"
          aria-label={t('products.detail.close')}
        >
          <Ico d={Icon.x} size="w-4 h-4" />
        </button>

        <div className="grid sm:grid-cols-2 gap-0">
          {/* Images */}
          <div className="bg-sot-gray">
            <div className="aspect-square overflow-hidden">
              {activeImage ? (
                <img src={activeImage} alt={productName(product, language)} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <Ico d={Icon.image} size="w-14 h-14" />
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`w-14 h-14 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                      activeImage === img ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-6 sm:p-8">
            {product.brand && (
              <span className="badge-primary text-[10px] mb-3">{product.brand}</span>
            )}
            <h2 className="text-2xl font-bold text-sot-dark leading-tight mb-2">
              {productName(product, language)}
            </h2>
            <p className="text-primary font-bold text-xl mb-4">{formatPrice(product.price)}</p>

            {productDescription(product, language) && (
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                {productDescription(product, language)}
              </p>
            )}

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                {t('products.detail.available_at_branches')}
              </p>
              {availableBranches.length === 0 ? (
                <p className="text-sm text-gray-400">{t('products.detail.no_branches')}</p>
              ) : (
                <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {availableBranches.map(b => (
                    <li key={b.id} className="flex items-center gap-2 text-sm text-gray-600">
                      <Ico d={Icon.pin} size="w-3.5 h-3.5" />
                      {b.name}{b.isHQ ? ' (HQ)' : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Link
              to="/booking"
              className="btn-primary w-full justify-center mt-6"
            >
              {t('products.detail.book_now')}
              <Ico d={Icon.chevron} size="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const { t, language } = useLanguage()
  const { products, loading, brands, categories } = useProducts({ activeOnly: true })
  const { branches } = useBranches()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [brandFilter, setBrandFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [selected, setSelected] = useState(null)

  const hasActiveFilters = search || categoryFilter || brandFilter || branchFilter || minPrice || maxPrice

  const clearFilters = () => {
    setSearch(''); setCategoryFilter(''); setBrandFilter('')
    setBranchFilter(''); setMinPrice(''); setMaxPrice('')
  }

  const filtered = useMemo(() => {
    return products.filter(p => {
      if (categoryFilter && p.category !== categoryFilter) return false
      if (brandFilter && p.brand !== brandFilter) return false
      if (branchFilter && !p.branchIds.includes(branchFilter)) return false
      if (minPrice && (p.price === null || Number(p.price) < Number(minPrice))) return false
      if (maxPrice && (p.price === null || Number(p.price) > Number(maxPrice))) return false
      if (search) {
        const haystack = `${p.name_en} ${p.name_am || ''} ${p.brand || ''} ${p.category || ''}`.toLowerCase()
        if (!haystack.includes(search.toLowerCase())) return false
      }
      return true
    })
  }, [products, search, categoryFilter, brandFilter, branchFilter, minPrice, maxPrice])

  const sel = 'px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm text-sot-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all'

  return (
    <>
      <Helmet>
        <title>{t('products.hero.title')} — Sun Optical Technologies</title>
        <meta name="description" content="Browse frames, sunglasses, and lenses available across Sun Optical Technologies branches in Addis Ababa." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/products" />
        <meta property="og:title" content={`${t('products.hero.title')} — Sun Optical Technologies`} />
        <meta property="og:description" content="Browse our catalog of frames, sunglasses, and lenses." />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/products" />
      </Helmet>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-sot-dark overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-primary/10" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-primary/5" />
        </div>
        <div className="container-sot relative py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mb-5">
              {t('products.hero.title')}
            </h1>
            <p className="text-white/60 text-lg md:text-xl leading-relaxed max-w-xl">
              {t('products.hero.subtitle')}
            </p>
          </div>
        </div>
        <div className="h-12 bg-sot-gray" style={{ clipPath: 'ellipse(60% 100% at 50% 100%)' }} />
      </section>

      {/* ── Filter bar ────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray py-6 sticky top-16 md:top-20 z-30 border-b border-gray-200/80 shadow-sm">
        <div className="container-sot">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="relative col-span-2 sm:col-span-3 lg:col-span-2">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Ico d={Icon.search} size="w-4 h-4" />
              </div>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t('products.filter.search_placeholder')}
                className={`${sel} w-full pl-9`}
              />
            </div>

            <select className={sel} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
              <option value="">{t('products.filter.all_categories')}</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <select className={sel} value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
              <option value="">{t('products.filter.all_brands')}</option>
              {brands.map(b => <option key={b} value={b}>{b}</option>)}
            </select>

            <select className={sel} value={branchFilter} onChange={e => setBranchFilter(e.target.value)}>
              <option value="">{t('products.filter.all_branches')}</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>

            <div className="flex gap-2 col-span-2 sm:col-span-1">
              <input
                type="number"
                inputMode="numeric"
                min="0"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                placeholder={t('products.filter.price_min')}
                className={`${sel} w-full`}
              />
              <input
                type="number"
                inputMode="numeric"
                min="0"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                placeholder={t('products.filter.price_max')}
                className={`${sel} w-full`}
              />
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-3 flex items-center gap-3">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-sot-dark">{filtered.length}</span> {t('products.filter.results')}
              </p>
              <button onClick={clearFilters} className="text-xs text-gray-400 underline hover:text-gray-600">
                {t('products.filter.clear')}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── Product Grid ──────────────────────────────────────────────────── */}
      <section className="bg-sot-gray section-padding pt-10">
        <div className="container-sot">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-100" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-4/5" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Ico d={Icon.image} size="w-8 h-8" vb="0 0 20 20" />
              </div>
              <p className="text-gray-500 font-medium">{t('products.empty.title')}</p>
              <p className="text-gray-400 text-sm mt-1">{t('products.empty.subtitle')}</p>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="btn-primary mt-4 text-sm">
                  {t('products.empty.clear')}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  language={language}
                  t={t}
                  onSelect={setSelected}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="container-sot py-14 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {t('products.cta.title')}
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-md mx-auto">
            {t('products.cta.subtitle')}
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 text-lg"
          >
            {t('products.cta.button')}
            <Ico d={Icon.chevron} size="w-5 h-5" />
          </Link>
        </div>
      </section>

      {selected && (
        <ProductModal
          product={selected}
          branches={branches}
          language={language}
          t={t}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}