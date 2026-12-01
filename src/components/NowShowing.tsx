import { useMemo } from 'react'
import FilmGrid from './Filmgrid'
import { fetchNowShowing } from '../lib/api'
import { useQuery } from '../lib/useQuery'
import { useLang } from '../store/LangContext'
import { toFilm } from '../lib/mappers'
import { t, useT } from '../lib/ui'

export default function NowShowing() {
  const { lang } = useLang()
  const { data, loading } = useQuery(fetchNowShowing)
  const films = useMemo(() => (data ?? []).map((m) => toFilm(m, lang)), [data, lang])
   const t=useT();
  return (
    <FilmGrid
      films={films}
      loading={loading}
    title={[t('nowW1'), t('nowW2')]} 
      variant="now"
      viewAllTo="/products?tab=movies"
    />
  )
}