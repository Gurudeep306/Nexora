/* Virtual memory as the hardware sees it: TLB, page tables, and a cache that is asked at the same time. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { count, formula, now, s, size, tidy } from '../memory/say.ts'
import { computer, type BoardPanel, type Drawing, type PhotoMark, type Tone, type Token } from '../picture.ts'
import { levelsFor, overlap, translate, withTlb, type Machine } from '../rules/disk.ts'
import { lines } from '../rules/memory.ts'

const bin = (n: number, bits: number) => n.toString(2).padStart(bits, '0')
/** Four pages of 1000 bytes would be easy to read, but pages are powers of two: 4 KB, written in hex, one digit for the page. */
const MACHINE: Machine = { page: 4096, tlb: [[2, 7], [5, 1]], table: { 0: 3, 1: 6, 2: 7, 3: null, 4: null, 5: 1 } }
const hex = (n: number, d = 4) => n.toString(16).toUpperCase().padStart(d, '0')

const PATH: Drawing = {
  cols: 60, rows: 21,
  parts: [
    { id: 'cpu', shape: 'box', name: 'Processor', hue: 'control', at: [0, 0.6, 11, 4.6] },
    { id: 'tlb', shape: 'box', name: 'TLB', hue: 'register', at: [21, 0.6, 14, 4.6] },
    { id: 'mem', shape: 'box', name: 'Main memory', hue: 'memory', at: [46, 0.6, 14, 4.6] },
    { id: 'table', shape: 'box', name: 'Page table', hue: 'memory', at: [21, 9, 14, 4.6] },
    { id: 'disk', shape: 'box', name: 'Disk', hue: 'io', at: [21, 16.2, 14, 4.4] },
  ],
  wires: [
    { id: 'ask', pts: [[11, 2.9], [21, 2.9]], arrow: 'end', bus: true },
    { id: 'hit', pts: [[35, 2.9], [46, 2.9]], arrow: 'end', bus: true },
    { id: 'miss', pts: [[28, 5.2], [28, 9]], arrow: 'end', name: 'miss', nameAt: [30.6, 7.1] },
    { id: 'walk', pts: [[35, 11.3], [53, 11.3], [53, 5.2]], arrow: 'end', bus: true },
    { id: 'fault', pts: [[28, 13.6], [28, 16.2]], arrow: 'end', name: 'fault', nameAt: [30.6, 14.9] },
  ],
}
const PATH_SMALL: Drawing = {
  cols: 32.4, rows: 32,
  parts: [
    { id: 'cpu', shape: 'box', name: 'Processor', hue: 'control', at: [0, 0.6, 12, 4.4] },
    { id: 'tlb', shape: 'box', name: 'TLB', hue: 'register', at: [0, 9, 12, 4.4] },
    { id: 'mem', shape: 'box', name: 'Main memory', short: 'Memory', hue: 'memory', at: [20.4, 9, 12, 4.4] },
    { id: 'table', shape: 'box', name: 'Page table', hue: 'memory', at: [0, 18, 12, 4.4] },
    { id: 'disk', shape: 'box', name: 'Disk', hue: 'io', at: [0, 27, 12, 4.4] },
  ],
  wires: [
    { id: 'ask', pts: [[6, 5], [6, 9]], arrow: 'end', bus: true },
    { id: 'hit', pts: [[12, 11.2], [20.4, 11.2]], arrow: 'end', bus: true },
    { id: 'miss', pts: [[6, 13.4], [6, 18]], arrow: 'end', name: 'miss', nameAt: [9, 15.6] },
    { id: 'walk', pts: [[12, 20.2], [26.4, 20.2], [26.4, 13.4]], arrow: 'end', bus: true },
    { id: 'fault', pts: [[6, 22.4], [6, 27]], arrow: 'end', name: 'fault', nameAt: [9, 24.7] },
  ],
}

