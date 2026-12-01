import { useMemo } from 'react'
import TicketCard from './TicketCard'
import { fetchNowShowing } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { toFilm } from '../lib/mappers'
import '../assets/sass/_recommended.scss'

const genresOf = (s: string) => s.split(/[,/·]/).map((x) => x.trim().toLowerCase()).filter(Boolean)

export default function Recommended({ seed = [], limit = 4 }: { seed?: string[]; limit?: number }) {
  const { lang } = useLang()
  const { data } = useQuery(fetchNowShowing)

  const picks = useMemo(() => {
    const films = (data ?? []).map((m) => toFilm(m, lang))
    const seedTitles = seed.map((s) => s.trim().toLowerCase())
    const liked = new Set(
      films.filter((f) => seedTitles.includes(f.title.trim().toLowerCase())).flatMap((f) => genresOf(f.genre))
    )

    return films
      .filter((f) => !seedTitles.includes(f.title.trim().toLowerCase()))
      .map((f) => ({
        f,
        score: genresOf(f.genre).filter((g) => liked.has(g)).length * 10 + (Number(f.rating) || 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.f)
  }, [data, lang, seed.join('|'), limit])

  if (picks.length === 0) return null

  return (
    <section className="rec">
      <p className="rec__kicker">{lang === 'az' ? 'Sizin üçün seçdik' : 'Picked for you'}</p>
      <h2 className="rec__title">{lang === 'az' ? 'Bunlara da baxın' : 'You might also like'}</h2>
      <div className="rec__grid">
        {picks.map((f, i) => (
          <TicketCard key={f.id} film={f} index={i} />
        ))}
      </div>
    </section>
  )
}