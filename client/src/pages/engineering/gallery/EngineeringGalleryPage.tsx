/*
  Nexora Engineering: the view gallery (P06, docs/engineering/phases/
  P06-views.md). Staff only. Every view, part and diagram of the course, in
  every state, drawn from recorded runs of the real engines
  (tests/fixtures/engineering/events, made by
  scripts/engineering/views-fixtures.mjs), in light and dark side by side, at
  phone width and in the pseudo-language. The owner approves the parts and
  the first diagram of each kind here (VISUALS.md §7.2, §7.5).

  P11 adds the Project map: the shop project read here by tree-sitter, its
  live path from a stored run (tests/fixtures/engineering/map/shop-run.json,
  made by scripts/engineering/map-fixture.mjs), "What breaks", the phone list
  and a public GitHub project.

  P40 adds "Be the system" (RolesSection.tsx): the learner plays the server,
  the balancer, the DNS server and the database's scheduler.

  P07 adds the Why chain, time travel, two worlds and the what-if knobs
  (docs/engineering/phases/P07-why-time.md); the knobs play the story again
  with the real engines in this page.

  Each section has its own address (?section=stage|states|parts|diagrams|why|time|worlds|knobs|map|roles|design|message|machine) so
  it can be reviewed and photographed on its own; ?mode=light|dark shows one
  mode only (the axe pass uses it).
*/
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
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
import { TwoWorlds } from '@/engineering/views/time/TwoWorlds'
import { KnobLab } from '@/engineering/views/knobs/KnobLab'
import { STORY_KNOBS } from '@/engineering/views/knobs/knobs'
import { machineStory, playMachine, playStory, type StoryRecord, type StoryRun } from '@/engineering/views/time/story'
import type { MachineAction } from '@/engineering/engines/machine/core/engine'
import { Sandbox } from '@/engineering/engines/sandbox/engine'
import pilotRun from '../../../../../tests/fixtures/engineering/events/pilot.json'
import busyRun from '../../../../../tests/fixtures/engineering/events/busy.json'
import noResendRun from '../../../../../tests/fixtures/engineering/events/pilot-no-resend.json'
import { dnsSteps, modelLookup, modelTiming, oneStepEach, visitEvents } from '@/engineering/engines/wire/core/visit'
import slowRun from '../../../../../tests/fixtures/engineering/events/pilot-slow.json'
import addressesRun from '../../../../../tests/fixtures/engineering/data/addresses.json'
import shopMapRun from '../../../../../tests/fixtures/engineering/map/shop-run.json'
import designRuns from '../../../../../tests/fixtures/engineering/design/runs.json'
import { LoadedDesign } from '@/engineering/views/design/LoadedDesign'
import { LoadedMap, RepoMap } from '@/engineering/views/map/LoadedMap'
import { ServerPlay, BalancerPlay, DnsPlay, SchedulerPlay } from './RolesSection'
import './gallery.css'

interface Run {
  files: Record<string, string>
  steps: { from: number; to: number }[]
  events: EngineEvent[]
  /** the record that plays it again (its files by name; the contents are in `files`) */
  record: Omit<StoryRecord, 'inputs'> & { inputs: { files: string[]; entry: string; host: string } }
}
const pilot = pilotRun as unknown as Run
const busy = busyRun as unknown as Run
const addresses = addressesRun as unknown as Run
const noResend = noResendRun as unknown as Run
const slow = slowRun as unknown as Run

/** A stored run's record with its files filled in, ready to play again. */
function recordOf(r: Run): StoryRecord {
  return { ...r.record, inputs: { ...r.record.inputs, files: r.files } } as StoryRecord
}
/** The fixture's second site: answers with no CORS headers, so the page's fetch to it is blocked. */
const api = async () => ({ status: 200, headers: [['Content-Type', 'application/json']] as [string, string][], body: new TextEncoder().encode('{"price":499}') })
/** Play a story here, with the real Browser model and the Sandbox (its code runs in a worker). */
const playHere = (record: StoryRecord): Promise<StoryRun> => playStory(record, { sandbox: (o) => Sandbox.app(o), sites: { 'api.example': api } })
/** The reload question and the error, by what they are (the fixture can be recorded again). */
const seqOf = (r: Run, kind: string) => r.events.find((e) => e.kind === kind)?.seq ?? 0
const stepOfSeq = (r: Run, seq: number) => Math.max(0, r.steps.findIndex((s) => seq >= s.from && seq <= s.to))
const VIEWS: ViewId[] = ['browser', 'wire', 'server', 'code']
const SECTIONS = ['stage', 'states', 'parts', 'diagrams', 'why', 'time', 'worlds', 'knobs', 'map', 'roles', 'design', 'message', 'data', 'visit', 'machine'] as const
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

