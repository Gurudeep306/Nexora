/*
  A subject's page (/courses/<id>, /courses/dsa) and a skill's page
  (/courses/<id>/skill/<node>). The page itself is pages/subject/InkSubject.tsx
  (docs/redesign/03-learn.md §D, §F; premium polish in
  docs/redesign/polish/research/subject-pages.md), loaded as its own chunk.
*/
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'
import { SubjectSkeleton } from './subject/SubjectSkeleton'

const InkSubject = pageLazy(() => import('./subject/InkSubject'), { withParent: true })

export default function SubjectPage() {
  return (
    <Suspense fallback={<SubjectSkeleton />}>
      <InkSubject />
    </Suspense>
  )
}
