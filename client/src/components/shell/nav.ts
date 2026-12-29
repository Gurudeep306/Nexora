/*
  The nav model (docs/redesign/02-shell.md §1.4; D24): one file every part of
  the Nexora Ink shell reads (sidebar, rail, phone tab bar, You sheet, ⌘K "Go
  to", the ? sheet, breadcrumbs, voice "open X"), so they can never disagree.
  Under the switch it replaces config/nav.ts (NAV_SECTIONS, GO_SHORTCUTS,
  navMeta) and the Dock list (dockStore.ts DOCK_ITEMS).

  Pure and dependency free: tests/shell-nav.test.js checks that every route
  in App.tsx lights at most one item, the `g` keys are unique and every route
  has a breadcrumb.
*/
import type { LineIconName } from '@/icons/line/data'
import { HUB_OPEN } from '../../pages/engineering/release.ts'
import { WRITTEN_COURSES } from './courses.gen.ts'
import { languageName } from '../../pages/learn-ink/languages/slugs.ts'

export type AreaId = 'home' | 'courses' | 'gate' | 'practice' | 'community' | 'live' | 'career' | 'progress' | 'saved'
export type NavGroup = 'none' | 'Learn' | 'People' | 'You'

/** Who is looking: lets "/profile/<me>" light Progress and "/profile/<someone>" Community. */
export interface NavViewer {
  username?: string | null
}

