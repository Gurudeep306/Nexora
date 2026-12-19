/*
  Keeps the shell's account part (settings key `ui_shell`: pins, single-letter
  keys, the level line, do not disturb) on the account, exactly as DockSync
  does for the Dock: load on sign-in, then save changes, debounced 700 ms
  (docs/redesign/02-shell.md §1.5). On the first load it carries the Dock's
  places over once (migrateDock.ts). It also notes this device's recents.
  Nexora Ink only; mounted by AppLayout under the switch.
*/
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { planShellMigration } from './migrateDock'
import { ACCOUNT_SETTING, DEFAULT_ACCOUNT, RECENT_KEY, loadAccount, noteRecent, sanitizeAccount, useShell, writeRecent } from './shellStore'

function local(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function parseJson(raw: string | undefined): unknown {
  try {
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function ShellSync() {
  const { user } = useAuth()
  const { account } = useShell()
  const { pathname, search } = useLocation()
  const username = user?.username ?? null
  const [server, setServer] = useState<{ user: string; value: string } | undefined>()

  useEffect(() => {
    if (!username) {
      loadAccount(DEFAULT_ACCOUNT)
      return
    }
    let cancelled = false
    api
      .get<{ settings?: Record<string, string> }>('/api/settings')
      .then((r) => {
        if (cancelled) return
        const raw = r.settings?.[ACCOUNT_SETTING]
        const plan = planShellMigration({
          shell: raw ?? null,
          serverDock: r.settings?.ui_dock ?? null,
          localDock: local('nexora:dock'),
          dockRecent: local('nexora:dock-recent'),
          shellRecent: local(RECENT_KEY),
        })
        if (plan.recent) writeRecent(plan.recent)
        if (plan.account) {
          // First Ink load for this account: save the carried-over pins once.
          loadAccount(plan.account)
          setServer({ user: username, value: '' })
          return
        }
        const current = sanitizeAccount(parseJson(raw))
        loadAccount(current)
        setServer({ user: username, value: JSON.stringify(current) })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [username])

  useEffect(() => {
    if (!username || server?.user !== username) return
    const value = JSON.stringify(account)
    if (value === server.value) return
    const t = window.setTimeout(() => {
      api
        .post('/api/settings', { [ACCOUNT_SETTING]: value })
        .then(() => setServer({ user: username, value }))
        .catch(() => {})
    }, 700)
    return () => window.clearTimeout(t)
  }, [account, username, server])

  // Recents: the last 10 places that are not an area's own page or a pin.
  useEffect(() => {
    if (username) noteRecent(pathname, search)
  }, [pathname, search, username])

  return null
}
