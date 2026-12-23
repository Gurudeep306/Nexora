/*
  Nexora Motion, compiler: the pictures of chapter 10 (Part H). `run` runs a program
  under a scope rule and a passing rule, `pair` runs it under two rules at once and
  `all` lists every rule. `boxes` draws the text itself: procedures inside procedures.
*/
import { motion } from '../../record.ts'
import { view, type Control, type Input, type Task, type Views } from '../view.ts'
import type { Box, Picture, Rec, RecordLesson, Row } from '../records/picture.ts'
import { readProgram, type Program, type Stmt } from '../runtime/lang.ts'
import { PASSING, play, said, SCOPING, type Play } from '../runtime/scene.ts'
import { run, type Passing, type Scoping } from '../runtime/run.ts'

type Lines = { name: string; lines: string[] }
const programs = (tries: Lines[]): Control => ({ kind: 'lines', key: 'program', label: 'Your own program', tries, max: 700 })
const nameOf = <T extends string>(all: [T, string][], k: T) => all.find(([x]) => x === k)![1]

/* ── One run ─────────────────────────────────────────────────────────────── */

interface Run extends Omit<Play, 'program'> {
  program?: string[]
  tries?: Lines[]
  /** Which rules the reader may change. */
  choose?: ('scoping' | 'passing')[]
  /** Leave out the editor. */
  fixed?: boolean
}

export const runView = (id: string) =>
  view<Run>({
    controls: (d) => {
      const out: Control[] = []
      if (!d.fixed) out.push(programs(d.tries ?? [{ name: 'This program', lines: d.program! }]))
      if (d.choose?.includes('scoping')) out.push({ kind: 'choice', key: 'scoping', label: 'Scope rule', options: SCOPING, value: d.scoping })
      if (d.choose?.includes('passing')) out.push({ kind: 'choice', key: 'passing', label: 'Passing rule', options: PASSING, value: d.passing })
      return out
    },
    make: (d, i) => {
      const program = i.program?.split('\n') ?? d.program ?? d.tries![0].lines
      const scoping = (i.scoping ?? d.scoping) as Scoping | undefined
      const links: Play['links'] = d.links ?? (d.focus === 'names' ? [scoping === 'dynamic' ? 'control' : 'access'] : undefined)
      return play(id, { ...d, program, scoping, passing: (i.passing ?? d.passing) as Passing | undefined, links })
    },
  })

/* ── The same program under two passing rules, step beside step ──────────── */

/** "x = 5 changes a" beside "x becomes 5": the same value, in two different cells. */
const CHANGES = /^(\S+) = (\S+) changes (\S+)$/
const same = (f: string, g: string) => [[f, g], [g, f]].some(([p, q]) => p.replace(CHANGES, '$1 becomes $2') === q)

