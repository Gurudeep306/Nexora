/*
  Nexora Engineering: the view gallery (P06, docs/engineering/phases/
  P06-views.md). Staff only. Every view, part and diagram of the course, in
  every state, drawn from recorded runs of the real engines
  (tests/fixtures/engineering/events, made by
  scripts/engineering/views-fixtures.mjs), in light and dark side by side, at
  phone width and in the pseudo-language. The owner approves the parts and
  the first diagram of each kind here (VISUALS.md §7.2, §7.5).

  Each section has its own address (?section=stage|states|parts|diagrams) so
  it can be reviewed and photographed on its own; ?mode=light|dark shows one
  mode only (the axe pass uses it).
*/
import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui'
import { useTheme } from '@/context/ThemeContext'
import { lookAttributes } from '@/theme/look'
import type { EngineEvent } from '@/engineering/contracts'
import { translator } from '@/engineering/i18n'
import { Stage, type ViewId } from '@/engineering/views/Stage'
import { DiagramStage } from '@/engineering/views/diagrams/DiagramStage'
import { SAMPLES, DIAGRAM_KINDS } from '@/engineering/views/diagrams/diagrams'
import { PartIcon, PART_KINDS, PART_LOADS } from '@/motion/parts'
import pilotRun from '../../../../../tests/fixtures/engineering/events/pilot.json'
import busyRun from '../../../../../tests/fixtures/engineering/events/busy.json'
import './gallery.css'

interface Run {
  files: Record<string, string>
  steps: { from: number; to: number }[]
  events: EngineEvent[]
}
const pilot = pilotRun as unknown as Run
const busy = busyRun as unknown as Run
const VIEWS: ViewId[] = ['browser', 'wire', 'server', 'code']
const SECTIONS = ['stage', 'states', 'parts', 'diagrams'] as const
/** "Wide" examples are wide only where the window is: on a phone they follow the window like a lesson would. */
const WIDE = typeof matchMedia !== 'undefined' && matchMedia('(min-width: 1024px)').matches ? ('wide' as const) : undefined
type Section = (typeof SECTIONS)[number]

/** Light and dark side by side (or one, with ?mode=): the theme's attributes scoped to each panel. */
/** Light and dark side by side; each panel gets `label · mode` so every stage on the page has its own name. */
function Modes({ children, only, label }: { children: (label: string) => ReactNode; only: 'light' | 'dark' | null; label: string }) {
  const { look } = useTheme()
  const t = translator('en')
  const modes = only ? [only] : (['light', 'dark'] as const)
  return (
    <div className="eg-modes" data-count={modes.length}>
      {modes.map((mode) => (
        <div key={mode} className="eg-mode" {...lookAttributes(look, mode)}>
          <p className="eg-mode-name">{t(`eng.ui.gallery.${mode}`)}</p>
          {children(`${label} · ${t(`eng.ui.gallery.${mode}`)}`)}
        </div>
      ))}
    </div>
  )
}

function Case({ title, children, phone }: { title: string; children: ReactNode; phone?: boolean }) {
  return (
    <figure className="eg-case" data-phone={phone || undefined}>
      <figcaption>{title}</figcaption>
      {children}
    </figure>
  )
}

function StageSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const common = { events: pilot.events, steps: pilot.steps, provenance: 'Recorded' as const, files: pilot.files, file: 'server.js' }
  return (
    <>
      <Case title={t('eng.ui.gallery.wide')}>
        <Modes only={only} label={t('eng.ui.gallery.wide')}>{(label) => <Stage label={label} {...common} views={VIEWS} lang="en" layout={WIDE} initialStep={1} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.phone')} phone>
        <Modes only={only} label={t('eng.ui.gallery.phone')}>{(label) => <Stage label={label} {...common} views={VIEWS} lang="en" layout="phone" initialStep={1} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.pseudo')}>
        <Modes only={only} label={t('eng.ui.gallery.pseudo')}>{(label) => <Stage label={label} {...common} views={VIEWS} lang="pseudo" layout={WIDE} initialStep={4} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <Stage label={label} {...common} views={VIEWS} lang="pseudo" layout="phone" initialStep={4} />}</Modes>
      </Case>
    </>
  )
}

function StatesSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const common = { provenance: 'Recorded' as const, files: pilot.files, file: 'server.js', lang: 'en', layout: WIDE }
  return (
    <>
      <Case title={t('eng.ui.gallery.empty')}>
        <Modes only={only} label={t('eng.ui.gallery.empty')}>{(label) => <Stage label={label} {...common} events={[]} steps={[]} views={['wire', 'server']} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.busy')}>
        <Modes only={only} label={t('eng.ui.gallery.busy')}>{(label) => <Stage label={label} {...common} events={busy.events} steps={busy.steps} views={['wire', 'server']} initialStep={1} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.blocked')}>
        <Modes only={only} label={t('eng.ui.gallery.blocked')}>{(label) => <Stage label={label} {...common} events={pilot.events} steps={pilot.steps} views={['wire', 'browser']} initialStep={7} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.error')}>
        <Modes only={only} label={t('eng.ui.gallery.error')}>{(label) => <Stage label={label} {...common} events={pilot.events} steps={pilot.steps} views={['server', 'code']} initialStep={8} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.busy')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.busy')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <Stage label={label} {...common} layout="phone" events={busy.events} steps={busy.steps} views={['server', 'wire']} initialStep={1} />}</Modes>
      </Case>
    </>
  )
}

function PartsSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  return (
    <Modes only={only} label={t('eng.ui.gallery.parts')}>
      {(label) => (
        // The table can scroll sideways on a phone, so its box takes focus and has a name.
        <div className="eg-parts-box" tabIndex={0} role="region" aria-label={label}>
        <table className="eg-parts">
          <thead>
            <tr>
              <td />
              {PART_LOADS.map((l) => (
                <th key={l} scope="col">
                  {t(`eng.ui.load.${l}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PART_KINDS.map((k) => (
              <tr key={k}>
                <th scope="row">{t(`eng.ui.part.${k}`)}</th>
                {PART_LOADS.map((l) => (
                  <td key={l}>
                    <PartIcon kind={k} load={l} size={84} title={t('eng.ui.part.label', { part: t(`eng.ui.part.${k}`), load: t(`eng.ui.load.${l}`) })} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </Modes>
  )
}

function DiagramsSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const built = useMemo(() => {
    const all = (lang: string, narrow: boolean) => Object.fromEntries(Object.entries(SAMPLES).map(([k, f]) => [k, f(translator(lang), narrow)]))
    return { en: all('en', false), enNarrow: all('en', true), pseudo: all('pseudo', false), pseudoNarrow: all('pseudo', true) }
  }, [])
  return (
    <>
      {DIAGRAM_KINDS.map((kind) => {
        const name = t(`eng.ui.diagram.kind.${kind}`)
        if (kind === 'sequence')
          return (
            <Case key={kind} title={name}>
              <Modes only={only} label={name}>{(label) => <Stage label={label} events={pilot.events} steps={pilot.steps} views={['wire']} provenance="Recorded" lang="en" layout={WIDE} initialStep={4} />}</Modes>
            </Case>
          )
        const last = built.en[kind].frames.length - 1
        return (
          <div key={kind} className="eg-section">
            <Case title={name}>
              <Modes only={only} label={name}>{(label) => <DiagramStage label={label} diagram={built.en[kind]} narrow={built.enNarrow[kind]} lang="en" initialStep={last} />}</Modes>
            </Case>
            <Case title={`${name} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
              <Modes only={only} label={`${name} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <DiagramStage label={label} diagram={built.pseudo[kind]} narrow={built.pseudoNarrow[kind]} lang="pseudo" initialStep={last} />}</Modes>
            </Case>
          </div>
        )
      })}
    </>
  )
}

export default function EngineeringGalleryPage() {
  const [params] = useSearchParams()
  const t = translator('en')
  const section = (SECTIONS as readonly string[]).includes(params.get('section') ?? '') ? (params.get('section') as Section) : 'stage'
  const m = params.get('mode')
  const only = m === 'light' || m === 'dark' ? m : null
  const names: Record<Section, string> = { stage: t('eng.ui.gallery.stage'), states: t('eng.ui.gallery.states'), parts: t('eng.ui.gallery.parts'), diagrams: t('eng.ui.gallery.diagrams') }
  return (
    <div className="eg">
      <PageHeader title={t('eng.ui.gallery.title')} subtitle={t('eng.ui.gallery.intro')} />
      <p className="eg-note">{t('eng.ui.gallery.approve')}</p>
      <nav className="eg-bar" aria-label={t('eng.ui.gallery.title')}>
        {SECTIONS.map((s) => (
          <Link key={s} to={`?section=${s}${only ? `&mode=${only}` : ''}`} aria-current={s === section ? 'page' : undefined}>
            {names[s]}
          </Link>
        ))}
      </nav>
      <section aria-label={names[section]} className="eg-section">
        {section === 'stage' && <StageSection only={only} />}
        {section === 'states' && <StatesSection only={only} />}
        {section === 'parts' && <PartsSection only={only} />}
        {section === 'diagrams' && <DiagramsSection only={only} />}
      </section>
    </div>
  )
}
