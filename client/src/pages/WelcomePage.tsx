/* Welcome (/welcome): a new member's first steps. Nexora Ink is the only look (phase 13b): the page is welcome/InkWelcome. */
import { BootScreen } from '@/components/page/BootScreen'
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'

const InkWelcome = pageLazy(() => import('./welcome/InkWelcome'), { withParent: true })

export default function WelcomePage() {
  return (
    <Suspense fallback={<BootScreen />}>
      <InkWelcome />
    </Suspense>
  )
}
