/*
  The lesson's one stage (UX.md §1): the same box all lesson long, showing
  the scene of the section being read. A prediction's scene waits just
  before the moment in question (the story cut there) until the learner
  commits; then the whole story plays and the stage opens on that moment.

  A "Be the system" scene (play: 'server', P40) opens on its first action
  with the request waiting; under the stage the learner builds each answer
  and starts the browser's next move, and each is appended to the scene's
  record, which plays again from the start (roles/ServerRole.tsx).

  A "send your own" scene (compose: true, lesson 02-02) shows the request
  the browser sent in an editor under the stage; each Send appends a `raw`
  action (the text exactly as typed) to the record, which plays again, so
  the message view shows the server's answer to the learner's message.

  A "type your own" scene (type: true, lesson 15-02) shows a box for the
  learner's word under a machine stage; "Write it" plays the scene again
  with that word in place of the scene's text (lesson/scene.ts).

  A visit or lookup scene (visit, dns; lesson 00-01) plays the learner's own
  visit or our lab's live lookup instead of a story (VisitStage.tsx).
  A "two worlds" scene (worlds) shows the scene beside world B, its other
  version, once the moment in question is answered; a knob scene (knobs,
  vary) opens the knob lab, where each turn plays the scene again with the
  actions its values give (lesson/scene.ts).

  When the engines or a view fail on this device, the stage says "This step
  couldn't run" with a retry, and the fault is reported without the
  learner's code or answers (P10, rig/report.ts).
*/
import { Component, useEffect, useMemo, useState, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/sc/button'
import type { Translator } from '@/engineering/i18n/t'
import { BROWSER_VERSION, type BrowserAction } from '@/engineering/engines/browser/core/browser'
import { MACHINE_VERSION } from '@/engineering/engines/machine/core/engine'
import { JSRUN_VERSION } from '@/engineering/engines/jsrun/version'
import { ServerRole } from '@/engineering/roles/ServerRole'
import { deviceError, reportDeviceError, VIEWS_VERSION } from '@/engineering/rig/report'
import { Stage, type StageApi } from '@/engineering/views/Stage'
import type { StoryRun } from '@/engineering/views/time/story'
import type { LessonBundle } from '@/engineering/lesson/content'
import { beforeAnswer, openingStep, knobRecord, sceneKnobs, sceneLabel, sceneRecord, typedScene, variedRecord, worldRecords, type Player, type SceneDef } from '@/engineering/lesson/scene'
import { KnobLab } from '@/engineering/views/knobs/KnobLab'
import { TwoWorlds } from '@/engineering/views/time/TwoWorlds'
import { exchangesOf, wireText } from '@/engineering/views/message/message'
import { Compose } from './Compose'
import { TypeText } from './TypeText'
import { StageAsk, type StageAskProps } from './StageAsk'
import { useStageVoice } from './stageVoice'
import { VisitStage } from './VisitStage'

const NO_MOVES: BrowserAction[] = []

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

type StageProps = { t: Translator; lang: string; bundle: LessonBundle; stepId: string; sceneName: string; waiting: boolean; play: Player; label: string; guru: StageAskProps['guru'] }

/** A visit or lookup scene plays something real (VisitStage.tsx); every other scene, a story on the Sandbox. */
export function LessonStage(props: StageProps) {
  const scene: SceneDef | undefined = props.bundle.scenes[props.sceneName]
  if (scene && (scene.visit || scene.dns)) {
    const { t, lang, bundle, stepId, sceneName, label, guru } = props
    return (
      <VisitStage
        key={`${bundle.lesson.id}:${sceneName}`}
        t={t}
        lang={lang}
        scene={scene}
        sceneKey={`${bundle.lesson.id}:${sceneName}`}
        label={label}
        lesson={bundle.lesson.id}
        guru={guru}
        onFail={(e) => reportDeviceError(deviceError(e, { lesson: bundle.lesson.id, step: stepId, engine: 'wire', version: VIEWS_VERSION }))}
      />
    )
  }
  return <StoryStage {...props} />
}

function StoryStage({ t, lang, bundle, stepId, sceneName, waiting, play, label, guru }: StageProps) {
  // The stage's handle: its voice actions and "Ask about this" drive and read it.
  const [stage, setStage] = useState<StageApi | null>(null)
  useStageVoice(t, stage)
  // Type your own: the word in the box, and the word last written into the cells
  const [word, setWord] = useState<{ scene: string; text: string; written: string | null } | null>(null)
  const mine = word?.scene === sceneName ? word : null
  const given: SceneDef | undefined = bundle.scenes[sceneName]
  const written = mine?.written ?? null
  const scene = useMemo(() => (given?.type ? typedScene(given, written) : given), [given, written])
  const [state, setState] = useState<{ key: string; run: StoryRun | null; second?: StoryRun; failed: boolean }>({ key: '', run: null, failed: false })
  // Each retry plays the scene again (a failed play is not cached, lesson/scene.ts).
  const [attempt, setAttempt] = useState(0)
  // Be the system: the learner's answers and moves after the scene's opening
  const [role, setRole] = useState<{ scene: string; more: BrowserAction[] }>({ scene: sceneName, more: [] })
  const more = useMemo(() => (role.scene === sceneName ? role.more : NO_MOVES), [role, sceneName])
  // Send your own: the learner's text, kept here so it survives the stage playing again
  const [typed, setTyped] = useState<{ scene: string; text: string } | null>(null)
  const key = `${bundle.lesson.id}:${sceneName}:${waiting ? 'wait' : 'all'}:${attempt}:${more.length}:${written ?? ''}`
  const lessonId = bundle.lesson.id
  useEffect(() => {
    if (!scene) return
    let live = true
    // Built inside the promise, so a scene that throws shows "couldn't run" instead of taking the page down.
    Promise.resolve()
      .then((): Promise<{ run: StoryRun; second?: StoryRun }> => {
        // a knob scene opens on the actions of its knobs' defaults
        const opening = variedRecord(sceneRecord(bundle, scene), scene)
        // the learner's own moves (Be the system, Send your own) only extend a browser story
        const full = more.length && opening.engine === 'browser' ? { ...opening, actions: [...opening.actions, ...more] } : opening
        // two worlds: world B plays beside it once the moment in question is answered
        if (scene.worlds && !waiting) return Promise.all([play(full), play(worldRecords(bundle, scene)[1])]).then(([run, second]) => ({ run, second }))
        return play(waiting ? beforeAnswer(full, scene) : full).then((run) => ({ run, second: undefined }))
      })
      .then(
        ({ run, second }) => live && setState({ key, run, second, failed: false }),
        (e) => {
          // Shown in the console too, so the lesson runner and a developer see it (the learner sees "couldn't run").
          console.error('Engineering: a step could not run', e)
          reportDeviceError(deviceError(e, { lesson: lessonId, step: stepId, engine: scene.machine ? 'machine' : scene.program !== undefined ? 'jsrun' : 'browser', version: scene.machine ? MACHINE_VERSION : scene.program !== undefined ? JSRUN_VERSION : BROWSER_VERSION }))
          if (live) setState({ key, run: null, failed: true })
        },
      )
    return () => {
      live = false
    }
  }, [bundle, scene, waiting, play, key, lessonId, stepId, more])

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
  const host = scene.host ?? 'shop.example'
  const knobBase = knobRecord(bundle, scene)
  // the scene's own first request, as the browser sent it, with a typed line break per line
  const first = scene.compose ? exchangesOf(run.events, run.steps, run.steps.length - 1)[0]?.request : undefined
  const initial = first ? wireText(first).replace(/\r\n/g, '\n') : `GET / HTTP/1.1\nHost: ${host}\n\n`
  const text = typed?.scene === sceneName ? typed.text : initial
  return (
    <ViewBoundary key={key} t={t} onError={(e) => reportDeviceError(deviceError(e, { lesson: lessonId, step: stepId, engine: 'views', version: VIEWS_VERSION }))}>
      {scene.worlds && ready.second ? (
        <TwoWorlds
          a={run}
          b={ready.second}
          labelA={sceneLabel(bundle, sceneName, scene.worlds.labels[0])}
          labelB={sceneLabel(bundle, sceneName, scene.worlds.labels[1])}
          view={scene.worlds.view}
          lang={lang}
          label={label}
        />
      ) : knobBase && !waiting ? (
        <KnobLab
          record={knobBase}
          first={run}
          knobs={sceneKnobs(bundle, sceneName, scene)}
          run={(record) => play(variedRecord(record, scene))}
          views={scene.views}
          compareView={scene.compare ?? 'wire'}
          lang={lang}
          label={label}
          initialStep={openingStep(run, scene, true)}
        />
      ) : (
      <Stage
        key={key}
        events={run.events}
        steps={run.steps}
        views={scene.views}
        // the toy machine is a model, and says so (ENGINES.md §11)
        provenance={scene.machine ? 'Model' : 'Live'}
        lang={lang}
        files={run.files}
        initialStep={openingStep(run, scene, !waiting)}
        label={label}
        onApi={setStage}
      />
      )}
      {waiting && <p className="el-stage-wait">{t('eng.ui.stage.waiting')}</p>}
      {scene.play === 'server' && (
        <ServerRole
          t={t}
          asking={run.asking ?? null}
          answered={more.filter((a) => a.type === 'respond').length}
          // the scene's moves not yet made (the opening made the first)
          next={(scene.actions ?? []).filter((a): a is BrowserAction => !Array.isArray(a))[1 + more.filter((a) => a.type !== 'respond').length] ?? null}
          onAct={(a) => setRole({ scene: sceneName, more: [...more, a] })}
        />
      )}
      {scene.compose && !waiting && (
        <Compose
          t={t}
          host={host}
          text={text}
          initial={initial}
          sent={more.filter((a) => a.type === 'raw').length}
          onChange={(v) => setTyped({ scene: sceneName, text: v })}
          onSend={(v) => setRole({ scene: sceneName, more: [...more, { type: 'raw', url: `https://${host}/`, text: v }] })}
        />
      )}
      {scene.type && scene.machine && !waiting && (
        <TypeText
          t={t}
          text={mine?.text ?? ''}
          written={written !== null}
          onChange={(v) => setWord({ scene: sceneName, text: v, written })}
          onWrite={(v) => setWord({ scene: sceneName, text: v, written: v })}
          onReset={() => setWord(null)}
        />
      )}
      <StageAsk t={t} lang={lang} lesson={bundle.lesson.id} stage={stage} events={run.events} files={run.files} guru={guru} title={label} />
    </ViewBoundary>
  )
}
