/*
  GATE sub-navigation: every section in one calm row, no "More" menu (owner's
  choice, 2026-12). The row scrolls sideways where it does not fit, with the
  active link kept in view; arrow keys move between links.
*/
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { GATE_NAV, activeNavId } from './nav'
import { useSite } from '@/context/SiteContext'
import { useGateExam } from './examStore'

function Badge({ n }: { n: number }) {
  if (!n) return null
  return (
    <span className="gnav-badge" aria-hidden="true">
      {n > 99 ? '99+' : n}
    </span>
  )
}

export function GateNav({ reviewDue = 0 }: { reviewDue?: number }) {
  const { pathname } = useLocation()
  // Parts closed in Admin → Site map (e.g. Notes) leave the tabs.
  const { pathOn } = useSite()
  const active = activeNavId(pathname)
  const scroller = useRef<HTMLUListElement>(null)

  // Lessons opens Courses on this exam's own subjects (content/courses/tracks.json).
  const [exam] = useGateExam()
  const items = GATE_NAV.filter((item) => pathOn(item.to)).map((item) =>
    item.id === 'notes' ? { ...item, to: `/courses?view=list&track=${exam === 'DA' ? 'gate-da' : 'gate-cse'}` } : item,
  )

  // Keep the active link visible on narrow screens.
  useEffect(() => {
    const el = scroller.current
    const cur = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (el && cur) {
      const left = cur.offsetLeft - el.clientWidth / 2 + cur.clientWidth / 2
      el.scrollTo({ left: Math.max(0, left), behavior: 'instant' as ScrollBehavior })
    }
  }, [active])

  // Fade the edge that has more tabs past it, so a phone shows the row scrolls.
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const update = () => {
      const left = el.scrollLeft > 2
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
      const fade = left && right ? 'both' : left ? 'left' : right ? 'right' : ''
      if (fade) el.dataset.fade = fade
      else delete el.dataset.fade
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [])

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    const links = [...(scroller.current?.querySelectorAll<HTMLElement>('a') ?? [])]
    const i = links.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    e.preventDefault()
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + links.length) % links.length
    links[next]?.focus()
  }

  return (
    <nav aria-label="GATE sections">
      <ul ref={scroller} onKeyDown={onKey} className="gnav-row">
        {items.map((item) => {
          const on = item.id === active
          return (
            <li key={item.id} className="shrink-0">
              <Link to={item.to} aria-current={on ? 'page' : undefined} title={item.hint} className="gnav-tab">
                {item.label}
                {item.id === 'review' && <Badge n={reviewDue} />}
                {item.id === 'review' && reviewDue > 0 && <span className="sr-only"> ({reviewDue} due)</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
