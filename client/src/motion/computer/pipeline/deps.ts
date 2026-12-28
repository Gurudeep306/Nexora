/* Who depends on whom: arrows between the lines of a program, register renaming, and an instruction that moves into a delay slot. */
import type { Control, Input } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type NetLesson, type Tone } from '../picture.ts'
import { blocks, dependences, parse, rename, type Dependence, type Instr } from '../rules/pipeline.ts'
import { plural } from './draw.ts'

export interface Listed { programs: { name: string; lines: string[] }[]; /** Which instruction to try first in a delay slot (1 is the first). */ move?: number }
const MOST = 6

export const programControl = (d: Listed): Control => ({ kind: 'lines', key: 'program', label: 'Your program', max: 240, tries: d.programs })

/** The program at the left, one way for each dependence at the right. A way that is taken by no other in the same rows is used again. */
function drawing(rows: number, ways: { id: string; from: number; to: number }[], cols: number, text: number): Drawing {
  const lanes: { from: number; to: number }[][] = []
  const lane = ways.map((w) => {
    const [a, z] = [Math.min(w.from, w.to), Math.max(w.from, w.to)]
    let k = lanes.findIndex((l) => l.every((x) => x.to < a || x.from > z))
    if (k < 0) k = lanes.push([]) - 1
    lanes[k].push({ from: a, to: z })
    return k
  })
  const step = Math.min(3, (cols - text - 1.2) / Math.max(1, lanes.length))
  const y = (r: number) => 0.3 + r * 3.7
  const leave = Array<number>(rows).fill(0)
  const come = Array<number>(rows).fill(0)
  return {
    plain: true,
    // As wide as it has to be: the drawing then stands in the middle of the page.
    cols: Math.min(cols, text + 1.8 + lanes.length * step), rows: rows * 3.7,
    parts: Array.from({ length: rows }, (_, r) => ({ id: `r${r}`, shape: 'reg' as const, at: [0, y(r), text, 3], name: `I${r + 1}` })),
    wires: ways.map((w, i) => {
      const x = text + 1.2 + lane[i] * step
      const [p, q] = [y(w.from) + 1.9 + (leave[w.from]++ % 2) * 0.6, y(w.to) + 0.6 + (come[w.to]++ % 3) * 0.55]
      return { id: w.id, pts: [[text, p], [x, p], [x, q], [text, q]] as [number, number][], arrow: 'end' as const }
    }),
  }
}
const fit = (cols: number) => cols
const words = (code: Instr[]) => Math.max(...code.map((c) => c.text.length)) * 0.74 + 3.4
function board(id: string, code: Instr[], ways: { id: string; from: number; to: number }[], o: Pick<BoardPanel, 'tones' | 'hide' | 'title'>, texts = code): BoardPanel {
  const text = Math.max(words(code), words(texts))
  return { id, kind: 'board', wide: drawing(code.length, ways, fit(40), text), narrow: drawing(code.length, ways, 23.6, Math.min(text, 15)), values: Object.fromEntries(texts.map((c, i) => [`r${i}`, c.text])), ...o }
}

const SAY: Record<Dependence['kind'], (d: Dependence) => { title: string; why: string }> = {
  RAW: (d) => ({ title: `RAW: I${d.to + 1} needs ${d.reg} from I${d.from + 1}`, why: `I${d.from + 1} writes ${d.reg}, and after it I${d.to + 1} reads it. A value really goes from one to the other, so I${d.to + 1} can never be done first.` }),
  WAR: (d) => ({ title: `WAR: I${d.to + 1} overwrites ${d.reg}, read by I${d.from + 1}`, why: `I${d.from + 1} still wants the old ${d.reg}. If I${d.to + 1} wrote first, it would get the new one. No value goes across: the two only share a name.` }),
  WAW: (d) => ({ title: `WAW: I${d.from + 1} and I${d.to + 1} both write ${d.reg}`, why: `At the end ${d.reg} must hold the result of I${d.to + 1}, the later one. Again no value goes across. Another name for one of them would end the trouble.` }),
}
const NEW: Record<Dependence['kind'], string> = { RAW: 'read after write', WAR: 'write after read', WAW: 'write after write' }

function limit(code: Instr[], deps: Dependence[]) {
  if (code.length > MOST) throw new Error(`This picture has room for ${MOST} instructions.`)
  if (deps.length > 12) throw new Error(`There are ${deps.length} dependences here; the picture has room for 12. Try fewer registers in common.`)
}
const key = (d: Dependence) => `${d.kind}${d.from}${d.to}${d.reg}`
const count = (deps: Dependence[], k: Dependence['kind']) => deps.filter((d) => d.kind === k).length

