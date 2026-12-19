/* Welcome (/welcome): a new member's first steps. Nexora Ink is the only look (phase 13b): the page is welcome/InkWelcome. */
import { lazy, Suspense } from 'react'

const InkWelcome = lazy(() => import('./welcome/InkWelcome'))

export default function WelcomePage() {
  return (
    <Suspense fallback={null}>
      <InkWelcome />
    </Suspense>
  )
}
