/*
  The page scripts/engineering/jsrun-browser.mjs opens in Chromium, Firefox
  and WebKit: jsrun through its real Worker, and the speed check in the page.
*/
import { JsRun } from '../../../../client/src/engineering/engines/jsrun/client.ts'
import { jsrun } from '../../../../client/src/engineering/engines/jsrun/host.ts'
import { canonical } from '../../../../client/src/engineering/engines/core/canonical.ts'

declare global {
  interface Window {
    __ready: boolean
    __run: (programs: Record<string, string>) => Promise<Record<string, { printed: string[]; log: string }>>
    __bench: (src: string) => Promise<{ steps: number; ms: number }>
  }
}

window.__run = async (programs) => {
  const out: Record<string, { printed: string[]; log: string }> = {}
  for (const [name, src] of Object.entries(programs)) {
    const run = JsRun.start({ files: { 'main.js': src }, entry: 'main.js' })
    const events = await run.done
    run.stop()
    out[name] = { printed: events.filter((e) => e.kind === 'console').map((e) => String(e.data.text)), log: canonical(events) }
  }
  return out
}

// Recording speed, measured in the page (where CPU throttling applies), after one warm-up run.
window.__bench = async (src) => {
  const record = { engine: 'jsrun' as const, engineVersion: '1.0.0', seed: 1, knobs: { maxSteps: 1e6, maxMs: 60000 }, actions: [], inputs: { files: { 'main.js': src }, entry: 'main.js' } }
  const warm = jsrun()
  await warm.start(record)
  warm.stop()
  const e = jsrun()
  const t0 = performance.now()
  await e.start(record)
  const ms = performance.now() - t0
  const steps = e.events().filter((x) => x.kind === 'code.line').length
  e.stop()
  return { steps, ms }
}
window.__ready = true
