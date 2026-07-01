import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useServices, serviceName, serviceDescription, ServiceIcon, getColorClasses } from '../hooks/useServices'
import { useBranches } from '../hooks/useBranches'

// Which branch types offer a service (few branches, several, or all of them)
function getCoverageLabel(count, totalBranches) {
  if (totalBranches > 0 && count >= totalBranches) return { label: 'All Branches', style: 'bg-green-100 text-green-700' }
  if (count >= 8) return { label: `${count} Branches`, style: 'bg-blue-100 text-blue-700' }
  return { label: `${count} Branches`, style: 'bg-amber-100 text-amber-700' }
}

export default function ServicesPage() {
  const { t, language } = useLanguage()
  const { services, loading: servicesLoading } = useServices({ activeOnly: true })
  const { branches, loading: branchesLoading } = useBranches()

  const loading = servicesLoading || branchesLoading
  const totalBranches = branches.length
  const sortedServices = [...services].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  return (
    <>
      <Helmet>
        <title>Our Services — Sun Optical Technologies | Eye Care in Addis Ababa</title>
        <meta
          name="description"
          content="SOT offers comprehensive eye care services including eye exams, contact lens fitting, pediatric care, prescription glasses, low vision assessment, and more across 14 branches in Addis Ababa."
        />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/services" />
        <meta property="og:title" content="SOT Services — Complete Optical Care" />
        <meta property="og:description" content="From comprehensive eye exams to AI-powered frame recommendations — all your optical needs in one place." />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/services" />
      </Helmet>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-sot-dark overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-primary/10" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-primary/5" />
          {/* Diagonal lines pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="diag" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="20" stroke="#29ABE2" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#diag)" />
          </svg>
        </div>

        <div className="container-sot relative py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-primary/15 text-primary rounded-full px-4 py-2 text-sm font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              {t('services.hero.title')}
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mb-5">
              Complete Eye Care,<br />
              <span className="text-primary">Under One Roof</span>
            </h1>
            <p className="text-white/60 text-lg md:text-xl leading-relaxed max-w-xl">
              {t('services.hero.subtitle')}
            </p>

            {/* Quick stats */}
            <div className="flex flex-wrap items-center gap-6 mt-8">
              {[
                { value: String(totalBranches || 14), label: 'Branches' },
                { value: '50K+', label: 'Patients Served' },
              ].map(({ value, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-primary">{value}</span>
                  <span className="text-white/50 text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* White curve */}
        <div className="h-12 bg-white" style={{ clipPath: 'ellipse(60% 100% at 50% 100%)' }} />
      </section>

      {/* ── Intro strip ───────────────────────────────────────────────────── */}
      <section className="bg-white pt-4 pb-10">
        <div className="container-sot">
          <p className="text-center text-gray-500 max-w-2xl mx-auto text-[15px] leading-relaxed">
            Whether you need your first eye exam or specialized post-surgery care, every SOT branch is staffed by licensed optometrists ready to help. Some specialized services are available at select branches — see availability on each card below.
          </p>
        </div>
      </section>

      {/* ── Services Grid ─────────────────────────────────────────────────── */}
      <section className="bg-sot-gray section-padding pt-8">
        <div className="container-sot">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-56 rounded-2xl bg-white/60 animate-pulse" />
              ))}
            </div>
          ) : sortedServices.length === 0 ? (
            <p className="text-center text-gray-400 py-12">Services are being updated — please check back shortly.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
              {sortedServices.map((service) => {
                const colors = getColorClasses(service.color_key)
                const branchCount = branches.filter(b => b.services.includes(service.id)).length
                const coverage = getCoverageLabel(branchCount, totalBranches)

                return (
                  <div
                    key={service.id}
                    className={`group relative bg-white rounded-2xl border ${colors.card.split(' ')[1]} overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
                  >
                    {/* Top accent line */}
                    <div className={`h-1 w-full ${colors.iconBg}`} />

                    <div className="p-7">
                      <div className="flex items-start justify-between gap-4 mb-5">
                        {/* Icon */}
                        <div className={`w-14 h-14 ${colors.iconBg} ${colors.iconColor} rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                          <ServiceIcon iconKey={service.icon_key} className="w-7 h-7" />
                        </div>

                        {/* Coverage badge */}
                        <span className={`badge ${coverage.style} text-[11px] mt-1 shrink-0`}>
                          {coverage.label}
                        </span>
                      </div>

                      {/* Name + description */}
                      <h2 className="text-xl font-bold text-sot-dark mb-2 leading-tight">
                        {serviceName(service, language)}
                      </h2>
                      <p className="text-gray-500 text-[14px] leading-relaxed mb-5">
                        {serviceDescription(service, language)}
                      </p>

                      {/* Branch availability */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-1.5 text-xs text-gray-400">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                          </svg>
                          Available at <span className={`font-semibold ${colors.accent} ml-0.5`}>{branchCount} of {totalBranches || 14}</span> branches
                        </div>

                        <Link
                          to={`/booking?service=${service.id}`}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${colors.accent} hover:underline transition-all`}
                        >
                          Book Now
                          <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="currentColor">
                            <path fillRule="evenodd" d="M6.293 12.707a1 1 0 010-1.414L9.586 8 6.293 4.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── AI Recommender callout ─────────────────────────────────────────── */}
      <section className="bg-white section-padding">
        <div className="container-sot">
          <div className="bg-gradient-to-br from-primary/5 via-primary/8 to-primary/5 border border-primary/15 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
            {/* Eye icon */}
            <div className="shrink-0">
              <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center">
                <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="32" cy="32" rx="29" ry="18" fill="none" stroke="#29ABE2" strokeWidth="2" opacity="0.4"/>
                  <ellipse cx="32" cy="32" rx="25" ry="14" fill="white"/>
                  <circle cx="32" cy="32" r="12" fill="#29ABE2" opacity="0.2"/>
                  <circle cx="32" cy="32" r="9" fill="#1A1A1A"/>
                  <circle cx="36" cy="28" r="3.5" fill="white" opacity="0.8"/>
                  <circle cx="36" cy="28" r="1.5" fill="white"/>
                  <circle cx="32" cy="32" r="18" fill="none" stroke="#29ABE2" strokeWidth="1" strokeDasharray="3 5" opacity="0.4">
                    <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="15s" repeatCount="indefinite"/>
                  </circle>
                </svg>
              </div>
            </div>

            {/* Text */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-3">
                ✨ AI-Powered
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-sot-dark mb-3">
                Not sure which frames suit you?
              </h2>
              <p className="text-gray-500 text-[15px] leading-relaxed mb-6 max-w-lg">
                Upload your photo and our AI will analyze your face shape, skin tone, and style to recommend the perfect frames — in seconds.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <Link to="/recommender" className="btn-primary">
                  Try Frame Recommender
                </Link>
                <Link to="/branches" className="btn-secondary">
                  Find a Branch
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="container-sot py-14 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Ready to Book?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-md mx-auto">
            Choose your service and reserve a slot at your nearest branch in minutes.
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