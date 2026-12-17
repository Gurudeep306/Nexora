/*
  The stage for a visit or a lookup (lane A's ask 4, lesson 00-01; RISKS.md
  R52): instead of a story played on the Sandbox, the scene plays something
  real that happened to the learner, or its Model.

  - visit 'own': this page's own load as the learner's browser measured it,
    hop by hop (engines/wire/live.ts pageTiming); in the desktop app a direct
    request to the lab (R34). Labelled Live. When the browser gives no timings,
    the Model replay of the same hops (visit.ts modelTiming), labelled Model,
    and a line says why.
  - visit 'model': the Model replay with the scene's numbers, labelled Model.
    It is the same every time, so the key-events rig checks it like a story.
  - dns: our lab looks the scene's name up from the root servers (P29), and
    the stage plays each question and answer. Labelled Live. If the lab cannot
    look it up now, the walk from the standards (visit.ts modelLookup),
    labelled Model, and a line says why (RISKS.md R25).
*/
import { useEffect, useState } from 'react'
import { RotateCcw } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { StageAsk, type StageAskProps } from './StageAsk'
import { useStageVoice } from './stageVoice'
import type { Translator } from '@/engineering/i18n/t'
import { Stage, type StageApi } from '@/engineering/views/Stage'
import type { SceneDef } from '@/engineering/lesson/scene'
import { visitRun, type VisitRun } from './visitRun'

export function VisitStage({ t, lang, scene, sceneKey, label, lesson, guru, onFail }: { t: Translator; lang: string; scene: SceneDef; sceneKey: string; label: string; lesson: string; guru: StageAskProps['guru']; onFail: (e: unknown) => void }) {
  // the stage's handle: its voice actions and "Ask about this" drive and read it, as on every stage
  const [stage, setStage] = useState<StageApi | null>(null)
  useStageVoice(t, stage)
  const [state, setState] = useState<{ key: string; run: VisitRun | null; error: string | null }>({ key: '', run: null, error: null })
  const [attempt, setAttempt] = useState(0)
  const key = `${sceneKey}:${attempt}`
  useEffect(() => {
    const ac = new AbortController()
    visitRun(scene, ac.signal).then(
      (run) => setState({ key, run, error: null }),
      (e: Error) => {
        if (ac.signal.aborted) return
        onFail(e)
        setState({ key, run: null, error: e?.message || t('eng.ui.stage.failed') })
      },
    )
    return () => ac.abort()
  }, [scene, key, onFail, t])
  const ready = state.key === key ? state : null
  if (ready?.error)
    return (
      <div className="el-stage-msg el-stage-failed" role="alert">
        <p>{t('eng.ui.visit.lookup-failed', { reason: ready.error })}</p>
        <Button variant="outline" className="el-touch" onClick={() => setAttempt((n) => n + 1)}>
          <RotateCcw className="size-4" aria-hidden="true" />
          {t('eng.ui.stage.retry')}
        </Button>
      </div>
    )
  if (!ready?.run)
    return (
      <p className="el-stage-msg" role="status" aria-busy="true">
        {scene.dns ? t('eng.ui.visit.looking-up', { name: scene.dns.name }) : t('eng.ui.stage.playing')}
      </p>
    )
  const run = ready.run
  return (
    <>
      <Stage key={key} events={run.events} steps={run.steps} views={scene.views} provenance={run.provenance} lang={lang} initialStep={0} label={label} onApi={setStage} />
      {run.note && <p className="el-stage-wait">{t(`eng.ui.visit.${run.note}`)}</p>}
      <StageAsk t={t} lang={lang} lesson={lesson} stage={stage} events={run.events} files={{}} guru={guru} title={label} />
    </>
  )
}
