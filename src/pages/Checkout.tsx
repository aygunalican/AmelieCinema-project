import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { removeFromBasket, useShop } from '../hooks/useShop'
import { supabase } from '../utils/supabase'
import { createOrder } from '../utils/orders'
import type { Order, OrderLine } from '../utils/orders'
import CardPreview from '../components/CardPreview'
import Recommended from '../components/Recommended'
import '../assets/sass/_checkout.scss'
import { wrap } from '../lib/alert'
import { findBadLines } from '../lib/validateBasket'
import { useT } from '../lib/ui'
import type { UiKey } from '../lib/ui'
import { useLang } from '../store/LangContext'
import { loc } from '../lib/mappers'

const PROMOS: Record<string, number> = { AMELIE10: 10, MEMBER15: 15 }
const STEP_KEYS: UiKey[] = ['stepBasket', 'stepDetails', 'stepPayment', 'stepTickets']

type Focus = 'number' | 'expiry' | 'cvc' | 'name' | ''
type TFn = (k: UiKey) => string

const eur = (n: number) => `€${n.toFixed(2)}`
const round2 = (n: number) => Math.round(n * 100) / 100
const pad = (n: number) => String(n).padStart(2, '0')
const digits = (s: string) => s.replace(/\D/g, '')
const fmtCard = (s: string) => digits(s).slice(0, 19).replace(/(.{4})/g, '$1 ').trim()
const fmtExp = (s: string) => {
  const d = digits(s).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
const kindOf = (t: TFn, k: string) => (k === 'movie' ? t('kindMovie') : k === 'event' ? t('kindEvent') : t('kindCostume'))

// yer və seansı olmayan film sətri: mv-3
const isSeatless = (l: { kind: string; id: string }) => l.kind === 'movie' && /^mv-\d+$/.test(l.id)

function luhn(num: string) {
  let sum = 0
  let alt = false
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i])
    if (alt) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    alt = !alt
  }
  return sum % 10 === 0
}

function expOk(v: string) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v)
  if (!m) return false
  const mm = Number(m[1])
  const yy = 2000 + Number(m[2])
  if (mm < 1 || mm > 12) return false
  return new Date(yy, mm, 1) > new Date()
}

// serverin xəta kodlarını istifadəçi mətninə çevirir
const friendly = (t: TFn, msg: string) => {
  if (msg.includes('login_required')) return t('eLogin')
  if (msg.includes('seat_taken')) return `${msg.split(':')[1]?.trim() ?? ''} ${t('eSeat')}`
  if (msg.includes('session_past')) return t('eSessPast')
  if (msg.includes('event_full')) return t('eEventFull')
  if (msg.includes('costume_unavailable')) return t('eCostume')
  if (msg.includes('pickup_required')) return t('ePickup')
  if (msg.includes('promo_invalid')) return t('ePromo')
  if (msg.includes('promo_used')) return t('ePromoUsed')
  if (msg.includes('bad_item') || msg.includes('session_missing')) return t('eStale')
  return `${t('eGeneric')}: ${msg || ''}`
}

interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  autoComplete?: string
  inputMode?: 'text' | 'numeric' | 'tel' | 'email'
  maxLength?: number
  min?: string
  onFocus?: () => void
  onBlur?: () => void
}

