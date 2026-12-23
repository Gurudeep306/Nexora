/*
  The ⌘K palette under Nexora Ink (docs/redesign/02-shell.md §6), on cmdk
  1.1.1 (MIT) through the kit's command parts. One door to places, lessons,
  problems, GATE questions, people and actions, by name, alias or a spoken
  phrase (Hinglish too), that teaches its own shortcuts.

  Empty (the premium brief, 2026-12-18: nothing hidden): Recent (3), On this
  page (3), Go to (every area but this one) and More places (Explore, past
  questions, review, inbox, settings), each row's icon in its area colour. Typing:
  every source searched at once, at most 8 rows by score, a "More in …" row
  for a group with more (a nested page lists them all), and "Ask Guru" last.
  Nested pages: Theme, Sidebar, Start focus timer, Go to GATE, More. Rare or
  dangerous actions (Sign out) only when typed, with a confirm row. No
  animation; the same key closes it. In a test only the exam's own actions.
*/
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@/components/sc/command'
import { Kbd } from '@/components/sc/kbd'
import { Icon } from '@/components/icon/Icon'
import type { LineIconName } from '@/icons/line/data'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import { openAssistantEvent } from '@/context/AgentContext'
import { api } from '@/lib/api'
import { announce } from '@/lib/announce'
import { featureForPath } from '@/lib/site'
import { useLessonSearch } from '@/lib/lessonSearch'
import { useProblemSearch } from '@/lib/problemSearch'
import { pushRecentSearch, useRecentSearches } from '@/lib/recentSearches'
import { PLANS, focus as focusTimer, useFocus } from '@/lib/focusTimer'
import { useActionList } from '@/voice/actions/useVoiceAction'
import { GLOBAL_SPECS } from '@/voice/actions/globalSpecs'
import { FEATURE_GROUPS } from '@/pages/explore/features'
import { paletteMounted, paletteQueued, takePaletteQuery } from '@/components/layout/palette'
import { openShortcuts } from '@/components/layout/ShortcutsDialog'
import { AREAS, PLACES, focusMode, staffItems, areaOf } from '../nav'
import { areaHue } from '@/components/ink/areas'
import { cleanSearch, pin, setAccount, setDevice, unpin, useShell, MAX_PINS } from '../shellStore'
import { reloadToUpdate, useUpdate } from '../feedback/UpdateBanner'
import { useViewport } from '../useViewport'
import { openCustomize } from '../customize'

// Phones have no mic in the top bar: it sits in this sheet's input (02 §4, §6).
const VoiceButton = lazy(() => import('@/voice/VoiceButton').then((m) => ({ default: m.VoiceButton })))
import { companyHref, jobHref, type Suggestions } from '@/pages/jobs/jobsData'
import { prefetchNow } from '@/lib/prefetchIntent'
import { WEIGHT, capRows, promote, rank, textScore, type Candidate, type Ranked, type Source } from './rank'
import { matchCommand } from '@/voice/actions/match'
import { HUB_OPEN } from '@/pages/engineering/release'

const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
// Actions GlobalActions registers on every page: not "On this page". The old theme picker and
// avatar studio retire under Ink (D39: Light and Dark only; D22: monograms), so ⌘K leaves them out.
const GLOBAL_IDS = new Set([...GLOBAL_SPECS.map((s) => s.id), 'look.theme.open', 'settings.avatar', 'teacher.studio'])
const RETIRED = new Set(['look.theme.open', 'settings.avatar'])
const GATE_SECTIONS: [string, string][] = [
  ['Home', '/gate'], ['Past questions', '/gate/pyqs'], ['Tests', '/gate/tests'], ['Review', '/gate/review'], ['Report', '/gate/report'],
  ['Syllabus', '/gate/syllabus'], ['Planner', '/gate/planner'], ['Notebook', '/gate/notebook'], ['Lessons', '/gate/lessons'], ['Leaderboard', '/gate/leaderboard'],
]

