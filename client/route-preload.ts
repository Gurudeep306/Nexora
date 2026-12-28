import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

/*
  What each page needs, worked out at build time (docs/ops/SPEED.md).

  Every page is its own set of files, and the browser used to find them one
  step at a time: the app, then the frame, then the page, then the page's own
  parts, each step a full round trip. The build knows the whole list, so it is
  written to dist/route-preload.json and the server (src/route-preload.js) puts
  that page's list into index.html: everything downloads side by side.

  A row is an address pattern and the modules that address draws. Only parts
  needed for the first view belong here; anything opened later stays lazy. The
  first match wins. A page (the first module) that no longer exists fails the
  build; a missing part after it is only a warning.
*/
type Frame = 'shell' | 'admin' | 'none'
export const PAGE_MODULES: { path: string; modules: string[]; frame?: Frame; guest?: string[] }[] = [
  { path: '^/$', modules: ['pages/LandingPage.tsx', 'pages/landing/LandingInk.tsx'], frame: 'none' },
  { path: '^/auth$', modules: ['pages/auth/AuthInk.tsx'], frame: 'none' },
  { path: '^/hub$', modules: ['pages/HubPage.tsx', 'pages/home/InkHome.tsx'] },
  { path: '^/jobs$', modules: ['pages/jobs/JobsFeedPage.tsx'], guest: ['pages/jobs/JobsGuestFrame.tsx'] },
  { path: '^/jobs/companies$', modules: ['pages/jobs/JobsCompaniesPage.tsx'], guest: ['pages/jobs/JobsGuestFrame.tsx'] },
  { path: '^/jobs/companies/[^/]+$', modules: ['pages/jobs/JobsCompanyPage.tsx'], guest: ['pages/jobs/JobsGuestFrame.tsx'] },
  { path: '^/jobs/tracker$', modules: ['pages/jobs/JobsTrackerPage.tsx'] },
  { path: '^/jobs/\\d[^/]*$', modules: ['pages/jobs/JobPage.tsx'], guest: ['pages/jobs/JobsGuestFrame.tsx'] },
  { path: '^/courses$', modules: ['pages/CoursesPage.tsx', 'pages/courses/InkCourses.tsx'] },
  { path: '^/courses/dsa/(?!skill/)[^/]+(/(?!practice$)[^/]+)?$', modules: ['learn/ui/TopicPage.tsx', 'learn/ui/InkTopicReader.tsx'] },
  { path: '^/courses/[^/]+(/skill/[^/]+)?$', modules: ['pages/SubjectPage.tsx', 'pages/subject/InkSubject.tsx'] },
  { path: '^/courses/[^/]+/[^/]+$', modules: ['pages/gate/notes/NotesLessonPage.tsx', 'pages/gate/notes/InkNotesReader.tsx'] },
  { path: '^/learn/languages$', modules: ['pages/LanguagesCoursePage.tsx'] },
  { path: '^/learn/languages/(?!pl-)[^/]+$', modules: ['pages/LanguagePage.tsx'] },
  { path: '^/learn/languages/checkpoint/', modules: ['pages/LanguageCheckpointPage.tsx'] },
  { path: '^/learn/languages/pl-[^/]+(/(?!practice$)[^/]+)?$', modules: ['learn/ui/TopicPage.tsx', 'learn/ui/InkTopicReader.tsx'] },
  { path: '^/problems$', modules: ['pages/ProblemsPage.tsx', 'pages/problems/ProblemsInk.tsx'] },
  { path: '^/problems/sets$', modules: ['pages/ProblemSetsPage.tsx', 'pages/problems/ProblemSetsInk.tsx'] },
  { path: '^/solve/', modules: ['pages/SolvePage.tsx', 'components/solve/ink/SolveInk.tsx'] },
  { path: '^/contests$', modules: ['pages/ContestsPage.tsx', 'pages/contests/ContestsInk.tsx'] },
  { path: '^/gate$', modules: ['pages/gate/GateHomePage.tsx'] },
  { path: '^/gate/practice$', modules: ['pages/GatePage.tsx'] },
  { path: '^/gate/pyqs$', modules: ['pages/gate/GatePyqsPage.tsx'] },
  { path: '^/gate/tests$', modules: ['pages/gate/GateTestsPage.tsx'] },
  { path: '^/gate/tests/build$', modules: ['pages/gate/GateBuildPage.tsx'] },
  { path: '^/gate/review$', modules: ['pages/gate/GateReviewPage.tsx'] },
  { path: '^/gate/report$', modules: ['pages/gate/GateReportPage.tsx'] },
  { path: '^/gate/lessons$', modules: ['pages/gate/GateLessonsPage.tsx'] },
  { path: '^/gate/syllabus$', modules: ['pages/gate/GateSyllabusPage.tsx'] },
  { path: '^/gate/planner$', modules: ['pages/gate/GatePlannerPage.tsx'] },
  { path: '^/gate/notebook$', modules: ['pages/gate/GateNotebookPage.tsx'] },
  { path: '^/social$', modules: ['pages/SocialPage.tsx', 'pages/social/SocialPageInk.tsx'] },
  { path: '^/live$', modules: ['pages/live/LiveLobbyPage.tsx'] },
  { path: '^/analytics$', modules: ['pages/AnalyticsPage.tsx'] },
  { path: '^/achievements$', modules: ['pages/AchievementsPage.tsx'] },
  { path: '^/(profile|u/[^/]+)$', modules: ['pages/ProfilePage.tsx'] },
  { path: '^/saved$', modules: ['pages/saved/SavedPageInk.tsx'] },
  { path: '^/submissions$', modules: ['pages/SubmissionsPage.tsx', 'pages/submissions/SubmissionsInk.tsx'] },
  { path: '^/learn/sql-editor$', modules: ['pages/learn-ink/SqlEditorPage.tsx'] },
  { path: '^/explore$', modules: ['pages/explore/ExplorePage.tsx', 'pages/explore/InkExplore.tsx'] },
  { path: '^/(settings(/.*)?|theme)$', modules: ['pages/settings/SettingsInk.tsx'] },
  { path: '^/admin(/.*)?$', modules: ['pages/AdminPage.tsx'], frame: 'admin' },
]
const FRAMES: Record<Frame, string[]> = {
  shell: ['components/shell/InkShell.tsx'],
  admin: ['components/admin/console/ink/AdminFrame.tsx'],
  none: [],
}

