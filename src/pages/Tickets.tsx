import { useMemo, useState } from 'react'
import TvDeck from '../components/TvDeck'
import type { Tab } from '../components/TvDeck'
import TicketCard from '../components/TicketCard'
import EventCard from '../components/EventCard'
import CostumeCard from '../components/CostumeCard'
import Catalog from '../components/Catalog'
import { fetchNowShowing, fetchEvents, fetchCostumes } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { toFilm, toEvent, toCostume } from '../lib/mappers'
import { useT } from '../lib/ui'
import '../assets/sass/_tickets.scss'

const LABELS = {
  en: { all: 'All', sort: 'Sort', def: 'Featured', rating: 'Rating: high to low', az: 'Title: A–Z', pl: 'Price: low to high', ph: 'Price: high to low' },
  az: { all: 'Hamısı', sort: 'Sırala', def: 'Seçilmişlər', rating: 'Reytinq: yüksəkdən aşağı', az: 'Ad: A–Z', pl: 'Qiymət: ucuzdan bahaya', ph: 'Qiymət: bahadan ucuza' },
}

export default function TicketsPage() {
  const t = useT()
  const { lang } = useLang()
  const labels = lang === 'az' ? LABELS.az : LABELS.en

  const [tab, setTab] = useState<Tab>('movies')
  const [q, setQ] = useState('')

  const HEAD: Record<Tab, [string, string]> = {
    movies: [t('headMoviesT'), t('headMoviesS')],
    events: [t('headEventsT'), t('headEventsS')],
    costumes: [t('headCostumesT'), t('headCostumesS')],
  }

  const movies = useQuery(fetchNowShowing)
  const evs = useQuery(fetchEvents)
  const csts = useQuery(fetchCostumes)

  const films = useMemo(() => (movies.data ?? []).map((m) => toFilm(m, lang)), [movies.data, lang])
  const events = useMemo(() => (evs.data ?? []).map((e) => toEvent(e, lang)), [evs.data, lang])
  const costumes = useMemo(() => (csts.data ?? []).map((c) => toCostume(c, lang)), [csts.data, lang])

  const current = tab === 'movies' ? movies : tab === 'events' ? evs : csts

  const pickTab = (next: Tab) => {
    setTab(next)
    setTimeout(
      () => document.getElementById('tickets-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      450
    )
  }

  const empty =
    !current.loading && !current.error ? (
      <p className="tickets-empty">
        {q ? `${t('nothingFoundFor')} “${q}”` : t('nothingFound')}.
      </p>
    ) : null

  return (
    <div className="tickets-page">
      <TvDeck
        tab={tab}
        onTab={pickTab}
        q={q}
        onQ={setQ}
        onSubmit={() => document.getElementById('tickets-main')?.scrollIntoView({ behavior: 'smooth' })}
      />

      <main className="tickets-main" id="tickets-main">
        <header className="tickets-section-header">
          <h2>{HEAD[tab][0]}</h2>
          <p>{HEAD[tab][1]}</p>
        </header>

        {current.loading && <p className="tickets-empty">{t('loading')}</p>}
        {current.error && <p className="tickets-empty">{t('error')}: {current.error}</p>}

        {/* key={tab}: tab dəyişəndə çip və sıralama avtomatik sıfırlanır */}
        {tab === 'movies' && (
          <Catalog key="movies" items={films} q={q} labels={labels} gridClass="movies-grid" empty={empty}
            render={(f, i) => <TicketCard film={f} index={i} />} />
        )}
        {tab === 'events' && (
          <Catalog key="events" items={events} q={q} labels={labels} gridClass="events-grid" empty={empty}
            render={(e, i) => <EventCard event={e} index={i} />} />
        )}
        {tab === 'costumes' && (
          <Catalog key="costumes" items={costumes} q={q} labels={labels} gridClass="costumes-grid" empty={empty}
            render={(c, i) => <CostumeCard costume={c} index={i} />} />
        )}
      </main>
    </div>
  )
}