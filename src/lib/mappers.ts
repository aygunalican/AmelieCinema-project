import { tr, type Lang } from './i18n-db'   // pick əvəzinə tr
import type { MovieWithSession, EventRow, Costume } from '../types/db'

const TZ = 'Asia/Baku'
export const loc = (lang: Lang) => (lang === 'az' ? 'az-AZ' : 'en-GB')

export const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ })

export const dayMonth = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(loc(lang), { day: 'numeric', month: 'short', timeZone: TZ })

export function toFilm(m: MovieWithSession, lang: Lang) {
  const s = m.sessions?.[0]
  return {
    id: m.id,
    title: tr(m, 'title', lang),
    genre: tr(m, 'genre', lang),
    year: m.year ?? 0,
    rating: m.rating ?? '–',
    img: m.poster || '',
    director: m.director ?? undefined,
    cast: m.cast_members ?? [],
    duration: m.duration_min ?? undefined,
    time: s ? hhmm(s.starts_at) : undefined,
    date: s ? new Date(s.starts_at).toLocaleDateString('en-GB', { timeZone: TZ }) : undefined,
    theater: s ? tr(s, 'hall', lang) : undefined,
    price: s ? Number(s.price) : undefined,
    releaseDate: m.release_date ?? undefined,
    releaseLabel: m.release_date
      ? new Date(m.release_date).toLocaleDateString(loc(lang), { month: 'short', year: 'numeric' })
      : undefined,
  }
}


export function toEvent(e: EventRow, lang: Lang) {
  return {
    id: `ev-${e.id}`,
    title: tr(e, 'title', lang),
    subtitle: tr(e, 'subtitle', lang),
    image: e.poster ?? '',
    price: Number(e.price),
    location: tr(e, 'room', lang),
    dateFrom: `${dayMonth(e.starts_at, lang)}, ${hhmm(e.starts_at)}`,
    dateTo: e.ends_at ? `${dayMonth(e.ends_at, lang)}, ${hhmm(e.ends_at)}` : '',
    tag: tr(e, 'tag', lang) || undefined,
  }
}

// ── CostumeCard üçün ──
export function toCostume(c: Costume, lang: Lang) {
  return {
    id: `co-${c.id}`,
    title: tr(c, 'title', lang),
    era: tr(c, 'era', lang),
    image: c.image ?? '',
    price: Number(c.price),
    includes: tr(c, 'includes', lang),
    available: c.available,
    tag: tr(c, 'category', lang),
  }
}