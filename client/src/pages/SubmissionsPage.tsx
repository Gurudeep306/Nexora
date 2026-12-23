/** Submissions: one look (Nexora Ink, lane P-B): src/pages/submissions/SubmissionsInk.tsx. */
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'

const Ink = pageLazy(() => import('./submissions/SubmissionsInk'), { withParent: true })

export default function SubmissionsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}
