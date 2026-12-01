import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { supabase } from '../utils/supabase'

type State = 'load' | 'guest' | 'user' | 'admin'

export default function AdminRoute({ children }: { children: ReactNode }) {
  const loc = useLocation()
  const [state, setState] = useState<State>('load')

useEffect(() => {
  let alive = true
  const check = async (userId?: string) => {
    if (!userId) {
      if (alive) setState('guest')
      return
    }
    const { data } = await supabase.from('profiles').select('role').eq('id', userId).single()
    if (alive) setState(data?.role === 'admin' ? 'admin' : 'user')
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

  if (state === 'load') return null
  if (state === 'guest') return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />
  if (state === 'user') return <Navigate to="/" replace />
  return <>{children}</>
}