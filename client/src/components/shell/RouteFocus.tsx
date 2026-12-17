/*
  After a new page opens, focus its h1 and announce it (docs/redesign/02-shell.md
  §21.4; rules in lib/routeFocus.ts). Nexora Ink only: members on the old look
  keep today's behaviour until the flip.
*/
import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { announce } from '@/lib/announce'
import { FOCUS_WAIT_MS, focusTakenByPage, wantsFocus } from '@/lib/routeFocus'

function findHeading(): HTMLElement | null {
  return (document.querySelector('#main-content h1') ?? document.querySelector('main h1')) as HTMLElement | null
}

export function RouteFocus() {
  const location = useLocation()
  const action = useNavigationType()
  const waiting = useRef(false)

  useEffect(() => {
    waiting.current = wantsFocus(action, waiting.current)
    if (!waiting.current) return
    let done = false
    let observer: MutationObserver | null = null
    const detach = () => {
      done = true
      observer?.disconnect()
      window.clearTimeout(timer)
      window.removeEventListener('pointerdown', stop, true)
      window.removeEventListener('keydown', stop, true)
    }
    // Finished, timed out or the person acted: stop waiting for good.
    const stop = () => {
      waiting.current = false
      detach()
    }
    const tryFocus = () => {
      if (done) return
      const h1 = findHeading()
      if (!h1) return
      const active = document.activeElement as HTMLElement | null
      if (!focusTakenByPage(active)) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
        h1.focus({ preventScroll: true })
      }
      announce(h1.textContent || document.title)
      stop()
    }
    const timer = window.setTimeout(stop, FOCUS_WAIT_MS)
    // The person acting first wins: a click or a key stops the wait.
    window.addEventListener('pointerdown', stop, true)
    window.addEventListener('keydown', stop, true)
    tryFocus()
    if (!done) {
      observer = new MutationObserver(tryFocus)
      observer.observe(document.getElementById('main-content') ?? document.body, { childList: true, subtree: true })
    }
    // A redirect right after (REPLACE) takes the wait over, so only detach here.
    return detach
  }, [location.key, action])

  return null
}
