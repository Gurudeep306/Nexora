/* One program through the whole machine, act by act; and one address, with everything that can go wrong on its way. */
import { view, type Views } from '../../compiler/view.ts'
import { NARROW, WIDE } from '../boards/whole.ts'
import { computer, type BoardPanel, type Tone, type Token } from '../picture.ts'
import { BLOCK, DATA, hex, PAGE, path, PROGRAM, run, STAGES, TIME, type Event, type State } from '../rules/whole.ts'

export const clock = (ns: number) => (ns >= 1e6 ? `${+(ns / 1e6).toFixed(3)} ms` : ns >= 1e4 ? `${+(ns / 1e3).toFixed(1)} µs` : `${ns.toLocaleString('en-US')} ns`)
const at = (v: number) => `0x${hex(v)}`

type Look = Pick<BoardPanel, 'tones' | 'tokens'>
const board = (values: Record<string, string>, look: Look = {}): BoardPanel => ({ id: 'whole', kind: 'board', wide: WIDE, narrow: NARROW, values: Object.fromEntries(Object.entries(values).filter(([, v]) => v)), ...look })

const maps = (s: State) => [...s.tlb].map(([p, f]) => `${p}→${f}`).join(' ')
function values({ after: s, kind }: Event): Record<string, string> {
  return {
    ...Object.fromEntries(STAGES.map((k) => [k, s.stages[k] === undefined ? '' : PROGRAM[s.stages[k]].op])),
    pc: hex(s.pc), r1: s.r1 === undefined ? '' : String(s.r1), r2: s.r2 === undefined ? '' : String(s.r2),
    tlb: maps(s) || 'empty',
    cache: [...s.cache].map(([b, newer]) => `${hex(b * BLOCK).slice(0, 3)}x${newer ? ' new' : ''}`).join(', ') || 'empty',
    table: [...s.table].map(([p, f]) => `${p}→${f ?? 'disk'}`).join(' '),
    f2: 'program', f5: s.table.get(3) === undefined && kind !== 'dma' && kind !== 'interrupt' ? 'free' : 'prices', f7: 'another',
    disk: 'page 3', screen: s.screen === undefined ? 'dark' : String(s.screen),
    dma: '', alu: '',
  }
}

/** The steps: an empty cycle is told together with what happens in it. */
export function told(): Event[] {
  const all = run()
  return all.filter((e, i) => {
    const [next, last] = [all[i + 1], all[i - 1]]
    if (e.kind === 'cycle' && next && next.at === e.at) return false
    return !(e.kind === 'hit' && last?.kind === 'forward')
  })
}
/** Where each act begins in `told`. */
export const ACTS = [0, 5, 8, 12, 16, 24, 26]

interface Said extends Look { title: string; why: string }
const now = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, 'now' as Tone]))
const go = (name: string, ...via: string[]): Token[] => [{ id: 't', name, via }]

