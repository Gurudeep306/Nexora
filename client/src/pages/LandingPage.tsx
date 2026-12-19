/*
  The public front page (/). Signed-in members go to Home unless they open
  "/?preview"; a GitHub or Google sign-in that returns here goes on to /auth to
  finish. Nexora Ink is the only look (phase 13b): the page is
  pages/landing/LandingInk.tsx, loaded as its own chunk.
*/
import { lazy, Suspense } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { OAUTH_KEY, useAuth } from '@/context/AuthContext'

const LandingInk = lazy(() => import('@/pages/landing/LandingInk'))

export default function LandingPage() {
  const { user, loading, oauthPending } = useAuth()
  const [params] = useSearchParams()
  const preview = params.has('preview')

  if (!loading && user && !preview) return <Navigate to="/hub" replace />
  let oauthReturn = false
  try {
    oauthReturn = !!sessionStorage.getItem(OAUTH_KEY)
  } catch {
    /* storage blocked */
  }
  if (!preview && (oauthPending || oauthReturn)) return <Navigate to="/auth" replace />
  return (
    <Suspense fallback={null}>
      <LandingInk />
    </Suspense>
  )
}
