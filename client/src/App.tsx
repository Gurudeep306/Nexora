import { lazy, Suspense, useEffect } from 'react'
import { TEACHER_LIVE } from '@/voice/teacher/available'
import { LegacyGateRedirect } from '@/gate/LegacyGateRedirect'
import { createBrowserRouter, createRoutesFromElements, matchRoutes, RouterProvider, ScrollRestoration, Route, Navigate, Outlet, useLocation, useParams } from 'react-router-dom'
import { AppLayout, loadFrame } from '@/components/layout/AppLayout'
import { loadElement, pageLazy } from '@/lib/pageLazy'
import { guestAllowed } from '@/pages/engineering/guest'
import { jobsGuestAllowed } from '@/pages/jobs/guest'
// Only signed-out visitors on the Engineering try-out pages need this frame, and it brings the
// lesson translations with it: loaded on demand, so it stays out of every member's first load.
const GuestFrame = lazy(() => import('@/pages/engineering/GuestFrame').then((m) => ({ default: m.GuestFrame })))
const JobsGuestFrame = pageLazy(() => import('@/pages/jobs/JobsGuestFrame').then((m) => ({ default: m.JobsGuestFrame })))
import { BootScreen } from '@/components/page/BootScreen'
import { PageLoading } from '@/components/page/Loading'
import { LoadingHost } from '@/components/page/LoadingHost'
import { openingPage } from '@/lib/pageWait'
import { useAuth } from '@/context/AuthContext'
import { idlePrefetchCommonRoutes, pageLoaders } from '@/routes'
import { LANGUAGE_SLUGS } from '@/pages/learn-ink/languages/slugs'
import { BookmarksRoute, SavedRoute } from '@/pages/saved/SavedRoute'
import { SiteGate } from '@/components/site/SiteGate'
import { CallRinger } from '@/components/live/CallRinger'
import { useActiveCall } from '@/live/activeCall'
import { MessageAlerts } from '@/components/social/MessageAlerts'
import { quickChat, useQuickChat } from '@/components/social/chat/quick'
import { createScrollKeyer } from '@/lib/scrollKeys'
import { useInk } from '@/lib/ink'
import { RouteFocus } from '@/components/shell/RouteFocus'
import { PageTitle } from '@/components/shell/PageTitle'
import { bindUndoNavigation } from '@/lib/undo'
import { AdminRoute, AuthorRoute, LabRoute } from '@/components/admin/AdminRoute'
import { AiLabPage, EngineeringDesignPage, EngineeringGalleryPage, EngineeringPreviewPage, EngineeringPrototypePage, EngineeringStudioPage, KitPage, MotionLab } from '@/config/labs'

