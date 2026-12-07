/*
  A standalone entry for the private-mode page the server draws
  (src/authz/coming-soon.js): lessons from the animation library playing in
  turn under "Coming soon". It mounts into #nx-lesson and brings only the
  library and a few colour tokens matched to that page, not the app.
*/
import { createRoot } from 'react-dom/client'
import { LessonLoop } from '@/motion/LessonLoop'
import { binarySearch, bfs, listInsert } from '@/motion/lessons'
import { halfAdder, roundRobin } from '@/motion/lessons-subjects'
import './lesson-loop.css'

const el = document.getElementById('nx-lesson')
if (el) {
  // The page follows the system's light or dark; the library reads data-mode.
  const q = matchMedia('(prefers-color-scheme: dark)')
  const set = () => (document.documentElement.dataset.mode = q.matches ? 'dark' : 'light')
  set()
  q.addEventListener('change', set)
  createRoot(el).render(<LessonLoop makers={[binarySearch, roundRobin, listInsert, bfs, halfAdder]} maxWidth={560} />)
}
