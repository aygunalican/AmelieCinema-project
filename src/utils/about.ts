import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export interface TeamMember {
  id: number
  name: string
  role: string
  since: string
  bio: string
  photo?: string
  filmNumber?: string
}

export interface AboutStat {
  to: number
  suffix: string
  label: string
}

export interface AboutValue {
  num: string
  title: string
  text: string
}

export interface AboutContent {
  title: string[]
  photo: string
  caption: string
  story: string[]
  stats: AboutStat[]
  values: AboutValue[]
}

export interface Membership {
  name: string
  date: string
}

const pick = (lang: string, en: string | null, az: string | null) => (lang === 'az' && az ? az : en) ?? ''

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export const toMember = (r: Record<string, any>, lang: string): TeamMember => ({
  id: r.id,
  name: r.name,
  role: pick(lang, r.role, r.role_az),
  since: r.since_year ? String(r.since_year) : '',
  bio: pick(lang, r.bio, r.bio_az),
  photo: r.photo ?? undefined,
  filmNumber: r.film_number ?? undefined,
})

export const toAbout = (r: Record<string, any>, lang: string): AboutContent => {
  const v = lang === 'az' && r.value_az ? { ...r.value, ...r.value_az } : r.value ?? {}
  return {
    title: v.title ?? [],
    photo: v.photo ?? '',
    caption: v.caption ?? '',
    story: v.story ?? [],
    stats: v.stats ?? [],
    values: v.values ?? [],
  }
}

export function useMembership() {
  const [userId, setUserId] = useState<string | null>(null)
  const [member, setMember] = useState<Membership | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true

    const load = async (uid: string | null) => {
      if (!alive) return
      setUserId(uid)
      if (!uid) {
        setMember(null)
        setReady(true)
        return
      }
      const { data } = await supabase.from('memberships').select('name, created_at').eq('user_id', uid).maybeSingle()
      if (!alive) return
      setMember(data ? { name: data.name, date: formatDate(data.created_at) } : null)
      setReady(true)
    }

    supabase.auth.getSession().then(({ data }) => load(data.session?.user.id ?? null))

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => load(session?.user.id ?? null), 0)
    })

    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const join = async (name: string): Promise<string | null> => {
    if (!userId) return 'Please log in first'
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, 20)
    const { data, error } = await supabase
      .from('memberships')
      .upsert({ user_id: userId, name: clean }, { onConflict: 'user_id' })
      .select('name, created_at')
      .single()
    if (error) return error.message
    setMember({ name: data.name, date: formatDate(data.created_at) })
    return null
  }

  return { userId, member, ready, join }
}