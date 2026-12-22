/** Contest results (/contests/:id/results): one look (Nexora Ink, lane P-B): ./ResultsInk.tsx. */
import { pageLazy } from '@/lib/pageLazy'
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'

const Ink = pageLazy(() => import('./ResultsInk'), { withParent: true })

export default function HostedResultsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}