function Field({ label, value, onChange, type = 'text', placeholder, autoComplete, inputMode, maxLength, min, onFocus, onBlur }: FieldProps) {
  return (
    <label className="ck__row">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        min={min}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

function Stepper({ current }: { current: number }) {
  const t = useT()
  return (
    <ol className="ck__steps">
      {STEP_KEYS.map((k, i) => (
        <li key={k} className={i < current ? 'is-done' : i === current ? 'is-now' : ''}>
          <b>{i < current ? '✓' : i + 1}</b>
          <span>{t(k)}</span>
        </li>
      ))}
    </ol>
  )
}

interface SummaryProps {
  lines: OrderLine[]
  subtotal: number
  discount: number
  total: number
  promo: string
  promoInput: string
  promoMsg: { ok: boolean; text: string } | null
  onPromoInput: (v: string) => void
  onApplyPromo: () => void
}

function Summary({ lines, subtotal, discount, total, promo, promoInput, promoMsg, onPromoInput, onApplyPromo }: SummaryProps) {
  const t = useT()
  const [now] = useState(() => new Date())
  const date = now.toLocaleDateString('en-GB')
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const code = useMemo(
    () => `${pad(lines.length)}${String(Math.round(total * 100)).padStart(6, '0')}${String(now.getTime()).slice(-6)}`,
    [lines.length, total, now]
  )

  return (
    <aside className="ck__side">
      <div className="ck__receipt">
        <h3 className="ck__rtitle">Amélie Cinema</h3>
        <p className="ck__rsub">{t('receiptSub')}</p>
        <p className="ck__rmeta">
          <span>{date}</span>
          <span>{time}</span>
        </p>

        <ul className="ck__lines">
          {lines.map((l) => (
            <li key={l.id}>
              <b>{l.title}</b>
              <span>
                {kindOf(t, l.kind)}
                {l.meta ? ` · ${l.meta}` : ''}
              </span>
              <p>
                <em>{l.qty} × {eur(l.price)}</em>
                <i className="ck__dots" aria-hidden="true" />
                <strong>{eur(l.price * l.qty)}</strong>
              </p>
            </li>
          ))}
        </ul>

        <div className="ck__promo">
          <input
            value={promoInput}
            placeholder={t('promoPh')}
            onChange={(e) => onPromoInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                onApplyPromo()
              }
            }}
          />
          <button type="button" onClick={onApplyPromo}>{t('apply')}</button>
        </div>
        {promoMsg && <p className={`ck__promo-msg ${promoMsg.ok ? 'ok' : 'bad'}`}>{promoMsg.text}</p>}

        <dl className="ck__sum">
          <div>
            <dt>{t('subtotal')}</dt>
            <dd>{eur(subtotal)}</dd>
          </div>
          {discount > 0 && (
            <div className="ck__sum--disc">
              <dt>{t('promoW')} {promo}</dt>
              <dd>−{eur(discount)}</dd>
            </div>
          )}
          <div className="ck__sum--total">
            <dt>{t('total')}</dt>
            <dd>{eur(total)}</dd>
          </div>
        </dl>

        <p className="ck__vat">{t('vat')}</p>
        <p className="ck__thanks">{t('thanks')}</p>
        <i className="ck__barcode" aria-hidden="true" />
        <span className="ck__digits">{code}</span>

        <Link to="/basket" className="ck__link">{t('editBasket')}</Link>
      </div>
    </aside>
  )
}

function Done({ order }: { order: Order }) {
  const t = useT()
  const { lang } = useLang()
  const when = new Date(order.createdAt).toLocaleString(loc(lang), { dateStyle: 'medium', timeStyle: 'short' })
  const paid = order.status === 'paid'
  const boughtFilms = order.lines.filter((l) => l.kind === 'movie').map((l) => l.title)

  return (
    <div className="ck ck--done">
      <Stepper current={3} />

      <header className="ck__head">
        <h1 className="ck__title">
          <span>{paid ? t('enjoy') : t('seatsW')}</span>
          <span>{paid ? t('theShow') : t('reservedW')}</span>
        </h1>
        <p className="ck__lead">
          {t('order')} <b>{order.id}</b> · {when}
          <br />
          {paid ? `${t('copySent')} ${order.customer.email}` : t('payDeskArrive')}
        </p>
      </header>

      <div className="ck__stubs">
        {order.lines.map((l, i) => (
          <article className="ck__stub" key={l.id}>
            <img src={l.image} alt="" />
            <div className="ck__stub-main">
              <span className="ck__stub-kind">{kindOf(t, l.kind)}</span>
              <h3>{l.title}</h3>
              {l.meta && <p>{l.meta}</p>}
              {order.pickupDate && l.kind === 'costume' && <p>{t('pickupColon')} {order.pickupDate}</p>}
              <p className="ck__stub-who">
                {order.customer.name} · {l.qty} {l.qty === 1 ? t('ticketOne') : t('tickets')}
              </p>
            </div>
            <div className="ck__stub-end">
              <i className="ck__barcode" aria-hidden="true" />
              <span>№ {order.id}-{pad(i + 1)}</span>
              <b>{eur(l.price * l.qty)}</b>
            </div>
          </article>
        ))}
      </div>

      <div className="ck__actions ck__actions--center">
        <button type="button" className="shop-btn ck__btn" onClick={() => window.print()}>{t('printTickets')}</button>
        <Link to="/tickets" className="ck__link">{t('browseFilms')}</Link>
        <Link to="/" className="ck__link">{t('backHome')}</Link>
      </div>

      <Recommended seed={boughtFilms} />
    </div>
  )
}

