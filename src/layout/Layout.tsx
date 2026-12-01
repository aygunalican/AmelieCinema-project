import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Header from './Header'
import Footer from './Footer'
import '../assets/sass/_layout.scss'

export default function Layout() {
  const [navScrolled, setNavScrolled] = useState(false)
  const [activeNav, setActiveNav] = useState('Home')

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="layout">
      <Header navScrolled={navScrolled} activeNav={activeNav} onNavClick={setActiveNav} />
      <main className="layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}