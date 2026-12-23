/*
  One sidebar row (docs/redesign/02-shell.md §3): a real link (⌘-click and
  middle-click open new tabs), a Nexora Line icon (on an area-coloured tile for
  areas, places and staff rows), the label, and on the right a count, an
  unread dot or the hover "Unpin" button. The current item gets its area's
  tint, the filled icon and the pen line: a stroke drawn down the left edge
  that ends in the vermilion stop (the mark's own full stop).
  In the rail it is a 40×32 icon button with its label and `g` key in a
  tooltip. Right-click opens the item's menu: open in a new tab, copy link,
  pin or unpin, and for areas "Go to … (g x)" and "Hide from sidebar".
  An area with pages of its own carries a fold chevron and its pages under it
  (`sub`); in the rail those pages open in a flyout beside the icon instead
  (`flyout`, the Atlassian and Supabase rail pattern), so nothing is lost when
  the sidebar is folded.
*/
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/sc/hover-card'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from '@/components/sc/context-menu'
import { Kbd } from '@/components/sc/kbd'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight, X } from '@/components/icon/lucide'
import type { LineIconName } from '@/icons/line/data'
import { prefetchIntent } from '@/lib/prefetchIntent'
import { MAX_PINS, pin as pinPage, reorderPins, setAccount, unpin, useShell } from './shellStore'
import type { AreaId } from './nav'
import { areaHue } from '@/components/ink/areas'

export interface SidebarItemProps {
  to: string
  label: string
  icon?: LineIconName
  /** Two letters drawn when a pin or recent has no area icon. */
  monogram?: string
  current?: boolean
  /** The area this page belongs to when a pin is the current item: the fill without the here line. */
  owner?: boolean
  rail?: boolean
  /** Rows under Shortcuts are 28px; areas are 32px. */
  dense?: boolean
  /** Recents are in the second text colour. */
  quiet?: boolean
  count?: number
  /** What the count means, read aloud (default "N unread"). */
  countLabel?: string
  /** The count is of things happening now (Live): a small beating dot before it. */
  live?: boolean
  /** An unread dot (6px ink), with its tooltip line. */
  dot?: string
  /** The `g` key (areas and places). */
  go?: string
  kind: 'area' | 'place' | 'pin' | 'recent' | 'staff'
  /** A pin's place in the list, for Move up / Move down. */
  pinIndex?: number
  /** Off for now (a pinned page an admin switched off). */
  off?: boolean
  onNavigate?: () => void
  /** The fold chevron for an area's own pages (expanded sidebar). */
  fold?: { open: boolean; onToggle: () => void; controls: string }
  /** The area's pages, drawn under the row (expanded sidebar). */
  sub?: ReactNode
  /** The area's pages in a flyout beside the icon (rail). */
  flyout?: ReactNode
  /** An area the person may take out of the sidebar (right-click → Hide from sidebar). */
  hideId?: AreaId
}

function copyLink(to: string) {
  void navigator.clipboard?.writeText(new URL(to, window.location.origin).href)
}

