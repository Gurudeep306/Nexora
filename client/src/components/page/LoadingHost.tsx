/*
  The top line and the loading screen, once for the whole site (App.tsx Root;
  docs/ui/loading.md).

  - 120 ms into a wait the line along the top starts, and it runs for as long as
    the wait really lasts.
  - 400 ms into opening a page the loading screen covers the old page (the
    sidebar and the top bar stay usable). While a page that has arrived waits
    for all its data, the same picture floats over its skeleton.
  - The moment the page is ready both let go: neither is ever held on screen.
*/
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { crumbs } from '@/components/shell/nav'
import { pageShown, readWaits, subscribeWaits, trickle } from '@/lib/pageWait'
import { LoadingMark } from './Loading'

const LINE_MS = 120
const SCREEN_MS = 400
/** A wait that starts this soon after the last one is the same wait to the person watching. */
const SAME_WAIT_MS = 300

export function LoadingHost() {
  const { key } = useLocation()
  useLayoutEffect(() => pageShown(key), [key])
  const { opening, parts, page } = useSyncExternalStore(subscribeWaits, readWaits, readWaits)
  return (
    <>
      <TopLine on={opening !== null || parts > 0} />
      <Screen on={opening !== null || page !== null} cover={opening !== null} label={opening !== null ? openingLabel(opening) : (page ?? 'Loading')} />
    </>
  )
}

function openingLabel(path: string): string {
  const [pathname, search] = path.split('?')
  const name = crumbs(pathname, search).at(-1)?.label
  return name && name !== 'NexoraGuru' && name.length <= 32 ? `Opening ${name}` : 'Opening the page'
}

function TopLine({ on }: { on: boolean }) {
  const line = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = line.current
    if (!el || !on) return
    let at = 0.08
    let tick = 0
    const start = window.setTimeout(() => {
      el.dataset.on = ''
      el.style.transform = `scaleX(${at})`
      tick = window.setInterval(() => {
        at = trickle(at)
        el.style.transform = `scaleX(${at})`
      }, 250)
    }, LINE_MS)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(tick)
      if (!('on' in el.dataset)) return
      // Full, then gone; back to the start once it cannot be seen.
      el.style.transform = 'scaleX(1)'
      delete el.dataset.on
    }
  }, [on])
  const reset = () => {
    const el = line.current
    if (el && !('on' in el.dataset)) el.style.transform = 'scaleX(0)'
  }
  return <div ref={line} className="ld-top" aria-hidden="true" onTransitionEnd={(e) => e.propertyName === 'opacity' && reset()} />
}

function Screen({ on, cover, label }: { on: boolean; cover: boolean; label: string }) {
  const [shown, setShown] = useState(false)
  const endedAt = useRef(-Infinity)
  useEffect(() => {
    if (!on) return
    const wait = performance.now() - endedAt.current < SAME_WAIT_MS ? 0 : SCREEN_MS
    const id = window.setTimeout(() => setShown(true), wait)
    return () => {
      window.clearTimeout(id)
      setShown((was) => {
        if (was) endedAt.current = performance.now()
        return false
      })
    }
  }, [on])

  // The page's column: the sidebar and the bars stay in reach.
  const [box, setBox] = useState({ left: 0, width: 0, framed: false })
  useLayoutEffect(() => {
    if (!shown) return
    const main = document.querySelector<HTMLElement>('#main-content, main')
    const measure = () => {
      const r = main?.getBoundingClientRect()
      setBox({ left: r?.left ?? 0, width: r?.width || window.innerWidth, framed: main?.id === 'main-content' })
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(main ?? document.documentElement)
    return () => watch.disconnect()
  }, [shown, cover])

  if (!shown || !on) return null
  return (
    <div className="ld-screen" data-cover={cover || undefined} data-framed={box.framed || undefined} style={{ left: box.left, width: box.width }}>
      <div className="ld-card">
        <LoadingMark label={label} />
      </div>
    </div>
  )
}
