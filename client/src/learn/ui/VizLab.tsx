import { Suspense, useEffect, useState } from 'react'
import { LABS, type LabName } from '@/gate/notes/labs'
import '@/gate/notes/notes.css'
import { DSA_TOPICS } from '../content/dsa/syllabus'
import { allAlgorithms, registerAlgorithms } from '../engine/registry'
import { EXAMPLES } from '../engine/examples'
import { VizPlayer } from '../engine/VizPlayer'
import '../algorithms'
import { VizPlayer as SceneViz } from '@/viz/VizPlayer'
import type { VizSpec } from '@/viz/schema'
import '@/viz/viz.css'
import { VizScene } from '@/viz/VizScene'
import { buildFrames, pickLayout } from '@/viz/frames'
import { FigureByKind } from '@/motion/FigureByKind'
import type { FigureSpec } from '@/motion/figures'
import type { NetworkFigure } from '@/motion/network/view'
import { StringsFigure } from '@/motion/strings/StringsFigure'
import type { StringsSpec } from '@/motion/strings/spec'
import { PatternFigure } from '@/motion/regular/PatternFigure'
import type { PatternSpec } from '@/motion/regular/spec'
import { RegexFigure } from '@/motion/regex/RegexFigure'
import type { RegexSpec } from '@/motion/regex/spec'

// Automata figures (content/gate-notes/<subject>/machines/<name>.json).
const MACHINES = import.meta.glob('../../../../content/gate-notes/*/machines/*.json', { import: 'default' })

// Strings and languages (content/gate-notes/<subject>/strings/<name>.json).
const STRINGS = import.meta.glob('../../../../content/gate-notes/*/strings/*.json', { import: 'default' })

// Regular-or-not figures (content/gate-notes/<subject>/patterns/<name>.json).
const PATTERNS = import.meta.glob('../../../../content/gate-notes/*/patterns/*.json', { import: 'default' })
// Regular expression figures (content/gate-notes/<subject>/regex/<name>.json).
const REGEX = import.meta.glob('../../../../content/gate-notes/*/regex/*.json', { import: 'default' })

// Notes scenes (content/gate-notes/<subject>/viz/<name>.json), loaded only here.
const SCENES = import.meta.glob('../../../../content/gate-notes/*/viz/*.json', { import: 'default' })

/**
 * Development-only gallery of every animation (mounted at /viz-lab when
 * running `npm run dev`). No sign-in or server needed — handy for checking
 * an animation by eye or with a Playwright screenshot.
 *
 *   /viz-lab                      every topic's animations, grouped
 *   /viz-lab?topic=graph-basics   one topic
 *   /viz-lab?algo=ex-ll-reverse   one animation
 *   /viz-lab?scene=os             every notes scene of a subject
 *   /viz-lab?scene=os/fcfs-gantt  one notes scene
 *   /viz-lab?scene=os&frames=1    every frame of every scene, drawn at the
 *                                 lesson's real width (scripts/gate-notes/viz-audit.mjs reads it)
 *   …&frames=1&w=328              the same at another figure width (328: a 360 px phone),
 *                                 in the layout a lesson picks at that width
 *   /viz-lab?machine=toc          every automaton figure of a subject
 *   /viz-lab?machine=toc/contains one automaton figure
 *   /viz-lab?strings=toc          every strings figure of a subject
 *   /viz-lab?pattern=toc          every regular-or-not figure (…=toc/<name> for one)
 *   /viz-lab?regex=toc            every regular expression figure of a subject (or one, as above)
 */
export default function VizLab() {
  const q = new URLSearchParams(window.location.search)
  const scene = q.get('scene')
  if (scene && q.get('frames')) return <SceneFrames scene={scene} width={Number(q.get('w')) || 598} />
  const machine = q.get('machine')
  if (machine) return <MachineLab path={machine} />
  const strings = q.get('strings')
  if (strings) return <StringsLab path={strings} />
  const pattern = q.get('pattern')
  if (pattern) return <PatternLab path={pattern} />
  const regex = q.get('regex')
  if (regex) return <RegexLab path={regex} />
  if (scene) return <SceneLab scene={scene} />
  return <AlgoLab q={q} />
}