interface Item extends Candidate {
  icon?: LineIconName
  /** Right side: a hint (where it lives) or key caps, never both. */
  hint?: string
  caps?: string[]
  run: () => void
  /** Keep the palette open after running (opens a nested page). */
  stay?: boolean
  /** Where it goes, so the highlighted row starts loading at once (02 §21.3). */
  to?: string
}

type Page = { id: 'root' } | { id: 'theme' } | { id: 'sidebar' } | { id: 'timer' } | { id: 'gate' } | { id: 'signout' } | { id: 'more'; group: string }
const PAGE_TITLE: Record<string, string> = { theme: 'Theme', sidebar: 'Sidebar', timer: 'Focus timer', gate: 'GATE', signout: 'Sign out', more: 'More' }

function capsOf(keys: string[] | undefined): string[] | undefined {
  if (!keys?.length) return undefined
  return keys.map((k) => (/^(⌘|mod|cmd|meta|ctrl)$/i.test(k) ? (MAC ? '⌘' : 'Ctrl') : k === 'Alt' && MAC ? '⌥' : k))
}

/** The label with the matched part in weight 600 (not colour, §6 Row). */
function Marked({ text, q }: { text: string; q: string }) {
  const at = q ? text.toLowerCase().indexOf(q.trim().toLowerCase()) : -1
  if (at < 0) return <>{text}</>
  const end = at + q.trim().length
  return (
    <>
      {text.slice(0, at)}
      <b className="pal-mark">{text.slice(at, end)}</b>
      {text.slice(end)}
    </>
  )
}

