import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAccent, accentVars } from '../hooks/useAccent'
import type { ShopItem } from '../hooks/useShop'
import { useT } from '../lib/ui'
import TicketActions from './TicketActions'
import '../assets/sass/_ticketcard.scss'

export interface Film {
  id: number
  title: string
  genre: string
  year: number
  time?: string
  rating: number | string
  img: string
  director?: string
  cast?: string[]
  theater?: string
  price?: number
  hue?: number
  date?: string
  duration?: number
  releaseDate?: string
  releaseLabel?: string
}

interface TicketCardProps {
  film: Film
  index: number
  variant?: 'now' | 'soon'
}

export default function TicketCard({ film, index, variant = 'now' }: TicketCardProps) {
  const [flipped, setFlipped] = useState(false)
  const accent = useAccent(film.img)
  const navigate = useNavigate()
  const t = useT()
  const h = film.hue ?? accent.h
  const s = accent.s

  const ticketNum = String(index + 1).padStart(5, '0')
  const time = film.time ?? '20:00'
  const theater = film.theater ?? 'Main Hall'
  const date = film.date ?? new Date().toLocaleDateString('en-GB')
  const price = film.price ?? 12

  const score = Number(film.rating)
  const filled = Number.isFinite(score) ? Math.max(0, Math.min(5, Math.round(score / 2))) : 0
  const stars = '★'.repeat(filled) + '☆'.repeat(5 - filled)

  // wishlist üçün istifadə olunur; film səbətə yalnız Booking-də yer seçiləndən sonra düşür
  const item: ShopItem = {
    id: `mv-${film.id}`,
    kind: 'movie',
    title: film.title,
    price,
    image: film.img,
    meta: `${time} · ${theater}`,
  }

  const toBooking = () => navigate(`/booking?film=${film.id}`)

  const style = {
    animationDelay: `${(index + 1) * 0.1}s`,
    ...accentVars(h, s),
  } as CSSProperties

  const toggle = () => setFlipped((f) => !f)

  return (
    <div
      className={`tk${flipped ? ' is-flipped' : ''}`}
      style={style}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle()
        }
      }}
    >
      <div className="tk__inner">
        {/* ÖN ÜZ */}
        <div className="tk__face tk__front">
          <img src={film.img} alt={film.title} className="tk__img" />
          <div className="tk__shade" />
          <div className="tk__glow" />
          <span className="tk__rating">★ {film.rating}</span>
          <div className="tk__info">
            <span className="tk__genre">{film.genre}</span>
            <h3 className="tk__title">{film.title}</h3>
          </div>
        </div>

        {/* ARXA ÜZ */}
        <div className="tk__face tk__back">
          <img src={film.img} alt="" aria-hidden="true" className="tk__back-bg" />
          <div className="tk__back-tint" />
          <div className="tk__glow" />

          <div className="tk__back-content">
            <div className="tk__sheet">
              <div className="tk__line">
                <span className="tk__label">{t('release')}</span>
                <span className="tk__value">
                  {variant === 'soon' ? (film.releaseLabel ?? film.year) : film.year}
                </span>
              </div>

              {film.director && (
                <div className="tk__line">
                  <span className="tk__label">{t('director')}</span>
                  <span className="tk__value">{film.director}</span>
                </div>
              )}

              {film.cast && film.cast.length > 0 && (
                <div className="tk__line">
                  <span className="tk__label">{t('cast')}</span>
                  <span className="tk__value tk__value--cast">{film.cast.slice(0, 3).join(', ')}</span>
                </div>
              )}

              <div className="tk__line">
                <span className="tk__label">{t('rating')}</span>
                <span className="tk__value">
                  <span className="tk__stars">{stars}</span> {film.rating}
                </span>
              </div>

              {variant === 'now' && (
                <>
                  <div className="tk__split tk__split--2">
                    <div><span className="tk__label">{t('date')}</span><span className="tk__value">{date}</span></div>
                    <div><span className="tk__label">{t('time')}</span><span className="tk__value">{time}</span></div>
                  </div>

                  <div className="tk__split tk__split--2">
                    <div><span className="tk__label">{t('theater')}</span><span className="tk__value">{theater}</span></div>
                    <div>
                      <span className="tk__label">{t('duration')}</span>
                      <span className="tk__value">{film.duration ? `${film.duration} ${t('min')}` : '—'}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {variant === 'now' && (
              <TicketActions
                item={item}
                layout="row"
                buyLabel={t('seats')}
                onAdd={toBooking}
                onBuy={toBooking}
              />
            )}

            <div className="tk__foot">
              {variant === 'now' && <span className="tk__price">€{price}</span>}
              <Link to={`/product/${item.id}`} className="tk__more" onClick={(e) => e.stopPropagation()}>
                {t('readMore')} <i>→</i>
              </Link>
            </div>

            <span className="tk__num">№ {ticketNum}</span>
          </div>
        </div>
      </div>
    </div>
  )
}