/* Explore (/explore): every feature in one place. Nexora Ink is the only look (phase 13b): the page is InkExplore. */
import { lazy, Suspense } from 'react'

const InkExplore = lazy(() => import('./InkExplore'))

export default function ExplorePage() {
  return (
    <Suspense fallback={null}>
      <InkExplore />
    </Suspense>
  )
}
