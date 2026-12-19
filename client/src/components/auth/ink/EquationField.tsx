/*
  The sign-in page's background (owner's ask, 2026-12-19: "remove these boxes and keep
  more equations in the background itself, very dim and very premium; more variety,
  very dynamic"). Research: docs/redesign/polish/research/signin-motion.md.

  One canvas behind the page. Pieces of computer science appear around the form:
  each writes itself in from the left (an equation, a line of code) or draws itself
  (a small array, tree, graph, plot or matrix), rests, drifts up a little and fades,
  and another takes its place somewhere else. Mostly the page's ink at low strength,
  now and then one of the lesson tones. Every line is true.

  A canvas, not DOM text: one layer, no layout, ~30 frames a second (the lag rule,
  as measured for the old speck canvas). It stops while the tab is hidden, the page is paused,
  or nothing is on screen. Under reduced motion nothing slides or wipes; pieces
  just fade in and out, slowly. Pieces keep clear of the form.
*/
import { useEffect, useRef } from 'react'

type Kind = 'eq' | 'code' | 'array' | 'tree' | 'graph' | 'plot' | 'matrix'
interface Piece {
  kind: Kind
  text: string
  x: number
  y: number
  w: number
  h: number
  size: number
  tone: string | null
  born: number
  life: number
  write: number
  seed: number
}

const EQS = [
  'T(n) = 2T(n/2) + n',
  'T(n) = aT(n/b) + f(n)',
  'O(n log n)',
  'Σ i = n(n + 1) / 2',
  'log₂ 1024 = 10',
  'V − E + F = 2',
  'Σ deg(v) = 2|E|',
  'd[v] ← min(d[v], d[u] + w)',
  'F(n) = F(n − 1) + F(n − 2)',
  '¬(A ∧ B) = ¬A ∨ ¬B',
  'AB + AB′ = A',
  'P(A | B) = P(B | A) P(A) / P(B)',
  'H = −Σ p log₂ p',
  'mid = lo + (hi − lo) / 2',
  'gcd(a, b) = gcd(b, a mod b)',
  'C(n, k) = n! / (k! (n − k)!)',
  'E[X] = Σ x · P(x)',
  'Θ(V + E)',
  'λx. x + 1',
  '∫₀¹ x² dx = 1/3',
  'e^(iπ) + 1 = 0',
  'S = 1 / ((1 − p) + p/s)',
  'L = λW',
  'time = IC × CPI × T',
  'h = ⌊log₂ n⌋',
  'dp[i] = max(dp[i−1], dp[i−2] + aᵢ)',
  '2³² ≈ 4.29 × 10⁹',
  'h(k) = k mod p',
  'M = (Q, Σ, δ, q₀, F)',
  'L = { aⁿbⁿ | n ≥ 0 }',
  'a ≡ b (mod m)',
  'n² vs n log n',
  'A = LU',
  'x ∈ {0, 1}ⁿ',
  '∀ε > 0 ∃δ > 0',
  'R ⋈ S on R.id = S.id',
]
const CODE = [
  'while (lo <= hi)',
  'for (i = 0; i < n; i++)',
  'return memo[n];',
  'queue.push(start);',
  'if (a[mid] < x) lo = mid + 1;',
  'swap(a[i], a[j]);',
  'SELECT name FROM users;',
  'def gcd(a, b):',
  'parent[v] = u',
  'x & (x − 1)',
  'GET / HTTP/1.1',
  'fork(); wait(NULL);',
]
const SKETCHES: Kind[] = ['array', 'tree', 'graph', 'plot', 'matrix']
const TONES = ['--hue-blue-9', '--hue-jade-9', '--hue-violet-9', '--hue-amber-9']
const FPS = 30

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]!

