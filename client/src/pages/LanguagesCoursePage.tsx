import { pageLazy } from '@/lib/pageLazy'
import { PageLoading } from '@/components/page/Loading'
import { Suspense } from 'react'

/*
  The Programming Languages course (/learn/languages, docs/languages/README.md),
  drawn by learn-ink/InkLanguages.
*/

const Ink = pageLazy(() => import('./learn-ink/InkLanguages'), { withParent: true })

export default function LanguagesCoursePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}