/** The part of a built chunk this file reads. */
interface BuiltChunk {
  type: 'chunk'
  fileName: string
  isEntry: boolean
  facadeModuleId: string | null
  imports: string[]
  viteMetadata?: { importedCss: Set<string> }
}

/** For every row: the scripts and stylesheets its modules load, without what index.html already loads. */
export function preloadLists(bundle: Record<string, { type: string }>, src: string) {
  const chunks = new Map(Object.entries(bundle).filter(([, c]) => c.type === 'chunk') as unknown as [string, BuiltChunk][])
  const facade = new Map([...chunks.values()].filter((c) => c.facadeModuleId).map((c) => [c.facadeModuleId!.split('?')[0], c.fileName]))
  const walk = (file: string, seen: Set<string>) => {
    if (seen.has(file) || !chunks.has(file)) return seen
    seen.add(file)
    for (const i of chunks.get(file)!.imports) walk(i, seen)
    return seen
  }
  const first = new Set<string>()
  for (const c of chunks.values()) if (c.isEntry) walk(c.fileName, first)
  const files = (modules: string[]) => {
    const js = new Set<string>()
    for (const m of modules) {
      const file = facade.get(path.join(src, m))
      if (!file) {
        const problem = `route-preload.ts: ${m} is not its own chunk in this build. Update PAGE_MODULES.`
        // A part folded into its page still loads with it: say so, but never hold up a deploy.
        if (m !== modules[0]) {
          console.warn(problem)
          continue
        }
        throw new Error(problem)
      }
      walk(file, js)
    }
    const own = [...js].filter((f) => !first.has(f))
    const css = new Set(own.flatMap((f) => [...(chunks.get(f)!.viteMetadata?.importedCss ?? [])]))
    return [...own, ...css]
  }
  return PAGE_MODULES.map((p) => ({
    path: p.path,
    member: [...new Set([...files(FRAMES[p.frame ?? 'shell']), ...files(p.modules)])],
    // A visitor without an account gets this page only where it is open to them.
    guest: p.frame === 'none' ? files(p.modules) : p.guest ? [...new Set([...files(p.guest), ...files(p.modules)])] : null,
  }))
}

export function routePreload(): Plugin {
  return {
    name: 'nexora-route-preload',
    apply: 'build',
    writeBundle(options, bundle) {
      const lists = preloadLists(bundle, path.resolve(import.meta.dirname, 'src'))
      fs.writeFileSync(path.join(options.dir!, 'route-preload.json'), JSON.stringify(lists))
    },
  }
}
