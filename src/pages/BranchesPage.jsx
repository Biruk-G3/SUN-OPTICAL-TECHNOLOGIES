import { useState, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useBranches, ALL_SERVICES } from '../hooks/useBranches'

// ─── WhatsApp icon ─────────────────────────────────────────────────────────────
function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.124 1.533 5.853L.057 23.215a.75.75 0 0 0 .924.924l5.35-1.476A11.955 11.955 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.878 0-3.645-.49-5.178-1.348l-.37-.214-3.827 1.055 1.025-3.728-.235-.383A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  )
}

// ─── Service pill colors ───────────────────────────────────────────────────────
const SERVICE_PILL = {
  eye_exam:      'bg-blue-50 text-blue-700 border-blue-100',
  contact_lens:  'bg-cyan-50 text-cyan-700 border-cyan-100',
  pediatric:     'bg-pink-50 text-pink-700 border-pink-100',
  prescription:  'bg-violet-50 text-violet-700 border-violet-100',
  sunglasses:    'bg-amber-50 text-amber-700 border-amber-100',
  low_vision:    'bg-emerald-50 text-emerald-700 border-emerald-100',
  post_surgery:  'bg-teal-50 text-teal-700 border-teal-100',
  frame_lens:    'bg-orange-50 text-orange-700 border-orange-100',
}

// ─── Single Branch Card ────────────────────────────────────────────────────────
function BranchCard({ branch }) {
  const { t } = useLanguage()

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      {/* Header bar */}
      <div className="bg-gradient-to-r from-primary/8 to-primary/4 px-6 py-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-primary/15 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
            <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-sot-dark text-[15px] leading-tight">{branch.name}</h3>
            <p className="text-gray-500 text-xs mt-0.5">{branch.address}</p>
          </div>
        </div>
        {branch.isHQ && (
          <span className="badge bg-primary text-white text-[10px] shrink-0">HQ</span>
        )}
      </div>

      <div className="p-6">
        {/* Phone */}
        <a
          href={`tel:${branch.phone.replace(/\s/g, '')}`}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors mb-4"
        >
          <svg className="w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
          </svg>
          {branch.phone}
        </a>

        {/* Services offered */}
        <div className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            {t('branches.services_offered')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {branch.services.map(serviceKey => (
              <span
                key={serviceKey}
                className={`text-[10px] font-medium px-2 py-1 rounded-md border ${SERVICE_PILL[serviceKey] || 'bg-gray-50 text-gray-600 border-gray-100'}`}
              >
                {t(`services.list.${serviceKey}.name`)}
              </span>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-4 border-t border-gray-100">
          <a
            href={`https://wa.me/${branch.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#1a9e4f] text-xs font-semibold py-2.5 rounded-lg transition-colors"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" />
            {t('branches.whatsapp')}
          </a>
          <a
            href={`https://maps.google.com/?q=${branch.lat},${branch.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 bg-gray-50 hover:bg-primary/8 text-gray-600 hover:text-primary text-xs font-semibold py-2.5 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/>
            </svg>
            {t('branches.view_map')}
          </a>
          <Link
            to={`/booking?branch=${branch.id}`}
            className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-primary-500 transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>
            </svg>
            {t('common.book_now')}
          </Link>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function BranchesPage() {
  const { t } = useLanguage()
  const { branches, loading } = useBranches()
  const [activeFilter, setActiveFilter] = useState(null)

  const filtered = useMemo(() => {
    if (!activeFilter) return branches
    return branches.filter(b => b.services.includes(activeFilter))
  }, [branches, activeFilter])

  return (
    <>
      <Helmet>
        <title>Our Branches — Sun Optical Technologies | 14 Locations in Addis Ababa</title>
        <meta
          name="description"
          content="Find your nearest Sun Optical Technologies branch. 14 locations across Addis Ababa — Bole, Piazza, Megenagna, Sarbet, Kazanchis, Gerji, and more. Book an appointment today."
        />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/branches" />
        <meta property="og:title" content="SOT Branches — 14 Locations in Addis Ababa" />
        <meta property="og:description" content="Find your nearest Sun Optical Technologies branch across Addis Ababa." />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/branches" />
      </Helmet>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-sot-dark overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-primary/10" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-primary/5" />
          <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="branchDots" width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="#29ABE2"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#branchDots)" />
          </svg>
        </div>

        <div className="container-sot relative py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-primary/15 text-primary rounded-full px-4 py-2 text-sm font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              14 Locations · Addis Ababa
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mb-5">
              {t('branches.hero.title')}
            </h1>
            <p className="text-white/60 text-lg md:text-xl leading-relaxed max-w-xl">
              {t('branches.hero.subtitle')}
            </p>
          </div>
        </div>

        <div className="h-12 bg-sot-gray" style={{ clipPath: 'ellipse(60% 100% at 50% 100%)' }} />
      </section>

      {/* ── Filter bar ────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray py-8 sticky top-16 md:top-20 z-30 border-b border-gray-200/80 shadow-sm">
        <div className="container-sot">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400 shrink-0">
              {t('branches.filter.label')}:
            </span>
            <div className="flex flex-wrap gap-2">
              {/* All */}
              <button
                onClick={() => setActiveFilter(null)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 border ${
                  activeFilter === null
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'
                }`}
              >
                {t('branches.filter.all')}
                <span className="ml-1.5 opacity-70">({branches.length})</span>
              </button>

              {ALL_SERVICES.map(serviceKey => {
                const count = branches.filter(b => b.services.includes(serviceKey)).length
                return (
                  <button
                    key={serviceKey}
                    onClick={() => setActiveFilter(serviceKey === activeFilter ? null : serviceKey)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 border ${
                      activeFilter === serviceKey
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {t(`services.list.${serviceKey}.name`)}
                    <span className="ml-1.5 opacity-70">({count})</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Results count */}
          {activeFilter && (
            <p className="mt-3 text-sm text-gray-500">
              Showing <span className="font-semibold text-sot-dark">{filtered.length}</span> branch{filtered.length !== 1 ? 'es' : ''} offering{' '}
              <span className="font-semibold text-primary">{t(`services.list.${activeFilter}.name`)}</span>
              <button
                onClick={() => setActiveFilter(null)}
                className="ml-2 text-xs text-gray-400 underline hover:text-gray-600"
              >
                Clear filter
              </button>
            </p>
          )}
        </div>
      </section>

      {/* ── Branch Grid ───────────────────────────────────────────────────── */}
      <section className="bg-sot-gray section-padding pt-10">
        <div className="container-sot">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                  <div className="h-[76px] bg-gray-100" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-gray-100 rounded w-2/3" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
              </div>
              <p className="text-gray-500 font-medium">No branches found for this service.</p>
              <button onClick={() => setActiveFilter(null)} className="btn-primary mt-4 text-sm">
                Show All Branches
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map(branch => (
                <BranchCard key={branch.id} branch={branch} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="container-sot py-14 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Found Your Branch?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-md mx-auto">
            Book an appointment online in minutes — no phone calls needed.
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 text-lg"
          >
            {t('common.book_now')}
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
            </svg>
          </Link>
        </div>
      </section>
    </>
  )
}