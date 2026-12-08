/*
  The admin console's frame (owner's ask, 2026-12: a premium, well-structured
  admin panel). Its layout follows Shadcn Admin (github.com/satnaing/shadcn-admin,
  MIT) and the shadcn/ui sidebar blocks (MIT): a grouped sidebar that folds to
  icons, a top bar with breadcrumbs and a ⌘K jump to any section, and one
  section at a time in the main column. Built on the site's tokens and solid
  boxes; it holds no data of its own.
*/
import { useEffect, useState, type ReactNode } from 'react'
import { ChevronsLeft, ChevronsRight, Eye, Menu, Search, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/sc/command'
import { cn } from '@/lib/utils'
import './console.css'

export interface ConsoleItem {
  id: string
  label: string
  icon: LucideIcon
  blurb: string
  badge?: number | null
}
export interface ConsoleGroup {
  label: string
  items: ConsoleItem[]
}

const FOLD_KEY = 'nexora:admin-folded'
const readFold = () => {
  try {
    return localStorage.getItem(FOLD_KEY) === '1'
  } catch {
    return false
  }
}

export function AdminShell({
  groups,
  current,
  onGo,
  me,
  status,
  onPreview,
  children,
}: {
  groups: ConsoleGroup[]
  current: ConsoleItem | null
  onGo: (id: string) => void
  me: { username: string; role: string; isOwner: boolean }
  status: { private: boolean } | null
  onPreview?: () => void
  children: ReactNode
}) {
  const [folded, setFolded] = useState(readFold)
  const [mobile, setMobile] = useState(false)
  const [jump, setJump] = useState(false)
  const group = groups.find((g) => g.items.some((i) => i.id === current?.id))

  useEffect(() => {
    try {
      localStorage.setItem(FOLD_KEY, folded ? '1' : '0')
    } catch {
      /* private window: folding just isn't remembered */
    }
  }, [folded])
  // ⌘K / Ctrl+K jumps to a section; [ folds the sidebar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        e.stopPropagation()
        setJump((v) => !v)
      } else if (!typing && e.key === '[') setFolded((v) => !v)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  const go = (id: string) => {
    onGo(id)
    setMobile(false)
    setJump(false)
  }

  const nav = (compact: boolean) => (
    <nav aria-label="Admin sections" className="ac-nav">
      {groups.map((g) => (
        <div key={g.label} className="ac-group">
          {!compact && <p className="ac-group-label">{g.label}</p>}
          <ul>
            {g.items.map((it) => {
              const on = it.id === current?.id
              const I = it.icon
              return (
                <li key={it.id}>
                  <button type="button" className="ac-item" aria-current={on ? 'page' : undefined} onClick={() => go(it.id)} title={compact ? it.label : undefined}>
                    <I className="ac-item-icon" aria-hidden="true" />
                    {!compact && <span className="ac-item-label">{it.label}</span>}
                    {!!it.badge && (
                      <span className={cn('ac-badge', compact && 'ac-badge--dot')} aria-label={`${it.badge} waiting`}>
                        {compact ? '' : it.badge}
                      </span>
                    )}
                    {compact && <span className="sr-only">{it.label}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )

  const footer = (compact: boolean) => (
    <div className="ac-foot">
      <div className="ac-me" title={compact ? `@${me.username} · ${me.role}` : undefined}>
        <Avatar seed={me.username} name={me.username} size="sm" />
        {!compact && (
          <span className="min-w-0">
            <span className="ac-me-name">@{me.username}</span>
            <span className="ac-me-role">{me.isOwner ? 'Owner · every section' : me.role.charAt(0).toUpperCase() + me.role.slice(1)}</span>
          </span>
        )}
      </div>
      {onPreview && (
        <button type="button" className="ac-ghost" onClick={onPreview} title="See the site as a member does">
          <Eye className="size-4" aria-hidden="true" />
          {!compact && <span>View as member</span>}
        </button>
      )}
    </div>
  )

  return (
    <div className="ac" data-folded={folded || undefined}>
      {/* Sidebar (wide screens) */}
      <aside className="ac-side ui-solid" aria-label="Admin">
        <div className="ac-brand">
          {!folded && (
            <span className="ac-brand-text">
              <span className="ac-brand-name">Admin console</span>
              <span className="ac-brand-sub">NexoraGuru</span>
            </span>
          )}
          <button type="button" className="ac-icon-btn" onClick={() => setFolded((v) => !v)} aria-label={folded ? 'Open the sidebar' : 'Fold the sidebar'} title="Fold the sidebar  [">
            {folded ? <ChevronsRight className="size-4" aria-hidden="true" /> : <ChevronsLeft className="size-4" aria-hidden="true" />}
          </button>
        </div>
        <button type="button" className="ac-search" onClick={() => setJump(true)} aria-label={folded ? 'Jump to a section' : undefined} title="Jump to a section (⌘K)">
          <Search className="size-4 shrink-0" aria-hidden="true" />
          {!folded && (
            <>
              <span className="flex-1 text-left">Jump to a section</span>
              <kbd className="ac-kbd">⌘K</kbd>
            </>
          )}
        </button>
        {nav(folded)}
        {footer(folded)}
      </aside>

      {/* Phones: the same sidebar as a sheet */}
      {mobile && (
        <div className="ac-sheet" role="dialog" aria-modal="true" aria-label="Admin sections">
          <button type="button" className="ac-sheet-backdrop" aria-label="Close" onClick={() => setMobile(false)} />
          <div className="ac-sheet-panel ui-solid">
            <div className="ac-brand">
              <span className="ac-brand-text">
                <span className="ac-brand-name">Admin console</span>
                <span className="ac-brand-sub">NexoraGuru</span>
              </span>
              <button type="button" className="ac-icon-btn" onClick={() => setMobile(false)} aria-label="Close">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {nav(false)}
            {footer(false)}
          </div>
        </div>
      )}

      <div className="ac-main">
        <header className="ac-top">
          <button type="button" className="ac-icon-btn ac-only-phone" onClick={() => setMobile(true)} aria-label="Open admin sections">
            <Menu className="size-4" aria-hidden="true" />
          </button>
          <nav aria-label="Admin breadcrumb" className="ac-crumbs">
            <ol>
              <li>Admin</li>
              {group && <li>{group.label}</li>}
              {current && <li aria-current="page">{current.label}</li>}
            </ol>
          </nav>
          <span className="flex-1" />
          {status && (
            <span className="ac-status" data-state={status.private ? 'private' : 'public'}>
              <i aria-hidden="true" /> {status.private ? 'Private · coming soon' : 'Public'}
            </span>
          )}
          <button type="button" className="ac-icon-btn ac-only-phone" onClick={() => setJump(true)} aria-label="Jump to a section">
            <Search className="size-4" aria-hidden="true" />
          </button>
        </header>
        {current && (
          <div className="ac-head">
            <h1 className="ac-title">{current.label}</h1>
            <p className="ac-blurb">{current.blurb}</p>
          </div>
        )}
        <div className="ac-body">{children}</div>
      </div>

      <CommandDialog open={jump} onOpenChange={setJump} title="Jump to a section" description="Type a section's name">
        <Command>
        <CommandInput placeholder="Jump to a section…" autoFocus />
        <CommandList>
          <CommandEmpty>No section by that name.</CommandEmpty>
          {groups.map((g) => (
            <CommandGroup key={g.label} heading={g.label}>
              {g.items.map((it) => {
                const I = it.icon
                return (
                  <CommandItem key={it.id} value={it.label} keywords={[g.label]} onSelect={() => go(it.id)}>
                    <I className="size-4" aria-hidden="true" />
                    <span>{it.label}</span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          ))}
        </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
