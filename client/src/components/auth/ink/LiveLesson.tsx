/*
  The sign-in page's live side (owner's ask, 2026-12-19: "not static, not just two
  boxes; change continuously; very minimal; the equations dynamic"). Research:
  docs/redesign/polish/research/signin-motion.md.

  Two lesson cards float either side of the sign-in card (the look the owner had,
  made richer). Each plays the five real lessons in turn, starting at a different
  one: binary search, BFS, merge sort, dynamic programming and Boolean algebra. Each lesson moves through its
  steps, and under the picture its maths writes itself line by line, the way a
  teacher derives it on a board (T(n) = T(n/2) + 1 … = O(log n)). Every number is
  true to the algorithm shown. The card's tint follows the lesson.

  Motion is CSS transitions on transform and opacity only (the lag rule). It
  pauses while the tab is hidden or the card is off screen, and one Pause button
  stops both cards (WCAG 2.2.2). Under reduced motion the steps still change but
  nothing slides. Narrow screens show one slim strip with the newest line.
*/
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Icon } from '@/components/icon/Icon'
import { Pause, Play } from '@/components/icon/lucide'

type Tone = 'blue' | 'jade' | 'violet' | 'amber' | 'ruby'
interface Frame<S> {
  /** What happens in this step, in plain words. */
  say: string
  /** The next line of the derivation. */
  eq: ReactNode
  state: S
}
interface Lesson<S> {
  id: string
  name: string
  tone: Tone
  frames: Frame<S>[]
  draw: (s: S) => ReactNode
}

const STEP_MS = 1700
const HOLD_MS = 2200

/* ── 1. Binary search: find 42 in ten sorted values ───────────────────────── */
const ARR = [3, 8, 12, 17, 23, 31, 42, 56, 64, 77]
type BS = { lo: number; hi: number; mid: number; found?: boolean }
const binary: Lesson<BS> = {
  id: 'bs',
  name: 'Binary search',
  tone: 'blue',
  frames: [
    { say: 'mid = 23, less than 42: look right', eq: <>T(n) = T(n/2) + 1</>, state: { lo: 0, hi: 9, mid: 4 } },
    { say: 'mid = 56, more than 42: look left', eq: <>= T(n/4) + 2</>, state: { lo: 5, hi: 9, mid: 7 } },
    { say: 'mid = 31, less than 42: look right', eq: <>= T(n/2<sup>k</sup>) + k</>, state: { lo: 5, hi: 6, mid: 5 } },
    { say: 'Found 42 in four looks', eq: <>k = log<sub>2</sub> n ⇒ O(log n)</>, state: { lo: 6, hi: 6, mid: 6, found: true } },
  ],
  draw: (s) => (
    <svg viewBox="0 0 320 120" className="ll-svg">
      {ARR.map((v, i) => {
        const out = i < s.lo || i > s.hi
        const at = i === s.mid
        return (
          <g key={v} transform={`translate(${8 + i * 30.4} 38)`} className="ll-cell" data-out={out || undefined} data-at={at || undefined} data-found={(at && s.found) || undefined}>
            <rect width="26" height="34" rx="6" />
            <text x="13" y="22">
              {v}
            </text>
          </g>
        )
      })}
      <g className="ll-ptr" style={{ transform: `translateX(${8 + s.mid * 30.4 + 13}px)` }}>
        <path d="M0 84 l-6 8 h12 z" />
        <text y="106">mid</text>
      </g>
    </svg>
  ),
}

/* ── 2. Breadth-first search on a small tree ──────────────────────────────── */
const NODES: Record<string, [number, number]> = { A: [160, 18], B: [95, 60], C: [225, 60], D: [60, 102], E: [130, 102], F: [190, 102], G: [260, 102] }
const EDGES: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['C', 'G']]
type BF = { seen: string[]; now: string[] }
const bfs: Lesson<BF> = {
  id: 'bfs',
  name: 'Breadth-first search',
  tone: 'jade',
  frames: [
    { say: 'Start at A; the queue holds B and C', eq: <>each vertex enters the queue once</>, state: { seen: ['A'], now: ['A'] } },
    { say: 'Level 1: visit B and C', eq: <>Σ visits = V</>, state: { seen: ['A', 'B', 'C'], now: ['B', 'C'] } },
    { say: 'Level 2: visit D, E, F and G', eq: <>Σ edge checks = E</>, state: { seen: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], now: ['D', 'E', 'F', 'G'] } },
    { say: 'Every node reached, nearest first', eq: <>time = O(V + E)</>, state: { seen: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], now: [] } },
  ],
  draw: (s) => (
    <svg viewBox="0 0 320 120" className="ll-svg">
      {EDGES.map(([a, b]) => (
        <line key={a + b} x1={NODES[a]![0]} y1={NODES[a]![1]} x2={NODES[b]![0]} y2={NODES[b]![1]} className="ll-edge" data-on={(s.seen.includes(a) && s.seen.includes(b)) || undefined} />
      ))}
      {Object.entries(NODES).map(([k, [x, y]]) => (
        <g key={k} transform={`translate(${x} ${y})`} className="ll-node" data-seen={s.seen.includes(k) || undefined} data-now={s.now.includes(k) || undefined}>
          <circle r="12" />
          <text y="4">{k}</text>
        </g>
      ))}
    </svg>
  ),
}

