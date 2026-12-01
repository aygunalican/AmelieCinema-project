
import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabase'

export type Role = 'load' | 'guest' | 'user' | 'admin'

export function useRole(): Role {
  const [role, setRole] = useState<Role>('load')

  useEffect(() => {
    let alive = true
    const check = async (userId?: string) => {
      if (!userId) return alive && setRole('guest')
      const { data } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle()
      if (alive) setRole(data?.role === 'admin' ? 'admin' : 'user')
    }

    supabase.auth.getSession().then(({ data }) => check(data.session?.user.id))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setTimeout(() => check(session?.user.id), 0)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return role
}

export const useIsAdmin = () => useRole() === 'admin'