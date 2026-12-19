/*
  The landing's one moving part: a real lesson, binary search on eight sorted
  numbers, step by step, each step saying what changed (research note
  docs/redesign/polish/research/landing-signin.md). Plain SVG-free markup and
  CSS transitions, so the landing chunk stays small. It plays through once when
  it first comes into view, pauses while off screen, and never plays by itself
  under reduced motion. Play, Back and Next work by keyboard; the step's
  sentence is announced only when the visitor drives it.
*/
import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/icon/Icon'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from '@/components/icon/lucide'

const A = [3, 8, 12, 17, 23, 31, 42, 56]
const TARGET = 42

type Step = { low: number; high: number; mid: number | null; found?: boolean; say: string }

/** The trace, worked out from the array (not typed), so it is always right. */
export function trace(a: number[], target: number): Step[] {
  const steps: Step[] = [{ low: 0, high: a.length - 1, mid: null, say: `Find ${target}. Look at the middle, not every number.` }]
  let low = 0
  let high = a.length - 1
  let looks = 0
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    looks++
    if (a[mid] === target) {
      steps.push({ low, high, mid, found: true, say: `a[${mid}] = ${a[mid]}. Found in ${looks} looks, not ${mid + 1}.` })
      return steps
    }
    const less = a[mid] < target
    steps.push({ low, high, mid, say: `mid = ${mid}. a[${mid}] = ${a[mid]} is ${less ? 'less' : 'more'} than ${target}.` })
    if (less) low = mid + 1
    else high = mid - 1
    steps.push({ low, high, mid: null, say: less ? `So ${target} is to the right: low = ${low}.` : `So ${target} is to the left: high = ${high}.` })
  }
  steps.push({ low, high, mid: null, say: `${target} is not in the list.` })
  return steps
}

const STEPS = trace(A, TARGET)
const TICK = 1500

function reduced() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export default function LessonDemo() {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [driven, setDriven] = useState(false)
  const [visible, setVisible] = useState(false)
  const started = useRef(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting && !started.current) {
        started.current = true
        if (!reduced()) setPlaying(true)
      }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !visible) return
    if (i >= STEPS.length - 1) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setI((n) => n + 1), TICK)
    return () => window.clearTimeout(t)
  }, [playing, visible, i])

  const go = useCallback((n: number) => {
    setDriven(true)
    setPlaying(false)
    setI(Math.max(0, Math.min(STEPS.length - 1, n)))
  }, [])

  const toggle = () => {
    setDriven(true)
    if (playing) return setPlaying(false)
    if (i >= STEPS.length - 1) setI(0)
    setPlaying(true)
  }

  const s = STEPS[i]
  const end = i === STEPS.length - 1
  const state = (k: number) => {
    if (s.found && k === s.mid) return 'found'
    if (k === s.mid) return 'mid'
    if (k < s.low || k > s.high) return 'out'
    return 'in'
  }

  return (
    <div ref={root} className="ld" role="group" aria-roledescription="lesson" aria-label="Binary search, step by step">
      <div className="ld-head">
        <span className="ld-kicker">Lesson · Binary search</span>
        <span className="ld-count" aria-hidden="true">
          {i + 1}/{STEPS.length}
        </span>
      </div>
      <div className="ld-stage" style={{ ['--n' as string]: A.length }}>
        <ol className="ld-cells" aria-label={`Sorted list: ${A.join(', ')}`}>
          {A.map((v, k) => (
            <li key={k} className="ld-cell" data-s={state(k)}>
              <span className="ld-v">{v}</span>
              <span className="ld-k" aria-hidden="true">
                {k}
              </span>
            </li>
          ))}
        </ol>
        <div className="ld-ptrs" aria-hidden="true">
          <span className="ld-ptr" data-p="low" style={{ ['--at' as string]: Math.min(s.low, A.length - 1) }}>
            low
          </span>
          <span className="ld-ptr" data-p="mid" data-on={s.mid !== null || undefined} style={{ ['--at' as string]: s.mid ?? s.low }}>
            mid
          </span>
          <span className="ld-ptr" data-p="high" style={{ ['--at' as string]: Math.max(s.high, 0) }}>
            high
          </span>
        </div>
      </div>
      <p className="ld-say" aria-live={driven ? 'polite' : 'off'}>
        {s.say}
      </p>
      <dl className="ld-vars">
        <div>
          <dt>low</dt>
          <dd>{s.low}</dd>
        </div>
        <div>
          <dt>mid</dt>
          <dd>{s.mid ?? '–'}</dd>
        </div>
        <div>
          <dt>high</dt>
          <dd>{s.high}</dd>
        </div>
        <div>
          <dt>target</dt>
          <dd>{TARGET}</dd>
        </div>
      </dl>
      <div className="ld-ctl">
        <button type="button" className="ld-btn" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step">
          <Icon icon={ChevronLeft} size={16} />
        </button>
        <button type="button" className="ld-btn ld-play" onClick={toggle} aria-label={playing ? 'Pause' : end ? 'Play again' : 'Play'}>
          <Icon icon={playing ? Pause : end ? RotateCcw : Play} size={16} />
          <span aria-hidden="true">{playing ? 'Pause' : end ? 'Again' : 'Play'}</span>
        </button>
        <button type="button" className="ld-btn" onClick={() => go(i + 1)} disabled={end} aria-label="Next step">
          <Icon icon={ChevronRight} size={16} />
        </button>
        <span className="ld-bar" aria-hidden="true">
          <span style={{ inlineSize: `${((i + 1) / STEPS.length) * 100}%` }} />
        </span>
      </div>
    </div>
  )
}