export function SidebarItem({ to, label, icon, monogram, current, owner, rail, dense, quiet, count, countLabel, live, dot, go, kind, pinIndex, off, onNavigate, fold, sub, flyout, hideId }: SidebarItemProps) {
  const { account } = useShell()
  const navigate = useNavigate()
  const pins = account.pins
  const pinned = pins.some((p) => p.to === to)
  // Areas, places and staff rows carry their glyph on a small tile in the area's colour (styles/ink-premium.css §6).
  const tiled = kind === 'area' || kind === 'place' || kind === 'staff'
  const glyph = icon ? (
    tiled ? (
      <span className="sb-tile" aria-hidden="true">
        <Icon line={icon} current={current} size={16} />
      </span>
    ) : (
      <Icon line={icon} current={current} size={16} />
    )
  ) : (
    <span data-slot="sb-monogram" aria-hidden="true">
      {monogram}
    </span>
  )
  const countText = typeof count === 'number' && count > 0 ? (count > 99 ? '99+' : String(count)) : null

  const link = (
    <Link
      to={to}
      className="sb-item"
      data-kind={kind}
      data-area={areaHue(to.split('?')[0])}
      data-dense={dense || undefined}
      data-quiet={quiet || undefined}
      data-off={off || undefined}
      data-owner={owner || undefined}
      data-fold={fold ? true : undefined}
      aria-current={current ? 'page' : undefined}
      aria-label={rail ? label : undefined}
      aria-description={off ? 'Off for now' : (dot ?? (rail && countText ? (countLabel ?? `${countText} unread`) : undefined))}
      aria-keyshortcuts={go ? `G ${go.toUpperCase()}` : undefined}
      onClick={onNavigate}
      {...prefetchIntent(to)}
    >
      {glyph}
      {!rail && <span className="sb-label">{label}</span>}
      {!rail && countText && (
        <span className="sb-count" data-live={live || undefined} aria-label={countLabel ?? `${countText} unread`}>
          {live && <span className="sb-live" aria-hidden="true" />}
          {countText}
        </span>
      )}
      {(rail || !countText) && dot && <span className="sb-dot" aria-hidden="true" />}
      {!rail && go && !countText && !dot && (
        <kbd className="sb-key" aria-hidden="true">
          G {go.toUpperCase()}
        </kbd>
      )}
      {rail && countText && <span className="sb-dot" data-live={live || undefined} aria-hidden="true" />}
    </Link>
  )

  const withTooltip: ReactNode = rail && flyout ? (
    <HoverCard>
      <HoverCardTrigger delay={120} closeDelay={200} render={link} />
      <HoverCardContent side="right" align="start" sideOffset={10} alignOffset={-6} className="sb-flyout">
        <div className="sb-flyout-head">
          <span>{label}</span>
          {go && <Kbd>G {go.toUpperCase()}</Kbd>}
        </div>
        {countText && <div className="sb-flyout-note">{countLabel ?? `${countText} unread`}</div>}
        {flyout}
      </HoverCardContent>
    </HoverCard>
  ) : rail ? (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">
        {label}
        {countText ? ` · ${countLabel ?? `${countText} unread`}` : ''}
        {go && (
          <Kbd>
            G {go.toUpperCase()}
          </Kbd>
        )}
      </TooltipContent>
    </Tooltip>
  ) : off ? (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">Off for now</TooltipContent>
    </Tooltip>
  ) : (
    link
  )

  const canPin = kind === 'pin' || kind === 'recent'
  return (
    <li className="sb-li">
      <ContextMenu>
        <ContextMenuTrigger className="sb-row">
          {withTooltip}
          {fold && !rail && (
            <button
              type="button"
              className="sb-fold-btn"
              aria-expanded={fold.open}
              aria-controls={fold.controls}
              aria-label={`${fold.open ? 'Hide' : 'Show'} ${label} pages`}
              onClick={fold.onToggle}
            >
              <Icon icon={ChevronRight} size={16} />
            </button>
          )}
          {kind === 'pin' && !rail && (
            <button type="button" className="sb-unpin" aria-label={`Unpin ${label}`} onClick={() => unpin(to)}>
              <Icon icon={X} size={16} />
            </button>
          )}
        </ContextMenuTrigger>
        <ContextMenuContent>
          {go && (
            <>
              <ContextMenuItem onClick={() => navigate(to)}>
                Go to {label}
                <ContextMenuShortcut>G {go.toUpperCase()}</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}
          <ContextMenuItem onClick={() => window.open(to, '_blank', 'noopener')}>Open in new tab</ContextMenuItem>
          <ContextMenuItem onClick={() => copyLink(to)}>Copy link</ContextMenuItem>
          {hideId && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={() => setAccount({ hiddenAreas: [...account.hiddenAreas, hideId] })}>Hide from sidebar</ContextMenuItem>
            </>
          )}
          {canPin && (
            <>
              <ContextMenuSeparator />
              {pinned ? (
                <ContextMenuItem onClick={() => unpin(to)}>Unpin</ContextMenuItem>
              ) : (
                <ContextMenuItem disabled={pins.length >= MAX_PINS} onClick={() => pinPage(to, label)}>
                  {pins.length >= MAX_PINS ? `You can pin ${MAX_PINS} pages` : 'Pin'}
                </ContextMenuItem>
              )}
              {kind === 'pin' && typeof pinIndex === 'number' && (
                <>
                  <ContextMenuItem disabled={pinIndex === 0} onClick={() => reorderPins(pinIndex, pinIndex - 1)}>
                    Move up
                  </ContextMenuItem>
                  <ContextMenuItem disabled={pinIndex === pins.length - 1} onClick={() => reorderPins(pinIndex, pinIndex + 1)}>
                    Move down
                  </ContextMenuItem>
                </>
              )}
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
      {!rail && sub}
    </li>
  )
}
