/*
  Home (/hub). Nexora Ink is the only look (phase 13b): the page is
  pages/home/InkHome.tsx, loaded as its own chunk with its skeleton.
*/
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'
import { HomeSkeleton } from './home/HomeSkeleton'

const InkHome = pageLazy(() => import('./home/InkHome'), { withParent: true })

export default function HubPage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <InkHome />
    </Suspense>
  )
}
