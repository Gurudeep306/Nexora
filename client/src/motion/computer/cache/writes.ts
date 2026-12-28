/* What a write does: one line of the cache, one block of memory, and a count of what crosses the bus. */
import type { Input } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type NetLesson, type Token, type Tone } from '../picture.ts'
import { run, type Event, type Op } from '../rules/cache.ts'
import { cap, MACHINE, pickOne, plural, strip, type Names } from './common.ts'
import { drawing, shownBlocks } from './run.ts'

export interface Writes {
  tries: string[]
  lines: number
  ways?: number
  /** back or through; the reader may choose when both are offered. */
  rule?: 'back' | 'through'
  fixed?: boolean
  names?: Partial<Names>
}
export const parseOps = (src: string, most = 11): Op[] => {
  const out = src.split(/[,;]+/).map((t) => t.trim()).filter(Boolean).map((t): Op => {
    const m = /^([RW])\s*(\d{1,3})$/i.exec(t)
    if (!m) throw new Error(`“${t}” cannot be read. Write R or W and a block, with commas: R 4, W 4, R 8.`)
    return { kind: m[1].toUpperCase() as Op['kind'], block: Number(m[2]) }
  })
  if (!out.length) throw new Error('Write at least one access, such as R 4.')
  if (out.length > most) throw new Error(`This picture has room for ${most} accesses; there are ${out.length}.`)
  return out
}
export const writeControls = (d: Writes) => [
  { kind: 'text' as const, key: 'list', label: 'Reads and writes', tries: d.tries, max: 70 },
  ...(d.fixed ? [] : [pickOne('rule', 'A write', [['back', 'write back'], ['through', 'write through']], d.rule ?? 'back')]),
]
export function writeLesson(d: Writes, input: Input): NetLesson {
  const names: Names = { ...MACHINE, ...d.names }
  const rule = (input.rule ?? d.rule ?? 'back') as 'back' | 'through'
  const ways = d.ways ?? 1
  const sets = d.lines / ways
  const ops = parseOps(input.list)
  const es = run(ops, { sets, ways, write: rule })
  const mem = shownBlocks(ops.map((o) => o.block))
  const [wide, narrow] = [drawing(sets, ways, mem.length, names, true), drawing(sets, ways, mem.length, names, false)]
  const c = computer(rule === 'back' ? 'Write back' : 'Write through')
  const board = (e: Event | null, tones: Record<string, Tone>, tokens: Token[] = []): BoardPanel => {
    const values: Record<string, string> = Object.fromEntries(mem.map((b, i) => [`m${i}`, String(b)]))
    e?.lines.forEach((s, i) => s.forEach((l, w) => { values[`l${i}.${w}`] = l ? `${l.block}${l.dirty ? '*' : ''}` : '' }))
    return { id: 'c', kind: 'board', wide, narrow, values, tones, tokens }
  }
  const upto = (i: number, k: 'fetched' | 'back' | 'words') => es.slice(0, i + 1).reduce((a, e) => a + e[k], 0)
  const count = (i: number): TablePanel => ({ id: 'n', kind: 'table', cols: ['Over the bus', 'so far'], rows: [
    { id: 'f', cells: [`${names.block}s fetched`, String(upto(i, 'fetched'))], tone: es[i]?.fetched ? 'now' : undefined },
    rule === 'back' ? { id: 'b', cells: [`${names.block}s written back`, String(upto(i, 'back'))], tone: es[i]?.back ? 'now' : undefined } : { id: 'w', cells: ['single words written', String(upto(i, 'words'))], tone: es[i]?.words ? 'now' : undefined },
  ] })
  const list = ops.map((o) => `${o.kind}${o.block}`)
  const marks = es.map((e) => (e.hit ? 'H' : 'M'))
  c.step(rule === 'back' ? 'Write back: later' : 'Write through: at once', rule === 'back' ? 'A write changes only the cache. The line gets a mark, the dirty bit (here a star): it is newer than memory. The block goes home when it has to leave.' : 'Every write goes to memory at once. The cache never holds anything that memory does not have, so no dirty bit is needed.', [board(null, {}), strip(list, marks, -1), count(-1)])
  es.forEach((e, i) => {
    const b = e.op.block
    const [line, m] = [`l${e.set}.${e.way}`, `m${mem.indexOf(b)}`]
    const at = e.way === undefined ? {} : { [line]: 'now' as Tone }
    let title = `${e.op.kind === 'R' ? 'Read' : 'Write'} ${b}: ${e.hit ? 'a hit' : 'a miss'}`
    let why: string
    let tones: Record<string, Tone> = at
    let tokens: Token[] = []
    const gone = e.out ? (e.out.dirty ? `${cap(names.block)} ${e.out.block} has to leave and it is dirty, so it is written back first. ` : `${cap(names.block)} ${e.out.block} has to leave. It is clean, memory has the same, so it is simply overwritten. `) : ''
    if (e.op.kind === 'R') {
      if (e.hit) {
        why = `The ${names.block} is here. A read changes nothing, so nothing crosses the bus.`
        tones = { ...at, give: 'now' }
        tokens = [{ id: 'v', name: String(b), via: ['give'] }]
      } else {
        why = `${gone}Then ${names.block} ${b} is fetched.${e.back ? ' So a read has caused a write.' : ''}`
        tones = { ...at, fetch: 'now', [m]: 'seen', ...(e.back ? { back: 'done' as Tone, [`m${mem.indexOf(e.out!.block)}`]: 'done' as Tone } : {}) }
        tokens = [{ id: 'v', name: String(b), via: ['fetch'] }, ...(e.back ? [{ id: 'o', name: `${e.out!.block}*`, via: ['back'], tone: 'done' as Tone }] : [])]
      }
    } else if (rule === 'through') {
      why = e.hit ? 'The word changes in the cache and in memory at the same moment. One word crosses the bus.' : 'The word goes straight to memory. The block is not fetched: the usual choice with write through, called no write allocate.'
      tones = { ...at, back: 'now', [m]: 'seen' }
      tokens = [{ id: 'v', name: 'word', via: ['back'] }]
    } else if (e.hit) {
      const was = i && es[i - 1].lines[e.set][e.way!]?.dirty
      why = was ? 'The line is dirty already. However often it is written, it will go home only once.' : 'Only the cache changes. The dirty bit goes from 0 to 1, and nothing crosses the bus.'
      tones = { ...at, ask: 'now' }
      tokens = [{ id: 'v', name: 'word', via: ['ask'] }]
    } else {
      why = `${gone}The block is fetched, then changed here: write allocate. The dirty bit is 1 from the start.`
      tones = { ...at, fetch: 'now', [m]: 'seen', ...(e.back ? { back: 'done' as Tone } : {}) }
      tokens = [{ id: 'v', name: String(b), via: ['fetch'] }, ...(e.back ? [{ id: 'o', name: `${e.out!.block}*`, via: ['back'], tone: 'done' as Tone }] : [])]
    }
    if (e.back) title += ', and one goes home'
    c.step(title, why, [board(e, tones, tokens), strip(list, marks, i), count(i)])
  })
  const dirty = es.at(-1)!.lines.flat().filter((l) => l?.dirty).length
  c.step('What did it cost?', rule === 'back' ? `${plural(upto(es.length, 'back'), 'block')} went home so far, and ${plural(dirty, 'dirty line')} will still have to. Many writes to one block cost one trip.` : `${plural(upto(es.length, 'words'), 'word')} went to memory, one for each write, hit or miss. In return a block that leaves never has to be written back.`, [board(es.at(-1)!, {}), strip(list, marks, es.length), count(es.length)])
  return c.done()
}
