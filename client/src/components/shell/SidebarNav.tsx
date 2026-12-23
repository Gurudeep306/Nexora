/*
  The eight areas in their groups (docs/redesign/02-shell.md §1.4, §3), read
  from nav.ts so the sidebar, rail, You sheet and ⌘K never disagree. Areas an
  admin switched off are not shown (never a disabled item). Counts: unread
  messages on Community; review cards due today on GATE (owner's yes,
  OWNER-REVIEW 15); rooms live now on Live, with a beating dot
  (or a quiet dot each, when the person chose dots in Customize sidebar).
  Each area with pages of its own folds them open under it (open on the area
  you are in; a fold you set by hand is remembered per device), drawn on a
  guide line like shadcn/ui's SidebarMenuSub (MIT). The page you are on is the
  one marked; its area keeps only the tint. Areas the person hid wait under
  "More" at the end of the list.
*/
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useSocket } from '@/lib/socket'
import { useChatUnread } from '@/components/social/useChatUnread'
import { api } from '@/lib/api'
import { featureForPath } from '@/lib/site'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Icon } from '@/components/icon/Icon'
import { Ellipsis } from '@/components/icon/lucide'
import { prefetchIntent } from '@/lib/prefetchIntent'
import { areaHue } from '@/components/ink/areas'
import { AREAS, AREA_PAGES, areaOf, subPageOf, type Area, type AreaId, type NavGroup, type SubPage } from './nav'
import { openCustomize } from './customize'
import { cleanSearch, setAccount, setDevice, useShell } from './shellStore'
import { SidebarItem } from './SidebarItem'

const GROUPS: NavGroup[] = ['none', 'Learn', 'People', 'You']
type Extra = { count?: number; countLabel?: string; live?: boolean; dot?: string }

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

/** Rooms live right now (Live's count), refreshed when the tab comes back and every two minutes while it is shown. */
function useLiveNow(enabled: boolean): number {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!enabled) return
    let live = true
    const load = () =>
      document.visibilityState === 'visible' &&
      api
        .get<{ live?: unknown[] }>('/api/live/rooms')
        .then((r) => live && setN(Array.isArray(r.live) ? r.live.length : 0))
        .catch(() => {})
    load()
    const t = window.setInterval(load, 120_000)
    const onVisible = () => load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      live = false
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [enabled])
  return n
}