/* ── 3. Merge sort on eight values ────────────────────────────────────────── */
type MS = { groups: number[][] }
const merge: Lesson<MS> = {
  id: 'ms',
  name: 'Merge sort',
  tone: 'violet',
  frames: [
    { say: 'Split into single values', eq: <>T(n) = 2T(n/2) + n</>, state: { groups: [[5], [2], [7], [1], [6], [3], [8], [4]] } },
    { say: 'Merge pairs in order', eq: <>= 4T(n/4) + 2n</>, state: { groups: [[2, 5], [1, 7], [3, 6], [4, 8]] } },
    { say: 'Merge fours', eq: <>= 2<sup>k</sup>T(n/2<sup>k</sup>) + kn</>, state: { groups: [[1, 2, 5, 7], [3, 4, 6, 8]] } },
    { say: 'One sorted run', eq: <>k = log<sub>2</sub> n ⇒ O(n log n)</>, state: { groups: [[1, 2, 3, 4, 5, 6, 7, 8]] } },
  ],
  draw: (s) => {
    const gap = 10
    const w = 26
    const total = 8 * w + (s.groups.length - 1) * gap
    let x = (320 - total) / 2
    const place = new Map<number, number>()
    s.groups.forEach((g, gi) => {
      if (gi) x += gap
      for (const v of g) {
        place.set(v, x)
        x += w
      }
    })
    return (
      <svg viewBox="0 0 320 120" className="ll-svg">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((v) => (
          <g key={v} className="ll-bar" style={{ transform: `translateX(${place.get(v)}px)` }}>
            <rect x="2" y={100 - v * 10} width={w - 4} height={v * 10} rx="4" />
            <text x={w / 2} y="114">
              {v}
            </text>
          </g>
        ))}
      </svg>
    )
  },
}

/* ── 4. Dynamic programming: Fibonacci with a table ───────────────────────── */
const FIB = [0, 1, 1, 2, 3, 5, 8, 13]
type DP = { upto: number }
const dp: Lesson<DP> = {
  id: 'dp',
  name: 'Dynamic programming',
  tone: 'amber',
  frames: [
    { say: 'F(2) = F(1) + F(0) = 1', eq: <>naive: T(n) = T(n−1) + T(n−2)</>, state: { upto: 2 } },
    { say: 'F(4) = 2 + 1 = 3', eq: <>≈ O(φ<sup>n</sup>), φ ≈ 1.618</>, state: { upto: 4 } },
    { say: 'F(6) = 5 + 3 = 8', eq: <>table: each F(i) is found once</>, state: { upto: 6 } },
    { say: 'F(7) = 8 + 5 = 13', eq: <>n cells × O(1) ⇒ O(n)</>, state: { upto: 7 } },
  ],
  draw: (s) => (
    <svg viewBox="0 0 320 120" className="ll-svg">
      {FIB.map((v, i) => (
        <g key={i} transform={`translate(${12 + i * 37} 40)`} className="ll-cell" data-out={i > s.upto || undefined} data-at={i === s.upto || undefined} data-from={i === s.upto - 1 || i === s.upto - 2 || undefined}>
          <rect width="32" height="34" rx="6" />
          <text x="16" y="22">
            {i > s.upto ? '' : v}
          </text>
          <text x="16" y="56" className="ll-idx">
            F{i}
          </text>
        </g>
      ))}
    </svg>
  ),
}

/* ── 5. Boolean algebra: AB + AB′ = A, checked on its truth table ─────────── */
type BA = { rows: number }
const ROWS: [number, number][] = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
]
const logic: Lesson<BA> = {
  id: 'ba',
  name: 'Boolean algebra',
  tone: 'ruby',
  frames: [
    { say: 'Write the function', eq: <>f = AB + AB′</>, state: { rows: 1 } },
    { say: 'Take A out of both terms', eq: <>= A(B + B′)</>, state: { rows: 2 } },
    { say: 'B + B′ is always 1', eq: <>= A · 1</>, state: { rows: 3 } },
    { say: 'f is 1 exactly when A is 1', eq: <>= A</>, state: { rows: 4 } },
  ],
  draw: (s) => (
    <svg viewBox="0 0 320 120" className="ll-svg">
      {['A', 'B', 'f'].map((h, c) => (
        <text key={h} x={110 + c * 50} y="14" className="ll-head">
          {h}
        </text>
      ))}
      {ROWS.map(([a, b], r) => {
        const f = a
        const shown = r < s.rows
        return (
          <g key={r} transform={`translate(0 ${22 + r * 24})`} className="ll-row" data-on={(shown && f === 1) || undefined}>
            <rect x="88" width="144" height="20" rx="5" />
            <text x="110" y="15">
              {a}
            </text>
            <text x="160" y="15">
              {b}
            </text>
            <text x="210" y="15" className="ll-f">
              {shown ? f : ''}
            </text>
          </g>
        )
      })}
    </svg>
  ),
}

