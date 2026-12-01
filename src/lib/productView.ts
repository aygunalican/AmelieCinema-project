import { tr, type Lang } from './i18n-db'
import { t } from './ui'
import { hhmm, dayMonth, loc } from './mappers'
import type { Product } from './api'
import type { ShopItem } from '../hooks/useShop'

type Row = [string, string]

export interface View {
  shop: ShopItem
  year?: string
  sub: string
  badge?: string
  rows: Row[]
  slip: Row[]
  cast: string[]
  story: string
  cta: string
  buyTo?: string
  hideActions?: boolean
  soldOut?: boolean
  similar: { id: string; title: string; image: string; line: string }[]
}

const clean = (p: [string, unknown][]): Row[] =>
  p.filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)])

export function buildView(p: Product, lang: Lang): View {
  const T = (k: Parameters<typeof t>[0]) => t(k, lang)

  if (p.kind === 'movie') {
    const m = p.row
    const id = `mv-${m.id}`
    const s = m.sessions?.[0]
    const soon = m.status === 'soon'
    const hall = s ? tr(s, 'hall', lang) : undefined
    const time = s ? hhmm(s.starts_at) : undefined
    const date = s ? new Date(s.starts_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Baku' }) : undefined
    const releaseLabel = m.release_date
      ? new Date(m.release_date).toLocaleDateString(loc(lang), { day: 'numeric', month: 'long', year: 'numeric' })
      : undefined
    const title = tr(m, 'title', lang)
    const genre = tr(m, 'genre', lang)

    return {
      shop: {
        id, kind: 'movie', title,
        price: s ? Number(s.price) : 12,
        image: m.poster || '',
        meta: time && hall ? `${time} · ${hall}` : '',
      },
      year: m.year ? String(m.year) : undefined,
      sub: genre,
      badge: soon ? T('comingSoon') : m.rating ? `★ ${m.rating}` : undefined,
      rows: clean([
        [T('director'), m.director],
        [T('release'), soon ? releaseLabel : m.year],
        [T('genre'), genre],
        [T('duration'), m.duration_min ? `${m.duration_min} ${T('min')}` : undefined],
        [T('theater'), hall],
      ]),
      slip: soon
        ? clean([[T('release'), releaseLabel]])
        : clean([[T('date'), date], [T('time'), time], [T('theater'), hall]]),
      cast: m.cast_members ?? [],
      story: tr(m, 'description', lang) || T('storyMovie'),
      cta: T('bookNow'),
      buyTo: `/booking?film=${m.id}`,
      hideActions: soon,
      similar: p.similar.map((x) => ({
        id: `mv-${x.id}`, title: tr(x, 'title', lang), image: x.poster || '',
        line: [x.year, tr(x, 'genre', lang)].filter(Boolean).join(' · '),
      })),
    }
  }

  if (p.kind === 'event') {
    const e = p.row
    const id = `ev-${e.id}`
    const from = `${dayMonth(e.starts_at, lang)}, ${hhmm(e.starts_at)}`
    const to = e.ends_at ? `${dayMonth(e.ends_at, lang)}, ${hhmm(e.ends_at)}` : ''
    const room = tr(e, 'room', lang)
    const tag = tr(e, 'tag', lang)
    return {
      shop: { id, kind: 'event', title: tr(e, 'title', lang), price: Number(e.price), image: e.poster || '', meta: `${from} – ${to}` },
      sub: tr(e, 'subtitle', lang),
      badge: tag || undefined,
      rows: clean([[T('location'), room], [T('from'), from], [T('to'), to], [T('dressCode'), tr(e, 'dress_code', lang)], [T('type'), tag]]),
      slip: clean([[T('venue'), room], [T('dates'), to ? `${from} – ${to}` : from]]),
      cast: [],
      story: tr(e, 'description', lang) || T('storyEvent'),
      cta: T('getTicket'),
      similar: p.similar.map((x) => ({ id: `ev-${x.id}`, title: tr(x, 'title', lang), image: x.poster || '', line: tr(x, 'tag', lang) })),
    }
  }

  const c = p.row
  const id = `co-${c.id}`
  const era = tr(c, 'era', lang)
  const tag = tr(c, 'category', lang)
  return {
    shop: { id, kind: 'costume', title: tr(c, 'title', lang).trim(), price: Number(c.price), image: c.image || '', meta: era },
    sub: era,
    badge: tag || undefined,
    rows: clean([[T('era'), era], [T('includes'), tr(c, 'includes', lang)], [T('inStock'), c.available], [T('type'), tag]]),
    slip: clean([[T('era'), era], [T('left'), c.available > 0 ? c.available : T('soldOut')]]),
    cast: [],
    story: T('storyCostume'),
    cta: T('rentNow'),
    soldOut: c.available <= 0,
    similar: p.similar.map((x) => ({ id: `co-${x.id}`, title: tr(x, 'title', lang).trim(), image: x.image || '', line: tr(x, 'category', lang) })),
  }
}