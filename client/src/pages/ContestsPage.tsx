/** Contests: one look (Nexora Ink, lane P-B): ./contests/ContestsInk.tsx. */
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'

const Ink = pageLazy(() => import('./contests/ContestsInk'), { withParent: true })

export default function ContestsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}