function pair(program: string[], a: Passing, b: Passing, scoping?: Scoping): RecordLesson {
  const one = play('scope-a', { program, passing: a, scoping, focus: 'passing' })
  const two = play('scope-b', { program, passing: b, scoping, focus: 'passing' })
  const [A, B] = [nameOf(PASSING, a), nameOf(PASSING, b)]
  const m = motion({ id: 'scope-pair', eyebrow: 'Scope', title: `${A} beside ${B.toLowerCase()}`, code: { lang: 'C', lines: program } })
  const pictures: Picture[] = []
  const side = (p: Picture, key: string, title: string): Pick<Picture, 'areas' | 'arrows'> => {
    const id = (s: string) => `${key}.${s}`
    const printed: Rec = { id: id('out'), name: 'printed', note: p.out?.join(', ') || '-', rows: [] }
    return {
      areas: [{ id: key, title, records: [printed, ...p.areas[0].records.map((r) => ({ ...r, id: id(r.id), rows: r.rows.map((q) => ({ ...q, id: id(q.id) })) }))] }],
      arrows: p.arrows.map((w) => ({ ...w, id: id(w.id), from: id(w.from), to: id(w.to) })),
    }
  }
  const isBack = (s: string) => s.startsWith('Copy ')
  let i = 0, j = 0, apart = false
  while (i < one.frames.length || j < two.frames.length) {
    const [f, g] = [one.frames[i], two.frames[j]]
    const [saysA, saysB] = [f?.note.text ?? '', g?.note.text ?? '']
    const [backA, backB] = [!!f && isBack(f.note.title), !!g && isBack(g.note.title)]
    // Copying back is a step that only one of the two rules may have.
    const both = backA === backB
    if (!f || !g || (both && f.note.line !== g.note.line)) throw new Error('Under the two rules this program takes different ways through the code, so the runs cannot stand side by side. Run it under one rule at a time.')
    const [pa, pb] = [one.pictures[both || backA ? i : i - 1], two.pictures[both || backB ? j : j - 1]]
    const [x, y] = [side(pa, 'a', A), side(pb, 'b', B)]
    const end = i === one.frames.length - 1 && j === two.frames.length - 1
    let title: string, text: string
    if (end) {
      const [p, q] = [pa.out?.join(', ') || 'nothing', pb.out?.join(', ') || 'nothing']
      title = p === q ? `Both print ${p}` : `${A}: ${p}. ${B}: ${q}`
      text = p === q ? 'This program cannot tell the two rules apart: while the call ran, nobody looked at a cell through a second name.' : 'During the call one cell was reached under two names. That is the only way to tell the two rules apart.'
      if (![a, b].every((r) => r === 'reference' || r === 'result')) text = p === q ? 'This program cannot tell the two rules apart.' : 'Compare the cells of the caller at the end of the call.'
    } else if (!both) {
      const only = backA ? f : g
      title = only.note.title
      text = `Only ${(backA ? A : B).toLowerCase()} does this. ${backA ? saysA : saysB}`
    } else if (f.note.title === g.note.title && saysA === saysB) [title, text] = [f.note.title, saysA]
    else if (f.note.title === g.note.title) {
      title = f.note.title
      text = `${A}: ${saysA} ${B}: ${saysB}`
      if (text.length > 260) text = `${A}: ${saysA.split('. ').slice(-1)[0]} ${B}: ${saysB.split('. ').slice(-1)[0]}`
    } else if (same(f.note.title, g.note.title)) {
      const [, what, value, cell] = CHANGES.exec(f.note.title) ?? CHANGES.exec(g.note.title)!
      title = `${what} = ${value} in both`
      text = [[A, f.note.title], [B, g.note.title]].map(([rule, t]) => (CHANGES.test(t) ? `${rule}: ${cell} changes at once.` : `${rule}: only the copy changes.`)).join(' ')
    } else {
      title = apart ? 'The two runs differ' : 'Here the two runs part'
      apart = true
      text = `${A}: ${f.note.title}. ${B}: ${g.note.title}.`
    }
    m.step(title, text, { line: (backB ? g : f).note.line })
    pictures.push({ areas: [...x.areas, ...y.areas], arrows: [...x.arrows, ...y.arrows] })
    if (both || backA) i++
    if (both || backB) j++
  }
  return { ...m.done(), pictures }
}

/* ── Every rule, one line each ───────────────────────────────────────────── */

