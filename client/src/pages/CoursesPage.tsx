/*
  Courses (/courses): every subject, chapter and lesson. The page is
  pages/courses/InkCourses.tsx (docs/redesign/03-learn.md §C; premium polish in
  docs/redesign/polish/research/courses-index.md), loaded as its own chunk.
*/
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'
import { IndexTemplate } from '@/components/page/templates'

const InkCourses = pageLazy(() => import('./courses/InkCourses'), { withParent: true })

export default function CoursesPage() {
  return (
    <Suspense fallback={<IndexTemplate.Skeleton variant="course" />}>
      <InkCourses />
    </Suspense>
  )
}
