import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import en, { type LocaleKeys } from './en'
import zh from './zh'

export type Locale = 'en' | 'zh'

const locales: Record<Locale, Record<string, string>> = { en, zh }

const STORAGE_KEY = 'openclaw-locale'

function getInitialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'en' || saved === 'zh') return saved
  // Auto-detect from browser
  const lang = navigator.language.toLowerCase()
  return lang.startsWith('zh') ? 'zh' : 'en'
}

interface I18nContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: LocaleKeys, params?: Record<string, string>) => string
}

const I18nContext = createContext<I18nContextValue>(null!)

export function I18nProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem(STORAGE_KEY, newLocale)
  }, [])

  const t = useCallback(
    (key: LocaleKeys, params?: Record<string, string>): string => {
      let text = locales[locale]?.[key] || locales.en[key] || key
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v)
        })
      }
      return text
    },
    [locale]
  )

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext)
}

export type { LocaleKeys }
