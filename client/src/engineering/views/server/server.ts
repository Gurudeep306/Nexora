/*
  The Server view's picture (VISUALS.md §7.2, a server with its insides): the
  stages a request passes through, in the order the run first meets them
  (the request arriving, each middleware by its function's name, finding the
  route, the handler, each store it touches), with every request as a token
  that slides along its lane from stage to stage and leaves answered. Built
  from the Sandbox's events (http.request, mw.enter, route.match,
  handler.enter, db.*, error.thrown, http.response).

  The stages a request passed through in the current step stay lit (its
  trail), so even a story step that holds a whole request shows its path; a
  stage where an error was thrown is drawn as failed, with the word.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Frame } from '../../../motion/model.ts'
import { motion, type PipelineApi } from '../../../motion/record.ts'
import { outcomeOf } from '../grammar.ts'
import { inStep, requestAround, stepLines, type StepRange } from '../run.ts'

export const SERVER_KINDS: ReadonlySet<string> = new Set(['http.request', 'mw.enter', 'route.match', 'handler.enter', 'db.insert', 'db.get', 'db.list', 'db.update', 'db.remove', 'db.set', 'error.thrown', 'error.handled', 'http.response', 'limit.hit'])

/** The stage key an event moves its request to, if any. */
function stageKey(e: EngineEvent): string | null {
  const d = e.data as Record<string, unknown>
  if (e.kind === 'http.request') return 'in'
  if (e.kind === 'mw.enter') return `mw:${d.name}`
  if (e.kind === 'route.match') return 'route'
  if (e.kind === 'handler.enter') return 'handler'
  if (e.kind.startsWith('db.')) return `db:${d.store}`
  return null
}

/** The stages of the whole run, in the order requests meet them, with their names. */
export function serverStages(events: readonly EngineEvent[], t: Translator): { keys: string[]; names: string[] } {
  const keys: string[] = []
  for (const e of events) {
    const k = stageKey(e)
    if (k && !keys.includes(k)) keys.push(k)
  }
  // A store is used inside its handler: keep the handler before any store.
  const order = (k: string) => (k === 'in' ? 0 : k.startsWith('mw:') ? 1 : k === 'route' ? 2 : k === 'handler' ? 3 : 4)
  keys.sort((a, b) => order(a) - order(b) || keys.indexOf(a) - keys.indexOf(b))
  const names = keys.map((k) =>
    k === 'in' ? t('eng.view.server.in') : k === 'route' ? t('eng.view.server.route') : k === 'handler' ? t('eng.view.server.handler') : k.startsWith('db:') ? t('eng.view.server.store', { store: k.slice(3) }) : k.slice(3),
  )
  return { keys, names }
}

export const stageId = (key: string) => `sv:${key}`
export const tokenId = (seq: number) => `rq${seq}`

/** One frame per story step. */
export function serverFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): Frame[] {
  const { keys, names } = serverStages(events, t)
  const m = motion({ id: 'eng-server', eyebrow: '', title: '' })
  if (!keys.length) {
    // A run with no server work: an empty server, still drawn (the empty state).
    m.pipeline('server', [t('eng.view.server.in')], { ends: [t('eng.view.server.waiting'), t('eng.view.server.answered')], ids: [stageId('in')] })
    steps.forEach((_, k) => m.step(String(k)))
    return m.done().frames
  }
  const p: PipelineApi = m.pipeline('server', names, { ends: [t('eng.view.server.waiting'), t('eng.view.server.answered')], ids: keys.map(stageId) })
  const answered: string[] = []
  const failed = new Set<string>()
  let current: string | null = null
  let at: string | null = null
  let next = 0
  steps.forEach((s, k) => {
    const trail = new Set<string>()
    for (; next < events.length && events[next].seq <= s.to; next++) {
      const e = events[next]
      const key = stageKey(e)
      if (e.kind === 'http.request') {
        // The answered requests leave; the failed stages are mended for the next one.
        for (const id of answered.splice(0)) p.drop(id)
        for (const f of failed) p.mark(stageId(f), 'base')
        failed.clear()
        current = tokenId(e.seq)
        const d = e.data as Record<string, unknown>
        p.arrive(`${d.method} ${d.path}`, { id: current })
      }
      if (!current) continue
      if (key) {
        p.at(current, stageId(key))
        at = key
        if (inStep(steps, k, e.seq)) trail.add(key)
      }
      if (e.kind === 'error.thrown' && at) {
        failed.add(at)
        p.mark(stageId(at), 'error')
      }
      if (e.kind === 'http.response') {
        const status = Number((e.data as Record<string, unknown>).status)
        const o = outcomeOf(status)
        p.answer(current, o === 'success' ? 'done' : o === 'error' ? 'error' : 'base')
        answered.push(current)
        current = null
        at = null
      }
    }
    // The trail of this step: the stages its request passed through stay lit.
    for (const key of keys) if (!failed.has(key)) p.mark(stageId(key), trail.has(key) ? (key === at ? 'active' : 'done') : 'base')
    m.step(String(k))
  })
  return m.done().frames
}

/** The event a block stands for: a request token is its http.request. */
export function seqOfBlock(id: string): number | null {
  const m = /^rq(\d+)$/.exec(id)
  return m ? Number(m[1]) : null
}

/** The token to ring for a selected event: the request it belongs to. */
export function blockForSeq(events: readonly EngineEvent[], seq: number | undefined): string | null {
  if (seq === undefined) return null
  const r = requestAround(events, seq)
  if (!r) return null
  for (let q = r.from; q <= r.to; q++) if (events[q]?.kind === 'http.request') return tokenId(events[q].seq)
  return null
}

/** The Server's step list (CONTRACTS.md C5). */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, SERVER_KINDS)
}
