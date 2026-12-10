/*
  Reporting a failure from the learner's device (phase P10;
  REVIEW-PERSPECTIVES.md §13; CONTRACTS.md C7 POST /api/engineering/errors).

  Only what helps us find the fault is sent: the lesson, the step, the engine
  and its version, the error's class and up to five function names from the
  stack. Never the error's message (it can quote the learner's code), the
  learner's code or answers, or who they are. One report per fault per page.
*/
import type { DeviceError } from '../contracts.ts'

/** The views' own version, reported when a view fails while drawing. */
export const VIEWS_VERSION = '1.0.0'

const FRAME = /^[A-Za-z_$<][A-Za-z0-9_$.<>]{0,79}$/
const NAME = /^[A-Za-z][A-Za-z0-9_]{0,47}$/

/** Function names from a stack (Chromium "at Name (…)", Firefox and Safari "Name@…"); no files, lines or text. */
export function framesOf(stack: string | undefined, max = 5): string[] {
  const out: string[] = []
  for (const line of String(stack ?? '').split('\n')) {
    const m = /^\s*at (?:async )?([^\s(]+) \(/.exec(line) ?? /^\s*([^\s@]+)@/.exec(line)
    const name = m?.[1]
    if (name && FRAME.test(name)) out.push(name)
    if (out.length >= max) break
  }
  return out
}

/** The report for an error, holding nothing of what the learner wrote. */
export function deviceError(error: unknown, at: { lesson: string; step: string; engine: string; version: string }): DeviceError {
  const e = error as { name?: unknown; stack?: unknown } | null
  const name = typeof e?.name === 'string' && NAME.test(e.name) ? e.name : 'Error'
  return { ...at, name, frames: framesOf(typeof e?.stack === 'string' ? e.stack : undefined) }
}

const sent = new Set<string>()

/** Send a report once per fault per page; a failed send is dropped (it must never trouble the learner). */
export function reportDeviceError(report: DeviceError, send: (url: string, body: string) => Promise<unknown> = defaultSend): void {
  const key = JSON.stringify(report)
  if (sent.has(key)) return
  sent.add(key)
  send('/api/engineering/errors', key).catch(() => {})
}

// The sign-in cookie goes with it only so a private site lets the report in;
// the server never reads who sent it (src/routes/engineering.js keeps counts).
function defaultSend(url: string, body: string): Promise<unknown> {
  return fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true, credentials: 'same-origin' })
}