const MEANS: Record<Passing | Scoping, string> = {
  value: 'Copies go in, and nothing comes back.',
  reference: 'The parameter is a second name for the caller’s own cell.',
  result: 'Copies go in, and the last values are copied back when the call ends.',
  name: 'The parameter stands for the text of the argument, worked out again at every use.',
  need: 'The argument is worked out at its first use, and that value is kept.',
  static: 'A missing name is looked up in the text around the procedure.',
  dynamic: 'A missing name is looked up in the callers, newest first.',
}
interface Rule {
  scoping?: Scoping
  passing?: Passing
}
function all(lines: string[], rules: Rule[]): RecordLesson {
  const p = readProgram(lines)
  const m = motion({ id: 'scope-all', eyebrow: 'Scope', title: 'One program, every rule', code: { lang: 'C', lines } })
  const pictures: Picture[] = []
  const done: Rec[] = []
  for (const r of rules) {
    const name = [r.scoping && nameOf(SCOPING, r.scoping), r.passing && nameOf(PASSING, r.passing)].filter(Boolean).join(', ')
    const out = said(run(p, r))
    const same = done.find((d) => d.rows[0].value === out)
    done.push({ id: name, name, tone: 'now', rows: [{ id: `${name}:p`, name: 'prints', value: out }] })
    const text = [r.scoping && MEANS[r.scoping], r.passing && MEANS[r.passing]].filter(Boolean).join(' ')
    m.step(`${name}: ${out}`, `${text}${same ? ` Here the output is the same as for ${same.name.toLowerCase()}.` : ''}`)
    // The first rule stays on top.
    pictures.push(structuredClone({ areas: rules.length > 5 ? [] : [{ id: 'rules', records: [...rules.slice(done.length).map((_, k): Rec => ({ id: `w${rules.length - k}`, name: '…', rows: [{ id: `w${rules.length - k}:p`, name: 'prints', value: '' }] })).reverse(), ...[...done].reverse()] }], arrows: [] }))
    done[done.length - 1].tone = undefined
  }
  return { ...m.done(), pictures }
}
const EACH: Rule[] = PASSING.map(([passing]) => ({ passing }))

/* ── Boxes inside boxes ──────────────────────────────────────────────────── */

interface Region {
  name: string
  id: string
  from: number
  to: number
  /** Declared here: name and line. */
  own: [string, number][]
  kids: Region[]
  up: Region | null
}
/** The line on which the first brace opened at or after `line` is closed. */
function closing(lines: string[], line: number): number {
  let open = 0
  for (let i = line - 1; i < lines.length; i++)
    for (const c of lines[i].replace(/\/\/.*/, '')) {
      if (c === '{') open++
      if (c === '}' && --open === 0) return i + 1
    }
  return lines.length
}
export function regions(p: Program): Region {
  const root: Region = { name: 'the globals', id: 'b0', from: 1, to: p.lines.length, own: [], kids: [], up: null }
  let n = 0
  const walk = (body: Stmt[], r: Region) => {
    for (const s of body) {
      const inner = (name: string, stmts: Stmt[], own: [string, number][]) => {
        const k: Region = { name, id: `b${++n}`, from: s.line, to: closing(p.lines, s.line), own, kids: [], up: r }
        r.kids.push(k)
        walk(stmts, k)
      }
      if (s.k === 'let') r.own.push([s.name, s.line])
      else if (s.k === 'fn') inner(s.fn.name, s.fn.body, s.fn.params.map((x) => [x.name, s.line]))
      else if (s.k === 'block') inner(`block of line ${s.line}`, s.body, [])
      else if (s.k === 'if') [s.then, s.other].forEach((b) => walk(b, r))
      else if (s.k === 'while') walk(s.body, r)
    }
  }
  walk(p.body, root)
  return root
}
/** The smallest box that holds a line. */
function boxAt(root: Region, line: number): Region {
  let r = root
  for (;;) {
    const k = r.kids.find((x) => x.from <= line && line <= x.to)
    if (!k) return r
    r = k
  }
}
/** Every name that a line can use: where it is declared, or that an inner one hides it. */
export function visible(p: Program, line: number) {
  const out: { name: string; line: number; box: string; hidden: boolean }[] = []
  const seen = new Set<string>()
  for (let r: Region | null = boxAt(regions(p), line); r; r = r.up) {
    const here = r.own.filter(([, l]) => l <= line)
    for (const [name, l] of here) out.push({ name, line: l, box: r.name, hidden: seen.has(name) })
    for (const [name] of here) seen.add(name)
  }
  return out
}

/** A box in a sentence: `f`, or `the block of line 6`. */
const theBox = (r: Region) => (r.name.startsWith('block of') ? `the ${r.name}` : r.name)
const inWords = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

