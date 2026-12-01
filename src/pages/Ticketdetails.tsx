import { Fragment, useEffect, useMemo } from 'react'
import type { CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAccent, accentVars } from '../hooks/useAccent'
import TicketActions, { WishButton } from '../components/TicketActions'
import Recommended from '../components/Recommended'
import { fetchProduct } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { useT } from '../lib/ui'
import { buildView } from '../lib/productView'
import '../assets/sass/_ticketdetails.scss'

export default function TicketDetails() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { lang } = useLang()
  const t = useT()

  const { data, loading, error } = useQuery(() => fetchProduct(id), [id])
  const v = useMemo(() => (data ? buildView(data, lang) : null), [data, lang])
  const { h, s } = useAccent(v?.shop.image ?? '')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (loading) return <div className="pd pd--empty"><h2>{t('loading')}</h2></div>

  if (error) return <div className="pd pd--empty"><h2>{t('error')}: {error}</h2></div>

  if (!v) {
    return (
      <div className="pd pd--empty">
        <h2>{t('notFound')}</h2>
        <Link to="/tickets">{t('backToTickets')}</Link>
      </div>
    )
  }

  const { shop } = v
  const style = { ...accentVars(h, s), '--img': `url(${shop.image})` } as CSSProperties

  return (
    <div className="pd" style={style}>
      <section className="pd-hero">
        <button type="button" className="pd-back" onClick={() => navigate(-1)}>‹ {t('back')}</button>
        <div className="pd-hero__in">
          <h1>{shop.title}{v.year && <small> ({v.year})</small>}</h1>
          <div className="pd-pills">
            {v.badge && <span className="pd-pill">{v.badge}</span>}
            <WishButton item={shop} />
          </div>
        </div>
      </section>

      <div className="pd-body">
        <div className="pd-poster"><img src={shop.image} alt={shop.title} /></div>

        <div className="pd-main">
          <h2>{shop.title}</h2>
          {v.sub && <p className="pd-tag">{v.sub}</p>}

          <div className="pd-cols">
            <div>
              <h3>{t('details')}</h3>
              <dl className="pd-dl">
                {v.rows.map(([k, val]) => (
                  <Fragment key={k}><dt>{k}</dt><dd>{val}</dd></Fragment>
                ))}
              </dl>
            </div>
            {v.cast.length > 0 && (
              <div>
                <h3>{t('cast')}</h3>
                <ul className="pd-cast">
                  {v.cast.slice(0, 6).map((n) => <li key={n}><i>{n[0]}</i>{n}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>

        <aside className="pd-slip">
          <header className="pd-slip__head"><i>★</i><span>{t('admitOne')}</span><i>★</i></header>
          {!v.hideActions && <span className="pd-slip__price">€{shop.price}</span>}
          <dl className="pd-dl">
            {v.slip.map(([k, val]) => (
              <Fragment key={k}><dt>{k}</dt><dd>{val}</dd></Fragment>
            ))}
          </dl>
          {!v.hideActions && (
            <TicketActions
              item={shop}
              layout="stack"
              buyLabel={v.cta}
              disabled={v.soldOut}
              onBuy={v.buyTo ? () => navigate(v.buyTo!) : undefined}
            />
          )}
          <span className="pd-slip__code" aria-hidden="true" />
          <span className="pd-slip__no">№ {shop.id.toUpperCase()}</span>
        </aside>
      </div>

      <section className="pd-story">
        <h3>{t('storyline')}</h3>
        <p>{v.story}</p>
      </section>

      {v.similar.length > 0 && (
        <section className="pd-sim">
          <h3>{t('similar')}</h3>
          <div className="pd-sim__row">
            {v.similar.map((x) => (
              <Link key={x.id} to={`/product/${x.id}`} className="pd-sim__item">
                <img src={x.image} alt="" />
                <b>{x.title}</b>
                <span>{x.line}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {shop.kind === 'movie' && <Recommended seed={[shop.title]} />}
    </div>
  )
}