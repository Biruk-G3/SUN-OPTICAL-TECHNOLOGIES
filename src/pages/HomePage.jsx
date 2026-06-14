import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useRef, useState, useCallback } from 'react'

// ─── Testimonials ─────────────────────────────────────────────────────────────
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

// ─── Utility: fire once on enter ─────────────────────────────────────────────
function useInView(threshold = 0.18) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView]
}

// ─── Count-up ────────────────────────────────────────────────────────────────
function useCountUp(target, duration = 1600, go = false) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!go) return
    const n = parseInt(target.replace(/\D/g, ''), 10); if (!n) return
    let t0 = null
    const tick = (ts) => {
      if (!t0) t0 = ts
      const p = Math.min((ts - t0) / duration, 1)
      setVal(Math.floor((1 - Math.pow(1 - p, 3)) * n))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [go, target, duration])
  return val
}

function StatItem({ value, label, started }) {
  const n = useCountUp(value, 1600, started)
  const suffix = value.replace(/[0-9]/g, '')
  return (
    <div className="text-center">
      <div className="text-2xl font-bold text-sot-dark tabular-nums">{started ? `${n}${suffix}` : value}</div>
      <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mt-0.5">{label}</div>
    </div>
  )
}

// ─── SIGNATURE: Lens Reveal Component ────────────────────────────────────────
// As the section scrolls into view, content is revealed through two eyeglass
// lens shapes that expand from small to full-width.
function LensRevealSection({ children, bg = 'bg-white', id }) {
  const wrapRef = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = wrapRef.current; if (!el) return
    const onScroll = () => {
      const rect = el.getBoundingClientRect()
      const wh = window.innerHeight
      // 0 = just entered viewport bottom, 1 = center of element at center of viewport
      const p = Math.max(0, Math.min(1, (wh - rect.top) / (wh * 0.85)))
      setProgress(p)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // lens scale: 0.08 → 1 (each lens starts tiny, expands to cover half the screen)
  const scale = 0.08 + progress * 0.92
  // bridge gap shrinks as lenses grow
  const bridgeGap = 48 - progress * 30 // px

  return (
    <div ref={wrapRef} id={id} className={`relative overflow-hidden ${bg}`} style={{ minHeight: '1px' }}>
      {/* SVG clip mask pair of lenses */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <clipPath id={`lens-clip-${id}`} clipPathUnits="objectBoundingBox">
            {/* Left lens ellipse */}
            <ellipse cx="0.275" cy="0.5" rx={0.22 * scale} ry={0.42 * scale} />
            {/* Right lens ellipse */}
            <ellipse cx="0.725" cy="0.5" rx={0.22 * scale} ry={0.42 * scale} />
            {/* When fully open, fill the gap between lenses and extend to edges */}
            {progress > 0.5 && (
              <rect
                x={0.275 - 0.22 * scale}
                y={0.5 - 0.42 * scale}
                width={(0.725 + 0.22 * scale) - (0.275 - 0.22 * scale)}
                height={0.84 * scale}
              />
            )}
          </clipPath>
        </defs>
      </svg>

      {/* Content revealed through lens clip */}
      <div
        style={{
          clipPath: progress > 0.98 ? 'none' : `url(#lens-clip-${id})`,
          transition: 'clip-path 0.05s linear',
          willChange: 'clip-path',
        }}
      >
        {children}
      </div>

      {/* Lens frame overlay — visible only while animating */}
      {progress < 0.98 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: Math.max(0, 1 - progress * 1.3) }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
            {/* Left lens ring */}
            <ellipse cx="27.5" cy="50" rx={22 * scale} ry={42 * scale}
              fill="none" stroke="#29ABE2" strokeWidth="0.4" opacity="0.6" />
            {/* Right lens ring */}
            <ellipse cx="72.5" cy="50" rx={22 * scale} ry={42 * scale}
              fill="none" stroke="#29ABE2" strokeWidth="0.4" opacity="0.6" />
            {/* Bridge */}
            <line
              x1={27.5 + 22 * scale} y1="50"
              x2={72.5 - 22 * scale} y2="50"
              stroke="#29ABE2" strokeWidth="0.5" opacity="0.5"
            />
            {/* Arms extending left and right */}
            <line x1={27.5 - 22 * scale} y1="50" x2="0" y2="48"
              stroke="#29ABE2" strokeWidth="0.5" opacity="0.4" />
            <line x1={72.5 + 22 * scale} y1="50" x2="100" y2="48"
              stroke="#29ABE2" strokeWidth="0.5" opacity="0.4" />
          </svg>
        </div>
      )}
    </div>
  )
}

