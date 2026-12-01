import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, CSSProperties, FormEvent, PointerEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import '../assets/sass/_auth.scss'

// ─── arxa plan: kino səhnəsi (şüanın içindəki toz zərrəcikləri) ───
const MOTES = Array.from({ length: 34 }, (_, i) => ({
  x: 26 + ((i * 37) % 48),
  y: 10 + ((i * 53) % 84),
  s: 1.4 + (i % 4) * 0.9,
  d: 16 + ((i * 7) % 14),
  delay: -((i * 5) % 22),
  dx: ((i * 13) % 40) - 20,
}))

function Stage() {
  return (
  
    

      <div className="stage__dust">
        {MOTES.map((m, i) => (
          <i
            key={i}
            style={
              {
                '--x': `${m.x}%`,
                '--y': `${m.y}%`,
                '--s': `${m.s}px`,
                '--d': `${m.d}s`,
                '--delay': `${m.delay}s`,
                '--dx': `${m.dx}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>

  )
}

function ChalkFilter() {
  return (
    <svg className="auth__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="chalk" x="-4%" y="-8%" width="108%" height="116%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="5" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3.4 0 0 0 -1" result="mask" />
          <feComposite in="rough" in2="mask" operator="in" />
        </filter>
      </defs>
    </svg>
  )
}


interface RowProps {
  label: string
  type?: string
  value: string
  placeholder?: string
  autoComplete?: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
}

export function Row({ label, type = 'text', value, placeholder, autoComplete, onChange }: RowProps) {
  return (
    <label className="clap__row">
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} autoComplete={autoComplete} onChange={onChange} />
      <i aria-hidden="true" />
    </label>
  )
}

interface TicketButtonProps {
  children: ReactNode
  tone?: 'gold' | 'red'
  to?: string
  onClick?: () => void
}

export function TicketButton({ children, tone = 'gold', to, onClick }: TicketButtonProps) {
  const inner = <span>{children}</span>
  return (
    <span className="atkwrap">
      {to ? (
        <Link to={to} className={`atk atk--${tone}`}>
          {inner}
        </Link>
      ) : (
        <button type="button" className={`atk atk--${tone}`} onClick={onClick}>
          {inner}
        </button>
      )}
    </span>
  )
}

interface ShellProps {
  title: string
  stage: 'ask' | 'form' 
  ask?: ReactNode 
  submitLabel: string
  switchTo: string
  switchLabel: string
  error?: string
  info?: string
  busy: boolean
  onSubmit: (e: FormEvent) => void
  children: ReactNode
}

export function AuthShell({
  title,
  stage,
  ask,
  submitLabel,
  switchTo,
  switchLabel,
  error,
  info,
  busy,
  onSubmit,
  children,
}: ShellProps) {
  const rootRef = useRef<HTMLElement>(null)


  const [tap, setTap] = useState(false)
  const tapTimer = useRef<number | undefined>(undefined)
  const clap = useCallback(() => {
    window.clearTimeout(tapTimer.current)
    setTap(false)
    requestAnimationFrame(() => {
      setTap(true)
      tapTimer.current = window.setTimeout(() => setTap(false), 750)
    })
  }, [])

  useEffect(() => {
    if (stage === 'form') clap()
    return () => window.clearTimeout(tapTimer.current)
  }, [stage, clap])

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const el = rootRef.current
    if (!el || e.pointerType !== 'mouse') return
    const px = e.clientX / window.innerWidth - 0.5
    const py = e.clientY / window.innerHeight - 0.5
    el.style.setProperty('--ry', `${(px * 10).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${(-py * 6).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(50 + px * 70).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(35 + py * 70).toFixed(1)}%`)
  }
  const onLeave = () => {
    const el = rootRef.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }


  const scene = /(\d+)/.exec(title)?.[1] ?? '01'
  const today = new Date().toLocaleDateString('en-GB')

  return (
    <section ref={rootRef} className="auth" onPointerMove={onMove} onPointerLeave={onLeave}>
      <ChalkFilter />
      <Stage />

      <div className={`board${tap ? ' is-tap' : ''}`}>
        <div className="board__stick" onClick={clap} title="Clap!" />
        <div className="board__bar" />

        <div className="board__slate">
          <div className="slate__stage">
            <div className={`slate__ask${stage === 'ask' ? '' : ' is-hidden'}`}>{ask}</div>

            <form className={`slate__form${stage === 'form' ? '' : ' is-hidden'}`} onSubmit={onSubmit} noValidate>
              <p className="clap__title">{title}</p>

              <div className="clap__fields">{children}</div>

              {error && <p className="clap__err">{error}</p>}
              {info && <p className="clap__info">{info}</p>}

              <div className="clap__foot">
                <button type="submit" disabled={busy}>
                  {busy ? '...' : submitLabel}
                </button>
                <Link to={switchTo}>{switchLabel}</Link>
              </div>
            </form>
          </div>

          <div className="slate__meta" aria-hidden="true">
            <div><small>Roll</small><b>07</b></div>
            <div><small>Scene</small><b>{scene}</b></div>
            <div><small>Take</small><b>1</b></div>
            <div><small>Date</small><b>{today}</b></div>
          </div>

          <i className="slate__glare" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}