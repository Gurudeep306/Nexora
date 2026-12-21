/** Problems: one look (Nexora Ink, lane P-B): src/pages/problems/ProblemsInk.tsx. */
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'
import { IndexTemplate } from '@/components/page/templates'

const ProblemsInk = pageLazy(() => import('./problems/ProblemsInk'), { withParent: true })

export default function ProblemsPage() {
  return (
    <Suspense fallback={<IndexTemplate.Skeleton />}>
      <ProblemsInk />
    </Suspense>
  )
}
