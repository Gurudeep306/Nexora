/*
  Nexora Motion, compiler: a program run as a figure. run.ts tells what happens;
  this file decides which moments are a step, says why, and turns the records into
  a picture (records/picture.ts). Chapters 9 and 10 differ only in their `focus`.
*/
import { motion } from '../../record.ts'
import type { Arrow, Picture, Rec, RecordLesson, Row, Tone } from '../records/picture.ts'
import { readProgram } from './lang.ts'
import { isAddress, run, slotsOf, valueText, type Cell, type Event, type Frame, type Passing, type Scoping, type Slot, type Value } from './run.ts'

export interface Play {
  program: string[]
  scoping?: Scoping
  passing?: Passing
  /** What the steps are about: how names are found, how arguments travel, the records themselves, or where data lives. */
  focus: 'names' | 'passing' | 'calls' | 'memory'
  /** Links to draw. */
  links?: ('control' | 'access')[]
  /** Globals, stack and heap drawn apart. */
  areas?: boolean
  /** The last step also says what the other rules print. */
  compare?: 'scoping' | 'passing'
  /** Records outlive their call when a procedure still needs them. */
  keep?: boolean
}

export const PASSING: [Passing, string][] = [
  ['value', 'Value'],
  ['reference', 'Reference'],
  ['result', 'Value-result'],
  ['name', 'Name'],
  ['need', 'Need'],
]
export const SCOPING: [Scoping, string][] = [
  ['static', 'Static scope'],
  ['dynamic', 'Dynamic scope'],
]
export const said = (r: { out: string[]; gone?: string }) => (r.gone ? `${[...r.out, 'then it fails'].join(', ')}` : r.out.join(', ') || 'nothing')

