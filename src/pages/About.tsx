import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../utils/supabase'
import { useRows } from '../hooks/useRows'
import { useLang } from '../store/LangContext'
import { toAbout, toMember, useMembership } from '../utils/about'
import type { AboutStat, TeamMember } from '../utils/about'
import '../assets/sass/_about.scss'

function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return { ref, seen }
}

function useVW() {
  const [vw, setVw] = useState(typeof window === 'undefined' ? 1280 : window.innerWidth)
  useEffect(() => {
    const on = () => setVw(window.innerWidth)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return vw
}

const CountUp = ({ to, suffix, run }: { to: number; suffix: string; run: boolean }) => {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) return
    let raf = 0
    const t0 = performance.now()
    const dur = 2200
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setN(Math.round(to * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to])
  return (
    <>
      {n}
      {suffix}
    </>
  )
}

const Stats = ({ stats }: { stats: AboutStat[] }) => {
  const { ref, seen } = useInView<HTMLDivElement>(0.5)
  return (
    <div className="np-stats" ref={ref}>
      {stats.map((s) => (
        <div className="np-stat" key={s.label}>
          <b>
            <CountUp to={s.to} suffix={s.suffix} run={seen} />
          </b>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  )
}

const Typed = ({ text, run, delay = 0 }: { text: string; run: boolean; delay?: number }) => {
  const [len, setLen] = useState(0)
  useEffect(() => {
    if (!run) return
    let iv = 0
    const st = window.setTimeout(() => {
      iv = window.setInterval(() => {
        setLen((l) => {
          if (l >= text.length) {
            window.clearInterval(iv)
            return l
          }
          return l + 3
        })
      }, 16)
    }, delay)
    return () => {
      window.clearTimeout(st)
      window.clearInterval(iv)
    }
  }, [run, text, delay])
  return (
    <p className="np-hand">
      <span>{text.slice(0, len)}</span>
      <span className="np-hand__rest">{text.slice(len)}</span>
    </p>
  )
}

const Story = ({ story }: { story: string[] }) => {
  const { ref, seen } = useInView<HTMLDivElement>(0.3)
  return (
    <div className="np-story" ref={ref}>
      {story.map((t, i) => (
        <Typed key={i} text={t} run={seen} delay={300 + i * 1500} />
      ))}
    </div>
  )
}

const H = 220
const BAR = 26
const FW = 240
const GAP = 12
const LEAD = 60
const TRAIL = 90
const AMP = 44
const WAVE = 900
const M = AMP + 36

const CAN = 0.7
const CAN_RATIO = 376 / 654
const CAN_H = H * 1.7211 * CAN
const CAN_W = CAN_H * CAN_RATIO
const CAN_TOP = H * 0.8421 - CAN_H / 2
const EXTRA = 8

const wave = (x: number) => AMP * Math.min(1, x / 320) * Math.sin((2 * Math.PI * x) / WAVE)

const line = (w: number, f: (x: number) => number) => {
  const out: string[] = []
  for (let x = 0; x <= w; x += 8) out.push(`${x},${f(x).toFixed(1)}`)
  out.push(`${w},${f(w).toFixed(1)}`)
  return out
}

const strip = (a: string[], b: string[]) => `M ${a.join(' L ')} L ${[...b].reverse().join(' L ')} Z`

const TeamReel = ({ team }: { team: TeamMember[] }) => {
  const scroller = useRef<HTMLDivElement>(null)
  const drag = useRef({ down: false, x: 0, left: 0 })
  const [grabbing, setGrabbing] = useState(false)

  const vw = useVW()
  const gutter = Math.max(vw < 700 ? 8 : 20, (vw - 1180) / 2)
  const stripLeft = gutter + CAN_W * 0.877
  const need = Math.ceil((vw - stripLeft + 260 - LEAD - TRAIL) / (FW + GAP))
  const count = Math.max(team.length + 1, need) + EXTRA

  const W = LEAD + count * (FW + GAP) + TRAIL
  const TH = H + 2 * M
  const cy = (x: number) => M + H / 2 + wave(x)

  const top = line(W, (x) => cy(x) - H / 2)
  const topIn = line(W, (x) => cy(x) - H / 2 + BAR)
  const botIn = line(W, (x) => cy(x) + H / 2 - BAR)
  const bottom = line(W, (x) => cy(x) + H / 2)

  const band = strip(top, bottom)
  const barTop = strip(top, topIn)
  const barBottom = strip(botIn, bottom)
  const holesTop = line(W, (x) => cy(x) - H / 2 + BAR / 2).join(' ')
  const holesBottom = line(W, (x) => cy(x) + H / 2 - BAR / 2).join(' ')

  const place = (i: number) => {
    const xc = LEAD + i * (FW + GAP) + FW / 2
    const ang = (Math.atan2(wave(xc + 3) - wave(xc - 3), 6) * 180) / Math.PI
    return {
      left: xc - FW / 2,
      top: M + wave(xc) + BAR,
      width: FW,
      height: H - 2 * BAR,
      transform: `rotate(${ang.toFixed(2)}deg)`,
    }
  }
  const pad = (n: number) => String(n).padStart(2, '0')

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scroller.current
    if (!el) return
    drag.current = { down: true, x: e.clientX, left: el.scrollLeft }
    el.setPointerCapture(e.pointerId)
    setGrabbing(true)
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scroller.current
    if (!el || !drag.current.down) return
    el.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
  }
  const onUp = () => {
    drag.current.down = false
    setGrabbing(false)
  }

  return (
    <div
      className="reel-wrap"
      style={
        {
          '--h': `${H}px`,
          '--m': `${M}px`,
          '--gutter': `${gutter}px`,
          '--can-w': `${CAN_W}px`,
          '--can-h': `${CAN_H}px`,
          '--can-top': `${CAN_TOP}px`,
        } as React.CSSProperties
      }
    >
      <div className="reel">
        <div
          className={`reel-scroll${grabbing ? ' grabbing' : ''}`}
          ref={scroller}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div className="reel-track" style={{ width: W, height: TH }}>
            <svg className="reel-film" width={W} height={TH} viewBox={`0 0 ${W} ${TH}`} aria-hidden="true">
              <defs>
                <linearGradient id="film-base" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ecd2b6" />
                  <stop offset="0.5" stopColor="#d9b28d" />
                  <stop offset="1" stopColor="#c6946c" />
                </linearGradient>
                <filter id="film-grain" x="0" y="0" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
                  <feColorMatrix values="0 0 0 0 0.15  0 0 0 0 0.08  0 0 0 0 0.03  0 0 0 0.9 -0.3" />
                </filter>
                <clipPath id="film-clip">
                  <path d={band} />
                </clipPath>
              </defs>

              <path d={band} fill="url(#film-base)" fillOpacity="0.78" />
              <g clipPath="url(#film-clip)">
                <rect width={W} height={TH} filter="url(#film-grain)" opacity="0.2" />
              </g>

              {Array.from({ length: count + 1 }, (_, i) => {
                const xg = LEAD + i * (FW + GAP) - GAP / 2
                return (
                  <line
                    key={i}
                    x1={xg}
                    x2={xg}
                    y1={cy(xg) - H / 2 + BAR}
                    y2={cy(xg) + H / 2 - BAR}
                    stroke="#0f0a07"
                    strokeWidth="3"
                    opacity="0.85"
                  />
                )
              })}

              <path d={barTop} fill="#0f0a07" fillOpacity="0.96" />
              <path d={barBottom} fill="#0f0a07" fillOpacity="0.96" />

              <polyline points={holesTop} fill="none" stroke="#ece0cc" strokeWidth="10" strokeDasharray="10 12" />
              <polyline points={holesBottom} fill="none" stroke="#ece0cc" strokeWidth="10" strokeDasharray="10 12" />
            </svg>

            {team.map((m, i) => (
              <article className="reel-frame" key={m.id} style={place(i)}>
                <div className="reel-photo">
                  {m.photo ? (
                    <img src={m.photo} alt={m.name} draggable={false} />
                  ) : (
                    <span className="reel-ph">PHOTO</span>
                  )}
                  <span className="reel-code">KODAK 200</span>
                  <span className="reel-no">▷ {m.filmNumber ?? pad(i + 1)}</span>
                  <span className="reel-year">{m.since}</span>
                </div>
                <div className="reel-info">
                  <div className="reel-role">{m.role}</div>
                  <div className="reel-name">{m.name}</div>
                  <p className="reel-bio">{m.bio}</p>
                </div>
              </article>
            ))}

            {Array.from({ length: count - team.length }, (_, k) => {
              const i = team.length + k
              return (
                <article className="reel-frame reel-frame--empty" key={`empty-${i}`} style={place(i)}>
                  <span className="reel-no">▷ {pad(i + 1)}</span>
                </article>
              )
            })}
          </div>
        </div>

        <div className="reel-can" aria-hidden="true" />
      </div>

      <div className="reel-hint">drag the film</div>
    </div>
  )
}

const STAR_IMG = '/star.png'
const HOLLYWOOD_IMG = '/hollywood.png'
const MAX_NAME = 20

const FLASHES = [
  { l: '6%', t: '10%', s: 170, d: 7.2, de: 0.3 },
  { l: '18%', t: '34%', s: 140, d: 9.1, de: 2.6 },
  { l: '10%', t: '60%', s: 190, d: 8.4, de: 5.1 },
  { l: '24%', t: '84%', s: 150, d: 10.3, de: 1.4 },
  { l: '34%', t: '16%', s: 130, d: 8.8, de: 6.2 },
  { l: '30%', t: '52%', s: 160, d: 11.5, de: 3.7 },
  { l: '44%', t: '5%', s: 150, d: 9.6, de: 4.4 },
  { l: '50%', t: '92%', s: 170, d: 7.9, de: 0.9 },
  { l: '58%', t: '10%', s: 140, d: 10.7, de: 7.3 },
  { l: '66%', t: '48%', s: 180, d: 8.2, de: 2.2 },
  { l: '72%', t: '82%', s: 150, d: 9.9, de: 5.8 },
  { l: '78%', t: '22%', s: 160, d: 11.2, de: 1.1 },
  { l: '86%', t: '56%', s: 190, d: 7.6, de: 3.2 },
  { l: '92%', t: '14%', s: 140, d: 10.1, de: 6.7 },
  { l: '94%', t: '78%', s: 170, d: 8.9, de: 4.9 },
  { l: '40%', t: '70%', s: 120, d: 12, de: 8.1 },
]

const flashStyle = (f: (typeof FLASHES)[number]): CSSProperties =>
  ({
    '--l': f.l,
    '--t': f.t,
    '--s': `${f.s}px`,
    '--d': `${f.d}s`,
    '--de': `${f.de}s`,
  }) as CSSProperties

const Membership = () => {
  const navigate = useNavigate()
  const { userId, member, ready, join } = useMembership()
  const [draft, setDraft] = useState('')
  const [burst, setBurst] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!userId) return navigate('/login')
    const name = draft.trim().replace(/\s+/g, ' ')
    if (!name) return
    setError('')
    setBusy(true)
    const err = await join(name)
    setBusy(false)
    if (err) return setError(err)
    setBurst((b) => b + 1)
  }

  const shown = (member ? member.name : draft).trim()
  const plate = (shown || 'Your Name').toUpperCase()
  const fit = shown.length <= 9 ? 1 : shown.length <= 12 ? 0.82 : shown.length <= 16 ? 0.64 : 0.5
  const nameFit = shown.length <= 12 ? 1 : shown.length <= 16 ? 0.8 : 0.62

  return (
    <section className="mb">
      <div className="mb-aura" />

      {FLASHES.map((f, i) => (
        <span key={i} className="mb-flash" aria-hidden="true" style={flashStyle(f)} />
      ))}
      {burst > 0 && <div key={burst} className="mb-burst" />}

      <div className="mb-inner">
        <h2
          className="mb-title"
          aria-label={member ? 'Your star is on the Hollywood Walk of Fame' : 'You want to be a Hollywood star too?'}
        >
          <span className="mb-pre">{member ? 'Your star is on the' : 'You want to be a'}</span>
          <span className="mb-hollywood">
            <img src={HOLLYWOOD_IMG} alt="" draggable={false} />
            <i className="mb-hollywood__shine" />
          </span>
          <span className="mb-star-word">
            {member ? (
              'Walk of Fame'
            ) : (
              <>
                Star <em>too?</em>
              </>
            )}
          </span>
        </h2>

        <form className="mb-cards" onSubmit={submit}>
          <div className="mb-panel">
            <div className="mb-glitter mb-glitter--star">
              <div className={`mb-star${member ? ' is-on' : ''}`}>
                <img src={STAR_IMG} alt="" draggable={false} />
                <span
                  className={`mb-plate${shown ? '' : ' is-ghost'}`}
                  style={{ '--fit': fit } as CSSProperties}
                >
                  {plate}
                </span>
                <i className="mb-sparkle" />
                <i className="mb-shine" />
              </div>
            </div>
          </div>

          <div className="mb-panel">
            <div className="mb-plain">
              <h3 className="mb-fame">Star of Fame</h3>
              <p className="mb-presented">Presented to</p>

              {member ? (
                <p key={member.name} className="mb-name mb-name--set" style={{ '--nfit': nameFit } as CSSProperties}>
                  {member.name}
                </p>
              ) : (
                <input
                  className="mb-name"
                  type="text"
                  value={draft}
                  maxLength={MAX_NAME}
                  placeholder="Your Name"
                  spellCheck={false}
                  autoComplete="name"
                  aria-label="Your name on the star"
                  style={{ '--nfit': nameFit } as CSSProperties}
                  onChange={(e) => setDraft(e.target.value)}
                />
              )}

              <p className="mb-recog">
                In recognition of your
                <br />
                outstanding achievement
              </p>
            </div>
          </div>

          {member ? (
            <p className="mb-welcome">Member since {member.date}</p>
          ) : (
            <button
              type="submit"
              className="mb-btn"
              disabled={!ready || busy || (!!userId && !draft.trim())}
            >
              {busy ? 'Please wait…' : userId ? 'Apply for Membership' : 'Log in to apply'}
            </button>
          )}
        </form>

        <p className="mb-note">
          {error || 'Unlimited screenings. Priority reservations. A world of cinema, yours.'}
        </p>
      </div>
    </section>
  )
}

const About = () => {
  const { lang } = useLang()
  const { ref, seen } = useInView<HTMLDivElement>(0.1)

  const content = useRows<Record<string, any>>(
    () => supabase.from('site_content').select('*').eq('key', 'about'),
    []
  )
  const team = useRows<Record<string, any>>(
    () => supabase.from('team_members').select('*').order('sort_order', { ascending: true }),
    []
  )

  const about = content.rows[0] ? toAbout(content.rows[0], lang) : null
  const members = team.rows.map((r) => toMember(r, lang))

  return (
    <section className="about">
      <div className="about-inner">
        <div ref={ref} className={`paper-wrap${seen ? ' in' : ''}`}>
          <article className="paper">
            <div className="np-meta">
              <span>Amélie Cinema News</span>
              <span>Est. 2018</span>
              <span>Our story · No. 01</span>
            </div>
            <div className="np-rule" />

            <h2 className="np-title">
              {(about?.title ?? []).map((t, i) => (
                <span key={i}>{t}</span>
              ))}
            </h2>

            <div className="np-kicker">c i n e m a &nbsp;·&nbsp; c u r a t e d &nbsp;·&nbsp; w i t h &nbsp;·&nbsp; c a r e</div>

            {content.error && <p className="np-hand">Could not load this page. Please refresh.</p>}

            <div className="np-top">
              <figure className="np-photo">
                {about?.photo && <img src={about.photo} alt="" />}
                <figcaption>{about?.caption}</figcaption>
              </figure>
              {about && <Stats stats={about.stats} />}
            </div>

            {about && <Story story={about.story} />}

            <div className="np-rule np-rule--thin" />

            <div className="np-values">
              {(about?.values ?? []).map((v) => (
                <div className="np-value" key={v.num}>
                  <i>{v.num}</i>
                  <h4>{v.title}</h4>
                  <p>{v.text}</p>
                </div>
              ))}
            </div>

            <div className="np-foot">
              <span />
              <em>www.ameliecinema.com</em>
              <span />
            </div>
          </article>
        </div>

        <div className="team-section">
          <div className="team-header">
            <h3 className="retro-title">
              <span>Our</span>
              <span>Team</span>
            </h3>
          </div>

          <TeamReel team={members} />
        </div>

        <Membership />
      </div>
    </section>
  )
}

export default About