/** An area's pages: the guide-line list under the row, or the rail flyout's list. */
function SubList({ id, area, pages, lit, onNavigate, flyout }: { id?: string; area: string; pages: SubPage[]; lit: string | null; onNavigate?: () => void; flyout?: boolean }) {
  return (
    <ul id={id} className={flyout ? 'sb-flyout-list' : 'sb-sub'} data-area={areaHue(area)}>
      {pages.map((p) => (
        <li key={p.id}>
          <Link to={p.to} className="sb-sub-item" aria-current={lit === p.id ? 'page' : undefined} onClick={onNavigate} {...prefetchIntent(p.to)}>
            <span className="sb-label">{p.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Group({ group, areas, rail, current, owner, lit, extras, nested, onNavigate }: { group: NavGroup; areas: Area[]; rail: boolean; current: string | null; owner: string | null; lit: string | null; extras: Record<string, Extra>; nested: boolean; onNavigate?: () => void }) {
  const id = useId()
  const { device } = useShell()
  const { pathOn } = useSite()
  if (!areas.length) return null
  return (
    <div className="sb-group" data-group={group}>
      {group !== 'none' && (rail ? <div className="sb-rule" role="presentation" /> : <div id={id} className="sb-group-label">{group}</div>)}
      <ul className="sb-list" aria-labelledby={group !== 'none' && !rail ? id : undefined}>
        {areas.map((a) => {
          const pages = nested ? (AREA_PAGES[a.id] ?? []).filter((p) => pathOn(p.to.split('?')[0])) : []
          const here = owner === a.id
          // The page you are on is marked only while the area itself is the lit item (a pin for this page takes it otherwise).
          const subLit = here && current === a.id ? lit : null
          const open = device.areasOpen[a.id] ?? here
          const listId = `${id}-${a.id}`
          return (
            <SidebarItem
              key={a.id}
              kind="area"
              to={a.to}
              label={a.label}
              icon={a.icon}
              go={a.go}
              rail={rail}
              current={current === a.id && !(subLit && open && !rail)}
              owner={here && (current !== a.id || !!(subLit && open && !rail))}
              count={extras[a.id]?.count}
              countLabel={extras[a.id]?.countLabel}
              live={extras[a.id]?.live}
              dot={extras[a.id]?.dot}
              hideId={a.id === 'home' ? undefined : a.id}
              fold={pages.length ? { open, controls: listId, onToggle: () => setDevice({ areasOpen: { ...device.areasOpen, [a.id]: !open } }) } : undefined}
              sub={pages.length && open ? <SubList id={listId} area={a.to} pages={pages} lit={subLit} onNavigate={onNavigate} /> : undefined}
              flyout={pages.length ? <SubList area={a.to} pages={pages} lit={subLit} onNavigate={onNavigate} flyout /> : undefined}
              onNavigate={onNavigate}
            />
          )
        })}
      </ul>
    </div>
  )
}

/** Areas taken out of the sidebar, one click away under "More", with the way back. */
function MoreRow({ areas, rail, owner, onNavigate }: { areas: Area[]; rail: boolean; owner: string | null; onNavigate?: () => void }) {
  if (!areas.length) return null
  const inside = areas.some((a) => a.id === owner)
  const trigger = (
    <DropdownMenuTrigger className="sb-item" data-kind="more" data-owner={inside || undefined} aria-label={rail ? 'More places' : undefined}>
      <span className="sb-tile" aria-hidden="true">
        <Icon icon={Ellipsis} size={16} />
      </span>
      {!rail && <span className="sb-label">More</span>}
    </DropdownMenuTrigger>
  )
  return (
    <div className="sb-group" data-group="more">
      <ul className="sb-list" aria-label="More places">
        <li className="sb-li">
          <DropdownMenu>
            {rail ? (
              <Tooltip>
                <TooltipTrigger render={trigger} />
                <TooltipContent side="right">More</TooltipContent>
              </Tooltip>
            ) : (
              trigger
            )}
            <DropdownMenuContent side={rail ? 'right' : 'bottom'} align="start" className="sb-more-menu">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Hidden from the sidebar</DropdownMenuLabel>
                {areas.map((a) => (
                  <DropdownMenuItem key={a.id} render={<Link to={a.to} onClick={onNavigate} />}>
                    <Icon line={a.icon} size={16} />
                    {a.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setAccount({ hiddenAreas: [] })}>Show all in the sidebar</DropdownMenuItem>
              <DropdownMenuItem onClick={openCustomize}>Customize sidebar…</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
      </ul>
    </div>
  )
}

export function SidebarNav({ rail, nested = true, onNavigate }: { rail: boolean; nested?: boolean; onNavigate?: () => void }) {
  const { pathname, search } = useLocation()
  const { user } = useAuth()
  const { pathOn, featureOn } = useSite()
  const socket = useSocket()
  const unread = useChatUnread(user?.username ?? '', socket)
  const gateOn = pathOn('/gate')
  const due = useReviewDue(!!user && gateOn)
  const liveNow = useLiveNow(!!user && pathOn('/live'))
  const { account } = useShell()
  // A pin for this exact page takes the here line; its area keeps only the fill (one stop per sidebar).
  const pinnedHere = account.pins.some((p) => p.to === `${pathname}${cleanSearch(search)}`)
  const owner = areaOf(pathname, search, { username: user?.username })?.id ?? null
  const current = pinnedHere ? null : owner
  const lit = owner ? (subPageOf(owner as AreaId, pathname, search)?.id ?? null) : null
  const allowed = AREAS.filter((a) => pathOn(a.to) && featureOn(featureForPath(a.to)))
  const hidden = new Set<string>(account.hiddenAreas)
  const shown = allowed.filter((a) => !hidden.has(a.id))
  const tucked = allowed.filter((a) => hidden.has(a.id))
  const asDot = account.badges === 'dot'
  const badge = (count: number, label: string, live?: boolean): Extra => (count <= 0 ? {} : asDot ? { dot: label } : { count, countLabel: label, live })
  const extras: Record<string, Extra> = {
    community: badge(unread, `${unread} unread`),
    gate: badge(due, `${due} review ${due === 1 ? 'card' : 'cards'} due today`),
    live: badge(liveNow, `${liveNow} ${liveNow === 1 ? 'room' : 'rooms'} live now`, true),
  }
  return (
    <>
      {GROUPS.map((g) => (
        <Group key={g} group={g} areas={shown.filter((a) => a.group === g)} rail={rail} current={current} owner={owner} lit={lit} extras={extras} nested={nested} onNavigate={onNavigate} />
      ))}
      <MoreRow areas={tucked} rail={rail} owner={owner} onNavigate={onNavigate} />
    </>
  )
}
