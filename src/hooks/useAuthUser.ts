import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../utils/supabase'

export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    let alive = true

    supabase.auth.getSession().then(({ data }) => {
      if (alive) setUser(data.session?.user ?? null)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return user
}

export const displayName = (u: User) =>
  (u.user_metadata?.username as string) || u.email?.split('@')[0] || 'Guest'