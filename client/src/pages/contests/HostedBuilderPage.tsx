/** The contest builder (/contests/:id/edit) and /contests/new: one look (Nexora Ink, lane P-B): ./BuilderInk.tsx. */
import { pageLazy } from '@/lib/pageLazy'
import { PageLoading } from '@/components/page/Loading'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexTemplate } from '@/components/page/templates'

const Ink = pageLazy(() => import('./BuilderInk'), { withParent: true })

/** /contests/new: makes a draft and opens it in the builder. */
export function NewContestPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    api
      .post<{ id: number }>('/api/hosted', { title: 'Untitled contest' })
      .then((r) => navigate(`/contests/${r.id}/edit`, { replace: true }))
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Could not start a contest'))
  }, [navigate])
  return error ? (
    <IndexTemplate>
      <ErrorRow message={error} />
    </IndexTemplate>
  ) : (
    <IndexTemplate.Skeleton />
  )
}

export default function HostedBuilderPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Ink />
    </Suspense>
  )
}
