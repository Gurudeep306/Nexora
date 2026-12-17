import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useTheme, type Appearance } from '@/context/ThemeContext'
import { inkLookFromAccount, lookAccountValue as stored, LOOK_V7_KEY, sanitizeLook } from '@/theme/look'

/** This device's saved Look v7, if any. */
function localInk(): string | null {
  try {
    return localStorage.getItem(LOOK_V7_KEY)
  } catch {
    return null
  }
}

const KEY = 'ui_look'
/** Fired after each save to the account: `detail.ok` says whether it reached it (Appearance shows "Saved"). */
export const LOOK_SYNCED_EVENT = 'nexora:look-synced'

/**
 * Keeps the look on the account, not just in this browser.
 *
 * On sign-in it loads the saved look (per user — /api/settings is scoped to
 * the session) and applies it; after that, any change is written back,
 * debounced so browsing themes does not spam the server. If the
 * account has no saved look yet, whatever this browser shows becomes it.
 * Renders nothing.
 */
export function LookSync() {
  const { user } = useAuth()
  const { look, appearance, applyLook, setAppearance, inkLook, setInkLook } = useTheme()
  const username = user?.username ?? null
  // What the server holds for this user: undefined = not loaded yet.
  const [server, setServer] = useState<{ user: string; value: string } | undefined>()
  // Bumped 15 s after a failed save, so the look reaches the account without another change.
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!username) return
    let cancelled = false
    api
      .get<{ settings?: Record<string, string> }>('/api/settings')
      .then((r) => {
        if (cancelled) return
        const raw = r.settings?.[KEY]
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as Record<string, unknown>
            const next = sanitizeLook(parsed)
            const a = parsed.appearance
            const nextAppearance: Appearance = a === 'light' || a === 'dark' ? a : 'dark'
            const ink = inkLookFromAccount(parsed, localInk())
            applyLook(next)
            setAppearance(nextAppearance)
            setInkLook(ink)
            setServer({ user: username, value: stored(next, nextAppearance, ink) })
            return
          } catch {
            /* unreadable — treat as absent and overwrite it below */
          }
        }
        setServer({ user: username, value: '' })
      })
      .catch(() => {
        /* offline or signed out mid-flight; the local look still applies */
      })
    return () => {
      cancelled = true
    }
    // applyLook/setAppearance/setInkLook are stable callbacks; load once per user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username])

  useEffect(() => {
    if (!username || server?.user !== username) return
    const value = stored(look, appearance, inkLook)
    if (value === server.value) return
    let again = 0
    const t = window.setTimeout(() => {
      api
        .post('/api/settings', { [KEY]: value })
        .then(() => {
          setServer({ user: username, value })
          window.dispatchEvent(new CustomEvent(LOOK_SYNCED_EVENT, { detail: { ok: true } }))
        })
        .catch(() => {
          window.dispatchEvent(new CustomEvent(LOOK_SYNCED_EVENT, { detail: { ok: false } }))
          again = window.setTimeout(() => setRetry((n) => n + 1), 15_000)
        })
    }, 700)
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(again)
    }
  }, [look, appearance, inkLook, username, server, retry])

  return null
}
