/*
  The "you are here" marker that glides (Fluent 2's navigation indicator, the
  short pill that slides from the old item to the new one, here in the area's
  colour and ending in the vermilion stop of the NexoraGuru mark). One element
  for the whole list, so a move is one transform, never a layout. It follows
  the item with aria-current="page" inside the sidebar's scrolling middle: an
  area row, or a page under it (then it sits on the guide line). Footer items
  keep their own still pen line. Instant under reduced motion and for keyboard
  toggles (data-shell-instant), as every shell move is.
*/
import { useEffect, useState, type RefObject } from 'react'

interface Spot {
  x: number
  y: number
  h: number
  area: string | null
  /** False for the first placement (it appears where it is), true once it has a place to glide from. */
  moving: boolean
}

export function SidebarGlide({ scrollRef, rail }: { scrollRef: RefObject<HTMLDivElement | null>; rail: boolean }) {
  const [spot, setSpot] = useState<Spot | null>(null)

  // A passive effect: the scrolling middle is this component's parent, whose ref is attached after a child's layout effects run.
  useEffect(() => {
    const scroll = scrollRef.current
    if (!scroll) return
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const el = scroll.querySelector<HTMLElement>(':is(.sb-item, .sb-sub-item)[aria-current="page"]')
        if (!el || !el.offsetParent) {
          setSpot(null)
          return
        }
        const box = scroll.getBoundingClientRect()
        const r = el.getBoundingClientRect()
        const sub = el.classList.contains('sb-sub-item')
        const line = sub ? el.closest('.sb-sub')?.getBoundingClientRect() : null
        const h = sub ? 14 : 18
        setSpot((prev) => ({
          moving: !!prev,
          x: line ? line.left - box.left - 1 : r.left - box.left - 6,
          y: r.top - box.top + scroll.scrollTop + (r.height - h) / 2,
          h,
          area: el.closest<HTMLElement>('[data-area]')?.dataset.area ?? null,
        }))
      })
    }
    measure()
    const mo = new MutationObserver(measure)
    mo.observe(scroll, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'data-panel-open'] })
    const ro = new ResizeObserver(measure)
    ro.observe(scroll)
    for (const child of Array.from(scroll.children)) ro.observe(child)
    return () => {
      cancelAnimationFrame(frame)
      mo.disconnect()
      ro.disconnect()
    }
  }, [scrollRef, rail])

  if (!spot) return null
  return (
    <span
      className="sb-glide"
      aria-hidden="true"
      data-area={spot.area ?? undefined}
      data-moving={spot.moving || undefined}
      style={{ transform: `translate(${spot.x}px, ${spot.y}px)`, blockSize: `${spot.h}px` }}
    />
  )
}