function boxes(lines: string[], ask: string): RecordLesson {
  const q = /^\s*(?:([A-Za-z_]\w*)\s+at\s+)?line\s+(\d+)\s*$/.exec(ask)
  if (!q) throw new Error('Write a name and a line, such as: x at line 5. Or only the line: line 5.')
  const [, want, no] = q
  const line = Number(no)
  if (line < 1 || line > lines.length) throw new Error(`The program has lines 1 to ${lines.length}.`)
  const p = readProgram(lines)
  const root = regions(p), start = boxAt(root, line)
  const m = motion({ id: 'scope-boxes', eyebrow: 'Scope', title: 'Boxes inside boxes', code: { lang: 'C', lines } })
  const pictures: Picture[] = []
  const tone = new Map<string, Row['tone']>()
  const seen = new Set<string>()
  const draw = (r: Region): Box => ({
    id: r.id,
    name: r.up ? r.name : 'globals',
    tone: tone.get(r.id),
    rows: r.own.map(([name, l], i) => ({ id: `${r.id}.${i}`, name, value: `line ${l}`, tone: tone.get(`${r.id}.${i}`) })),
    kids: r.kids.map(draw),
  })
  const step = (t: string, text: string, at = line) => {
    m.step(t, text, { line: at })
    pictures.push(structuredClone({ areas: [], arrows: [], nest: draw(root) }))
  }
  tone.set(start.id, 'now')
  step(`Line ${line} is in ${theBox(start)}`, `Find the smallest box around line ${line}. The search starts there and only goes outwards.`)
  let found: { r: Region; at: number } | null = null
  const usable: string[] = [], hidden: string[] = []
  for (let r: Region | null = start; r; r = r.up) {
    tone.set(r.id, 'now')
    if (want) {
      const i = r.own.findIndex(([name, l]) => name === want && l <= line)
      if (i >= 0) {
        if (!found) {
          found = { r, at: r.own[i][1] }
          tone.set(`${r.id}.${i}`, 'now')
          tone.set(r.id, 'new')
          step(`${want} is the one of line ${found.at}`, `${r.up ? `${theBox(r).replace(/^the /, 'The ')} declares` : 'The globals have'} ${want}, and this is the first box that has it. The search stops here.`, found.at)
          continue
        }
        tone.set(`${r.id}.${i}`, 'gone')
        tone.set(r.id, undefined)
        step(`The ${want} of line ${r.own[i][1]} is hidden`, `It lies further out. Line ${line} never reaches it, because the search has already stopped.`, r.own[i][1])
        continue
      }
      if (!found) {
        const late = r.own.find(([name]) => name === want)
        step(`No ${want} in ${theBox(r)}`, `${late ? `Its ${want} is declared on line ${late[1]}, after line ${line}. ` : ''}${r.up ? `Go one box out, to ${theBox(r.up)}.` : 'There is no box further out.'}`)
      }
    } else {
      const here = r.own.map(([name, l], i) => ({ name, l, i })).filter((x) => x.l <= line)
      const [good, bad] = [here.filter((x) => !seen.has(x.name)), here.filter((x) => seen.has(x.name))]
      good.forEach((x) => tone.set(`${r.id}.${x.i}`, 'new'))
      bad.forEach((x) => tone.set(`${r.id}.${x.i}`, 'gone'))
      here.forEach((x) => seen.add(x.name))
      usable.push(...good.map((x) => `${x.name} of ${r.name}`))
      hidden.push(...bad.map((x) => `${x.name} of ${r.name}`))
      step(good.length ? `From ${r.name}: ${good.map((x) => x.name).join(', ')}` : `Nothing new from ${r.name}`, `${good.length ? 'These names can be used on this line.' : r.own.length ? '' : 'It declares no variable.'}${bad.length ? ` ${inWords(bad.map((x) => x.name))} ${bad.length > 1 ? 'are' : 'is'} hidden by an inner ${inWords(bad.map((x) => x.name))}.` : ''}${r.own.length > here.length ? ' What is declared after this line does not count yet.' : ''}`.trim())
    }
    if (tone.get(r.id) === 'now') tone.set(r.id, 'seen')
  }
  if (want && !found) step(`${want} is not declared`, `No box around line ${line} has it. With static scope the compiler reports this before the program runs.`)
  if (!want) step(`Line ${line} can use ${usable.length} variable${usable.length === 1 ? '' : 's'}`, `${inWords(usable) || 'None'}.${hidden.length ? ` Hidden: ${inWords(hidden)}.` : ''} Boxes that do not hold this line never matter.`)
  return { ...m.done(), pictures }
}

