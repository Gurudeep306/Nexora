/* A stage's checkpoint, /learn/languages/checkpoint/<stage> (learn-ink/languages/parts.ts). */
import { useEffect, useState, type ComponentType } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { HOME } from './learn-ink/languages/slugs'
import { checkpointOf, loadCheckpointPage } from './learn-ink/languages/parts'

export default function LanguageCheckpointPage() {
  const { stage = '' } = useParams()
  const meta = checkpointOf(stage)
  const [View, setView] = useState<ComponentType<{ stage: string }> | null>(null)
  const [failed, setFailed] = useState(false)
  useCrumbs(meta ? [{ label: meta.title }] : null)
  useEffect(() => {
    if (!meta) return
    let live = true
    loadCheckpointPage().then(
      (m) => live && setView(() => m.default),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [meta])
  if (!meta) return <Navigate to={HOME} replace />
  if (failed) return <ErrorRow message="Couldn't open the checkpoint." onRetry={() => window.location.reload()} />
  return View ? <View key={stage} stage={stage} /> : <PageLoading label="Loading the checkpoint" />
}
