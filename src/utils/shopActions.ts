import { addToBasket, removeFromBasket, toggleWishlist } from '../hooks/useShop'
import type { ShopItem, BasketLine } from '../hooks/useShop'
import { confirmCut, notifyAdded, notifyRemoved } from '../lib/alert'

export const addBasketWithAlert = (item: ShopItem, qty = 1) => {
  addToBasket(item, qty)
  notifyAdded(item, 'basket', qty)
}

// wasWished: toggledən əvvəl istək siyahısında idimi. silent: alert göstərmə
export const toggleWishWithAlert = (item: ShopItem, wasWished: boolean, silent = false) => {
  toggleWishlist(item)
  if (silent) return
  if (wasWished) notifyRemoved(item, 'wishlist')
  else notifyAdded(item, 'wishlist')
}

export const removeBasketWithAlert = async (line: BasketLine) => {
  if (await confirmCut(line.title)) {
    removeFromBasket(line.id)
    notifyRemoved(line, 'basket')
  }
}