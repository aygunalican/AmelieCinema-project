import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../utils/supabase'
import { AuthShell, Row } from '../components/AuthShell'
import { useT } from '../lib/ui'

export default function Register() {
  const navigate = useNavigate()
  const t = useT()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError('')
    setInfo('')

    if (username.trim().length < 2) return setError(t('errName'))
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(t('errEmail'))
    if (password.length < 6) return setError(t('errPass'))

    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { username: username.trim() },
        emailRedirectTo: `${window.location.origin}/login?form=1`,
      },
    })
    setBusy(false)

    if (error) return setError(error.message)

    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return setError(t('errExists'))
    }
    if (!data.session) return setInfo(t('infoConfirm'))

    navigate('/', { replace: true })
  }

  return (
    <AuthShell
      title={t('regTitle')}
      stage="form"
      submitLabel={t('roll')}
      switchTo="/login?form=1"
      switchLabel={t('haveAcc')}
      error={error}
      info={info}
      busy={busy}
      onSubmit={submit}
    >
      <Row label={t('lblDirector')} autoComplete="nickname" value={username} placeholder={t('phYourName')} onChange={(e) => setUsername(e.target.value)} />
      <Row label={t('lblEmail')} type="email" autoComplete="email" value={email} placeholder="you@gmail.com" onChange={(e) => setEmail(e.target.value)} />
      <Row label={t('lblPass')} type="password" autoComplete="new-password" value={password} placeholder="••••••" onChange={(e) => setPassword(e.target.value)} />
    </AuthShell>
  )
}