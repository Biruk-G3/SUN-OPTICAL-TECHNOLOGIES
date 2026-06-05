import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'

// ─── Values config ────────────────────────────────────────────────────────────
const VALUES = [
  {
    key: 'excellence',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
    text: 'text-primary',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ),
  },
  {
    key: 'innovation',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
    text: 'text-violet-600',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
      </svg>
    ),
  },
  {
    key: 'community',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    text: 'text-emerald-700',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
      </svg>
    ),
  },
  {
    key: 'trust',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    text: 'text-amber-600',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
      </svg>
    ),
  },
]

// ─── Why SOT reasons (English only — not in i18n yet, kept static) ────────────
const WHY_REASONS = [
  {
    title: '14 Branches Across Addis Ababa',
    desc: "From Bole to Piazza, Megenagna to Sarbet — there's always an SOT branch close to you.",
    icon: <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>,
  },
  {
    title: 'Licensed Optometrists',
    desc: 'Every branch is staffed by certified eye care professionals with years of specialized experience.',
    icon: <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" fill="currentColor"/>,
  },
  {
    title: 'AI-Powered Frame Recommender',
    desc: 'Upload your photo and get personalized frame suggestions based on your face shape, skin tone, and style.',
    icon: <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.38-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.35-1-.99-1-1.73a2 2 0 0 1 2-2zM7.5 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor"/>,
  },
  {
    title: 'Online Booking in 2 Minutes',
    desc: "Skip the queue. Choose your service, pick a time, and your slot is reserved — no phone calls needed.",
    icon: <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z" fill="currentColor"/>,
  },
  {
    title: 'Full Spectrum of Services',
    desc: 'From pediatric eye care to post-surgery follow-ups, low vision assessments, and premium frame fitting.',
    icon: <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l7.59-7.59L21 8l-9 9z" fill="currentColor"/>,
  },
  {
    title: 'Premium Eyewear Selection',
    desc: 'A curated collection of top-quality frames and lenses — from timeless classics to contemporary styles.',
    icon: <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="currentColor"/>,
  },
]

// ─── Timeline data ─────────────────────────────────────────────────────────────
const TIMELINE = [
  { year: '2013', event: 'First clinic opens at Legahar, Addis Ababa' },
  { year: '2016', event: 'Network grows to 5 branches across the city' },
  { year: '2020', event: 'Online booking system launched' },
  { year: '2024', event: '14 branches & AI-powered frame recommender' },
]