/** A figure file; a big scene of the networks course brings its acts, and an SQL figure its answers, as the notes build does. */
async function whole(key: string): Promise<FigureSpec> {
  const spec = (await MACHINES[key]()) as FigureSpec
  if (spec.kind === 'sql') {
    const [{ dataset }, { answerFigure }] = await Promise.all([import('@/sql/data'), import('@/sql/client')])
    const asked = spec.data ?? {}
    return { ...spec, data: { ...asked, ...(await answerFigure(asked, asked.db ? (await dataset(asked.db)).sql : '')) } }
  }
  if ((spec.kind !== 'network' && spec.kind !== 'database' && spec.kind !== 'computer' && spec.kind !== 'system') || !spec.acts) return spec
  const scenes = await Promise.all(spec.acts.map((a) => MACHINES[key.replace(/[^/]+$/, `${a}.json`)]?.()))
  return { ...spec, scenes: scenes.filter(Boolean) as NetworkFigure[] }
}

function MachineLab({ path }: { path: string }) {
  const [specs, setSpecs] = useState<[string, FigureSpec][]>([])
  useEffect(() => {
    const [subject, name] = path.split('/')
    const keys = Object.keys(MACHINES).filter((k) => k.includes(`/gate-notes/${subject}/machines/`) && (!name || name.split(',').some((n) => k.endsWith(`/${n}.json`))))
    Promise.all(keys.sort().map(async (k) => [k.split('/').pop()!.replace('.json', ''), await whole(k)] as [string, FigureSpec])).then(setSpecs)
  }, [path])
  return (
    <main className="mx-auto grid max-w-3xl gap-12 p-4">
      <h1 className="font-display text-2xl">Automata · {path}</h1>
      {specs.map(([name, spec]) => (
        <section key={name} data-machine={name} className="min-w-0">
          <h2 className="mb-3">{spec.title}</h2>
          <Suspense fallback={null}>
            <FigureByKind spec={spec} />
          </Suspense>
        </section>
      ))}
    </main>
  )
}

function StringsLab({ path }: { path: string }) {
  const [specs, setSpecs] = useState<[string, StringsSpec][]>([])
  useEffect(() => {
    const [subject, name] = path.split('/')
    const keys = Object.keys(STRINGS).filter((k) => k.includes(`/gate-notes/${subject}/strings/`) && (!name || name.split(',').some((n) => k.endsWith(`/${n}.json`))))
    Promise.all(keys.sort().map(async (k) => [k.split('/').pop()!.replace('.json', ''), (await STRINGS[k]()) as StringsSpec] as [string, StringsSpec])).then(setSpecs)
  }, [path])
  return (
    <main className="mx-auto grid max-w-3xl gap-12 p-4">
      <h1 className="font-display text-2xl">Strings · {path}</h1>
      {specs.map(([name, spec]) => (
        <section key={name} data-strings={name} className="min-w-0">
          <h2 className="mb-3">{spec.title}</h2>
          <StringsFigure spec={spec} />
        </section>
      ))}
    </main>
  )
}

function PatternLab({ path }: { path: string }) {
  const [specs, setSpecs] = useState<[string, PatternSpec][]>([])
  useEffect(() => {
    const [subject, name] = path.split('/')
    const keys = Object.keys(PATTERNS).filter((k) => k.includes(`/gate-notes/${subject}/patterns/`) && (!name || name.split(',').some((n) => k.endsWith(`/${n}.json`))))
    Promise.all(keys.sort().map(async (k) => [k.split('/').pop()!.replace('.json', ''), (await PATTERNS[k]()) as PatternSpec] as [string, PatternSpec])).then(setSpecs)
  }, [path])
  return (
    <main className="mx-auto grid max-w-3xl gap-12 p-4">
      <h1 className="font-display text-2xl">Regular or not · {path}</h1>
      {specs.map(([name, spec]) => (
        <section key={name} data-pattern={name} className="min-w-0">
          <h2 className="mb-3">{spec.title}</h2>
          <PatternFigure spec={spec} />
        </section>
      ))}
    </main>
  )
}

function RegexLab({ path }: { path: string }) {
  const [specs, setSpecs] = useState<[string, RegexSpec][]>([])
  useEffect(() => {
    const [subject, name] = path.split('/')
    const keys = Object.keys(REGEX).filter((k) => k.includes(`/gate-notes/${subject}/regex/`) && (!name || name.split(',').some((n) => k.endsWith(`/${n}.json`))))
    Promise.all(keys.sort().map(async (k) => [k.split('/').pop()!.replace('.json', ''), (await REGEX[k]()) as RegexSpec] as [string, RegexSpec])).then(setSpecs)
  }, [path])
  return (
    <main className="mx-auto grid max-w-3xl gap-12 p-4">
      <h1 className="font-display text-2xl">Regular expressions · {path}</h1>
      {specs.map(([name, spec]) => (
        <section key={name} data-machine={name} className="min-w-0">
          <h2 className="mb-3">{spec.title}</h2>
          <RegexFigure spec={spec} />
        </section>
      ))}
    </main>
  )
}

