import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export type ItemKind = 'movie' | 'event' | 'costume'

export interface ShopItem {
  id: string
  kind: ItemKind
  title: string
  price: number
  image: string
  meta?: string
}

export interface BasketLine extends ShopItem {
  qty: number
}

export interface ShopState {
  wishlist: ShopItem[]
  basket: BasketLine[]
}

export const KEY = 'amelie-shop-v1'
const EMPTY: ShopState = { wishlist: [], basket: [] }

export function loadShop(): ShopState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const p = JSON.parse(raw)
    const validLine = (l: { kind?: string; id?: string }) =>
      l.kind !== 'movie' || (l.id ?? '').split('~').length === 3
    return {
      wishlist: Array.isArray(p.wishlist) ? p.wishlist : [],
      basket: Array.isArray(p.basket) ? p.basket.filter(validLine) : [],
    }
  } catch {
    return EMPTY
  }
}

const slice = createSlice({
  name: 'shop',
  initialState: loadShop(),
  reducers: {
    toggleWishlist(state, a: PayloadAction<ShopItem>) {
      const has = state.wishlist.some((i) => i.id === a.payload.id)
      state.wishlist = has
        ? state.wishlist.filter((i) => i.id !== a.payload.id)
        : [...state.wishlist, a.payload]
    },
    addToBasket(state, a: PayloadAction<{ item: ShopItem; qty: number }>) {
      const { item, qty } = a.payload
      const line = state.basket.find((l) => l.id === item.id)
      if (line) line.qty += qty
      else state.basket.push({ ...item, qty })
    },
    removeFromBasket(state, a: PayloadAction<string>) {
      state.basket = state.basket.filter((l) => l.id !== a.payload)
    },
    setQty(state, a: PayloadAction<{ id: string; qty: number }>) {
      const { id, qty } = a.payload
      if (qty <= 0) state.basket = state.basket.filter((l) => l.id !== id)
      else {
        const line = state.basket.find((l) => l.id === id)
        if (line) line.qty = qty
      }
    },
    clearBasket(state) {
      state.basket = []
    },
    replaceAll(_state, a: PayloadAction<ShopState>) {
      return a.payload
    },
  },
})

export const shopActions = slice.actions
export default slice.reducer