export default function AboutPage() {
  const { t } = useLanguage()

  return (
    <>
      <Helmet>
        <title>About Us — Sun Optical Technologies | Ethiopia's Premier Eye Care</title>
        <meta
          name="description"
          content="Learn about Sun Optical Technologies — our story, mission, values, and commitment to delivering world-class optical care across 14 branches in Addis Ababa."
        />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/about" />
        <meta property="og:title" content="About Sun Optical Technologies" />
        <meta property="og:description" content="Our story, mission, and commitment to exceptional eye care in Ethiopia." />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/about" />
      </Helmet>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-sot-dark overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-primary/10" />
          <div className="absolute bottom-0 -left-24 w-80 h-80 rounded-full bg-primary/5" />
          {/* Dot pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="aboutDots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.2" fill="#29ABE2"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#aboutDots)" />
          </svg>
        </div>

        <div className="container-sot relative py-20 md:py-28 lg:py-32">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/15 text-primary rounded-full px-4 py-2 text-sm font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Since 2013 · Addis Ababa, Ethiopia
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mb-5">
              {t('about.hero.title')}
            </h1>

            <p className="text-white/60 text-lg md:text-xl leading-relaxed max-w-xl">
              {t('about.hero.subtitle')}
            </p>
          </div>
        </div>

        {/* White curve */}
        <div className="h-12 bg-white" style={{ clipPath: 'ellipse(60% 100% at 50% 100%)' }} />
      </section>

      {/* ── Story + Mission + Vision ──────────────────────────────────────── */}
      <section className="bg-white section-padding">
        <div className="container-sot">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">

            {/* Left: Our Story + Timeline */}
            <div>
              <div className="inline-block bg-primary/8 text-primary text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                {t('about.story.title')}
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-sot-dark mb-5 leading-tight">
                Built for Ethiopia.<br />Built to Last.
              </h2>
              <p className="text-gray-500 leading-relaxed text-[15px]">
                {t('about.story.body')}
              </p>

              {/* Timeline */}
              <div className="mt-10 pl-6 border-l-2 border-primary/20 space-y-6">
                {TIMELINE.map(({ year, event }, i) => (
                  <div key={year} className="relative">
                    {/* Dot */}
                    <span className="absolute -left-[1.6rem] top-1 w-3 h-3 rounded-full bg-primary border-2 border-white shadow-sm" />
                    <div className="text-primary text-xs font-bold tracking-wider mb-0.5">{year}</div>
                    <div className="text-sot-dark text-sm font-medium">{event}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Mission, Vision, Stats */}
            <div className="space-y-5">

              {/* Mission */}
              <div className="bg-sot-gray rounded-2xl p-7">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-primary/12 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l7.59-7.59L21 8l-9 9z"/>
                    </svg>
                  </div>
                  <h3 className="font-bold text-sot-dark text-lg">{t('about.mission.title')}</h3>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed">{t('about.mission.body')}</p>
              </div>

              {/* Vision — branded blue */}
              <div className="bg-primary rounded-2xl p-7 text-white relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
                <div className="absolute right-6 top-4 w-14 h-14 rounded-full bg-white/5 pointer-events-none" />
                <div className="flex items-center gap-3 mb-3 relative">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                    </svg>
                  </div>
                  <h3 className="font-bold text-white text-lg relative">{t('about.vision.title')}</h3>
                </div>
                <p className="text-white/80 text-sm leading-relaxed relative">{t('about.vision.body')}</p>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: '14', label: 'Branches' },
                  { value: '10+', label: 'Years' },
                  { value: '50K+', label: 'Patients' },
                ].map(({ value, label }) => (
                  <div key={label} className="bg-sot-gray rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-primary">{value}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Values ────────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray section-padding">
        <div className="container-sot">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-sot-dark mb-3">
              {t('about.values.title')}
            </h2>
            <p className="text-gray-500 text-[15px]">
              The principles that guide every exam, every fitting, and every interaction at SOT.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map(({ key, bg, border, text, icon }) => (
              <div
                key={key}
                className="card p-6 group"
              >
                <div className={`w-12 h-12 ${bg} border ${border} ${text} rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110`}>
                  {icon}
                </div>
                <h3 className="font-bold text-sot-dark mb-2">
                  {t(`about.values.${key}.title`)}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {t(`about.values.${key}.desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why SOT ───────────────────────────────────────────────────────── */}
      <section className="bg-white section-padding">
        <div className="container-sot">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-sot-dark mb-3">
              {t('about.why.title')}
            </h2>
            <p className="text-gray-500 text-[15px]">
              Six reasons thousands of Ethiopians trust SOT with their eye health.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_REASONS.map(({ title, desc, icon }, i) => (
              <div
                key={title}
                className="flex gap-4 p-5 rounded-2xl border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all duration-300 group cursor-default"
              >
                {/* Icon */}
                <div className="w-10 h-10 bg-primary/8 rounded-xl flex items-center justify-center text-primary shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                    {icon}
                  </svg>
                </div>

                <div>
                  <div className="text-[10px] text-primary font-bold uppercase tracking-widest mb-1">
                    0{i + 1}
                  </div>
                  <h3 className="font-bold text-sot-dark text-sm mb-1.5">{title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="relative bg-sot-dark overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/10" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-primary/5" />
        </div>
        <div className="container-sot relative py-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Come See What We See
          </h2>
          <p className="text-white/60 text-lg mb-8 max-w-md mx-auto">
            Book an appointment at any of our 14 branches and experience the SOT difference.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/booking" className="btn-primary">
              {t('common.book_now')}
            </Link>
            <Link
              to="/branches"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/20 text-white font-semibold px-6 py-3 rounded-lg hover:border-primary hover:text-primary transition-all duration-200"
            >
              {t('common.view_all')} Branches
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}