/** A GATE question or person search, debounced and cancelled when the query changes. */
function useRemote<T>(path: string, key: string, query: string, enabled: boolean, pick: (r: unknown) => T[], extra?: Record<string, number>): { items: T[]; failed: boolean; retry: () => void } {
  const [state, setState] = useState<{ q: string; items: T[]; failed: boolean }>({ q: '', items: [], failed: false })
  const [nonce, setNonce] = useState(0)
  const q = query.trim()
  useEffect(() => {
    if (!enabled || q.length < 2) return
    const ctl = new AbortController()
    const t = setTimeout(() => {
      api
        .get<unknown>(path, { query: { [key]: q, limit: 5, ...extra }, signal: ctl.signal })
        .then((r) => setState({ q, items: pick(r), failed: false }))
        .catch((e) => !ctl.signal.aborted && setState({ q, items: [], failed: !!e }))
    }, 160)
    return () => {
      ctl.abort()
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key, q, enabled, nonce])
  const current = enabled && state.q === q
  return { items: current ? state.items : [], failed: current && state.failed, retry: () => setNonce((n) => n + 1) }
}

interface GateQ { id: string; text?: string; exam?: string; year?: number; number?: string }
interface JobHit { id: string; label: string; hint?: string; to: string }
const jobHits = (r: unknown): JobHit[] => {
  const s = r as Partial<Suggestions>
  return [
    ...(s.companies ?? []).map((c) => ({ id: `company:${c.id}`, label: c.label, hint: c.count ? `${c.count} ${c.count === 1 ? 'opening' : 'openings'} in India` : `${c.open} abroad`, to: companyHref(c.id) })),
    ...(s.openings ?? []).map((o) => ({ id: `opening:${o.id}`, label: o.title, hint: [o.company, o.place].filter(Boolean).join(' · '), to: jobHref(o.id, o.title) })),
  ]
}
interface Person { username: string; display_name?: string | null }

/** Places worth one tap from the empty palette that are not areas (true addresses; Explore lists every feature). */
const EXTRA_PLACES: { label: string; to: string; icon: LineIconName }[] = [
  { label: 'Past GATE questions', to: '/gate/pyqs', icon: 'gate' },
  { label: 'Review queue', to: '/gate/review', icon: 'review' },
  ...(HUB_OPEN ? [{ label: 'How Software Works', to: '/engineering', icon: 'courses' as const }] : []),
  { label: 'Contests', to: '/contests', icon: 'practice' },
]

export function Palette() {
  const [open, setOpen] = useState(paletteQueued)
  useEffect(() => paletteMounted(), [])
  const [query, setQuery] = useState(() => takePaletteQuery() ?? '')
  const [stack, setStack] = useState<Page[]>([{ id: 'root' }])
  const page = stack[stack.length - 1]
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const { logout } = useAuth()
  const { isStaff, previewAsMember, pathOn, featureOn } = useSite()
  const { mode, setAppearance } = useTheme()
  const { account } = useShell()
  const timer = useFocus()
  const updateReady = useUpdate()
  const exam = focusMode(pathname) === 'exam'
  const returnTo = useRef<HTMLElement | null>(null)
  const phone = useViewport() === 'phone'

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setStack([{ id: 'root' }])
  }, [])

  // A voice command (or anything else) that moves to another page closes the palette.
  const openedAt = useRef(pathname)
  useEffect(() => {
    if (open) openedAt.current = pathname
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  useEffect(() => {
    if (open && pathname !== openedAt.current) close()
  }, [pathname, open, close])

  // ⌘K / Ctrl+K toggles anywhere (the same key closes it); "/" opens when not typing and single keys are on.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return
      const el = e.target as HTMLElement | null
      const typing = !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable || !!el.closest?.('.monaco-editor, .cm-editor, [data-board]'))
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        // Closing by the key forgets the words, as Escape does.
        if (open) close()
        else {
          returnTo.current = document.activeElement as HTMLElement | null
          setOpen(true)
        }
      } else if (e.key === '/' && !typing && !open && account.singleKeys && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        returnTo.current = document.activeElement as HTMLElement | null
        setOpen(true)
      }
    }
    const onOpen = (e: Event) => {
      returnTo.current = document.activeElement as HTMLElement | null
      // ?k=<query> (02 §21.6) opens the palette already searching.
      const q = (e as CustomEvent<{ q?: string } | undefined>).detail?.q
      if (typeof q === 'string') {
        takePaletteQuery()
        setQuery(q)
      }
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('nexora:palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('nexora:palette', onOpen)
    }
  }, [open, close, account.singleKeys])

  const go = useCallback(
    (to: string, recent?: { label: string; kind: 'page' | 'problem'; hint?: string }) => {
      if (recent) pushRecentSearch({ kind: recent.kind, label: recent.label, to, ...(recent.kind === 'problem' ? { hint: recent.hint } : {}) })
      close()
      navigate(to)
    },
    [close, navigate],
  )
  const push = (p: Page) => {
    setQuery('')
    setStack((s) => [...s, p])
  }

  const q = query.trim()
  const searching = open && page.id === 'root' && !exam
  const lessons = useLessonSearch(query, { enabled: searching && q.length >= 2, limit: 12 })
  const problems = useProblemSearch(query, { enabled: searching, limit: 12 })
  const gate = useRemote<GateQ>('/api/gate/questions', 'q', query, searching && pathOn('/gate') && featureOn('gate') && q.length >= 3, (r) => ((r as { questions?: GateQ[] }).questions ?? []))
  const people = useRemote<Person>('/api/social/search', 'q', query, searching && pathOn('/social') && featureOn('social'), (r) => ((r as { users?: Person[] }).users ?? []))
  const jobs = useRemote<JobHit>('/api/jobs/suggest', 'q', query, searching && pathOn('/jobs') && q.length >= 3, jobHits, { openings: 5 })
  const recents = useRecentSearches()
  const actions = useActionList()
  const here = `${pathname}${cleanSearch(search)}`
  const pinned = account.pins.some((p) => p.to === here)
  const pageTitle = typeof document !== 'undefined' ? document.title.replace(/ — NexoraGuru$/, '') : here

  /* ── candidates ─────────────────────────────────────────────────────────── */

  const actionItem = (a: (typeof actions)[number], source: Source): Item => ({
    id: `action:${a.id}`,
    source,
    label: a.title,
    keywords: [...(a.say.en ?? []), ...(a.say.hi ?? [])].filter((p) => !p.includes('{')),
    caps: capsOf(a.keys),
    typedOnly: a.id === 'auth.logout',
    run: () => {
      close()
      void a.run({})
    },
  })
  const usable = actions.filter((a) => a.palette !== false && !Object.keys(a.args ?? {}).length && a.id !== 'auth.logout' && !RETIRED.has(a.id))
  const pageActions: Item[] = usable.filter((a) => !GLOBAL_IDS.has(a.id)).map((a) => actionItem(a, 'page-action'))

  const shellActions: Item[] = useMemo(() => {
    const list: Item[] = [
      pinned
        ? { id: 'shell:unpin', source: 'action', label: 'Unpin this page', keywords: ['sidebar', 'shortcut'], run: () => (unpin(here), close()) }
        : { id: 'shell:pin', source: 'action', label: account.pins.length >= MAX_PINS ? `Pin this page (you can pin ${MAX_PINS}; unpin one first)` : 'Pin this page', keywords: ['sidebar', 'shortcut', 'bookmark'], run: () => (account.pins.length < MAX_PINS && pin(here, pageTitle), close()) },
      { id: 'shell:copy', source: 'action', label: 'Copy page link', keywords: ['share', 'url', 'link'], run: () => (void navigator.clipboard?.writeText(new URL(here, location.origin).href), close()) },
      { id: 'shell:theme', source: 'action', label: 'Theme', hint: mode === 'dark' ? 'Dark' : 'Light', keywords: ['light', 'dark', 'appearance', 'mode', 'raat', 'din'], stay: true, run: () => push({ id: 'theme' }) },
      { id: 'shell:sidebar', source: 'action', label: 'Sidebar', caps: [MAC ? '⌘' : 'Ctrl', '\\'], keywords: ['expand', 'collapse', 'hide', 'icons'], stay: true, run: () => push({ id: 'sidebar' }) },
      { id: 'shell:timer', source: 'action', label: timer.phase === 'idle' ? 'Start focus timer' : 'Stop focus timer', keywords: ['pomodoro', 'focus', 'timer', 'study'], stay: timer.phase === 'idle', run: () => (timer.phase === 'idle' ? push({ id: 'timer' }) : (focusTimer.reset(), close())) },
      { id: 'shell:dnd', source: 'action', label: account.dnd ? 'Turn off do not disturb' : 'Turn on do not disturb', keywords: ['quiet', 'mute', 'notifications', 'dnd'], run: () => (setAccount({ dnd: !account.dnd }), close()) },
      { id: 'shell:keys', source: 'action', label: 'Keyboard shortcuts', caps: ['?'], keywords: ['keys', 'hotkeys'], run: () => (close(), openShortcuts()) },
      { id: 'shell:gate', source: 'place', label: 'Go to GATE', keywords: ['gate sections', 'pyqs', 'mock'], stay: true, run: () => push({ id: 'gate' }) },
      { id: 'shell:signout', source: 'action', label: 'Sign out', keywords: ['log out', 'logout'], typedOnly: true, stay: true, run: () => push({ id: 'signout' }) },
    ]
    if (updateReady) list.unshift({ id: 'shell:update', source: 'action', label: 'Reload to update', keywords: ['update', 'new version', 'refresh'], run: () => reloadToUpdate() })
    if (featureOn('ai_tutor')) list.push({ id: 'shell:ask', source: 'action', label: 'Ask Guru', caps: [MAC ? '⌘' : 'Ctrl', 'J'], keywords: ['ai', 'assistant', 'help', 'doubt'], run: () => (close(), openAssistantEvent()) })
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned, here, account.pins.length, account.dnd, mode, timer.phase, featureOn, updateReady])
  const otherActions: Item[] = [...shellActions, ...usable.filter((a) => GLOBAL_IDS.has(a.id) && !['palette.open', 'shortcuts.open', 'assistant.open'].includes(a.id)).map((a) => actionItem(a, 'action'))]

  const places: Item[] = useMemo(() => {
    const out: Item[] = []
    for (const a of AREAS) {
      if (!pathOn(a.to) || !featureOn(featureForPath(a.to))) continue
      out.push({ id: `place:${a.id}`, source: 'place', label: a.label, icon: a.icon, go: a.go, caps: ['G', a.go.toUpperCase()], keywords: [...a.say.en, ...(a.say.hi ?? [])], to: a.to, run: () => go(a.to, { kind: 'page', label: a.label }) })
    }
    for (const p of PLACES) {
      if (p.staffOnly && !isStaff) continue
      out.push({ id: `place:${p.id}`, source: 'place', label: p.label, icon: p.icon, go: p.go, caps: ['G', p.go.toUpperCase()], to: p.to, run: () => go(p.to, { kind: 'page', label: p.label }) })
    }
    for (const s of staffItems(isStaff, previewAsMember, import.meta.env.DEV)) if (s.id !== 'admin') out.push({ id: `place:staff:${s.id}`, source: 'place', label: s.label, icon: 'admin', to: s.to, run: () => go(s.to, { kind: 'page', label: s.label }) })
    const seen = new Set(out.map((o) => o.label.toLowerCase()))
    for (const g of FEATURE_GROUPS)
      for (const f of g.items) {
        if (f.action || seen.has(f.name.toLowerCase()) || !pathOn(f.to.split('?')[0])) continue
        out.push({ id: `feature:${f.id}`, source: 'place', label: f.name, hint: f.where, icon: areaOf(f.to.split('?')[0], f.to.split('?')[1])?.icon, keywords: f.tags ? f.tags.split(/[\s,;]+/).filter(Boolean) : [], to: f.to, run: () => go(f.to, { kind: 'page', label: f.name }) })
      }
    return out
  }, [pathOn, featureOn, isStaff, previewAsMember, go])

  const lessonItems: Item[] = lessons.hits.map((h) => ({ id: `lesson:${h.id}`, source: 'lesson', label: h.label, hint: h.hint, icon: h.kind === 'skill' ? 'report' : 'courses', to: h.to, run: () => go(h.to, { kind: 'page', label: h.label }) }))
  const problemItems: Item[] = problems.results.map((p) => ({ id: `problem:${p.id}`, source: 'problem', label: p.title, hint: p.platform, icon: 'practice', to: `/solve/${p.id}`, run: () => go(`/solve/${p.id}`, { kind: 'problem', label: p.title, hint: p.platform }) }))
  const gateItems: Item[] = gate.items.map((g) => {
    const label = `GATE ${g.year ?? ''} · Q${g.number ?? ''}`.replace(/\s+/g, ' ')
    return { id: `gate:${g.id}`, source: 'gate', label, keywords: [g.id, g.text ?? ''], hint: (g.text ?? '').slice(0, 48), icon: 'gate', to: `/gate/practice?ids=${encodeURIComponent(g.id)}`, run: () => go(`/gate/practice?ids=${encodeURIComponent(g.id)}`, { kind: 'page', label }) }
  })
  const peopleItems: Item[] = people.items.map((u) => ({ id: `person:${u.username}`, source: 'person', label: u.display_name || u.username, keywords: [u.username], hint: `@${u.username}`, icon: 'profile', to: `/u/${encodeURIComponent(u.username)}`, run: () => go(`/u/${encodeURIComponent(u.username)}`, { kind: 'page', label: u.display_name || u.username }) }))

  const jobItems: Item[] = jobs.items.map((j) => ({ id: `job:${j.id}`, source: 'job', label: j.label, hint: j.hint, icon: 'jobs', to: j.to, run: () => go(j.to, { kind: 'page', label: j.label }) }))

  /* ── groups for the current page ────────────────────────────────────────── */

  type Group = { title: string; rows: Ranked<Item>[]; more: number; key: string }
  let groups: Group[] = []
  if (page.id === 'root') {
    if (exam) {
      // During a test only the exam's own actions (D43): no search, no Guru.
      groups = [{ key: 'exam', title: 'This test', rows: rank(pageActions, q), more: 0 }]
    } else if (!q) {
      const recentItems: Item[] = recents
        .filter((r) => r.kind !== 'query')
        .slice(0, 3)
        .map((r) => ({ id: `recent:${r.kind}:${'to' in r ? r.to : ''}`, source: 'recent', label: 'label' in r ? r.label : '', icon: 'to' in r ? areaOf(r.to.split('?')[0], r.to.split('?')[1])?.icon : undefined, run: () => 'to' in r && go(r.to) }))
      const current = areaOf(pathname, search)?.id
      const goTo = places.filter((p) => p.id !== `place:${current}` && AREAS.some((a) => `place:${a.id}` === p.id))
      const morePlaces: Item[] = [
        ...places.filter((p) => p.id.startsWith('place:') && !p.id.startsWith('place:staff') && !AREAS.some((a) => `place:${a.id}` === p.id)),
        ...EXTRA_PLACES.filter((x) => pathOn(x.to)).map((x): Item => ({ id: `extra:${x.to}`, source: 'place', label: x.label, icon: x.icon, to: x.to, run: () => go(x.to, { kind: 'page', label: x.label }) })),
      ].filter((p, i, all) => p.to !== pathname && all.findIndex((o) => o.label === p.label) === i)
      groups = [
        { key: 'recent', title: 'Recent', rows: rank(recentItems, ''), more: 0 },
        { key: 'page', title: 'On this page', rows: rank(pageActions, '').slice(0, 3), more: 0 },
        { key: 'go', title: 'Go to', rows: rank(goTo, ''), more: 0 },
        { key: 'more-places', title: 'More places', rows: rank(morePlaces, '').slice(0, 6), more: 0 },
      ].filter((g) => g.rows.length)
    } else {
      // A sentence the voice matcher understands runs its command: that row comes first ("Run: …").
      const commandable = usable.filter((a) => a.risk !== 'irreversible')
      const heard = matchCommand(q, commandable).best
      const cmdId = heard && !Object.keys(heard.args ?? {}).length ? `action:${heard.id}` : null
      const ranked = [
        { key: 'page', title: 'On this page', rows: promote(rank(pageActions, q), pageActions, cmdId) },
        { key: 'places', title: 'Go to', rows: rank(places, q) },
        { key: 'actions', title: 'Actions', rows: promote(rank(otherActions, q), otherActions, cmdId) },
        { key: 'lessons', title: 'Lessons', rows: rank(lessonItems, '') },
        { key: 'problems', title: 'Problems', rows: rank(problemItems, '') },
        { key: 'gate', title: 'GATE questions', rows: rank(gateItems, '') },
        { key: 'jobs', title: 'Jobs', rows: rank(jobItems, '') },
        { key: 'people', title: 'People', rows: rank(peopleItems, '') },
      ]
      // Server sources are already ordered by relevance: give them a score for merging.
      for (const g of ranked) if (['lessons', 'problems', 'gate', 'jobs', 'people'].includes(g.key)) g.rows = g.rows.map((r, i) => ({ ...r, score: Math.max(0.5, 2.6 - i * 0.3) * (r.item.source === 'lesson' ? 1 : 0.95) }))
      // A company typed by name ("kestrel") comes before openings and questions that only mention the word.
      for (const g of ranked) if (g.key === 'jobs') g.rows = g.rows.map((r) => (r.item.id.startsWith('job:company:') ? { ...r, score: Math.max(r.score, textScore(r.item.label, q, false) * WEIGHT.job) } : r))
      groups = capRows(ranked).map((g) => ({ ...g, key: ranked.find((r) => r.title === g.title)!.key }))
    }
  } else if (page.id === 'more') {
    const all = { page: pageActions, places, actions: otherActions, lessons: lessonItems, problems: problemItems, gate: gateItems, people: peopleItems, jobs: jobItems }[page.group] ?? []
    groups = [{ key: page.group, title: 'All results', rows: rank(all, ['lessons', 'problems', 'gate', 'jobs', 'people'].includes(page.group) ? '' : q), more: 0 }]
  } else {
    const sub: Item[] =
      page.id === 'theme'
        ? [
            { id: 'theme:light', source: 'action', label: 'Light', hint: mode === 'light' ? 'Now' : undefined, run: () => (setAppearance('light'), close()) },
            { id: 'theme:dark', source: 'action', label: 'Dark', hint: mode === 'dark' ? 'Now' : undefined, run: () => (setAppearance('dark'), close()) },
          ]
        : page.id === 'sidebar'
          ? [
              { id: 'sb:expanded', source: 'action', label: 'Expanded', run: () => (setDevice({ sidebar: 'expanded' }), close()) },
              { id: 'sb:rail', source: 'action', label: 'Icons only', run: () => (setDevice({ sidebar: 'rail', sidebarNarrow: 'rail' }), close()) },
              { id: 'sb:hidden', source: 'action', label: 'Hidden', run: () => (setDevice({ sidebar: 'hidden', sidebarNarrow: 'hidden' }), close()) },
              { id: 'sb:customize', source: 'action', label: 'Customize sidebar…', keywords: ['hide', 'show', 'places', 'badges', 'dot', 'count'], run: () => (close(), openCustomize()) },
            ]
          : page.id === 'timer'
            ? PLANS.map((p) => ({ id: `timer:${p.id}`, source: 'action' as const, label: `${p.focus} minutes, then ${p.rest} off`, run: () => (focusTimer.setPlan(p.id), focusTimer.start(), close()) }))
            : page.id === 'gate'
              ? GATE_SECTIONS.map(([label, to]) => ({ id: `gate:${to}`, source: 'place' as const, label, icon: 'gate' as const, to: to, run: () => go(to, { kind: 'page', label: `GATE · ${label}` }) }))
              : [
                  {
                    id: 'signout:yes',
                    source: 'action',
                    label: 'Sign out of NexoraGuru?',
                    caps: ['↵'],
                    run: () => {
                      close()
                      void logout().then(() => navigate('/auth'))
                    },
                  },
                ]
    groups = [{ key: page.id, title: PAGE_TITLE[page.id], rows: rank(sub, q), more: 0 }]
  }

  // Results that arrive later take the highlight, so Enter opens the best match and never "Ask Guru" by accident;
  // once an arrow key has moved it, it stays where the person put it.
  const [active, setActive] = useState('')
  const moved = useRef(false)
  const first = groups[0]?.rows[0]?.item.id ?? ''
  useEffect(() => {
    moved.current = false
  }, [q, page])
  useEffect(() => {
    if (first && !moved.current) setActive(first)
  }, [first, q, page])

  const rowCount = groups.reduce((n, g) => n + g.rows.length, 0)
  const guruRow = page.id === 'root' && !exam && q && featureOn('ai_tutor')
  const loading = page.id === 'root' && q.length >= 2 && (lessons.loading || problems.loading)

  // "8 results", read once typing pauses (400ms).
  useEffect(() => {
    if (!open || !q) return
    const t = setTimeout(() => announce(`${rowCount} ${rowCount === 1 ? 'result' : 'results'}`), 400)
    return () => clearTimeout(t)
  }, [open, q, rowCount])

  const onOpenChange = (o: boolean) => {
    if (o) setOpen(true)
    else {
      close()
      requestAnimationFrame(() => returnTo.current?.focus?.())
    }
  }

  const row = (r: Ranked<Item>) => {
    const it = r.item
    const right: ReactNode = it.caps ? (
      <CommandShortcut className="pal-keys" aria-hidden="true">
        {it.caps.map((c, i) => (
          <Kbd key={i}>{c}</Kbd>
        ))}
      </CommandShortcut>
    ) : it.hint ? (
      <span className="pal-hint">{it.hint}</span>
    ) : null
    return (
      <CommandItem key={it.id} value={it.id} onSelect={() => it.run()} className="pal-row" keywords={[it.label]} data-area={it.to ? areaHue(it.to.split('?')[0]) : undefined}>
        {it.icon ? <Icon line={it.icon} size={16} /> : <span className="pal-noicon" aria-hidden="true" />}
        <span className="pal-label">
          {r.score === 100 && it.source !== 'place' && <span className="pal-run">Run: </span>}
          <Marked text={it.label} q={q} />
          {r.alias && <span className="pal-alias"> ({r.alias})</span>}
          {it.caps && <span className="sr-only">, {it.caps.join(' ')}</span>}
        </span>
        {right}
      </CommandItem>
    )
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search and commands" description="Search places, lessons, problems, questions, people and actions" className="pal">
      <Command
        shouldFilter={false}
        loop
        vimBindings={false}
        className="pal-cmd"
        value={active}
        onKeyDown={(e) => {
          if (/^(Arrow(Up|Down)|Home|End)$/.test(e.key)) moved.current = true
        }}
        onValueChange={(id) => {
          setActive(id)
          const hit = groups.flatMap((g) => g.rows).find((r) => r.item.id === id)?.item.to
          if (hit) prefetchNow(hit)
        }}
      >
      <div className="pal-input">
        {page.id !== 'root' && <span className="pal-chip">{PAGE_TITLE[page.id]} ›</span>}
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder={exam ? 'Actions in this test' : page.id === 'root' ? 'Search or type a command' : 'Filter'}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !query && stack.length > 1) {
              e.preventDefault()
              setStack((s) => s.slice(0, -1))
            }
          }}
        />
        {phone && !exam && (
          <span className="pal-mic">
            <Suspense fallback={null}>
              <VoiceButton />
            </Suspense>
          </span>
        )}
        {phone && (
          <button type="button" className="pal-cancel" onClick={() => onOpenChange(false)}>
            Cancel
          </button>
        )}
      </div>
      <CommandList className="pal-list">
        {groups.map((g) => (
          <CommandGroup key={g.key} heading={g.title}>
            {g.rows.map(row)}
            {g.more > 0 && (
              <CommandItem value={`more:${g.key}`} className="pal-row pal-more" onSelect={() => setStack((s) => [...s, { id: 'more', group: g.key }])}>
                <span className="pal-noicon" aria-hidden="true" />
                <span className="pal-label">
                  More in {g.title.toLowerCase()} ({g.more + g.rows.length}) ›
                </span>
              </CommandItem>
            )}
          </CommandGroup>
        ))}
        {loading && rowCount === 0 && <div className="pal-status">Searching…</div>}
        {(gate.failed || people.failed) && (
          <CommandItem value="retry" className="pal-row pal-quiet" onSelect={() => (gate.retry(), people.retry())}>
            <span className="pal-noicon" aria-hidden="true" />
            <span className="pal-label">Couldn't search {gate.failed ? 'GATE questions' : 'people'} · Retry</span>
          </CommandItem>
        )}
        {guruRow && (
          <CommandGroup heading="Ask">
            <CommandItem value="ask-guru" className="pal-row" onSelect={() => (close(), openAssistantEvent(q))}>
              <Icon line="ask" size={16} />
              <span className="pal-label">Ask Guru: “{q}”</span>
            </CommandItem>
          </CommandGroup>
        )}
        {!loading && rowCount === 0 && !guruRow && <CommandEmpty>{q ? `No results for “${q}”.` : 'Nothing here.'}</CommandEmpty>}
      </CommandList>
      </Command>
    </CommandDialog>
  )
}
