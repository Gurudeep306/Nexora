import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarCheck, CornerDownLeft, Loader2, Moon, Network, Search, SearchX, Sun, User } from 'lucide-react'
import { iconComponent } from '@/components/icon/iconComponent'
import { Highlight, Kbd } from '@/components/ui'
import { openAssistantEvent } from '@/context/AgentContext'
import { useActionList } from '@/voice/actions/useVoiceAction'
import { cn } from '@/lib/utils'
import { fadeInOut, popIn } from '@/lib/motion'
import { PlatformBadge } from '@/components/shared/PlatformBadge'
import type { Problem } from '@/components/problems/types'
import { useProblemSearch } from '@/lib/problemSearch'
import { pushRecentSearch, useRecentSearches } from '@/lib/recentSearches'
import { describeRecent, pageMatches, usePageEntries } from './searchSources'
import { ClearRecents } from './ClearRecents'
import { LESSON_GROUP, LESSON_ICON, useLessonSearch } from '@/lib/lessonSearch'
// Theme entries (Theme Centre)
import { useTheme } from '@/context/ThemeContext'
import { THEMES } from '@/theme/styles'
import { paletteMounted, paletteQueued } from './palette'

type Group = 'Recent' | 'Go to' | 'Lessons' | 'Subjects' | 'Skills' | 'Pages' | 'Problems' | 'Themes' | 'Actions' | 'Try instead'

type Item = {
  id: string
  group: Group
  label: string
  hint?: string
  shortcut?: string
  keywords?: string
  icon: React.ComponentType<{ className?: string }>
  problem?: Problem
  /** Don't mark the query inside this label. */
  plain?: boolean
  run: () => void | Promise<void>
}

export { openCommandPalette } from './palette'

/**
 * ⌘K / Ctrl+K command palette — jump to any page, search the problem library,
 * pick a random problem, or run quick actions, all from the keyboard.
 */
