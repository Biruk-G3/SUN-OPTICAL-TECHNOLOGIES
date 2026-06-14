import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useRef, useState } from 'react'

// ─── Testimonials data (static for now) ──────────────────────────────────────
const TESTIMONIALS = [
  {
    name: 'Selam Tesfaye',
    role: 'Bole Branch',
    text: 'The AI frame recommender was spot on! I found the perfect glasses in minutes. The staff were so professional.',
    initials: 'ST',
    color: 'bg-primary/10 text-primary',
  },
  {
    name: 'Dawit Haile',
    role: 'Megenagna Branch',
    text: 'Booked online in under 2 minutes and they were ready for me when I arrived. Best optical experience in Addis.',
    initials: 'DH',
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    name: 'Meron Alemu',
    role: 'Piazza Branch',
    text: 'My daughter got her first glasses here. The pediatric care was exceptional. Highly recommend SOT!',
    initials: 'MA',
    color: 'bg-violet-100 text-violet-700',
  },
]

// ─── Hook: fires once when element enters viewport ────────────────────────────
function useInView(options = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        obs.disconnect()
      }
    }, { threshold: 0.15, ...options })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return [ref, inView]
}

// ─── Hook: count-up animation ─────────────────────────────────────────────────
function useCountUp(target, duration = 1400, start = false) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!start) return
    const numeric = parseInt(target.replace(/\D/g, ''), 10)
    if (!numeric) return
    let startTime = null
    const step = (ts) => {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.floor(eased * numeric))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [start, target, duration])
  return value
}

// ─── Animated stat item ───────────────────────────────────────────────────────
function StatItem({ value, label, started }) {
  const numeric = useCountUp(value, 1400, started)
  const suffix = value.replace(/[0-9]/g, '')
  return (
    <div className="text-center">
      <div className="text-2xl font-bold text-sot-dark tabular-nums">
        {started ? `${numeric}${suffix}` : value}
      </div>
      <div className="text-xs text-gray-400 font-medium">{label}</div>
    </div>
  )
}

// ─── Why-SOT highlight cards ──────────────────────────────────────────────────
function HighlightCard({ icon, titleKey, descKey, delay = 0 }) {
  const { t } = useLanguage()
  const [ref, inView] = useInView()
  const [hovered, setHovered] = useState(false)

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        transitionDelay: inView ? `${delay}ms` : '0ms',
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
      }}
      className="card p-6 text-center cursor-default"
    >
      {/* Icon wrapper with lift + scale on hover */}
      <div
        style={{
          transform: hovered ? 'scale(1.12) translateY(-3px)' : 'scale(1) translateY(0)',
          transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
        className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
      >
        {icon}
      </div>
      <h3
        style={{
          color: hovered ? 'var(--color-primary, #29ABE2)' : undefined,
          transition: 'color 0.2s ease',
        }}
        className="font-bold text-sot-dark text-lg mb-2"
      >
        {t(titleKey)}
      </h3>
      <p className="text-gray-500 text-sm leading-relaxed">{t(descKey)}</p>
    </div>
  )
}