// ─── Parallax text strip ──────────────────────────────────────────────────────
function ParallaxMarquee({ items }) {
  const [offset, setOffset] = useState(0)
  const rafRef = useRef(null)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const dy = window.scrollY - lastY.current
      lastY.current = window.scrollY
      setOffset(o => o - dy * 0.3)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const doubled = [...items, ...items, ...items]
  return (
    <div className="overflow-hidden whitespace-nowrap select-none py-4">
      <div
        className="inline-flex gap-12 text-primary/20 text-6xl font-bold uppercase tracking-tight"
        style={{ transform: `translateX(${offset % (items.length * 320)}px)`, transition: 'transform 0.1s linear' }}
      >
        {doubled.map((item, i) => (
          <span key={i}>{item}</span>
        ))}
      </div>
    </div>
  )
}

// ─── Highlight card ───────────────────────────────────────────────────────────
function HighlightCard({ icon, titleKey, descKey, delay = 0 }) {
  const { t } = useLanguage()
  const [ref, inView] = useInView()
  return (
    <div
      ref={ref}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.96)',
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s cubic-bezier(0.34,1.4,0.64,1) ${delay}ms`,
      }}
      className="card p-6 text-center group cursor-default hover:shadow-lg"
    >
      <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300 ease-out">
        {icon}
      </div>
      <h3 className="font-bold text-sot-dark text-lg mb-2 group-hover:text-primary transition-colors duration-200">{t(titleKey)}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{t(descKey)}</p>
    </div>
  )
}

// ─── Testimonial card ─────────────────────────────────────────────────────────
function TestimonialCard({ name, role, text, initials, color, delay = 0 }) {
  const [ref, inView] = useInView()
  return (
    <div
      ref={ref}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
      className="card p-6 group hover:shadow-[0_8px_32px_rgba(41,171,226,0.13)] transition-shadow duration-300 cursor-default"
    >
      <div className="text-primary text-4xl font-serif leading-none mb-3 opacity-30 group-hover:opacity-60 transition-opacity duration-300">"</div>
      <p className="text-gray-600 text-sm leading-relaxed mb-5">{text}</p>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${color} group-hover:scale-110 transition-transform duration-200`}>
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

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { t } = useLanguage()

  // Hero entrance
  const [heroReady, setHeroReady] = useState(false)
  useEffect(() => { const id = setTimeout(() => setHeroReady(true), 80); return () => clearTimeout(id) }, [])

  // Scroll-driven hero parallax
  const heroRef = useRef(null)
  const [heroScroll, setHeroScroll] = useState(0)
  useEffect(() => {
    const fn = () => { if (heroRef.current) setHeroScroll(window.scrollY) }
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Stats trigger
  const [statsRef, statsInView] = useInView(0.3)

  return (
    <>
      <Helmet>
        <title>Sun Optical Technologies — Premium Eye Care in Addis Ababa</title>
        <meta name="description" content="SOT offers premium optical care across 14 branches in Addis Ababa. AI-powered frame recommendations, comprehensive eye exams, and easy online booking." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "LocalBusiness",
          "name": "Sun Optical Technologies",
          "description": "Premium optical care across 14 branches in Addis Ababa, Ethiopia.",
          "url": "https://www.sunopticaltechnologies.com", "telephone": "+251911220004",
          "address": { "@type": "PostalAddress", "streetAddress": "Legahar", "addressLocality": "Addis Ababa", "addressCountry": "ET" }
        })}</script>
      </Helmet>

      <style>{`
        @keyframes float   { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
        @keyframes scanline { 0% { transform: translateX(-150%) rotate(-8deg) } 100% { transform: translateX(250%) rotate(-8deg) } }
        @keyframes iris-pulse { 0%,100% { opacity: 0.25; r: 45 } 50% { opacity: 0.38; r: 48 } }
        @keyframes spin-slow { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative bg-white overflow-hidden" style={{ minHeight: '100svh' }}>

        {/* Deep background grid — parallax slower than scroll */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ transform: `translateY(${heroScroll * 0.15}px)` }}
        >
          <svg className="absolute inset-0 w-full h-full opacity-[0.035]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#29ABE2" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
          <div className="absolute -top-32 -right-32 w-[700px] h-[700px] rounded-full bg-primary/5" />
          <div className="absolute bottom-0 -left-48 w-96 h-96 rounded-full bg-primary/4" />
        </div>

        {/* Scan-light sweep — one ambient pass */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ opacity: heroReady ? 1 : 0, transition: 'opacity 0.5s ease 0.6s' }}
        >
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(105deg, transparent 40%, rgba(41,171,226,0.06) 50%, transparent 60%)',
            animation: 'scanline 3.5s ease-in-out 0.8s 1 forwards',
            animationFillMode: 'both',
          }} />
        </div>

        <div className="container-sot relative flex flex-col lg:flex-row items-center gap-12 py-16 md:py-24" style={{ minHeight: '100svh' }}>

          {/* ── Left: Text ── */}
          <div
            className="flex-1 text-center lg:text-left"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'none' : 'translateY(20px)',
              transition: 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.22,1,0.36,1)',
            }}
          >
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

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link to="/booking"
                className="btn-primary text-base px-7 py-3.5 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(41,171,226,0.35)] active:scale-[0.97] transition-all duration-150"
              >
                {t('home.hero.cta_book')}
              </Link>
              <Link to="/recommender"
                className="btn-secondary text-base px-7 py-3.5 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] transition-all duration-150"
              >
                ✨ {t('home.hero.cta_recommender')}
              </Link>
            </div>

            {/* Stats */}
            <div ref={statsRef} className="flex items-center gap-8 mt-10 justify-center lg:justify-start">
              {[{ value: '14', label: 'Branches' }, { value: '10+', label: 'Years' }, { value: '50K+', label: 'Patients' }].map(({ value, label }, i) => (
                <div key={label} style={{ opacity: statsInView ? 1 : 0, transform: statsInView ? 'none' : 'translateY(10px)', transition: `opacity 0.4s ease ${i * 110}ms, transform 0.4s ease ${i * 110}ms` }}>
                  <StatItem value={value} label={label} started={statsInView} />
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: Eyeglass SVG — parallax upward on scroll ── */}
          <div
            className="flex-1 flex justify-center lg:justify-end"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady
                ? `translateY(${-heroScroll * 0.12}px)`
                : 'translateY(16px)',
              transition: heroReady ? 'opacity 0.8s ease 0.1s' : 'opacity 0.8s ease 0.1s, transform 0.8s ease 0.1s',
            }}
          >
            <div className="relative w-full max-w-[440px]">
              {/* Glow ring behind glass */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle at 50% 50%, rgba(41,171,226,0.12) 0%, transparent 70%)',
                  transform: 'scale(1.2)',
                  animation: 'float 6s ease-in-out infinite',
                }}
              />

              {/* Eyeglasses SVG */}
              <svg
                viewBox="0 0 500 320"
                className="w-full"
                xmlns="http://www.w3.org/2000/svg"
                style={{ filter: 'drop-shadow(0 20px 60px rgba(41,171,226,0.18))' }}
              >
                <defs>
                  <radialGradient id="lensGrad" cx="50%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9"/>
                    <stop offset="100%" stopColor="#e8f6fd" stopOpacity="0.6"/>
                  </radialGradient>
                  <radialGradient id="irisGrad" cx="40%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#5fd0f5"/>
                    <stop offset="100%" stopColor="#1a8fc7"/>
                  </radialGradient>
                  <filter id="lensBlur">
                    <feGaussianBlur stdDeviation="0.5"/>
                  </filter>
                  {/* Lens rim glow */}
                  <filter id="rimGlow">
                    <feGaussianBlur stdDeviation="2" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                </defs>

                {/* ── Frame arms ── */}
                <path d="M 60 160 Q 30 155 10 145 Q 0 140 2 130" stroke="#1d6fa3" strokeWidth="5" fill="none" strokeLinecap="round"/>
                <path d="M 440 160 Q 470 155 490 145 Q 500 140 498 130" stroke="#1d6fa3" strokeWidth="5" fill="none" strokeLinecap="round"/>

                {/* ── Frame top bar ── */}
                <path d="M 60 120 Q 80 100 130 98" stroke="#1d6fa3" strokeWidth="5.5" fill="none" strokeLinecap="round"/>
                <path d="M 370 98 Q 420 100 440 120" stroke="#1d6fa3" strokeWidth="5.5" fill="none" strokeLinecap="round"/>

                {/* ── Left lens ── */}
                <ellipse cx="165" cy="162" rx="105" ry="80" fill="url(#lensGrad)" stroke="#29ABE2" strokeWidth="5" filter="url(#rimGlow)"/>
                {/* Lens glare top-left */}
                <ellipse cx="125" cy="127" rx="22" ry="10" fill="white" opacity="0.55" transform="rotate(-30 125 127)"/>
                <ellipse cx="138" cy="120" rx="8" ry="4" fill="white" opacity="0.7" transform="rotate(-30 138 120)"/>

                {/* ── Left iris ── */}
                <circle cx="165" cy="162" r="52" fill="url(#irisGrad)" opacity="0.22"/>
                <circle cx="165" cy="162" r="40" fill="#29ABE2" opacity="0.28"/>
                <circle cx="165" cy="162" r="26" fill="#0d1a2a"/>
                {/* Pupil highlight */}
                <circle cx="174" cy="152" r="8" fill="white" opacity="0.85"/>
                <circle cx="174" cy="152" r="4" fill="white"/>

                {/* Scan ring left */}
                <circle cx="165" cy="162" r="70" fill="none" stroke="#29ABE2" strokeWidth="0.8" strokeDasharray="5 10" opacity="0.35">
                  <animateTransform attributeName="transform" type="rotate" from="0 165 162" to="360 165 162" dur="18s" repeatCount="indefinite"/>
                </circle>

                {/* ── Right lens ── */}
                <ellipse cx="335" cy="162" rx="105" ry="80" fill="url(#lensGrad)" stroke="#29ABE2" strokeWidth="5" filter="url(#rimGlow)"/>
                <ellipse cx="295" cy="127" rx="22" ry="10" fill="white" opacity="0.55" transform="rotate(-30 295 127)"/>
                <ellipse cx="308" cy="120" rx="8" ry="4" fill="white" opacity="0.7" transform="rotate(-30 308 120)"/>

                {/* ── Right iris ── */}
                <circle cx="335" cy="162" r="52" fill="url(#irisGrad)" opacity="0.22"/>
                <circle cx="335" cy="162" r="40" fill="#29ABE2" opacity="0.28"/>
                <circle cx="335" cy="162" r="26" fill="#0d1a2a"/>
                <circle cx="344" cy="152" r="8" fill="white" opacity="0.85"/>
                <circle cx="344" cy="152" r="4" fill="white"/>

                {/* Scan ring right — opposite spin */}
                <circle cx="335" cy="162" r="70" fill="none" stroke="#29ABE2" strokeWidth="0.8" strokeDasharray="5 10" opacity="0.35">
                  <animateTransform attributeName="transform" type="rotate" from="360 335 162" to="0 335 162" dur="18s" repeatCount="indefinite"/>
                </circle>

                {/* ── Bridge ── */}
                <path d="M 270 155 Q 250 145 230 155" stroke="#1d6fa3" strokeWidth="5" fill="none" strokeLinecap="round"/>

                {/* AI corner brackets — left lens */}
                <path d="M 68 100 L 68 85 L 83 85" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                <path d="M 262 100 L 262 85 L 247 85" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                <path d="M 68 224 L 68 239 L 83 239" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                <path d="M 262 224 L 262 239 L 247 239" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                {/* AI corner brackets — right lens */}
                <path d="M 238 100 L 238 85 L 253 85" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                <path d="M 432 100 L 432 85 L 417 85" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                <path d="M 238 224 L 238 239 L 253 239" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
                <path d="M 432 224 L 432 239 L 417 239" stroke="#29ABE2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
              </svg>

              {/* Floating badges */}
              <div className="absolute -top-3 -right-2 bg-white rounded-xl shadow-lg px-3 py-2 text-xs font-semibold text-sot-dark border border-gray-100" style={{ animation: 'float 3.2s ease-in-out infinite' }}>
                🤖 AI-Powered
              </div>
              <div className="absolute -bottom-3 -left-2 bg-primary text-white rounded-xl shadow-lg px-3 py-2 text-xs font-semibold" style={{ animation: 'float 3.2s ease-in-out 1.6s infinite' }}>
                14 Branches
              </div>
            </div>
          </div>

        </div>

        {/* Scroll nudge arrow */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-primary/40 flex flex-col items-center gap-1"
          style={{ opacity: heroReady && heroScroll < 40 ? 1 : 0, transition: 'opacity 0.4s ease', animation: 'float 2s ease-in-out infinite' }}
        >
          <span className="text-xs uppercase tracking-widest font-medium">Scroll</span>
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
        </div>
      </section>

      {/* ── Ambient marquee strip ─────────────────────────────────────────────── */}
      <div className="bg-white border-y border-gray-100 overflow-hidden">
        <ParallaxMarquee items={['Clear Vision', 'AI Frames', '14 Branches', 'Addis Ababa', 'Expert Care', 'Easy Booking']} />
      </div>

      {/* ── Intro — lens reveal ───────────────────────────────────────────────── */}
      <LensRevealSection bg="bg-sot-gray" id="intro">
        <div className="container-sot py-14">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-sot-dark mb-4">{t('home.intro.title')}</h2>
            <p className="text-gray-500 text-lg leading-relaxed">{t('home.intro.body')}</p>
          </div>
        </div>
      </LensRevealSection>

      {/* ── Highlights — lens reveal ──────────────────────────────────────────── */}
      <LensRevealSection bg="bg-white" id="highlights">
        <div className="section-padding">
          <div className="container-sot">
            <h2 className="text-3xl md:text-4xl font-bold text-sot-dark text-center mb-12">{t('home.highlights.title')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <HighlightCard titleKey="home.highlights.branches.title" descKey="home.highlights.branches.desc" delay={0}
                icon={<svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/></svg>}/>
              <HighlightCard titleKey="home.highlights.ai.title" descKey="home.highlights.ai.desc" delay={80}
                icon={<svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.38-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.35-1-.99-1-1.73a2 2 0 0 1 2-2zM7.5 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor"/></svg>}/>
              <HighlightCard titleKey="home.highlights.care.title" descKey="home.highlights.care.desc" delay={160}
                icon={<svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill="currentColor" opacity="0.2"/><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14l-3-3 1.4-1.4 1.6 1.6 4.6-4.6L17 9l-6 6z" fill="currentColor"/></svg>}/>
              <HighlightCard titleKey="home.highlights.booking.title" descKey="home.highlights.booking.desc" delay={240}
                icon={<svg className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z" fill="currentColor"/></svg>}/>
            </div>
          </div>
        </div>
      </LensRevealSection>

      {/* ── Testimonials — lens reveal ────────────────────────────────────────── */}
      <LensRevealSection bg="bg-sot-gray" id="testimonials">
        <div className="section-padding">
          <div className="container-sot">
            <h2 className="text-3xl md:text-4xl font-bold text-sot-dark text-center mb-12">{t('home.testimonials.title')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map(({ name, role, text, initials, color }, i) => (
                <TestimonialCard key={name} name={name} role={role} text={text} initials={initials} color={color} delay={i * 110}/>
              ))}
            </div>
          </div>
        </div>
      </LensRevealSection>

      {/* ── CTA Banner ───────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="container-sot py-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">{t('home.cta_banner.title')}</h2>
          <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">{t('home.cta_banner.subtitle')}</p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-xl text-lg hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98] transition-all duration-200"
          >
            {t('home.cta_banner.button')}
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
            </svg>
          </Link>
        </div>
      </section>
    </>
  )
}