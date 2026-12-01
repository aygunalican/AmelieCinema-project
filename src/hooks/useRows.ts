import { useEffect, useState } from 'react'

export function useRows<T>(fn: () => PromiseLike<{ data: T[] | null; error: unknown }>, deps: unknown[] = []) {
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let alive = true
    setLoading(true)
    fn().then(({ data, error }) => {
      if (!alive) return
      if (error) setError(true)
      else {
        setError(false)
        setRows(data ?? [])
      }
      setLoading(false)
    })
    return () => {
      alive = false
    }

  }, deps)

  return { rows, loading, error }
}