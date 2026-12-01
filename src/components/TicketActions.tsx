import type { SyntheticEvent } from 'react'
import { useNavigate } from 'react-router'
import { useShop } from '../hooks/useShop'
import type { ShopItem } from '../hooks/useShop'
import { notifyAdded, notifyRemoved } from '../lib/alert'
import '../assets/sass/_ticketactions.scss'

const stop = (e: SyntheticEvent) => e.stopPropagation()

function Star() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12 2.8l2.8 5.9 6.4.9-4.7 4.5 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4-4.7-4.5 6.4-.9L12 2.8z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function WishButton({ item, className = '' }: { item: ShopItem; className?: string }) {
  const { isWished, toggleWishlist } = useShop()
  const on = isWished(item.id)
  return (
    <button
      type="button"
      className={`ta__star${on ? ' is-on' : ''} ${className}`.trim()}
      aria-pressed={on}
      aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'}
      title={on ? 'Remove from wishlist' : 'Add to wishlist'}
      onClick={(e) => {
        e.stopPropagation()
        toggleWishlist(item)
        if (on) notifyRemoved(item, 'wishlist')
        else notifyAdded(item, 'wishlist')
      }}
      onKeyDown={stop}
    >
      <Star />
    </button>
  )
}

interface TicketActionsProps {
  item: ShopItem
  layout?: 'row' | 'stack'
  buyLabel?: string
  disabled?: boolean
  onBuy?: () => void
  onAdd?: () => void
}

export default function TicketActions({ item, layout = 'row', buyLabel = 'Book', disabled = false, onBuy, onAdd }: TicketActionsProps) {
  const navigate = useNavigate()
  const { inBasket, addToBasket } = useShop()
  const added = !onAdd && inBasket(item.id)

  return (
    <div className={`ta ta--${layout}`} onClick={stop} onKeyDown={stop}>
      <WishButton item={item} />

      <button
        type="button"
        className={`ta__add${added ? ' is-added' : ''}`}
        disabled={disabled}
        title={onAdd ? 'Choose seats' : added ? 'Go to basket' : 'Add to basket'}
        onClick={(e) => {
          e.stopPropagation()
          if (onAdd) return onAdd()
          if (added) return navigate('/basket')
          addToBasket(item)
          notifyAdded(item, 'basket')
        }}
        onKeyDown={stop}
      >
        {added ? 'Added ✓' : 'Add'}
      </button>

      <button
        type="button"
        className="ta__buy"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation()
          if (onBuy) return onBuy()
          if (!added) addToBasket(item)
          navigate('/checkout')
        }}
        onKeyDown={stop}
      >
        {buyLabel}
      </button>
    </div>
  )
}