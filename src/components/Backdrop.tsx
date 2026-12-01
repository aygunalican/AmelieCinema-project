import { useEffect, useMemo, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useLocation } from 'react-router'
import { FILMS } from '../data'
import { COMING_SOON } from '../data/comingsoon'
import '../assets/sass/_backdrop.scss'

// Bütün səhifələrin arxasındakı ümumi arxa plan. App-da bir dəfə qoyulur. Əsas fon həmişə qaradır.
//   posters  Home/Tickets/Products: düşən vintage posterlər
//   gif      Blog + Blog details: GIF fon + grain + toz
//   reel     About: kənarlarda ağ parlayan dairəvi kvadratlar + grain + toz
//   reelred  FAQ: eynisi, qırmızı
//   leak     Contact: Kodak işıq sızması + grain + toz
//   tiles    Dashboard: qara fon, ayrı-ayrı kvadratlar sarı yanıb sönür + grain + toz
export type BackdropVariant = 'posters' | 'gif' | 'reel' | 'reelred' | 'reelteal' | 'leak' | 'tiles' | 'shop'

const BY_ROUTE: Record<string, BackdropVariant> = {
  '': 'posters',
  about: 'reel',
  contact: 'leak',
  faq: 'reelred',
  tickets: 'posters',
  products: 'posters',
  product: 'posters',
  blog: 'gif',
  login: 'reelteal',
  register: 'reelteal',
  dashboard: 'tiles',

}
const FALLBACK: BackdropVariant = 'leak'

const BLOG_GIF = 'https://i.pinimg.com/originals/4c/b6/74/4cb674823cbbec913fc84e3ebd124f0a.gif'

// Home-da backdrop Now Showing bölməsindən (className="films") başlayır.
const HOME_START_SELECTOR = '.films'
const HOME_FALLBACK_SELECTORS = ['.hero', '.features']

const pickVariant = (pathname: string): BackdropVariant =>
  BY_ROUTE[pathname.split('/')[1] ?? ''] ?? FALLBACK

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ───────── Düşən vintage posterlər ─────────
interface PieceSpec {
  x: number
  y: number
  dx: number
  dy: number
  dur: number
  delay: number
  w: number
  blur: number
  o: number
  amp: number
  sway: number
  spin: number
  rz: number
  tilt: number
}

function makeFalling(count: number, seed: number, w: [number, number], blur: [number, number]): PieceSpec[] {
  const r = rng(seed)
  return Array.from({ length: count }, () => {
    const d = r()
    return {
      x: Math.round(r() * 100),
      y: -Math.round(15 + r() * 20),
      dx: Math.round((r() - 0.4) * 40),
      dy: Math.round(125 + r() * 20),
      dur: Math.round(34 + r() * 26 - d * 8),
      delay: -Math.round(r() * 60),
      w: Math.round(w[0] + d * (w[1] - w[0])),
      blur: +(blur[0] + d * (blur[1] - blur[0])).toFixed(1),
      o: +(0.5 + r() * 0.3).toFixed(2),
      amp: Math.round(40 + r() * 70),
      sway: +(4 + r() * 4).toFixed(1),
      spin: +(6 + r() * 8).toFixed(1),
      rz: Math.round(r() * 80 - 40),
      tilt: Math.round(30 + r() * 40),
    }
  })
}

const POSTER_SPECS = makeFalling(12, 202, [46, 104], [0.2, 1.6])
const DEFAULT_POSTERS = [...FILMS, ...COMING_SOON].map((f) => f.img)

const pieceStyle = (p: PieceSpec): CSSProperties =>
  ({
    '--x': `${p.x}%`,
    '--y': `${p.y}%`,
    '--dx': `${p.dx}vw`,
    '--dy': `${p.dy}vh`,
    '--dur': `${p.dur}s`,
    '--delay': `${p.delay}s`,
    '--w': `${p.w}px`,
    '--blur': `${p.blur}px`,
    '--o': p.o,
    '--amp': `${p.amp}px`,
    '--sway': `${p.sway}s`,
    '--spin': `${p.spin}s`,
    '--rz': `${p.rz}deg`,
    '--tilt': `${p.tilt}deg`,
  }) as CSSProperties

function FallingPosters({ posters }: { posters: string[] }) {
  if (posters.length === 0) return null
  return (
    <div className="bd-pieces">
      {POSTER_SPECS.map((p, i) => (
        <span key={i} className="bd-piece" style={pieceStyle(p)}>
          <span className="bd-piece__sway">
            <span className="bd-piece__body">
              <img className="bd-poster" src={posters[i % posters.length]} alt="" decoding="async" draggable={false} />
            </span>
          </span>
        </span>
      ))}
    </div>
  )
}

// ───────── Dashboard: yanıb sönən kvadratlar ─────────
// TILE ölçüsü _backdrop.scss-dəki $tile ilə eyni olmalıdır (64).
const TILE = 64