export default function Checkout() {
  const t = useT()
  const navigate = useNavigate()
  const { lang } = useLang()
  const { basket, clearBasket } = useShop()

  const [step, setStep] = useState<'details' | 'payment'>('details')
  const [order, setOrder] = useState<Order | null>(null)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [pickup, setPickup] = useState('')

  const [method, setMethod] = useState<'card' | 'desk'>('card')
  const [card, setCard] = useState('')
  const [exp, setExp] = useState('')
  const [cvc, setCvc] = useState('')
  const [holder, setHolder] = useState('')
  const [focus, setFocus] = useState<Focus>('')

  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState('')
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const lines: OrderLine[] = basket.map((l) => ({
    id: l.id, kind: l.kind, title: l.title, price: l.price, image: l.image, meta: l.meta, qty: l.qty,
  }))
  const hasCostume = lines.some((l) => l.kind === 'costume')

  const { subtotal, discount, total } = useMemo(() => {
    const sub = round2(basket.reduce((s, l) => s + l.price * l.qty, 0))
    const disc = promo ? round2((sub * PROMOS[promo]) / 100) : 0
    return { subtotal: sub, discount: disc, total: round2(sub - disc) }
  }, [basket, promo])

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        const u = data.session?.user
        if (!u) return
        setName((p) => p || ((u.user_metadata?.username as string) ?? ''))
        setEmail((p) => p || (u.email ?? ''))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step, order])

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase()
    if (!code) return
    if (PROMOS[code]) {
      setPromo(code)
      setPromoMsg({ ok: true, text: `${t('promoApplied')} (−${PROMOS[code]}%)` })
    } else {
      setPromo('')
      setPromoMsg({ ok: false, text: t('promoBad') })
    }
  }

  const todayISO = new Date().toISOString().slice(0, 10)

  // Səbəti yoxlayır. Nəsə dəyişibsə və ya yönləndirilibsə true qaytarır
  const syncBasket = async () => {
    // 1) yer seçilməmiş film (mv-3): silib Booking-ə aparırıq
    const seatless = basket.filter(isSeatless)
    if (seatless.length) {
      const first = seatless[0]
      seatless.forEach((l) => removeFromBasket(l.id))
      wrap(
        lang === 'az' ? 'Yer seçin' : 'Choose your seats',
        lang === 'az'
          ? `"${first.title}" üçün seans və yer seçməlisiniz`
          : `Pick a showtime and seats for "${first.title}"`
      )
      navigate(`/booking?film=${first.id.slice(3)}`)
      return true
    }

    // 2) həqiqətən köhnəlmiş sətirlər: keçmiş seans, tutulmuş yer, bitmiş stok
    const bad = await findBadLines(basket)
    if (!bad.length) return false
    bad.forEach((l) => removeFromBasket(l.id))
    wrap(t('basketUpdated'), `${bad.length} ${t('itemsRemoved')}`)
    return true
  }

  const goPayment = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) return setError(t('errFullName'))
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(t('errEmail'))
    if (phone.trim() && digits(phone).length < 7) return setError(t('errPhone'))
    if (hasCostume && !pickup) return setError(t('errPickupNeed'))
    if (hasCostume && pickup < todayISO) return setError(t('errPickupPast'))
    if (await syncBasket()) return
    setStep('payment')
  }

  const finish = async () => {
    try {
      const o = await createOrder({
        lines,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        method,
        promo: promo || undefined,
        pickup: hasCostume ? pickup : undefined,
      })
      setOrder({ ...o, payment: { method, last4: method === 'card' ? digits(card).slice(-4) : undefined } })
      clearBasket()
      wrap(method === 'card' ? t('paySuccess') : `${t('seatsW')} ${t('reservedW')}`, `${t('order')} ${o.id} · ${eur(o.total)}`)
    } catch (err) {
      const raw = err instanceof Error ? err.message : ''
      const msg = friendly(t, raw)
      if (/promo_used|promo_invalid/.test(raw)) {
        setPromo('')
        setPromoMsg({ ok: false, text: msg })
      } else if (/seat_taken|bad_item|session_missing|session_past|costume_unavailable/.test(raw)) {
        await syncBasket()
      } else {
        wrap(t('orderFailed'), msg)
      }
      setError(msg)
    } finally {
      setPaying(false)
    }
  }

  const pay = (e: FormEvent) => {
    e.preventDefault()
    if (paying) return
    setError('')

    if (method === 'card') {
      const num = digits(card)
      if (num.length < 13 || !luhn(num)) return setError(t('errCard'))
      if (!expOk(exp)) return setError(t('errExp'))
      if (!/^\d{3,4}$/.test(cvc)) return setError(t('errCvc'))
      if (holder.trim().length < 2) return setError(t('errHolder'))
    }
    setPaying(true)
    void finish()
  }

  if (order) return <Done order={order} />

  const head = (
    <header className="ck__head">
      <h1 className="ck__title">
        <span>{t('checkW1')}</span>
        <span>{t('checkW2')}</span>
      </h1>
    </header>
  )

  if (basket.length === 0) {
    return (
      <div className="ck">
        {head}
        <div className="ck__empty">
          <p>{t('nothingCheckout')}</p>
          <Link to="/tickets" className="shop-btn">{t('browseTickets')}</Link>
        </div>
      </div>
    )
  }

  const fp = (f: Focus) => ({ onFocus: () => setFocus(f), onBlur: () => setFocus('') })

  return (
    <div className="ck">
      <Stepper current={step === 'details' ? 1 : 2} />
      {head}

      <div className="ck__grid">
        <div className="ck__main">
          {step === 'details' ? (
            <form className="ck__panel" onSubmit={goPayment} noValidate>
              <h2 className="ck__h">{t('yourDetails')}</h2>

              <Field label={t('lblName')} value={name} onChange={setName} autoComplete="name" placeholder="Ali Aliyev" />
              <Field label={t('lblEmail')} type="email" value={email} onChange={setEmail} autoComplete="email" placeholder="you@gmail.com" />
              <Field label={t('lblPhone')} type="tel" inputMode="tel" value={phone} onChange={setPhone} autoComplete="tel" placeholder={t('phPhone')} />
              {hasCostume && <Field label={t('lblPickup')} type="date" min={todayISO} value={pickup} onChange={setPickup} />}

              {error && <p className="ck__err" role="alert">{error}</p>}

              <div className="ck__actions">
                <Link to="/basket" className="ck__link">{t('backBasket')}</Link>
                <button type="submit" className="shop-btn ck__btn">{t('continuePay')}</button>
              </div>
            </form>
          ) : (
            <form className="ck__panel" onSubmit={pay} noValidate>
              <h2 className="ck__h">{t('payment')}</h2>

              <div className="ck__methods" role="radiogroup" aria-label={t('payment')}>
                <button type="button" role="radio" aria-checked={method === 'card'} className={method === 'card' ? 'is-on' : ''} onClick={() => setMethod('card')}>
                  <b>{t('methodCard')}</b>
                  <span>{t('payNow')}</span>
                </button>
                <button type="button" role="radio" aria-checked={method === 'desk'} className={method === 'desk' ? 'is-on' : ''} onClick={() => setMethod('desk')}>
                  <b>{t('methodDesk')}</b>
                  <span>{t('reserveArrive')}</span>
                </button>
              </div>

              {method === 'card' ? (
                <>
                  <CardPreview number={card} expiry={exp} cvc={cvc} name={holder} focus={focus} />

                  <Field label={t('lblCard')} inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={card} onChange={(v) => setCard(fmtCard(v))} {...fp('number')} />
                  <div className="ck__row2">
                    <Field label={t('lblExpiry')} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5} value={exp} onChange={(v) => setExp(fmtExp(v))} {...fp('expiry')} />
                    <Field label={t('lblCvc')} inputMode="numeric" autoComplete="cc-csc" placeholder="•••" maxLength={4} value={cvc} onChange={(v) => setCvc(digits(v))} {...fp('cvc')} />
                  </div>
                  <Field label={t('lblHolder')} autoComplete="cc-name" placeholder={t('phHolder')} value={holder} onChange={setHolder} {...fp('name')} />
                  <p className="ck__demo">{t('demoNote')}</p>
                </>
              ) : (
                <p className="ck__demo">{t('deskNote')}</p>
              )}

              {error && <p className="ck__err" role="alert">{error}</p>}

              <div className="ck__actions">
                <button type="button" className="ck__link ck__link--btn" onClick={() => setStep('details')}>{t('backDetails')}</button>
                <button type="submit" className="shop-btn ck__btn" disabled={paying}>
                  {method === 'card' ? `${t('payBtn')} ${eur(total)}` : t('reserveSeats')}
                </button>
              </div>
            </form>
          )}
        </div>

        <Summary
          lines={lines}
          subtotal={subtotal}
          discount={discount}
          total={total}
          promo={promo}
          promoInput={promoInput}
          promoMsg={promoMsg}
          onPromoInput={setPromoInput}
          onApplyPromo={applyPromo}
        />
      </div>
    </div>
  )
}