const PadPage = lazy(() => import('@/pages/hand/PadPage'))
const SnapPage = lazy(() => import('@/pages/hand/SnapPage'))
const NotesSetupPage = lazy(() => import('@/pages/hand/NotesSetupPage'))
// Live: study rooms and calls. The room and the tablet page are full screen.
const LiveLobbyPage = pageLazy(() => import('@/pages/live/LiveLobbyPage'))
const LiveRoomPage = lazy(() => import('@/pages/live/LiveRoomPage'))
const LiveDevicePage = lazy(() => import('@/pages/live/LiveDevicePage'))
const ExplainPadPage = lazy(() => import('@/pages/explain/ExplainPadPage'))
// Nexora Ink sign-in (docs/redesign/06 B): written beside the old pages, chosen by the switch.
const AuthInk = pageLazy(pageLoaders.AuthPage)
const ResetInk = lazy(() => import('@/pages/auth/ResetInk'))
function AuthRoute() {
  return <AuthInk />
}
function ResetRoute() {
  return <ResetInk />
}
const WelcomePage = pageLazy(pageLoaders.WelcomePage)
const LandingPage = pageLazy(pageLoaders.LandingPage)
const HubPage = pageLazy(pageLoaders.HubPage)
const SubjectPage = pageLazy(pageLoaders.SubjectPage)
const ProblemsPage = pageLazy(pageLoaders.ProblemsPage)
const ProblemSetsPage = pageLazy(pageLoaders.ProblemSetsPage)
const ProblemSetPage = pageLazy(pageLoaders.ProblemSetPage)
const SolvePage = pageLazy(pageLoaders.SolvePage)
const ContestsPage = pageLazy(pageLoaders.ContestsPage)
const HostedBuilderPage = pageLazy(pageLoaders.HostedBuilderPage)
const NewContestPage = lazy(() => pageLoaders.HostedBuilderPage().then((m) => ({ default: m.NewContestPage })))
const HostedContestPage = pageLazy(pageLoaders.HostedContestPage)
const HostedPaperPage = pageLazy(pageLoaders.HostedPaperPage)
const HostedResultsPage = pageLazy(pageLoaders.HostedResultsPage)
const WorkshopPage = pageLazy(pageLoaders.WorkshopPage)
const WorkshopEditorPage = lazy(() => pageLoaders.WorkshopPage().then((m) => ({ default: m.WorkshopEditorPage })))
const CoursesPage = pageLazy(pageLoaders.CoursesPage)
const AnalyticsPage = pageLazy(pageLoaders.AnalyticsPage)
const AchievementsPage = pageLazy(pageLoaders.AchievementsPage)
const LearnTopicPage = pageLazy(pageLoaders.LearnTopicPage)
const AiCoursesPage = pageLazy(pageLoaders.AiCoursesPage)
const LanguagesCoursePage = pageLazy(pageLoaders.LanguagesCoursePage)
const LanguageCheckpointPage = pageLazy(pageLoaders.LanguageCheckpointPage)
const LanguagePage = pageLazy(pageLoaders.LanguagePage)
const LearnPracticePage = pageLazy(pageLoaders.LearnPracticePage)
const GatePage = pageLazy(pageLoaders.GatePage)
const GateCbtPage = pageLazy(pageLoaders.GateCbtPage)
const GateHomePage = pageLazy(pageLoaders.GateHomePage)
const GateAnalyticsPage = pageLazy(pageLoaders.GateAnalyticsPage)
const GatePyqsPage = pageLazy(pageLoaders.GatePyqsPage)
const GateReportPage = pageLazy(pageLoaders.GateReportPage)
const GateLessonsPage = pageLazy(pageLoaders.GateLessonsPage)
const GateSyllabusPage = pageLazy(pageLoaders.GateSyllabusPage)
const GatePlannerPage = pageLazy(pageLoaders.GatePlannerPage)
const GateNotebookPage = pageLazy(pageLoaders.GateNotebookPage)
const GateLeaderboardPage = pageLazy(pageLoaders.GateLeaderboardPage)
const GateReviewPage = pageLazy(pageLoaders.GateReviewPage)
const GateDailyPage = pageLazy(pageLoaders.GateDailyPage)
const GateTestsPage = pageLazy(pageLoaders.GateTestsPage)
const GateBuildPage = pageLazy(pageLoaders.GateBuildPage)
const GateTestPage = pageLazy(pageLoaders.GateTestPage)
const NotesLessonPage = pageLazy(pageLoaders.NotesLessonPage)
const EngineeringPage = pageLazy(pageLoaders.EngineeringPage)
const NotesFontsPage = pageLazy(pageLoaders.NotesFontsPage)
const SocialPage = pageLazy(pageLoaders.SocialPage)
const MessagesPage = pageLazy(pageLoaders.MessagesPage)
const SqlEditorPage = pageLazy(pageLoaders.SqlEditorPage)
const ExplorePage = pageLazy(pageLoaders.ExplorePage)
const JobsFeedPage = pageLazy(pageLoaders.JobsFeedPage)
const JobPage = pageLazy(pageLoaders.JobPage)
const JobsCompaniesPage = pageLazy(pageLoaders.JobsCompaniesPage)
const JobsCompanyPage = pageLazy(pageLoaders.JobsCompanyPage)
const JobsTrackerPage = pageLazy(pageLoaders.JobsTrackerPage)
const SocialPostPage = pageLazy(pageLoaders.SocialPostPage)
const SocialTagPage = pageLazy(pageLoaders.SocialTagPage)
const SubmissionsPage = pageLazy(pageLoaders.SubmissionsPage)
const InboxPage = pageLazy(pageLoaders.InboxPage)
const ProfilePage = pageLazy(pageLoaders.ProfilePage)
const ThemeCentrePage = pageLazy(pageLoaders.ThemeCentrePage)
const TeacherStudio = pageLazy(pageLoaders.TeacherStudio)
const NotFoundPage = pageLazy(pageLoaders.NotFoundPage)
// The call bar and the quick chat load only once there is a call or the chat is opened.
const OngoingCall = lazy(() => import('@/components/live/OngoingCall').then((m) => ({ default: m.OngoingCall })))
const QuickChat = lazy(() => import('@/components/social/chat/QuickChat').then((m) => ({ default: m.QuickChat })))
const QuickChatInk = lazy(() => import('@/components/social/chat/QuickChatInk').then((m) => ({ default: m.QuickChatInk })))
function CallGate() {
  const call = useActiveCall()
  return call ? (
    <Suspense fallback={null}>
      <OngoingCall />
    </Suspense>
  ) : null
}
let quickChatUsed = false
function QuickChatGate() {
  const { open } = useQuickChat()
  const ink = useInk()
  // ⌘⇧M / Ctrl+Shift+M opens or closes the quick chat from anywhere (Ink, 05 §9).
  useEffect(() => {
    if (!ink) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && !e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault()
        quickChat.toggle()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ink])
  // Once opened it stays mounted, so it can animate closed and keep its place.
  if (open) quickChatUsed = true
  return quickChatUsed ? (
    <Suspense fallback={null}>{ink ? <QuickChatInk /> : <QuickChat />}</Suspense>
  ) : null
}
const VizLab = import.meta.env.DEV ? lazy(() => import('@/learn/ui/VizLab')) : null
/** /gate/subjects/<id>[/<node>] (older links): the subject's one page, under Courses. */
function GateSubjectAlias() {
  const { subject = '', node } = useParams()
  const { hash } = useLocation()
  const n = node ?? (decodeURIComponent(hash.replace(/^#/, '')) || null)
  return <Navigate to={`/courses/${encodeURIComponent(subject)}${n ? `/skill/${encodeURIComponent(n)}` : ''}`} replace />
}

/**
 * Courses folds in Learn, the GATE notes and the subject pages (docs/courses/PLAN.md §2):
 * every older address lands on its new one, keeping ?query and #hash.
 */
function Moved({ to }: { to: (p: Readonly<Record<string, string | undefined>>) => string }) {
  const params = useParams()
  const { search, hash } = useLocation()
  const target = to(params)
  return <Navigate to={`${target}${target.includes('?') ? search.replace(/^\?/, '&') : search}${hash}`} replace />
}

/** /nexus → Courses (?tab=ranks → the Ranks tab; ?subject= / ?node= → that subject or skill). */
function NexusMoved() {
  const { search } = useLocation()
  const q = new URLSearchParams(search)
  const node = q.get('node')
  const subject = q.get('subject') ?? (node?.includes(':') ? node.split(':')[0] : null)
  const nodeId = node?.includes(':') ? node.split(':').slice(1).join(':') : node
  if (subject) return <Navigate to={`/courses/${encodeURIComponent(subject)}${nodeId ? `/skill/${encodeURIComponent(nodeId)}` : ''}`} replace />
  return <Navigate to={q.get('tab') === 'ranks' ? '/courses?view=ranks' : '/courses'} replace />
}

/** /learn (and its old ?tab=) → Courses; the GATE tab → the GATE home. */
function LearnMoved() {
  const { search, hash } = useLocation()
  const q = new URLSearchParams(search)
  const tab = q.get('tab')
  if (tab === 'gate') return <Navigate to="/gate" replace />
  const view = tab === 'tutorials' || tab === 'paths' ? `?view=${tab}` : ''
  return <Navigate to={`/courses${view}${hash}`} replace />
}

const enc = encodeURIComponent

/** Once a signed-in page has rendered, warm the other common page chunks. */
function IdlePrefetch({ children }: { children: React.ReactNode }) {
  useEffect(() => idlePrefetchCommonRoutes(), [])
  return <>{children}</>
}

/** The Appearance tab moved to the Theme Centre; keep old links working. */
const SettingsInk = pageLazy(() => import('@/pages/settings/SettingsInk'))

function SettingsRoute() {
  const { search } = useLocation()
  if (new URLSearchParams(search).get('tab') === 'look') return <Navigate to="/settings/appearance" replace />
  // One page per setting (docs/redesign/06 E0); the old one-page Settings is gone.
  return (
    <Suspense fallback={<PageLoading label="Loading settings" />}>
      <SettingsInk />
    </Suspense>
  )
}

const DownloadPage = lazy(() => import('@/pages/download/DownloadPage'))

/** /download: the app for Mac and Windows (06 E12). Under Nexora Ink only; otherwise the landing, whose sign-in panel offers the installers. */
function DownloadRoute() {
  return (
    <Suspense fallback={<BootScreen />}>
      <DownloadPage />
    </Suspense>
  )
}

/** /theme: the Theme Centre on the old look; under Nexora Ink, Settings → Appearance at this address (docs/redesign/06 E7). */
function ThemeRoute() {
  const ink = useInk()
  if (ink)
    return (
      <Suspense fallback={<PageLoading label="Loading settings" />}>
        <SettingsInk page="appearance" />
      </Suspense>
    )
  return <ThemeCentrePage />
}

/**
  The app's frame for members; for a visitor without an account, Jobs
  (pages/jobs/guest.ts) and the
  Engineering pages they may try first open in a light frame of their own
  (pages/engineering/guest.ts, PRESENTATION.md §4); every other page asks
  them to sign in.
*/
function AppOrGuest() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <BootScreen />
  if (!user) {
    if (guestAllowed(location.pathname))
      return (
        <Suspense fallback={<BootScreen />}>
          <GuestFrame />
        </Suspense>
      )
    // Jobs open to everyone (a link from the Telegram channel never asks for an account).
    if (jobsGuestAllowed(location.pathname))
      return (
        <Suspense fallback={<BootScreen />}>
          <JobsGuestFrame />
        </Suspense>
      )
    return <Navigate to="/auth" state={{ from: location }} replace />
  }
  return (
    <IdlePrefetch>
      <AppLayout />
    </IdlePrefetch>
  )
}

/**
 * An address no page knows. Signed in, the 404 sits inside the app frame; signed out, it shows on its
 * own. It is never the sign-in page: that is only for real pages that need an account.
 */
function UnknownAddress() {
  const { user, loading } = useAuth()
  if (loading) return <BootScreen />
  return user ? (
    <IdlePrefetch>
      <AppLayout />
    </IdlePrefetch>
  ) : (
    <Outlet />
  )
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <BootScreen />
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />
  return <IdlePrefetch>{children}</IdlePrefetch>
}

/*
  The data router (docs/redesign/02-shell.md §21.4; React Router 7, MIT,
  https://reactrouter.com/start/data/routing): the same routes as before, now
  under one Root, so <ScrollRestoration> can bring Back and Forward to exactly
  where you were. Root holds the global hosts that sat around the route list.
*/
const scrollKey = createScrollKeyer(typeof sessionStorage === 'undefined' ? null : sessionStorage)
const getScrollKey = (loc: { key: string; pathname: string; hash: string }) => scrollKey(loc)

function Root() {
  return (
    <SiteGate>
      {/* Back and Forward land where you were; a new page starts at the top; a ?query change keeps the scroll. */}
      <ScrollRestoration getKey={getScrollKey} />
      {/* Nexora Ink: focus the new page's h1 and announce it; name the page in the tab. */}
      <RouteFocus />
      <PageTitle />
      {/* The top line and the loading screen, whenever a page or its data is on its way. */}
      <LoadingHost />
      {/* Incoming Live calls ring on any page. */}
      <CallRinger />
      {/* A call still going while you look at another page. */}
      <CallGate />
      {/* New messages, like a phone's chat app, on any page. */}
      <MessageAlerts />
      {/* The quick chat panel from the top bar, beside any page. */}
      <QuickChatGate />
      <Suspense fallback={<BootScreen />}>
        <Outlet />
      </Suspense>
    </SiteGate>
  )
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />}>
      <Route path="/auth" element={<AuthRoute />} />
      <Route path="/reset/:token" element={<ResetRoute />} />
      {/* Handwriting on a tablet or a phone: opened from a one-time link, no sign-in. */}
      <Route path="/pad/:token" element={<PadPage />} />
      <Route path="/snap/:token" element={<SnapPage />} />
      <Route path="/notes-setup" element={<NotesSetupPage />} />
      <Route path="/live/d/:token" element={<LiveDevicePage />} />
      <Route path="/explain/pad/:token" element={<ExplainPadPage />} />
      <Route path="/live/:code" element={<RequireAuth><LiveRoomPage /></RequireAuth>} />
      <Route path="/welcome" element={<RequireAuth><WelcomePage /></RequireAuth>} />
      <Route path="/" element={<LandingPage />} />
      <Route path="/download" element={<DownloadRoute />} />
      {VizLab && <Route path="/viz-lab" element={<VizLab />} />}
      {MotionLab && <Route path="/motion-lab" element={import.meta.env.DEV ? <MotionLab /> : <LabRoute><MotionLab /></LabRoute>} />}
      {KitPage && <Route path="/kit" element={<RequireAuth><KitPage /></RequireAuth>} />}
      <Route element={<AppOrGuest />}>
        <Route path="/hub" element={<HubPage />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/sets" element={<ProblemSetsPage />} />
        <Route path="/problems/sets/company/:company" element={<ProblemSetPage />} />
        <Route path="/problems/sets/:id" element={<ProblemSetPage />} />
        <Route path="/solve/custom/:id" element={<SolvePage custom />} />
        <Route path="/solve/learn/:id" element={<SolvePage learn />} />
        <Route path="/solve/:id" element={<SolvePage />} />
        <Route path="/contests" element={<ContestsPage />} />
        <Route path="/contests/new" element={<NewContestPage />} />
        <Route path="/contests/c/:code" element={<HostedContestPage />} />
        <Route path="/contests/:id/edit" element={<HostedBuilderPage />} />
        <Route path="/contests/:id/paper" element={<HostedPaperPage />} />
        <Route path="/contests/:id/results" element={<HostedResultsPage />} />
        <Route path="/workshop" element={<WorkshopPage />} />
        <Route path="/workshop/:id" element={<WorkshopEditorPage />} />
        {/* The Nexus folds into Courses: its tree is the Courses map, its ranks a Courses tab. */}
        <Route path="/nexus" element={<NexusMoved />} />
        <Route path="/courses" element={<CoursesPage />} />
        {/* Courses: a subject's home, its written lessons, its skills, and the DSA course. */}
        <Route path="/courses/dsa/skill/:node" element={<SubjectPage />} />
        <Route path="/courses/dsa/:topic/practice" element={<LearnPracticePage />} />
        <Route path="/courses/dsa/:topic/:page?" element={<LearnTopicPage />} />
        <Route path="/courses/:subject" element={<SubjectPage />} />
        <Route path="/courses/:subject/skill/:node" element={<SubjectPage />} />
        <Route path="/courses/:subject/:lesson" element={<NotesLessonPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/milestones" element={<AchievementsPage />} />
        {/* AI Lab was retired; AI courses live under Learn. Keep old links working. */}
        <Route path="/ailab/*" element={<Navigate to="/courses" replace />} />
        <Route path="/learn" element={<LearnMoved />} />
        {/* System Design was removed (2026-11): old links land on Courses. */}
        <Route path="/learn/system-design/*" element={<Navigate to="/courses" replace />} />
        {/* The area names people type: Practice lives at /problems, Progress at /analytics. */}
        <Route path="/practice" element={<Moved to={() => '/problems'} />} />
        <Route path="/progress" element={<Moved to={() => '/analytics'} />} />
        <Route path="/learn/dsa/:topic/practice" element={<Moved to={(p) => `/courses/dsa/${enc(p.topic!)}/practice`} />} />
        <Route path="/learn/dsa/:topic/:page?" element={<Moved to={(p) => `/courses/dsa/${enc(p.topic!)}${p.page ? `/${enc(p.page)}` : ''}`} />} />
        <Route path="/learn/ai-courses" element={<AiCoursesPage />} />
        <Route path="/learn/ai-courses/:course" element={<AiCoursesPage />} />
        <Route path="/learn/ai-courses/:course/:topic/practice" element={<LearnPracticePage />} />
        <Route path="/learn/ai-courses/:course/:topic/:page?" element={<LearnTopicPage />} />
        <Route path="/learn/languages" element={<LanguagesCoursePage />} />
        {/* A language's own page; topics (pl-…) keep the same address shape below. */}
        {LANGUAGE_SLUGS.map((s) => (
          <Route key={s} path={`/learn/languages/${s}`} element={<LanguagePage />} />
        ))}
        <Route path="/learn/languages/checkpoint/:stage" element={<LanguageCheckpointPage />} />
        <Route path="/learn/languages/:topic/practice" element={<LearnPracticePage />} />
        <Route path="/learn/languages/:topic/:page?" element={<LearnTopicPage />} />
        <Route path="/learn/dsa" element={<Navigate to="/courses/dsa" replace />} />
        <Route path="/learn/dsa/skill/:node" element={<Moved to={(p) => `/courses/dsa/skill/${enc(p.node!)}`} />} />
        <Route path="/learn/:subject" element={<Moved to={(p) => `/courses/${enc(p.subject!)}`} />} />
        <Route path="/learn/:subject/:node" element={<Moved to={(p) => `/courses/${enc(p.subject!)}/skill/${enc(p.node!)}`} />} />
        <Route path="/gate" element={<LegacyGateRedirect><GateHomePage /></LegacyGateRedirect>} />
        <Route path="/gate/practice" element={<GatePage />} />
        <Route path="/gate/pyqs" element={<GatePyqsPage />} />
        <Route path="/gate/report" element={<GateReportPage />} />
        <Route path="/gate/lessons" element={<GateLessonsPage />} />
        <Route path="/gate/subjects/:subject" element={<GateSubjectAlias />} />
        <Route path="/gate/subjects/:subject/:node" element={<GateSubjectAlias />} />
        {/* The GATE notes are Courses lessons now (their subject id is the course id). */}
        <Route path="/gate/notes" element={<Navigate to="/courses" replace />} />
        <Route path="/gate/notes/_fonts" element={<NotesFontsPage />} />
        <Route path="/gate/notes/:subject" element={<Moved to={(p) => `/courses/${enc(p.subject!)}`} />} />
        <Route path="/gate/notes/:subject/:lesson" element={<Moved to={(p) => `/courses/${enc(p.subject!)}/${enc(p.lesson!)}`} />} />
        <Route path="/gate/review" element={<GateReviewPage />} />
        <Route path="/gate/daily" element={<GateDailyPage />} />
        <Route path="/gate/tests" element={<GateTestsPage />} />
        <Route path="/gate/tests/build" element={<GateBuildPage />} />
        <Route path="/gate/tests/:testId" element={<GateTestPage />} />
        <Route path="/gate/analytics" element={<GateAnalyticsPage />} />
        <Route path="/gate/syllabus" element={<GateSyllabusPage />} />
        <Route path="/gate/planner" element={<GatePlannerPage />} />
        <Route path="/gate/notebook" element={<GateNotebookPage />} />
        <Route path="/gate/leaderboard" element={<GateLeaderboardPage />} />
        <Route path="/gate/cbt" element={<GateCbtPage />} />
        <Route path="/gate/cbt/:paperId" element={<GateCbtPage />} />
        <Route path="/social" element={<SocialPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/learn/sql-editor" element={<SqlEditorPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/jobs" element={<JobsFeedPage />} />
        <Route path="/jobs/psu" element={<Navigate to="/jobs?kind=psu,govt" replace />} />
        <Route path="/jobs/companies" element={<JobsCompaniesPage />} />
        <Route path="/jobs/companies/:id" element={<JobsCompanyPage />} />
        <Route path="/jobs/tracker" element={<JobsTrackerPage />} />
        <Route path="/jobs/:slug" element={<JobPage />} />
        <Route path="/live" element={<LiveLobbyPage />} />
        <Route path="/social/post/:id" element={<SocialPostPage />} />
        <Route path="/social/tag/:tag" element={<SocialTagPage />} />
        <Route path="/submissions/:id?" element={<SubmissionsPage />} />
        <Route path="/bookmarks" element={<BookmarksRoute />} />
        <Route path="/saved" element={<SavedRoute />} />
        <Route path="/inbox" element={<InboxPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:username" element={<ProfilePage />} />
        <Route path="/u/:username" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsRoute />} />
        <Route path="/settings/:page" element={<SettingsRoute />} />
        <Route path="/theme" element={<ThemeRoute />} />
        {/* The teacher is off until the new one is approved (voice/teacher/available.ts). */}
        <Route path="/teacher" element={TEACHER_LIVE ? <TeacherStudio /> : <Navigate to="/settings" replace />} />
        {AiLabPage && <Route path="/ai-lab" element={<AiLabPage />} />}
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="/admin/:section" element={<AdminRoute />} />
        <Route path="/admin/:section/:record" element={<AdminRoute />} />
        <Route path="/admin/problems/:id" element={<AuthorRoute />} />
        {EngineeringPrototypePage && <Route path="/engineering-prototype" element={<LabRoute><EngineeringPrototypePage /></LabRoute>} />}
        {EngineeringGalleryPage && <Route path="/engineering-gallery" element={<LabRoute><EngineeringGalleryPage /></LabRoute>} />}
        {EngineeringPreviewPage && <Route path="/engineering-preview" element={<LabRoute><EngineeringPreviewPage /></LabRoute>} />}
        {EngineeringStudioPage && <Route path="/engineering-studio" element={<LabRoute><EngineeringStudioPage /></LabRoute>} />}
        {EngineeringDesignPage && <Route path="/engineering-design" element={<LabRoute><EngineeringDesignPage /></LabRoute>} />}
        {EngineeringStudioPage && <Route path="/engineering-studio/:source/:lesson" element={<LabRoute><EngineeringStudioPage /></LabRoute>} />}
        {/* Nexora Engineering (BLUEPRINT.md §5): one set of addresses under /engineering; Courses' address only redirects. */}
        <Route path="/engineering" element={<EngineeringPage />} />
        <Route path="/engineering/:slug" element={<EngineeringPage />} />
        <Route path="/courses/engineering" element={<Moved to={() => '/engineering'} />} />
        <Route path="/courses/engineering/*" element={<Moved to={(p) => `/engineering/${p['*'] ?? ''}`.replace(/\/$/, '')} />} />
      </Route>
      <Route element={<UnknownAddress />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>,
  ),
)

// The page this visit opens on: its frame and its parts start loading now, side
// by side, and the app opens on them all at once (lib/pageLazy.ts).
{
  const matches = matchRoutes(router.routes, window.location) ?? []
  for (const { route } of matches) {
    if (route.element && (route.element as { type?: unknown }).type === AppOrGuest) loadFrame(window.location.pathname)
    loadElement(route.element)
  }
}

// The moment a page is asked for, the loading screen knows (lib/pageWait.ts): React
// itself keeps the old page up, unchanged, until the new one's code has arrived.
router.subscribe(({ location }) => openingPage(location.key, location.pathname + location.search))

// ⌘Z returns to the page an action happened on before taking it back (lib/undo.ts).
bindUndoNavigation(
  () => router.state.location.pathname + router.state.location.search,
  (to) => router.navigate(to),
)

export default function App() {
  return <RouterProvider router={router} />
}
