import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

// Posterin ən parlaq rəngini tapır. Şəkil canvas-a icazə vermirsə, standart qızılı ton qalır.
export function useAccent(src: string) {
  const [accent, setAccent] = useState({ h: 38, s: 40 })

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const w = 24, h = 36
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(img, 0, 0, w, h)
        const { data } = ctx.getImageData(0, 0, w, h)

        let x = 0, y = 0, sat = 0, weight = 0
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255
          const max = Math.max(r, g, b), min = Math.min(r, g, b)
          const d = max - min
          if (d < 0.08) continue
          const l = (max + min) / 2
          const k = 1 - Math.abs(2 * l - 1)
          if (k <= 0) continue
          const s = d / k
          let hue: number
          if (max === r) hue = ((g - b) / d) % 6
          else if (max === g) hue = (b - r) / d + 2
          else hue = (r - g) / d + 4
          hue *= 60
          if (hue < 0) hue += 360
          const wgt = s * k
          const rad = (hue * Math.PI) / 180
          x += Math.cos(rad) * wgt
          y += Math.sin(rad) * wgt
          sat += s * wgt
          weight += wgt
        }
        if (weight < 1) return
        let hue = (Math.atan2(y, x) * 180) / Math.PI
        if (hue < 0) hue += 360
        const s = Math.min(85, Math.max(35, (sat / weight) * 100))
        setAccent({ h: Math.round(hue), s: Math.round(s) })
      } catch {
        /* canvas icazə vermirsə, standart ton qalır */
      }
    }
    img.src = src
  }, [src])

  return accent
}

// Event və costume kartları üçün sakit vintage tonlar
const PALETTES = [
  { dark: '#2e0f0b', accent: '#e6b04a', light: '#f1e6cc', ink: '#241008', paperA: '#efe3c2', paperB: '#dccb9c', accentInk: '#8a2a1c' },
  { dark: '#17130e', accent: '#e6b04a', light: '#f1e6cc', ink: '#1c0f08', paperA: '#e4bd62', paperB: '#c99a38', accentInk: '#6e1f14' },
  { dark: '#1b1814', accent: '#d9b36a', light: '#f1e6cc', ink: '#241008', paperA: '#e9dcb8', paperB: '#d3c08f', accentInk: '#7a2a1e' },
]

// i verilməsə: posterdən çıxan rəng (film bileti, detail). i verilsə: palitra (event, costume)
export function accentVars(h: number, s: number, i?: number): CSSProperties {
  if (i === undefined) {
    return {
      '--accent': `hsl(${h}, ${s}%, 58%)`,
      '--accent-light': `hsl(${h}, ${Math.min(s, 55)}%, 80%)`,
      '--accent-dark': `hsl(${h}, ${Math.round(s * 0.6)}%, 8%)`,
      '--accent-ink': `hsl(${h}, ${Math.round(s * 0.8)}%, 26%)`,
    } as CSSProperties
  }
  const p = PALETTES[i % PALETTES.length]
  return {
    '--accent': p.accent,
    '--accent-light': p.light,
    '--accent-dark': p.dark,
    '--accent-ink': p.accentInk,
    '--ink': p.ink,
    '--paper-a': p.paperA,
    '--paper-b': p.paperB,
  } as CSSProperties
}