function say(e: Event): Said {
  const code = e.of === 'code'
  const op = e.line === undefined ? '' : PROGRAM[e.line].op
  const page = Math.floor((e.address ?? 0) / PAGE)
  const inside = hex((e.address ?? 0) % PAGE, 3)
  const ask = code ? 'pctlb' : 'mtlb'
  const back = code ? 'code' : 'load'
  const who = code ? 'pc' : 'M'
  switch (e.kind) {
    case 'start': return { title: 'Four instructions wait in memory', why: 'PC holds the address of the first one. TLB and cache are empty, and the page with the prices is still on the disk. Press next and watch who has to wait for whom.', tones: now('pc') }
    case 'tlb-miss': return { title: `Where is page ${page}? The TLB does not know`, why: `${at(e.address!)} is a virtual address: page ${page}, word ${inside}. The TLB keeps the pages used last, and this one is not among them.`, tones: { [who]: 'seen', tlb: 'bad' }, tokens: go(`page ${page}`, ask) }
    case 'table': return { title: 'So the page table in memory is asked', why: `One trip to memory only to learn the place: page ${page} lies in frame ${e.after.table.get(page)}. The TLB keeps the answer, so the next access need not ask.`, tones: { ...now('table'), tlb: 'done' }, tokens: go(`${page}→${e.after.table.get(page)}`, '-walk') }
    case 'cache-miss': return { title: `The place is known: ${at(e.real!)}`, why: `The page number is exchanged, word ${inside} stays. Now the cache is asked with the real address, and it does not have this block.`, tones: { tlb: 'seen', cache: 'bad' }, tokens: go(at(e.real!), 'tlbcache') }
    case 'block': return code
      ? { title: 'A whole block comes, not one word', why: `${BLOCK} words travel together, so the next three instructions are already here. Fetching the first one took ${clock(TIME.cycle + 2 * TIME.memory)}, two trips to memory.`, tones: { f2: 'seen', cache: 'now' }, tokens: go(`${BLOCK} words`, '-line') }
      : { title: 'The block with the price comes', why: `The third trip to memory for this one LOAD, after the table was read twice. Beside the price, 15 neighbours come along.`, tones: { f5: 'seen', cache: 'now' }, tokens: go(`${BLOCK} words`, '-line') }
    case 'hit': return e.line === 0
      ? { title: 'LOAD is fetched once more', why: 'Its block is still in the cache and its page still in the TLB. This time the fetch takes one cycle.', tones: { tlb: 'seen', cache: 'done', F: 'now' }, tokens: go('LOAD', 'code') }
      : { title: `${op}: one cycle`, why: `The TLB knows the page, the cache has the block. ${PROGRAM[(e.line ?? 1) - 1].op} has moved on to the next stage, so ${e.line! + 1} instructions are in work at once.`, tones: { tlb: 'seen', cache: 'done', F: 'now' }, tokens: go(op, back) }
    case 'bubble': return { title: 'ADDI has to wait one cycle', why: 'It needs R1, and LOAD brings R1 only at the end of its memory stage. An empty place, a bubble, moves through Execute.', tones: { D: 'bad', M: 'now' } }
    case 'absent': return { title: 'The table says: on the disk', why: `That was a trip to memory without a result. Page ${page} has no frame, so the LOAD cannot go on. This is a page fault.`, tones: now('table'), tokens: go('disk', '-walk') }
    case 'trap': return { title: 'The pipeline is emptied', why: 'PC goes back to the LOAD, for it has to run again. The lines behind it have changed nothing yet, so they can simply be dropped.', tones: { ...now('pc'), F: 'gone', D: 'gone', X: 'gone', M: 'gone', W: 'gone' } }
    case 'order': return { title: 'The operating system gives an order', why: `It finds a free frame and tells the DMA controller: from page ${page} on the disk, to frame 5, ${PAGE.toLocaleString('en-US')} words. This takes about ${clock(TIME.trap)}.`, tones: now('dma'), tokens: go('page 3', 'order') }
    case 'other': return { title: 'Another program gets the processor', why: `The disk needs ${clock(TIME.disk)}. In this time the processor could do ${(TIME.disk / TIME.cycle / 1e6).toFixed(0)} million cycles of work, so nobody waits for it.`, tones: { f7: 'now', disk: 'seen' }, tokens: go('seek', 'command') }
    case 'dma': return { title: 'The page comes without the processor', why: 'The controller puts word after word into frame 5. The bus carries one thing at a time, so now and then the processor loses a cycle to it.', tones: { disk: 'seen', f5: 'now' }, tokens: go('page 3', 'pagein') }
    case 'interrupt': return { title: 'An interrupt: the page is there', why: 'Only now does the processor hear of it again. It finishes its instruction and jumps to the handler of the disk.', tones: now('dma'), tokens: go('ready', 'interrupt') }
    case 'again': return { title: 'The table is corrected, the program goes on', why: 'Page 3 is now in frame 5. The program knows nothing of all this: its PC still points to the LOAD.', tones: now('table', 'pc') }
    case 'forward': return { title: 'The price goes straight on to ADDI', why: `R1 gets ${e.after.r1}. ADDI does not wait until it can be read there: the value is sent forward to Execute in the same cycle.`, tones: { W: 'seen', X: 'now', r1: 'now' }, tokens: go(String(e.after.r1), 'load', 'forward') }
    case 'cycle': return { title: `The ALU has added: ${e.after.r1} + 5 = ${e.after.r2}`, why: 'STORE is right behind and gets the result forward as well. After an ALU instruction nobody has to wait.', tones: { M: 'seen', r2: 'now', alu: 'now' }, tokens: go(String(e.after.r2), 'xalu') }
    case 'write': return { title: 'STORE writes into the cache only', why: `${at(e.address!)} lies in the block that LOAD has fetched: a hit. The block is now newer than memory and is marked. Memory gets it when the block has to leave.`, tones: { cache: 'now', M: 'seen' }, tokens: go(String(e.after.r2), 'store') }
    case 'out': return { title: `The screen shows ${e.after.screen}`, why: 'A device is not kept in the cache, or a new value would never reach it. The word goes over the bus to the register of the screen.', tones: now('screen'), tokens: go(String(e.after.screen), 'show') }
    case 'end': {
      const all = e.at
      const waited = TIME.trap + TIME.disk + TIME.back
      return { title: 'Four instructions are done', why: `Of ${clock(all)} the page fault took ${clock(waited)}. Everything else, with five trips to memory, took ${clock(all - waited)}. This is why one fault in a million accesses is already felt.`, tones: { screen: 'done', r1: 'done', r2: 'done' } }
    }
  }
}

