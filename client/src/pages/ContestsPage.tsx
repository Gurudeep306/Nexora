/** Contests: one look (Nexora Ink, lane P-B): ./contests/ContestsInk.tsx. */
import { lazy, Suspense } from 'react'

const Ink = lazy(() => import('./contests/ContestsInk'))

export default function ContestsPage() {
  return (
    <Suspense fallback={null}>
      <Ink />
    </Suspense>
  )
}