interface TileSpec {
  c: number
  r: number
  dur: number
  delay: number
  o: number
  h: number
}
function makeTiles(cols: number, rows: number, count: number, seed: number, warm: boolean): TileSpec[] {
  const r = rng(seed)
  return Array.from({ length: count }, () => ({
    c: Math.floor(r() * cols),
    r: Math.floor(r() * rows),
    dur: +(5 + r() * 8).toFixed(1),
    delay: -Math.round(r() * 14),
    o: +(0.22 + r() * 0.42).toFixed(2),
    // warm: qırmızı (0-12) və sarı (40-50) qarışığı. Yoxsa yalnız sarı
    h: warm ? (r() < 0.6 ? Math.round(r() * 12) : Math.round(40 + r() * 10)) : Math.round(38 + r() * 12),
  }))
}

function GlowTiles({ warm = false }: { warm?: boolean }) {
  const tiles = useMemo(() => {
    const cols = Math.ceil(window.innerWidth / TILE)
    const rows = Math.ceil(window.innerHeight / TILE)
    const count = Math.min(90, Math.max(30, Math.round(cols * rows * 0.12)))
    return makeTiles(cols, rows, count, 404, warm)
  }, [warm])
  // ... qalan return olduğu kimidir

  return (
    <div className="bd-tiles">
      {tiles.map((t, i) => (
        <i
          key={i}
          className="bd-tile"
          style={
            {
              left: t.c * TILE,
              top: t.r * TILE,
              '--dur': `${t.dur}s`,
              '--delay': `${t.delay}s`,
              '--o': t.o,
              '--h': t.h,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

// ───────── Toz hissəcikləri ─────────
const DUST = (() => {
  const r = rng(303)
  return Array.from({ length: 26 }, () => ({
    x: Math.round(r() * 100),
    y: Math.round(r() * 100),
    s: +(1 + r() * 2.4).toFixed(1),
    dur: Math.round(16 + r() * 18),
    delay: -Math.round(r() * 34),
    o: +(0.18 + r() * 0.4).toFixed(2),
    dx: Math.round((r() - 0.5) * 12),
  }))
})()

const dustStyle = (d: (typeof DUST)[number]): CSSProperties =>
  ({
    '--x': `${d.x}%`,
    '--y': `${d.y}%`,
    '--s': `${d.s}px`,
    '--dur': `${d.dur}s`,
    '--delay': `${d.delay}s`,
    '--o': d.o,
    '--dx': `${d.dx}vw`,
  }) as CSSProperties

interface BackdropProps {
  variant?: BackdropVariant
  posters?: string[]
  gif?: string
}

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n))

export default function Backdrop({ variant, posters = DEFAULT_POSTERS, gif = BLOG_GIF }: BackdropProps) {
  const { pathname } = useLocation()
  const v = variant ?? pickVariant(pathname)
  const NO_BACKDROP = ['basket', 'wishlist', 'checkout']
const hidden = NO_BACKDROP.includes(pathname.split('/')[1] ?? '')
  const isReel = v === 'reel' || v === 'reelred' || v === 'reelteal'
  const hasGrain = isReel || v === 'leak' || v === 'gif' || v === 'tiles'
  const isHome = pathname === '/'
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0

    const update = () => {
      raf = 0
      const vh = window.innerHeight
      let top = 0

      if (isHome) {
        const start = document.querySelector<HTMLElement>(HOME_START_SELECTOR)
        if (start) {
          top = clamp(start.getBoundingClientRect().top, vh)
        } else {
          for (const sel of HOME_FALLBACK_SELECTORS) {
            const node = document.querySelector<HTMLElement>(sel)
            if (node) top = Math.max(top, clamp(node.getBoundingClientRect().bottom, vh))
          }
        }
      }

      // footer artıq kəsilmir: backdrop onun arxasında da görünür
      el.style.clipPath = top ? `inset(${top}px 0 0 0)` : 'none'
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    const ro = new ResizeObserver(queue)
    ro.observe(document.body)

    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [pathname, v, isHome])
if (hidden) return null
  return (
    
    <div ref={ref} key={v} className={`backdrop backdrop--${v}`} aria-hidden="true">
      {v === 'gif' && (
        <>
          <img className="bd-gif" src={gif} alt="" decoding="async" draggable={false} />
          <div className="bd-shade" />
        </>
      )}
      {v === 'tiles' && <GlowTiles />}


      {v === 'leak' && (
        <>
          <div className="bd-leak bd-leak--l" />
          <div className="bd-leak bd-leak--r" />
          <div className="bd-leak bd-leak--t" />
          <div className="bd-leak bd-leak--b" />
          <div className="bd-sweep" />
        </>
      )}

      {v === 'posters' && <FallingPosters posters={posters} />}

      {v === 'tiles' && <GlowTiles />}

      {isReel && (
        <>
          <div className="bd-reel bd-reel--l"><div className="bd-holes" /></div>
          <div className="bd-reel bd-reel--r"><div className="bd-holes" /></div>
        </>
      )}

      {hasGrain && (
        <>
          <div className="bd-grain" />
          <div className="bd-dusts">
            {DUST.map((d, i) => (
              <span key={i} className="bd-dust" style={dustStyle(d)} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}