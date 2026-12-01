import { Link } from 'react-router'
import { useShop } from '../hooks/useShop'
import '../assets/sass/_shopbar.scss'

export default function ShopBar() {
  const { wishlist, basketCount } = useShop()
  return (
    <nav className="shopbar" aria-label="Shop">
      <Link to="/wishlist" className="shopbar__item shopbar__item--star" title="Wishlist" aria-label={`Wishlist: ${wishlist.length}`}>
        <img src="/wishlist.png" alt="" draggable={false} />
        {wishlist.length > 0 && <b>{wishlist.length}</b>}
      </Link>
      <Link to="/basket" className="shopbar__item" title="Basket" aria-label={`Basket: ${basketCount}`}>
        <img src="/basket.png" alt="" draggable={false} />
        {basketCount > 0 && <b>{basketCount}</b>}
      </Link>
    </nav>
  )
}