export function CommandPalette() {
  // Loaded after the page is idle (AppLayout); a ⌘K pressed before that opens it now.
  const [open, setOpen] = useState(paletteQueued)
  useEffect(() => paletteMounted(), [])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { setLook, mode, setAppearance } = useTheme()
  const pages = usePageEntries()
  const recents = useRecentSearches()
  const q = query.trim()
  const { results, loading: problemsLoading, settled } = useProblemSearch(query, { enabled: open })
  const lessonSearch = useLessonSearch(query, { enabled: open })
  const searching = problemsLoading || lessonSearch.loading

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActive(0)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A page with its own ⌘K / "/" (the Nexus search) handles it first.
      if (e.defaultPrevented) return
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) ||
        (e.target as HTMLElement)?.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        setOpen(true)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('nexora:palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('nexora:palette', onOpen)
    }
  }, [open])

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  const go = useCallback(
    (to: string, external?: boolean) => {
      close()
      if (external) window.location.href = to
      else navigate(to)
    },
    [close, navigate],
  )

  const lower = q.toLowerCase()
  const pageHits = useMemo(() => (q ? pages.filter((n) => pageMatches(n, q)) : pages), [pages, q])
  const themeHits = useMemo(
    () => (q.length >= 2 ? THEMES.filter((t) => `${t.name} ${t.tagline} ${t.forWho ?? ''}`.toLowerCase().includes(lower)).slice(0, 5) : []),
    [q, lower],
  )

  // Quick actions come from the Action Graph (voice/actions): the same list
  // voice commands and the shortcut sheet use, enriched with instant navigation & theme actions.
  const registry = useActionList()
  const actions = useMemo<Item[]>(() => {
    const registryItems: Item[] = registry
      .filter((a) => a.palette !== false)
      .map((a) => ({
        id: `act:${a.id}`,
        group: 'Actions' as Group,
        label: a.title,
        hint: a.hint,
        icon: iconComponent((a.icon ?? 'sparkles') as Parameters<typeof iconComponent>[0]),
        run: () => {
          close()
          void a.run({})
        },
      }))

    const hasThemeToggle = registryItems.some((a) => /light|dark|appearance|toggle theme/i.test(a.label))
    const builtIn: Item[] = [
      ...(!hasThemeToggle
        ? [
            {
              id: 'act:toggle-appearance',
              group: 'Actions' as Group,
              label: mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
              hint: mode === 'dark' ? 'Light' : 'Dark',
              keywords: 'theme appearance light dark mode toggle color',
              icon: mode === 'dark' ? Sun : Moon,
              run: () => {
                close()
                setAppearance(mode === 'dark' ? 'light' : 'dark')
              },
            },
          ]
        : []),
      {
        id: 'act:jump-gate-daily',
        group: 'Actions' as Group,
        label: 'Jump to GATE Daily',
        hint: 'GATE',
        keywords: 'gate daily question streak practice potd',
        icon: CalendarCheck,
        run: () => {
          pushRecentSearch({ kind: 'page', label: 'GATE Daily', to: '/gate/daily' })
          go('/gate/daily')
        },
      },
      {
        id: 'act:jump-nexus-map',
        group: 'Actions' as Group,
        label: 'Jump to Nexus Skill Map',
        hint: 'Nexus',
        keywords: 'nexus skill map graph tree roadmap mastery',
        icon: Network,
        run: () => {
          pushRecentSearch({ kind: 'page', label: 'Nexus Skill Map', to: '/nexus' })
          go('/nexus')
        },
      },
      {
        id: 'act:jump-profile',
        group: 'Actions' as Group,
        label: 'Jump to Profile',
        hint: 'Account',
        keywords: 'profile user stats account bio',
        icon: User,
        run: () => {
          pushRecentSearch({ kind: 'page', label: 'Profile', to: '/profile' })
          go('/profile')
        },
      },
    ]

    return [...builtIn, ...registryItems]
  }, [registry, close, mode, setAppearance, go])

  const askAi = useMemo<Item>(
    () => ({
      id: 'act:assistant',
      group: 'Actions',
      label: q.length >= 2 ? `Ask NexoraGuru AI: “${q}”` : 'Ask NexoraGuru AI',
      plain: true,
      shortcut: '⌘J',
      icon: iconComponent('sparkles'),
      run: () => {
        close()
        openAssistantEvent(q.length >= 2 ? q : undefined)
      },
    }),
    [q, close],
  )

  const searchAll = useMemo<Item>(
    () => ({
      id: 'act:search-all',
      group: 'Problems',
      label: `Search all problems for “${q}”`,
      plain: true,
      icon: iconComponent('search'),
      run: () => {
        pushRecentSearch({ kind: 'query', q })
        go(`/problems?q=${encodeURIComponent(q)}`)
      },
    }),
    [q, go],
  )

  const actionMatches = useCallback(
    (item: Item, term: string) =>
      item.label.toLowerCase().includes(term) ||
      Boolean(item.hint?.toLowerCase().includes(term)) ||
      Boolean(item.keywords?.toLowerCase().includes(term)),
    [],
  )

  // Nothing matched: the query got no page, problem, theme or action.
  const noMatches =
    q.length >= 2 &&
    settled &&
    results.length === 0 &&
    !lessonSearch.loading &&
    lessonSearch.hits.length === 0 &&
    pageHits.length === 0 &&
    themeHits.length === 0 &&
    !actions.some((i) => actionMatches(i, lower))

  const items = useMemo<Item[]>(() => {
    if (!q) {
      const recent: Item[] = recents.slice(0, 5).map((r, i) => {
        const d = describeRecent(r)
        return {
          id: `recent:${i}`,
          group: 'Recent',
          label: d.label,
          hint: d.hint,
          icon: d.icon,
          run: () => (r.kind === 'query' ? setQuery(r.q) : go(r.to)),
        }
      })
      const goTo = pages.map<Item>((n) => ({
        id: `page:${n.to}`,
        group: 'Go to',
        label: n.label,
        hint: n.section,
        icon: iconComponent(n.icon),
        run: () => {
          pushRecentSearch({ kind: 'page', label: n.label, to: n.to, icon: n.icon })
          go(n.to, n.external)
        },
      }))
      return [...recent, ...actions, askAi, ...goTo]
    }
    if (noMatches) {
      return [{ ...searchAll, group: 'Try instead' }, { ...askAi, group: 'Try instead' }]
    }
    const lessonItems = lessonSearch.hits.map<Item>((h) => ({
      id: h.id,
      group: LESSON_GROUP[h.kind] as Group,
      label: h.label,
      hint: h.hint,
      icon: iconComponent(LESSON_ICON[h.kind]),
      run: () => {
        pushRecentSearch({ kind: 'page', label: h.label, to: h.to, icon: LESSON_ICON[h.kind] })
        go(h.to)
      },
    }))
    const pageItems = pageHits.map<Item>((n) => ({
      id: `page:${n.to}`,
      group: 'Pages',
      label: n.label,
      hint: n.section,
      icon: iconComponent(n.icon),
      run: () => {
        pushRecentSearch({ kind: 'page', label: n.label, to: n.to, icon: n.icon })
        go(n.to, n.external)
      },
    }))
    const problemItems: Item[] = q.length >= 2
      ? [
          ...results.map<Item>((p) => ({
            id: `problem:${p.id}`,
            group: 'Problems',
            label: p.title,
            hint: `${p.problem_id}${p.rating ? ` · ${p.rating}` : ''}`,
            icon: iconComponent('problems'),
            problem: p,
            run: () => {
              pushRecentSearch({ kind: 'problem', label: p.title, to: `/solve/${p.id}`, hint: p.platform })
              go(`/solve/${p.id}`)
            },
          })),
          searchAll,
        ]
      : []
    // Typing a theme's name offers to apply it directly.
    const themeItems: Item[] = themeHits.map((p) => ({
      id: `theme:${p.id}`,
      group: 'Themes',
      label: `Use theme: ${p.name}`,
      hint: p.tagline,
      icon: iconComponent('palette'),
      run: () => {
        close()
        setLook({ style: p.id })
      },
    }))
    const actionItems = [...actions.filter((i) => actionMatches(i, lower)), askAi]
    return [...lessonItems, ...pageItems, ...problemItems, ...themeItems, ...actionItems]
  }, [q, lower, recents, pages, pageHits, results, themeHits, actions, actionMatches, askAi, searchAll, noMatches, go, close, setLook, lessonSearch.hits])

  useEffect(() => setActive(0), [q, results.length, lessonSearch.hits.length, noMatches])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      void items[active]?.run()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
  }

  let lastGroup = ''
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[1050] flex items-start justify-center p-3 pt-[10vh] sm:p-4 sm:pt-[14vh]" onKeyDown={onKeyDown}>
          <motion.div data-ui="scrim" className="absolute inset-0 bg-bg-app/65 backdrop-blur-[4px]" {...fadeInOut} onClick={close} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            data-ui="sheet"
            className="pop-surface relative flex max-h-[min(36rem,80vh)] w-full max-w-[640px] flex-col overflow-hidden !rounded-[12px] border border-border/90 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.5)]"
            {...popIn}
          >
            <div className="flex shrink-0 items-center gap-3 border-b border-border/80 px-4">
              {searching ? (
                <Loader2 className="size-[17px] shrink-0 animate-spin text-text-muted" aria-hidden="true" />
              ) : (
                <Search className="size-[17px] shrink-0 text-text-muted" aria-hidden="true" />
              )}
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search lessons, problems, pages…"
                aria-label="Command palette search"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
                className="h-[52px] w-full bg-transparent text-[14.5px] tracking-[-0.01em] text-text-primary outline-none placeholder:text-text-muted/85 focus-visible:outline-none"
              />
              <Kbd className="hidden h-5.5 !rounded-[6px] border-border/80 bg-bg-surface/90 px-1.5 text-[10.5px] text-text-muted shadow-none sm:inline-flex">
                Esc
              </Kbd>
            </div>
            <div ref={listRef} id="palette-list" role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
              {noMatches && (
                <div className="flex flex-col items-center px-6 pt-7 pb-5 text-center">
                  <span className="flex size-10 items-center justify-center rounded-[10px] ui-solid bg-bg-surface text-text-muted">
                    <SearchX className="size-[18px]" aria-hidden="true" />
                  </span>
                  <p className="mt-3 mb-0 text-[13.5px] font-medium text-text-primary">No results for “{q}”</p>
                  <p className="mt-1 mb-0 max-w-xs text-[12.5px] text-text-secondary">
                    Nothing in lessons, pages, problem titles, themes or actions. Check the spelling, or try one of these.
                  </p>
                </div>
              )}
              {items.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : null
                lastGroup = item.group
                const Icon = item.icon
                const isActive = i === active
                return (
                  <div key={item.id}>
                    {header && (
                      <div className={cn('flex items-center justify-between px-2.5 pb-1', i === 0 && !noMatches ? 'pt-1.5' : 'pt-3.5')}>
                        <span data-ui="group-title" className="text-[11px] font-medium tracking-[0.02em] text-text-muted">
                          {header}
                          {header === 'Problems' && searching && <span className="ml-2 text-text-muted/80">Searching…</span>}
                        </span>
                        {header === 'Recent' && <ClearRecents />}
                      </div>
                    )}
                    <button
                      id={`palette-${item.id}`}
                      data-index={i}
                      role="option"
                      aria-selected={isActive}
                      onMouseMove={() => setActive(i)}
                      onClick={() => void item.run()}
                      className={cn(
                        'flex h-9.5 w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-left text-[13.5px] transition-colors duration-100 active:!scale-100',
                        isActive ? 'bg-text-primary/[0.07] text-text-primary' : 'text-text-secondary',
                      )}
                    >
                      <Icon className={cn('size-4 shrink-0 transition-colors', isActive ? 'text-text-primary' : 'text-text-muted')} />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {item.plain ? item.label : <Highlight text={item.label} query={q} />}
                      </span>
                      {item.problem ? (
                        <>
                          {item.hint && (
                            <span className="hidden shrink-0 font-mono text-[11px] text-text-muted tabular-nums sm:inline">
                              {item.hint}
                            </span>
                          )}
                          <PlatformBadge platform={item.problem.platform} className="rounded-[6px]" />
                        </>
                      ) : item.shortcut ? (
                        <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface/90 px-1.5 text-[10.5px] text-text-muted shadow-none">
                          {item.shortcut}
                        </Kbd>
                      ) : (
                        item.hint && (
                          <span className="max-w-[42%] min-w-0 shrink truncate text-[12px] text-text-muted">
                            {item.hint}
                          </span>
                        )
                      )}
                      <CornerDownLeft
                        className={cn('size-3.5 shrink-0 text-text-muted transition-opacity', isActive ? 'opacity-100' : 'opacity-0')}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )
              })}
            </div>
            <div className="flex shrink-0 items-center gap-4 border-t border-border/80 bg-bg-surface/70 px-4 py-2 text-[11px] text-text-muted">
              <span className="flex items-center gap-1.5">
                <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface px-1 shadow-none">↑</Kbd>
                <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface px-1 shadow-none">↓</Kbd>
                <span>navigate</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface px-1 shadow-none">
                  <CornerDownLeft className="size-2.5" />
                </Kbd>
                <span>select</span>
              </span>
              <span className="ml-auto hidden items-center gap-1.5 sm:flex">
                <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface px-1.5 shadow-none">?</Kbd>
                <span>shortcuts</span>
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