// The lessons differ in their state type; the panel only needs each one's frames and drawing.
const LESSONS = [binary, bfs, merge, dp, logic] as unknown as Lesson<unknown>[]

function useLesson(start: number, paused: boolean, ref: RefObject<HTMLElement | null>) {
  const [at, setAt] = useState({ lesson: start % LESSONS.length, frame: 0 })
  const [visible, setVisible] = useState(true)
  const [onScreen, setOnScreen] = useState(true)

  // Stop while the tab is hidden or the card is off screen (or hidden by a media query).
  useEffect(() => {
    const vis = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', vis)
    const el = ref.current
    const io = el && typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting)) : null
    if (io && el) io.observe(el)
    return () => {
      document.removeEventListener('visibilitychange', vis)
      io?.disconnect()
    }
  }, [ref])

  const running = !paused && visible && onScreen
  useEffect(() => {
    if (!running) return
    const lesson = LESSONS[at.lesson]!
    const last = at.frame === lesson.frames.length - 1
    const t = window.setTimeout(
      () => setAt(last ? { lesson: (at.lesson + 1) % LESSONS.length, frame: 0 } : { lesson: at.lesson, frame: at.frame + 1 }),
      last ? HOLD_MS + STEP_MS : STEP_MS,
    )
    return () => window.clearTimeout(t)
  }, [at, running])
  return at
}

/** One floating lesson card: the lesson's picture, what just happened, and its working writing itself. */
export function LiveLesson({ start = 0, paused = false, side }: { start?: number; paused?: boolean; side?: 'l' | 'r' }) {
  const ref = useRef<HTMLDivElement>(null)
  const at = useLesson(start, paused, ref)
  const lesson = LESSONS[at.lesson]!
  const frame = lesson.frames[at.frame]!
  const lines = lesson.frames.slice(0, at.frame + 1)
  return (
    <div ref={ref} className="ll" data-tone={lesson.tone} data-side={side} aria-hidden="true">
      <div className="ll-head-row">
        <span className="ll-dot" />
        <p className="ll-name" key={lesson.id}>{lesson.name}</p>
        <span className="ll-step">
          {at.frame + 1}/{lesson.frames.length}
        </span>
      </div>
      <div className="ll-stage" key={lesson.id}>
        <div className="ll-art">{lesson.draw(frame.state)}</div>
        <p className="ll-say" key={`${lesson.id}-${at.frame}`}>
          {frame.say}
        </p>
        <div className="ll-eqs">
          {lines.map((f, i) => (
            <p key={`${lesson.id}-${i}`} className="ll-eq" data-latest={i === at.frame || undefined}>
              {f.eq}
            </p>
          ))}
        </div>
      </div>
      <div className="ll-bars">
        {LESSONS.map((l, i) => (
          <span key={l.id} className="ll-seg" data-now={i === at.lesson || undefined}>
            <span style={{ inlineSize: i === at.lesson ? `${((at.frame + 1) / l.frames.length) * 100}%` : '0%' }} />
          </span>
        ))}
      </div>
    </div>
  )
}

/** Narrow screens: one slim strip under the card with the newest line of working. */
export function LessonStrip({ paused = false }: { paused?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const at = useLesson(0, paused, ref)
  const lesson = LESSONS[at.lesson]!
  const frame = lesson.frames[at.frame]!
  return (
    <div ref={ref} className="ll-strip" data-tone={lesson.tone} aria-hidden="true">
      <span className="ll-strip-name">{lesson.name}</span>
      <span className="ll-strip-eq" key={`${lesson.id}-${at.frame}`}>
        {frame.eq}
      </span>
    </div>
  )
}

/** The one Pause for every lesson on the page. */
export function LessonsPause({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="ll-pause" onClick={onToggle} aria-pressed={paused} aria-label={paused ? 'Play the lessons' : 'Pause the lessons'}>
      <Icon icon={paused ? Play : Pause} size={16} />
    </button>
  )
}

export const LESSON_NAMES = LESSONS.map((l) => l.name)
