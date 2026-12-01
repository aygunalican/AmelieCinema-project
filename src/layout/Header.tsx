import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { NAV_LINKS } from '../data'
import '../assets/sass/_header.scss'
import AccountBadge from '../components/AccountBadge'
import ShopBar from '../components/ShopBar'
import useTheme from '../hooks/useTheme'
import ThemeToggle from '../components/ThemeToggle'
import LangToggle from '../components/LangToggle'
import { useIsAdmin } from '../hooks/useIsAdmin'
import { useT } from '../lib/ui'
import type { UiKey } from '../lib/ui'

interface HeaderProps {
  navScrolled: boolean
  activeNav: string
  onNavClick: (link: string) => void
}

const NAV_KEY: Record<string, UiKey> = {
  home: 'navHome',
  blog: 'navBlog',
  tickets: 'navTickets',
  'about us': 'navAbout',
  contact: 'navContact',
  'get tickets': 'navGetTickets',
}

export default function Header({ navScrolled, activeNav, onNavClick }: HeaderProps) {
  const [hidden, setHidden] = useState(false)
  const last = useRef(0)
  const { theme, toggle } = useTheme()
  const t = useT()
  const isAdmin = useIsAdmin()

  const { pathname } = useLocation()
  const onHero = pathname === '/'

  useEffect(() => {
    last.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const d = y - last.current
      if (y < 120) setHidden(false)
      else if (d > 6) setHidden(true)
      else if (d < -6) setHidden(false)
      if (Math.abs(d) > 6) last.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const label = (l: string) => {
    const k = NAV_KEY[l.trim().toLowerCase()]
    return k ? t(k) : l
  }

  return (
    <>
      <nav className={`navbar ${onHero ? 'on-hero' : ''} ${navScrolled ? 'scrolled' : ''} ${hidden ? 'hidden' : ''}`}>
        <div className="nav-arrow">
          <span className="arrow-tail" />
          <ul className="arrow-mid nav-links">
            {NAV_LINKS.map((link) => (
              <li
                key={link.label}
                className={`nav-item ${activeNav === link.label ? 'active' : ''}`}
                onClick={() => onNavClick(link.label)}
              >
                <Link to={link.path}>{label(link.label)}</Link>
              </li>
            ))}
          </ul>
          <span className="arrow-head" />
        </div>
      </nav>

      <ThemeToggle theme={theme} onToggle={toggle} />
      <LangToggle />

      {isAdmin && (
        <Link to="/dashboard" className="admin-reel" title="Dashboard" aria-label="Dashboard">
          <img src="/reel.png" alt="" draggable={false} />
          <span>Dashboard</span>
        </Link>
      )}

      <AccountBadge />
      <ShopBar />
    </>
  )
}