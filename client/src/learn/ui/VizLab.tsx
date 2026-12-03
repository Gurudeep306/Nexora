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
 */
export default function VizLab() {
  const q = new URLSearchParams(window.location.search)
  const scene = q.get('scene')
  if (scene) return <SceneLab scene={scene} />
  return <AlgoLab q={q} />
}

function SceneLab({ scene }: { scene: string }) {
  const [specs, setSpecs] = useState<[string, VizSpec][] | null>(null)
  const [clean, setClean] = useState(false)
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
          <SceneViz spec={spec} cleanLines={clean} onCleanLines={setClean} />
        </section>
      ))}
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
