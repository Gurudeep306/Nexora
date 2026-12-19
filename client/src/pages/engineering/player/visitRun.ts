/*
  What a visit or lookup scene plays (VisitStage.tsx; lane A's ask 4): the
  learner's own visit (Live), its Model replay (Model, the same every time),
  or our lab's live lookup (Live). The network calls are the page's (live.ts).
*/
import type { EngineEvent, StoryStep } from '@/engineering/contracts'
import type { SceneDef } from '@/engineering/lesson/scene'
import { lookup, measure, pageTiming } from '@/engineering/engines/wire/live'
import { dnsSteps, modelLookup, modelTiming, oneStepEach, visitEvents } from '@/engineering/engines/wire/core/visit'

type Provenance = 'Live' | 'Model'

export interface VisitRun {
  events: EngineEvent[]
  steps: StoryStep[]
  provenance: Provenance
  /** why the Model is shown in place of the real thing */
  note?: 'no-timings' | 'no-lookup'
}

/** The Model replay of a scene: the same for everyone, every time. */
export function modelRun(scene: SceneDef): VisitRun {
  const events = visitEvents(modelTiming(scene.model), 'nexoraguru.in')
  return { events, steps: oneStepEach(events), provenance: 'Model' }
}

/** The Model of a lookup scene: the walk from the standards (visit.ts modelLookup). */
export function modelLookupRun(scene: SceneDef): VisitRun {
  const events = modelLookup(scene.dns?.name ?? 'nexoraguru.in', scene.dns?.type ?? 'A')
  return { events, steps: dnsSteps(events), provenance: 'Model' }
}

/**
  The lesson runner (scripts/engineering/e2e/lesson-run.mjs) sets this, so
  live scenes play their Model: its pictures must be the same on every run.
*/
const replayOnly = (): boolean => typeof window !== 'undefined' && (window as unknown as { __ENG_MODEL_ONLY__?: boolean }).__ENG_MODEL_ONLY__ === true

/** What a visit or lookup scene plays (the network calls are the page's, live.ts). */
export async function visitRun(scene: SceneDef, signal?: AbortSignal): Promise<VisitRun> {
  if (scene.dns) {
    if (replayOnly()) return modelLookupRun(scene)
    try {
      const events = await lookup(scene.dns.name, scene.dns.type ?? 'A', () => {}, signal)
      return { events, steps: dnsSteps(events), provenance: 'Live' }
    } catch (e) {
      if (signal?.aborted) throw e
      return { ...modelLookupRun(scene), note: 'no-lookup' }
    }
  }
  if (replayOnly()) return modelRun(scene)
  if (scene.visit === 'model') return modelRun(scene)
  const own = pageTiming()
  if (own) {
    const events = visitEvents(own.timing, own.host, own.firstPaint)
    return { events, steps: oneStepEach(events), provenance: 'Live' }
  }
  try {
    const timing = await measure({ signal })
    const events = visitEvents(timing, new URL(timing.url).hostname)
    return { events, steps: oneStepEach(events), provenance: 'Live' }
  } catch {
    return { ...modelRun(scene), note: 'no-timings' }
  }
}

