import { Link } from 'react-router'
import { useAuthUser } from '../hooks/useAuthUser'
import { supabase } from '../utils/supabase'
import { fetchMyOrders, fetchProfile } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { useT } from '../lib/ui'
import { loc } from '../lib/mappers'
import '../assets/sass/_account.scss'

const eur = (n: number) => `€${Number(n).toFixed(2)}`

export default function Account() {
  const user = useAuthUser()
  const { lang } = useLang()
  const t = useT()

  const profile = useQuery(() => (user ? fetchProfile(user.id) : Promise.resolve(null)), [user?.id])
  const orders = useQuery(() => (user ? fetchMyOrders(user.id) : Promise.resolve([])), [user?.id])

  if (!user) {
    return (
      <main className="acc">
        <h1 className="acc__title">{t('myAccount')}</h1>
        <div className="acc__empty">
          <p>{t('signInToView')}</p>
          <Link to="/login" className="shop-btn">{t('signIn')}</Link>
        </div>
      </main>
    )
  }

  const name = profile.data?.username || (user.email ?? '').split('@')[0]
  const kind = (k: string) => (k === 'movie' ? t('kindMovie') : k === 'event' ? t('kindEvent') : t('kindCostume'))
  const status = (s: string) => (s === 'paid' ? t('paid') : s === 'reserved' ? t('reserved') : t('cancelled'))
  const when = (iso: string) =>
    new Date(iso).toLocaleString(loc(lang), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Baku' })

  return (
    <main className="acc">
      <h1 className="acc__title">{t('myAccount')}</h1>

      <section className="acc__card">
        <span className="acc__avatar">{name[0]?.toUpperCase()}</span>
        <div className="acc__who">
          <b>{name}</b>
          <span>{user.email}</span>
          <em>{profile.data?.role === 'admin' ? t('admin') : t('member')}</em>
        </div>
        <div className="acc__acts">
          {profile.data?.role === 'admin' && <Link to="/dashboard" className="acc__btn">Dashboard</Link>}
          <button type="button" className="acc__btn acc__btn--ghost" onClick={() => supabase.auth.signOut()}>
            {t('logout')}
          </button>
        </div>
      </section>

      <h2 className="acc__h">{t('myOrders')}</h2>

      {orders.loading && <p className="acc__note">{t('loading')}</p>}
      {orders.error && <p className="acc__note">{t('error')}: {orders.error}</p>}

      {!orders.loading && !orders.error && (orders.data ?? []).length === 0 && (
        <div className="acc__empty">
          <p>{t('noOrders')}</p>
          <Link to="/tickets" className="shop-btn">{t('browseTickets')}</Link>
        </div>
      )}

      <div className="acc__orders">
        {(orders.data ?? []).map((o) => (
          <article className="ord" key={o.id}>
            <header className="ord__head">
              <div>
                <span className="ord__code">{t('order')} {o.code}</span>
                <span className="ord__date">{when(o.created_at)}</span>
              </div>
              <span className={`ord__status ord__status--${o.status}`}>{status(o.status)}</span>
            </header>

            <ul className="ord__items">
              {o.order_items.map((it) => (
                <li key={it.id}>
                  {it.image ? <img src={it.image} alt="" /> : <span className="ord__noimg" />}
                  <div className="ord__info">
                    <span className="ord__kind">{kind(it.kind)}</span>
                    <b>{it.title}</b>
                    {it.meta && <span className="ord__meta">{it.meta}</span>}
                    {it.pickup_date && <span className="ord__meta">{t('pickup')}: {it.pickup_date}</span>}
                  </div>
                  <div className="ord__price">
                    <small>{it.quantity} × {eur(it.unit_price)}</small>
                    <b>{eur(it.unit_price * it.quantity)}</b>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="ord__foot">
              {o.status === 'reserved' && <span className="ord__desk">{t('payAtDesk')}</span>}
              {Number(o.discount) > 0 && (
                <span className="ord__disc">{o.promo} −{eur(o.discount)}</span>
              )}
              <span className="ord__total">{t('total')}: <b>{eur(o.total)}</b></span>
            </footer>
          </article>
        ))}
      </div>
    </main>
  )
}