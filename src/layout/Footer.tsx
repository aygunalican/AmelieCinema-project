import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { SITE, telHref } from '../data/site'
import '../assets/sass/_footer.scss'
import { supabase } from '../utils/supabase'

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Tickets', to: '/tickets' },
      { label: 'About Us', to: '/about' },
      { label: 'Blog', to: '/blog' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Shop',
    links: [
      { label: 'Products', to: '/products' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Basket', to: '/basket' },
      { label: 'Account', to: '/account' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'FAQ', to: '/faq' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Login', to: '/login' },
      { label: 'Register', to: '/register' },
    ],
  },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'done' | 'error'>('idle')

  const subscribe = async (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setStatus('error')
      return
    }
    const { error } = await supabase.from('subscribers').insert({ email: value })
  
    if (error && error.code !== '23505') {
      setStatus('error')
      return
    }
    setStatus('done')
    setEmail('')
  }

  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <footer className="footer">
      <div className="ft">
        <div className="ft__grid">
          {/* sol hissə: loqo + məlumatlar */}
          <aside className="ft__stub">
            <p className="ft__admit">★ Admit one ★</p>

            <Link to="/" className="ft__logo">
              <span>Amélie</span>
              <span>Cinema</span>
            </Link>
            <p className="ft__tagline">feel the movies</p>

            <ul className="ft__contact">
              <li>
                <span>Email</span>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
              <li>
                <span>Phone</span>
                <a href={telHref(SITE.phone)}>{SITE.phone}</a>
              </li>
              <li>
                <span>Address</span>
                <p>{SITE.address}</p>
              </li>
              <li>
                <span>Open</span>
                <p>{SITE.hours}</p>
              </li>
            </ul>

            <div className="ft__social">
              {SITE.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                  {s.short}
                </a>
              ))}
            </div>
          </aside>

          {/* sağ hissə: səhifələr + barkod */}
          <div className="ft__main">
            <div className="ft__meta">
              <span>Amélie Cinema · Est. 2018</span>
              <span>Screen 01 · Row A</span>
              <span>No. 000001</span>
            </div>
            <div className="ft__rule" />

            <div className="ft__cols">
              {COLUMNS.map((col) => (
                <nav key={col.title} aria-label={col.title}>
                  <h4>{col.title}</h4>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link to={l.to}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>

            <form className="ft__sub" onSubmit={subscribe} noValidate>
              <div className="ft__sub-text">
                <h4>Join the Premiere List</h4>
                <p>New releases, special screenings and members-only offers. Write your email on the ticket.</p>
              </div>

              <div className="ft__sub-row">
                <label className="ft-barcode">
                  <span className="ft-barcode__bars" aria-hidden="true" />
                  <input
                    type="email"
                    value={email}
                    placeholder="your@gmail.com"
                    aria-label="Email address"
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (status !== 'idle') setStatus('idle')
                    }}
                  />
                </label>
                <button type="submit">Subscribe</button>
              </div>

              {status === 'done' && <p className="ft__msg is-ok">Thank you! See you at the next premiere.</p>}
              {status === 'error' && <p className="ft__msg is-err">Please enter a valid email address.</p>}
            </form>

            <div className="ft__bottom">
              <p>© {new Date().getFullYear()} Amélie Cinema. All rights reserved.</p>
              <p>Made with ♥ in Baku</p>
              <button type="button" onClick={toTop}>
                Back to top ↑
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}