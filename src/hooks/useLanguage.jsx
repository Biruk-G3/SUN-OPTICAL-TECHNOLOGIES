import { createContext, useContext, useState, useCallback } from 'react'

// Inline translations to avoid import path issues —
// actual JSON files live at /src/locales/en.json and am.json
// (referenced via the context below)
const LanguageContext = createContext(null)

export function LanguageProvider({ children, en, am }) {
  const translations = { en, am }
  const [language, setLanguage] = useState('en')

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => (prev === 'en' ? 'am' : 'en'))
  }, [])

  const t = useCallback((key) => {
    const keys = key.split('.')
    let value = translations[language]
    let fallback = translations['en']

    for (const k of keys) {
      value = value?.[k]
      fallback = fallback?.[k]
    }

    return value ?? fallback ?? key
  }, [language]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider')
  return ctx
}