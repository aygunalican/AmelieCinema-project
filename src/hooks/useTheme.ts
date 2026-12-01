import { useEffect, useState } from 'react'

type Theme = 'dark' | 'light'

export default function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme')
    return saved === 'light' ? 'light' : 'dark'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggle = () => {
    const root = document.documentElement
    root.classList.add('theme-flash')
    setTimeout(() => root.classList.remove('theme-flash'), 900)
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }

  return { theme, toggle }
}