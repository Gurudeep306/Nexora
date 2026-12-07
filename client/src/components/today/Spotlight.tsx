/*
  Home's animation spotlight (owner's ask, 2026-12: a round robin of animations,
  not the same picture every visit). Real lesson animations take turns: DSA
  chapters and the written subjects' own lessons, starting somewhere new each
  visit, moving on by themselves every few seconds. It holds while hovered or
  focused, stays put under reduced motion, and has dots to step by hand.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { DSA_TOPICS } from '@/learn/content/dsa/syllabus'
import { useCourseTree } from '@/components/courses/tree'
import { LiveFigure } from './LiveFigure'
import type { Continue } from './today-data'

const EVERY_MS = 14_000

export function Spotlight({ visit }: { visit: number }) {
  const tree = useCourseTree()
  const items = useMemo<Continue[]>(() => {
    const dsa: Continue[] = DSA_TOPICS.filter((t) => t.load).map((t) => ({ subject: 'Data Structures & Algorithms', title: t.title, to: `/courses/dsa/${t.id}`, figure: 'search' }))
    const written: Continue[] = (tree.data?.subjects ?? [])
      .filter((s) => s.id !== 'dsa')
      .flatMap((s) => {
        const first = s.chapters.flatMap((c) => c.lessons).find((l) => /^\/courses\/[^/]+\/(?!skill)[^/?#]+$/.test(l.href))
        return first ? [{ subject: s.name, title: first.title, to: first.href, figure: 'none' as const }] : []
      })
    // Interleave the two kinds so the turns alternate.
    const out: Continue[] = []
    for (let i = 0; i < Math.max(dsa.length, written.length); i++) {
      if (dsa[i]) out.push(dsa[i]!)
      if (written[i]) out.push(written[i]!)
    }
    return out
  }, [tree.data])
  const n = items.length
  const [at, setAt] = useState(visit)
  const [hold, setHold] = useState(false)
  const still = useReducedMotion()
  useEffect(() => {
    if (n < 2 || hold || still) return
    const t = setTimeout(() => setAt((x) => x + 1), EVERY_MS)
    return () => clearTimeout(t)
  }, [at, n, hold, still])
  if (!n) return null
  const i = ((at % n) + n) % n
  const item = items[i]!
  const dots = Math.min(n, 6)
  return (
    <div className="hb-spot" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="hb-spot-head">
        <span className="min-w-0">
          <span className="hb-kicker block">Animation of the moment · {item.subject}</span>
          <Link to={item.to} className="hb-spot-title">
            {item.title} <ArrowRight className="inline size-3.5" aria-hidden="true" />
          </Link>
        </span>
        <span className="hb-spot-dots" role="group" aria-label="Choose an animation">
          {Array.from({ length: dots }, (_, k) => {
            const j = (i - (i % dots) + k) % n
            return <button key={k} type="button" className="hb-spot-dot" aria-current={j === i ? 'true' : undefined} aria-label={`Show ${items[j]!.title}`} onClick={() => setAt(j)} />
          })}
        </span>
      </div>
      <div key={item.to} className="nx-rise">
        <LiveFigure item={item} />
      </div>
    </div>
  )
}
