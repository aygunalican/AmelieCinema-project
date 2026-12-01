import { Link, useNavigate } from 'react-router'
import { useShop } from '../hooks/useShop'
import ShopBoard from '../components/ShopBoard'
import { addBasketWithAlert, toggleWishWithAlert } from '../utils/shopActions'
import TrailerBg from '../components/TrailerBg'
import { productId } from '../utils/seats'
import { useT } from '../lib/ui'

const pad = (n: number) => String(n).padStart(2, '0')

export default function Wishlist() {
  const t = useT()
  const navigate = useNavigate()
  const { wishlist } = useShop()
  const kind = (k: string) => (k === 'movie' ? t('kindMovie') : k === 'event' ? t('kindEvent') : t('kindCostume'))

  return (
    <>
      <TrailerBg />
      <ShopBoard
        title={t('wishlist')}
        variant="wish"
        cols={[t('colNo'), '', t('colProduction'), t('colPrice'), '']}
        note={t('savedNext')}
      >
        {wishlist.length === 0 ? (
          <div className="sb__empty">
            <p>{t('noSaved')}</p>
            <Link to="/tickets" className="shop-btn">{t('browseTickets')}</Link>
          </div>
        ) : (
          wishlist.map((it, i) => (
            <article className="sb__row" key={it.id}>
              <span className="sb__no">{pad(i + 1)}</span>
              <Link to={`/product/${productId(it.id)}`} className="sb__thumb">
                <img src={it.image} alt="" />
              </Link>
              <div className="sb__strip sb__prod">
                <Link to={`/product/${productId(it.id)}`} className="sb__name">{it.title}</Link>
                <span className="sb__meta">{kind(it.kind)}{it.meta ? ` · ${it.meta}` : ''}</span>
              </div>
              <span className="sb__strip sb__price">€{it.price}</span>
              <div className="sb__acts">
                <button
                  type="button"
                  className="sb__btn"
                  onClick={() => {
                    if (it.kind === 'movie') {
                      // film yalnız yer seçiləndən sonra səbətə düşür
                      navigate(`/booking?film=${it.id.replace(/^mv-/, '').split('~')[0]}`)
                      return
                    }
                    addBasketWithAlert(it)
                  }}
                >
                  {it.kind === 'movie' ? t('seats') : t('toBasket')}
                </button>
                <button type="button" className="sb__x" aria-label={t('remove')} onClick={() => toggleWishWithAlert(it, true)}>×</button>
              </div>
            </article>
          ))
        )}
      </ShopBoard>
    </>
  )
}