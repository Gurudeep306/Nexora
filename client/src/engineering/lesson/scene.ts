/*
  A lesson's scenes (LESSON-SPEC.md §3): each export of scenes.ts lists the
  views it shows and the parts of its picture code lines link to (the checker
  reads those two), and the player reads the rest:

    actions  the story the Browser model plays on the lesson's app (its code
             files, run by the Sandbox), one action per step
    at       for a prediction: the story step it asks about; the stage stops
             just before it until the learner has answered
    host     the host the app answers on (default "shop.example")
    entry    the code file the app starts from (default the first of
             lesson.json's `code`): a fixed version of the server is its own
             file (code/server-prg.js), so two scenes show two worlds
    play     'server' for a "Be the system" step: the learner answers the
             host's requests instead of its code (roles/, P40); the actions
             are then played one by one as the learner goes on
    compose  true for "send your own" (lesson 02-02): under the stage, the
             scene's first request in an editor; each Send adds a `raw`
             action, the learner's text sent exactly as written
    visit    'own': the learner's own visit to this page, hop by hop, measured
             by their browser (Live); when the browser gives no timings, the
             Model replay of the same hops, labelled Model. 'model': the Model
             replay always, worked out from `model` (engines/wire/core/visit.ts;
             lesson 00-01, RISKS.md R52)
    model    the Model's numbers (rttMs, serverMs, bytes, reused, cachedDns,
             tls, dnsMs), defaults in visit.ts's MODEL_DEFAULTS
    dns      { name, type? }: our lab looks the name up live from the root
             servers and the stage plays each question and answer (P29)
    machine  the toy machine's cells (Module 15, P42): the scene plays the
             machine instead of a browser and a server, and its actions
             are the machine's (step, run, set, encode, reset)
    program  a small program's text (Module 15, lesson 15-03): the scene
             plays jsrun on it alone, reading it first (its words, then its
             tree) and then running it, a step per statement and per call
             (views/time/story.ts, programSteps); it has no actions
    type     true for "type your own" (lesson 15-02), on a machine scene:
             under the stage, a box for the learner's own text; each
             "Write it" replaces the text of the scene's first `encode`
             with what they typed, and the scene plays again

    worlds   { b, view, labels }: two worlds side by side (FEATURES.md B2,
             views/time/TwoWorlds.tsx): world A is the scene itself, world B
             the same with its own `entry` (another version of the server)
             and/or `actions`; `view` is the view they are compared in
             ('wire', 'server' or 'browser'); `labels` are the keys of the two
             names, the en.md blocks `label scene.<scene>.<key>`
    knobs    what-if knobs of the scene's own (FEATURES.md B3): each
             { id, label, values } (label: a `label scene.<scene>.<key>`
             block, values: the first is the default); `vary(values)` gives
             the actions for chosen values, and turning a knob plays the scene
             again with them (views/knobs/KnobLab.tsx). `compare` is the view
             the "compare" button lines the two runs up in (default 'wire')

  A scene with no actions shows its views with nothing played yet.
*/
import type { MachineAction } from '../engines/machine/core/engine.ts'
import type { SceneStory, StoryAction, StoryRecord, StoryRun } from '../views/time/story.ts'
import { firstActions, machineStory, playStory, programStory, storyRecord } from '../views/time/story.ts'
import type { ViewId } from '../views/Stage.tsx'
import type { LessonBundle } from './content.ts'
import type { VisitModel } from '../engines/wire/core/visit.ts'
import type { WorldView } from '../views/time/TwoWorlds.tsx'
import type { KnobDef, KnobValue } from '../views/knobs/knobs.ts'

export interface SceneDef {
  views: ViewId[]
  parts: string[]
  actions?: StoryAction[] | MachineAction[]
  at?: number
  host?: string
  entry?: string
  play?: 'server'
  compose?: boolean
  visit?: 'own' | 'model'
  model?: Partial<VisitModel>
  dns?: { name: string; type?: string }
  machine?: (number | string)[]
  program?: string
  type?: boolean
  worlds?: { b: { entry?: string; actions?: StoryAction[] }; view: WorldView; labels: [string, string] }
  knobs?: { id: string; label: string; values: KnobValue[] }[]
  vary?: (values: Record<string, KnobValue>) => StoryAction[]
  compare?: WorldView
}

/** The most characters "type your own" takes: more than the 16 cells can hold, so the learner sees what does not fit. */
export const TYPED_MAX = 24

/** A "type your own" scene with the learner's text in place of its first `encode` (unchanged when it has none). */
export function typedScene(scene: SceneDef, text: string | null): SceneDef {
  if (text === null || !scene.machine || !scene.actions) return scene
  const actions = [...(scene.actions as MachineAction[])]
  const i = actions.findIndex((a) => a.type === 'encode')
  if (i < 0) return scene
  const a = actions[i] as Extract<MachineAction, { type: 'encode' }>
  actions[i] = { ...a, text: [...text].slice(0, TYPED_MAX).join('') }
  return { ...scene, actions }
}

