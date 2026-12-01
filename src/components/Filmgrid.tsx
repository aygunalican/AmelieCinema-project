import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import TicketCard from './TicketCard'
import type { Film } from './TicketCard'   
import '../assets/sass/_filmgrid.scss'


const DUST = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  y: (i * 53 + 7) % 100,
  size: 1 + (i % 3),
  dx: ((i * 17) % 70) - 35,
  dy: -(20 + ((i * 29) % 80)),
  dur: 9 + ((i * 7) % 11),
  delay: -((i * 3) % 12),
}))



interface FilmGridProps {
  films?: Film[]
  title?: [string, string]
  variant?: 'now' | 'soon'
  viewAllTo?: string
  loading?: boolean
}

export default function FilmGrid({
  films = [],
  title = ['Now', 'Showing'],
  variant = 'now',
  viewAllTo,
  loading = false,
}: FilmGridProps)  {
  return (
    <section className={`films films--${variant}`}>
      <div className="films__dust" aria-hidden="true">
        {DUST.map((d, i) => (
          <span
            key={i}
            style={{
              '--x': `${d.x}%`,
              '--y': `${d.y}%`,
              '--s': `${d.size}px`,
              '--dx': `${d.dx}px`,
              '--dy': `${d.dy}px`,
              '--dur': `${d.dur}s`,
              '--delay': `${d.delay}s`,
            } as CSSProperties}
          />
        ))}
      </div>

      <div className="films__inner">
        <header className="films__header">
          <h2 className="films__title">
            <span>{title[0]}</span>
            <span>{title[1]}</span>
          </h2>
        </header>

     <div className="films__grid">
  {loading && <p className="films__empty">Loading…</p>}
  {films.map((film, index) => (
    <TicketCard key={film.id} film={film} index={index} variant={variant} />
  ))}
</div>

        {viewAllTo && (
          <div className="films__more-wrap">
            <Link className="films__more" to={viewAllTo}>
              View all
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}