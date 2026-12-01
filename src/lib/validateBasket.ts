import { supabase } from '../utils/supabase'
import type { BasketLine } from '../hooks/useShop'

// Bazaya qarşı yoxlayır, keçərsiz sətirləri qaytarır:
// film: seans var və keçməyib, yer boşdur | tədbir: var | kostyum: var və stokda
export async function findBadLines(lines: BasketLine[]): Promise<BasketLine[]> {
  const bad = new Set<string>()

  // ── filmlər: mv-<film>~<seans>~<yer> ──
  const movies = lines
    .filter((l) => l.kind === 'movie')
    .map((l) => {
      const p = l.id.slice(3).split('~')
      return { l, film: Number(p[0]), sess: Number(p[1]), seat: p[2], ok: p.length === 3 }
    })

  movies.filter((m) => !m.ok || !Number.isFinite(m.sess)).forEach((m) => bad.add(m.l.id))

  const sessIds = [...new Set(movies.filter((m) => m.ok).map((m) => m.sess))]
  if (sessIds.length) {
    const [{ data: ss }, { data: st }] = await Promise.all([
      supabase.from('sessions').select('id, movie_id').in('id', sessIds).gt('starts_at', new Date().toISOString()),
      supabase.from('session_seats').select('session_id, seat').in('session_id', sessIds),
    ])
    const sessMovie = new Map((ss ?? []).map((s: any) => [s.id as number, s.movie_id as number]))
    const taken = new Set((st ?? []).map((r: any) => `${r.session_id}~${r.seat}`))
    movies
      .filter((m) => m.ok)
      .forEach((m) => {
        if (sessMovie.get(m.sess) !== m.film || taken.has(`${m.sess}~${m.seat}`)) bad.add(m.l.id)
      })
  }

  // ── tədbirlər: ev-<id> ──
  const evs = lines.filter((l) => l.kind === 'event')
  if (evs.length) {
    const ids = evs.map((l) => Number(l.id.slice(3)))
    const { data } = await supabase.from('events').select('id').in('id', ids)
    const have = new Set((data ?? []).map((r: any) => r.id as number))
    evs.forEach((l) => !have.has(Number(l.id.slice(3))) && bad.add(l.id))
  }

  // ── kostyumlar: co-<id> ──
  const cos = lines.filter((l) => l.kind === 'costume')
  if (cos.length) {
    const ids = cos.map((l) => Number(l.id.slice(3)))
    const { data } = await supabase.from('costumes').select('id, available').in('id', ids)
    const have = new Map((data ?? []).map((r: any) => [r.id as number, r.available as number]))
    cos.forEach((l) => (have.get(Number(l.id.slice(3))) ?? 0) < l.qty && bad.add(l.id))
  }

  return lines.filter((l) => bad.has(l.id))
}