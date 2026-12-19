import { Suspense, lazy } from 'react'

/*
  The Programming Languages course (/learn/languages, docs/languages/README.md),
  drawn by learn-ink/InkLanguages.
*/

const Ink = lazy(() => import('./learn-ink/InkLanguages'))

export default function LanguagesCoursePage() {
  return (
    <Suspense fallback={null}>
      <Ink />
    </Suspense>
  )
}
