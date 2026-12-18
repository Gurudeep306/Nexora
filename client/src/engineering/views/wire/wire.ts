/*
  The Wire view's picture (VISUALS.md §2, §7.3 "a conversation between
  parts"): the browser, the cache when it answers, and each site, with every
  message between them as an arrow and a chip, time flowing down. Built from
  the Browser model's events (http.send, http.receive, cache.hit, cors.block)
  or, in a run with no browser, from the Sandbox's own (http.request,
  http.response). One frame per story step; the messages of the current
  step are lit, everything earlier rests in its outcome colour.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Frame, Tone } from '../../../motion/model.ts'
import { motion } from '../../../motion/record.ts'
import { responseChip } from '../grammar.ts'
import { hostOf, pathOf, statusText } from '../http.ts'

/** The reason words alone ("OK"): the chip puts the code in front itself. */
const reasonOf = (status: number, reason?: string) => statusText(status, reason).slice(String(status).length).trim()
import { inStep, stepLines, type StepRange } from '../run.ts'

/** The kinds the Wire draws (and lists for screen readers). */
export const WIRE_KINDS: ReadonlySet<string> = new Set(['http.send', 'http.receive', 'http.lost', 'cache.hit', 'cors.block', 'http.request', 'http.response', 'redirect.follow', 'fetch.start'])

interface Msg {
  /** the event this message is drawn for */
  seq: number
  from: string
  to: string
  text: string
  /** its colour at rest */
  rest: Tone
  /** a request (lit when current) or an answer (keeps its outcome) */
  request: boolean
  blocked?: boolean
}

const BROWSER = '@browser'
const CACHE = '@cache'

/** Every message of the whole run, in order (the layout reserves room for all of them from the start). */
export function wireMessages(events: readonly EngineEvent[], t: Translator): { actors: string[]; names: Record<string, string>; msgs: Msg[] } {
  const hasBrowser = events.some((e) => e.kind === 'http.send' || e.kind === 'cache.hit')
  const msgs: Msg[] = []
  const actors: string[] = [BROWSER]
  const names: Record<string, string> = { [BROWSER]: t('eng.ui.view.browser'), [CACHE]: t('eng.ui.wire.cache') }
  const site = (url: string) => {
    const h = hostOf(url) || t('eng.ui.view.server')
    if (!actors.includes(h)) actors.push(h)
    names[h] = h
    return h
  }
  if (events.some((e) => e.kind === 'cache.hit')) actors.push(CACHE)
  for (let i = 0; i < events.length; i++) {
    const e = events[i]
    const d = e.data as Record<string, unknown>
    if (hasBrowser) {
      if (e.kind === 'http.send') {
        msgs.push({ seq: e.seq, from: BROWSER, to: site(String(d.url)), text: `${d.method} ${pathOf(String(d.url))}`, rest: 'base', request: true })
      } else if (e.kind === 'http.receive') {
        // A response the page may not read (CORS) is drawn blocked where it lands.
        let blocked = false
        for (let j = i + 1; j < events.length; j++) {
          const k = events[j].kind
          if (k === 'cors.block' && (events[j].data as Record<string, unknown>).url === d.url) blocked = true
          if (k === 'http.send' || k === 'fetch.done' || k === 'page.load') break
        }
        const chip = responseChip(Number(d.status), reasonOf(Number(d.status)))
        msgs.push({
          seq: e.seq,
          from: site(String(d.url)),
          to: BROWSER,
          text: blocked ? t('eng.ui.blocked', { reason: 'CORS' }) : chip.text,
          rest: blocked ? 'error' : chip.tone,
          request: false,
          blocked,
        })
      } else if (e.kind === 'http.lost') {
        // The site answered, but the answer never reached the browser: drawn cut, in the error colour.
        msgs.push({ seq: e.seq, from: site(String(d.url)), to: BROWSER, text: t('eng.ui.wire.lost', { status: String(d.status) }), rest: 'error', request: false, blocked: true })
      } else if (e.kind === 'cache.hit') {
        msgs.push({ seq: e.seq, from: CACHE, to: BROWSER, text: t('eng.ui.wire.from-cache'), rest: 'done', request: false })
      }
    } else if (e.kind === 'http.request') {
      msgs.push({ seq: e.seq, from: BROWSER, to: site(String(d.url ?? '')), text: `${d.method} ${d.path}`, rest: 'base', request: true })
    } else if (e.kind === 'http.response') {
      const to = msgs.length ? msgs[msgs.length - 1].to : site('')
      const chip = responseChip(Number(d.status), reasonOf(Number(d.status), String(d.reason ?? '')))
      msgs.push({ seq: e.seq, from: to, to: BROWSER, text: chip.text, rest: chip.tone, request: false })
    }
  }
  // The cache sits between the browser and the sites it stands in for.
  if (actors.includes(CACHE)) {
    actors.splice(actors.indexOf(CACHE), 1)
    actors.splice(1, 0, CACHE)
  }
  return { actors, names, msgs }
}

/** The block id of a message's chip (for selection). */
export const chipId = (seq: number) => `w${seq}:chip`

/** One frame per story step. */
export function wireFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): Frame[] {
  const { actors, names, msgs } = wireMessages(events, t)
  const m = motion({ id: 'eng-wire', eyebrow: '', title: '' })
  const w = m.wire('wire', actors.map((a) => names[a]))
  let next = 0
  const sent: Msg[] = []
  steps.forEach((s, k) => {
    while (next < msgs.length && msgs[next].seq <= s.to) {
      const msg = msgs[next++]
      w.send(names[msg.from], names[msg.to], { id: `w${msg.seq}`, text: msg.text, tone: msg.rest, blocked: msg.blocked })
      sent.push(msg)
    }
    // Light this step's requests; answers keep their outcome; earlier requests rest.
    for (const msg of sent) w.mark(`w${msg.seq}`, msg.request && inStep(steps, k, msg.seq) ? 'active' : msg.rest)
    m.step(String(k))
  })
  return m.done().frames
}

/** The event a chip stands for, from its block id. */
export function seqOfBlock(id: string): number | null {
  const m = /^w(\d+):chip$/.exec(id)
  return m ? Number(m[1]) : null
}

/** The chip to ring for a selected event: its own, or the nearest message of the same request. */
export function blockForSeq(events: readonly EngineEvent[], seq: number | undefined, t: Translator): string | null {
  if (seq === undefined) return null
  const { msgs } = wireMessages(events, t)
  const own = msgs.find((x) => x.seq === seq)
  if (own) return chipId(own.seq)
  // An event inside a request (the server's own work): the request's message.
  const before = [...msgs].reverse().find((x) => x.seq < seq)
  return before ? chipId(before.seq) : null
}

/** The Wire's step list (CONTRACTS.md C5). */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, WIRE_KINDS)
}
