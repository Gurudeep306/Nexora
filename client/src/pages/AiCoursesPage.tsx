import { Suspense, lazy } from 'react'

/*
  The AI courses (/learn/ai-courses and /learn/ai-courses/<course>): the
  course list and each course's chapters, drawn by learn-ink/InkAiCourses.
*/

const Ink = lazy(() => import('./learn-ink/InkAiCourses'))

export default function AiCoursesPage() {
  return (
    <Suspense fallback={null}>
      <Ink />
    </Suspense>
  )
}
