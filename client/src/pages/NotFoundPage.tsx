/* An address no page knows. Nexora Ink is the only look (phase 13b): the page is system/NotFoundInk (with "report a broken link"). */
import { PageLoading } from '@/components/page/Loading'
import { lazy, Suspense } from 'react'

const NotFoundInk = lazy(() => import('@/pages/system/NotFoundInk'))

export default function NotFoundPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NotFoundInk />
    </Suspense>
  )
}
