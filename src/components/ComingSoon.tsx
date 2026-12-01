import { useMemo } from 'react'
import FilmGrid from './Filmgrid'
import { fetchComingSoon } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { toFilm } from '../lib/mappers'
import { useT } from '../lib/ui'

export default function ComingSoon() {
  const { lang } = useLang()
  const { data, loading } = useQuery(fetchComingSoon)
  const films = useMemo(() => (data ?? []).map((m) => toFilm(m, lang)), [data, lang])
  const t=useT()
  return (
    <FilmGrid
      films={films}
      loading={loading}
     title={ [t('soonW1'), t('soonW2')]}
      variant="soon"
      viewAllTo="/products?tab=soon"
    />
  )
}