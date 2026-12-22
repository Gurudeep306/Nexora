/*
 * Route chunk loaders, shared by App.tsx (React.lazy) and the prefetcher.
 *
 * Every page is its own chunk, so the first visit to a page used to wait for
 * its download behind a loading fallback. prefetchRoute() starts that
 * download early — on nav-link hover/focus/touch, and for the most-used
 * pages once the app is idle after first load — so navigation is instant.
 * import() is cached by the browser/bundler, so calling a loader twice is free.
 */
import { prefetchNexusData } from '@/components/nexus/data'
import { prefetchSubject } from '@/components/nexus/subjectTree'

type Loader = () => Promise<unknown>

export const pageLoaders = {
  AuthPage: () => import('@/pages/auth/AuthInk'),
  LandingPage: () => import('@/pages/LandingPage'),
  HubPage: () => import('@/pages/HubPage'),
  ProblemsPage: () => import('@/pages/ProblemsPage'),
  ProblemSetsPage: () => import('@/pages/ProblemSetsPage'),
  ProblemSetPage: () => import('@/pages/ProblemSetPage'),
  SolvePage: () => import('@/pages/SolvePage'),
  ContestsPage: () => import('@/pages/ContestsPage'),
  HostedBuilderPage: () => import('@/pages/contests/HostedBuilderPage'),
  HostedContestPage: () => import('@/pages/contests/HostedContestPage'),
  HostedPaperPage: () => import('@/pages/contests/HostedPaperPage'),
  HostedResultsPage: () => import('@/pages/contests/HostedResultsPage'),
  WorkshopPage: () => import('@/pages/WorkshopPage'),
  CoursesPage: () => import('@/pages/CoursesPage'),
  AnalyticsPage: () => import('@/pages/AnalyticsPage'),
  AchievementsPage: () => import('@/pages/AchievementsPage'),
  SubjectPage: () => import('@/pages/SubjectPage'),
  LearnTopicPage: () => import('@/learn/ui/TopicPage'),
  AiCoursesPage: () => import('@/pages/AiCoursesPage'),
  LanguagesCoursePage: () => import('@/pages/LanguagesCoursePage'),
  LearnPracticePage: () => import('@/learn/ui/PracticePage'),
  GatePage: () => import('@/pages/GatePage'),
  GateCbtPage: () => import('@/pages/GateCbtPage'),
  GateHomePage: () => import('@/pages/gate/GateHomePage'),
  GateAnalyticsPage: () => import('@/pages/gate/GateAnalyticsPage'),
  GatePyqsPage: () => import('@/pages/gate/GatePyqsPage'),
  GateReportPage: () => import('@/pages/gate/GateReportPage'),
  GateLessonsPage: () => import('@/pages/gate/GateLessonsPage'),
  GateSyllabusPage: () => import('@/pages/gate/GateSyllabusPage'),
  GatePlannerPage: () => import('@/pages/gate/GatePlannerPage'),
  GateNotebookPage: () => import('@/pages/gate/GateNotebookPage'),
  GateLeaderboardPage: () => import('@/pages/gate/GateLeaderboardPage'),
  GateReviewPage: () => import('@/pages/gate/GateReviewPage'),
  GateDailyPage: () => import('@/pages/gate/GateDailyPage'),
  GateTestsPage: () => import('@/pages/gate/GateTestsPage'),
  GateTestPage: () => import('@/pages/gate/GateTestPage'),
  NotesLessonPage: () => import('@/pages/gate/notes/NotesLessonPage'),
  NotesFontsPage: () => import('@/pages/gate/notes/NotesFontsPage'),
  SocialPage: () => import('@/pages/SocialPage'),
  MessagesPage: () => import('@/pages/MessagesPage'),
  ExplorePage: () => import('@/pages/explore/ExplorePage'),
  JobsFeedPage: () => import('@/pages/jobs/JobsFeedPage'),
  JobPage: () => import('@/pages/jobs/JobPage'),
  JobsCompaniesPage: () => import('@/pages/jobs/JobsCompaniesPage'),
  JobsCompanyPage: () => import('@/pages/jobs/JobsCompanyPage'),
  JobsTrackerPage: () => import('@/pages/jobs/JobsTrackerPage'),
  SocialPostPage: () => import('@/pages/social/PostPage'),
  SocialTagPage: () => import('@/pages/social/HashtagPage'),
  SubmissionsPage: () => import('@/pages/SubmissionsPage'),
  SavedPage: () => import('@/pages/saved/SavedPageInk'),
  InboxPage: () => import('@/components/shell/inbox/InboxPage'),
  ProfilePage: () => import('@/pages/ProfilePage'),
  SettingsPage: () => import('@/pages/settings/SettingsInk'),
  WelcomePage: () => import('@/pages/WelcomePage'),
  ThemeCentrePage: () => import('@/pages/ThemeCentrePage'),
  TeacherStudio: () => import('@/voice/teacher/TeacherStudio'),
  AiLabPage: () => import('@/pages/AiLabPage'),
  NotFoundPage: () => import('@/pages/NotFoundPage'),
  AdminPage: () => import('@/pages/AdminPage'),
  EngineeringPrototypePage: () => import('@/pages/engineering/prototype/EngineeringPrototypePage'),
  EngineeringGalleryPage: () => import('@/pages/engineering/gallery/EngineeringGalleryPage'),
  EngineeringPreviewPage: () => import('@/pages/engineering/preview/EngineeringPreviewPage'),
  EngineeringStudioPage: () => import('@/pages/engineering/Studio'),
  EngineeringDesignPage: () => import('@/pages/engineering/design/DesignStudioPage'),
  EngineeringPage: () => import('@/pages/engineering/EngineeringPage'),
  AuthorProblemPage: () => import('@/pages/AuthorProblemPage'),
  KitPage: () => import('@/pages/kit/KitPage'),
} satisfies Record<string, Loader>

