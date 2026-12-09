/*
  Running a lab's visible tests in the page (UNIVERSITY.md §4, RISKS.md R46):
  the learner's files run in jsrun's Worker, each test calls their exports,
  and the result is feedback only. The pass that counts is judged on the
  server against hidden variants (src/engineering/judge.js), which reads a
  call's return value the same way (returnValueOf).
*/
import type { EngineEvent } from '../contracts.ts'
import { JsRun } from '../engines/jsrun/client.ts'

export type Call = (module: string, exportName: string, args: unknown[]) => Promise<unknown>
export type VisibleTest = (call: Call) => Promise<boolean>

export class LabStop extends Error {
  readonly kind: 'limit' | 'error'
  constructor(kind: 'limit' | 'error') {
    super(kind)
    this.kind = kind
  }
}

/** The value a call returned: the `return` jsrun records just before the outermost call.exit. */
export function returnValueOf(events: readonly EngineEvent[]): unknown {
  let value: unknown
  for (const e of events) {
    const d = e.data as { name?: string; value?: unknown; depth?: number } | undefined
    if (e.kind === 'var.set' && d?.name === 'return') value = d.value
    if (e.kind === 'call.exit' && d?.depth === 0) return value
  }
  return undefined
}

export interface VisibleResult {
  id: string
  pass: boolean
  stop?: 'limit' | 'error'
}

/** Runs each visible test (id → test) on fresh copies of the learner's files. */
export async function runVisible(
  files: Record<string, string>,
  entry: string,
  tests: Readonly<Record<string, VisibleTest>>,
  limits: { steps: number; ms: number },
): Promise<VisibleResult[]> {
  const out: VisibleResult[] = []
  for (const [id, test] of Object.entries(tests)) {
    const run = JsRun.start({ files, entry, maxSteps: limits.steps, maxMs: limits.ms })
    try {
      const started = await run.done
      const bad = started.find((e) => e.kind === 'limit.hit' || e.kind === 'error')
      const call: Call = async (module, exportName, args) => {
        if (bad) throw new LabStop(bad.kind === 'limit.hit' ? 'limit' : 'error')
        const events = await run.act({ type: 'call', module, export: exportName, args })
        if (events.some((e) => e.kind === 'limit.hit')) throw new LabStop('limit')
        if (events.some((e) => e.kind === 'error')) throw new LabStop('error')
        return returnValueOf(events)
      }
      out.push({ id, pass: await test(call) })
    } catch (e) {
      out.push({ id, pass: false, ...(e instanceof LabStop ? { stop: e.kind } : { stop: 'error' as const }) })
    } finally {
      run.stop()
    }
  }
  return out
}
