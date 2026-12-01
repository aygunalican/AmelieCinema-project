import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { supabase } from '../utils/supabase'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const loc = useLocation()
  const [state, setState] = useState<'load' | 'guest' | 'user'>('load')

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setState(data.session ? 'user' : 'guest')
    })
    
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (alive) setState(session ? 'user' : 'guest')
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  if (state === 'load') return null
  if (state === 'guest') return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />
  return <>{children}</>
}