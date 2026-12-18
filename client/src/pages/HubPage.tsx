/*
  Home (/hub). Nexora Ink is the only look (phase 13b): the page is
  pages/home/InkHome.tsx, loaded as its own chunk with its skeleton.
*/
import { lazy, Suspense } from 'react'
import { HomeSkeleton } from './home/HomeSkeleton'

const InkHome = lazy(() => import('./home/InkHome'))

export default function HubPage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <InkHome />
    </Suspense>
  )
}
