/** Community (/social): one look (Nexora Ink, lane P-B): ./social/SocialPageInk.tsx. */
import { lazy, Suspense } from 'react'

const SocialPageInk = lazy(() => import('@/pages/social/SocialPageInk'))

export default function SocialRoute() {
  return (
    <Suspense fallback={null}>
      <SocialPageInk />
    </Suspense>
  )
}
