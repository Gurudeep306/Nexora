/*
  The Nexora Ink sidebar (docs/redesign/02-shell.md §3; D24). Structure from
  shadcn/ui's sidebar-07 block (MIT, https://ui.shadcn.com/blocks/sidebar):
  header, search, the study card (SidebarToday), grouped menu, collapsible
  Shortcuts, footer with Explore, Admin for staff and the account; state lives in our shell store instead of a cookie, and our keymap
  owns the keys. Two drawn widths, expanded (200–320) and rail (56); "hidden"
  draws nothing, and the same panel floats over the page for peek and for the
  tablet overlay (InkShell decides).
  The 2026-12-20 redesign (research note docs/redesign/polish/research/sidebar.md,
  round 3): each area folds its own pages open under it, the icon rail opens
  them in a flyout, the "you are here" marker glides between items
  (SidebarGlide), and Customize sidebar lets each person hide places, choose a
  number or a dot for news and turn the study card off.
*/
import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { ContextMenu, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuLabel, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/sc/context-menu'
import { announce } from '@/lib/announce'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Kbd } from '@/components/sc/kbd'
import { Icon } from '@/components/icon/Icon'
import { ChevronDown, Moon, PanelLeftClose, PanelLeftOpen, Plus, SlidersHorizontal, Sun } from '@/components/icon/lucide'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import { DropdownMenuGroup, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from '@/components/sc/dropdown-menu'
import { PLANS, focus as focusTimer, useFocus } from '@/lib/focusTimer'
import { useNavigate } from 'react-router-dom'
import { openCommandPalette } from '@/components/layout/palette'
import { litItem, staffItems } from './nav'
import { setDevice, useShell, type SidebarMode } from './shellStore'
import { SidebarItem } from './SidebarItem'
import { SidebarNav } from './SidebarNav'
import { SidebarShortcuts } from './SidebarShortcuts'
import { SidebarAccount } from './SidebarAccount'
import { SidebarResize } from './SidebarResize'
import { SidebarToday } from './SidebarToday'
import { PALETTE_KEYS, TOGGLE_KEYS } from './keyLabels'
import { SidebarGlide } from './SidebarGlide'
import { openCustomize } from './customize'


export interface SidebarProps {
  mode: 'expanded' | 'rail'
  /** Peek or the tablet overlay: floats over the page instead of taking a column. */
  floating?: 'peek' | 'overlay'
  onToggle: () => void
  onNavigate?: () => void
}

function SearchRow({ rail }: { rail: boolean }) {
  const keys = PALETTE_KEYS
  const button = (
    <button type="button" className="sb-search" onClick={() => openCommandPalette()} aria-label={rail ? 'Search' : undefined} aria-keyshortcuts="Meta+K Control+K">
      <Icon line="search" size={16} />
      {!rail && (
        <>
          <span className="sb-search-text">Search…</span>
          <Kbd>{keys}</Kbd>
        </>
      )}
    </button>
  )
  if (!rail) return button
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="right">
        Search <Kbd>{keys}</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}

/** "New": the things people start, one click from any page (Linear's and Notion's create menu). Only places the person can open. */
function NewMenu({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate()
  const { pathOn } = useSite()
  const timer = useFocus()
  const go = (to: string) => {
    navigate(to)
    onNavigate?.()
  }
  const items = [
    { to: '/live', label: 'Start a study room' },
    { to: '/gate/tests', label: 'Take a timed test' },
    { to: '/social', label: 'Write a post' },
    { to: '/gate/notebook', label: 'Open your notebook' },
  ].filter((i) => pathOn(i.to))
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger render={<DropdownMenuTrigger className="sb-new" aria-label="New" />}>
          <Icon icon={Plus} size={16} />
        </TooltipTrigger>
        <TooltipContent side="right">New</TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="bottom" align="end" className="sb-new-menu">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Start something</DropdownMenuLabel>
          {items.map((i) => (
            <DropdownMenuItem key={i.to} onClick={() => go(i.to)}>
              {i.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger disabled={timer.phase !== 'idle'}>{timer.phase === 'idle' ? 'Focus timer' : 'Focus timer is running'}</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {PLANS.map((p) => (
              <DropdownMenuItem
                key={p.id}
                onClick={() => {
                  focusTimer.setPlan(p.id)
                  focusTimer.start()
                  announce(`Focus timer started: ${p.focus} minutes`)
                }}
              >
                {p.focus} minutes, then {p.rest} off
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Light or dark in one click (the two modes, D39); the full choice stays in Appearance. */
function ModeButton() {
  const { mode, setAppearance } = useTheme()
  const next = mode === 'dark' ? 'light' : 'dark'
  const label = next === 'light' ? 'Switch to light' : 'Switch to dark'
  return (
    <Tooltip>
      <TooltipTrigger render={<button type="button" className="sb-toggle" aria-label={label} onClick={() => setAppearance(next)} />}>
        <Icon icon={next === 'light' ? Sun : Moon} size={16} />
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

/** Customize sidebar, one click from the header (Linear keeps it in the item menu too). */
function CustomizeButton() {
  return (
    <Tooltip>
      <TooltipTrigger render={<button type="button" className="sb-toggle" aria-label="Customize sidebar" aria-haspopup="dialog" onClick={openCustomize} />}>
        <Icon icon={SlidersHorizontal} size={16} />
      </TooltipTrigger>
      <TooltipContent side="bottom">Customize sidebar</TooltipContent>
    </Tooltip>
  )
}

function StaffGroup({ rail, current, onNavigate }: { rail: boolean; current: string | null; onNavigate?: () => void }) {
  const { isStaff, previewAsMember } = useSite()
  const { device } = useShell()
  const items = staffItems(isStaff, previewAsMember, import.meta.env.DEV)
  if (!items.length) return null
  if (rail) {
    const trigger = (
      <DropdownMenuTrigger className="sb-item" data-kind="staff" data-area="staff" aria-label="Staff" aria-current={current?.startsWith('staff:') ? 'page' : undefined}>
        <span className="sb-tile" aria-hidden="true">
          <Icon line="admin" size={16} current={current?.startsWith('staff:')} />
        </span>
      </DropdownMenuTrigger>
    )
    return (
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger render={trigger} />
          <TooltipContent side="right">Staff</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="right" align="end">
          {items.map((i) => (
            <DropdownMenuItem key={i.id} render={<Link to={i.to} onClick={onNavigate} />}>
              {i.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
  // Admin is always one click away for staff (the owner could not find it while the group was folded);
  // the other staff tools fold under it.
  const admin = items.find((i) => i.id === 'admin')
  const rest = items.filter((i) => i.id !== 'admin')
  const row = (i: (typeof items)[number]) => (
    <SidebarItem key={i.id} kind="staff" dense to={i.to} label={i.label} icon={i.id === 'admin' ? 'admin' : undefined} current={current === `staff:${i.id}`} monogram={i.label.slice(0, 2)} onNavigate={onNavigate} />
  )
  return (
    <Collapsible className="sb-group" data-group="staff" open={device.staffOpen} onOpenChange={(open) => setDevice({ staffOpen: open })}>
      <div className="sb-group-head">
        <CollapsibleTrigger className="sb-group-label sb-fold">
          Staff
          <Icon icon={ChevronDown} size={16} className="sb-fold-chevron" />
        </CollapsibleTrigger>
      </div>
      {admin && <ul className="sb-list" aria-label="Admin">{row(admin)}</ul>}
      <CollapsibleContent>
        <ul className="sb-list" aria-label="Staff tools">
          {rest.map(row)}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function Sidebar({ mode, floating, onToggle, onNavigate }: SidebarProps) {
  const { pathname, search } = useLocation()
  const { device, account } = useShell()
  const { previewAsMember, setPreviewAsMember } = useSite()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [liveWidth, setLiveWidth] = useState<number | null>(null)
  const rail = mode === 'rail'
  const current = litItem(pathname, search)
  const width = rail ? 56 : (liveWidth ?? device.sidebarWidth)
  const expandLabel = rail ? 'Expand sidebar' : 'Collapse sidebar'
  const chooseMode = (next: SidebarMode) => {
    setDevice(next === 'expanded' ? { sidebar: 'expanded' } : { sidebar: next, sidebarNarrow: next })
    announce(next === 'expanded' ? 'Sidebar expanded' : next === 'rail' ? 'Sidebar collapsed to icons' : 'Sidebar hidden. Press Command Backslash to show it.')
    onNavigate?.()
  }

  const toggle = (
    <button
      type="button"
      className="sb-toggle"
      onClick={onToggle}
      aria-label={expandLabel}
      aria-expanded={!rail}
      aria-controls="sidebar"
      aria-keyshortcuts="Meta+Backslash Control+Backslash"
    >
      <Icon icon={rail ? PanelLeftOpen : PanelLeftClose} size={16} />
    </button>
  )

  return (
    <nav
      id="sidebar"
      aria-label="Main"
      className="sb"
      data-mode={mode}
      data-floating={floating}
      data-resizing={liveWidth !== null || undefined}
      style={{ ['--sb-live' as string]: `${width}px` }}
    >
      <ContextMenu>
      <ContextMenuTrigger className="sb-head">
        <Link to="/hub" className="sb-brand" aria-label="NexoraGuru home" onClick={onNavigate}>
          <LogoMark size={20} />
          {!rail && <span className="sb-brand-name">NexoraGuru</span>}
        </Link>
        {!rail && <ModeButton />}
        {!rail && <CustomizeButton />}
        <Tooltip>
          <TooltipTrigger render={toggle} />
          <TooltipContent side="right">
            {expandLabel} <Kbd>{TOGGLE_KEYS}</Kbd>
          </TooltipContent>
        </Tooltip>
      </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>Sidebar</ContextMenuLabel>
            <ContextMenuRadioGroup value={floating ? 'hidden' : mode} onValueChange={(v) => chooseMode(v as SidebarMode)}>
              <ContextMenuRadioItem value="expanded">Expanded</ContextMenuRadioItem>
              <ContextMenuRadioItem value="rail">Icons only</ContextMenuRadioItem>
              <ContextMenuRadioItem value="hidden">Hidden</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={openCustomize}>Customize sidebar…</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <div className="sb-search-wrap">
        <SearchRow rail={rail} />
        {!rail && <NewMenu onNavigate={onNavigate} />}
      </div>
      <div className="sb-scroll" data-scroll="panel" ref={scrollRef}>
        <SidebarGlide scrollRef={scrollRef} rail={rail} />
        {!rail && account.showToday && <SidebarToday onNavigate={onNavigate} />}
        <SidebarNav rail={rail} onNavigate={onNavigate} />
        <SidebarShortcuts rail={rail} onNavigate={onNavigate} />
        {/* Explore and the staff tools close the list, so the footer holds only the account and the list gets the room. */}
        <div className="sb-group" data-group="discover">
          {rail && <div className="sb-rule" role="presentation" />}
          <ul className="sb-list" aria-label="Discover">
            <SidebarItem kind="place" to="/explore" label="Explore" icon="explore" go="e" rail={rail} current={current === 'explore'} onNavigate={onNavigate} />
          </ul>
        </div>
        <StaffGroup rail={rail} current={current} onNavigate={onNavigate} />
      </div>
      <div className="sb-foot">
        {previewAsMember && !rail && (
          <div className="sb-preview">
            Viewing as member
            <button type="button" className="sb-preview-exit" onClick={() => setPreviewAsMember(false)}>
              Exit
            </button>
          </div>
        )}
        <SidebarAccount rail={rail} />
      </div>
      {!floating && <SidebarResize mode={mode} width={width} onLive={setLiveWidth} />}
    </nav>
  )
}
