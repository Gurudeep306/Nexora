/*
  The Git model as an Engine (CONTRACTS.md C2). A RunRecord's actions are a
  learner's Git commands; every object written, ref moved and merge decided
  becomes an event, and the same record always gives the same objects with
  the same ids.

    inputs:  { files?: Record<string, string> }   the working tree before the first action
    knobs:   { startTime?: number }               seconds since 1970 of the first commit (default 2026-01-01)
             { authorName?: string, authorEmail?: string }
    actions: { type: 'write', path, content } | { type: 'rm', path } | { type: 'add', paths }
             { type: 'commit', message } | { type: 'branch', name } | { type: 'checkout', target, create? }
             { type: 'merge', branch } | { type: 'merge-abort' }
             { type: 'rebase', onto } | { type: 'rebase-continue' } | { type: 'rebase-abort' }

  Each commit, merge commit or replayed commit takes the next minute on the
  model's clock, so ids are reproducible. A command Git would refuse is
  recorded as git.error with its code and the run goes on.
*/
import type { Engine, EngineEvent, RunRecord } from '../../../contracts.ts'
import { eventLog, type EventLog } from '../../core/log.ts'
import { GitError, repository, type Repository } from './repo.ts'
import type { Person } from './objects.ts'

export const GIT_VERSION = '1.0.0'
/** 2026-01-01T00:00:00Z, the start of every engine's virtual clock */
export const DEFAULT_START_SECONDS = 1767225600

export type GitAction =
  | { type: 'write'; path: string; content: string }
  | { type: 'rm'; path: string }
  | { type: 'add'; paths: string[] }
  | { type: 'commit'; message: string }
  | { type: 'branch'; name: string }
  | { type: 'checkout'; target: string; create?: boolean }
  | { type: 'merge'; branch: string }
  | { type: 'merge-abort' }
  | { type: 'rebase'; onto: string }
  | { type: 'rebase-continue' }
  | { type: 'rebase-abort' }

export function gitEngine(): Engine & { repo(): Repository | null } {
  let log: EventLog = eventLog()
  let repo: Repository | null = null
  let record: RunRecord | null = null
  let action = 0
  let tick = 0
  let who = { name: 'Learner', email: 'learner@example.com' }
  let start = DEFAULT_START_SECONDS

  const person = (): Person => ({ ...who, time: start + 60 * tick++, zone: '+0000' })

  function run(a: GitAction) {
    const r = repo!
    try {
      switch (a.type) {
        case 'write':
          r.write(a.path, a.content)
          return void log.emit('git.write', { path: a.path })
        case 'rm':
          r.remove(a.path)
          return void log.emit('git.remove', { path: a.path })
        case 'add':
          r.add(a.paths)
          return void log.emit('git.add', { paths: a.paths })
        case 'commit': {
          const id = r.commit(a.message, person())
          const c = r.object(id) as Extract<ReturnType<Repository['object']>, { type: 'commit' }>
          return void log.emit('git.commit', { id, tree: c.tree, parents: c.parents, message: c.message })
        }
        case 'branch':
          return void r.branch(a.name)
        case 'checkout':
          r.checkout(a.target, a.create ?? false)
          return void log.emit('git.checkout', { target: a.target, detached: 'detached' in r.head() })
        case 'merge': {
          const m = r.merge(a.branch, person())
          log.emit('git.merge', { kind: m.kind, id: m.id, base: m.base, theirs: a.branch, conflicts: m.conflicts.length })
          for (const c of m.conflicts) log.emit('git.conflict', { path: c.path, kind: c.kind })
          return
        }
        case 'merge-abort':
          r.mergeAbort()
          return void log.emit('git.abort', { operation: 'merge' })
        case 'rebase':
        case 'rebase-continue': {
          const t = start + 60 * tick++
          const res = a.type === 'rebase' ? r.rebase(a.onto, { ...who, zone: '+0000', time: () => t }) : r.rebaseContinue()
          log.emit('git.rebase', { onto: a.type === 'rebase' ? a.onto : null, picked: res.picked, done: res.done })
          if (res.conflict) for (const p of res.conflict.paths) log.emit('git.conflict', { path: p, kind: 'content' })
          return
        }
        case 'rebase-abort':
          r.rebaseAbort()
          return void log.emit('git.abort', { operation: 'rebase' })
      }
    } catch (e) {
      if (!(e instanceof GitError)) throw e
      log.emit('git.error', { code: e.code, data: e.data })
    }
  }

  function reset(r: RunRecord) {
    record = r
    log = eventLog()
    action = 0
    tick = 0
    start = typeof r.knobs.startTime === 'number' ? r.knobs.startTime : DEFAULT_START_SECONDS
    who = { name: typeof r.knobs.authorName === 'string' ? r.knobs.authorName : 'Learner', email: typeof r.knobs.authorEmail === 'string' ? r.knobs.authorEmail : 'learner@example.com' }
    repo = repository({
      object: (id, type) => log.emit('git.object', { id, type }),
      ref: (ref, from, to) => log.emit('git.ref', { ref, from, to }),
      head: (to, detached) => log.emit('git.head', { to, detached }),
    })
    const files = (r.inputs as { files?: Record<string, string> } | null)?.files ?? {}
    for (const [p, c] of Object.entries(files)) repo.write(p, c)
  }

  const engine = {
    async start(r: RunRecord) {
      if (r.engine !== 'git') throw new Error(`gitEngine: a "${r.engine}" record`)
      reset({ ...r, actions: [...r.actions] })
      for (const a of r.actions) {
        action += 1
        log.beginAction(action)
        run(a as GitAction)
      }
    },
    async act(a: unknown): Promise<EngineEvent[]> {
      if (!record) throw new Error('gitEngine: start() first')
      const from = log.nextSeq()
      action += 1
      log.beginAction(action)
      record.actions.push(a)
      run(a as GitAction)
      return log.since(from)
    },
    events: () => log.events(),
    async replay(r: RunRecord) {
      await engine.start(r)
      return log.events()
    },
    stop() {
      record = null
    },
    repo: () => repo,
  }
  return engine
}

/** The model's interface for lessons: GitModel.create() then commands. */
export const GitModel = {
  create(knobs: Record<string, string | number | boolean> = {}) {
    const engine = gitEngine()
    const record: RunRecord = { engine: 'git', engineVersion: GIT_VERSION, seed: 1, inputs: {}, knobs, actions: [] }
    let started: Promise<void> | null = null
    const run = async (a: GitAction) => {
      await (started ??= engine.start({ ...record, actions: [] }))
      return engine.act(a)
    }
    return { engine, run, repo: () => engine.repo() }
  },
}
