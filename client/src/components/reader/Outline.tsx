import { useLayoutEffect, useRef, useState } from 'react'
import { PanelRightClose } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { OutlineItem } from './outlineSpy'

/**
 * "On this page": the lesson's headings, with a clay tick that slides to the
 * section being read (the scroll spy's `active` id).
 */
export function Outline({
  items,
  active,
  onFold,
  labels = { head: 'On this page', fold: 'Fold On this page' },
}: {
  items: OutlineItem[]
  active: string | null
  onFold?: () => void
  /** the words shown, for pages in another language (the Engineering course's own messages) */
  labels?: { head: string; fold: string }
}) {
  const list = useRef<HTMLOListElement>(null)

  // Where each link sits, read when the list is laid out (a ResizeObserver
  // reports after layout), so moving the tick never forces the long lesson
  // beside it to be laid out again.
  const [spots, setSpots] = useState<Map<string, { top: number; height: number }>>(() => new Map())
  useLayoutEffect(() => {
    const ol = list.current
    if (!ol || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      const m = new Map<string, { top: number; height: number }>()
      ol.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => m.set(decodeURIComponent(a.hash.slice(1)), { top: a.offsetTop, height: a.offsetHeight }))
      setSpots(m)
    })
    ro.observe(ol)
    return () => ro.disconnect()
  }, [items])
  const tick = active ? (spots.get(active) ?? null) : null

  if (items.length < 2) return null
  return (
    <>
      <div className="nr-toc-top">
        <p className="nr-toc-head">{labels.head}</p>
        {onFold && (
          <button type="button" className="nr-icon" onClick={onFold} aria-label={labels.fold} title={`${labels.fold}  ]`}>
            <PanelRightClose className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="nr-toc-wrap">
        {tick && <span className="nr-toc-tick" aria-hidden="true" style={{ transform: `translateY(${tick.top}px)`, height: tick.height }} />}
        <ol ref={list} className="nr-toc-list">
        {items.map((h) => (
          <li key={h.id} className={cn(h.level === 3 && 'is-sub')}>
            <a href={`#${h.id}`} className={cn(active === h.id && 'is-active')} aria-current={active === h.id ? 'location' : undefined}>
              {h.text}
            </a>
          </li>
        ))}
        </ol>
      </div>
    </>
  )
}