function SceneLab({ scene }: { scene: string }) {
  const [specs, setSpecs] = useState<[string, VizSpec][] | null>(null)
  useEffect(() => {
    const [subject, name] = scene.split('/')
    const keys = Object.keys(SCENES).filter((k) => k.includes(`/gate-notes/${subject}/viz/`) && (!name || k.endsWith(`/${name}.json`)))
    Promise.all(keys.sort().map(async (k) => [k.split('/').pop()!.replace('.json', ''), (await SCENES[k]()) as VizSpec] as [string, VizSpec])).then(setSpecs)
  }, [scene])
  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <h1 className="font-display text-2xl">Viz lab · {scene}</h1>
      {!specs && <p className="text-sm">Loading…</p>}
      {specs?.length === 0 && <p className="text-sm">No scenes.</p>}
      {specs?.map(([name, spec]) => (
        <section key={name} data-scene={name}>
          <p className="mb-2 font-mono text-xs">{name}</p>
          <SceneViz spec={spec} />
        </section>
      ))}
    </div>
  )
}

/** Every frame of every scene, side by side, at the width a lesson gives a scene (for the audit). */
function SceneFrames({ scene, width }: { scene: string; width: number }) {
  const [specs, setSpecs] = useState<[string, VizSpec][] | null>(null)
  useEffect(() => {
    const [subject, name] = scene.split('/')
    const names = name ? name.split(',') : null
    const keys = Object.keys(SCENES).filter((k) => k.includes(`/gate-notes/${subject}/viz/`) && (!names || names.some((n) => k.endsWith(`/${n}.json`))))
    Promise.all(keys.sort().map(async (k) => [k.split('/').pop()!.replace('.json', ''), (await SCENES[k]()) as VizSpec] as [string, VizSpec])).then(setSpecs)
  }, [scene])
  return (
    <div className="p-4" data-ready={specs ? 'yes' : undefined}>
      {specs?.map(([name, spec]) => {
        const layout = pickLayout(spec, width)
        const frames = buildFrames(spec, layout)
        return (
          <section key={name} data-scene={name} className="mb-6">
            <p className="font-mono text-xs">{name}</p>
            <div className="flex flex-wrap gap-3">
              {frames.map((f, k) => (
                <div key={k} data-frame={k} style={{ width }}>
                  <VizScene spec={spec} layout={layout} frame={f} frames={frames} titleId={`${name}-${k}-t`} descId={`${name}-${k}-d`} />
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function AlgoLab({ q }: { q: URLSearchParams }) {
  const topicId = q.get('topic')
  const algoId = q.get('algo')
  const labId = q.get('lab')
  const [, setTick] = useState(0)
  const [byTopic, setByTopic] = useState<Record<string, string[]>>({})

  useEffect(() => {
    registerAlgorithms(EXAMPLES)
    const groups: Record<string, string[]> = { examples: EXAMPLES.map((a) => a.id) }
    Promise.all(
      DSA_TOPICS.filter((t) => t.load && (!topicId || t.id === topicId)).map((t) =>
        t.load!().then((topic) => {
          registerAlgorithms(topic.algorithms)
          groups[t.id] = (topic.algorithms ?? []).map((a) => a.id)
        }),
      ),
    ).then(() => {
      setByTopic(groups)
      setTick((n) => n + 1)
    })
  }, [topicId])

  const all = new Map(allAlgorithms().map((a) => [a.id, a]))
  const ids = algoId ? [algoId] : topicId ? (byTopic[topicId] ?? []) : Object.values(byTopic).flat()

  if (labId) {
    const Lab = LABS[labId as LabName]
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
        <h1 className="font-display text-2xl">Viz lab · {labId}</h1>
        {Lab ? (
          <Suspense fallback={<p className="text-sm text-foreground-dim">Loading…</p>}>
            <Lab tab={(q.get('tab') ?? undefined) as never} />
          </Suspense>
        ) : (
          <p className="text-sm text-destructive">Unknown lab {labId}</p>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6">
      <h1 className="font-display text-2xl">Viz lab {topicId ? `· ${topicId}` : algoId ? `· ${algoId}` : ''}</h1>
      {ids.length === 0 && <p className="text-sm text-foreground-dim">Loading…</p>}
      {ids.map((id) => {
        const a = all.get(id)
        return a ? (
          <section key={id} id={id} data-algo={id}>
            <p className="mb-2 font-mono text-xs text-foreground-faint">{id}</p>
            <VizPlayer algo={a} />
          </section>
        ) : (
          <p key={id} className="text-sm text-destructive">
            Unknown animation {id}
          </p>
        )
      })}
    </div>
  )
}
