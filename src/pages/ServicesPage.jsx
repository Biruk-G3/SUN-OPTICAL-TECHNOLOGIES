import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { ALL_SERVICES, branches } from '../data/branches'

// ─── Service metadata: icons, colors, branch coverage ─────────────────────────
const SERVICE_META = {
  eye_exam: {
    color: 'bg-blue-50 border-blue-100',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    accent: 'text-blue-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
      </svg>
    ),
  },
  contact_lens: {
    color: 'bg-cyan-50 border-cyan-100',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    accent: 'text-cyan-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-12c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
      </svg>
    ),
  },
  pediatric: {
    color: 'bg-pink-50 border-pink-100',
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-600',
    accent: 'text-pink-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/>
      </svg>
    ),
  },
  prescription: {
    color: 'bg-violet-50 border-violet-100',
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    accent: 'text-violet-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zm0 3H19V19h-1.5v-1.5zM22 7h-2V4h-3V2h3V-1h2v3h3v2h-3v3z"/>
      </svg>
    ),
  },
  sunglasses: {
    color: 'bg-amber-50 border-amber-100',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    accent: 'text-amber-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.01 4C8.13 4 4.5 5.96 2 9h20c-2.5-3.04-6.13-5-9.99-5zM2.5 11l1.5 6h4c1.1 0 2-.9 2-2v-4H2.5zm13.5 0v4c0 1.1.9 2 2 2h4l1.5-6H16z"/>
      </svg>
    ),
  },
  low_vision: {
    color: 'bg-emerald-50 border-emerald-100',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    accent: 'text-emerald-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
    ),
  },
  post_surgery: {
    color: 'bg-teal-50 border-teal-100',
    iconBg: 'bg-teal-100',
    iconColor: 'text-teal-600',
    accent: 'text-teal-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
      </svg>
    ),
  },
  frame_lens: {
    color: 'bg-orange-50 border-orange-100',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    accent: 'text-orange-600',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2 5.27L3.28 4 20 20.72 18.73 22l-3.42-3.42c-.68.38-1.48.63-2.31.72V21h-2v-1.7c-3.41-.49-6-3.39-6-6.8v-1h2v1c0 2.76 2.24 5 5 5 .71 0 1.38-.15 1.99-.42L2 5.27zM12 3c3.41 0 6 2.91 6.01 6.3l1.99-1.27V12.5c0 .6-.1 1.17-.27 1.71L12 7.27V3z"/>
      </svg>
    ),
  },
}

// Count how many branches offer each service
function getBranchCount(serviceKey) {
  return branches.filter(b => b.services.includes(serviceKey)).length
}

// Which branch types offer a service (HQ-only, Specialist, All)
function getCoverageLabel(serviceKey) {
  const count = getBranchCount(serviceKey)
  if (count >= 14) return { label: 'All Branches', style: 'bg-green-100 text-green-700' }
  if (count >= 8)  return { label: `${count} Branches`, style: 'bg-blue-100 text-blue-700' }
  return { label: `${count} Branches`, style: 'bg-amber-100 text-amber-700' }
}

export default function ServicesPage() {
  const { t } = useLanguage()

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
            <div className="flex flex-wrap gap-6 mt-10">
              {[
                { value: '8', label: 'Services' },
                { value: '14', label: 'Branches' },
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
            {ALL_SERVICES.map((serviceKey) => {
              const meta = SERVICE_META[serviceKey]
              const coverage = getCoverageLabel(serviceKey)
              const branchCount = getBranchCount(serviceKey)

              return (
                <div
                  key={serviceKey}
                  className={`group relative bg-white rounded-2xl border ${meta.color.split(' ')[1]} overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
                >
                  {/* Top accent line */}
                  <div className={`h-1 w-full ${meta.iconBg}`} />

                  <div className="p-7">
                    <div className="flex items-start justify-between gap-4 mb-5">
                      {/* Icon */}
                      <div className={`w-14 h-14 ${meta.iconBg} ${meta.iconColor} rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                        {meta.icon}
                      </div>

                      {/* Coverage badge */}
                      <span className={`badge ${coverage.style} text-[11px] mt-1 shrink-0`}>
                        {coverage.label}
                      </span>
                    </div>

                    {/* Name + description */}
                    <h2 className="text-xl font-bold text-sot-dark mb-2 leading-tight">
                      {t(`services.list.${serviceKey}.name`)}
                    </h2>
                    <p className="text-gray-500 text-[14px] leading-relaxed mb-5">
                      {t(`services.list.${serviceKey}.desc`)}
                    </p>

                    {/* Branch availability */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                        Available at <span className={`font-semibold ${meta.accent} ml-0.5`}>{branchCount} of 14</span> branches
                      </div>

                      <Link
                        to={`/booking?service=${serviceKey}`}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.accent} hover:underline transition-all`}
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