/*
  Courses (/courses): every subject, chapter and lesson. The page is
  pages/courses/InkCourses.tsx (docs/redesign/03-learn.md §C; premium polish in
  docs/redesign/polish/research/courses-index.md), loaded as its own chunk.
*/
import { lazy, Suspense } from 'react'
import { IndexTemplate } from '@/components/page/templates'

const InkCourses = lazy(() => import('./courses/InkCourses'))

export default function CoursesPage() {
  return (
    <Suspense fallback={<IndexTemplate.Skeleton />}>
      <InkCourses />
    </Suspense>
  )
}
