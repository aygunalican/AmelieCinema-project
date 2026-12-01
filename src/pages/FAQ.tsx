import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { SITE } from '../data/site'
import '../assets/sass/_faq.scss'
import { useRows } from '../hooks/useRows'
import { supabase } from '../utils/supabase'
import { useLang } from '../store/LangContext'
import { tr } from '../lib/i18n-db'

type CatId = 'tickets' | 'payments' | 'membership' | 'visit' | 'shop'

const CATS: { id: 'all' | CatId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'payments', label: 'Payments' },
  { id: 'membership', label: 'Membership' },
  { id: 'visit', label: 'Your visit' },
  { id: 'shop', label: 'Shop' },
]

interface Faq {
  cat: CatId
  q: string
  a: string
}

const FAQS: Faq[] = [
  { cat: 'tickets', q: 'How do I book tickets?', a: 'Pick a film on the Tickets page, choose a session, select your seats and confirm. Your e-ticket with a QR code arrives in your account and by email right after payment.' },
  { cat: 'tickets', q: 'Can I choose my own seats?', a: 'Yes. Every session shows a live seat map. Free seats are highlighted, taken seats are greyed out, and you can book up to ten seats in one order.' },
  { cat: 'tickets', q: 'Can I cancel or change my booking?', a: 'You can cancel or move your booking up to three hours before the session starts. Open your account, find the order and choose Change or Cancel.' },
  { cat: 'tickets', q: 'Are there discounts for students and children?', a: 'Students and children under twelve get a reduced price on weekday sessions. Please bring a valid student card or ID to the entrance.' },
  { cat: 'tickets', q: 'Can I book for a large group?', a: 'For groups of fifteen or more we offer special rates and private screenings. Write to us and we will prepare an offer within one working day.' },
  { cat: 'payments', q: 'Which payment methods do you accept?', a: 'We accept all major bank cards, Apple Pay and Google Pay. Cash is accepted at the box office only.' },
  { cat: 'payments', q: 'Is my payment secure?', a: 'Absolutely. Payments go through an encrypted gateway and we never store your card details on our servers.' },
  { cat: 'payments', q: 'How long do refunds take?', a: 'Refunds return to your original payment method within three to seven working days, depending on your bank.' },
  { cat: 'membership', q: 'What is the Star of Fame membership?', a: 'It is our club for true film lovers. Every member gets a personal star with their name on it, priority reservations, and invitations to premieres and special screenings.' },
  { cat: 'membership', q: 'How do I become a member?', a: 'Scroll to the bottom of the About page, type your name on the star and apply. Your Star of Fame certificate appears instantly.' },
  { cat: 'membership', q: 'Can I change the name on my star?', a: 'Yes. Just use the Change name button under your certificate on the About page and write the new name.' },
  { cat: 'visit', q: 'How early should I arrive?', a: 'We recommend arriving fifteen minutes before the session. The doors open thirty minutes before the start, so there is time for popcorn.' },
  { cat: 'visit', q: 'Can I bring my own food and drinks?', a: 'Outside food and drinks are not allowed in the halls. Our bar serves popcorn, snacks and drinks at the entrance of every hall.' },
  { cat: 'visit', q: 'Is the cinema accessible?', a: 'Yes. All halls have step-free access and spaces for wheelchairs. Tell us in advance and we will reserve the best spot for you.' },
  { cat: 'shop', q: 'How long does delivery take?', a: 'Orders in Baku arrive within one to two working days. Other cities take three to five working days.' },
  { cat: 'shop', q: 'Can I return a product?', a: 'Unused products in their original packaging can be returned within fourteen days. Contact us with your order number and we will arrange everything.' },
]

export default function FAQ() {
  const [cat, setCat] = useState<'all' | CatId>('all')
  const [query, setQuery] = useState('')
 const [open, setOpen] = useState<number | null>(null)

  const { lang } = useLang()
  const { rows, error } = useRows<Record<string, any>>(
    () => supabase.from('faqs').select('*').order('sort').order('id'),
    []
  )

  const source: Faq[] = useMemo(
    () =>
      !error && rows.length
        ? rows.map((r) => ({ cat: (r.cat ?? 'tickets') as CatId, q: tr(r, 'question', lang), a: tr(r, 'answer', lang) }))
        : FAQS,
    [rows, error, lang]
  )

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return source.map((f, i) => ({ ...f, no: i + 1 })).filter(
      (f) =>
        (cat === 'all' || f.cat === cat) &&
        (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    )
  }, [cat, query, source])

  const clear = () => {
    setCat('all')
    setQuery('')
  }

  return (
    <section className="faq">
      <h1 className="faq-title">
        <span>Your</span>
        <span>Questions</span>
      </h1>

      <div className="faq-board">
        <div className="faq-board__in">
          <div className="faq-bar">
            <label className="faq-search">
              <input
                type="search"
                value={query}
                placeholder="Search…"
                aria-label="Search questions"
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <div className="faq-tabs" role="tablist" aria-label="Categories">
              {CATS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={cat === c.id}
                  className={`faq-tab${cat === c.id ? ' is-active' : ''}`}
                  onClick={() => setCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="faq-list">
            {list.map((f) => {
              const isOpen = open === f.no
              return (
                <div key={f.no} className={`faq-row${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-q"
                    id={`faq-q-${f.no}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${f.no}`}
                    onClick={() => setOpen(isOpen ? null : f.no)}
                  >
                    <span className="faq-q__no">{String(f.no).padStart(2, '0')}</span>
                    <span className="faq-q__text">{f.q}</span>
                    <i className="faq-q__icon" aria-hidden="true" />
                  </button>

                  <div className="faq-a" id={`faq-a-${f.no}`} role="region" aria-labelledby={`faq-q-${f.no}`}>
                    <div className="faq-a__clip">
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}

            {list.length === 0 && (
              <div className="faq-empty">
                <p>No answers found.</p>
                <button type="button" onClick={clear}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="faq-help">
        Still have questions? <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <span> · </span>
        <Link to="/contact">Contact form</Link>
      </p>
    </section>
  )
}