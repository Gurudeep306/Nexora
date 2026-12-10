/*
  The lesson's one stage (UX.md §1): the same box all lesson long, showing
  the scene of the section being read. A prediction's scene waits just
  before the moment in question (the story cut there) until the learner
  commits; then the whole story plays and the stage opens on that moment.
*/
import { useEffect, useState } from 'react'
import type { Translator } from '@/engineering/i18n/t'
import { Stage, type StageApi } from '@/engineering/views/Stage'
import type { StoryRun } from '@/engineering/views/time/story'
import type { LessonBundle } from '@/engineering/lesson/content'
import { beforeAnswer, openingStep, sceneRecord, type Player, type SceneDef } from '@/engineering/lesson/scene'
import { StageAsk, type StageAskProps } from './StageAsk'
import { useStageVoice } from './stageVoice'

export function LessonStage({ t, lang, bundle, sceneName, waiting, play, label, guru }: { t: Translator; lang: string; bundle: LessonBundle; sceneName: string; waiting: boolean; play: Player; label: string; guru: StageAskProps['guru'] }) {
  // The stage's handle: its voice actions and "Ask about this" drive and read it.
  const [stage, setStage] = useState<StageApi | null>(null)
  useStageVoice(t, stage)
  const scene: SceneDef | undefined = bundle.scenes[sceneName]
  const [state, setState] = useState<{ key: string; run: StoryRun | null; failed: boolean }>({ key: '', run: null, failed: false })
  const key = `${bundle.lesson.id}:${sceneName}:${waiting ? 'wait' : 'all'}`
  useEffect(() => {
    if (!scene) return
    let live = true
    const full = sceneRecord(bundle, scene)
    play(waiting ? beforeAnswer(full, scene) : full).then(
      (run) => live && setState({ key, run, failed: false }),
      () => live && setState({ key, run: null, failed: true }),
    )
    return () => {
      live = false
    }
  }, [bundle, scene, waiting, play, key])

  if (!scene) return null
  const ready = state.key === key ? state : null
  if (ready?.failed)
    return (
      <p className="el-stage-msg" role="alert">
        {t('eng.ui.stage.failed')}
      </p>
    )
  if (!ready?.run)
    return (
      <p className="el-stage-msg" role="status" aria-busy="true">
        {t('eng.ui.stage.playing')}
      </p>
    )
  const run = ready.run
  return (
    <>
      <Stage
        key={key}
        events={run.events}
        steps={run.steps}
        views={scene.views}
        provenance="Live"
        lang={lang}
        files={run.files}
        initialStep={openingStep(run, scene, !waiting)}
        label={label}
        onApi={setStage}
      />
      {waiting && <p className="el-stage-wait">{t('eng.ui.stage.waiting')}</p>}
      <StageAsk t={t} lang={lang} lesson={bundle.lesson.id} stage={stage} events={run.events} files={run.files} guru={guru} title={label} />
    </>
  )
}
