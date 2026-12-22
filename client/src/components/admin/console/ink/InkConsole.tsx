/*
  The admin console under Nexora Ink (docs/redesign/06 F0 and F1).

  Layout after Shadcn Admin (github.com/satnaing/shadcn-admin, MIT) and the
  shadcn/ui sidebar-07 block (MIT; folds to an icon rail): a flat 240px
  sidebar whose groups are the only part that scrolls, a 48px top row
  (breadcrumb, Find ⌘K, the open-report bell, the account menu) and one
  section in the main column under the F1 header (title, one sentence, at
  most one primary action, a width class). Phones get the sidebar as a
  drawer and a four-item bar at the bottom. It holds no data of its own:
  AdminPage passes the sections the person may open.

  Each group has its colour (GROUP_AREA): section glyphs sit on tiles in it,
  and the open section is tinted with the pen line at the edge, as in the
  member sidebar (docs/redesign/polish/research/admin-console.md).

  Keys: ⌘K / Ctrl+K Find, [ folds, ? lists them all, and g then a letter
  goes to a section (GO_KEYS). The bell lists what needs someone now
  (./attention.ts), and Find also takes a member's error reference (NG-…).
*/
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, Bug, CheckCircle2, ChevronRight, ChevronsLeft, ChevronsRight, Database, Download, Ellipsis, Keyboard, LayoutDashboard, Megaphone, Menu, Search, Server, Settings, Users, Flag, type LucideIcon } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Avatar } from '@/components/ui'
import { personPicture } from '@/lib/avatar'
import { LogoMark } from '@/components/brand/Logo'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/sc/command'
import { Dialog, DialogContent, DialogTitle } from '@/components/sc/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/sc/sheet'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { adminPath } from '../addresses'
import { attentionItems, type Attention, type AttentionItem } from './attention'
import { refOf } from './errors'
import { SETTINGS_TABS } from './settings'
import { BackLink } from './BackLink'
import './console-ink.css'
import './sections-ink.css'
import './cards-ink.css'

export type Width = 'small' | 'default' | 'full'
export interface InkSection {
  id: string
  label: string
  icon: LucideIcon
  sentence: string
  width: Width
  badge?: number | null
}
export interface InkGroup {
  id: string
  label: string
  items: InkSection[]
}
export type SiteState = 'public' | 'private' | 'maintenance'

const FOLD_KEY = 'nexora:admin:sidebar'
const STATE_WORD: Record<SiteState, string> = { public: 'Public', private: 'Private', maintenance: 'Maintenance' }
/** g, then this letter, opens the section. */
const GO_KEYS: Record<string, string> = { d: 'overview', u: 'users', m: 'moderation', j: 'jobs', n: 'announcements', s: 'site', e: 'errors', h: 'system', a: 'audit' }
const ATTENTION_ICON: Record<AttentionItem['id'], LucideIcon> = { reports: Flag, errors: Bug, server: Server, database: Database }
/** Each group's colour, from the site's area scale (styles/ink-premium.css): People violet, Content blue, Site jade, AI cyan, System orange. */
const GROUP_AREA: Record<string, string> = { overview: 'home', people: 'community', content: 'learn', site: 'practice', ai: 'engineering', system: 'progress' }

function readFold(): boolean | null {
  try {
    const v = localStorage.getItem(FOLD_KEY)
    return v === 'rail' ? true : v === 'open' ? false : null
  } catch {
    return null
  }
}

function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const f = () => setOn(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [query])
  return on
}

function typing(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null
  return !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)
}

interface Me {
  username: string
  role: string
  isOwner: boolean
}

