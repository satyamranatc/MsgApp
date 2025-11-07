import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => {} })

const STORAGE_KEY = 'msgapp-theme'

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return localStorage.getItem(STORAGE_KEY) || 'dark'
  })

  useEffect(() => {
    const nextTheme = theme === 'light' ? 'light' : 'dark'
    document.body.dataset.theme = nextTheme
    localStorage.setItem(STORAGE_KEY, nextTheme)
  }, [theme])

  useEffect(() => {
    if (!document.body.dataset.theme) {
      const preferredDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      const initialTheme = localStorage.getItem(STORAGE_KEY) || (preferredDark ? 'dark' : 'light')
      setTheme(initialTheme)
    }
  }, [])

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
    }),
    [theme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
