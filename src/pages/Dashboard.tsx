import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { confirmCut, wrap, toast } from '../lib/alert'
import { SECTIONS, blankRow, loadMovies, loadOverview, optionsOf, shiftDay, todayBaku } from '../lib/dashboardData'
import type { Col, Ctx, Overview, Row, Val } from '../lib/dashboardData'
import '../assets/sass/_dashboard.scss'

// ikonlar
const PATHS = {
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  del: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
  ok: 'M5 12.5l4.5 4.5L19 7',
  no: 'M6 6l12 12M18 6L6 18',
}
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const show = (c: Col, v: Val | undefined) => {
  if (v === '' || v === undefined || v === null) return '—'
  if (c.kind === 'datetime') return String(v).replace('T', ' ')
  if (c.kind === 'date') return String(v).slice(0, 10)
  return String(v)
}

// sütunun eni
const track = (c: Col) => (c.kind === 'datetime' ? 'minmax(150px,1.2fr)' : 'minmax(90px,1fr)')

function Cell({ col, row, editing, ctx, onChange }: { col: Col; row: Row; editing: boolean; ctx: Ctx; onChange: (v: Val) => void }) {
  const v = row[col.key]

  if (col.kind === 'check')
    return (
      <button type="button" className={`dash__chk${v ? ' is-on' : ''}`} onClick={() => onChange(!v)}>
        {v ? '✓ Read' : 'New'}
      </button>
    )

  if (!editing || col.ro) return <span className="dash__ro" title={String(v ?? '')}>{show(col, v)}</span>

  if (col.kind === 'select') {
    const opts = optionsOf(col, ctx)
    const list = v === '' || opts.includes(String(v)) ? opts : [String(v), ...opts]
    return (
      <select value={String(v ?? '')} onChange={(e) => onChange(e.target.value)} aria-label={col.label}>
        {list.map((o) => <option key={o}>{o}</option>)}
      </select>
    )
  }

  if (col.kind === 'area')
    return <textarea rows={3} value={String(v ?? '')} aria-label={col.label} onChange={(e) => onChange(e.target.value)} />

  const type = col.kind === 'number' ? 'number' : col.kind === 'date' ? 'date' : col.kind === 'time' ? 'time' : col.kind === 'datetime' ? 'datetime-local' : 'text'
  return (
    <input
      type={type}
      step={col.kind === 'number' ? 'any' : undefined}
      min={col.kind === 'number' ? 0 : undefined}
      value={String(v ?? '')}
      aria-label={col.label}
      onChange={(e) => onChange(col.kind === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
    />
  )
}

const fail = (e: unknown) => toast(`Error: ${(e as { message?: string })?.message ?? String(e)}`)

export default function Dashboard() {
  const [key, setKey] = useState('overview')
  const [day, setDay] = useState(todayBaku())
  const [movies, setMovies] = useState<Ctx['movies']>([])
  const [rows, setRows] = useState<Row[]>([])
  const [ov, setOv] = useState<Overview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<Record<string, Val>>({})
  const [edit, setEdit] = useState<{ id: string; snap: Row } | null>(null)
  const req = useRef(0)

  const sec = SECTIONS.find((s) => s.key === key)!
  const ctx: Ctx = { movies, day }
  const fields = sec.lead ? [sec.lead, ...sec.cols] : sec.cols
  const titleKey = sec.cols[0]?.key ?? ''
  const defs = blankRow(sec, ctx)
  const val = (c: Col) => (draft[c.key] ?? defs[c.key] ?? '') as Val

  const refreshMovies = () => loadMovies().then(setMovies).catch(() => {})
  useEffect(() => { refreshMovies() }, [])

  // bölmə və ya gün dəyişəndə bazadan yenidən oxuyur
  const reload = useCallback(async () => {
    const id = ++req.current
    setLoading(true)
    setError('')
    try {
      if (key === 'overview') {
        const o = await loadOverview(day)
        if (id === req.current) setOv(o)
      } else {
        const r = await sec.load({ movies, day })
        if (id === req.current) setRows(r)
      }
    } catch (e) {
      if (id === req.current) setError((e as { message?: string })?.message ?? String(e))
    } finally {
      if (id === req.current) setLoading(false)
    }
  }, [key, day, movies, sec])

  useEffect(() => { reload() }, [reload])

  const go = (k: string) => { setKey(k); setDraft({}); setEdit(null); setRows([]) }

  const patch = (id: string, k: string, v: Val) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [k]: v } : r)))

  // redaktə: qələm → dəyiş → ✓ saxla / ✗ ləğv et
  const startEdit = (r: Row) => setEdit({ id: r.id, snap: { ...r } })
  const cancel = () => {
    if (edit) setRows((rs) => rs.map((r) => (r.id === edit.id ? edit.snap : r)))
    setEdit(null)
  }
  const save = async () => {
    if (!edit) return
    const row = rows.find((r) => r.id === edit.id)
    if (!row) return
    try {
      await sec.save(row, ctx)
      setEdit(null)
      toast('Saved')
      if (key === 'tickets') refreshMovies()
      if (sec.byDay) reload()
    } catch (e) {
      fail(e)
    }
  }

  // "Read" kimi düymələr dərhal yadda saxlanır
  const toggle = async (r: Row, c: Col) => {
    const next = { ...r, [c.key]: !r[c.key] }
    setRows((rs) => rs.map((x) => (x.id === r.id ? next : x)))
    try {
      await sec.save(next, ctx)
    } catch (e) {
      setRows((rs) => rs.map((x) => (x.id === r.id ? r : x)))
      fail(e)
    }
  }

  const duplicate = async (r: Row) => {
    try {
      await sec.create({ ...r, [titleKey]: `${r[titleKey]} (copy)` }, ctx)
      await reload()
      toast('Duplicated')
    } catch (e) {
      fail(e)
    }
  }

  const remove = async (r: Row) => {
    try {
      const warn = sec.guard ? await sec.guard(r) : null
      if (warn) return toast(warn)
      if (!(await confirmCut(String(r[titleKey])))) return
      await sec.remove(r)
      setRows((rs) => rs.filter((x) => x.id !== r.id))
      if (key === 'tickets') refreshMovies()
      wrap('That’s a wrap', 'Removed from the board.')
    } catch (e) {
      fail(e)
    }
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    const values: Row = { ...defs, ...draft, id: '' }
    const title = String(values[titleKey] ?? '').trim()
    if (!title) return toast(`${sec.cols[0].label} is required`)
    try {
      await sec.create(values, ctx)
      setDraft({})
      await reload()
      if (key === 'tickets') refreshMovies()
      wrap('Action!', `${title} is on the board.`)
    } catch (err) {
      fail(err)
    }
  }

  const grid = `${sec.lead ? '92px' : '64px'} minmax(0,1.6fr) ${sec.cols.slice(1).map(track).join(' ')} 138px`

  return (
    <div className="dash">
      <div className="dash__in">
        <nav className="dash__nav lamp" aria-label="Dashboard sections">
          <h2>Program</h2>
          {SECTIONS.map((s, i) => (
            <button key={s.key} type="button" className={s.key === key ? 'is-on' : ''} onClick={() => go(s.key)}>
              <i>{String(i + 1).padStart(2, '0')}</i>
              <span>{s.label}</span>
            </button>
          ))}
        </nav>

        <main className="dash__main">
          <header className="dash__sign lamp">
            <h1>Dashboard</h1>
            <p>Amélie Cinema · staff only</p>
          </header>

          <section className="dash__board lamp">
            <h2>{sec.board}</h2>
            <p className="dash__date">{new Date().toLocaleDateString('en-GB')}</p>

            {/* Program: gün seçimi */}
            {sec.byDay && (
              <div className="dash__day">
                <button type="button" aria-label="Previous day" onClick={() => setDay(shiftDay(day, -1))}>‹</button>
                <input type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} aria-label="Day" />
                <button type="button" aria-label="Next day" onClick={() => setDay(shiftDay(day, 1))}>›</button>
              </div>
            )}

            {loading && <p className="dash__empty">Loading…</p>}
            {error && (
              <p className="dash__empty dash__err">
                {error}
                <br />
                <small>Table missing? Run the SQL from the setup step.</small>
              </p>
            )}

            {/* ─── Overview ─── */}
            {key === 'overview' && !error && ov && (
              <>
                {ov.stats.map(([label, n]) => (
                  <div className="dash__stat" key={label}>
                    <span>{label}</span>
                    <b>{n}</b>
                  </div>
                ))}
                <h3>Today’s program</h3>
                {ov.today.length === 0 && <p className="dash__empty">No sessions today</p>}
                {ov.today.map((r) => (
                  <div className="dash__row" key={r.id} style={{ gridTemplateColumns: '64px 1fr auto' }}>
                    <strong className="dash__lead">{r.time}</strong>
                    <span className="dash__title">{r.title}</span>
                    <span className="dash__hall">{r.hall}</span>
                  </div>
                ))}
              </>
            )}

            {/* ─── CRUD bölmələri ─── */}
            {key !== 'overview' && !error && (
              <>
                {sec.can.add && (
                  <form className="dash__add" onSubmit={add}>
                    {fields.filter((c) => c.kind !== 'check' && !c.ro).map((c) =>
                      c.kind === 'select' ? (
                        <select key={c.key} value={String(val(c))} onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })} aria-label={c.label}>
                          {optionsOf(c, ctx).map((x) => <option key={x}>{x}</option>)}
                        </select>
                      ) : (
                        <input
                          key={c.key}
                          type={c.kind === 'number' ? 'number' : c.kind === 'date' ? 'date' : c.kind === 'time' ? 'time' : c.kind === 'datetime' ? 'datetime-local' : 'text'}
                          step={c.kind === 'number' ? 'any' : undefined}
                          min={c.kind === 'number' ? 0 : undefined}
                          placeholder={c.label}
                          aria-label={c.label}
                          value={String(val(c))}
                          onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })}
                        />
                      )
                    )}

                    {sec.extra && sec.extra.length > 0 && (
                      <details className="dash__adv">
                        <summary>More fields · translations (AZ)</summary>
                        <div>
                          {sec.extra.map((c) => (
                            <label key={c.key} className={c.kind === 'area' ? 'is-wide' : ''}>
                              <span>{c.label}</span>
                              {c.kind === 'area' ? (
                                <textarea rows={3} value={String(val(c))} onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })} />
                              ) : c.kind === 'select' ? (
                                <select value={String(val(c))} onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })}>
                                  {optionsOf(c, ctx).map((x) => <option key={x}>{x}</option>)}
                                </select>
                              ) : (
                                <input
                                  type={c.kind === 'number' ? 'number' : c.kind === 'date' ? 'date' : 'text'}
                                  step={c.kind === 'number' ? 'any' : undefined}
                                  value={String(val(c))}
                                  onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })}
                                />
                              )}
                            </label>
                          ))}
                        </div>
                      </details>
                    )}
                    <button type="submit">Add</button>
                  </form>
                )}

                {rows.map((r, i) => {
                  const editing = edit?.id === r.id
                  return (
                    <div key={r.id}>
                      <div className={`dash__row${editing ? ' is-editing' : ''}`} style={{ gridTemplateColumns: grid }}>
                        <strong className="dash__lead">
                          {sec.lead ? (
                            <Cell col={sec.lead} row={r} editing={editing} ctx={ctx} onChange={(v) => patch(r.id, sec.lead!.key, v)} />
                          ) : (
                            String(i + 1).padStart(2, '0')
                          )}
                        </strong>

                        {sec.cols.map((c, j) => (
                          <div key={c.key} className={j === 0 ? 'dash__title' : 'dash__cell'}>
                            <Cell
                              col={c}
                              row={r}
                              editing={editing}
                              ctx={ctx}
                              onChange={(v) => (c.kind === 'check' ? toggle(r, c) : patch(r.id, c.key, v))}
                            />
                          </div>
                        ))}

                        <div className="dash__acts">
                          {editing ? (
                            <>
                              <button type="button" className="dash__ico dash__ico--ok" onClick={save} title="Save" aria-label="Save"><Icon d={PATHS.ok} /></button>
                              <button type="button" className="dash__ico" onClick={cancel} title="Cancel" aria-label="Cancel"><Icon d={PATHS.no} /></button>
                            </>
                          ) : (
                            <>
                              {sec.can.edit && <button type="button" className="dash__ico" onClick={() => startEdit(r)} title="Edit" aria-label="Edit"><Icon d={PATHS.edit} /></button>}
                              {sec.can.dup && <button type="button" className="dash__ico" onClick={() => duplicate(r)} title="Duplicate" aria-label="Duplicate"><Icon d={PATHS.copy} /></button>}
                              {sec.can.del && <button type="button" className="dash__ico dash__ico--del" onClick={() => remove(r)} title="Delete" aria-label="Delete"><Icon d={PATHS.del} /></button>}
                            </>
                          )}
                        </div>
                      </div>

                      {/* redaktə zamanı əlavə sahələr (AZ tərcümələr və s.) */}
                      {editing && sec.extra && sec.extra.length > 0 && (
                        <div className="dash__more">
                          {sec.extra.map((c) => (
                            <label key={c.key} className={c.kind === 'area' ? 'is-wide' : ''}>
                              <span>{c.label}</span>
                              <Cell col={c} row={r} editing ctx={ctx} onChange={(v) => patch(r.id, c.key, v)} />
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}

                {!loading && rows.length === 0 && <p className="dash__empty">Nothing on the board</p>}
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}