const MAX = 40
const recId = (f: Frame) => `r${f.n}`
const cellId = (c: Cell) => `c${c.id}`
const recName = (f: Frame) => (f.n ? f.fn : 'the globals')
const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`)

export function play(id: string, d: Play): RecordLesson {
  const p = readProgram(d.program)
  const scoping = d.scoping ?? 'static', passing = d.passing ?? 'value'
  const m = motion({ id, eyebrow: d.focus === 'calls' || d.focus === 'memory' ? 'Runtime' : 'Scope', title: 'Run the program', code: { lang: 'C', lines: d.program } })
  const pictures: Picture[] = []
  const heap: Cell[] = []
  const printed: string[] = []
  const prints = p.lines.some((l) => /\bprint\s*\(/.test(l))
  const tone = new Map<string, Tone>()
  let why: string[] = []
  const statics: Slot[] = []

  const add = (s: string) => {
    if (s && !why.includes(s)) why.push(s)
  }
  const light = (key: string, t: Tone) => {
    if (tone.get(key) !== 'now' && tone.get(key) !== 'bad') tone.set(key, t)
  }

  /** The row a slot is drawn as, and the arrow out of it. */
  function rowsOf(s: Slot, f: Frame, arrows: Arrow[]): Row[] {
    const own = `${recId(f)}.${s.name}`
    const row = (rid: string, name: string, value: string): Row => ({ id: rid, name, value, tone: tone.get(rid) })
    const holds = (rid: string, name: string, v: Value | null): Row => {
      if (isAddress(v)) arrows.push({ id: rid, from: rid, to: cellId(v.to), side: 'right', tone: tone.get(rid) === 'now' ? 'now' : undefined })
      return row(rid, name, valueText(v))
    }
    if (s.thunk) return [row(own, s.name, s.thunk.memo === undefined ? s.text! : valueText(s.thunk.memo))]
    if (s.cells) {
      if (s.cells[0].home === f || !s.mode) return s.cells.map((c) => holds(cellId(c), c.name, c.value))
      arrows.push({ id: own, from: own, to: cellId(s.cells[0]), side: 'right' })
      return [row(own, s.name, `→ ${s.text}`)]
    }
    const c = s.cell!
    if (c.home === f && c.name === s.name) return [holds(cellId(c), s.name, c.value)]
    const at = c.home === f ? [row(cellId(c), c.name, valueText(c.value))] : []
    arrows.push({ id: own, from: own, to: cellId(c), side: 'right', tone: tone.get(own) === 'now' ? 'now' : undefined })
    return [row(own, s.name, `→ ${c.name}`), ...at]
  }

  function draw(stack: Frame[], leaving?: Frame): Picture {
    const arrows: Arrow[] = []
    const vars = (f: Frame) => slotsOf(f).filter((s) => !s.proc && !(s.fixed && d.areas))
    const rec = (f: Frame): Rec => ({ id: recId(f), name: f.n ? f.label : 'globals', tone: f === leaving ? 'gone' : tone.get(recId(f)), rows: vars(f).flatMap((s) => rowsOf(s, f, arrows)) })
    const all = leaving ? [...stack, leaving] : stack
    const shown = all.filter((f) => f.n || (!d.areas && vars(f).length))
    const column = shown.map(rec)
    const there = new Set(column.map((r) => r.id))
    // Beside reference arrows the links keep to the other side.
    const linkSide = d.focus === 'passing' ? 'left' : 'right'
    for (const f of shown) {
      const join = (kind: 'control' | 'access', to: Frame | null, side: 'left' | 'right') => {
        const aid = `${kind}:${f.n}`
        if (d.links?.includes(kind) && to && there.has(recId(to))) arrows.push({ id: aid, from: recId(f), to: recId(to), side, dash: kind === 'access', tone: tone.get(aid) })
      }
      join('control', f.control, 'left')
      join('access', f.access, linkSide)
    }
    const areas = d.areas
      ? [
          { id: 'static', title: 'Static', records: [{ id: 'r0', name: 'globals', rows: [...vars(stack[0]).flatMap((s) => rowsOf(s, stack[0], arrows)), ...statics.flatMap((s) => rowsOf(s, s.cell!.home!, arrows))] }].filter((r) => r.rows.length) },
          { id: 'stack', title: 'Stack', records: column },
          { id: 'heap', title: 'Heap', records: heap.map((c) => ({ id: cellId(c), name: c.name, note: `holds ${valueText(c.value)}`, tone: tone.get(cellId(c)), rows: [] })) },
        ]
      : [{ id: 'stack', records: column }]
    return { areas, arrows, ...(prints ? { out: [...printed] } : {}) }
  }

  function step(title: string, text: string, line: number, stack: Frame[], leaving?: Frame) {
    if (m.frames.length >= MAX - 1) throw new Error('That run has too many steps to draw. Use a shorter program or smaller numbers.')
    m.step(clip(title, 60), clip(text, 260), { line })
    pictures.push(draw(stack, leaving))
    tone.clear()
    why = []
  }

  /** Where a name was found, in words; nothing for a variable of the running procedure. */
  function found(name: string, path: Frame[], frame: Frame, value?: Value): string {
    if (path.length < 2) return ''
    path.forEach((f, i) => {
      light(recId(f), f === frame ? 'new' : 'seen')
      if (i < path.length - 1) tone.set(`${scoping === 'static' ? 'access' : 'control'}:${f.n}`, 'now')
    })
    // Chapter 10's second lesson knows how a global is found; its steps are about the arguments.
    if (d.focus === 'passing' && scoping === 'static' && !frame.n) return value === undefined ? '' : `The global ${name} is ${valueText(value)}.`
    const at = recName(frame)
    const is = value === undefined ? '' : `: ${name} is ${valueText(value)}`
    const no = `${recName(path[0])} has no ${name}`
    const has = `${frame.n ? `${at} has it` : 'the globals have it'}${is}.`
    const skipped = [...new Set(path.slice(1, -1).map(recName))].join(' or ')
    if (scoping === 'static') return path.length === 2 ? `${no}. In the text around it, ${has}` : `${no}, nor has ${skipped} around it. Further out, ${has}`
    if (path.length === 2) return frame.n ? `${no}. Its caller ${has}` : `${no} and no caller, but ${has}`
    return `${no}, nor has ${skipped}, which ${path.length > 3 ? 'called on the way' : 'called it'}. ${frame.n ? `Before that, ${has}` : has[0].toUpperCase() + has.slice(1)}`
  }

  /** Only the newest lookup keeps the accent. */
  const quieten = () => tone.forEach((t, k) => t === 'now' && k.startsWith('c') && !k.includes(':') && tone.set(k, 'new'))

  const passed = (s: Slot): string => {
    const from = s.text!
    if ((s.mode === 'value' || s.mode === 'result') && from === valueText(s.cell!.value)) return `${s.name} starts at ${from}.`
    if (s.mode === 'value') return `${s.name} gets a copy of ${from}: ${valueText(s.cell!.value)}.`
    if (s.mode === 'reference') return s.cell?.name === 'temp' ? `${from} is not a variable, so ${s.name} names a temporary cell that holds ${valueText(s.cell.value)}.` : `${s.name} is another name for ${s.cells ? from : s.cell!.name}.`
    if (s.mode === 'result') return s.origin ? `${s.name} gets a copy of ${from}: ${valueText(s.cell!.value)}. It goes back at the end.` : `${s.name} gets ${from}: ${valueText(s.cell!.value)}. There is no variable to copy back to.`
    if (s.mode === 'name') return `${s.name} stands for the text ${from}. Nothing is worked out yet.`
    return `${s.name} stands for ${from}, to be worked out once, at the first use.`
  }

  function called(f: Frame, stack: Frame[]): string {
    const by = recName(f.control!)
    if (f.fn === 'main') {
      const own = p.fns.filter((x) => x.inside === 'main').length
      return d.links?.length ? (own ? 'The first record. The other procedures are written inside main.' : 'The first record. No procedure called main.') : 'The first record goes on the stack. It holds the variables of main.'
    }
    if (d.focus === 'passing') return slotsOf(f).filter((s) => s.mode).map(passed).join(' ') || `${f.fn} has no parameters.`
    if (d.links?.includes('access') && d.links.includes('control')) {
      const a = f.access!
      const same = a === f.control
      // A procedure that came as an argument keeps the link it had where it was named.
      if (a.n && a !== [...stack].reverse().find((x) => x.fn === a.fn)) return `Control link: to the caller, ${f.control!.label}. ${f.fn} was handed over as an argument while ${a.label} ran, and it brought that access link along. The newest record of ${a.fn} would be wrong.`
      return a.n ? (same ? `${f.fn} is written inside ${by}, which also calls it. Both links go to the same record.` : `Control link: to the caller, ${by}. Access link: ${f.fn} is written inside ${recName(a)}, so to the newest record of ${recName(a)}.`) : `Control link: to the caller, ${by}. ${f.fn} is written at the outermost level, so the access link leads to the globals.`
    }
    if (d.focus === 'names') return scoping === 'static' ? `A name that ${f.fn} lacks is looked up in the text around it: ${recName(f.access!)}.` : `A name that ${f.fn} lacks is looked up in its caller: ${by}.`
    const has = slotsOf(f).filter((s) => s.mode).map((s) => s.name)
    return `A new record goes on top${has.length ? `, with its own ${has.join(' and ')}` : ''}. ${by} waits under it.`
  }

  const drawn = (c: Cell) => light(cellId(c), 'now')

  const on = (e: Event, stack: Frame[]) => {
    const top = stack[stack.length - 1]
    switch (e.t) {
      case 'start':
        return
      case 'call': {
        const { frame: f } = e
        light(recId(f), 'now')
        if (f.fn === 'main') step('main starts', called(f, stack), e.line, stack)
        else step(`${recName(f.control!)} calls ${f.label}`, called(f, stack), e.line, stack)
        return
      }
      case 'let': {
        if (e.slot.fixed && !statics.includes(e.slot)) {
          statics.push(e.slot)
          if (d.focus === 'memory') {
            drawn(e.slot.cell!)
            step(`${e.slot.name} is static`, `One cell for the whole run. Later calls of ${e.frame.fn} find it as they left it.`, e.line, stack)
          }
          return
        }
        if (!e.frame.n || e.slot.fixed) return
        const cells = e.slot.cells ?? [e.slot.cell!]
        cells.forEach((c) => light(cellId(c), 'new'))
        if (d.focus === 'memory' && !e.slot.cells && e.slot.cell!.value !== null) {
          drawn(e.slot.cell!)
          step(isAddress(e.slot.cell!.value) ? `${e.slot.name} leads to ${e.slot.cell!.value.to.name}` : `${e.slot.name} = ${valueText(e.slot.cell!.value)}`, why.join(' ') || `A local variable: it lives in the record of ${e.frame.fn} and dies with it.`, e.line, stack)
        }
        return
      }
      case 'new':
        heap.push(e.cell)
        light(cellId(e.cell), 'new')
        add('new takes a cell from the heap. No record owns it, so it stays when the call ends.')
        return
      case 'read': {
        const { slot, frame, path } = e
        if (slot.proc) return
        add(found(slot.cells ? e.cell.name : slot.name, path, frame, e.value))
        if (path.length > 1) quieten()
        if (path.length > 1 && slot.cell && slot.cell.home === frame) light(cellId(slot.cell), 'now')
        if (path.length === 1 && d.focus === 'passing' && slot.mode) {
          if (slot.mode === 'reference' && slot.cell) {
            light(`${recId(frame)}.${slot.name}`, 'seen')
            light(cellId(slot.cell), 'seen')
            add(`${slot.name} is another name for ${slot.cell.name}, which holds ${valueText(e.value)}.`)
          } else if (slot.cell && !slot.cells) add(`${slot.name} has a cell of its own, which holds ${valueText(e.value)}.`)
        }
        return
      }
      case 'work': {
        light(`${recId(top)}.${e.slot.name}`, 'now')
        const v = valueText(e.value)
        // The parts were found on the way; the whole says more.
        why = why.filter((s) => !s.includes('which holds'))
        add(e.slot.mode === 'name' ? `${e.slot.name} means ${e.slot.text}, worked out now: ${v}.` : e.again ? `${e.slot.name} was worked out before, so it stays ${v}.` : `The first use of ${e.slot.name}: ${e.slot.text} is worked out now and kept: ${v}.`)
        return
      }
      case 'keep':
        light(`${recId(top)}.${e.slot.name}`, 'now')
        step(`${e.slot.name} becomes ${valueText(e.value)}`, [...why, `Only the kept value of ${e.slot.name} changes. The argument ${e.slot.text} is not touched.`].join(' '), e.line, stack)
        return
      case 'set': {
        const v = valueText(e.cell.value)
        const quiet = e.path.length < 2 && (!e.slot?.mode || e.slot.mode === 'value') && e.slot !== null
        if ((d.focus === 'names' && quiet) || (d.focus === 'calls' && e.path.length < 2)) {
          light(cellId(e.cell), 'new')
          return
        }
        const s = e.slot
        const head = s && s.name !== e.cell.name && !s.cells ? `${s.name} = ${v} changes ${e.cell.name}` : `${e.cell.name} becomes ${v}`
        let text = ''
        if (!s) text = `The address leads to ${e.cell.name}, so that cell changes.`
        else if (s.thunk) text = s.text === e.cell.name ? `${s.name} means ${s.text}, so ${s.text} gets the value.` : `${s.name} means ${s.text}. That is ${e.cell.name} now, so ${e.cell.name} gets the value.`
        else if (s.mode === 'reference' && e.cell.name === 'temp') text = `The cell of ${s.text} changes. No variable shares it, so the change is lost when the call ends.`
        else if (s.mode === 'reference' && e.cell.home !== e.frame) {
          light(`${recId(e.frame!)}.${s.name}`, 'seen')
          text = `${s.name} is another name for ${e.cell.name}, so ${e.cell.home!.n ? `the ${e.cell.name} of ${recName(e.cell.home!)}` : `the global ${e.cell.name}`} changes at once.`
        } else if (e.path.length > 1) {
          // x = x + 1: the reading has just told where x is.
          const told = why.some((x) => x.includes(` has no ${s.name}`) || x.startsWith(`The global ${s.name} `))
          const where = found(s.name, e.path, e.frame!)
          text = told ? `The new value goes to the same ${s.name}.` : where ? `${where} That one changes.` : `${s.name} is a global, and every procedure sees the change.`
        } else text = s.fixed ? 'A static variable: the change is still there at the next call.' : s.mode === 'result' ? `Only the copy in ${recName(e.frame!)} changes. ${s.origin ? `${s.origin.name} waits for the end of the call.` : ''}` : s.mode ? `Only the copy in ${recName(e.frame!)} changes.` : `It is ${recName(e.frame!)}’s own variable.`
        drawn(e.cell)
        // What was read to work out the value, then where it goes.
        const read = s?.mode ? why.filter((x) => !x.startsWith(`${s.name} is another name`) && !x.startsWith(`${s.name} has a cell`)) : why
        const words = [...read, text.trim()]
        while (words.join(' ').length > 260 && words.length > 1) words.shift()
        step(head, words.join(' '), e.line, stack)
        return
      }
      case 'print': {
        printed.push(e.text)
        while (why.join(' ').length > 260) why.pop()
        step(`Print ${e.text}`, why.join(' ') || `${recName(top)} prints its own values.`, e.line, stack)
        return
      }
      case 'back':
        light(`${recId(e.frame)}.${e.slot.name}`, 'seen')
        light(cellId(e.slot.cell!), 'seen')
        drawn(e.cell)
        step(`Copy ${e.slot.name} back into ${e.cell.name}`, `The call is over: ${e.cell.name} becomes ${valueText(e.cell.value)}${e.old === e.cell.value ? ', the value it had' : `, and its ${valueText(e.old)} is lost`}.`, e.line, stack)
        return
      case 'gone':
        light(recId(e.frame), 'bad')
        step(`${e.name} is gone`, `${e.name} was kept in the record of ${e.frame.fn}, and that record left the stack when ${e.frame.fn} returned.`, e.line, stack, e.frame)
        return
      case 'return': {
        const { frame: f } = e
        if (f.fn === 'main' && f.control?.n === 0) return void last(f, stack, e.line)
        if (d.focus === 'names' || d.focus === 'passing') return void (why = [])
        const v = e.value === null ? '' : isAddress(e.value) ? ` the address of ${e.value.to.name}` : ` ${valueText(e.value)}`
        step(`${f.label} returns${v}`, `Its record leaves the stack${slotsOf(f).some((s) => !s.proc && !s.fixed) ? ', and its variables with it' : ''}. ${recName(f.control!)} goes on.`, e.line, stack, f)
      }
    }
  }

  function last(main: Frame, stack: Frame[], line: number) {
    const all = [...stack, main]
    if (!prints) return step('main ends', 'The last record leaves, and the stack is empty.', line, all)
    const result = printed.join(', ') || 'nothing'
    let text = 'Read the printed values in order: that is the answer.'
    if (d.compare) {
      const others = (d.compare === 'scoping' ? SCOPING : PASSING).filter(([k]) => k !== (d.compare === 'scoping' ? scoping : passing))
      text = others
        .map(([k, name]) => {
          let r: string
          try {
            r = said(run(p, { scoping, passing, keep: d.keep, [d.compare!]: k }))
          } catch {
            r = 'an error'
          }
          return `${d.compare === 'passing' ? `By ${name.toLowerCase()}` : name}: ${r === result ? 'the same' : r}.`
        })
        .join(' ')
    }
    step(`It prints ${result}`, text, line, all)
  }

  run(p, { scoping, passing, keep: d.keep }, on)
  return { ...m.done(), pictures }
}