/* ── When is it decided? ─────────────────────────────────────────────────── */

const TIMES = ['Language designed', 'Program compiled', 'Program loaded', 'Program running'] as const
interface Decision {
  what: string
  /** Counted from 0 in TIMES. */
  when: number
  why: string
}
function when(items: Decision[]): RecordLesson {
  const m = motion({ id: 'scope-when', eyebrow: 'Scope', title: 'When is it decided?' })
  const pictures: Picture[] = []
  items.forEach((x, n) => {
    m.step(`${x.what}: ${TIMES[x.when].toLowerCase()}`, x.why)
    pictures.push({
      areas: TIMES.map((title, t) => ({ id: `t${t}`, title, records: items.slice(0, n + 1).filter((y) => y.when === t).map((y) => ({ id: y.what, name: y.what, tone: y === x ? ('now' as const) : undefined, rows: [] })) })),
      arrows: [],
    })
  })
  return { ...m.done(), pictures }
}

/* ── Task: what does it print? ───────────────────────────────────────────── */

interface Predict {
  program: string[]
  under: (Rule & { label: string })[]
  focus?: Play['focus']
}
const plain = (s: string) => (s.match(/-?\d+/g) ?? []).join(' ')
function predict(d: Predict): Task {
  const p = readProgram(d.program)
  const right = d.under.map((u) => run(p, u).out.join(', '))
  return {
    ask: 'What does this program print? Give the numbers in order.',
    lines: d.program,
    clue: d.under.some((u) => u.passing) ? 'Draw one box for each variable. For each parameter write first what it is: a new box, or a second name for an old one.' : 'Draw the records. For each name that is missing, write down where you look next, before you write any number.',
    gaps: d.under.map((u) => ({ key: u.label, label: u.label, max: 40 })),
    answer: Object.fromEntries(d.under.map((u, i) => [u.label, right[i]])),
    check: (g: Input) => {
      const bad = d.under.findIndex((u, i) => plain(g[u.label]) !== plain(right[i]))
      if (bad < 0) return { ok: true, say: 'Right.' }
      const { label, ...rule } = d.under[bad]
      const focus = d.focus ?? 'passing'
      return { ok: false, say: `${label}: not that. Here is the run.`, show: play('scope-predict', { program: d.program, ...rule, focus, links: focus === 'names' ? [rule.scoping === 'dynamic' ? 'control' : 'access'] : undefined }) }
    },
  }
}

export const views: Views = {
  run: runView('scope-run'),
  pair: view<{ tries: Lines[]; rules?: [Passing, Passing]; scoping?: Scoping }>({
    controls: (d) => [programs(d.tries)],
    make: (d, i) => pair(i.program.split('\n'), ...(d.rules ?? ['reference', 'result']), d.scoping),
  }),
  all: view<{ tries: Lines[]; rules?: Rule[] }>({ controls: (d) => [programs(d.tries)], make: (d, i) => all(i.program.split('\n'), d.rules ?? EACH) }),
  boxes: view<{ program: string[]; at: string[] }>({ controls: (d) => [programs([{ name: 'This program', lines: d.program }]), { kind: 'text', key: 'at', label: 'Look for', tries: d.at, max: 24 }], make: (_, i) => boxes(i.program.split('\n'), i.at) }),
  when: view<{ items: Decision[] }>({ make: (d) => when(d.items) }),
  predict: view<Predict>({ task: predict }),
}
