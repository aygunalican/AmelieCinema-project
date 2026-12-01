import { Link } from 'react-router'
import { useShop } from '../hooks/useShop'
import ShopBoard from '../components/ShopBoard'
import { removeBasketWithAlert } from '../utils/shopActions'
import { confirmCut } from '../lib/alert'
import TrailerBg from '../components/TrailerBg'
import { productId } from '../utils/seats'
import { useT } from '../lib/ui'

const pad = (n: number) => String(n).padStart(2, '0')

export default function Basket() {
  const t = useT()
  const { basket, basketCount, basketTotal, setQty, clearBasket } = useShop()
  const kind = (k: string) => (k === 'movie' ? t('kindMovie') : k === 'event' ? t('kindEvent') : t('kindCostume'))

  const clearAll = async () => {
    if (await confirmCut(t('wholeBasket'))) clearBasket()
  }

  return (
    <>
      <TrailerBg />
      <ShopBoard
        title={t('basket')}
        variant="basket"
        cols={[t('colNo'), '', t('colProduction'), t('colQty'), t('colPrice'), '']}
        footer={
          basket.length > 0 && (
            <>
              <div className="sb__sum">
                <span>{t('totalWord')} · {basketCount} {basketCount === 1 ? t('itemOne') : t('itemMany')}</span>
                <b>€{basketTotal.toFixed(2)}</b>
              </div>
              <div className="sb__foot-acts">
                <button type="button" className="sb__link" onClick={clearAll}>{t('clearBasket')}</button>
                <Link to="/tickets" className="sb__link">{t('continueShopping')}</Link>
                <Link to="/checkout" className="shop-btn">{t('checkout')}</Link>
              </div>
            </>
          )
        }
      >
        {basket.length === 0 ? (
          <div className="sb__empty">
            <p>{t('nothingOnBoard')}</p>
            <Link to="/tickets" className="shop-btn">{t('browseTickets')}</Link>
          </div>
        ) : (
          basket.map((l, i) => {
            // yer seçilməmiş film: mv-3
            const seatless = l.kind === 'movie' && /^mv-\d+$/.test(l.id)
            return (
              <article className="sb__row" key={l.id}>
                <span className="sb__no">{pad(i + 1)}</span>
                <Link to={`/product/${productId(l.id)}`} className="sb__thumb">
                  <img src={l.image} alt="" />
                </Link>
                <div className="sb__strip sb__prod">
                  <Link to={`/product/${productId(l.id)}`} className="sb__name">{l.title}</Link>
                  <span className="sb__meta">{kind(l.kind)}{l.meta ? ` · ${l.meta}` : ''}</span>
                  {seatless && (
                    <Link to={`/booking?film=${l.id.slice(3)}`} className="sb__link">
                      {t('seats')} →
                    </Link>
                  )}
                </div>
                <div className="sb__qty">
                  <button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label={t('less')}>−</button>
                  <span>{pad(l.qty)}</span>
                  <button type="button" onClick={() => setQty(l.id, Math.min(10, l.qty + 1))} aria-label={t('more')}>+</button>
                </div>
                <span className="sb__strip sb__price">€{(l.price * l.qty).toFixed(2)}</span>
                <button type="button" className="sb__x" aria-label={t('remove')} onClick={() => removeBasketWithAlert(l)}>×</button>
              </article>
            )
          })
        )}
      </ShopBoard>
    </>
  )
}