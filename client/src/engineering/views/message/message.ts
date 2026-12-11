/*
  The message view's state (docs/engineering/modules/02.md, "the message
  view"; VISUALS.md §7): one HTTP exchange drawn as it is written on the wire
  in HTTP/1.1 (RFC 9112 §2–4): the start line (request line or status line),
  one field line each, the empty line, the content. Folded from the Browser
  model's http.send / http.receive / http.lost events, or from the Sandbox's
  http.request / http.response when no browser took part. Pure: the view
  only lays this out.

  Which exchange: the one holding the selected event when there is one, else
  the latest exchange that the current step touched, else the latest before it.
*/
import type { EngineEvent } from '../../contracts.ts'
import { stepLines, upTo, inStep, type StepRange } from '../run.ts'
import type { Translator } from '../../i18n/t.ts'
import { REASONS, pathOf } from '../http.ts'

export const MESSAGE_KINDS: ReadonlySet<string> = new Set(['http.send', 'http.receive', 'http.lost', 'http.request', 'http.response'])

export type Field = readonly [string, string]

export interface Message {
  /** the event that carried it */
  seq: number
  /** the current step sent or received it (the view lights it) */
  now: boolean
  /** "GET /cart HTTP/1.1" or "HTTP/1.1 200 OK" */
  start: string
  /** the parts of the start line: method, target, version; or version, status, reason */
  parts: readonly [string, string, string]
  fields: readonly Field[]
  content: string
  /** the content's length in bytes (UTF-8), which Content-Length must say */
  bytes: number
}

export interface Exchange {
  /** the request's event: the exchange's id */
  seq: number
  url: string
  request: Message
  /** null while the answer is still on its way */
  response: Message | null
  /** the site answered but the answer never reached the browser (Browser 1.2.0's lose) */
  lost: { seq: number; now: boolean; status: number } | null
}

export interface MessageState {
  /** every exchange so far, oldest first */
  exchanges: Exchange[]
  /** the one shown; null before any request */
  shown: Exchange | null
}

const enc = new TextEncoder()
export const byteLength = (s: string) => enc.encode(s).length

const VERSION = 'HTTP/1.1'

function fieldsOf(v: unknown): Field[] {
  if (!Array.isArray(v)) return []
  return v.filter((f) => Array.isArray(f) && f.length >= 2).map((f) => [String(f[0]), String(f[1])] as const)
}

function request(e: EngineEvent, now: boolean): Message {
  const d = e.data as Record<string, unknown>
  const method = String(d.method ?? 'GET')
  const target = d.path !== undefined ? String(d.path) : pathOf(String(d.url ?? '/'))
  const content = String(d.body ?? '')
  const fields = fieldsOf(d.headers)
  if (typeof d.start === 'string') {
    // a request typed by hand: its start line exactly as written, even when broken
    const [m = '', t = '', ...rest] = d.start.split(' ')
    return { seq: e.seq, now, start: d.start, parts: [m, t, rest.join(' ')], fields, content, bytes: byteLength(content) }
  }
  return { seq: e.seq, now, start: `${method} ${target} ${VERSION}`, parts: [method, target, VERSION], fields, content, bytes: byteLength(content) }
}

function response(e: EngineEvent, now: boolean): Message {
  const d = e.data as Record<string, unknown>
  const status = Number(d.status)
  const reason = String(d.reason || REASONS[status] || '')
  const content = String(d.body ?? '')
  return {
    seq: e.seq,
    now,
    start: reason ? `${VERSION} ${status} ${reason}` : `${VERSION} ${status}`,
    parts: [VERSION, String(status), reason],
    fields: fieldsOf(d.headers),
    content,
    bytes: byteLength(content),
  }
}

/** Every exchange in the events up to the end of `step`. */
export function exchangesOf(events: readonly EngineEvent[], steps: readonly StepRange[], step: number): Exchange[] {
  const hasBrowser = events.some((e) => e.kind === 'http.send')
  const out: Exchange[] = []
  const open: Exchange[] = []
  for (const e of upTo(events, steps, step)) {
    const now = inStep(steps, step, e.seq)
    const d = e.data as Record<string, unknown>
    if (hasBrowser ? e.kind === 'http.send' : e.kind === 'http.request') {
      const x: Exchange = { seq: e.seq, url: String(d.url ?? d.path ?? ''), request: request(e, now), response: null, lost: null }
      out.push(x)
      open.push(x)
    } else if (hasBrowser ? e.kind === 'http.receive' : e.kind === 'http.response') {
      // The answer belongs to the oldest open request to its URL (the Browser model answers in order); else the oldest open one.
      const i = Math.max(0, open.findIndex((x) => d.url === undefined || x.url === d.url))
      const x = open.splice(i, 1)[0]
      if (x) x.response = response(e, now)
    } else if (hasBrowser && e.kind === 'http.lost') {
      const i = open.findIndex((x) => x.url === d.url)
      const x = i >= 0 ? open.splice(i, 1)[0] : undefined
      if (x) x.lost = { seq: e.seq, now, status: Number(d.status) }
    }
  }
  return out
}

export function messageState(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, selected?: number): MessageState {
  const exchanges = exchangesOf(events, steps, step)
  const holds = (x: Exchange, seq: number) => x.request.seq === seq || x.response?.seq === seq || x.lost?.seq === seq
  const touched = (x: Exchange) => x.request.now || !!x.response?.now || !!x.lost?.now
  const shown =
    (selected !== undefined ? exchanges.find((x) => holds(x, selected)) : undefined) ??
    [...exchanges].reverse().find(touched) ??
    exchanges[exchanges.length - 1] ??
    null
  return { exchanges, shown }
}

/**
 * The message exactly as HTTP/1.1 writes it, one line per entry (each ends in
 * CRLF on the wire; RFC 9112 §2.1): the start line, the field lines, the
 * empty line, then the content as it is.
 */
export function wireText(m: Message): string {
  return [m.start, ...m.fields.map(([n, v]) => `${n}: ${v}`), '', m.content].join('\r\n')
}

/** A field's value by name, case-insensitively (field names are; RFC 9110 §5.1). */
export function fieldOf(m: Message, name: string): string | undefined {
  const n = name.toLowerCase()
  return m.fields.find(([k]) => k.toLowerCase() === n)?.[1]
}

export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, MESSAGE_KINDS)
}

/** The content of a typed message: everything after the first empty line (CRLF or a bare LF, RFC 9112 §2.2). */
export function contentOf(text: string): string {
  const m = /\r?\n\r?\n/.exec(text)
  return m ? text.slice(m.index + m[0].length) : ''
}
