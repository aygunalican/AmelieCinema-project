import { useRef } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { useNavigate } from 'react-router'
import TicketActions from './TicketActions'
import type { ShopItem } from '../hooks/useShop'
import '../assets/sass/_eventcard.scss'

interface Ev {
  id: string
  title: string
  subtitle: string
  image: string
  price: number
  location: string
  dateFrom: string
  dateTo: string
  tag?: string
}

export default function EventCard({ event: e, index = 0 }: { event: Ev; index?: number }) {
  const navigate = useNavigate()
  const ref = useRef<HTMLElement>(null)
  const open = () => navigate(`/product/${e.id}`)

  const item: ShopItem = {
    id: e.id,
    kind: 'event',
    title: e.title,
    price: e.price,
    image: e.image,
    meta: `${e.dateFrom} – ${e.dateTo}`,
  }

  // 3D əyilmə: siçanın kart üstündəki yerinə görə
  const tilt = (ev: PointerEvent<HTMLElement>) => {
    const el = ref.current
    if (!el || ev.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const px = (ev.clientX - r.left) / r.width
    const py = (ev.clientY - r.top) / r.height
    el.style.setProperty('--rx', `${((0.5 - py) * 12).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${((px - 0.5) * 14).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }
  const untilt = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  const onClick = (ev: MouseEvent) => {
    if ((ev.target as Element).closest('a,button')) return
    open()
  }
  const onKey = (ev: KeyboardEvent) => {
    if (ev.target === ev.currentTarget && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault()
      open()
    }
  }

  return (
    <article
      ref={ref}
      className="evt"
      style={{ animationDelay: `${(index + 1) * 0.08}s` } as CSSProperties}
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={onKey}
      onPointerMove={tilt}
      onPointerLeave={untilt}
    >
      <div className="evt__art">
        <img src={e.image} alt={e.title} />
        {e.tag && <span className="evt__tag">{e.tag}</span>}
      </div>

      <div className="evt__paper">
        <h3>{e.title}</h3>
        <p className="evt__sub">{e.subtitle}</p>

        <div className="evt__line"><span>Where</span><b>{e.location}</b></div>
        <div className="evt__line"><span>When</span><b>{e.dateFrom} – {e.dateTo}</b></div>

        <div className="evt__foot">
          <div className="evt__pricebox">
            <span className="evt__price">€{e.price}</span>
            <span className="evt__no">№ {e.id.toUpperCase()}</span>
          </div>
          <TicketActions item={item} layout="row" buyLabel="Book" />
        </div>
      </div>
    </article>
  )
}