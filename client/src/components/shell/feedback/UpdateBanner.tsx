/*
  Update available (docs/redesign/02-shell.md §17): when a new version is
  deployed, an open tab offers to move to it at a good moment, never by
  surprise. It checks /version.json (served with no-store) when the window
  gains focus and every 15 minutes while visible; when the build differs, a
  small card sits bottom-left (not a toast, so it never stacks with Undo).
  "Later" hides it for 2 hours. It never shows during a test or a live call.
  "Reload" keeps your place on the page.
*/
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { useActiveCall } from '@/live/activeCall'
import { focusMode } from '../nav'

const EVERY_MS = 15 * 60_000
const LATER_MS = 2 * 3600_000
const LATER_KEY = 'nexora:update-later'
const SCROLL_KEY = 'nexora:update-scroll'

/** True when the server has a different build than this tab. */
export function useUpdate(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (typeof __BUILD_ID__ !== 'string' || import.meta.env.DEV) return
    let live = true
    const check = () => {
      if (document.visibilityState !== 'visible' || navigator.onLine === false) return
      fetch('/version.json', { cache: 'no-store', credentials: 'omit' })
        .then((r) => (r.ok ? r.json() : null))
        .then((v: { build?: string } | null) => {
          if (live && v?.build && v.build !== __BUILD_ID__) setReady(true)
        })
        .catch(() => {})
    }
    check()
    const t = setInterval(check, EVERY_MS)
    window.addEventListener('focus', check)
    return () => {
      live = false
      clearInterval(t)
      window.removeEventListener('focus', check)
    }
  }, [])
  return ready
}

function laterUntil(): number {
  try {
    return Number(localStorage.getItem(LATER_KEY)) || 0
  } catch {
    return 0
  }
}

export function reloadToUpdate() {
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ path: location.pathname + location.search, y: window.scrollY }))
  } catch {
    /* the reload still happens */
  }
  location.reload()
}

/** After a reload to update, come back to the same place on the page. */
function useRestoreScroll() {
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SCROLL_KEY)
      if (!raw) return
      sessionStorage.removeItem(SCROLL_KEY)
      const { path, y } = JSON.parse(raw) as { path: string; y: number }
      if (path === location.pathname + location.search) requestAnimationFrame(() => window.scrollTo(0, y))
    } catch {
      /* nothing to restore */
    }
  }, [])
}

export function UpdateBanner() {
  const ready = useUpdate()
  const { pathname } = useLocation()
  const call = useActiveCall()
  const [hiddenUntil, setHiddenUntil] = useState(laterUntil)
  useRestoreScroll()
  if (!ready || Date.now() < hiddenUntil || focusMode(pathname) === 'exam' || call) return null
  return (
    <div className="ub" role="status">
      <p className="ub-text">A new version of NexoraGuru is ready.</p>
      <div className="ub-actions">
        <Button size="sm" onClick={reloadToUpdate}>
          Reload
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            const until = Date.now() + LATER_MS
            try {
              localStorage.setItem(LATER_KEY, String(until))
            } catch {
              /* hidden for this visit */
            }
            setHiddenUntil(until)
          }}
        >
          Later
        </Button>
      </div>
    </div>
  )
}