export const virtual: Views = {
  /** Everybody has a slip with their own numbers; the slip says which door it really is. */
  slip: view<{ page: number }>({
    controls: (d) => [{ kind: 'number', key: 'page', label: 'Your drawer number', min: 0, max: 5, value: d.page }, { kind: 'choice', key: 'who', label: 'Whose slip', options: [['0', 'Asha'], ['1', 'Bilal']] }],
    make: (_, input) => {
      const who = Number(input.who)
      const p = Number(input.page)
      const SLIPS = [[6, 9, 3, 12, 0, 10], [2, 5, 14, 7, 11, 4]]
      const name = ['Asha', 'Bilal'][who]
      const slip = SLIPS[who]
      const at = (n: number): [number, number, number, number] => [0.45 + (n % 4) * 3, 0.45 + Math.floor(n / 4) * 2, 2.8, 1.8]
      const wall = (marks: PhotoMark[]): Panel => ({ id: 'w', kind: 'photo', src: 'memory/letterboxes', size: [12.7, 8.7], max: 280, marks })
      const mine = (tone?: Tone) => slip.map((n, i): PhotoMark => ({ id: `d${i}`, shape: 'box', at: at(n), tone, label: String(i), labelAt: [at(n)[0] + 1.4, at(n)[1] + 0.95] }))
      const table = (k: number): Panel => ({ id: 't', kind: 'table', beside: true, cols: [`${name} says`, 'Real door'], rows: slip.map((n, i) => ({ id: `r${i}`, cells: [`drawer ${i}`, `door ${n}`], tone: now(k > 0 && i === p) })) })
      const c = computer('A slip with numbers')
      c.step(`${name} has six drawers`, 'For the owner they are numbered 0 to 5. On the wall they lie all over the place, wherever a door was free.', [wall(mine()), table(0)])
      c.step(`Drawer ${p}: look at the slip`, 'The porter reads the number of the real door from it. The owner never learns that number.', [wall(mine()), table(1)])
      c.step(`Open door ${slip[p]}`, `${['Bilal', 'Asha'][who]} also has a drawer ${p}, and it is another door. Nobody can open a door that is not on the own slip.`, [wall([{ id: 'open', shape: 'box', at: at(slip[p]), tone: 'now', fill: true, label: `door ${slip[p]}`, labelAt: [at(slip[p])[0] + 1.4, at(slip[p])[1] + 0.95] }]), table(1)], { result: `Drawer ${p} is door ${slip[p]}` })
      return c.done()
    },
  }),
  /** One address on its way: TLB, page table, memory or disk. */
  translate: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Virtual address (hex)', tries: d.tries, max: 4 }],
    make: (_, input) => {
      if (!/^[0-9a-f]{1,4}$/i.test(input.address.trim())) throw new Error('Type a hex address of up to four digits.')
      const a = parseInt(input.address.trim(), 16)
      const f = translate(MACHINE, a)
      const board = (values: Record<string, string>, tone: Record<string, Tone>, tokens?: Token[]): BoardPanel => ({ id: 'b', kind: 'board', wide: PATH, narrow: PATH_SMALL, values: { cpu: hex(a), ...values }, tones: tone, tokens })
      const cut = (k: number): Panel => ({ id: 'c', kind: 'bits', rows: [{ id: 'v', name: 'virtual', cells: [...hex(a)].map((v, i) => ({ v, tone: i === 0 ? now(k === 0) : undefined })) }, ...(k > 1 ? [{ id: 'p', name: 'physical', cells: [...hex(f.physical!)].map((v, i) => ({ v, tone: i === 0 ? ('now' as Tone) : ('done' as Tone) })) }] : [])], ranges: [{ id: 'g', row: 'v', from: 0, to: 0, label: 'page' }, { id: 'o', row: 'v', from: 1, to: 3, label: 'offset' }] })
      const c = computer('From the virtual to the real address')
      c.step(`The program asks for ${hex(a)}`, `A page has 4 KB, that is three hex digits. The first digit is the page: ${f.page}. The rest, ${hex(f.offset, 3)}, is the place in it and will not change.`, [board({}, { cpu: 'now' }), cut(0)])
      if (f.found === 'tlb') {
        c.step('The TLB knows this page', `It keeps the last few translations. Page ${f.page} is in frame ${f.frame}. That takes about a nanosecond.`, [board({ tlb: `${f.page} → ${f.frame}` }, { tlb: 'now' }, [{ id: 'k', name: String(f.page), via: ['ask'] }]), cut(1)], { result: 'TLB hit' })
        c.step(`To memory with ${hex(f.physical!)}`, 'The frame takes the place of the page, and the offset stays. One trip to memory is enough.', [board({ tlb: `${f.page} → ${f.frame}`, mem: hex(f.physical!) }, { mem: 'now' }, [{ id: 'k', name: hex(f.physical!), via: ['hit'] }]), cut(2)], { result: `${hex(a)} is ${hex(f.physical!)}` })
        return c.done()
      }
      c.step('The TLB does not know it', 'It has room for a few pages only, and this one is not among them.', [board({ tlb: 'not here' }, { tlb: 'bad' }, [{ id: 'k', name: String(f.page), via: ['ask'] }]), cut(1)], { result: 'TLB miss' })
      if (f.found === 'table') {
        c.step('Look into the page table', `The table lies in main memory, so this is an extra trip. Its entry ${f.page} says: frame ${f.frame}. The TLB writes it down for the next time.`, [board({ tlb: `${f.page} → ${f.frame}`, table: `${f.page} → ${f.frame}` }, { table: 'now', tlb: 'seen' }, [{ id: 'k', name: String(f.page), via: ['miss'] }]), cut(1)], { result: 'One trip more' })
        c.step(`To memory with ${hex(f.physical!)}`, 'Only now the word itself is fetched. Ask for the same page once more, and the TLB will know it.', [board({ tlb: `${f.page} → ${f.frame}`, table: `${f.page} → ${f.frame}`, mem: hex(f.physical!) }, { mem: 'now' }, [{ id: 'k', name: hex(f.physical!), via: ['walk'] }]), cut(2)], { result: `${hex(a)} is ${hex(f.physical!)}` })
        return c.done()
      }
      c.step('The page table: not in memory', `Its entry ${f.page} has no frame. The page is on the disk, or it does not exist at all.`, [board({ tlb: 'not here', table: `${f.page} → none` }, { table: 'bad' }, [{ id: 'k', name: String(f.page), via: ['miss'] }]), cut(1)], { result: 'Page fault' })
      c.step('The operating system takes over', 'It brings the page from the disk, writes the entry and lets the instruction begin again. That takes milliseconds, a hundred thousand times longer than a trip to memory.', [board({ tlb: 'not here', table: `${f.page} → none`, disk: `page ${f.page}` }, { disk: 'now' }, [{ id: 'k', name: String(f.page), via: ['fault'] }]), cut(1)], { result: 'The program waits, others may run' })
      return c.done()
    },
  }),
  /** An address cut into the indexes of the tables and the offset. */
  split: view<{ bits: number; levels: number; entry: number; p: number }>({
    controls: (d) => [{ kind: 'number', key: 'p', label: 'Offset bits', min: d.p - 2, max: d.p + 2, value: d.p }],
    make: (d, input) => {
      const p = Number(input.p)
      const e = lines(d.entry)
      const each = p - e
      const sum = d.levels * each + p
      const c = computer('How large is a page?')
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max: Math.max(d.bits, sum), ticks: [{ at: 0, label: '0' }, { at: d.bits, label: `${d.bits} bits` }], rows: [
        { id: 'w', name: 'wanted', bars: [{ id: 'w', from: 0, to: d.bits, label: `${d.bits} bits of address`, tag: '', tone: 'seen' }] },
        { id: 'h', name: 'we have', bars: [...(k > 1 ? Array.from({ length: d.levels }, (_, i) => ({ id: `t${i}`, from: i * each, to: (i + 1) * each, label: `T${i + 1}: ${each}`, tag: String(each), tone: now(k === 2, 'done') })) : []), ...(k > 0 ? [{ id: 'o', from: d.levels * each, to: sum, label: `offset: ${p}`, tag: String(p), tone: now(k === 1, 'done') }] : [])] },
      ] })
      c.step(`Try a page of ${size(2 ** p)}B`, `Then the offset has ${p} bits, because it must be able to name every byte of the page.`, [line(1), formula(String.raw`2^{${p}}\ \text{bytes}`)])
      c.step(`A table fills one page: ${size(2 ** each)} entries`, `An entry has ${d.entry} bytes. So one index has ${e} bits less than the offset.`, [line(2), formula(String.raw`\frac{2^{${p}}}{2^{${e}}} = 2^{\now{${each}}}\ \text{entries}`)])
      const fits = sum === d.bits
      c.step(fits ? 'It fits exactly' : sum < d.bits ? 'Too short' : 'Too long', fits ? `${d.levels} indexes and the offset give all ${d.bits} bits.` : sum < d.bits ? `${d.bits - sum} bits of the address have no table. The pages must be larger.` : `There are ${sum - d.bits} bits too many. The first table would not fill its page.`, [line(3), formula(String.raw`${d.levels} \times (${p} - ${e}) + ${p} = \now{${sum}}`)], { result: fits ? `A page has ${size(2 ** p)}B` : 'Try another page size' })
      return c.done()
    },
  }),
  /** One table for everything, or tables of tables. */
  table: view<{ bits: number; page: number; entry: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'bits', label: 'Virtual address', options: [['32', '32 bits'], ['39', '39 bits'], ['48', '48 bits']], value: String(d.bits) },
      { kind: 'choice', key: 'entry', label: 'Entry', options: [['4', '4 bytes'], ['8', '8 bytes']], value: String(d.entry) },
    ],
    make: (d, input) => {
      const [bits, entry] = [Number(input.bits), Number(input.entry)]
      const [p, e] = [lines(d.page), lines(entry)]
      const need = levelsFor(bits, d.page, entry)
      const c = computer('How large is the table?')
      const word = (n: number) => (n >= 40 ? `${2 ** (n - 40)} TB` : n >= 30 ? `${2 ** (n - 30)} GB` : n >= 20 ? `${2 ** (n - 20)} MB` : `${2 ** (n - 10)} KB`)
      c.step('One entry for each page', `${p} bits are the offset. The other ${bits - p} name the page.`, [formula(String.raw`2^{${bits}} \div 2^{${p}} = 2^{\now{${bits - p}}}\ \text{pages}`)])
      c.step(`${entry} bytes for an entry`, 'And every running program needs a table of its own.', [formula(String.raw`2^{${bits - p}} \times 2^{${e}} = 2^{${bits - p + e}} = \now{\text{${word(bits - p + e)}}}`)], { result: `${word(bits - p + e)} for one program` })
      c.step('Cut the table into pages', `One page holds ${size(2 ** (p - e))} entries, so one index has ${p - e} bits. A table in front of it says where these pages are. Parts that nobody uses are left out.`, [formula(String.raw`\left\lceil \frac{${bits} - ${p}}{${p - e}} \right\rceil = \now{${need}}\ \text{levels}`)], { result: `${s(need, 'level')}, and the first one fits into a page` })
      return c.done()
    },
  }),
  /** Average time with a TLB. */
  tlb: view<{ tlb: number; memory: number; hit: number; levels: number }>({
    controls: (d) => [
      { kind: 'number', key: 'hit', label: 'TLB hits, %', min: 50, max: 100, step: 5, value: d.hit },
      { kind: 'choice', key: 'levels', label: 'Page table', options: [['1', '1 level'], ['2', '2 levels'], ['3', '3 levels']], value: String(d.levels) },
    ],
    make: (d, input) => {
      const [h, n] = [Number(input.hit), Number(input.levels)]
      const [good, bad] = [d.tlb + d.memory, d.tlb + (n + 1) * d.memory]
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max: d.tlb + 4 * d.memory, rows: [
        { id: 'h', name: `Hit, ${h}%`, bars: k > 0 ? [{ id: 't', from: 0, to: d.tlb, label: '', tag: '', tone: 'seen' }, { id: 'm', from: d.tlb, to: good, label: 'the word', tag: '', tone: now(k === 1, 'done') }] : [] },
        { id: 'x', name: `Miss, ${100 - h}%`, bars: k > 1 ? [{ id: 't2', from: 0, to: d.tlb, label: '', tag: '', tone: 'seen' }, ...Array.from({ length: n }, (_, i) => ({ id: `w${i}`, from: d.tlb + i * d.memory, to: d.tlb + (i + 1) * d.memory, label: `table ${i + 1}`, tag: `T${i + 1}`, tone: 'now' as Tone })), { id: 'm2', from: d.tlb + n * d.memory, to: bad, label: 'the word', tag: '', tone: 'done' as Tone }] : [] },
      ], ticks: Array.from({ length: 5 }, (_, i) => ({ at: d.tlb + i * d.memory, label: String(d.tlb + i * d.memory) })) })
      const c = computer('What a TLB saves')
      c.step(`Hit: ${good} ns`, `${d.tlb} ns for the TLB, then one trip to memory for the word.`, [line(1), formula(String.raw`${d.tlb} + ${d.memory} = \now{${good}}`)])
      c.step(`Miss: ${bad} ns`, `The table has ${s(n, 'level')}, and each one is a trip to memory. Then the word itself.`, [line(2), formula(String.raw`${d.tlb} + ${n} \times ${d.memory} + ${d.memory} = \now{${bad}}`)])
      const avg = withTlb(d.tlb, h / 100, d.memory, n)
      c.step('The average', 'Everybody pays the TLB and the word. Only the misses pay for the table.', [line(2), formula(String.raw`${d.tlb} + ${d.memory} + ${tidy(1 - h / 100)} \times ${n * d.memory} = \now{${tidy(avg)}}\ \text{ns}`)], { result: `${tidy(avg)} ns on average` })
      return c.done()
    },
  }),
  /** Where the index of the cache reaches above the page offset. */
  overlap: view<{ kb: number; ways: number; block: number; page: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'kb', label: 'Cache', options: [d.kb / 4, d.kb / 2, d.kb, d.kb * 2].map((v) => [String(v), v >= 1024 ? `${v / 1024} MB` : `${v} KB`]), value: String(d.kb) },
      { kind: 'choice', key: 'ways', label: 'Ways', options: [d.ways / 2, d.ways, d.ways * 2, d.ways * 4].map((v) => [String(v), String(v)]), value: String(d.ways) },
    ],
    make: (d, input) => {
      const [kb, ways] = [Number(input.kb), Number(input.ways)]
      const o = overlap(kb * 1024, ways, d.block, d.page)
      const n = 20
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max: n, ticks: [0, 4, 8, 12, 16, 20].map((at) => ({ at: n - at, label: String(at) })), rows: [
        { id: 'p', name: 'Page', bars: [{ id: 'pg', from: 0, to: n - o.page, label: 'page number', tag: '', tone: 'seen' }, { id: 'off', from: n - o.page, to: n, label: `offset: ${o.page}`, tag: String(o.page), tone: now(k === 0, 'done') }] },
        { id: 'c', name: 'Cache', bars: k > 0 ? [{ id: 'in', from: n - o.offset - o.index, to: n - o.offset, label: `index: ${o.index}`, tag: String(o.index), tone: now(k === 1, 'done') }, { id: 'bl', from: n - o.offset, to: n, label: `block: ${o.offset}`, tag: String(o.offset), tone: 'seen' }] : [] },
        { id: 'x', name: 'Too high', bars: k > 1 && o.above ? [{ id: 'ab', from: n - o.offset - o.index, to: n - o.page, label: s(o.above, 'bit'), tag: String(o.above), tone: 'bad' }] : [] },
      ] })
      const c = computer('May the cache start before the TLB is ready?')
      c.step(`The lowest ${o.page} bits are never translated`, `A page has ${size(d.page)}B. Inside a page, the virtual and the real address are the same.`, [line(0)])
      c.step(`The cache needs ${o.index} index bits`, `${kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`}, ${ways} ways, blocks of ${d.block} bytes: ${size(2 ** o.index)} sets. The index stands above the ${o.offset} bits for the byte in a block.`, [line(1), formula(String.raw`\frac{2^{${lines(kb * 1024)}}}{2^{${lines(ways)}} \times 2^{${o.offset}}} = 2^{\now{${o.index}}}\ \text{sets}`)])
      if (!o.above) c.step('It fits under the offset', 'All index bits are known before the translation. The cache can look for the set while the TLB works.', [line(2), formula(String.raw`${o.index} + ${o.offset} = ${o.index + o.offset} \le ${o.page}`)], { result: 'No problem with two names' })
      else c.step(`${s(o.above, 'bit')} of the index ${o.above === 1 ? 'is' : 'are'} not safe`, 'They belong to the page number and may change in the translation. Two names of the same word can then look into different sets.', [line(2), formula(String.raw`${o.index} + ${o.offset} - ${o.page} = \now{${o.above}}`, String.raw`2^{${o.above}} = \now{${o.colours}}\ \text{colours}`)], { result: `${o.colours} colours, or ${o.waysToFix} ways` })
      return c.done()
    },
  }),
  /** Two virtual pages for one frame: do they meet in the cache? */
  colours: view<{ bits: number; pages: [number, number] }>({
    controls: (d) => [{ kind: 'number', key: 'a', label: 'First name: page', min: 16, max: 31, value: d.pages[0] }, { kind: 'number', key: 'b', label: 'Second name: page', min: 32, max: 47, value: d.pages[1] }],
    make: (d, input) => {
      const [a, b] = [Number(input.a), Number(input.b)]
      const n = 6
      const k = d.bits
      const colour = (p: number) => p % 2 ** k
      const same = colour(a) === colour(b)
      const bits = (step: number): Panel => ({ id: 'b', kind: 'bits', rows: [[a, 'first'], [b, 'second']].map(([p, name]) => ({ id: String(name), name: `${name}: ${p}`, cells: [...bin(Number(p), n)].map((v, i) => ({ v, tone: step && i >= n - k ? (same ? ('done' as Tone) : ('bad' as Tone)) : undefined })) })), ranges: step ? [{ id: 'c', row: 'first', from: n - k, to: n - 1, label: 'colour' }] : [] })
      const sets = (step: number): Panel => ({ id: 's', kind: 'line', max: 2 ** k, ticks: Array.from({ length: 2 ** k + 1 }, (_, i) => ({ at: i, label: i < 2 ** k ? String(i) : '' })), rows: [{ id: 'x', name: 'first', bars: step > 1 ? [{ id: 'a', from: colour(a), to: colour(a) + 1, label: 'x', tone: same ? 'done' : 'bad' }] : [] }, { id: 'y', name: 'second', bars: step > 1 ? [{ id: 'b', from: colour(b), to: colour(b) + 1, label: 'x', tone: same ? 'done' : 'bad' }] : [] }] })
      const c = computer('One word, two names')
      c.step(`Pages ${a} and ${b} are the same frame`, 'Two programs share a piece of memory, and each has its own number for it. The word x stands in memory only once.', [bits(0), sets(0)])
      c.step(`The last ${s(k, 'bit')} of the page number`, `They go into the index of the cache. Their value is called the colour of the page. Here: ${colour(a)} and ${colour(b)}.`, [bits(1), sets(0)])
      c.step(same ? 'Same colour, same place' : 'Two colours, two copies', same ? 'Both names look into the same sets. There the real address is compared, so x is found, and there is only one copy.' : 'Each name looks into sets of its own. So x can be in the cache twice, and a write to one copy does not change the other.', [bits(1), sets(2)], { result: same ? 'Safe' : 'The two programs may see different values' })
      c.step('The cure', 'The operating system gives a frame only names of one colour. Then there is always a single place for x.', [bits(1), sets(2), formula(String.raw`2^{${k}} = \now{${2 ** k}}\ \text{colours}`)], { result: `${count(2 ** k)} colours are enough` })
      return c.done()
    },
  }),
}
