import { store, useAppSelector } from '../store'
import { shopActions } from '../store/shopSlice'
import type { ShopItem } from '../store/shopSlice'

export type { ItemKind, ShopItem, BasketLine } from '../store/shopSlice'

const { dispatch } = store

export const toggleWishlist = (item: ShopItem) => dispatch(shopActions.toggleWishlist(item))
export const addToBasket = (item: ShopItem, qty = 1) => dispatch(shopActions.addToBasket({ item, qty }))
export const removeFromBasket = (id: string) => dispatch(shopActions.removeFromBasket(id))
export const setQty = (id: string, qty: number) => dispatch(shopActions.setQty({ id, qty }))
export const clearBasket = () => dispatch(shopActions.clearBasket())

export function useShop() {
  const { wishlist, basket } = useAppSelector((s) => s.shop)
  return {
    wishlist,
    basket,
    basketCount: basket.reduce((n, l) => n + l.qty, 0),
    basketTotal: basket.reduce((n, l) => n + l.price * l.qty, 0),
    isWished: (id: string) => wishlist.some((i) => i.id === id),
    inBasket: (id: string) => basket.some((l) => l.id === id),
    toggleWishlist,
    addToBasket,
    removeFromBasket,
    setQty,
    clearBasket,
  }
}