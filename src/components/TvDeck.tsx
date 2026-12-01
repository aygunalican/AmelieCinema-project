import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import '../assets/sass/_tvdeck.scss'

export type Tab = 'movies' | 'events' | 'costumes'

const TAPES: { tab: Tab; label: string; img: string }[] = [
  { tab: 'movies', label: 'Tickets', img: '/tape-tickets.png' },
  { tab: 'events', label: 'Events', img: '/tape-events.png' },
  { tab: 'costumes', label: 'Costumes', img: '/tape-costumes.png' },
]
const VOLUME = 0.7

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15l5.5 5.5" />
  </svg>
)
const SpeakerIcon = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {off ? <path d="M16 9l5 6M21 9l-5 6" fill="none" /> : <path d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.8a8 8 0 0 1 0 10.4" fill="none" />}
  </svg>
)

interface Props {
  tab: Tab
  onTab: (t: Tab) => void
  q: string
  onQ: (v: string) => void
  onSubmit: () => void
}

export default function TvDeck({ tab, onTab, q, onQ, onSubmit }: Props) {
  const vid = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  const apply = (m: boolean) => {
    const v = vid.current
    if (!v) return
    v.volume = VOLUME
    v.muted = m
    if (!m) v.play().catch(() => {})
    setMuted(m)
  }

  // brauzer səsli avtoplay-i bloklayır: ilk klik və ya klavişdən sonra səs açılır
  useEffect(() => {
    const on = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('.tv__sound')) return
      apply(false)
      off()
    }
    const off = () => {
      window.removeEventListener('pointerdown', on)
      window.removeEventListener('keydown', on)
    }
    window.addEventListener('pointerdown', on)
    window.addEventListener('keydown', on)
    return off
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <section className="tv" aria-label="Amélie TV">
      <div className="tv__set">
        <div className="tv__bezel">
          <div className="tv__screen">
            <video ref={vid} src="/videos/tv.mp4" autoPlay muted loop playsInline preload="auto" />
          </div>
        </div>

        <div className="tv__panel">
          {/* 1-ci sıra: kaset yuvası */}
          <div className="tv__slot" role="tablist" aria-label="Ticket categories">
            {TAPES.map((t) => (
              <button
                key={t.tab}
                type="button"
                role="tab"
                aria-selected={tab === t.tab}
                className={`tape${tab === t.tab ? ' is-out' : ''}`}
                onClick={() => onTab(t.tab)}
              >
                <img src={t.img} alt="" draggable={false} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* 2-ci sıra: search + düymələr */}
          <form className="tv__controls" onSubmit={submit}>
            <i className="tv__led is-on" />
            <input
              className="tv__input"
              value={q}
              onChange={(e) => onQ(e.target.value)}
              placeholder="Search…"
              aria-label="Search"
            />
            <button type="submit" className="tv__knob" aria-label="Search" title="Search">
              <SearchIcon />
            </button>
            <i className={`tv__led${muted ? '' : ' is-on'}`} />
            <button
              type="button"
              className="tv__knob tv__sound"
              aria-label={muted ? 'Sound on' : 'Mute'}
              title={muted ? 'Sound on' : 'Mute'}
              onClick={() => apply(!muted)}
            >
              <SpeakerIcon off={muted} />
            </button>
          </form>
        </div>
      </div>
      <div className="tv__shelf" />
    </section>
  )
}