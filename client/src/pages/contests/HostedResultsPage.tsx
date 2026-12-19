/** Contest results (/contests/:id/results): one look (Nexora Ink, lane P-B): ./ResultsInk.tsx. */
import { lazy, Suspense } from 'react'

const Ink = lazy(() => import('./ResultsInk'))

export default function HostedResultsPage() {
  return (
    <Suspense fallback={null}>
      <Ink />
    </Suspense>
  )
}
