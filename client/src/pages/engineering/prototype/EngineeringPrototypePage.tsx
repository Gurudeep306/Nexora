/*
  Nexora Engineering: the design prototype (phase P28, docs/engineering/
  phases/P28-design-prototype.md). Staff only, sample data, no engines: it
  shows how the hub, a module page, a lesson, interview practice and the
  Build page will look and behave, phone first, in light and dark, for the
  owner to approve before P06, P08 and P30 build the real pages. The spec
  and screenshots are in docs/engineering/design/README.md. Removed after P30.

  Each screen has its own address (?screen=hub|module|lesson|interview|build|states|deeper)
  so it can be reviewed and photographed on its own.
*/
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui'
import { Hub } from './screens/Hub'
import { ModuleScreen } from './screens/ModuleScreen'
import { LessonScreen } from './screens/LessonScreen'
import { InterviewScreen } from './screens/InterviewScreen'
import { BuildScreen } from './screens/BuildScreen'
import { StatesScreen } from './screens/StatesScreen'
import { DeeperScreen } from './screens/DeeperScreen'
import './prototype.css'

const SCREENS = [
  { id: 'hub', label: 'Hub', render: () => <Hub /> },
  { id: 'module', label: 'Module', render: () => <ModuleScreen /> },
  { id: 'lesson', label: 'Lesson', render: () => <LessonScreen /> },
  { id: 'interview', label: 'Interview practice', render: () => <InterviewScreen /> },
  { id: 'build', label: 'Build', render: () => <BuildScreen /> },
  { id: 'states', label: 'Every state', render: () => <StatesScreen /> },
  { id: 'deeper', label: 'Go deeper and lab', render: () => <DeeperScreen /> },
] as const

export default function EngineeringPrototypePage() {
  const [params] = useSearchParams()
  const id = params.get('screen') ?? 'hub'
  const screen = SCREENS.find((s) => s.id === id) ?? SCREENS[0]
  return (
    <div className="ep">
      <PageHeader title="Engineering: design prototype" subtitle="Staff only. Sample data, no engines yet. Approved by the owner; the real pages are built to it." />
      <nav className="ep-bar" aria-label="Prototype screens">
        <div className="ep-screens">
          {SCREENS.map((s) => (
            <Link key={s.id} to={`?screen=${s.id}`} aria-current={s.id === screen.id ? 'page' : undefined}>
              {s.label}
            </Link>
          ))}
        </div>
      </nav>
      <section aria-label={screen.label}>{screen.render()}</section>
    </div>
  )
}
