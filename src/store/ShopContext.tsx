import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type ItemKind = 'ticket' | 'event' | 'costume' | 'product'

export interface ShopItem {
  id: string // unikal olmalıdır, məs. 'ticket-3', 'product-12'
  kind: ItemKind
  title: string
  img: string
  price: number
  meta?: string // məs. "Seat A04 · 20:00" və ya "Size M"
}

export interface BasketLine extends ShopItem {
  qty: number
}

interface ShopState {
  wishlist: ShopItem[]
  basket: BasketLine[]
  inWish: (id: string) => boolean
  toggleWish: (item: ShopItem) => void
  addToBasket: (item: ShopItem, qty?: number) => void
  moveToBasket: (id: string) => void
  setQty: (id: string, qty: number) => void
  removeLine: (id: string) => void
  clearBasket: () => void
  count: number
  total: number
}

const Ctx = createContext<ShopState | null>(null)

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<ShopItem[]>(() => load<ShopItem>('amelie-wish'))
  const [basket, setBasket] = useState<BasketLine[]>(() => load<BasketLine>('amelie-basket'))

  useEffect(() => {
    try { localStorage.setItem('amelie-wish', JSON.stringify(wishlist)) } catch { /* keç */ }
  }, [wishlist])
  useEffect(() => {
    try { localStorage.setItem('amelie-basket', JSON.stringify(basket)) } catch { /* keç */ }
  }, [basket])

  const inWish = useCallback((id: string) => wishlist.some((w) => w.id === id), [wishlist])

  const toggleWish = useCallback((item: ShopItem) => {
    setWishlist((w) => (w.some((x) => x.id === item.id) ? w.filter((x) => x.id !== item.id) : [...w, item]))
  }, [])

  const addToBasket = useCallback((item: ShopItem, qty = 1) => {
    setBasket((b) => {
      const found = b.find((l) => l.id === item.id)
      if (found) return b.map((l) => (l.id === item.id ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
      return [...b, { ...item, qty }]
    })
  }, [])

  const moveToBasket = useCallback(
    (id: string) => {
      const item = wishlist.find((w) => w.id === id)
      if (!item) return
      addToBasket(item)
      setWishlist((w) => w.filter((x) => x.id !== id))
    },
    [wishlist, addToBasket]
  )

  const setQty = useCallback((id: string, qty: number) => {
    setBasket((b) =>
      qty <= 0 ? b.filter((l) => l.id !== id) : b.map((l) => (l.id === id ? { ...l, qty: Math.min(10, qty) } : l))
    )
  }, [])

  const removeLine = useCallback((id: string) => setBasket((b) => b.filter((l) => l.id !== id)), [])
  const clearBasket = useCallback(() => setBasket([]), [])

  const count = useMemo(() => basket.reduce((n, l) => n + l.qty, 0), [basket])
  const total = useMemo(() => basket.reduce((n, l) => n + l.qty * l.price, 0), [basket])

  const value: ShopState = {
    wishlist, basket, inWish, toggleWish, addToBasket, moveToBasket,
    setQty, removeLine, clearBasket, count, total,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useShop() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useShop yalnız <ShopProvider> daxilində işləyir')
  return c
}