export function arrows(_: Listed, input: Input): NetLesson {
  const code = parse(input.program)
  const order = { RAW: 0, WAR: 1, WAW: 2 }
  const deps = dependences(code).sort((a, b) => order[a.kind] - order[b.kind] || a.to - b.to || a.from - b.from)
  limit(code, deps)
  const ways = deps.map((d) => ({ id: key(d), from: d.from, to: d.to }))
  const c = computer('Who waits for whom?')
  const table = (n: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Kind', 'Meaning', 'Found'], rows: (['RAW', 'WAR', 'WAW'] as const).map((k) => ({ id: k, cells: [k, NEW[k], String(count(deps.slice(0, n), k))], tone: n && deps[n - 1].kind === k ? 'now' : undefined })) })
  const show = (n: number): BoardPanel => {
    const d = deps[n - 1]
    return board('code', code, ways, { hide: ways.slice(n).map((w) => w.id), tones: { ...Object.fromEntries(ways.slice(0, Math.max(0, n - 1)).map((w) => [w.id, 'seen' as Tone])), ...(d ? { [key(d)]: 'now', [`r${d.from}`]: 'seen', [`r${d.to}`]: 'seen' } : {}) } })
  }
  c.step('Read it line by line', 'The first register of a line is written, the others are read. A STORE and a branch write no register: they only read. An arrow will go from the earlier line to the later one.', [show(0), table(0)], { result: plural(code.length, 'instruction') })
  deps.forEach((d, i) => { const s = SAY[d.kind](d); c.step(s.title, s.why, [show(i + 1), table(i + 1)], { result: `${count(deps.slice(0, i + 1), 'RAW')} RAW, ${count(deps.slice(0, i + 1), 'WAR')} WAR, ${count(deps.slice(0, i + 1), 'WAW')} WAW` }) })
  if (!deps.length) c.step('Nothing depends on anything', 'No register of one line comes back in a later one, except for reading. Two that only read a register never disturb each other.', [show(0), table(0)], { result: '0 dependences' })
  return c.done()
}

export function renamed(_: Listed, input: Input): NetLesson {
  const code = parse(input.program)
  const deps = dependences(code)
  limit(code, deps)
  const done = rename(code)
  const ways = deps.map((d) => ({ id: key(d), from: d.from, to: d.to }))
  const names = deps.filter((d) => d.kind !== 'RAW')
  const c = computer('A register of its own for every result')
  // Rows from `n` on still have their old names, so what goes to them still stands.
  const show = (n: number): BoardPanel => {
    const mixed = code.map((x, i) => (i < n ? done[i] : x))
    const gone = names.filter((d) => d.to < n).map(key)
    return { ...board('code', code, ways, { hide: gone, tones: { ...Object.fromEntries(names.map((d) => [key(d), 'bad' as Tone])), ...(n ? { [`r${n - 1}`]: 'now' } : {}) } }, mixed), wide: drawing(code.length, ways, 40, Math.max(words(code), words(done))), narrow: drawing(code.length, ways, 23.6, Math.min(15, Math.max(words(code), words(done)))) }
  }
  c.step(`${names.length} ${names.length === 1 ? 'arrow is' : 'arrows are'} only about names`, `The red ones are WAR and WAW: a later line uses a register again for something new. The program has few names, the processor has many more registers than that.`, [show(0)], { result: `${count(deps, 'RAW')} RAW, ${names.length} for names` })
  code.forEach((x, i) => {
    const gone = names.filter((d) => d.to === i)
    c.step(x.writes ? `I${i + 1} writes ${done[i].writes} in place of ${x.writes}` : `I${i + 1} writes no register`, `${x.writes ? `A fresh register for a fresh result. Later lines that want this ${x.writes} are sent to ${done[i].writes}.` : 'It only reads, so it gets no new one.'} ${gone.length ? `With that ${plural(gone.length, 'red arrow')} ${gone.length === 1 ? 'is' : 'are'} gone: the old ${x.writes} stays untouched.` : x.reads.some((r, k) => done[i].reads[k] !== r) ? 'It reads its values under their new names.' : 'No red arrow ended here.'}`, [show(i + 1)], { result: `${names.filter((d) => d.to > i).length} for names left` })
  })
  c.step('Only the real needs are left', 'The arrows that are left are all RAW. There a value truly goes from one instruction to another, and no new name can bring it earlier. That needs waiting, or forwarding.', [show(code.length + 0)], { result: `${count(deps, 'RAW')} RAW, 0 for names` })
  return c.done()
}

/* ------------------------------------------------------------ delay slot */

export const slotControls = (d: Listed): Control[] => [programControl(d), { kind: 'number', key: 'move', label: 'Move instruction I', min: 1, max: d.programs[0].lines.length - 1, value: d.move ?? 1 }]

export function slot(_: Listed, input: Input): NetLesson {
  const code = parse(input.program)
  const branch = code.findIndex((x) => x.kind === 'branch')
  if (code.length > MOST + 1) throw new Error(`This picture has room for ${MOST + 1} instructions.`)
  if (branch < 1) throw new Error('The program needs a branch, with at least one instruction before it.')
  const k = Math.min(Number(input.move), branch) - 1
  const at = blocks(code, k, branch)
  const c = computer('Fill the delay slot')
  const ways = at ? [{ id: 'stop', from: k, to: at.at }] : [{ id: 'go', from: k, to: branch }]
  const text = words(code)
  const rows = branch + 2
  const base = (cols: number, w: number): Drawing => {
    const d = drawing(rows, ways, cols, w)
    return { ...d, parts: d.parts.map((p, i) => (i === rows - 1 ? { ...p, name: 'slot' } : p)), wires: d.wires.map((w2) => (w2.id === 'go' ? { ...w2, pts: w2.pts.map(([x, y], j): [number, number] => (j < 2 ? [x, y] : [x, y + 3.7])) } : w2)) }
  }
  const show = (step: { now?: number; way?: boolean; moved?: boolean; tone?: Tone }): BoardPanel => ({
    id: 'code', kind: 'board', wide: base(40, Math.max(text, 17)), narrow: base(23.6, Math.min(Math.max(text, 15), 16)), hide: step.way ? [] : [ways[0].id],
    values: { ...Object.fromEntries(code.slice(0, branch + 1).map((x, i) => [`r${i}`, step.moved && i === k ? '' : x.text])), [`r${rows - 1}`]: step.moved ? code[k].text : 'NOP' },
    tones: { [`r${k}`]: step.moved ? 'gone' : 'seen', ...(step.now !== undefined ? { [`r${step.now}`]: step.tone ?? 'now' } : {}), ...(step.way ? { [ways[0].id]: at ? 'bad' : 'now' } : {}), ...(step.moved ? { [`r${rows - 1}`]: 'done' as Tone } : {}) },
  })
  const me = `I${k + 1}`
  c.step('The slot runs in any case', 'With delayed branching the instruction right behind the branch is always done, whether it jumps or not. With nothing better there, it is a NOP: one lost cycle.', [show({ now: rows - 1 })], { result: '1 cycle lost in every branch' })
  c.step(`Can ${me} move there?`, `It would then run after everything up to the branch. That is right only if none of these lines notices: none reads what ${me} writes, none writes what ${me} reads or writes.`, [show({ now: k })], { result: code[k].text })
  for (let i = k + 1; i <= (at ? at.at : branch); i++) {
    const stop = at && i === at.at
    c.step(stop ? `I${i + 1} stands against it` : `I${i + 1} does not notice`, stop ? { needs: `I${i + 1} reads ${at.reg}, and ${me} makes it. After the move it would read an old value.`, overwrites: `Both write ${at.reg}. After the move the wrong one would come last.`, feeds: `I${i + 1} writes ${at.reg}, and ${me} reads it. After the move ${me} would get the new value instead of the old one.`, memory: 'Both use memory, and one of them writes. They might mean the same place, so their order must stay.' }[at.how] : `${code[i].kind === 'branch' ? `The branch reads ${[...new Set(code[i].reads)].join(' and ') || 'no register'}` : `${code[i].text}`}: nothing in it is written by ${me}, and nothing ${me} needs is changed.`, [show({ now: i, way: !!stop, tone: stop ? 'bad' : 'now' })], { result: stop ? `${me} has to stay` : undefined })
  }
  if (!at) c.step(`${me} moves behind the branch`, 'The program does the same as before. But the cycle after the branch is now filled with work that was needed anyway, so nothing is lost.', [show({ way: true, moved: true })], { result: `${me} fits into the slot` })
  return c.done()
}
