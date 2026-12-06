/*
  Development-only gallery of Nexora Motion lessons (mounted at /motion-lab
  under `npm run dev`; no sign-in or server needed).

    /motion-lab                    every lesson
    /motion-lab?l=bubble-sort      one lesson
    /motion-lab?l=...&step=4       open on a step (screenshots)
    /motion-lab?theme=light        force light mode
    /motion-lab?topic=linked-lists&algo=ll-reverse   a DSA lesson animation in its real player
*/
import { useEffect } from 'react'
import { LESSONS } from '@/motion/lessons'
import { MotionPlayer } from '@/motion/Player'
import { useTopic } from '@/learn/ui/useTopic'
import { getAlgorithm, allAlgorithms } from '@/learn/engine/registry'
import { VizPlayer } from '@/learn/engine/VizPlayer'
import '@/learn/algorithms'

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
  const q = new URLSearchParams(location.search)
  const only = q.get('l')
  const step = Number(q.get('step') ?? 0)
  const theme = q.get('theme')
  useEffect(() => {
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.mode = theme
  }, [theme])
  const list = LESSONS.filter((l) => !only || only.split(',').includes(l.id))
  const algo = q.get('algo')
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
