import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'

export default function Navbar() {
  const { t, language, toggleLanguage } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [location])

  const navLinks = [
    { to: '/',           label: t('nav.home') },
    { to: '/about',      label: t('nav.about') },
    { to: '/services',   label: t('nav.services') },
    { to: '/branches',   label: t('nav.branches') },
    { to: '/products',   label: t('nav.products') },
    { to: '/recommender',label: t('nav.recommender') },
    { to: '/contact',    label: t('nav.contact') },
  ]

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100' : 'bg-white/90 backdrop-blur-sm'
        }`}
      >
        <div className="container-sot">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative w-9 h-9">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                  <circle cx="18" cy="18" r="17" stroke="#29ABE2" strokeWidth="2"/>
                  <path d="M6 18 Q18 6 30 18" stroke="#29ABE2" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                  <circle cx="18" cy="18" r="6" fill="#1A1A1A"/>
                  <circle cx="20" cy="16" r="2" fill="#29ABE2"/>
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-sot-dark font-bold text-lg tracking-tight">SOT</span>
                <span className="text-primary text-[9px] font-medium tracking-widest uppercase">Sun Optical</span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'text-primary bg-primary/8'
                        : 'text-sot-dark hover:text-primary hover:bg-primary/5'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Right actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Language toggle */}
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-sot-dark hover:border-primary hover:text-primary transition-all duration-200"
                aria-label="Toggle language"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M8 1C8 1 5 4 5 8s3 7 3 7" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M8 1c0 0 3 3 3 7s-3 7-3 7" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M1.5 6h13M1.5 10h13" stroke="currentColor" strokeWidth="1.2"/>
                </svg>
                {t('nav.language')}
              </button>

              {/* Book CTA */}
              <Link to="/booking" className="btn-primary text-sm px-5 py-2.5">
                {t('nav.booking')}
              </Link>
            </div>

            {/* Mobile: language + hamburger */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-sot-dark"
              >
                {language === 'en' ? 'አማ' : 'EN'}
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-sot-gray transition-colors"
                aria-label={menuOpen ? t('nav.close') : t('nav.menu')}
              >
                <div className="w-5 h-5 flex flex-col justify-center gap-1.5">
                  <span className={`block h-0.5 bg-sot-dark rounded transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`}/>
                  <span className={`block h-0.5 bg-sot-dark rounded transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`}/>
                  <span className={`block h-0.5 bg-sot-dark rounded transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`}/>
                </div>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-300 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
        />
        {/* Panel */}
        <div
          className={`absolute top-0 right-0 h-full w-72 bg-white shadow-2xl transition-transform duration-300 ${
            menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <span className="font-bold text-sot-dark">Menu</span>
            <button
              onClick={() => setMenuOpen(false)}
              className="p-1.5 rounded-lg hover:bg-sot-gray"
              aria-label={t('nav.close')}
            >
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                <path d="M5 5l10 10M15 5l-10 10" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          <nav className="p-4 flex flex-col gap-1">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive ? 'bg-primary/10 text-primary' : 'text-sot-dark hover:bg-sot-gray'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-100">
            <Link to="/booking" className="btn-primary w-full justify-center">
              {t('nav.booking')}
            </Link>
          </div>
        </div>
      </div>

      {/* Spacer to push content below fixed navbar */}
      <div className="h-16 md:h-20" />
    </>
  )
}