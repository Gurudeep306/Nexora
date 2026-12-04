import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { LessonFinder } from '@/components/learn/LessonFinder'
import { BackButton } from '@/components/ui/BackButton'
import { TutorialsPanel } from '@/components/learn/TutorialsPanel'
import { PathsPanel } from '@/components/learn/PathsPanel'
import { LearnHome } from '@/components/learn/LearnHome'
import '@/components/learn/learn-home.css'

const VIEWS: Record<string, { title: string; line: string }> = {
  tutorials: { title: 'Tutorials', line: 'Deep dives on single topics.' },
  paths: { title: 'Paths', line: 'Guided journeys across subjects.' },
}

/**
 * /learn — one page to start from (LearnHome). The deeper views (?tab=tutorials,
 * paths) keep their links and open with a way back.
 */
export default function LearnPage() {
  const [params] = useSearchParams()
  const tab = params.get('tab') ?? ''
  const view = VIEWS[tab]

  // The DSA course map lives on the DSA subject page now (its Lessons tab).
  if (tab === 'dsa') return <Navigate to="/learn/dsa" replace />
  if (!view || tab === 'subjects')
    return (
      <div>
        <header className="mb-8 border-b border-border pb-6">
          <p className="m-0 font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">The Library</p>
          <h1 className="mt-2 mb-0 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Learn</h1>
          <p className="mt-2 mb-0 max-w-[60ch] text-sm leading-relaxed text-text-secondary sm:text-[15px]">
            Pick up where you left off, or open a subject: its lessons, skill tree and practice sit together.
          </p>
          <LessonFinder className="mt-5 max-w-2xl" />
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-text-muted">
            <Link
              to="/learn/ai-courses"
              className="inline-flex items-center rounded-[6px] border border-border bg-bg-surface px-2.5 py-1 font-medium text-text-primary no-underline transition-colors hover:border-border-strong hover:bg-bg-surface-2"
            >
              AI courses
            </Link>
            <span>Ten structured courses, from school maths to how large models are built.</span>
          </div>
        </header>
        <LearnHome />
      </div>
    )

  return (
    <div>
      <header className="mb-8 border-b border-border pb-6">
        <div className="mb-3">
          <BackButton />
        </div>
        <p className="m-0 font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">The Library</p>
        <h1 className="mt-2 mb-0 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">{view.title}</h1>
        <p className="mt-2 mb-0 max-w-[60ch] text-sm leading-relaxed text-text-secondary sm:text-[15px]">{view.line}</p>
      </header>
      {tab === 'tutorials' ? <TutorialsPanel /> : <PathsPanel />}
    </div>
  )
}