/** A word of a scene's own (the en.md block `label scene.<scene>.<key>`), else the key itself. */
export function sceneLabel(bundle: LessonBundle, sceneName: string, key: string): string {
  return bundle.blocks[`label scene.${sceneName}.${key}`]?.trim() || key
}

/** The two records of a "two worlds" scene: the scene itself, and the same with world B's entry and actions. */
export function worldRecords(bundle: LessonBundle, scene: SceneDef): [SceneStory, SceneStory] {
  const a = sceneRecord(bundle, scene)
  const b = sceneRecord(bundle, { ...scene, entry: scene.worlds?.b.entry ?? scene.entry, actions: scene.worlds?.b.actions ?? scene.actions })
  return [a, b]
}

/** A knob scene's knobs, named in the lesson's words (views/knobs/knobs.ts KnobDef). */
export function sceneKnobs(bundle: LessonBundle, sceneName: string, scene: SceneDef): KnobDef[] {
  return (scene.knobs ?? []).map((k) => ({ id: k.id, label: k.label, name: sceneLabel(bundle, sceneName, k.label), values: k.values }))
}

/** A knob scene's opening record, ready for the knob lab; null when the scene has no knobs or plays the toy machine. */
export function knobRecord(bundle: LessonBundle, scene: SceneDef): StoryRecord | null {
  if (!scene.vary || !scene.knobs?.length) return null
  const record = variedRecord(sceneRecord(bundle, scene), scene)
  return record.engine === 'browser' ? record : null
}

/** A knob scene's record with the actions its chosen values give (the defaults when none are chosen). */
export function variedRecord(record: SceneStory, scene: SceneDef): SceneStory {
  if (!scene.vary || !scene.knobs?.length || record.engine !== 'browser') return record
  const values: Record<string, KnobValue> = {}
  for (const k of scene.knobs) {
    const v = record.knobs[k.id]
    values[k.id] = v !== undefined && k.values.includes(v) ? v : k.values[0]!
  }
  return { ...record, actions: scene.vary(values) }
}

const base = (f: string) => f.split('/').pop()!

/** The story record a scene plays: the lesson's code on its host, the scene's actions, seed 1. */
export function sceneRecord(bundle: LessonBundle, scene: SceneDef): SceneStory {
  if (scene.machine) return machineStory(scene.machine, (scene.actions ?? []) as MachineAction[])
  if (scene.program !== undefined) return programStory(scene.program)
  const files: Record<string, string> = {}
  for (const [path, text] of Object.entries(bundle.files)) files[base(path)] = text
  const entry = base(scene.entry ?? bundle.lesson.code[0] ?? 'server.js')
  // A played scene opens on its first action: the learner's answers and the rest follow as they go on (roles/RoleStage).
  const story = (scene.actions ?? []) as StoryAction[]
  const actions = scene.play === 'server' ? story.slice(0, 1) : [...story]
  return storyRecord({ files, entry, host: scene.host ?? 'shop.example', ...(scene.play === 'server' ? { played: true } : {}) }, actions)
}

/** The record cut before the step a prediction asks about (the stage waits there until the answer). */
export function beforeAnswer<R extends SceneStory>(record: R, scene: SceneDef): R {
  return scene.at ? firstActions(record, scene.at - 1) : record
}

/** The step the stage opens on: the moment in question once answered, else the last step played. */
export function openingStep(run: StoryRun, scene: SceneDef, answered: boolean): number {
  if (!run.steps.length) return 0
  if (scene.at && answered) return Math.min(scene.at - 1, run.steps.length - 1)
  return run.steps.length - 1
}

export type Player = (record: SceneStory) => Promise<StoryRun>

/** Plays each record once (the same record always gives the same run, story.ts). */
export function cachedPlayer(play: Player): Player {
  const cache = new Map<string, Promise<StoryRun>>()
  return (record) => {
    const key = JSON.stringify(record)
    let p = cache.get(key)
    if (!p) {
      p = play(record)
      cache.set(key, p)
      p.catch(() => cache.delete(key))
    }
    return p
  }
}

/** Plays a story in the page: the Browser model with the Sandbox's code in a worker. */
export async function playInPage(record: SceneStory): Promise<StoryRun> {
  if (record.engine === 'machine' || record.engine === 'jsrun') return playStory(record, { sandbox: () => Promise.reject(new Error('a machine or program story needs no server')) })
  const { Sandbox } = await import('../engines/sandbox/engine.ts')
  return playStory(record, { sandbox: (o) => Sandbox.app(o) })
}