/** First path segment → the chunk(s) that route renders. */
const BY_SEGMENT: Record<string, Loader[]> = {
  hub: [pageLoaders.HubPage],
  problems: [pageLoaders.ProblemsPage],
  solve: [pageLoaders.SolvePage],
  contests: [pageLoaders.ContestsPage],
  workshop: [pageLoaders.WorkshopPage],
  // Subject pages open from the Nexus, Courses and the GATE home: their chunk comes along.
  nexus: [pageLoaders.CoursesPage, pageLoaders.SubjectPage],
  analytics: [pageLoaders.AnalyticsPage],
  achievements: [pageLoaders.AchievementsPage],
  learn: [pageLoaders.CoursesPage, pageLoaders.SubjectPage],
  courses: [pageLoaders.CoursesPage, pageLoaders.SubjectPage, pageLoaders.NotesLessonPage],
  gate: [pageLoaders.GateHomePage, pageLoaders.GatePage, pageLoaders.SubjectPage],
  social: [pageLoaders.SocialPage],
  submissions: [pageLoaders.SubmissionsPage],
  bookmarks: [pageLoaders.SavedPage],
  saved: [pageLoaders.SavedPage],
  profile: [pageLoaders.ProfilePage],
  u: [pageLoaders.ProfilePage],
  jobs: [pageLoaders.JobsFeedPage, pageLoaders.JobPage],
  live: [() => import('@/pages/live/LiveLobbyPage')],
  explore: [pageLoaders.ExplorePage],
  settings: [pageLoaders.SettingsPage],
  theme: [pageLoaders.ThemeCentrePage],
  auth: [pageLoaders.AuthPage],
  admin: [pageLoaders.AdminPage],
  engineering: [pageLoaders.EngineeringPage],
}

const started = new Set<Loader>()