/** The message view: a form POST and its answer, the request picker, a phone, the pseudo-language, and no request yet. */
function MessageSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const common = { provenance: 'Recorded' as const, files: pilot.files, file: 'server.js', events: pilot.events, steps: pilot.steps }
  return (
    <>
      <Case title={t('eng.ui.gallery.wide')}>
        <Modes only={only} label={t('eng.ui.gallery.wide')}>{(label) => <Stage label={label} {...common} views={['message', 'wire']} lang="en" layout={WIDE} initialStep={1} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.phone')} phone>
        <Modes only={only} label={t('eng.ui.gallery.phone')}>{(label) => <Stage label={label} {...common} views={['message', 'wire']} lang="en" layout="phone" initialStep={1} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <Stage label={label} {...common} views={['message', 'wire']} lang="pseudo" layout="phone" initialStep={4} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.empty')}>
        <Modes only={only} label={t('eng.ui.gallery.empty')}>{(label) => <Stage label={label} {...common} events={[]} steps={[]} views={['message']} lang="en" layout={WIDE} />}</Modes>
      </Case>
    </>
  )
}

/** A visit hop by hop and the lab's lookup on the Wire (lane A's ask 4, lesson 00-01): the Model replays, the same every time. */
function VisitSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const first = visitEvents(modelTiming(), 'nexoraguru.in', 40)
  const again = visitEvents(modelTiming({ reused: true, cachedDns: true }), 'nexoraguru.in')
  const look = modelLookup('nexoraguru.in')
  return (
    <>
      <Case title={t('eng.ui.gallery.wide')}>
        <Modes only={only} label={t('eng.ui.gallery.wide')}>{(label) => <Stage label={label} provenance="Model" events={first} steps={oneStepEach(first)} views={['wire']} lang="en" layout={WIDE} initialStep={3} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.phone')} phone>
        <Modes only={only} label={t('eng.ui.gallery.phone')}>{(label) => <Stage label={label} provenance="Model" events={again} steps={oneStepEach(again)} views={['wire']} lang="en" layout="phone" initialStep={4} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <Stage label={label} provenance="Model" events={look} steps={dnsSteps(look)} views={['wire']} lang="pseudo" layout="phone" initialStep={3} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.wide')} · ${t('eng.ui.wire.lab')}`}>
        <Modes only={only} label={`${t('eng.ui.gallery.wide')} · ${t('eng.ui.wire.lab')}`}>{(label) => <Stage label={label} provenance="Model" events={look} steps={dnsSteps(look)} views={['wire']} lang="en" layout={WIDE} initialStep={2} />}</Modes>
      </Case>
    </>
  )
}

/** The Data view (lane A's ask 3): what the server's stores hold after each step. */
function DataSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const common = { provenance: 'Recorded' as const, files: pilot.files, file: 'server.js', events: addresses.events, steps: addresses.steps }
  return (
    <>
      <Case title={t('eng.ui.gallery.wide')}>
        <Modes only={only} label={t('eng.ui.gallery.wide')}>{(label) => <Stage label={label} {...common} views={['data', 'server']} lang="en" layout={WIDE} initialStep={2} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.phone')} phone>
        <Modes only={only} label={t('eng.ui.gallery.phone')}>{(label) => <Stage label={label} {...common} views={['data', 'server']} lang="en" layout="phone" initialStep={1} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <Stage label={label} {...common} views={['data']} lang="pseudo" layout="phone" initialStep={4} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.empty')}>
        <Modes only={only} label={t('eng.ui.gallery.empty')}>{(label) => <Stage label={label} {...common} events={[]} steps={[]} views={['data']} lang="en" layout={WIDE} />}</Modes>
      </Case>
    </>
  )
}

/** The toy machine of Module 15 (P42): the sum of 3, 2, 1 one instruction at a time, an overflow, and a name as bytes. */
const MACHINE_SUM = ['load 13', 'add 14', 'store 13', 'load 14', 'subtract 15', 'store 14', 'ifzero 8', 'jump 0', 'load 13', 'print', 'stop', 0, 0, 0, 3, 1]
function useMachine(cells: (number | string)[], actions: MachineAction[]): StoryRun | null {
  const [run, setRun] = useState<StoryRun | null>(null)
  const key = JSON.stringify([cells, actions])
  useEffect(() => {
    let live = true
    const [c, a] = JSON.parse(key) as [(number | string)[], MachineAction[]]
    void playMachine(machineStory(c, a)).then((r) => live && setRun(r))
    return () => {
      live = false
    }
  }, [key])
  return run
}

function MachineSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const sum = useMachine(MACHINE_SUM, Array.from({ length: 30 }, () => ({ type: 'step' as const })))
  const bytes = useMachine([], [{ type: 'encode', text: 'Asha', cell: 0 }, { type: 'encode', text: 'आशा', cell: 0 }, { type: 'set', cell: 15, value: 300 }])
  if (!sum || !bytes) return <p role="status">{t('eng.ui.stage.playing')}</p>
  return (
    <>
      <Case title={t('eng.ui.gallery.wide')}>
        <Modes only={only} label={t('eng.ui.gallery.wide')}>{(label) => <Stage label={label} events={sum.events} steps={sum.steps} views={['machine', 'bytes']} provenance="Model" lang="en" layout={WIDE} initialStep={3} />}</Modes>
      </Case>
      <Case title={t('eng.ui.gallery.phone')} phone>
        <Modes only={only} label={t('eng.ui.gallery.phone')}>{(label) => <Stage label={label} events={sum.events} steps={sum.steps} views={['machine', 'bytes']} provenance="Model" lang="en" layout="phone" initialStep={sum.steps.length - 1} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.view.bytes')} · ${t('eng.ui.gallery.wide')}`}>
        <Modes only={only} label={`${t('eng.ui.view.bytes')} · ${t('eng.ui.gallery.wide')}`}>{(label) => <Stage label={label} events={bytes.events} steps={bytes.steps} views={['bytes', 'machine']} provenance="Model" lang="en" layout={WIDE} initialStep={2} />}</Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>{(label) => <Stage label={label} events={bytes.events} steps={bytes.steps} views={['bytes', 'machine']} provenance="Model" lang="pseudo" layout="phone" initialStep={3} />}</Modes>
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

function WhySection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const ask = seqOf(pilot, 'reload.confirm')
  const thrown = seqOf(pilot, 'error.thrown')
  const common = { events: pilot.events, steps: pilot.steps, provenance: 'Recorded' as const, files: pilot.files, file: 'server.js', views: VIEWS }
  return (
    <>
      <p className="eg-note">{t('eng.ui.gallery.why-intro')}</p>
      <Case title={t('eng.ui.gallery.why')}>
        <Modes only={only} label={t('eng.ui.gallery.why')}>
          {(label) => <Stage label={label} {...common} lang="en" layout={WIDE} initialStep={stepOfSeq(pilot, ask)} initialSelected={ask} initialWhy />}
        </Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.why')} · ${t('eng.ui.gallery.error')}`}>
        <Modes only={only} label={`${t('eng.ui.gallery.why')} · ${t('eng.ui.gallery.error')}`}>
          {(label) => <Stage label={label} {...common} lang="en" layout={WIDE} initialStep={stepOfSeq(pilot, thrown)} initialSelected={thrown} initialWhy />}
        </Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.why')} · ${t('eng.ui.gallery.pseudo')}`}>
        <Modes only={only} label={`${t('eng.ui.gallery.why')} · ${t('eng.ui.gallery.pseudo')}`}>
          {(label) => <Stage label={label} {...common} lang="pseudo" layout={WIDE} initialStep={stepOfSeq(pilot, thrown)} initialSelected={thrown} initialWhy />}
        </Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.why')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.why')} · ${t('eng.ui.gallery.phone')}`}>
          {(label) => <Stage label={label} {...common} lang="en" layout="phone" initialStep={stepOfSeq(pilot, ask)} initialSelected={ask} />}
        </Modes>
      </Case>
    </>
  )
}

function TimeSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  return (
    <>
      <Case title={t('eng.ui.gallery.time')}>
        <Modes only={only} label={t('eng.ui.gallery.time')}>
          {(label) => <Stage label={label} events={slow.events} steps={slow.steps} views={['wire', 'browser']} provenance="Recorded" lang="en" layout={WIDE} initialStep={4} />}
        </Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.time')} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.time')} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>
          {(label) => <Stage label={label} events={pilot.events} steps={pilot.steps} views={['wire', 'browser']} provenance="Recorded" lang="pseudo" layout="phone" initialStep={4} />}
        </Modes>
      </Case>
    </>
  )
}

function WorldsSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const pt = translator('pseudo')
  const resend = t('eng.ui.gallery.worlds-resend')
  const slower = t('eng.ui.gallery.worlds-slow')
  return (
    <>
      <Case title={resend}>
        <Modes only={only} label={resend}>
          {(label) => <TwoWorlds label={label} a={pilot} b={noResend} labelA={t('eng.ui.browser.resend')} labelB={t('eng.ui.browser.cancel')} view="wire" lang="en" />}
        </Modes>
      </Case>
      <Case title={slower}>
        <Modes only={only} label={slower}>
          {(label) => <TwoWorlds label={label} a={pilot} b={slow} labelA={t('eng.ui.time.at', { ms: 20 })} labelB={t('eng.ui.time.at', { ms: 300 })} view="browser" lang="en" />}
        </Modes>
      </Case>
      <Case title={`${resend} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${resend} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>
          {(label) => <TwoWorlds label={label} a={pilot} b={noResend} labelA={pt('eng.ui.browser.resend')} labelB={pt('eng.ui.browser.cancel')} view="wire" lang="pseudo" />}
        </Modes>
      </Case>
    </>
  )
}

function KnobsSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const record = useMemo(() => recordOf(pilot), [])
  return (
    <>
      <Case title={t('eng.ui.gallery.knobs')}>
        <Modes only={only} label={t('eng.ui.gallery.knobs')}>
          {(label) => <KnobLab label={label} record={record} first={pilot} knobs={STORY_KNOBS} run={playHere} views={['wire', 'browser']} compareView="wire" lang="en" layout={WIDE} initialStep={1} />}
        </Modes>
      </Case>
      <Case title={`${t('eng.ui.gallery.knobs')} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`} phone>
        <Modes only={only} label={`${t('eng.ui.gallery.knobs')} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`}>
          {(label) => <KnobLab label={label} record={record} first={pilot} knobs={STORY_KNOBS} run={playHere} views={['wire', 'browser']} compareView="wire" lang="pseudo" layout="phone" initialStep={1} />}
        </Modes>
      </Case>
    </>
  )
}

const shopMap = shopMapRun as unknown as { files: Record<string, string>; events: EngineEvent[] }

function MapSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const flow = t('eng.ui.gallery.map-flow')
  const impact = t('eng.ui.gallery.map-impact')
  const phone = `${t('eng.ui.gallery.map')} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`
  const repo = t('eng.ui.map.repo.title')
  return (
    <>
      <Case title={flow}>
        <Modes only={only} label={flow}>{(label) => <LoadedMap label={label} files={shopMap.files} events={shopMap.events} lang="en" layout={WIDE} initialStep={5} initialFile="services/orders.js" />}</Modes>
      </Case>
      <Case title={impact}>
        <Modes only={only} label={impact}>{(label) => <LoadedMap label={label} files={shopMap.files} events={shopMap.events} lang="en" layout={WIDE} initialFile="lib/money.js" initialImpact />}</Modes>
      </Case>
      <Case title={phone} phone>
        <Modes only={only} label={phone}>{(label) => <LoadedMap label={label} files={shopMap.files} events={shopMap.events} lang="pseudo" layout="phone" initialFile="routes/orders.js" initialImpact />}</Modes>
      </Case>
      <Case title={repo}>
        <Modes only={only} label={repo}>{(label) => <RepoMap label={label} lang="en" layout={WIDE} />}</Modes>
      </Case>
    </>
  )
}

