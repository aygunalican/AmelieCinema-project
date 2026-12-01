import type { CSSProperties } from 'react'
import { ROWS } from '../utils/seats'
import type { Tier } from '../utils/seats'
import '../assets/sass/_hall.scss'

export interface Seat {
  id: string
  row: string
  num: number
  tier: Tier
}

type RowLike = { label?: string; id?: string; tier: Tier } & Record<string, unknown>
const HALL = ROWS as unknown as RowLike[]

const num = (v: unknown) => (Array.isArray(v) ? v.length : typeof v === 'number' ? v : 0)
const countOf = (r: RowLike) => num(r.n) || num(r.seats) || num(r.count) || num(r.cols)
const gapsOf = (r: RowLike): number[] => {
  const g = r.gapAfter ?? r.gaps ?? r.aisles
  return Array.isArray(g) ? (g as number[]) : [Math.floor(countOf(r) / 2)]
}

type SeatSet = ReadonlySet<string> | readonly string[]
const inSet = (s: SeatSet, id: string) => ('has' in s ? s.has(id) : s.includes(id))

type Props = {
  title: string
  poster?: string
  taken: SeatSet
  held: SeatSet
  selected: SeatSet
  price: (tier: Tier) => number
  onToggle: (seat: Seat) => void
  rows?: RowLike[]
}

export default function SeatMap({ title, poster, taken, held, selected, price, onToggle, rows = HALL }: Props) {
  const tiers = Array.from(new Set(rows.map((r) => r.tier)))
  const style = poster ? ({ '--poster': `url("${poster}")` } as CSSProperties) : undefined

  return (
    <div className="hall" style={style}>
      <div className="hall__screen" aria-label={`Screen: ${title}`}>
        <span />
      </div>

      <div className="hall__rows">
        {rows.map((r) => {
          const rid = String(r.label ?? r.id)
          const gaps = gapsOf(r)
          return (
            <div className="hall__row" key={rid}>
              <b className="hall__lbl">{rid}</b>
              <div className="hall__seats">
                {Array.from({ length: countOf(r) }, (_, i) => {
                  const n = i + 1
                  const id = `${rid}${n}`
                  const isTaken = inSet(taken, id)
                  const isHeld = inSet(held, id)
                  const isSel = inSet(selected, id)
                  const cls = [
                    'hall__seat',
                    `hall__seat--${r.tier}`,
                    isSel && 'is-sel',
                    isTaken && 'is-taken',
                    isHeld && 'is-held',
                    gaps.includes(n) && 'has-aisle',
                  ]
                    .filter(Boolean)
                    .join(' ')
                  return (
                    <button
                      key={id}
                      type="button"
                      className={cls}
                      disabled={isTaken || isHeld}
                      aria-pressed={isSel}
                      aria-label={`Row ${rid} seat ${n}${isTaken ? ', taken' : ''}`}
                      title={`${rid}${n} · €${price(r.tier)}`}
                      onClick={() => onToggle({ id, row: rid, num: n, tier: r.tier })}
                    >
                      {n}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <ul className="hall__legend">
        <li className="hall__tag">Screen</li>
        {tiers.map((t) => (
          <li key={t}>
            <i className={`hall__seat hall__seat--${t}`} /> {String(t)} · €{price(t)}
          </li>
        ))}
        <li><i className="hall__seat is-sel" /> Yours</li>
        <li><i className="hall__seat is-held" /> In basket</li>
        <li><i className="hall__seat is-taken" /> Taken</li>
      </ul>
    </div>
  )
}