/** Start downloading the chunk for a client route (no-op for unknown paths). */
export function prefetchRoute(to: string): void {
  if (!to.startsWith('/')) return
  const segment = to.split(/[/?#]/)[1] ?? ''
  for (const load of BY_SEGMENT[segment] ?? []) {
    if (started.has(load)) continue
    started.add(load)
    load().catch(() => started.delete(load))
  }
}

/**
 * Pages most people open first — fetched in the background once idle. Pages
 * opened less often (analytics brings 100 kB of charts) start when a link to
 * them is touched or rested on (lib/prefetchIntent.ts).
 */
const COMMON_ROUTES = ['/hub', '/jobs', '/courses', '/gate', '/problems']
/** How long the network must be quiet before background downloads begin, and the longest they wait. */
const QUIET_MS = 1500
const LATEST_MS = 12_000

/**
 * Runs `cb` once this page has finished arriving: no file or API call has
 * started or ended for QUIET_MS. Started on a fixed timer, the downloads used
 * to take the connection from the page being opened.
 */
function whenPageSettled(cb: () => void): void {
  if (typeof PerformanceObserver === 'undefined') {
    window.setTimeout(cb, 4000)
    return
  }
  const began = performance.now()
  let last = began
  const seen = new PerformanceObserver(() => {
    last = performance.now()
  })
  try {
    seen.observe({ type: 'resource', buffered: true })
  } catch {
    /* no resource timing: the first quiet check below decides */
  }
  const check = window.setInterval(() => {
    const now = performance.now()
    if (now - last < QUIET_MS && now - began < LATEST_MS) return
    window.clearInterval(check)
    seen.disconnect()
    cb()
  }, 250)
}

let idleScheduled = false

/** After first load, quietly download the most-used pages (never run them). */
export function idlePrefetchCommonRoutes(): void {
  if (idleScheduled || typeof window === 'undefined') return
  idleScheduled = true
  // Respect data-saver / slow connections.
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')) return

  whenPageSettled(() => void downloadRoutes(COMMON_ROUTES))
}

/**
 * Download these pages' files and nothing more. Importing them would also run
 * them, up to 70 ms at a time on a phone, in the middle of whatever the reader
 * is doing by then; a page's code runs when its link is pointed at or opened.
 * The list is the build's own (client/route-preload.ts); without it, nothing.
 */
async function downloadRoutes(paths: string[]): Promise<void> {
  try {
    const res = await fetch('/route-preload.json', { cache: 'no-cache' })
    const rows = (await res.json()) as { path: string; member: string[] }[]
    const files = new Set(paths.flatMap((to) => rows.find((r) => new RegExp(r.path).test(to))?.member ?? []))
    const links = document.createDocumentFragment()
    for (const file of files) {
      const link = document.createElement('link')
      link.rel = 'prefetch'
      link.as = file.endsWith('.css') ? 'style' : 'script'
      link.crossOrigin = ''
      link.href = `/${file}`
      links.append(link)
    }
    document.head.append(links)
  } catch {
    // Dev, or offline for a moment: the next page loads when it is opened.
  }
}

/** Pages whose API data is also worth fetching on link intent (hover/focus). */
const DATA_BY_SEGMENT: Record<string, () => void> = {
  nexus: prefetchNexusData,
}

/** A subject page (/learn/<id>[/<node>], /learn/dsa…): its tree, warmed. */
const NOT_SUBJECTS = new Set(['system-design', 'ai-courses', 'languages'])
export function prefetchSubjectRoute(to: string): void {
  const m = /^\/learn\/([a-z0-9][a-z0-9-]*)/.exec(to)
  if (!m || NOT_SUBJECTS.has(m[1])) return
  prefetchRoute(to)
  prefetchSubject(m[1])
}

/** Props that prefetch a route's chunk (and data, where known) on hover, focus or touch. */
export function prefetchHandlers(to: string) {
  const go = () => {
    prefetchRoute(to)
    prefetchSubjectRoute(to)
    const segment = to.split(/[/?#]/)[1] ?? ''
    DATA_BY_SEGMENT[segment]?.()
  }
  return { onMouseEnter: go, onFocus: go, onTouchStart: go }
}

// Opened straight on a subject page: start its chunk and tree with the app.
if (typeof window !== 'undefined') prefetchSubjectRoute(window.location.pathname)
