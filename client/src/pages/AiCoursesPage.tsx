import { pageLazy } from '@/lib/pageLazy'
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'

/*
  The AI courses (/learn/ai-courses and /learn/ai-courses/<course>): the
  course list and each course's chapters, drawn by learn-ink/InkAiCourses.
*/

const Ink = pageLazy(() => import('./learn-ink/InkAiCourses'), { withParent: true })

export default function AiCoursesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}
