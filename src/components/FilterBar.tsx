import '../assets/sass/_filterbar.scss'

export default function FilterBar({
  chips,
  chip,
  onChip,
  sorts,
  sort,
  onSort,
  allLabel,
  sortLabel,
  count,
}: {
  chips: string[]
  chip: string
  onChip: (c: string) => void
  sorts: { value: string; label: string }[]
  sort: string
  onSort: (s: string) => void
  allLabel: string
  sortLabel: string
  count: number
}) {
  return (
    <div className="fbar">
      {chips.length > 0 && (
        <div className="fbar__chips" role="group">
          <button type="button" className={`fbar__chip${chip === '' ? ' is-on' : ''}`} onClick={() => onChip('')}>
            {allLabel}
          </button>
          {chips.map((c) => (
            <button key={c} type="button" className={`fbar__chip${chip === c ? ' is-on' : ''}`} onClick={() => onChip(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="fbar__right">
        <span className="fbar__count">{count}</span>
        <label className="fbar__sort">
          <span>{sortLabel}</span>
          <select value={sort} onChange={(e) => onSort(e.target.value)}>
            {sorts.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}