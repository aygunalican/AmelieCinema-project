import type { ShopItem } from '../hooks/useShop'
import { supabase } from './supabase'
export interface OrderLine extends ShopItem {
  qty: number
}

export interface Order {
  id: string
  createdAt: string
  lines: OrderLine[]
  subtotal: number
  discount: number
  total: number
  promo?: string
  customer: { name: string; email: string; phone: string }
  pickupDate?: string
  payment: { method: 'card' | 'desk'; last4?: string }
  status: 'paid' | 'reserved'
}

const KEY = 'amelie-orders'

export function getOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Order[]
  } catch {
    return []
  }
}


interface CreateInput {
  lines: OrderLine[]
  name: string
  email: string
  phone: string
  method: 'card' | 'desk'
  promo?: string
  pickup?: string
}

export async function createOrder(i: CreateInput): Promise<Order> {
  const { data, error } = await supabase.rpc('create_order', {
    p_items: i.lines.map((l) => ({ id: l.id, qty: l.qty, meta: l.meta ?? '' })),
    p_name: i.name,
    p_email: i.email,
    p_phone: i.phone,
    p_method: i.method,
    p_promo: i.promo ?? null,
    p_pickup: i.pickup || null,
  })
  if (error) throw new Error(error.message)

  return {
    id: data.code,
    createdAt: data.created_at,
    lines: (data.lines ?? []).map((l: any, n: number) => ({
      id: String(n),
      kind: l.kind,
      title: l.title,
      image: l.image ?? '',
      meta: l.meta ?? undefined,
      qty: l.qty,
      price: Number(l.price),
    })),
    subtotal: Number(data.subtotal),
    discount: Number(data.discount),
    total: Number(data.total),
    promo: i.promo,
    customer: { name: i.name, email: i.email, phone: i.phone },
    pickupDate: i.pickup || undefined,
    payment: { method: i.method },
    status: data.status,
  }
}