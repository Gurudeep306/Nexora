/** Workshop and its problem editor: one look (Nexora Ink, lane P-B): ./workshop/. */
import { lazy, Suspense } from 'react'

const Ink = lazy(() => import('./workshop/WorkshopInk'))
const InkEditor = lazy(() => import('./workshop/WorkshopEditorInk'))

export default function WorkshopPage() {
  return (
    <Suspense fallback={null}>
      <Ink />
    </Suspense>
  )
}

/** /workshop/:id: the problem editor. */
export function WorkshopEditorPage() {
  return (
    <Suspense fallback={null}>
      <InkEditor />
    </Suspense>
  )
}
