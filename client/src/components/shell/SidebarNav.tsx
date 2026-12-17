/*
  The eight areas in their groups (docs/redesign/02-shell.md §1.4, §3), read
  from nav.ts so the sidebar, rail, You sheet and ⌘K never disagree. Areas an
  admin switched off are not shown (never a disabled item). Counts: unread
  messages on Community; a dot on GATE when review cards are due today
  (owner's yes, OWNER-REVIEW 15).
*/
import { useEffect, useId, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useSocket } from '@/lib/socket'
import { useChatUnread } from '@/components/social/useChatUnread'
import { api } from '@/lib/api'
import { featureForPath } from '@/lib/site'
import { AREAS, areaOf, type Area, type NavGroup } from './nav'
import { cleanSearch, useShell } from './shellStore'
import { SidebarItem } from './SidebarItem'

const GROUPS: NavGroup[] = ['none', 'Learn', 'People', 'You']

/** Review cards due today, refreshed when the tab comes back. */
function useReviewDue(enabled: boolean): number {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!enabled) return
    let live = true
    const load = () =>
      api
        .get<{ dueCount?: number }>('/api/gate/me/review?limit=1')
        .then((r) => live && setN(Number(r.dueCount) || 0))
        .catch(() => {})
    load()
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [enabled])
  return n
}

function Group({ group, areas, rail, current, owner, extras, onNavigate }: { group: NavGroup; areas: Area[]; rail: boolean; current: string | null; owner: string | null; extras: Record<string, { count?: number; dot?: string }>; onNavigate?: () => void }) {
  const id = useId()
  if (!areas.length) return null
  return (
    <div className="sb-group" data-group={group}>
      {group !== 'none' && (rail ? <div className="sb-rule" role="presentation" /> : <div id={id} className="sb-group-label">{group}</div>)}
      <ul className="sb-list" aria-labelledby={group !== 'none' && !rail ? id : undefined}>
        {areas.map((a) => (
          <SidebarItem
            key={a.id}
            kind="area"
            to={a.to}
            label={a.label}
            icon={a.icon}
            go={a.go}
            rail={rail}
            current={current === a.id}
            owner={owner === a.id && current !== a.id}
            count={extras[a.id]?.count}
            dot={extras[a.id]?.dot}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </div>
  )
}

export function SidebarNav({ rail, onNavigate }: { rail: boolean; onNavigate?: () => void }) {
  const { pathname, search } = useLocation()
  const { user } = useAuth()
  const { pathOn, featureOn } = useSite()
  const socket = useSocket()
  const unread = useChatUnread(user?.username ?? '', socket)
  const gateOn = pathOn('/gate')
  const due = useReviewDue(!!user && gateOn)
  const { account } = useShell()
  // A pin for this exact page takes the here line; its area keeps only the fill (one stop per sidebar).
  const pinnedHere = account.pins.some((p) => p.to === `${pathname}${cleanSearch(search)}`)
  const owner = areaOf(pathname, search, { username: user?.username })?.id ?? null
  const current = pinnedHere ? null : owner
  const shown = AREAS.filter((a) => pathOn(a.to) && featureOn(featureForPath(a.to)))
  const extras: Record<string, { count?: number; dot?: string }> = {
    community: { count: unread },
    gate: due > 0 ? { dot: `${due} review ${due === 1 ? 'card' : 'cards'} due today` } : {},
  }
  return (
    <>
      {GROUPS.map((g) => (
        <Group key={g} group={g} areas={shown.filter((a) => a.group === g)} rail={rail} current={current} owner={owner} extras={extras} onNavigate={onNavigate} />
      ))}
    </>
  )
}
