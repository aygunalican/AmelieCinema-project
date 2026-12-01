const pad = (n: number) => String(n).padStart(2, '0')

export type Tier = 'standard' | 'premium' | 'vip'
export const TIER_EXTRA: Record<Tier, number> = { standard: 0, premium: 3, vip: 6 }


export const ROWS: { label: string; n: number; tier: Tier }[] = [
  { label: 'A', n: 10, tier: 'standard' },
  { label: 'B', n: 12, tier: 'standard' },
  { label: 'C', n: 14, tier: 'premium' },
  { label: 'D', n: 14, tier: 'premium' },
  { label: 'E', n: 14, tier: 'premium' },
  { label: 'F', n: 14, tier: 'premium' },
  { label: 'G', n: 12, tier: 'vip' },
  { label: 'H', n: 10, tier: 'vip' },
]

export const MAX_SEATS = 8


export const seatItemId = (filmId: number, sessionId: number, seat: string) =>
  `mv-${filmId}~${sessionId}~${seat}`

export const productId = (id: string) => id.split('~')[0]

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`