export const views: Views = {
  /** One act of the run: `act` from 1. */
  run: view<{ act: number }>({
    problems: (d) => (Number.isInteger(d.act) && d.act >= 1 && d.act <= ACTS.length ? [] : [`act is a number from 1 to ${ACTS.length}`]),
    make: (d) => {
      const c = computer('One program through the whole machine')
      for (const e of told().slice(ACTS[d.act - 1], ACTS[d.act])) {
        const { title, why, ...look } = say(e)
        c.step(title, why, [board(values(e), look)], { result: `clock: ${e.at.toLocaleString('en-US')} ns` })
      }
      return c.done()
    },
  }),
  /** One address, and the reader says what is already there. */
  access: view<{ /** Shown without a choice. */ fixed?: Record<'tlb' | 'page' | 'cache', 'yes' | 'no'> }>({
    controls: (d) => d.fixed ? [] : [
      { kind: 'choice', key: 'tlb', label: 'Page in the TLB', options: [['yes', 'TLB hit'], ['no', 'TLB miss']], value: 'no' },
      { kind: 'choice', key: 'page', label: 'Page in memory', options: [['yes', 'in memory'], ['no', 'on the disk']] },
      { kind: 'choice', key: 'cache', label: 'Block in the cache', options: [['yes', 'cache hit'], ['no', 'cache miss']], value: 'no' },
    ],
    make: (d, input) => {
      const [tlb, page, cache] = (['tlb', 'page', 'cache'] as const).map((k) => (d.fixed ?? input)[k] === 'yes')
      const p = path(tlb, page, cache)
      const c = computer('One address on its way')
      const hold = (o: Partial<Record<string, string>> = {}): Record<string, string> => ({
        M: 'LOAD', tlb: tlb ? '3→5' : 'no 3', cache: cache ? '500x' : 'no 500x', table: page ? '3→5' : '3→disk', f2: 'program', f5: page ? 'prices' : 'free', f7: 'another', disk: 'page 3', ...o,
      }) as Record<string, string>
      let ns = TIME.cycle
      const step = (title: string, why: string, v: Record<string, string>, look: Look, more = 0) => {
        ns += more
        c.step(title, why, [board(v, look)], { result: `${clock(ns)} so far` })
      }
      c.step('LOAD asks for 0x3008', 'Page 3, word 008. The question goes first to the TLB: in which frame does page 3 lie?', [board(hold(), { tones: { M: 'now', tlb: 'seen' }, tokens: go('page 3', 'mtlb') })])
      if (!p.possible) {
        const both = tlb && cache
        c.step('This cannot happen', `The page is on the disk, but ${tlb ? 'the TLB says it lies in frame 5' : ''}${both ? ' and ' : ''}${cache ? 'the cache still holds a block of it' : ''}. When a page leaves memory, its entry in the TLB and its blocks in the cache are cleared.`, [board(hold(), { tones: { ...(tlb ? { tlb: 'bad' as Tone } : {}), ...(cache ? { cache: 'bad' as Tone } : {}), table: 'bad' } })], { result: 'not possible' })
        return c.done()
      }
      const seek = () => {
        if (tlb) return
        step(page ? 'TLB miss: the table is read' : 'TLB miss, and the table says: disk', page ? 'One trip to memory. The TLB keeps the answer for next time.' : 'One trip to memory, and still no frame: a page fault.', hold(page ? { tlb: '3→5' } : {}), { tones: { tlb: page ? 'done' : 'bad', table: 'now' }, tokens: go(page ? '3→5' : 'disk', '-walk') }, TIME.memory)
      }
      seek()
      let v = hold({ tlb: '3→5' })
      if (!page) {
        v = hold({ table: '3→5', f5: 'prices' })
        step('The page is brought from the disk', `The operating system, the DMA controller and the interrupt: ${clock(TIME.trap)} + ${clock(TIME.disk)} + ${clock(TIME.back)}. Then the LOAD starts again.`, v, { tones: { disk: 'seen', f5: 'now', table: 'done' }, tokens: go('page 3', 'pagein') }, TIME.trap + TIME.disk + TIME.back)
        v = { ...v, tlb: '3→5' }
        step('The table is read once more', 'The TLB still does not know page 3. This time the table has a frame.', v, { tones: { tlb: 'done', table: 'now' }, tokens: go('3→5', '-walk') }, TIME.memory)
      }
      if (cache) step('The cache has the block', 'The real address is 0x5008. Its block is here, so memory is not needed.', { ...v, W: String(DATA[0x3008]) }, { tones: { tlb: 'seen', cache: 'done', W: 'now' }, tokens: go(String(DATA[0x3008]), 'load') })
      else step('Cache miss: the block is fetched', 'The real address is 0x5008. One trip to memory brings the 16 words around it.', { ...v, cache: '500x', W: String(DATA[0x3008]) }, { tones: { tlb: 'seen', cache: 'now', f5: 'seen' }, tokens: go('16 words', '-line') }, TIME.memory)
      const parts = [`${TIME.cycle}`, ...(p.memory ? [String.raw`${p.memory} \times ${TIME.memory}`] : []), ...(p.disk ? [String.raw`8\,004\,000`] : [])]
      c.step(`${p.memory === 0 ? 'No trip' : p.memory === 1 ? 'One trip' : `${p.memory} trips`} to memory${p.disk ? ' and one to the disk' : ''}`, p.disk ? 'Beside the disk, everything else is too small to see.' : p.memory ? 'A miss in the TLB and a miss in the cache cost the same here: one trip each.' : 'The best case. Most accesses are like this, and only therefore is a computer fast.', [board({ ...v, cache: '500x', W: String(DATA[0x3008]) }, { tones: { W: 'done', tlb: 'done', cache: 'done' } }), { id: 'f', kind: 'formula', lines: [{ id: 'l', tex: String.raw`${parts.join(' + ')} = \now{${p.ns.toLocaleString('en-US').replaceAll(',', String.raw`\,`)}\ \text{ns}}` }] }], { result: clock(p.ns) })
      return c.done()
    },
  }),
  /** The words of a question, the part they belong to, and the first move. */
  signs: view<{ cases: { name: string; words: string; part: string; chapter: string; sign: string; move: string }[] }>({
    problems: (d) => d.cases.filter((c) => !WIDE.parts.some((p) => p.id === c.part)).map((c) => `there is no part “${c.part}”`),
    controls: (d) => [{ kind: 'choice', key: 'q', label: 'The question says', options: d.cases.map((c, i) => [String(i), c.name]) }],
    make: (d, input) => {
      const q = d.cases[Number(input.q)]
      const c = computer('Which part is asked?')
      const plain = { f2: 'program', f5: 'prices', f7: 'another', table: '0→2 3→5' }
      c.step(q.words, 'Do not calculate yet. Which part of the machine is this about?', [board(plain)])
      c.step(q.sign, 'The sign that gives it away. Now look at that part alone and forget the rest.', [board(plain, { tones: now(q.part) })], { result: q.chapter })
      c.step('The first move', q.move, [board(plain, { tones: { [q.part]: 'done' } })], { result: q.chapter })
      return c.done()
    },
  }),
}
