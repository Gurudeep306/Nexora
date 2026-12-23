/** Workshop and its problem editor: one look (Nexora Ink, lane P-B): ./workshop/. */
import { PageLoading } from '@/components/page/Loading'
import { lazy, Suspense } from 'react'

const Ink = lazy(() => import('./workshop/WorkshopInk'))
const InkEditor = lazy(() => import('./workshop/WorkshopEditorInk'))

export default function WorkshopPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}

/** /workshop/:id: the problem editor. */
export function WorkshopEditorPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <InkEditor />
    </Suspense>
  )
}
