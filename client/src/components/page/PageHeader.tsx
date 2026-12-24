/*
  The page header (docs/redesign/02-shell.md §19): the same top on every
  page — the title (the page's one h1, the focus target after navigation),
  one fact, at most one primary action and the "⋯" menu, and the page's views
  as tabs that change the address. Beside the title, the page's area icon in
  a tile of its colour (the premium brief, 2026-12-18; a page icon as in
  Notion and Linear), from the address unless `icon` says otherwise. No
  eyebrow or subtitle paragraph; the breadcrumb is in the top bar.

  When the header scrolls away, a 44px compact bar stays under the top bar
  with the title, the primary action and the tabs if they fit (Linear's
  "actions always in the same place"). It swaps in at a threshold
  (IntersectionObserver), so it is the same with or without reduced motion.

  The "⋯" menu always ends with Copy link, Pin to sidebar / Unpin, Share…,
  Print (when the page prints) and Keyboard shortcuts; pages add their own
  items above with `menu`.
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { Dialog, DialogContent, DialogTitle } from '@/components/sc/dialog'
import { Icon } from '@/components/icon/Icon'
import { MoreHorizontal } from '@/components/icon/lucide'
import { ShareSheet } from '@/components/share/ShareSheet'
import { shareFirst } from '@/components/share/share'
import { openShortcuts } from '@/components/layout/ShortcutsDialog'
import { MAX_PINS, cleanSearch, pin, unpin, useShell } from '@/components/shell/shellStore'
import { cn } from '@/lib/utils'
import { areaOf } from '@/components/shell/nav'
import type { LineIconName } from '@/icons/line/data'

export interface PageTab {
  label: string
  /** The address this view lives at (?view=… or a path): tabs always change the URL. */
  to: string
  current?: boolean
}

export interface PageHeaderProps {
  title: ReactNode
  /** Plain text of the title, for the pin, the share sheet and the compact bar when `title` is not a string. */
  titleText?: string
  /** One fact under the title (e.g. "9 lessons · 4 done"); never a paragraph. */
  fact?: ReactNode
  /** The one main action (an ink button). */
  primary?: ReactNode
  /** One secondary button, only when most visits use it (e.g. Filters). */
  secondary?: ReactNode
  /** The page's own "⋯" items (DropdownMenuItems), shown above the standard ones. */
  menu?: ReactNode
  tabs?: PageTab[]
  /** The page has print styles: offer Print in "⋯". */
  printable?: boolean
  /** Phone: large title that the top bar takes over on scroll (02 §4). */
  large?: boolean
  /** The tile beside the title: the area's icon by default, another line icon, or false for none. */
  icon?: LineIconName | false
  /** A picture to show in the tile's place, such as a subject's own drawing (SubjectArt). */
  art?: ReactNode
  className?: string
}

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  return ''
}

function Tabs({ tabs, label, compact }: { tabs: PageTab[]; label: string; compact?: boolean }) {
  return (
    <nav className="ph-tabs" data-compact={compact || undefined} aria-label={`Sections of ${label}${compact ? ', in the bar' : ''}`}>
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} className="ph-tab" aria-current={t.current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  )
}

function MoreMenu({ menu, printable, title }: { menu?: ReactNode; printable?: boolean; title: string }) {
  const { pathname, search } = useLocation()
  const { account, device } = useShell()
  const [sharing, setSharing] = useState(false)
  const here = `${pathname}${cleanSearch(search)}`
  const pinned = account.pins.some((p) => p.to === here)
  // A shared link reopens the panel that is open now (02 §21.6).
  const withPanel = device.rightPanel ? `${here}${here.includes('?') ? '&' : '?'}panel=${device.rightPanel}` : here
  const url = typeof window !== 'undefined' ? new URL(withPanel, window.location.origin).href : withPanel
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
          <Icon icon={MoreHorizontal} size={16} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {menu}
          {menu && <DropdownMenuSeparator />}
          <DropdownMenuItem onClick={() => void navigator.clipboard?.writeText(url)}>Copy link</DropdownMenuItem>
          {pinned ? (
            <DropdownMenuItem onClick={() => unpin(here)}>Unpin from sidebar</DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              disabled={account.pins.length >= MAX_PINS}
              reason={`You can pin ${MAX_PINS} pages. Unpin one first.`}
              onClick={() => pin(here, title || document.title.replace(/ — NexoraGuru$/, ''))}
            >
              Pin to sidebar
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={() =>
              // A phone opens its own share sheet in one tap; computers get ours (05 §11).
              void shareFirst({ title, url }).then((done) => {
                if (!done) setSharing(true)
              })
            }
          >
            Share…
          </DropdownMenuItem>
          {printable && <DropdownMenuItem onClick={() => window.print()}>Print</DropdownMenuItem>}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={openShortcuts}>Keyboard shortcuts</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={sharing} onOpenChange={setSharing}>
        <DialogContent>
          <DialogTitle>Share this page</DialogTitle>
          <ShareSheet url={url} text={title} title={title} />
        </DialogContent>
      </Dialog>
    </>
  )
}

export function PageHeader({ title, titleText, fact, primary, secondary, menu, tabs, printable, large, className, icon, art }: PageHeaderProps) {
  const head = useRef<HTMLElement>(null)
  const { pathname, search } = useLocation()
  const glyph = icon === false ? null : (icon ?? areaOf(pathname, search)?.icon ?? null)
  const [compact, setCompact] = useState(false)
  const plain = titleText ?? textOf(title)

  useEffect(() => {
    const el = head.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    // Compact once the header's bottom has passed under the top bar (48px).
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-48px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <header ref={head} className={cn('ph', className)} data-ui="page-header" data-large={large || undefined}>
        <div className="ph-row">
          <div className="ph-titles" data-tile={glyph || art ? '' : undefined}>
            {art ? (
              <span className="ph-art" aria-hidden="true">
                {art}
              </span>
            ) : glyph && (
              <span className="pm-tile ph-tile" aria-hidden="true">
                <Icon line={glyph} size={20} />
              </span>
            )}
            <div className="ph-titles-text">
              <h1 className="ph-title" tabIndex={-1} title={plain || undefined}>
                {title}
              </h1>
              {fact && <p className="ph-fact">{fact}</p>}
            </div>
          </div>
          <div className="ph-actions">
            {secondary}
            <span className="ph-more">
              <MoreMenu menu={menu} printable={printable} title={plain} />
            </span>
            {primary && <span className="ph-primary">{primary}</span>}
          </div>
        </div>
        {tabs && tabs.length > 0 && <Tabs tabs={tabs} label={plain || 'this page'} />}
      </header>
      <div className="ph-compact-anchor" aria-hidden={!compact} inert={!compact}>
        <div className="ph-compact" data-on={compact || undefined}>
          <span className="ph-compact-title">{plain || title}</span>
          {tabs && tabs.length > 0 && <Tabs tabs={tabs} label={plain || 'this page'} compact />}
          {primary && <span className="ph-compact-primary">{primary}</span>}
        </div>
      </div>
    </>
  )
}

/** The header's loading shape: a 28px bar, 240 wide (02 §19 States). */
export function PageHeaderSkeleton({ tabs = false }: { tabs?: boolean }) {
  return (
    <header className="ph" aria-hidden="true" data-skeleton="">
      <div className="ph-row">
        <div className="ph-titles">
          <span className="ph-skel ph-skel-title" />
          <span className="ph-skel ph-skel-fact" />
        </div>
      </div>
      {tabs && <div className="ph-tabs"><span className="ph-skel ph-skel-tabs" /></div>}
    </header>
  )
}
