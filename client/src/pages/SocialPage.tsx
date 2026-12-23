/** Community (/social): one look (Nexora Ink, lane P-B): ./social/SocialPageInk.tsx. */
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'

const SocialPageInk = pageLazy(() => import('@/pages/social/SocialPageInk'), { withParent: true })

export default function SocialRoute() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SocialPageInk />
    </Suspense>
  )
}
