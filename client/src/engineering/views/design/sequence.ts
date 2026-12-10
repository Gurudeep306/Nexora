/*
  The sequence view's pictures (P44 step 3 and 4; FEATURES.md B19): the run's
  objects as actors across the top, and each object made, method called and
  call returned as a message, one per row, written as the run goes, drawn
  by Nexora Motion's `wire`. The current step's messages are lit. With
  threads (13-07), a `timeline` above it has a lane per thread showing which
  one ran at each step, and a lost update's message is drawn in the error
  colour, so the race is seen step by step.

  A constructor's own call is folded into its "new" message (UML draws the
  creation as one arrow), and its return is left out.
*/
import { motion } from '../../../motion/record.ts'
import type { Frame } from '../../../motion/model.ts'
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import { liveDesign, objectName, type LiveDesign, type LiveLine } from '../../design/live.ts'
import type { StepRange } from '../run.ts'
import { STATES } from '../grammar.ts'

export interface SequenceMessage {
  seq: number
  from: string
  to: string
  text: string
  kind: LiveLine['kind']
  /** a write in it lost another thread's update */
  race?: boolean
}

/** The messages of a whole run, in order, with the actors in the order they first appear. */
export function sequenceMessages(events: readonly EngineEvent[], t: Translator): { actors: string[]; msgs: SequenceMessage[]; design: LiveDesign } {
  const d = liveDesign(events)
  const made = new Set(d.lines.filter((l) => l.kind === 'create').map((l) => l.to))
  const ctor = new Set(d.calls.filter((c) => c.fn === 'constructor' && made.has(c.obj)).map((c) => c.call))
  // a call whose run wrote a field that lost an update (the race happens inside it)
  const raced = new Set<number>()
  for (const r of d.races) {
    const c = [...d.calls].reverse().find((x) => x.obj === r.obj && x.seq <= r.seq && (x.end === undefined || x.end >= r.seq))
    if (c) raced.add(c.call)
  }
  const actors: string[] = []
  const see = (name: string) => {
    if (!actors.includes(name)) actors.push(name)
    return name
  }
  const msgs: SequenceMessage[] = []
  for (const l of d.lines) {
    if (l.call !== undefined && ctor.has(l.call)) continue
    const from = see(objectName(d, l.from, l.thread))
    const to = see(objectName(d, l.to, l.thread))
    const cls = d.objects.find((o) => o.obj === l.to)?.cls ?? ''
    const text = l.kind === 'create' ? t('eng.ui.code-design.seq.new', { cls }) : l.kind === 'call' ? t('eng.ui.code-design.seq.call', { fn: l.fn ?? '' }) : t('eng.ui.code-design.seq.return', { fn: l.fn ?? '' })
    msgs.push({ seq: l.seq, from, to, text, kind: l.kind, ...(l.call !== undefined && raced.has(l.call) && l.kind === 'return' ? { race: true } : {}) })
  }
  return { actors, msgs, design: d }
}

export const seqChip = (seq: number) => `q${seq}:chip`
export function seqOfChip(id: string): number | null {
  const m = /^q(\d+):chip$/.exec(id)
  return m ? Number(m[1]) : null
}

/** One picture per story step: the messages so far, this step's lit; with threads, the lanes above. */
export function sequenceFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): { frames: Frame[]; titles: string[] } {
  const { actors, msgs, design } = sequenceMessages(events, t)
  const m = motion({ id: 'eng-sequence', eyebrow: '', title: '' })
  const threads = design.threads.length > 1 ? design.threads : null
  const lanes = threads ? m.timeline('threads', { lanes: threads.map((n) => (n ? t('eng.ui.code-design.thread', { n }) : t('eng.ui.code-design.main'))) }) : null
  const w = actors.length ? m.wire('sequence', actors) : null
  let next = 0
  const sent: SequenceMessage[] = []
  const titles: string[] = []
  let bar: { id: string; thread: number } | null = null
  steps.forEach((s, k) => {
    while (w && next < msgs.length && msgs[next].seq <= s.to) {
      const msg = msgs[next++]
      w.send(msg.from, msg.to, { id: `q${msg.seq}`, text: msg.text, tone: msg.race ? STATES.blocked.tone : 'base' })
      sent.push(msg)
    }
    for (const msg of sent) w!.mark(`q${msg.seq}`, msg.race ? STATES.blocked.tone : msg.seq >= s.from ? STATES.current.tone : 'base')
    if (lanes && threads) {
      // the thread running at the end of this step gets this step's slice of its lane
      const running = liveDesign(events, s.to).running
      const lane = threads.indexOf(running)
      if (bar && bar.thread === running) lanes.extend(bar.id, k + 1)
      else {
        if (bar) m.block(bar.id).tone = 'muted'
        bar = { id: lanes.bar(t('eng.ui.code-design.thread-ran'), k, k + 1, { lane, id: `lane${k}`, tone: STATES.current.tone }), thread: running }
      }
      lanes.clock(k + 1)
    }
    const title = t('eng.ui.step-of', { step: k + 1, total: steps.length })
    titles.push(title)
    m.step(title)
  })
  return { frames: m.done().frames, titles }
}
