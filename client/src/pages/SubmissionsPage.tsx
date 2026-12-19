/** Submissions: one look (Nexora Ink, lane P-B): src/pages/submissions/SubmissionsInk.tsx. */
import { lazy, Suspense } from 'react'

const Ink = lazy(() => import('./submissions/SubmissionsInk'))

export default function SubmissionsPage() {
  return (
    <Suspense fallback={null}>
      <Ink />
    </Suspense>
  )
}