export interface Area {
  id: AreaId
  /** Sentence case, one word where possible. */
  label: string
  /** The area's own page. */
  to: string
  icon: LineIconName
  group: NavGroup
  /** The key after "g". */
  go: string
  /** Where "g <key>" goes when that is not `to` (g m opens Messages). */
  goTo?: string
  /** Which addresses light this area. */
  owns: (path: string, search: URLSearchParams, viewer?: NavViewer) => boolean
  /** Voice "open X" phrases (English and Hinglish). */
  say: { en: string[]; hi?: string[] }
}

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`)
const otherProfile = (path: string, viewer?: NavViewer) => {
  const m = /^\/(?:profile|u)\/([^/]+)\/?$/.exec(path)
  if (!m) return false
  const name = decodeURIComponent(m[1])
  return !viewer?.username || name.toLowerCase() !== viewer.username.toLowerCase()
}

/** The nine areas, in sidebar order (research/02 §1.2; Jobs joined in docs/jobs/README.md §13). */
export const AREAS: readonly Area[] = [
  {
    id: 'home',
    label: 'Home',
    to: '/hub',
    icon: 'home',
    group: 'none',
    go: 'h',
    owns: (p) => under(p, '/hub') || under(p, '/welcome'),
    say: { en: ['home', 'go home', 'dashboard'], hi: ['ghar', 'home pe jao'] },
  },
  {
    id: 'courses',
    label: 'Courses',
    to: '/courses',
    icon: 'courses',
    group: 'Learn',
    go: 'c',
    owns: (p, q) => (under(p, '/courses') && !(p === '/courses' && q.get('view') === 'ranks')) || under(p, '/learn') || under(p, '/engineering') || p === '/nexus',
    say: { en: ['courses', 'lessons', 'learn'], hi: ['courses kholo', 'padhai'] },
  },
  {
    id: 'gate',
    label: 'GATE',
    to: '/gate',
    icon: 'gate',
    group: 'Learn',
    go: 'g',
    owns: (p) => under(p, '/gate'),
    say: { en: ['gate', 'gate exam', 'past papers'], hi: ['gate kholo'] },
  },
  {
    id: 'practice',
    label: 'Practice',
    to: '/problems',
    icon: 'practice',
    group: 'Learn',
    go: 'p',
    owns: (p) => under(p, '/problems') || under(p, '/solve') || under(p, '/contests') || under(p, '/workshop') || under(p, '/submissions'),
    say: { en: ['practice', 'problems', 'coding problems'], hi: ['practice karo', 'sawal'] },
  },
  {
    id: 'community',
    label: 'Community',
    to: '/social',
    icon: 'community',
    group: 'People',
    go: 'm',
    goTo: '/social?tab=messages',
    owns: (p, _q, v) => under(p, '/social') || under(p, '/messages') || otherProfile(p, v),
    say: { en: ['community', 'social', 'messages', 'chats'], hi: ['community kholo', 'messages dikhao'] },
  },
  {
    id: 'live',
    label: 'Live',
    to: '/live',
    icon: 'live',
    group: 'People',
    go: 'l',
    // Rooms (/live/<code>) open outside the shell.
    owns: (p) => p === '/live' || p === '/live/',
    say: { en: ['live', 'live rooms', 'study rooms'], hi: ['live kholo'] },
  },
  {
    id: 'career',
    label: 'Jobs',
    to: '/jobs',
    icon: 'jobs',
    group: 'You',
    go: 'j',
    owns: (p) => under(p, '/jobs'),
    say: { en: ['jobs', 'job openings', 'careers', 'internships', 'psu jobs'], hi: ['naukri dikhao', 'jobs kholo'] },
  },
  {
    id: 'progress',
    label: 'Progress',
    to: '/analytics',
    icon: 'report',
    group: 'You',
    go: 'y',
    owns: (p, q, v) =>
      under(p, '/analytics') ||
      under(p, '/achievements') ||
      under(p, '/milestones') ||
      (p === '/courses' && q.get('view') === 'ranks') ||
      p === '/profile' ||
      p === '/profile/' ||
      (/^\/(?:profile|u)\/[^/]+\/?$/.test(p) && !otherProfile(p, v)),
    say: { en: ['progress', 'my progress', 'analytics', 'stats'], hi: ['meri progress'] },
  },
  {
    id: 'saved',
    label: 'Saved',
    to: '/saved',
    icon: 'saved',
    group: 'You',
    go: 'b',
    owns: (p) => under(p, '/bookmarks') || under(p, '/saved'),
    say: { en: ['saved', 'bookmarks', 'saved items'], hi: ['saved dikhao'] },
  },
] as const

export const AREA_BY_ID: ReadonlyMap<AreaId, Area> = new Map(AREAS.map((a) => [a.id, a]))

/**
  An area's own pages, shown under it in the sidebar (folded open on the area
  you are in) and in the icon rail's flyout. Nesting stays one level deep
  (Atlassian's and the SaaS UI research: never bury daily pages). The area's
  own page is its row, so it is never repeated here. GATE's list is the GATE
  bar's own after Home (gate/shell/nav.ts GATE_NAV; tests/shell-nav.test.js
  keeps them equal); Community's is its section row (pages/social/sections.ts).
*/
export interface SubPage {
  id: string
  label: string
  to: string
  /** Paths that light this page (the page and everything under it); the longest match wins. */
  paths: string[]
  /** Lit only when the address carries this query value (Community's ?tab=). */
  query?: [string, string]
  /** Only this exact path, never what is under it (GATE Home). */
  exact?: boolean
}

export const AREA_PAGES: Partial<Record<AreaId, readonly SubPage[]>> = {
  courses: [
    // Every subject with written lessons, in the Courses page's order; made with the course tree (npm run courses:tree).
    ...WRITTEN_COURSES.map(({ id, label }) => ({ id, label, to: `/courses/${id}`, paths: [`/courses/${id}`] })),
    // Hidden while the course is closed (pages/engineering/release.ts).
    ...(HUB_OPEN ? [{ id: 'engineering', label: 'How Software Works', to: '/engineering', paths: ['/engineering'] }] : []),
    { id: 'languages', label: 'Languages', to: '/learn/languages', paths: ['/learn/languages'] },
    { id: 'ai', label: 'AI courses', to: '/learn/ai-courses', paths: ['/learn/ai-courses'] },
  ],
  gate: [
    { id: 'pyqs', label: 'Past questions', to: '/gate/pyqs', paths: ['/gate/pyqs', '/gate/practice'] },
    { id: 'tests', label: 'Tests', to: '/gate/tests', paths: ['/gate/tests', '/gate/cbt'] },
    { id: 'review', label: 'Review', to: '/gate/review', paths: ['/gate/review'] },
    { id: 'report', label: 'Report', to: '/gate/report', paths: ['/gate/report', '/gate/analytics'] },
    { id: 'syllabus', label: 'Syllabus', to: '/gate/syllabus', paths: ['/gate/syllabus'] },
    { id: 'planner', label: 'Planner', to: '/gate/planner', paths: ['/gate/planner'] },
    { id: 'notebook', label: 'Notebook', to: '/gate/notebook', paths: ['/gate/notebook'] },
    { id: 'notes', label: 'Lessons', to: '/gate/lessons', paths: ['/gate/lessons'] },
    { id: 'leaderboard', label: 'Leaderboard', to: '/gate/leaderboard', paths: ['/gate/leaderboard'] },
  ],
  practice: [
    { id: 'sets', label: 'Problem sets', to: '/problems/sets', paths: ['/problems/sets'] },
    { id: 'contests', label: 'Contests', to: '/contests', paths: ['/contests'] },
    { id: 'workshop', label: 'Workshop', to: '/workshop', paths: ['/workshop'] },
    { id: 'submissions', label: 'Submissions', to: '/submissions', paths: ['/submissions'] },
  ],
  community: [
    { id: 'feed', label: 'Feed', to: '/social?tab=feed', paths: ['/social'], query: ['tab', 'feed'] },
    { id: 'messages', label: 'Messages', to: '/social?tab=messages', paths: ['/social', '/messages'], query: ['tab', 'messages'] },
    { id: 'friends', label: 'Friends', to: '/social?tab=friends', paths: ['/social'], query: ['tab', 'friends'] },
    { id: 'rooms', label: 'Rooms', to: '/social?tab=rooms', paths: ['/social'], query: ['tab', 'rooms'] },
    { id: 'leaderboard', label: 'Leaderboard', to: '/social?tab=leaderboard', paths: ['/social'], query: ['tab', 'leaderboard'] },
  ],
  // The tabs of the Jobs pages, one tap away from anywhere.
  career: [
    { id: 'psu', label: 'PSU and government', to: '/jobs?kind=psu,govt', paths: ['/jobs'], query: ['kind', 'psu,govt'], exact: true },
    { id: 'companies', label: 'Companies', to: '/jobs/companies', paths: ['/jobs/companies'] },
    { id: 'tracker', label: 'My tracker', to: '/jobs/tracker', paths: ['/jobs/tracker'] },
  ],
  progress: [
    { id: 'achievements', label: 'Achievements', to: '/achievements', paths: ['/achievements', '/milestones'] },
    { id: 'ranks', label: 'Ranks', to: '/courses?view=ranks', paths: ['/courses'], query: ['view', 'ranks'], exact: true },
    { id: 'profile', label: 'Your profile', to: '/profile', paths: ['/profile'], exact: true },
  ],
}

/** The page under an area lit for an address, or null (the area itself stays the marker). */
export function subPageOf(area: AreaId, pathname: string, search?: string | URLSearchParams): SubPage | null {
  const pages = AREA_PAGES[area]
  if (!pages) return null
  const q = params(search)
  const path = pathname.replace(/\/+$/, '') || '/'
  let best: SubPage | null = null
  let bestLen = -1
  for (const page of pages) {
    if (page.query && q.get(page.query[0]) !== page.query[1]) continue
    for (const base of page.paths) {
      const hit = page.exact ? path === base : under(path, base)
      // A query match is more specific than a bare path of the same length.
      const len = base.length + (page.query ? 0.5 : 0)
      if (hit && len > bestLen) {
        best = page
        bestLen = len
      }
    }
  }
  return best
}

/** Areas a person may hide from the sidebar (Linear's personalised sidebar). Home always stays. */
export const HIDEABLE_AREAS: readonly AreaId[] = AREAS.filter((a) => a.id !== 'home').map((a) => a.id)

/** Places outside the eight areas that still have a `g` key (§1.4). */
export interface Place {
  id: 'explore' | 'inbox' | 'settings' | 'admin' | 'review'
  label: string
  to: string
  go: string
  icon: LineIconName
  staffOnly?: boolean
}

export const PLACES: readonly Place[] = [
  { id: 'explore', label: 'Explore', to: '/explore', go: 'e', icon: 'explore' },
  { id: 'inbox', label: 'Inbox', to: '/inbox', go: 'i', icon: 'inbox' },
  { id: 'settings', label: 'Settings', to: '/settings', go: 's', icon: 'settings' },
  { id: 'admin', label: 'Admin', to: '/admin', go: 'a', icon: 'admin', staffOnly: true },
  { id: 'review', label: 'Review queue', to: '/gate/review', go: 'r', icon: 'review' },
]

/** The Staff group: only for staff, and not in "View as member" (§1.4). */
export interface StaffItem {
  id: string
  label: string
  to: string
  staffOnly: true
  /** Listed only in development builds, never on the live site. */
  devOnly?: boolean
  owns: (path: string) => boolean
}

export const STAFF_ITEMS: readonly StaffItem[] = [
  { id: 'admin', label: 'Admin', to: '/admin', staffOnly: true, owns: (p) => under(p, '/admin') },
  // Off the live site since 2026-12-21 (owner's choice; config/labs.ts).
  { id: 'engineering-studio', label: 'Engineering studio', to: '/engineering-studio', staffOnly: true, devOnly: true, owns: (p) => under(p, '/engineering-studio') },
  { id: 'engineering-design', label: 'Engineering design', to: '/engineering-design', staffOnly: true, devOnly: true, owns: (p) => under(p, '/engineering-design') },
  { id: 'ai-lab', label: 'AI lab', to: '/ai-lab', staffOnly: true, devOnly: true, owns: (p) => under(p, '/ai-lab') },
  { id: 'kit', label: 'Kit gallery', to: '/kit', staffOnly: true, devOnly: true, owns: (p) => under(p, '/kit') },
  { id: 'motion-lab', label: 'Motion lab', to: '/motion-lab', staffOnly: true, devOnly: true, owns: (p) => under(p, '/motion-lab') },
  { id: 'viz-lab', label: 'Viz lab', to: '/viz-lab', staffOnly: true, devOnly: true, owns: (p) => under(p, '/viz-lab') },
]

/** The staff items one person sees. */
export function staffItems(isStaff: boolean, viewAsMember = false, dev = false): StaffItem[] {
  if (!isStaff || viewAsMember) return []
  return STAFF_ITEMS.filter((i) => dev || !i.devOnly)
}

/** Every "g <key>" shortcut: the areas first, then the other places. */
export function goShortcuts(isStaff = false): { key: string; label: string; to: string }[] {
  return [
    ...AREAS.map((a) => ({ key: a.go, label: a.goTo ? 'Messages' : a.label, to: a.goTo ?? a.to })),
    ...PLACES.filter((p) => isStaff || !p.staffOnly).map((p) => ({ key: p.go, label: p.label, to: p.to })),
  ]
}

function params(search: string | URLSearchParams | undefined): URLSearchParams {
  return search instanceof URLSearchParams ? search : new URLSearchParams(search ?? '')
}

/** The area an address belongs to, or null. */
export function areaOf(pathname: string, search?: string | URLSearchParams, viewer?: NavViewer): Area | null {
  const q = params(search)
  return AREAS.find((a) => a.owns(pathname, q, viewer)) ?? null
}

/** The one sidebar item lit for an address: an area, a staff item, Explore, or nothing. */
export function litItem(pathname: string, search?: string | URLSearchParams, viewer?: NavViewer): string | null {
  const area = areaOf(pathname, search, viewer)
  if (area) return area.id
  const staff = STAFF_ITEMS.find((s) => s.owns(pathname))
  if (staff) return `staff:${staff.id}`
  if (under(pathname, '/explore')) return 'explore'
  return null
}

/* ── Breadcrumbs ─────────────────────────────────────────────────────────── */

export interface Crumb {
  label: string
  to?: string
}

/** "process-states" → "Process states"; ids stay readable until the page names itself (useCrumbs). */
/** Community's sections (docs/redesign/05 §2), named as the section row names them. */
const SOCIAL_TABS: Record<string, string> = { feed: 'Feed', messages: 'Messages', friends: 'Friends', rooms: 'Rooms', leaderboard: 'Leaderboard', search: 'Search' }

export function humanize(slug: string): string {
  let s = slug
  try {
    s = decodeURIComponent(slug)
  } catch {
    /* keep it as typed */
  }
  s = s.replace(/[-_]+/g, ' ').trim()
  if (!s) return slug
  if (/^[a-z0-9]{1,4}$/i.test(s) && !/^\d+$/.test(s)) return s.toUpperCase() // os, dsa, coa, toc
  return s.charAt(0).toUpperCase() + s.slice(1)
}

type Level = [RegExp, (m: RegExpExecArray, q: URLSearchParams) => Crumb[]]

const GATE_PAGES: Record<string, string> = {
  pyqs: 'Past questions',
  practice: 'Practice',
  report: 'Report',
  lessons: 'Lessons',
  review: 'Review',
  daily: 'Daily question',
  tests: 'Tests',
  analytics: 'Analytics',
  syllabus: 'Syllabus',
  planner: 'Planner',
  notebook: 'Notebook',
  leaderboard: 'Leaderboard',
  cbt: 'Exam console',
  notes: 'Notes',
  subjects: 'Subjects',
}

/* Levels below an area's own page, most specific first. Each returns the crumbs after the area. */
const LEVELS: Level[] = [
  // Practice
  [/^\/problems\/sets\/company\/([^/]+)/, (m) => [{ label: 'Problem sets', to: '/problems/sets' }, { label: humanize(m[1]) }]],
  [/^\/problems\/sets\/([^/]+)/, (m) => [{ label: 'Problem sets', to: '/problems/sets' }, { label: humanize(m[1]) }]],
  [/^\/problems\/sets\/?$/, () => [{ label: 'Problem sets' }]],
  [/^\/solve\/(?:custom|learn)\/([^/]+)/, (m) => [{ label: humanize(m[1]) }]],
  [/^\/solve\/([^/]+)/, (m) => [{ label: humanize(m[1]) }]],
  [/^\/contests\/new\/?$/, () => [{ label: 'Contests', to: '/contests' }, { label: 'New contest' }]],
  [/^\/contests\/c\/([^/]+)/, (m) => [{ label: 'Contests', to: '/contests' }, { label: humanize(m[1]) }]],
  [/^\/contests\/([^/]+)\/(edit|paper|results)\/?$/, (m) => [{ label: 'Contests', to: '/contests' }, { label: { edit: 'Edit contest', paper: 'Paper', results: 'Results' }[m[2]] ?? humanize(m[2]) }]],
  [/^\/contests\/?$/, () => [{ label: 'Contests' }]],
  [/^\/workshop\/?$/, () => [{ label: 'Workshop' }]],
  [/^\/submissions\/?$/, () => [{ label: 'Submissions' }]],
  // GATE
  [/^\/gate\/tests\/build\/?$/, () => [{ label: 'Tests', to: '/gate/tests' }, { label: 'Build a mock' }]],
  [/^\/gate\/tests\/([^/]+)/, (m) => [{ label: 'Tests', to: '/gate/tests' }, { label: humanize(m[1]) }]],
  [/^\/gate\/cbt\/([^/]+)/, (m) => [{ label: 'Exam console', to: '/gate/cbt' }, { label: humanize(m[1]) }]],
  [/^\/gate\/(?:notes|subjects)\/([^/]+)(?:\/([^/]+))?/, (m) => [{ label: humanize(m[1]) }, ...(m[2] ? [{ label: humanize(m[2]) }] : [])]],
  [/^\/gate\/([^/]+)\/?$/, (m) => [{ label: GATE_PAGES[m[1]] ?? humanize(m[1]) }]],
  // Courses
  [/^\/courses\/dsa\/skill\/([^/]+)/, (m) => [{ label: 'DSA', to: '/courses/dsa' }, { label: humanize(m[1]) }]],
  [/^\/courses\/dsa\/([^/]+)\/practice\/?$/, (m) => [{ label: 'DSA', to: '/courses/dsa' }, { label: humanize(m[1]), to: `/courses/dsa/${m[1]}` }, { label: 'Practice' }]],
  [/^\/courses\/dsa\/([^/]+)\/([^/]+)/, (m) => [{ label: 'DSA', to: '/courses/dsa' }, { label: humanize(m[1]), to: `/courses/dsa/${m[1]}` }, { label: humanize(m[2]) }]],
  [/^\/courses\/dsa\/([^/]+)\/?$/, (m) => [{ label: 'DSA', to: '/courses/dsa' }, { label: humanize(m[1]) }]],
  [/^\/courses\/([^/]+)\/skill\/([^/]+)/, (m) => [{ label: humanize(m[1]), to: `/courses/${m[1]}` }, { label: humanize(m[2]) }]],
  [/^\/courses\/([^/]+)\/([^/]+)/, (m) => [{ label: humanize(m[1]), to: `/courses/${m[1]}` }, { label: humanize(m[2]) }]],
  [/^\/courses\/([^/]+)\/?$/, (m) => [{ label: humanize(m[1]) }]],
  [/^\/learn\/ai-courses\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?/, (m) => [{ label: 'AI courses', to: '/learn/ai-courses' }, ...[m[1], m[2], m[3]].filter(Boolean).map((s) => ({ label: humanize(s) }))]],
  [/^\/learn\/sql-editor\/?$/, () => [{ label: 'SQL', to: '/courses/sql' }, { label: 'Editor' }]],
  [/^\/learn\/ai-courses\/?$/, () => [{ label: 'AI courses' }]],
  [/^\/learn\/languages\/([^/]+)(?:\/([^/]+))?/, (m) => [{ label: 'Languages', to: '/learn/languages' }, ...[m[1], m[2]].filter(Boolean).map((s) => ({ label: languageName(s) ?? humanize(s.replace(/^pl-/, '')) }))]],
  [/^\/learn\/languages\/?$/, () => [{ label: 'Languages' }]],
  [/^\/learn\/(.+)$/, (m) => [{ label: humanize(m[1].split('/').pop() ?? m[1]) }]],
  [/^\/engineering\/labs\/?$/, () => [{ label: 'How Software Works', to: '/engineering' }, { label: 'Labs' }]],
  [/^\/engineering\/([^/]+)/, (m) => [{ label: 'How Software Works', to: '/engineering' }, { label: humanize(m[1]) }]],
  [/^\/engineering\/?$/, () => [{ label: 'How Software Works' }]],
  // Community
  [/^\/social\/post\/([^/]+)/, () => [{ label: 'Post' }]],
  [/^\/social\/tag\/([^/]+)/, (m) => [{ label: `#${decodeURIComponent(m[1])}` }]],
  [/^\/social\/?$/, (_m, q) => { const t = q.get('tab'); return t ? [{ label: SOCIAL_TABS[t] ?? humanize(t) }] : [] }],
  [/^\/messages\/?$/, () => [{ label: 'Messages' }]],
  [/^\/(?:profile|u)\/([^/]+)/, (m) => [{ label: decodeURIComponent(m[1]) }]],
  // Jobs
  [/^\/jobs\/companies\/([^/]+)/, (m) => [{ label: 'Companies', to: '/jobs/companies' }, { label: humanize(m[1]) }]],
  [/^\/jobs\/companies\/?$/, () => [{ label: 'Companies' }]],
  [/^\/jobs\/tracker\/?$/, () => [{ label: 'Tracker' }]],
  [/^\/jobs\/psu\/?$/, () => [{ label: 'PSU and government' }]],
  [/^\/jobs\/(\d+)(?:-[^/]*)?\/?$/, () => [{ label: 'Opening' }]],
  // Progress
  [/^\/achievements\/?$/, () => [{ label: 'Milestones' }]],
  [/^\/milestones\/?$/, () => [{ label: 'Milestones' }]],
  [/^\/courses\/?$/, (_m, q) => (q.get('view') === 'ranks' ? [{ label: 'Ranks' }] : [])],
  [/^\/profile\/?$/, () => [{ label: 'Profile' }]],
]

