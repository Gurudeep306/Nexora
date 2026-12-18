/*
  The live design (P44, FEATURES.md B19): a jsrun run's events as the code
  design view and the sequence view read them. Pure: the same events give the
  same picture, at any step.

  - objects: every followed object (obj.create), its class, who made it and
    when, and its fields as they stand at the chosen step, with each change;
  - calls: each method call on an object (call.enter … call.exit), from the
    object that called it ("main" or a thread when no object did);
  - threads and races: which thread ran each call (thread.switch), and every
    write that lost another thread's update (obj.field with `race`).

  Calls of plain functions (no object) are kept on the stack, so a callback
  inside a method still counts as its method calling, but they are not
  messages between objects and are not drawn.
*/
import type { CodeRef, EngineEvent } from '../contracts.ts'

export interface LiveField {
  seq: number
  field: string
  value: unknown
  thread?: number
  race?: { with: number; read: number; now: number }
  at?: CodeRef
}

export interface LiveObject {
  obj: number
  cls: string
  /** the first event that shows it */
  born: number
  /** the object that made it; 0 for the main program or a thread */
  by: number
  /** the thread it was made on (0: the main program) */
  thread: number
  /** its fields at the chosen step, in the order they were first given */
  fields: Record<string, unknown>
  history: LiveField[]
}

export interface LiveCall {
  call: number
  seq: number
  /** the call.exit's seq, while it is within the chosen step */
  end?: number
  fn: string
  /** the class the method is written in (a base class for an inherited method) */
  cls?: string
  obj: number
  /** the calling object, 0 for the main program or a thread */
  from: number
  thread: number
  depth: number
  at?: CodeRef
}

export interface LiveLine {
  seq: number
  kind: 'create' | 'call' | 'return'
  from: number
  to: number
  fn?: string
  thread: number
  /** the call it belongs to */
  call?: number
}

export interface LiveDesign {
  objects: LiveObject[]
  calls: LiveCall[]
  /** the sequence: who made whom, who called whom, and each return, in order */
  lines: LiveLine[]
  /** thread ids seen (0 is the main program), in order */
  threads: number[]
  races: (LiveField & { obj: number })[]
  /** the thread running at the chosen step */
  running: number
}

interface Frame {
  call: number
  obj?: number
}

/** The design as it stands after the event with seq `upTo` (all events when left out). */
export function liveDesign(events: readonly EngineEvent[], upTo = Infinity): LiveDesign {
  const objects = new Map<number, LiveObject>()
  const calls: LiveCall[] = []
  const lines: LiveLine[] = []
  const races: LiveDesign['races'] = []
  const threads: number[] = [0]
  const stacks = new Map<number, Frame[]>()
  const open = new Map<number, LiveCall>()
  let running = 0
  const stack = (t: number) => {
    let s = stacks.get(t)
    if (!s) stacks.set(t, (s = []))
    return s
  }
  /** the object nearest the top of a thread's stack, skipping `not` (a constructor's own object) */
  const caller = (t: number, not?: number) => {
    const s = stack(t)
    for (let i = s.length - 1; i >= 0; i--) if (s[i].obj && s[i].obj !== not) return s[i].obj as number
    return 0
  }
  const meet = (obj: number, cls: string, seq: number, t: number, fields: Record<string, unknown> = {}) => {
    if (objects.has(obj)) return
    const by = caller(t, obj)
    objects.set(obj, { obj, cls, born: seq, by, thread: t, fields: { ...fields }, history: [] })
    lines.push({ seq, kind: 'create', from: by, to: obj, thread: t })
  }
  for (const e of events) {
    if (e.seq > upTo) break
    const d = e.data
    const t = typeof d.thread === 'number' ? d.thread : running
    switch (e.kind) {
      case 'thread.switch':
        running = d.thread as number
        if (!threads.includes(running)) threads.push(running)
        break
      case 'obj.create': {
        const known = objects.get(d.obj as number)
        // a constructor's call can come first; the object's class is the most derived one either way
        if (known) known.cls = String(d.cls)
        else meet(d.obj as number, String(d.cls), e.seq, t, d.fields as Record<string, unknown>)
        break
      }
      case 'call.enter': {
        const obj = typeof d.obj === 'number' ? d.obj : undefined
        if (obj !== undefined && !objects.has(obj)) meet(obj, String(d.cls ?? 'Object'), e.seq, t)
        const from = caller(t)
        stack(t).push({ call: d.call as number, obj })
        if (obj === undefined) break
        const c: LiveCall = { call: d.call as number, seq: e.seq, fn: String(d.fn), ...(d.cls ? { cls: String(d.cls) } : {}), obj, from, thread: t, depth: d.depth as number, ...(e.at ? { at: e.at } : {}) }
        calls.push(c)
        open.set(c.call, c)
        lines.push({ seq: e.seq, kind: 'call', from, to: obj, fn: c.fn, thread: t, call: c.call })
        break
      }
      case 'call.exit': {
        const s = stack(t)
        const i = s.map((f) => f.call).lastIndexOf(d.call as number)
        if (i >= 0) s.length = i
        const c = open.get(d.call as number)
        if (c) {
          open.delete(c.call)
          c.end = e.seq
          lines.push({ seq: e.seq, kind: 'return', from: c.obj, to: c.from, fn: c.fn, thread: t, call: c.call })
        }
        break
      }
      case 'obj.field': {
        const o = objects.get(d.obj as number)
        if (!o) break
        const f: LiveField = { seq: e.seq, field: String(d.field), value: d.value, ...(typeof d.thread === 'number' ? { thread: d.thread } : {}), ...(d.race ? { race: d.race as LiveField['race'] } : {}), ...(e.at ? { at: e.at } : {}) }
        o.fields[f.field] = f.value
        o.history.push(f)
        if (f.race) races.push({ ...f, obj: o.obj })
        break
      }
      case 'error':
        // an uncaught error unwinds the running thread's stack
        if (d.uncaught) stack(t).length = 0
        break
    }
  }
  return { objects: [...objects.values()], calls, lines, threads, races, running }
}

/** An object as code names it: `Slot#2`; 0 is the main program, or the thread on its own. */
export function objectName(design: LiveDesign, obj: number, thread = 0): string {
  if (!obj) return thread ? `thread ${thread}` : 'main'
  const o = design.objects.find((x) => x.obj === obj)
  return `${o?.cls ?? 'Object'}#${obj}`
}

/** The sequence as plain lines (`ParkingLot#1 → Slot#2.fits`): the tests' hand-checked form, and the text the step list speaks from. */
export function sequenceText(design: LiveDesign, withReturns = false): string[] {
  return design.lines
    .filter((l) => withReturns || l.kind !== 'return')
    .map((l) => {
      const from = objectName(design, l.from, l.thread)
      const to = objectName(design, l.to, l.thread)
      if (l.kind === 'create') return `${from} creates ${to}`
      if (l.kind === 'return') return `${from}.${l.fn} returns to ${to}`
      return `${from} → ${to}.${l.fn}`
    })
}
