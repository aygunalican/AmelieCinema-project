import { Fragment, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import FilterBar from './FilterBar'

type Labels = Record<'all' | 'sort' | 'def' | 'rating' | 'az' | 'pl' | 'ph', string>

// kateqoriya kimi istifadə olunacaq sahələr (ilk tapılan götürülür)
const CATS = ['genre', 'tag', 'type', 'era']

const read = (o: object, k: string) => (o as Record<string, unknown>)[k]
const has = (items: object[], k: string) =>
  items.some((i) => {
    const v = read(i, k)
    return v !== undefined && v !== null && v !== ''
  })
const parts = (v: unknown) =>
  String(v ?? '').split(/[,/·]/).map((s) => s.trim()).filter(Boolean)
const num = (v: unknown) => Number(v) || 0

export default function Catalog<T extends { title: string }>({
  items,
  q,
  labels,
  gridClass,
  empty,
  render,
}: {
  items: T[]
  q: string
  labels: Labels
  gridClass: string
  empty?: ReactNode
  render: (item: T, index: number) => ReactNode
}) {
  const [chip, setChip] = useState('')
  const [sort, setSort] = useState('def')

  const catKey = CATS.find((k) => has(items, k))
  const hasRating = has(items, 'rating')
  const hasPrice = has(items, 'price')

  const chips = useMemo(
    () => (catKey ? Array.from(new Set(items.flatMap((i) => parts(read(i, catKey))))).sort() : []),
    [items, catKey]
  )

  const sorts = [
    { value: 'def', label: labels.def },
    ...(hasRating ? [{ value: 'rating', label: labels.rating }] : []),
    ...(hasPrice
      ? [
          { value: 'pl', label: labels.pl },
          { value: 'ph', label: labels.ph },
        ]
      : []),
    { value: 'az', label: labels.az },
  ]

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    const rows = items
      .map((item, i) => ({ item, i }))
      .filter(({ item }) => {
        const cats = catKey ? parts(read(item, catKey)) : []
        const matchQ = !s || item.title.toLowerCase().includes(s) || cats.some((c) => c.toLowerCase().includes(s))
        const matchChip = !chip || cats.includes(chip)
        return matchQ && matchChip
      })

    if (sort === 'rating') rows.sort((a, b) => num(read(b.item, 'rating')) - num(read(a.item, 'rating')))
    if (sort === 'pl') rows.sort((a, b) => num(read(a.item, 'price')) - num(read(b.item, 'price')))
    if (sort === 'ph') rows.sort((a, b) => num(read(b.item, 'price')) - num(read(a.item, 'price')))
    if (sort === 'az') rows.sort((a, b) => a.item.title.localeCompare(b.item.title))
    return rows
  }, [items, q, chip, sort, catKey])

  return (
    <>
      <FilterBar
        chips={chips}
        chip={chip}
        onChip={setChip}
        sorts={sorts}
        sort={sort}
        onSort={setSort}
        allLabel={labels.all}
        sortLabel={labels.sort}
        count={shown.length}
      />

      <div className={gridClass}>
        {shown.map(({ item, i }) => (
          <Fragment key={i}>{render(item, i)}</Fragment>
        ))}
      </div>

      {shown.length === 0 && empty}
    </>
  )
}