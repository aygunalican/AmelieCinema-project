import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import TicketActions from './TicketActions'
import type { ShopItem } from '../hooks/useShop'
import '../assets/sass/_costumecard.scss'

interface Co {
  id: string
  title: string
  era: string
  image: string
  price: number
  includes: string | number
  available: number
  tag: string
}

export default function CostumeCard({ costume: c, index = 0 }: { costume: Co; index?: number }) {
  const navigate = useNavigate()
  const open = () => navigate(`/product/${c.id}`)
  const title = c.title.trim()
  const soldOut = c.available <= 0

  const item: ShopItem = {
    id: c.id,
    kind: 'costume',
    title,
    price: c.price,
    image: c.image,
    meta: c.era,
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
      className="cst"
      style={{ animationDelay: `${(index + 1) * 0.08}s` } as CSSProperties}
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={onKey}
    >
      <div className="cst__photo">
        <img src={c.image} alt={title} />
        <span className="cst__tag">{c.tag}</span>
        <span className="cst__price">€{c.price}</span>
      </div>

      <span className="cst__mark" aria-hidden="true">
        <b>Amélie</b>
        <i>Cinema</i>
      </span>

      <h3>{title}</h3>
      <span className="cst__era">{c.era}</span>
      <p className="cst__inc">{c.includes}</p>
      <span className="cst__left">{soldOut ? 'Sold out' : `${c.available} left`}</span>

      <TicketActions item={item} layout="row" buyLabel="Rent" disabled={soldOut} />
    </article>
  )
}