/** Admin sections' names (client/src/pages/AdminPage.tsx), by their address slug. */
const ADMIN_TITLES: Record<string, string> = { users: 'Users', staff: 'Staff access', moderation: 'Moderation', sources: 'Problem sources', authored: 'Authored problems', announcements: 'Announcements', jobs: 'Jobs', settings: 'Settings', sitemap: 'Site map', live: 'Live', runners: 'Code runners', ai: 'AI models', voice: 'Voice recognition', errors: 'Device errors', system: 'Server health', audit: 'Audit log' }
/** Settings pages' names (pages/settings/registry.ts; tests/shell-nav.test.js keeps the two equal). */
export const SETTINGS_TITLES: Record<string, string> = {
  profile: 'Profile',
  security: 'Sign-in and security',
  notifications: 'Notifications',
  privacy: 'Privacy',
  appearance: 'Appearance',
  learning: 'Learning',
  editor: 'Editor',
  voice: 'Voice and Guru',
  judges: 'Judge accounts',
  desktop: 'Desktop app',
  data: 'Your data',
  danger: 'Danger zone',
}

/* Pages outside the eight areas: their own first crumb. */
const OUTSIDE: [RegExp, (m: RegExpExecArray) => Crumb[]][] = [
  // Pages outside the app frame: each needs a real name, or its tab reads "Page not found".
  [/^\/$/, () => [{ label: 'Computer science, drawn one line at a time' }]],
  [/^\/auth\/?$/, () => [{ label: 'Sign in' }]],
  [/^\/reset(?:\/|$)/, () => [{ label: 'Choose a new password' }]],
  [/^\/download\/?$/, () => [{ label: 'Get the app' }]],
  [/^\/pad(?:\/|$)/, () => [{ label: 'Writing pad' }]],
  [/^\/snap(?:\/|$)/, () => [{ label: 'Photo of your working' }]],
  [/^\/explain\/pad(?:\/|$)/, () => [{ label: 'Explain on your tablet' }]],
  [/^\/live\/d\//, () => [{ label: 'Tablet for a live room' }]],
  [/^\/explore\/?$/, () => [{ label: 'Explore' }]],
  [/^\/inbox\/?$/, () => [{ label: 'Inbox' }]],
  [/^\/settings\/?$/, () => [{ label: 'Settings' }]],
  [/^\/settings\/([^/]+)/, (m) => [{ label: 'Settings', to: '/settings' }, { label: SETTINGS_TITLES[m[1]] ?? humanize(m[1]) }]],
  [/^\/theme\/?$/, () => [{ label: 'Settings', to: '/settings' }, { label: 'Appearance' }]],
  [/^\/teacher\/?$/, () => [{ label: 'Settings', to: '/settings' }, { label: 'Teacher studio' }]],
  [/^\/admin\/problems\/([^/]+)/, (m) => [{ label: 'Admin', to: '/admin' }, { label: `Problem ${decodeURIComponent(m[1])}` }]],
  [/^\/admin\/?$/, () => [{ label: 'Admin' }]],
  [/^\/admin\/([^/]+)(?:\/([^/]+))?/, (m) => [{ label: 'Admin', to: '/admin' }, { label: ADMIN_TITLES[m[1]] ?? humanize(m[1]), to: m[2] ? `/admin/${m[1]}` : undefined }, ...(m[2] ? [{ label: decodeURIComponent(m[2]) }] : [])]],
  [/^\/kit\/?$/, () => [{ label: 'Kit gallery' }]],
  [/^\/ai-lab\/?$/, () => [{ label: 'AI lab' }]],
  [/^\/engineering-studio(?:\/([^/]+)\/([^/]+))?/, (m) => [{ label: 'Engineering studio' }, ...(m[2] ? [{ label: humanize(m[2]) }] : [])]],
  [/^\/engineering-design\/?$/, () => [{ label: 'Engineering design' }]],
  [/^\/engineering-preview\/?$/, () => [{ label: 'Engineering preview' }]],
  [/^\/engineering-prototype\/?$/, () => [{ label: 'Engineering prototype' }]],
  [/^\/engineering-gallery\/?$/, () => [{ label: 'Engineering gallery' }]],
  [/^\/motion-lab\/?$/, () => [{ label: 'Motion lab' }]],
  [/^\/viz-lab\/?$/, () => [{ label: 'Viz lab' }]],
  [/^\/notes-setup\/?$/, () => [{ label: 'Connect iPad Notes' }]],
  [/^\/live\/([^/]+)/, (m) => [{ label: 'Live', to: '/live' }, { label: decodeURIComponent(m[1]) }]],
]

/**
 * The breadcrumb trail for an address: [Area, …levels, Page], each with a
 * label and, except the last, where it goes. Pages refine the last crumbs with
 * useCrumbs (the subject's real title, the paper's name).
 */
export function crumbs(pathname: string, search?: string | URLSearchParams, viewer?: NavViewer): Crumb[] {
  const q = params(search)
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const area = areaOf(path, q, viewer)
  if (area) {
    const head: Crumb = { label: area.label, to: area.to }
    for (const [re, make] of LEVELS) {
      const m = re.exec(path)
      if (m) {
        const rest = make(m, q)
        return finish([head, ...rest])
      }
    }
    return finish([head])
  }
  for (const [re, make] of OUTSIDE) {
    const m = re.exec(path)
    if (m) return finish(make(m))
  }
  return [{ label: 'Page not found' }]
}

/** The last crumb carries no link (it is the page you are on). */
function finish(list: Crumb[]): Crumb[] {
  const out = list.filter((c) => c.label)
  if (!out.length) return [{ label: 'NexoraGuru' }]
  const last = out[out.length - 1]
  out[out.length - 1] = { label: last.label }
  return out
}

/** The tab title for a trail: "<Page> — NexoraGuru" (§21.4). */
export function pageTitle(trail: Crumb[]): string {
  const page = trail[trail.length - 1]?.label
  return page && page !== 'NexoraGuru' ? `${page} — NexoraGuru` : 'NexoraGuru'
}

/**
 * A page's own crumbs (useCrumbs) replace the same number of crumbs at the end
 * of the trail, never the first one (the area or place): on /courses/os,
 * useCrumbs([{ label: 'Operating systems' }]) turns "Courses › OS" into
 * "Courses › Operating systems".
 */
export function mergeCrumbs(base: Crumb[], page: Crumb[] | null | undefined): Crumb[] {
  if (!page?.length) return base
  const keep = Math.max(1, base.length - page.length)
  return finish([...base.slice(0, keep), ...page])
}

/* ── Focus routes (§2) ───────────────────────────────────────────────────── */

export type FocusMode = 'none' | 'focus' | 'exam'

/**
 * How much shell a page gets. Readers, the solver and Engineering lessons are
 * 'focus': the sidebar hides but can peek. The exam console is 'exam': no
 * shell at all, no peek, no ⌘\ (D43). Replaces isDockFocusRoute under Ink.
 */
export function focusMode(pathname: string): FocusMode {
  if (under(pathname, '/gate/cbt')) return 'exam'
  if (under(pathname, '/solve')) return 'focus'
  if (/^\/engineering\/[0-9]{2}-[0-9]{2}-[a-z0-9-]+\/?$/.test(pathname) || /^\/engineering-preview\/?$/.test(pathname)) return 'focus'
  if (/^\/engineering-studio\/(course|fixture|broken)\/[^/]+\/?$/.test(pathname)) return 'focus'
  if (/\/(practice|skill)(\/|$)/.test(pathname)) return 'none'
  if (/^\/courses\/[^/]+\/[^/_][^/]*\/?$/.test(pathname) || /^\/courses\/dsa\/[^/]+\/[^/]+\/?$/.test(pathname)) return 'focus'
  // A lesson of the languages or AI courses reads like every other lesson.
  if (/^\/learn\/(languages\/pl-[^/]+|ai-courses\/[^/]+\/[^/]+)(\/[^/]+)?\/?$/.test(pathname)) return 'focus'
  return 'none'
}

/**
 * Whether the screen's left edge opens the hidden sidebar on hover. Reading
 * pages keep their own lesson list along that edge, so there the edge stays
 * the reader's: the sidebar opens from the top bar's button or ⌘\ instead
 * (a hover strip there covered the lesson list).
 */
export function edgePeek(pathname: string): boolean {
  return focusMode(pathname) === 'focus' && !isReaderPath(pathname)
}

/** A reading page: there "[" and "]" fold the reader's panels (components/reader/panels.ts isReaderRoute). */
export function isReaderPath(pathname: string): boolean {
  if (/\/(practice|skill)(\/|$)/.test(pathname)) return false
  if (/^\/engineering\/[0-9]{2}-[0-9]{2}-[a-z0-9-]+\/?$/.test(pathname) || /^\/engineering-preview\/?$/.test(pathname)) return true
  if (/^\/learn\/(languages\/pl-[^/]+|ai-courses\/[^/]+\/[^/]+)(\/[^/]+)?\/?$/.test(pathname)) return true
  return /^\/courses\/[^/]+\/[^/_][^/]*\/?$/.test(pathname) || /^\/courses\/dsa\/[^/]+\/[^/]+\/?$/.test(pathname)
}
