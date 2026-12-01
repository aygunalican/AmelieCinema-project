import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { supabase } from '../utils/supabase'
import { AuthShell, Row, TicketButton } from '../components/AuthShell'
import { useT } from '../lib/ui'

export default function Login() {
  const navigate = useNavigate()
  const t = useT()
  const [params] = useSearchParams()

  const [stage, setStage] = useState<'ask' | 'form'>(params.get('form') || params.get('next') ? 'form' : 'ask')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const next = params.get('next') ?? '/'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError('')

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(t('errEmail'))
    if (password.length < 6) return setError(t('errPass'))

    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)

    if (error) return setError(error.message)
    navigate(next, { replace: true })
  }

  return (
    <AuthShell
      title={t('loginTitle')}
      stage={stage}
      ask={
        <>
          <p className="auth__q">{t('askQ')}</p>
          <div className="auth__actions">
            <TicketButton tone="gold" onClick={() => setStage('form')}>{t('haveOne')}</TicketButton>
            <TicketButton tone="red" to="/register">{t('getMine')}</TicketButton>
          </div>
        </>
      }
      submitLabel={t('action')}
      switchTo="/register"
      switchLabel={t('newHere')}
      error={error}
      busy={busy}
      onSubmit={submit}
    >
      <Row label={t('lblEmail')} type="email" autoComplete="email" value={email} placeholder="you@gmail.com" onChange={(e) => setEmail(e.target.value)} />
      <Row label={t('lblPass')} type="password" autoComplete="current-password" value={password} placeholder="••••••" onChange={(e) => setPassword(e.target.value)} />
    </AuthShell>
  )
}