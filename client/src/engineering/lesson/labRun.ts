/*
  Running a lab's visible tests in the page (UNIVERSITY.md §4, RISKS.md R46):
  the learner's code files run in jsrun's Worker, each test calls their
  exports (or reads the files themselves: a toy machine program is plain
  text, not code), and the result is feedback only. The pass that counts is judged on the
  server against hidden variants (src/engineering/judge.js), which reads a
  call's return value the same way (returnValueOf).
*/
import type { EngineEvent } from '../contracts.ts'
import { JsRun } from '../engines/jsrun/client.ts'

export type Call = (module: string, exportName: string, args: unknown[]) => Promise<unknown>
export type VisibleTest = (call: Call, files: Readonly<Record<string, string>>) => Promise<boolean>

/** The learner's files that are JavaScript modules, the only ones jsrun loads. */
export const codeFiles = (files: Readonly<Record<string, string>>): Record<string, string> =>
  Object.fromEntries(Object.entries(files).filter(([name]) => /\.(m?js|ts)$/.test(name)))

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

/** The harness beside the learner's files (as the judge's): calls one export in try/catch, returns JSON text. */
export const HARNESS = 'nexora-lab-harness.js'
export function harnessSource(names: string[]): string {
  const lines = names.map((n, i) => `import * as m${i} from './${n}'`)
  lines.push(`const mods = { ${names.map((n, i) => `'./${n}': m${i}`).join(', ')} }`)
  lines.push('export function run(mod, exp, argsJson) {')
  lines.push('  try { const v = mods[mod][exp](...JSON.parse(argsJson)); return JSON.stringify({ ok: true, v: v }) }')
  lines.push("  catch (e) { return JSON.stringify({ ok: false, e: e && e.name ? String(e.name) : 'Error' }) }")
  lines.push('}')
  return lines.join('\n') + '\n'
}

export interface VisibleResult {
  id: string
  pass: boolean
  stop?: 'limit' | 'error'
}

/** Runs each visible test (id → test) on fresh copies of the learner's files. */
export async function runVisible(
  files: Record<string, string>,
  tests: Readonly<Record<string, VisibleTest>>,
  limits: { steps: number; ms: number },
): Promise<VisibleResult[]> {
  const out: VisibleResult[] = []
  for (const [id, test] of Object.entries(tests)) {
    const code = codeFiles(files)
    const run = JsRun.start({ files: { ...code, [HARNESS]: harnessSource(Object.keys(code)) }, entry: HARNESS, maxSteps: limits.steps, maxMs: limits.ms })
    try {
      const started = await run.done
      const bad = started.find((e) => e.kind === 'limit.hit' || e.kind === 'error')
      const call: Call = async (module, exportName, args) => {
        if (bad) throw new LabStop(bad.kind === 'limit.hit' ? 'limit' : 'error')
        const events = await run.act({ type: 'call', module: `./${HARNESS}`, export: 'run', args: [module, exportName, JSON.stringify(args)] })
        if (events.some((e) => e.kind === 'limit.hit')) throw new LabStop('limit')
        if (events.some((e) => e.kind === 'error')) throw new LabStop('error')
        let out: { ok: boolean; v?: unknown }
        try {
          out = JSON.parse(String(returnValueOf(events)))
        } catch {
          throw new LabStop('error')
        }
        if (!out.ok) throw new LabStop('error')
        return out.v
      }
      out.push({ id, pass: await test(call, files) })
    } catch (e) {
      out.push({ id, pass: false, ...(e instanceof LabStop ? { stop: e.kind } : { stop: 'error' as const }) })
    } finally {
      run.stop()
    }
  }
  return out
}
