/*
  The lesson's one stage (UX.md §1): the same box all lesson long, showing
  the scene of the section being read. A prediction's scene waits just
  before the moment in question (the story cut there) until the learner
  commits; then the whole story plays and the stage opens on that moment.

  When the engines or a view fail on this device, the stage says "This step
  couldn't run" with a retry, and the fault is reported without the
  learner's code or answers (P10, rig/report.ts).
*/
import { Component, useEffect, useState, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/sc/button'
import type { Translator } from '@/engineering/i18n/t'
import { BROWSER_VERSION } from '@/engineering/engines/browser/core/browser'
import { deviceError, reportDeviceError, VIEWS_VERSION } from '@/engineering/rig/report'
import { Stage, type StageApi } from '@/engineering/views/Stage'
import type { StoryRun } from '@/engineering/views/time/story'
import type { LessonBundle } from '@/engineering/lesson/content'
import { beforeAnswer, openingStep, sceneRecord, type Player, type SceneDef } from '@/engineering/lesson/scene'
import { StageAsk, type StageAskProps } from './StageAsk'
import { useStageVoice } from './stageVoice'

/** "This step couldn't run", with a retry. */
function Failed({ t, onRetry }: { t: Translator; onRetry: () => void }) {
  return (
    <div className="el-stage-msg el-stage-failed" role="alert">
      <p>{t('eng.ui.stage.failed')}</p>
      <Button variant="outline" className="el-touch" onClick={onRetry}>
        <RotateCcw className="size-4" aria-hidden="true" />
        {t('eng.ui.stage.retry')}
      </Button>
    </div>
  )
}

/** Catches a view that fails while drawing, so the rest of the lesson stays usable. */
class ViewBoundary extends Component<{ t: Translator; onError: (e: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error)
  }
  render() {
    if (this.state.failed) return <Failed t={this.props.t} onRetry={() => this.setState({ failed: false })} />
    return this.props.children
  }
}

export function LessonStage({ t, lang, bundle, stepId, sceneName, waiting, play, label, guru }: { t: Translator; lang: string; bundle: LessonBundle; stepId: string; sceneName: string; waiting: boolean; play: Player; label: string; guru: StageAskProps['guru'] }) {
  // The stage's handle: its voice actions and "Ask about this" drive and read it.
  const [stage, setStage] = useState<StageApi | null>(null)
  useStageVoice(t, stage)
  const scene: SceneDef | undefined = bundle.scenes[sceneName]
  const [state, setState] = useState<{ key: string; run: StoryRun | null; failed: boolean }>({ key: '', run: null, failed: false })
  // Each retry plays the scene again (a failed play is not cached, lesson/scene.ts).
  const [attempt, setAttempt] = useState(0)
  const key = `${bundle.lesson.id}:${sceneName}:${waiting ? 'wait' : 'all'}:${attempt}`
  const lessonId = bundle.lesson.id
  useEffect(() => {
    if (!scene) return
    let live = true
    // Built inside the promise, so a scene that throws shows "couldn't run" instead of taking the page down.
    Promise.resolve()
      .then(() => {
        const full = sceneRecord(bundle, scene)
        return play(waiting ? beforeAnswer(full, scene) : full)
      })
      .then(
        (run) => live && setState({ key, run, failed: false }),
        (e) => {
          // Shown in the console too, so the lesson runner and a developer see it (the learner sees "couldn't run").
          console.error('Engineering: a step could not run', e)
          reportDeviceError(deviceError(e, { lesson: lessonId, step: stepId, engine: 'browser', version: BROWSER_VERSION }))
          if (live) setState({ key, run: null, failed: true })
        },
      )
    return () => {
      live = false
    }
  }, [bundle, scene, waiting, play, key, lessonId, stepId])

  if (!scene) return null
  const ready = state.key === key ? state : null
  if (ready?.failed) return <Failed t={t} onRetry={() => setAttempt((n) => n + 1)} />
  if (!ready?.run)
    return (
      <p className="el-stage-msg" role="status" aria-busy="true">
        {t('eng.ui.stage.playing')}
      </p>
    )
  const run = ready.run
  return (
    <ViewBoundary key={key} t={t} onError={(e) => reportDeviceError(deviceError(e, { lesson: lessonId, step: stepId, engine: 'views', version: VIEWS_VERSION }))}>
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
    </ViewBoundary>
  )
}
