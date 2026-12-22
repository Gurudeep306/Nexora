/*
  Nexora Engineering on the site (BLUEPRINT.md §5): /engineering (the hub),
  /engineering/<nn>-<slug> (a module), /engineering/interview,
  /engineering/labs, /engineering/daily (the daily incident, P33) and
  /engineering/<id>-<slug> (a lesson). A published
  lesson opens in the reader (LessonPlayer). The hub and the pages around
  the lessons (phase P30, hub/) open to staff now and to everyone at
  Release 1 (release.ts); until then everyone else sees "coming soon". A lesson marked `draft` opens for staff only,
  so the owner can try it on the site before approving it. Signed-in members keep their learning on their
  account unless they choose this device (RISKS.md R15); a visitor who is not
  signed in keeps it on this device.
*/
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui'
import { Button } from '@/components/sc/button'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useSite } from '@/context/SiteContext'
import { translator } from '@/engineering/i18n'
import { LessonPlayer } from './player/LessonPlayer'
import { course } from './player/courseContent'
import { browserStorage, deviceStore, keepsOnDevice, serverStore, setKeepOnDevice } from './player/store'
import { engineeringHref } from './href'
import { joinDeviceProgress, type Joined } from './player/join'
import { HUB_OPEN } from './release'
import { moduleOf, PLAN } from './hub/curriculum'
import { useCrumbs } from '@/components/shell/crumbsStore'

const HubPage = lazy(() => import('./hub/HubPage'))
const ModulePage = lazy(() => import('./hub/ModulePage'))
const InterviewPage = lazy(() => import('./hub/InterviewPage'))
const LabsPage = lazy(() => import('./hub/LabsPage'))
const Daily = lazy(() => import('./Daily'))

const LANG = 'en'

function ComingSoon({ missing }: { missing: boolean }) {
  const t = translator(LANG)
  return (
    <div className="mx-auto grid max-w-3xl gap-6 px-4 py-10">
      <PageHeader title={t('eng.ui.home.title')} subtitle={missing ? t('eng.ui.home.missing') : t('eng.ui.home.soon')} />
      {missing && <p className="text-[15px] leading-relaxed text-text-secondary">{t('eng.ui.home.soon')}</p>}
      <div>
        <Button render={<Link to="/courses" />} variant="outline" className="min-h-11">
          {t('eng.ui.home.courses')}
        </Button>
      </div>
    </div>
  )
}

/** Shown once after a visitor's learning joined their account (try before signing up). */
function JoinedNote({ joined }: { joined: Joined }) {
  const t = translator(LANG)
  return (
    <p className="mx-auto mt-4 w-full max-w-6xl px-4 text-[14px] text-text-secondary" role="status">
      {t('eng.ui.guest.joined', { lessons: joined.lessons, done: joined.done })}
    </p>
  )
}

export default function EngineeringPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { isStaff } = useSite()
  const [onDevice, setOnDevice] = useState(keepsOnDevice)
  const signedIn = !!user
  // A visitor's learning on this device joins their account when they sign in (player/join.ts);
  // the pages below are mounted again then, so they read the joined progress.
  const [joined, setJoined] = useState<Joined | null>(null)
  const [epoch, setEpoch] = useState(0)
  useEffect(() => {
    if (!signedIn || onDevice) return
    let live = true
    joinDeviceProgress(browserStorage(), (body) => api.post('/api/engineering/me/join', body)).then(
      (j) => {
        if (live && j) {
          setJoined(j)
          setEpoch((n) => n + 1)
        }
      },
      () => {},
    )
    return () => {
      live = false
    }
  }, [signedIn, onDevice])
  const store = useMemo(() => (signedIn && !onDevice ? serverStore() : deviceStore(browserStorage())), [signedIn, onDevice])
  const wrap = (node: ReactNode) => (
    <div key={epoch} className="contents">
      {joined && <JoinedNote joined={joined} />}
      {node}
    </div>
  )
  const found = slug ? course.find(slug) : null
  // The trail names the module and the lesson ("HTTP in depth › Why does refreshing a payment page warn
  // you?"), not the address ("02 01 refresh warning").
  const lessonId = slug?.match(/^(\d{2}-\d{2})-/)?.[1]
  const mod = slug ? (moduleOf(PLAN, slug) ?? (lessonId ? PLAN.modules.find((m) => m.lessons.some((l) => l.id === lessonId)) ?? null : null)) : null
  const planned = lessonId && mod ? mod.lessons.find((l) => l.id === lessonId) : null
  useCrumbs(
    mod
      ? [
          { label: 'How Software Works', to: '/engineering' },
          ...(planned ? [{ label: mod.title, to: `/engineering/${mod.id}` }, { label: planned.question }] : [{ label: mod.title }]),
        ]
      : null,
  )
  // the pages around the lessons (P30): open to everyone (release.ts), to staff when it is off
  if (!found && (HUB_OPEN || isStaff)) {
    const page = !slug ? <HubPage /> : slug === 'interview' ? <InterviewPage /> : slug === 'labs' ? <LabsPage /> : slug === 'daily' ? <Daily /> : moduleOf(PLAN, slug) ? <ModulePage id={slug} /> : null
    if (page) return wrap(<Suspense fallback={null}>{page}</Suspense>)
  }
  // A draft waits for the owner's approval (LESSON-SPEC.md §7): staff open it, everyone else sees "coming soon".
  // While the course is hidden (release.ts), only staff open its lessons.
  const lesson = found && (!found.draft || isStaff) && (HUB_OPEN || isStaff) ? found : null
  // A module address (02-http) is "coming soon" until it is published; anything else unknown is missing.
  if (!lesson) return <ComingSoon missing={!!slug && !/^([0-9]{2}-[a-z][a-z0-9-]*|interview|labs|daily)$/.test(slug)} />
  return wrap(
    <LessonPlayer
      source={course}
      lesson={lesson}
      lang={LANG}
      store={store}
      hrefOf={(l) => engineeringHref({ lesson: l })}
      canChoose={signedIn}
      onChooseDevice={(on) => {
        setKeepOnDevice(on)
        setOnDevice(on)
      }}
    />,
  )
}