type DesignRun = { files: Record<string, string>; events: EngineEvent[]; steps: { from: number; to: number }[] }
const design = designRuns as unknown as { parking: DesignRun; race: DesignRun; change: { before: Record<string, string>; after: Record<string, string> }; changeSplit: { before: Record<string, string>; after: Record<string, string> }; smells: Record<string, string> }

/** The code design view (P44): checks, the run alive, the race on two threads, and a change request on two designs. */
function DesignSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const checks = t('eng.ui.gallery.design-checks')
  const running = t('eng.ui.gallery.design-running')
  const race = t('eng.ui.gallery.design-race')
  const tangled = t('eng.ui.gallery.design-change-tangled')
  const split = t('eng.ui.gallery.design-change-split')
  const phone = `${running} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`
  return (
    <>
      <Case title={checks}>
        <Modes only={only} label={checks}>{(label) => <LoadedDesign label={label} files={design.smells} lang="en" layout={WIDE ? 'wide' : undefined} initialFinding={0} />}</Modes>
      </Case>
      <Case title={running}>
        <Modes only={only} label={running}>{(label) => <LoadedDesign label={label} files={design.parking.files} events={design.parking.events} steps={design.parking.steps} lang="en" layout={WIDE ? 'wide' : undefined} initialMode="running" />}</Modes>
      </Case>
      <Case title={race}>
        <Modes only={only} label={race}>{(label) => <Stage label={label} events={design.race.events} steps={design.race.steps} views={['sequence', 'design']} provenance="Live" lang="en" files={design.race.files} layout={WIDE} initialStep={design.race.steps.length - 1} />}</Modes>
      </Case>
      <Case title={tangled}>
        <Modes only={only} label={tangled}>{(label) => <LoadedDesign label={label} files={design.change.after} change={design.change} lang="en" layout={WIDE ? 'wide' : undefined} initialMode="change" />}</Modes>
      </Case>
      <Case title={split}>
        <Modes only={only} label={split}>{(label) => <LoadedDesign label={label} files={design.changeSplit.after} change={design.changeSplit} lang="en" layout={WIDE ? 'wide' : undefined} initialMode="change" />}</Modes>
      </Case>
      <Case title={phone} phone>
        <Modes only={only} label={phone}>{(label) => <LoadedDesign label={label} files={design.parking.files} events={design.parking.events} steps={design.parking.steps} lang="pseudo" layout="phone" initialMode="running" />}</Modes>
      </Case>
    </>
  )
}