// ─── Testimonial card ─────────────────────────────────────────────────────────
function TestimonialCard({ name, role, text, initials, color, delay = 0 }) {
  const [ref, inView] = useInView()
  const [hovered, setHovered] = useState(false)
  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        transitionDelay: inView ? `${delay}ms` : '0ms',
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.97)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
        boxShadow: hovered ? '0 8px 32px rgba(41,171,226,0.12)' : undefined,
      }}
      className="card p-6 cursor-default"
    >
      <div className="text-primary text-4xl font-serif leading-none mb-3 opacity-40">"</div>
      <p className="text-gray-600 text-sm leading-relaxed mb-5">{text}</p>
      <div className="flex items-center gap-3 mt-auto">
        <div
          style={{
            transform: hovered ? 'scale(1.1)' : 'scale(1)',
            transition: 'transform 0.2s ease',
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${color}`}
        >
          {initials}
        </div>
        <div>
          <div className="font-semibold text-sot-dark text-sm">{name}</div>
          <div className="text-gray-400 text-xs">{role}</div>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { t } = useLanguage()

  // Hero entrance
  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setHeroVisible(true), 60)
    return () => clearTimeout(id)
  }, [])

  // Stats count-up trigger
  const [statsRef, statsInView] = useInView()

  // Intro strip fade-in
  const [introRef, introInView] = useInView()

  return (
    <>
      <Helmet>
        <title>Sun Optical Technologies — Premium Eye Care in Addis Ababa</title>
        <meta name="description" content="SOT offers premium optical care across 14 branches in Addis Ababa. AI-powered frame recommendations, comprehensive eye exams, and easy online booking." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "Sun Optical Technologies",
          "description": "Premium optical care across 14 branches in Addis Ababa, Ethiopia.",
          "url": "https://www.sunopticaltechnologies.com",
          "telephone": "+251911220004",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Legahar",
            "addressLocality": "Addis Ababa",
            "addressCountry": "ET"
          }
        })}</script>
      </Helmet>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative bg-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/5" />
          <div className="absolute top-1/2 -left-48 w-96 h-96 rounded-full bg-primary/3" />
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#29ABE2" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="container-sot relative">
          <div className="flex flex-col lg:flex-row items-center gap-12 py-16 md:py-24">

            {/* Text — slides in from left */}
            <div
              className="flex-1 text-center lg:text-left"
              style={{
                opacity: heroVisible ? 1 : 0,
                transform: heroVisible ? 'translateX(0)' : 'translateX(-32px)',
                transition: 'opacity 0.7s ease, transform 0.7s ease',
              }}
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-primary/8 text-primary rounded-full px-4 py-2 text-sm font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                {t('home.hero.badge')}
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-sot-dark leading-[1.05] mb-4">
                {t('home.hero.tagline')}
                <br />
                <span className="text-primary">{t('home.hero.tagline2')}</span>
              </h1>

              <p className="text-gray-500 text-lg md:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                {t('home.hero.subtitle')}
              </p>

              {/* CTA buttons with press effect */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  to="/booking"
                  className="btn-primary text-base px-7 py-3.5"
                  style={{ transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(41,171,226,0.35)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
                  onMouseDown={e => { e.currentTarget.style.transform = 'translateY(0px) scale(0.97)' }}
                  onMouseUp={e => { e.currentTarget.style.transform = 'translateY(-2px)' }}
                >
                  {t('home.hero.cta_book')}
                </Link>
                <Link
                  to="/recommender"
                  className="btn-secondary text-base px-7 py-3.5"
                  style={{ transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.08)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
                  onMouseDown={e => { e.currentTarget.style.transform = 'translateY(0px) scale(0.97)' }}
                  onMouseUp={e => { e.currentTarget.style.transform = 'translateY(-2px)' }}
                >
                  ✨ {t('home.hero.cta_recommender')}
                </Link>
              </div>

              {/* Stats row with count-up */}
              <div
                ref={statsRef}
                className="flex items-center gap-8 mt-10 justify-center lg:justify-start"
              >
                {[
                  { value: '14', label: 'Branches' },
                  { value: '10+', label: 'Years' },
                  { value: '50K+', label: 'Patients' },
                ].map(({ value, label }, i) => (
                  <div
                    key={label}
                    style={{
                      opacity: statsInView ? 1 : 0,
                      transform: statsInView ? 'translateY(0)' : 'translateY(12px)',
                      transition: `opacity 0.4s ease ${i * 100}ms, transform 0.4s ease ${i * 100}ms`,
                    }}
                  >
                    <StatItem value={value} label={label} started={statsInView} />
                  </div>
                ))}
              </div>
            </div>

            {/* Hero illustration — slides in from right */}
            <div
              className="flex-1 flex justify-center lg:justify-end"
              style={{
                opacity: heroVisible ? 1 : 0,
                transform: heroVisible ? 'translateX(0)' : 'translateX(32px)',
                transition: 'opacity 0.7s ease 0.15s, transform 0.7s ease 0.15s',
              }}
            >
              <div className="relative w-full max-w-md group">
                <div className="relative bg-gradient-to-br from-primary/5 to-primary/10 rounded-3xl p-8 aspect-square flex items-center justify-center"
                  style={{ transition: 'box-shadow 0.3s ease' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = '0 20px 60px rgba(41,171,226,0.15)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
                >
                  <svg
                    viewBox="0 0 300 300"
                    className="w-full h-full max-w-xs"
                    style={{
                      transform: 'scale(1)',
                      transition: 'transform 0.4s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <ellipse cx="150" cy="150" rx="130" ry="80" fill="none" stroke="#29ABE2" strokeWidth="3" opacity="0.3"/>
                    <ellipse cx="150" cy="150" rx="120" ry="72" fill="white"/>
                    <circle cx="150" cy="150" r="55" fill="#29ABE2" opacity="0.15"/>
                    <circle cx="150" cy="150" r="45" fill="#29ABE2" opacity="0.25"/>
                    <circle cx="150" cy="150" r="35" fill="#1A1A1A"/>
                    <circle cx="162" cy="138" r="10" fill="white" opacity="0.8"/>
                    <circle cx="162" cy="138" r="5" fill="white"/>
                    {[0,1,2,3,4,5,6].map(i => {
                      const angle = -60 + i * 20
                      const rad = (angle * Math.PI) / 180
                      const x1 = 150 + 70 * Math.cos(rad - Math.PI/2)
                      const y1 = 150 + 70 * Math.sin(rad - Math.PI/2)
                      const x2 = 150 + 90 * Math.cos(rad - Math.PI/2)
                      const y2 = 150 + 90 * Math.sin(rad - Math.PI/2)
                      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1A1A1A" strokeWidth="2.5" strokeLinecap="round" opacity="0.6"/>
                    })}
                    <path d="M 80 60 Q 150 40 220 60" stroke="#1A1A1A" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.4"/>
                    <circle cx="150" cy="150" r="90" fill="none" stroke="#29ABE2" strokeWidth="1" strokeDasharray="4 8" opacity="0.3">
                      <animateTransform attributeName="transform" type="rotate" from="0 150 150" to="360 150 150" dur="20s" repeatCount="indefinite"/>
                    </circle>
                    <path d="M 30 80 L 30 40 L 70 40" stroke="#29ABE2" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5"/>
                    <path d="M 270 80 L 270 40 L 230 40" stroke="#29ABE2" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5"/>
                    <path d="M 30 220 L 30 260 L 70 260" stroke="#29ABE2" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5"/>
                    <path d="M 270 220 L 270 260 L 230 260" stroke="#29ABE2" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5"/>
                  </svg>

                  {/* Floating badges — subtle bob animation */}
                  <div
                    className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg px-3 py-2 text-xs font-semibold text-sot-dark border border-gray-100"
                    style={{ animation: 'float 3s ease-in-out infinite' }}
                  >
                    🤖 AI-Powered
                  </div>
                  <div
                    className="absolute -bottom-4 -left-4 bg-primary text-white rounded-xl shadow-lg px-3 py-2 text-xs font-semibold"
                    style={{ animation: 'float 3s ease-in-out infinite 1.5s' }}
                  >
                    14 Branches
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Keyframes injected once */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      {/* ── Intro strip ──────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray">
        <div className="container-sot py-14">
          <div
            ref={introRef}
            className="max-w-3xl mx-auto text-center"
            style={{
              opacity: introInView ? 1 : 0,
              transform: introInView ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 0.6s ease, transform 0.6s ease',
            }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-sot-dark mb-4">
              {t('home.intro.title')}
            </h2>
            <p className="text-gray-500 text-lg leading-relaxed">
              {t('home.intro.body')}
            </p>
          </div>
        </div>
      </section>

      {/* ── Highlights ───────────────────────────────────────────────────────── */}
      <section className="bg-white section-padding">
        <div className="container-sot">
          <h2 className="text-3xl md:text-4xl font-bold text-sot-dark text-center mb-12">
            {t('home.highlights.title')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <HighlightCard
              titleKey="home.highlights.branches.title"
              descKey="home.highlights.branches.desc"
              delay={0}
              icon={
                <svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>
                </svg>
              }
            />
            <HighlightCard
              titleKey="home.highlights.ai.title"
              descKey="home.highlights.ai.desc"
              delay={80}
              icon={
                <svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.38-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.35-1-.99-1-1.73a2 2 0 0 1 2-2zM7.5 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor"/>
                </svg>
              }
            />
            <HighlightCard
              titleKey="home.highlights.care.title"
              descKey="home.highlights.care.desc"
              delay={160}
              icon={
                <svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none">
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill="currentColor" opacity="0.2"/>
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14l-3-3 1.4-1.4 1.6 1.6 4.6-4.6L17 9l-6 6z" fill="currentColor"/>
                </svg>
              }
            />
            <HighlightCard
              titleKey="home.highlights.booking.title"
              descKey="home.highlights.booking.desc"
              delay={240}
              icon={
                <svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none">
                  <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z" fill="currentColor"/>
                </svg>
              }
            />
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray section-padding">
        <div className="container-sot">
          <h2 className="text-3xl md:text-4xl font-bold text-sot-dark text-center mb-12">
            {t('home.testimonials.title')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, text, initials, color }, i) => (
              <TestimonialCard
                key={name}
                name={name}
                role={role}
                text={text}
                initials={initials}
                color={color}
                delay={i * 100}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="container-sot py-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {t('home.cta_banner.title')}
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
            {t('home.cta_banner.subtitle')}
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-xl text-lg"
            style={{ transition: 'transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
            onMouseDown={e => { e.currentTarget.style.transform = 'translateY(-1px) scale(0.98)' }}
            onMouseUp={e => { e.currentTarget.style.transform = 'translateY(-3px)' }}
          >
            {t('home.cta_banner.button')}
            <svg
              className="w-5 h-5"
              viewBox="0 0 20 20"
              fill="currentColor"
              style={{ transition: 'transform 0.2s ease' }}
            >
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
            </svg>
          </Link>
        </div>
      </section>
    </>
  )
}