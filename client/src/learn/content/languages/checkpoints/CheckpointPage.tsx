/*
  A stage's checkpoint, /learn/languages/checkpoint/<stage> (docs/languages/PLAN.md
  §10; research: docs/redesign/polish/research/languages-checkpoints.md). Two
  views of one page: Build it, a useful program in four judged steps, and
  Prove it (?part=prove), ten mixed questions and two programs without hints.
*/
import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { PlLangMenu } from '../../../ui/PlLangPicker'
import '../../../ui/pl/pl-ink.css'
import { usePlLang } from '../langs'
import { BuildIt } from './BuildIt'
import { ProveIt } from './ProveIt'
import { checkpointLangs, loadCheckPack, loadCheckpoint } from './load'
import type { Checkpoint, CheckPack } from './shape'
import { useCheckpoint } from './progress'
import './checkpoint.css'

export default function CheckpointPage({ stage }: { stage: string }) {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const prove = params.get('part') === 'prove'
  const langs = checkpointLangs(stage)
  const chosen = usePlLang()
  const lang = langs.includes(chosen) ? chosen : langs[0]
  const [shared, setShared] = useState<Checkpoint | null>(null)
  // The language on screen stays until the next one has arrived.
  const [pack, setPack] = useState<CheckPack | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let live = true
    Promise.all([loadCheckpoint(stage), loadCheckPack(stage, lang)]).then(
      ([c, p]) => {
        if (!live) return
        setShared(c)
        setPack(p)
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [stage, lang, tries])
  const { built, proved, passed, loaded } = useCheckpoint(stage, shared)

  const fact = !shared || !loaded ? undefined : passed ? 'Passed. You can take either part again.' : `${built} of ${shared.steps.length} steps built, ${proved ? 'proved' : 'not proved yet'}`
  return (
    <IndexTemplate
      variant="narrow"
      header={
        <PageHeader
          title={TITLES[stage] ?? 'Checkpoint'}
          fact={fact}
          secondary={<PlLangMenu langs={langs} />}
          tabs={[
            { label: 'Build it', to: pathname, current: !prove },
            { label: 'Prove it', to: `${pathname}?part=prove`, current: prove },
          ]}
        />
      }
    >
      <div className="ck">
        {failed ? (
          <ErrorRow message="Couldn't load the checkpoint." onRetry={() => setTries((n) => n + 1)} />
        ) : !shared || !pack || !loaded ? (
          <PageLoading label="Loading the checkpoint" />
        ) : prove ? (
          <ProveIt key={pack.lang} c={shared} pack={pack} />
        ) : (
          <BuildIt key={pack.lang} c={shared} pack={pack} />
        )}
      </div>
    </IndexTemplate>
  )
}

const METAS = import.meta.glob<{ default: { title: string } }>('./*/meta.ts', { eager: true })
const TITLES: Record<string, string> = Object.fromEntries(Object.entries(METAS).map(([k, m]) => [k.split('/')[1], m.default.title]))
