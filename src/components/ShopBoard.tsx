import type { ReactNode } from 'react'
import '../assets/sass/_shop.scss'

interface Props {
  title: string // "Wishlist" / "Basket"
  cols: string[] // sütun başlıqları, boş sətir = boş xana
  variant: 'wish' | 'basket'
  footer?: ReactNode
  note?: string
  children: ReactNode
}

export default function ShopBoard({ title, cols, variant, footer, note, children }: Props) {
  return (
    <section className="shop">
      <div className={`sb sb--${variant}`}>
        <div className="sb__plate">
          <p className="sb__brand">Amélie Cinema</p>
          <h1 className="sb__title">{title}</h1>

          <div className="sb__head">
            {cols.map((c, i) => (
              <span key={i} className={c ? '' : 'is-blank'}>
                {c}
              </span>
            ))}
          </div>

          <div className="sb__rows">{children}</div>

          {footer && <div className="sb__foot">{footer}</div>}
          <p className="sb__note">{note ?? 'Lights down. Curtain up.'}</p>
        </div>
      </div>
    </section>
  )
}