export function EquationField({ paused = false, avoid }: { paused?: boolean; avoid?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const syncRef = useRef<() => void>(() => {})
  useEffect(() => {
    pausedRef.current = paused
    syncRef.current()
  }, [paused])

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let W = 0
    let H = 0
    let ink = '#16171a'
    let dark = false
    const tones: string[] = []
    let pieces: Piece[] = []
    let raf = 0
    let last = 0
    let lastCheck = 0
    let visible = document.visibilityState === 'visible'
    let onScreen = true
    const serif = () => getComputedStyle(host).getPropertyValue('--font-read').trim() || 'Georgia, serif'
    const mono = () => getComputedStyle(host).getPropertyValue('--font-code').trim() || 'ui-monospace, monospace'
    let fRead = serif()
    let fCode = mono()

    const readColours = () => {
      const s = getComputedStyle(host)
      ink = s.color || ink
      dark = document.documentElement.dataset.mode === 'dark' || document.documentElement.classList.contains('dark')
      tones.length = 0
      for (const t of TONES) {
        const v = s.getPropertyValue(t).trim()
        if (v) tones.push(v)
      }
      fRead = serif()
      fCode = mono()
    }

    const size = () => {
      const r = host.getBoundingClientRect()
      W = r.width
      H = r.height
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    // The form and the top row stay clear.
    const blocked = (): DOMRect[] => {
      const out: DOMRect[] = []
      const hr = host.getBoundingClientRect()
      for (const sel of (avoid ?? '').split(',').filter(Boolean)) {
        host.querySelectorAll(sel.trim()).forEach((el) => {
          const r = el.getBoundingClientRect()
          if (r.width && r.height) out.push(new DOMRect(r.left - hr.left - 24, r.top - hr.top - 24, r.width + 48, r.height + 48))
        })
      }
      return out
    }
    const hits = (a: { x: number; y: number; w: number; h: number }, b: DOMRect) =>
      a.x < b.x + b.width && b.x < a.x + a.w && a.y < b.y + b.height && b.y < a.y + a.h

    const target = () => Math.max(5, Math.min(22, Math.round((W * H) / 52000)))

    const make = (now: number, spread: boolean): Piece | null => {
      const r = Math.random()
      const onScreen = new Set(pieces.map((p) => p.text || p.kind))
      const fresh = <T extends string>(xs: T[]): T => {
        const left = xs.filter((x) => !onScreen.has(x))
        return pick(left.length ? left : xs)
      }
      const kind: Kind = r < 0.62 ? 'eq' : r < 0.8 ? 'code' : fresh(SKETCHES)
      const text = kind === 'eq' ? fresh(EQS) : kind === 'code' ? fresh(CODE) : ''
      const fit = Math.min(1, Math.max(0.7, W / 900))
      const sizeBase = (kind === 'eq' ? 15 + Math.random() * 15 : kind === 'code' ? 12 + Math.random() * 3 : 1) * (kind === 'eq' || kind === 'code' ? fit : 1)
      let w: number
      let h: number
      if (kind === 'eq' || kind === 'code') {
        ctx.font = kind === 'eq' ? `italic 400 ${sizeBase}px ${fRead}` : `400 ${sizeBase}px ${fCode}`
        w = ctx.measureText(text).width
        h = sizeBase * 1.3
      } else {
        const s = 0.8 + Math.random() * 0.6
        w = 120 * s
        h = 70 * s
      }
      if (w > W - 24) return null
      const boxes = blocked()
      for (let tries = 0; tries < 24; tries++) {
        const x = 12 + Math.random() * Math.max(1, W - w - 24)
        const y = 12 + Math.random() * Math.max(1, H - h - 24)
        const box = { x, y, w, h: h + 16 }
        if (boxes.some((b) => hits(box, b))) continue
        if (pieces.some((p) => hits(box, new DOMRect(p.x - 20, p.y - 20, p.w + 40, p.h + 40)))) continue
        const life = (reduced.matches ? 14000 : 9000) + Math.random() * 6000
        return {
          kind,
          text,
          x,
          y,
          w,
          h,
          size: kind === 'eq' || kind === 'code' ? sizeBase : w / 120,
          tone: Math.random() < 0.22 && tones.length ? pick(tones) : null,
          born: spread ? now - Math.random() * life * 0.8 : now + Math.random() * 600,
          life,
          write: 1200 + Math.random() * 900,
          seed: Math.random(),
        }
      }
      return null
    }

    const fill = (now: number, spread: boolean) => {
      const n = target()
      while (pieces.length < n) {
        const p = make(now, spread)
        if (!p) break
        pieces.push(p)
      }
    }

    const drawSketch = (p: Piece, k: number) => {
      // k: how much is drawn (0..1)
      const s = p.size
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.scale(s, s)
      ctx.lineWidth = 1.2 / s
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const seg = (n: number, i: number) => Math.max(0, Math.min(1, k * n - i))
      if (p.kind === 'array') {
        const n = 6
        ctx.font = `600 10px ${fCode}`
        ctx.textAlign = 'center'
        for (let i = 0; i < n; i++) {
          const a = seg(n, i)
          if (!a) break
          ctx.globalAlpha *= 1
          ctx.strokeRect(i * 20, 24, 18 * a, 18)
          if (a === 1) ctx.fillText(String([2, 5, 8, 12, 16, 23][i]), i * 20 + 9, 37)
        }
        if (k > 0.85) {
          ctx.beginPath()
          ctx.moveTo(69, 50)
          ctx.lineTo(65, 56)
          ctx.lineTo(73, 56)
          ctx.closePath()
          ctx.fill()
        }
      } else if (p.kind === 'tree') {
        const nodes: [number, number][] = [
          [60, 8],
          [30, 32],
          [90, 32],
          [15, 58],
          [45, 58],
          [75, 58],
          [105, 58],
        ]
        const edges = [
          [0, 1],
          [0, 2],
          [1, 3],
          [1, 4],
          [2, 5],
          [2, 6],
        ]
        edges.forEach(([a, b], i) => {
          const t = seg(edges.length + 1, i)
          if (!t) return
          const [x1, y1] = nodes[a!]!
          const [x2, y2] = nodes[b!]!
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)
          ctx.stroke()
        })
        nodes.forEach(([x, y], i) => {
          if (k * nodes.length < i) return
          ctx.beginPath()
          ctx.arc(x, y, 5, 0, Math.PI * 2)
          ctx.fillStyle = ctx.strokeStyle
          ctx.fill()
        })
      } else if (p.kind === 'graph') {
        const nodes: [number, number][] = [
          [10, 35],
          [45, 8],
          [50, 60],
          [85, 25],
          [112, 55],
        ]
        const edges = [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 3],
          [3, 4],
          [2, 4],
        ]
        edges.forEach(([a, b], i) => {
          const t = seg(edges.length, i)
          if (!t) return
          const [x1, y1] = nodes[a!]!
          const [x2, y2] = nodes[b!]!
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)
          ctx.stroke()
        })
        nodes.forEach(([x, y]) => {
          ctx.beginPath()
          ctx.arc(x, y, 4.5, 0, Math.PI * 2)
          ctx.stroke()
        })
      } else if (p.kind === 'plot') {
        // n, n log n and n² growing from the same corner.
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(0, 66)
        ctx.lineTo(118, 66)
        ctx.stroke()
        const curves = [(x: number) => x, (x: number) => x * Math.log2(x + 1) * 0.22, (x: number) => (x * x) / 160]
        curves.forEach((f, ci) => {
          ctx.beginPath()
          const end = Math.max(0, Math.min(1, k * 1.2 - ci * 0.1)) * 116
          for (let x = 0; x <= end; x += 3) {
            const y = 66 - Math.min(64, f(x) * 0.5)
            if (x === 0) ctx.moveTo(x + 2, y)
            else ctx.lineTo(x + 2, y)
          }
          ctx.stroke()
        })
      } else if (p.kind === 'matrix') {
        ctx.beginPath()
        ctx.moveTo(14, 4)
        ctx.lineTo(6, 4)
        ctx.lineTo(6, 62)
        ctx.lineTo(14, 62)
        ctx.moveTo(98, 4)
        ctx.lineTo(106, 4)
        ctx.lineTo(106, 62)
        ctx.lineTo(98, 62)
        ctx.stroke()
        ctx.font = `italic 400 13px ${fRead}`
        ctx.textAlign = 'center'
        const cells = ['1', '0', '2', '0', '1', '3', '4', '2', '1']
        cells.forEach((c, i) => {
          if (k * cells.length < i + 1) return
          ctx.fillText(c, 28 + (i % 3) * 28, 20 + Math.floor(i / 3) * 19)
        })
      }
      ctx.restore()
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < 1000 / FPS) return
      last = now
      ctx.clearRect(0, 0, W, H)
      const still = reduced.matches
      const base = dark ? 0.14 : 0.12
      pieces = pieces.filter((p) => now - p.born < p.life)
      // The form can grow after pieces were placed (the sign-in buttons load, a step changes):
      // any piece it now reaches fades out at once.
      if (now - lastCheck > 400) {
        lastCheck = now
        const boxes = blocked()
        for (const p of pieces) {
          const box = { x: p.x, y: p.y - 14, w: p.w, h: p.h + 30 }
          if (boxes.some((b) => hits(box, b))) p.life = Math.min(p.life, Math.max(0, now - p.born) + 500)
        }
      }
      fill(now, false)
      for (const p of pieces) {
        const age = now - p.born
        if (age < 0) continue
        const t = age / p.life
        const fadeIn = Math.min(1, age / (still ? 2400 : 700))
        const fadeOut = Math.min(1, (p.life - age) / (still ? 2400 : 1600))
        const a = base * Math.min(fadeIn, fadeOut) * (p.tone ? 1.4 : 1)
        const k = still ? 1 : Math.min(1, age / p.write)
        const dy = still ? 0 : -14 * t
        ctx.globalAlpha = a
        ctx.fillStyle = p.tone ?? ink
        ctx.strokeStyle = p.tone ?? ink
        if (p.kind === 'eq' || p.kind === 'code') {
          ctx.font = p.kind === 'eq' ? `italic 400 ${p.size}px ${fRead}` : `400 ${p.size}px ${fCode}`
          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'
          ctx.save()
          if (k < 1) {
            ctx.beginPath()
            ctx.rect(p.x - 2, p.y + dy - 4, (p.w + 4) * k, p.h + 8)
            ctx.clip()
          }
          ctx.fillText(p.text, p.x, p.y + dy)
          ctx.restore()
          // A thin pen line under the text while it is being written.
          if (k < 1) {
            ctx.globalAlpha = a * 0.6
            ctx.fillRect(p.x + p.w * k - 1, p.y + dy + p.h * 0.1, 1, p.h * 0.85)
          }
        } else {
          ctx.textBaseline = 'alphabetic'
          ctx.save()
          ctx.translate(0, dy)
          drawSketch(p, k)
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
    }

    const running = () => visible && onScreen && !pausedRef.current
    const start = () => {
      if (!raf && running()) raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    readColours()
    size()
    fill(performance.now(), true)
    start()

    const ro = new ResizeObserver(() => {
      size()
      pieces = []
      fill(performance.now(), true)
    })
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => {
      onScreen = !!e?.isIntersecting
      if (running()) start()
      else stop()
    })
    io.observe(canvas)
    const vis = () => {
      visible = document.visibilityState === 'visible'
      if (running()) start()
      else stop()
    }
    document.addEventListener('visibilitychange', vis)
    // Light · Dark switches the ink.
    const mo = new MutationObserver(readColours)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'class'] })
    syncRef.current = () => {
      if (running()) start()
      else stop()
    }
    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [avoid])

  return <canvas ref={ref} className="ai-eqfield" aria-hidden="true" />
}
