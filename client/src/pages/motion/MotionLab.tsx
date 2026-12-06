/*
  Development-only gallery of Nexora Motion lessons (mounted at /motion-lab
  under `npm run dev`; no sign-in or server needed).

    /motion-lab                    every lesson
    /motion-lab?l=bubble-sort      one lesson
    /motion-lab?l=...&step=4       open on a step (screenshots)
    /motion-lab?theme=light        force light mode
*/
import { useEffect } from 'react'
import { LESSONS } from '@/motion/lessons'
import { MotionPlayer } from '@/motion/Player'

export default function MotionLab() {
  const q = new URLSearchParams(location.search)
  const only = q.get('l')
  const step = Number(q.get('step') ?? 0)
  const theme = q.get('theme')
  useEffect(() => {
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.mode = theme
  }, [theme])
  const list = LESSONS.filter((l) => !only || only.split(',').includes(l.id))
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
