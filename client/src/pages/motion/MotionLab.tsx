/*
  The gallery of Nexora Motion lessons at /motion-lab: in development with no
  sign-in or server, and on the live site for staff (owner, 2026-12-17;
  App.tsx MotionLabRoute). Under Nexora Ink it is the grammar lab
  (MotionLabInk.tsx); the query forms below still open single figures for
  screenshots.

    /motion-lab                    every lesson
    /motion-lab?l=bubble-sort      one lesson
    /motion-lab?l=...&step=4       open on a step (screenshots)
    /motion-lab?theme=light        force light mode
    /motion-lab?topic=linked-lists&algo=ll-reverse   a DSA lesson animation in its real player
*/
import { useEffect } from 'react'
import { useInk } from '@/lib/ink'
import MotionLabInk from './MotionLabInk'
import { LESSONS } from '@/motion/lessons'
import { MotionPlayer } from '@/motion/Player'
import { useTopic } from '@/learn/ui/useTopic'
import { getAlgorithm, allAlgorithms } from '@/learn/engine/registry'
import { VizPlayer } from '@/learn/engine/VizPlayer'
import '@/learn/algorithms'
import { useEffect as useEff, useState } from 'react'
import { GateSolution } from '@/gate/solution/GateSolution'
import type { GateQuestion } from '@/gate/types'
import { VizPlayer as SceneViz } from '@/viz/VizPlayer'
import type { VizSpec } from '@/viz/schema'

/** A notes scene from content/gate-notes/<subject>/viz (screenshots serve /lab-viz/<subject>/<name>.json from disk). */
function NotesLab({ path }: { path: string }) {
  const [spec, setSpec] = useState<VizSpec | null>(null)
  useEff(() => {
    void fetch(`/lab-viz/${path}.json`)
      .then((r) => r.json())
      .then(setSpec)
  }, [path])
  if (!spec) return <p>Loading {path}…</p>
  return <SceneViz spec={spec} />
}

/** A GATE solution from src/gate/solutions (screenshots serve /lab-gate/<paper>.json from disk). */
function GateLab({ qid }: { qid: string }) {
  const paper = qid.replace(/-(cs|b|a|ii|i)-.*$/, '').replace(/-(a|b|ii-b|i-b|ii-a|i-a)$/, '')
  const [sol, setSol] = useState<unknown>(null)
  useEff(() => {
    void fetch(`/lab-gate/${paper}.json`)
      .then((r) => r.json())
      .then((j) => setSol(j.solutions?.[qid] ?? null))
  }, [paper, qid])
  if (!sol) return <p>Loading {qid}…</p>
  const q = { id: qid, type: 'NAT', answer: '', options: [], marks: 1 } as unknown as GateQuestion
  const state = { data: { format: 'v2', solution: sol }, loading: false, error: null, refetch: () => {} } as never
  return <GateSolution q={q} state={state} />
}

function TraceLab({ topic, algo }: { topic: string; algo: string }) {
  const { topic: t } = useTopic(topic)
  const ids = algo === 'all' ? allAlgorithms().map((a) => a.id) : algo.split(',')
  if (!t && topic !== 'none') return <p>Loading…</p>
  return (
    <>
      {ids.map((id) => {
        const a = getAlgorithm(id)
        return a ? (
          <div key={id} data-lesson={id}>
            <VizPlayer algo={a} />
          </div>
        ) : (
          <p key={id}>No animation “{id}”.</p>
        )
      })}
    </>
  )
}

export default function MotionLab() {
  const ink = useInk()
  const q = new URLSearchParams(location.search)
  const only = q.get('l')
  const step = Number(q.get('step') ?? 0)
  const theme = q.get('theme')
  useEffect(() => {
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.mode = theme
  }, [theme])
  const list = LESSONS.filter((l) => !only || only.split(',').includes(l.id))
  const viz = q.get('viz')
  if (viz)
    return (
      <main style={{ minHeight: '100vh', background: 'var(--color-bg-app)', padding: 'clamp(12px, 3vw, 32px)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }} data-ready="yes">
          <NotesLab path={viz} />
        </div>
      </main>
    )
  const gate = q.get('gate')
  if (gate)
    return (
      <main style={{ minHeight: '100vh', background: 'var(--color-bg-app)', padding: 'clamp(12px, 3vw, 32px)' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }} data-ready="yes">
          <GateLab qid={gate} />
        </div>
      </main>
    )
  const algo = q.get('algo')
  if (ink && !algo && !only) return <MotionLabInk />
  if (algo)
    return (
      <main style={{ minHeight: '100vh', background: 'var(--color-bg-app)', padding: 'clamp(12px, 3vw, 32px)' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gap: 28 }} data-ready="yes">
          <TraceLab topic={q.get('topic') ?? 'none'} algo={algo} />
        </div>
      </main>
    )
  return (
    <main style={{ minHeight: '100vh', background: 'var(--color-bg-app)', padding: 'clamp(12px, 3vw, 32px)' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto', display: 'grid', gap: 28 }} data-ready="yes">
        {list.map((l) => (
          <div key={l.id} data-lesson={l.id}>
            <MotionPlayer maker={l} start={step} />
          </div>
        ))}
      </div>
    </main>
  )
}
