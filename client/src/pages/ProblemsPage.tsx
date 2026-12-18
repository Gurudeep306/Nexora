/** Problems: one look (Nexora Ink, lane P-B): src/pages/problems/ProblemsInk.tsx. */
import { lazy, Suspense } from 'react'
import { IndexTemplate } from '@/components/page/templates'

const ProblemsInk = lazy(() => import('./problems/ProblemsInk'))

export default function ProblemsPage() {
  return (
    <Suspense fallback={<IndexTemplate.Skeleton />}>
      <ProblemsInk />
    </Suspense>
  )
}