export function InkConsole({
  groups,
  current,
  record,
  onGo,
  me,
  site,
  attention,
  onPeek,
  canExport,
  action,
  note,
  children,
}: {
  groups: InkGroup[]
  current: InkSection | null
  /** The open record's name (a member's username), shown as the last crumb. */
  record?: string | null
  onGo: (id: string) => void
  me: Me
  site: SiteState
  /** What needs someone now (the bell and the sidebar counts). */
  attention: Attention | null
  /** A pointer or the focus reached a section's link: its code can start loading. */
  onPeek?: (id: string) => void
  canExport: boolean
  /** The section's one primary action (F1), drawn in the header. */
  action?: ReactNode
  /** A note above the content (read-only access). */
  note?: ReactNode
  children: ReactNode
}) {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  // The member's own picture, the same as in the site's sidebar.
  const myPicture = user?.username === me.username ? personPicture(user) : null
  const myAvatar = user?.username === me.username && typeof user.avatar === 'string' ? user.avatar : null
  const phone = useMedia('(max-width: 639px)')
  const tablet = useMedia('(min-width: 640px) and (max-width: 1023px)')
  const [chosen, setChosen] = useState<boolean | null>(readFold)
  const folded = !phone && (chosen ?? tablet)
  const [peek, setPeek] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [find, setFind] = useState(false)
  const [keys, setKeys] = useState(false)
  const [bell, setBell] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const peekTimer = useRef<number | undefined>(undefined)
  const all = groups.flatMap((g) => g.items)
  const group = groups.find((g) => g.items.some((i) => i.id === current?.id))
  const has = (id: string) => all.some((i) => i.id === id)
  const alerts = attentionItems(attention).filter((a) => has(a.to))

  const fold = useCallback(
    (v: boolean) => {
      setChosen(v)
      setPeek(false)
      try {
        localStorage.setItem(FOLD_KEY, v ? 'rail' : 'open')
      } catch {
        /* a private window: the choice just isn't remembered */
      }
    },
    [],
  )

  const go = useCallback(
    (id: string) => {
      onGo(id)
      setDrawer(false)
      setFind(false)
      setPeek(false)
    },
    [onGo],
  )

  // The current item stays in view inside the list (never scrolls the page).
  useLayoutEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!list || !el) return
    const top = el.offsetTop - list.offsetTop
    if (top < list.scrollTop) list.scrollTop = top - 8
    else if (top + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + el.offsetHeight - list.clientHeight + 8
  }, [current?.id, folded])

  // ⌘K Find, [ folds, g + letter goes.
  useEffect(() => {
    let g = 0
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        e.stopPropagation()
        setFind((v) => !v)
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if (e.key === '?') {
        e.preventDefault()
        e.stopPropagation()
        setKeys(true)
        return
      }
      if (e.key === '[' && !phone) {
        fold(!folded)
        return
      }
      if (e.key === 'g') {
        g = Date.now()
        return
      }
      const to = GO_KEYS[e.key]
      if (to && Date.now() - g < 1000 && has(to)) {
        // The section on screen must not take the letter too (e exports members).
        e.preventDefault()
        e.stopPropagation()
        go(to)
      }
      g = 0
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const enter = () => {
    if (!folded) return
    window.clearTimeout(peekTimer.current)
    peekTimer.current = window.setTimeout(() => setPeek(true), 300)
  }
  const leave = () => {
    window.clearTimeout(peekTimer.current)
    setPeek(false)
  }
  const compact = folded && !peek

  const nav = (rail: boolean) => (
    <nav aria-label="Admin" className="aci-groups" ref={rail === compact ? listRef : undefined}>
      {groups.map((g) => (
        <div key={g.id} className="aci-group" data-area={GROUP_AREA[g.id] ?? 'staff'}>
          {rail ? <hr className="aci-group-gap" aria-hidden="true" /> : <p className="aci-group-label">{g.label}</p>}
          <ul>
            {g.items.map((it) => {
              const on = it.id === current?.id
              return (
                <li key={it.id}>
                  <a
                    href={adminPath(it.id)}
                    className="aci-item"
                    aria-current={on ? 'page' : undefined}
                    aria-label={rail ? (it.badge ? `${it.label}, ${it.badge} open` : it.label) : undefined}
                    title={rail ? it.label : undefined}
                    onPointerEnter={() => onPeek?.(it.id)}
                    onFocus={() => onPeek?.(it.id)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                      e.preventDefault()
                      go(it.id)
                    }}
                  >
                    <Icon icon={it.icon} size={16} className="aci-item-icon" />
                    {!rail && <span className="aci-item-label">{it.label}</span>}
                    {!!it.badge && (rail ? <span className="aci-dot" aria-hidden="true" /> : <span className="aci-count">{it.badge}</span>)}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )

  const side = (rail: boolean) => (
    <>
      <div className="aci-head">
        <Link to="/admin" className="aci-brand" aria-label="Admin dashboard">
          <LogoMark size={20} />
          {!rail && <span className="aci-brand-name">Admin</span>}
        </Link>
        {!rail && (
          <Link to={adminPath('site')} className="aci-site" title="Site settings">
            <span className="aci-statusdot" data-state={site} aria-hidden="true" />
            {STATE_WORD[site]}
          </Link>
        )}
      </div>
      {nav(rail)}
      <div className="aci-foot">
        <div className="aci-me" title={rail ? `@${me.username} · ${roleWord(me)}` : undefined}>
          <Avatar seed={me.username} name={me.username} src={myPicture} avatar={myAvatar} size="sm" />
          {!rail && (
            <span className="aci-me-text">
              <span className="aci-me-name">@{me.username}</span>
              <span className="aci-me-role">{roleWord(me)}</span>
            </span>
          )}
        </div>
        <div className="aci-foot-row">
          {rail ? (
            <Link to="/hub" className="aci-item" aria-label="Back to NexoraGuru" title="Back to NexoraGuru">
              <Icon icon={ArrowLeft} size={20} className="aci-item-icon" />
            </Link>
          ) : (
            <BackLink to="/hub">Back to NexoraGuru</BackLink>
          )}
          {!phone && (
            <button type="button" className="aci-fold" onClick={() => fold(!folded)} aria-expanded={!folded} aria-label={folded ? 'Expand the sidebar' : 'Fold the sidebar'} title="Fold the sidebar  [">
              <Icon icon={folded ? ChevronsRight : ChevronsLeft} size={16} />
            </button>
          )}
        </div>
      </div>
    </>
  )

  return (
    <div className="aci" data-folded={folded || undefined} data-peek={peek || undefined}>
      <a href="#admin-main" className="aci-skip">
        Skip to content
      </a>
      {!phone && (
        <aside className="aci-side" onMouseEnter={enter} onMouseLeave={leave}>
          {side(compact)}
        </aside>
      )}
      {phone && (
        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetContent side="left" className="aci-drawer" showCloseButton={false}>
            <SheetTitle className="sr-only">Admin sections</SheetTitle>
            {side(false)}
          </SheetContent>
        </Sheet>
      )}

      <div className="aci-main">
        <header className="aci-top">
          {phone && (
            <button type="button" className="aci-icon" onClick={() => setDrawer(true)} aria-label="Open admin sections">
              <Icon icon={Menu} size={20} />
            </button>
          )}
          <nav aria-label="Breadcrumb" className="aci-crumbs">
            <ol>
              <li className="aci-crumb-far">
                <Link to="/admin">Admin</Link>
              </li>
              {group && current?.id !== 'overview' && <li className="aci-crumb-far">{group.label}</li>}
              {current &&
                (record ? (
                  <li className="aci-crumb-far">
                    <Link to={adminPath(current.id)}>{current.label}</Link>
                  </li>
                ) : (
                  <li aria-current="page">{current.label}</li>
                ))}
              {record && <li aria-current="page">{record}</li>}
            </ol>
          </nav>
          <span className="aci-spacer" />
          <button type="button" className="aci-topfind" onClick={() => setFind(true)} aria-label="Find ⌘K" aria-keyshortcuts="Meta+K Control+K">
            <Icon icon={Search} size={16} />
            <span className="aci-topfind-text">Find</span>
            <kbd className="aci-kbd">⌘K</kbd>
          </button>
          <Popover open={bell} onOpenChange={setBell}>
            <PopoverTrigger className="aci-icon aci-bell" aria-label={alerts.length ? `${alerts.length} ${alerts.length === 1 ? 'thing needs' : 'things need'} you` : 'Nothing needs you'}>
              <Icon icon={Bell} size={20} />
              {alerts.length > 0 && <span className="aci-bell-n">{alerts.length}</span>}
            </PopoverTrigger>
            <PopoverContent align="end" className="aci-alerts">
              <p className="aci-alerts-h">Needs you</p>
              {alerts.length === 0 ? (
                <p className="aci-alerts-none">
                  <Icon icon={CheckCircle2} size={16} /> Nothing right now.
                </p>
              ) : (
                <ul>
                  {alerts.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setBell(false)
                          go(a.to)
                        }}
                      >
                        <Icon icon={ATTENTION_ICON[a.id]} size={16} />
                        <span>{a.text}</span>
                        <Icon icon={ChevronRight} size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger className="aci-icon aci-avatar" aria-label="Your account">
              <Avatar seed={me.username} name={me.username} src={myPicture} avatar={myAvatar} size="sm" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="aci-menu">
              <DropdownMenuItem onClick={() => navigate('/profile')}>Profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/hub')}>Back to NexoraGuru</DropdownMenuItem>
              {!phone && <DropdownMenuItem onClick={() => setKeys(true)}>Keyboard shortcuts</DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={async () => {
                  await logout()
                  navigate('/')
                }}
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main id="admin-main" className="aci-page" data-width={current?.width ?? 'default'} tabIndex={-1}>
          {current && (
            <div className="aci-pagehead">
              <div className="aci-pagehead-text">
                <h1 className="aci-title">{current.label}</h1>
                <p className="aci-sentence">{current.sentence}</p>
              </div>
              {action && <div className="aci-action">{action}</div>}
            </div>
          )}
          {note}
          <div className="aci-body">{children}</div>
        </main>

        {phone && (
          <nav className="aci-tabs" aria-label="Admin shortcuts">
            {(
              [
                ['overview', 'Dashboard', LayoutDashboard],
                ['users', 'Users', Users],
                ['moderation', 'Moderation', Flag],
              ] as const
            )
              .filter(([id]) => has(id))
              .map(([id, label, I]) => (
                <a
                  key={id}
                  href={adminPath(id)}
                  className="aci-tab"
                  aria-current={current?.id === id ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    go(id)
                  }}
                >
                  <Icon icon={I} size={20} />
                  <span>{label}</span>
                </a>
              ))}
            <button type="button" className="aci-tab" onClick={() => setDrawer(true)}>
              <Icon icon={Ellipsis} size={20} />
              <span>More</span>
            </button>
          </nav>
        )}
      </div>

      <ShortcutSheet open={keys} onOpenChange={setKeys} sections={all} />
      <AdminFind key={find ? 'open' : 'shut'} open={find} onOpenChange={setFind} groups={groups} onGo={go} canUsers={has('users')} canExport={canExport} has={has} onGoTo={(to) => { setFind(false); navigate(to) }} onKeys={() => { setFind(false); setKeys(true) }} onUser={(u) => { setFind(false); navigate(adminPath('users', u)) }} />
    </div>
  )
}

function roleWord(me: Me): string {
  if (me.isOwner) return 'Owner'
  return me.role.charAt(0).toUpperCase() + me.role.slice(1)
}

/** Words people type for each Settings tab. */
const SETTING_WORDS: Record<string, string[]> = {
  general: ['maintenance', 'private mode', 'site status'],
  access: ['sign-ups', 'registrations', 'early access', 'invite', 'features'],
  email: ['password reset', 'brevo', 'resend'],
  appearance: ['theme', 'look'],
  integrations: ['ipad notes', 'shortcut'],
}

function ShortcutSheet({ open, onOpenChange, sections }: { open: boolean; onOpenChange: (v: boolean) => void; sections: InkSection[] }) {
  const name = (id: string) => sections.find((s) => s.id === id)?.label
  const rows: [string, [string[], string][]][] = [
    ['Anywhere', [[['⌘', 'K'], 'Find a section, member or action'], [['['], 'Fold or open the sidebar'], [['?'], 'Show this list']]],
    ['Go to', Object.entries(GO_KEYS).flatMap(([k, id]): [string[], string][] => (name(id) ? [[['G', k.toUpperCase()], name(id)!]] : []))],
    ['In Users', [[['/'], 'Search'], [['F'], 'Filter'], [['J', 'K'], 'Next or previous member'], [['X'], 'Select'], [['Enter'], 'Open the member'], [['E'], 'Export']]],
  ]
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        <div className="aci-keys">
          {rows.map(([head, list]) => (
            <section key={head}>
              <h3>{head}</h3>
              <dl>
                {list.map(([ks, what]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>
                      {ks.map((k) => (
                        <kbd key={k} className="aci-kbd">
                          {k}
                        </kbd>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Admin ⌘K: a reference, sections, members, then actions (06 F0). */
function AdminFind({
  open,
  onOpenChange,
  groups,
  onGo,
  onUser,
  canUsers,
  canExport,
  has,
  onGoTo,
  onKeys,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  groups: InkGroup[]
  onGo: (id: string) => void
  onUser: (username: string) => void
  canUsers: boolean
  canExport: boolean
  has: (id: string) => boolean
  /** Opens an address inside Admin. */
  onGoTo: (to: string) => void
  onKeys: () => void
}) {
  const canSite = has('site')
  const [q, setQ] = useState('')
  const [found, setFound] = useState<{ term: string; users: { username: string; display_name?: string }[] }>({ term: '', users: [] })
  const term = q.trim()
  const ref = has('errors') ? refOf(term) : null
  const people = canUsers && term.length >= 2 && found.term === term ? found.users : []
  useEffect(() => {
    if (!canUsers || term.length < 2) return
    let live = true
    const t = window.setTimeout(() => {
      api
        .get<{ users: { username: string; display_name?: string }[] }>('/api/admin/users', { query: { q: term, limit: 6 } })
        .then((r) => live && setFound({ term, users: r.users ?? [] }))
        .catch(() => live && setFound({ term, users: [] }))
    }, 200)
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [term, canUsers])
  const change = (v: boolean) => {
    if (!v) setQ('')
    onOpenChange(v)
  }

  return (
    <CommandDialog open={open} onOpenChange={change} title="Find in Admin" description="Sections, members and actions">
      <Command>
        <CommandInput placeholder="Find a section, a member or an action…" value={q} onValueChange={setQ} autoFocus />
        <CommandList>
          <CommandEmpty>Nothing by that name.</CommandEmpty>
          {ref && (
            <CommandGroup heading="Device errors">
              <CommandItem value={`reference ${ref}`} keywords={[q]} onSelect={() => onGoTo(`${adminPath('errors')}?ref=${ref}`)}>
                <Icon icon={Bug} size={16} />
                <span>Find the error {ref}</span>
              </CommandItem>
            </CommandGroup>
          )}
          {groups.map((g) => (
            <CommandGroup key={g.id} heading={g.label}>
              {g.items.map((it) => (
                <CommandItem key={it.id} value={`section ${it.label}`} keywords={[g.label]} onSelect={() => onGo(it.id)}>
                  <Icon icon={it.icon} size={16} />
                  <span>{it.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          {people.length > 0 && (
            <CommandGroup heading="Members">
              {people.map((p) => (
                <CommandItem key={p.username} value={`member ${p.username} ${p.display_name ?? ''}`} keywords={[q]} onSelect={() => onUser(p.username)}>
                  <Avatar seed={p.username} name={p.display_name || p.username} size="xs" />
                  <span>{p.display_name || p.username}</span>
                  <span className="aci-find-sub">@{p.username}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading="Actions">
              {has('announcements') && (
                <CommandItem value="action post an announcement banner notification" onSelect={() => onGo('announcements')}>
                  <Icon icon={Megaphone} size={16} />
                  <span>Post an announcement</span>
                </CommandItem>
              )}
              {canExport && (
                <CommandItem
                  value="action export users csv"
                  onSelect={() => {
                    change(false)
                    window.location.assign('/api/admin/export/users')
                  }}
                >
                  <Icon icon={Download} size={16} />
                  <span>Export users as CSV</span>
                </CommandItem>
              )}
              {canSite &&
                SETTINGS_TABS.map((t) => (
                  <CommandItem key={t.id} value={`settings ${t.label}`} keywords={SETTING_WORDS[t.id] ?? []} onSelect={() => onGoTo(`${adminPath('site')}${t.id === 'general' ? '' : `?tab=${t.id}`}`)}>
                    <Icon icon={Settings} size={16} />
                    <span>Settings: {t.label}</span>
                  </CommandItem>
                ))}
              <CommandItem value="keyboard shortcuts keys help" onSelect={onKeys}>
                <Icon icon={Keyboard} size={16} />
                <span>Keyboard shortcuts</span>
              </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