function RolesSection({ only }: { only: 'light' | 'dark' | null }) {
  const t = translator('en')
  const server = t('eng.ui.gallery.role-server')
  const phone = `${server} · ${t('eng.ui.gallery.pseudo')} · ${t('eng.ui.gallery.phone')}`
  const lb = t('eng.ui.gallery.role-lb')
  const dns = t('eng.ui.gallery.role-dns')
  const db = t('eng.ui.gallery.role-db')
  return (
    <>
      <Case title={server}>
        <Modes only={only} label={server}>{(label) => <ServerPlay label={label} lang="en" layout={WIDE} />}</Modes>
      </Case>
      <Case title={phone} phone>
        <Modes only={only} label={phone}>{(label) => <ServerPlay label={label} lang="pseudo" layout="phone" />}</Modes>
      </Case>
      <Case title={lb}>
        <Modes only={only} label={lb}>{() => <BalancerPlay lang="en" />}</Modes>
      </Case>
      <Case title={dns}>
        <Modes only={only} label={dns}>{() => <DnsPlay lang="en" />}</Modes>
      </Case>
      <Case title={db}>
        <Modes only={only} label={db}>{() => <SchedulerPlay lang="en" />}</Modes>
      </Case>
    </>
  )
}

export default function EngineeringGalleryPage() {
  const [params] = useSearchParams()
  const t = translator('en')
  const section = (SECTIONS as readonly string[]).includes(params.get('section') ?? '') ? (params.get('section') as Section) : 'stage'
  const m = params.get('mode')
  const only = m === 'light' || m === 'dark' ? m : null
  const names: Record<Section, string> = {
    stage: t('eng.ui.gallery.stage'),
    states: t('eng.ui.gallery.states'),
    parts: t('eng.ui.gallery.parts'),
    diagrams: t('eng.ui.gallery.diagrams'),
    why: t('eng.ui.gallery.why'),
    time: t('eng.ui.gallery.time'),
    worlds: t('eng.ui.gallery.worlds'),
    knobs: t('eng.ui.gallery.knobs'),
    map: t('eng.ui.gallery.map'),
    roles: t('eng.ui.gallery.roles'),
    design: t('eng.ui.gallery.design'),
    message: t('eng.ui.gallery.message'),
    visit: t('eng.ui.gallery.visit'),
    data: t('eng.ui.gallery.data'),
    machine: t('eng.ui.gallery.machine'),
  }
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
        {section === 'why' && <WhySection only={only} />}
        {section === 'time' && <TimeSection only={only} />}
        {section === 'worlds' && <WorldsSection only={only} />}
        {section === 'knobs' && <KnobsSection only={only} />}
        {section === 'map' && <MapSection only={only} />}
        {section === 'roles' && <RolesSection only={only} />}
        {section === 'message' && <MessageSection only={only} />}
        {section === 'visit' && <VisitSection only={only} />}
        {section === 'data' && <DataSection only={only} />}
        {section === 'design' && <DesignSection only={only} />}
        {section === 'machine' && <MachineSection only={only} />}
      </section>
    </div>
  )
}
