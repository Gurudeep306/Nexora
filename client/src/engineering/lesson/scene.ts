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

  A scene with no actions shows its views with nothing played yet.
*/
import type { MachineAction } from '../engines/machine/core/engine.ts'
import type { SceneStory, StoryAction, StoryRun } from '../views/time/story.ts'
import { firstActions, machineStory, playStory, storyRecord } from '../views/time/story.ts'
import type { ViewId } from '../views/Stage.tsx'
import type { LessonBundle } from './content.ts'
import type { VisitModel } from '../engines/wire/core/visit.ts'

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
}

const base = (f: string) => f.split('/').pop()!

/** The story record a scene plays: the lesson's code on its host, the scene's actions, seed 1. */
export function sceneRecord(bundle: LessonBundle, scene: SceneDef): SceneStory {
  if (scene.machine) return machineStory(scene.machine, (scene.actions ?? []) as MachineAction[])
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
  if (record.engine === 'machine') return playStory(record, { sandbox: () => Promise.reject(new Error('the toy machine needs no server')) })
  const { Sandbox } = await import('../engines/sandbox/engine.ts')
  return playStory(record, { sandbox: (o) => Sandbox.app(o) })
}
