import { createContext, useContext, useState, useCallback } from 'react'
import en from '../locales/en.json'
import am from '../locales/am.json'

const translations = { en, am }

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en')

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => (prev === 'en' ? 'am' : 'en'))
  }, [])

  /**
   * t('nav.home') → looks up nested key in active translation file
   * Falls back to English if key is missing in Amharic
   */
  const t = useCallback((key) => {
    const keys = key.split('.')
    let value = translations[language]
    let fallback = translations['en']

    for (const k of keys) {
      value = value?.[k]
      fallback = fallback?.[k]
    }

    return value ?? fallback ?? key
  }, [language])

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