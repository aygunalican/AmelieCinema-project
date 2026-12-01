import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useShop } from '../hooks/useShop'
import type { ShopItem } from '../hooks/useShop'
import SeatMap from '../components/SeatMap'
import type { Seat } from '../components/SeatMap'
import { fetchMovies, fetchSessions, fetchTakenSeats } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { useT } from '../lib/ui'
import { tr } from '../lib/i18n-db'
import { hhmm, loc } from '../lib/mappers'
import type { Session } from '../types/db'
import { MAX_SEATS, ROWS, TIER_EXTRA, seatItemId } from '../utils/seats'
import type { Tier } from '../utils/seats'
import '../assets/sass/_seatmap.scss'

// axtarış: hərf böyüklüyünə və ə/é kimi işarələrə baxmır
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const has = (q: string, ...vals: (string | number)[]) => {
  const n = norm(q.trim())
  return !n || vals.some((v) => norm(String(v)).includes(n))
}

const seatOf = (id: string): Seat => {
  const row = id[0]
  return { id, row, num: Number(id.slice(1)), tier: ROWS.find((r) => r.label === row)?.tier ?? 'standard' }
}

const dayOf = (s: Session) =>
  new Date(s.starts_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Baku' }) // YYYY-MM-DD

function Cinema({ q, filmId, onPick }: { q: string; filmId: number | null; onPick: (id: number) => void }) {
  const navigate = useNavigate()
  const { lang } = useLang()
  const t = useT()
  const { basket, addToBasket, inBasket } = useShop()

  // ── data ──
  const movies = useQuery(() => fetchMovies('now'))
  const all = movies.data ?? []
  const films = all.filter((m) => has(q, tr(m, 'title', lang), tr(m, 'genre', lang), m.year ?? ''))
  const film = all.find((m) => m.id === filmId) ?? all[0]

  const sess = useQuery<Session[]>(
    () => (film ? fetchSessions(film.id) : Promise.resolve([])),
    [film?.id]
  )
  const sessions = sess.data ?? []

  // ── tarix → saat → zal (seçim keçərsizdirsə, ilk mövcud olana düşür) ──
  const [date0, setDate] = useState('')
  const [time0, setTime] = useState('')
  const [hall0, setHall] = useState('')

  const dates = useMemo(() => [...new Set(sessions.map(dayOf))], [sessions])
  const date = dates.includes(date0) ? date0 : dates[0]
  const ofDate = sessions.filter((s) => dayOf(s) === date)
  const times = [...new Set(ofDate.map((s) => hhmm(s.starts_at)))]
  const time = times.includes(time0) ? time0 : times[0]
  const ofTime = ofDate.filter((s) => hhmm(s.starts_at) === time)
  const session = ofTime.find((s) => s.hall === hall0) ?? ofTime[0]

  const minPrice = sessions.length ? Math.min(...sessions.map((s) => Number(s.price))) : 0

  // ── dolu yerlər ──
  const takenQ = useQuery<string[]>(
    () => (session ? fetchTakenSeats(session.id) : Promise.resolve([])),
    [session?.id]
  )
  const taken = useMemo(() => new Set(takenQ.data ?? []), [takenQ.data])

  const prefix = film && session ? `mv-${film.id}~${session.id}~` : ''
  const held = useMemo(
    () =>
      prefix
        ? new Set(basket.filter((l) => l.id.startsWith(prefix)).map((l) => l.id.slice(prefix.length)))
        : new Set<string>(),
    [basket, prefix]
  )

  const [selected, setSelected] = useState<string[]>([])
  useEffect(() => setSelected([]), [session?.id])
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const tierPrice = (tier: Tier) => (session ? Number(session.price) + TIER_EXTRA[tier] : 0)
  const seats = [...selected].map(seatOf).sort((a, b) => a.row.localeCompare(b.row) || a.num - b.num)
  const total = seats.reduce((s, x) => s + tierPrice(x.tier), 0)

  const toggle = (s: Seat) =>
    setSelected((prev) =>
      prev.includes(s.id) ? prev.filter((x) => x !== s.id) : prev.length >= MAX_SEATS ? prev : [...prev, s.id]
    )

  const dateInfo = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`)
    return {
      day: d.toLocaleDateString(loc(lang), { weekday: 'short' }),
      num: String(d.getDate()).padStart(2, '0'),
      mon: d.toLocaleDateString(loc(lang), { month: 'short' }).toUpperCase(),
    }
  }

  const commit = (go: boolean) => {
    if (!film || !session || !seats.length) return
    const di = dateInfo(date)
    const hallLabel = tr(session, 'hall', lang)
    const title = tr(film, 'title', lang)
    seats.forEach((s) => {
      const item: ShopItem = {
        id: seatItemId(film.id, session.id, s.id),
        kind: 'movie',
        title,
        price: tierPrice(s.tier),
        image: film.poster || '',
        meta: `${di.mon} ${di.num} · ${time} · ${hallLabel} · ${t('row')} ${s.row} · ${t('seat')} ${s.num}`,
      }
      if (!inBasket(item.id)) addToBasket(item)
    })
    setSelected([])
    if (go) navigate('/checkout')
  }

  if (movies.loading) return <p className="gt__empty">{t('loading')}</p>
  if (movies.error) return <p className="gt__empty">{t('error')}: {movies.error}</p>
  if (!film) return <p className="gt__empty">{t('nothingFound')}</p>

  const filmTitle = tr(film, 'title', lang)
  const day = date ? dateInfo(date) : null

  return (
    <div className="cin">
      {/* film seçimi */}
      <div className="cin__films" role="tablist" aria-label={t('chooseFilm')}>
        {films.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={f.id === film.id}
            className={`cin__film${f.id === film.id ? ' is-on' : ''}`}
            onClick={() => onPick(f.id)}
          >
            <img src={f.poster || ''} alt="" />
            <span>{tr(f, 'title', lang)}</span>
          </button>
        ))}
        {films.length === 0 && <p className="gt__empty">{t('noFilmMatch')} “{q}”.</p>}
      </div>

      {/* seçilən film */}
      <section className="cin__hero" style={{ '--poster': `url("${film.poster || ''}")` } as CSSProperties}>
        <div className="cin__hero-in">
          <span className="cin__badge">★ {film.rating}</span>
          <h2>{filmTitle}</h2>
          <p>{film.year} · {tr(film, 'genre', lang)}</p>
        </div>
      </section>

      <ol className="cin__steps">
        <li className="is-now"><b>1</b>{t('choosePlace')}</li>
        <li><b>2</b>{t('payment')}</li>
        <li><b>3</b>{t('ticket')}</li>
      </ol>

      {sess.loading && <p className="gt__empty">{t('loading')}</p>}
      {sess.error && <p className="gt__empty">{t('error')}: {sess.error}</p>}
      {!sess.loading && !sess.error && !session && <p className="gt__empty">{t('noSessions')}</p>}

      {session && day && (
        <>
          {/* tarix, saat, zal */}
          <div className="cin__ctrl">
            <div className="cin__grp">
              <p className="cin__cap">{t('date')}</p>
              <div className="cin__dates">
                <div className="cin__date">
                  <b>{day.num}</b>
                  <span>{day.mon}</span>
                </div>
                <div className="cin__chips">
                  {dates.map((iso) => {
                    const d = dateInfo(iso)
                    return (
                      <button key={iso} className={`cin__chip${iso === date ? ' is-on' : ''}`} onClick={() => setDate(iso)}>
                        {d.day} {d.num}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="cin__grp">
              <p className="cin__cap">{t('time')}</p>
              <div className="cin__chips">
                {times.map((x) => (
                  <button key={x} className={`cin__chip${x === time ? ' is-on' : ''}`} onClick={() => setTime(x)}>
                    {x}
                  </button>
                ))}
              </div>

              <p className="cin__cap">{t('type')}</p>
              <div className="cin__chips">
                {ofTime.map((s) => {
                  const extra = Number(s.price) - minPrice
                  return (
                    <button key={s.id} className={`cin__chip${s.id === session.id ? ' is-on' : ''}`} onClick={() => setHall(s.hall)}>
                      {tr(s, 'hall', lang)}
                      {extra > 0 && <small> +€{extra}</small>}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* zal */}
          <section className="cin__stage">
            <SeatMap
              title={filmTitle}
              poster={film.poster || ''}
              taken={taken}
              held={held}
              selected={selectedSet}
              price={tierPrice}
              onToggle={toggle}
            />
          </section>

          {/* seçilən yerlər, cəm, düymələr */}
          <div className="cin__sum">
            <ul className="cin__list">
              {seats.length === 0 && <li className="cin__hint">{t('pickHint').replace('{n}', String(MAX_SEATS))}</li>}
              {seats.map((s) => (
                <li key={s.id}>
                  <span>{t('row')} <b>{s.row}</b></span>
                  <span>{t('seat')} <b>{s.num}</b></span>
                  <em>€{tierPrice(s.tier)}</em>
                  <button type="button" aria-label={`Remove ${s.id}`} onClick={() => toggle(s)}>×</button>
                </li>
              ))}
            </ul>

            <div className="cin__pay">
              <div className="cin__total">
                <span>{t('total')}:</span>
                <b>€{total}</b>
              </div>

              <div className="cin__btns">
                <button type="button" className="cin__btn cin__btn--ghost" disabled={!seats.length} onClick={() => setSelected([])}>
                  {t('cancel')}
                </button>
                <button type="button" className="cin__btn" disabled={!seats.length} onClick={() => commit(true)}>
                  {t('next')}
                </button>
              </div>
              <button type="button" className="cin__link" disabled={!seats.length} onClick={() => commit(false)}>
                {t('addKeep')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default function Booking() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const t = useT()

  const filmParam = Number(params.get('film'))
  const filmId = Number.isFinite(filmParam) && filmParam > 0 ? filmParam : null

  const pick = (id: number) => {
    const p = new URLSearchParams(params)
    p.set('film', String(id))
    setParams(p, { replace: true })
  }

  return (
    <main className="gt">
      <h1 className="gt__title">{t('getTickets')}</h1>

      <label className="gt__search">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input value={q} placeholder={t('searchPh')} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        {q && <button type="button" aria-label={t('clearSearch')} onClick={() => setQ('')}>×</button>}
      </label>

      <Cinema q={q} filmId={filmId} onPick={pick} />
    </main>
  )
}