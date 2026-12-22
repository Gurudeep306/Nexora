/* Explore (/explore): every feature in one place. Nexora Ink is the only look (phase 13b): the page is InkExplore. */
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'

const InkExplore = pageLazy(() => import('./InkExplore'), { withParent: true })

export default function ExplorePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <InkExplore />
    </Suspense>
  )
}
