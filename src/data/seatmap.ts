// Zalın planı. Hər sətir: hərf, oturacaq sayı, keçidin (boşluğun) yeri, qiymət.
// Yeni sətir və ya oturacaq əlavə etmək üçün yalnız bu siyahını dəyiş.
export interface RowDef {
  id: string
  seats: number
  gapAfter?: number[]            // hansı oturacaqdan sonra keçid var
  price: number
  tier: 'standard' | 'premium' | 'vip'
}

export const CURRENCY = '₼'

export const ROWS: RowDef[] = [
  { id: 'A', seats: 10, gapAfter: [5], price: 8, tier: 'standard' },
  { id: 'B', seats: 10, gapAfter: [5], price: 8, tier: 'standard' },
  { id: 'C', seats: 12, gapAfter: [4, 8], price: 10, tier: 'premium' },
  { id: 'D', seats: 12, gapAfter: [4, 8], price: 10, tier: 'premium' },
  { id: 'E', seats: 12, gapAfter: [4, 8], price: 10, tier: 'premium' },
  { id: 'F', seats: 8, gapAfter: [4], price: 14, tier: 'vip' },
]

function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashStr(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// MÜVƏQQƏTİ: hər film + seans üçün həmişə eyni, amma fərqli dolu yerlər uydurur.
// Supabase quranda bunu bookings cədvəlindən gələn siyahı ilə əvəz et (SeatMap-ın `taken` prop-u).
export function demoTaken(filmId: number, showtime: string): Set<string> {
  const rnd = mulberry32(hashStr(`${filmId}|${showtime}`))
  const busy = 0.18 + rnd() * 0.25 // hər seans fərqli dərəcədə dolu olur
  const taken = new Set<string>()
  for (const row of ROWS) {
    for (let n = 1; n <= row.seats; n++) {
      if (rnd() < busy) taken.add(`${row.id}${n}`)
    }
  }
  return taken
}