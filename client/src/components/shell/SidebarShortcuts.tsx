/*
  Shortcuts (docs/redesign/02-shell.md §3; Stripe's dashboard "Shortcuts"):
  up to 7 pins (synced to the account) and the 3 most recent pages that are
  not an area or a pin. In the rail, pins show as their area's icon (or two
  letters) up to 5; recents are hidden. Reorder by the item menu (Move up /
  Move down); drag to reorder follows in 3.4b.
*/
import { useLocation } from 'react-router-dom'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { ChevronDown, Pin } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { areaOf, crumbs } from './nav'
import { nameOf } from './pageNames'
import { cleanSearch, clearRecent, recentAddress, setDevice, useRecent, useShell } from './shellStore'
import { SidebarItem } from './SidebarItem'

const RECENT_SHOWN = 3
const RAIL_PINS = 5

export function split(to: string): [string, string] {
  const i = to.indexOf('?')
  return i < 0 ? [to, ''] : [to.slice(0, i), to.slice(i)]
}

/** An address the breadcrumb model does not know (a mistyped or retired page) is never offered again. */
export const NOT_FOUND = 'Page not found'

/** The page's own name for a recent address: what it called itself, else the breadcrumb model's. */
export function titleOf(to: string): string {
  const [p, q] = split(to)
  const trail = crumbs(p, q)
  const last = trail[trail.length - 1]?.label ?? to
  return last === NOT_FOUND || q ? last : (nameOf(p) ?? last)
}

function monogram(title: string): string {
  const words = title.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean)
  return ((words[0]?.[0] ?? '') + (words[1]?.[0] ?? words[0]?.[1] ?? '')).toUpperCase() || '•'
}

export function SidebarShortcuts({ rail, onNavigate }: { rail: boolean; onNavigate?: () => void }) {
  const { pathname, search } = useLocation()
  const here = `${pathname}${cleanSearch(search)}`
  const { user } = useAuth()
  const { pathOn } = useSite()
  const { account, device } = useShell()
  const recent = useRecent()
  const viewer = { username: user?.username }
  const pins = account.pins
  // Read through the same rule as when written, so older entries (an area page, the ?ink= switch) drop out.
  // The page you are on is not repeated as a recent: the list is where you were before.
  // Two addresses with the same name (a page and its ?tab= view) show once, and never beside a pin of that name.
  const seenTitles = new Set(pins.map((p) => p.title))
  const recents = [...new Set(recent.map((to) => recentAddress(...split(to), pins)).filter((to): to is string => !!to && to !== here && titleOf(to) !== NOT_FOUND))]
    .filter((to) => {
      const t = titleOf(to)
      if (seenTitles.has(t)) return false
      seenTitles.add(t)
      return true
    })
    .slice(0, RECENT_SHOWN)

  if (rail) {
    if (!pins.length) return null
    return (
      <div className="sb-group" data-group="shortcuts">
        <div className="sb-rule" role="presentation" />
        <ul className="sb-list" aria-label="Shortcuts">
          {pins.slice(0, RAIL_PINS).map((p, i) => {
            const [pp, pq] = split(p.to)
            return (
              <SidebarItem key={p.to} kind="pin" pinIndex={i} rail to={p.to} label={p.title} icon={areaOf(pp, pq, viewer)?.icon} monogram={monogram(p.title)} current={here === p.to} off={!pathOn(pp)} onNavigate={onNavigate} />
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <Collapsible className="sb-group" data-group="shortcuts" open={device.shortcutsOpen} onOpenChange={(open) => setDevice({ shortcutsOpen: open })}>
      <div className="sb-group-head">
        <CollapsibleTrigger className="sb-group-label sb-fold">
          Shortcuts
          <Icon icon={ChevronDown} size={16} className="sb-fold-chevron" />
        </CollapsibleTrigger>
        {recents.length > 0 && (
          <button type="button" className="sb-group-action" onClick={clearRecent}>
            Clear recents
          </button>
        )}
      </div>
      <CollapsibleContent>
        {!pins.length && !recents.length ? (
          <p className="sb-hint">
            <Icon icon={Pin} size={16} />
            <span>Pin any page here: ⌘K → Pin this page.</span>
          </p>
        ) : (
          <ul className="sb-list" aria-label="Shortcuts">
            {pins.map((p, i) => {
              const [pp, pq] = split(p.to)
              return <SidebarItem key={p.to} kind="pin" pinIndex={i} dense to={p.to} label={p.title} icon={areaOf(pp, pq, viewer)?.icon} monogram={monogram(p.title)} current={here === p.to} off={!pathOn(pp)} onNavigate={onNavigate} />
            })}
            {recents.map((to) => {
              const [rp, rq] = split(to)
              const title = titleOf(to)
              return <SidebarItem key={to} kind="recent" dense quiet to={to} label={title} icon={areaOf(rp, rq, viewer)?.icon} monogram={monogram(title)} current={here === to} onNavigate={onNavigate} />
            })}
          </ul>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}
