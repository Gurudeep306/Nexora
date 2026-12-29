/* Memory and the computer of today (docs/gate/coa/BEYOND.md, chapters 16 and 18). What the hardware does is in ../beyond/rules/storage.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { Cell, Panel } from '../../network/picture.ts'
import { left, serve } from '../beyond/rules/storage.ts'
import { guard, inspect, isCheck, PLACES } from '../beyond/rules/safe.ts'
import { computer } from '../picture.ts'

export const views: Views = {
  /** Eight reads from other rows, in one bank and in several. */
  banks: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'n', label: 'Banks', options: [['1', '1'], ['2', '2'], ['4', '4'], ['8', '8']], value: '4' }],
    make: (_, input) => {
      const n = Number(input.n)
      const { commands, total } = serve(Array.from({ length: 8 }, (_, i) => ({ row: Math.floor(i / n), bank: i % n })))
      const c = computer('While one opens, the others open too')
      const tone = { close: 'seen', open: 'bad', read: 'done' } as const
      const show = (acts: string[]): Panel[] => [{ id: 'l', kind: 'lanes', span: 480, unit: 'ns', ticks: [0, 120, 240, 360, 480], rows: Array.from({ length: n }, (_, b) => ({ id: `b${b}`, name: `Bank ${b + 1}` })), bars: commands.filter((q) => acts.includes(q.act)).map((q) => ({ id: `${q.job}-${q.act}`, row: `b${q.bank}`, from: q.from, to: q.to, name: q.act, short: q.act[0], tone: tone[q.act] })) }]
      c.step('Opening is the slow part', 'Eight reads, each from a row that is not open. Red: a row is opened, 20 ns.', show(['open']))
      c.step('Then the data come out', n > 1 ? `The banks open their rows at the same time, and only the last 5 ns of each read need the common wires.` : 'With one bank everything happens one after the other: open, read, close the old row, open the next.', show(['open', 'read', 'close']), { result: `8 reads in ${total} ns` })
      return c.done()
    },
  }),

  /** A cell loses its charge, and is filled up again in time or not. */
  forget: view<{ half: number }>({
    controls: () => [{ kind: 'choice', key: 'every', label: 'Filled up every', options: [['32', '32 ms'], ['64', '64 ms'], ['128', '128 ms']] }],
    make: ({ half }, input) => {
      const every = Number(input.every)
      const END = 256
      const points: [number, number][] = []
      let full = 100
      for (let t = 0; t <= END; t += 8) {
        const since = t % every
        const now = full * left(since || (t ? every : 0), half)
        points.push([t, Math.round(now * 10) / 10])
        if (t && !since) { full = now > 50 ? 100 : 0; points.push([t, full]) }
      }
      const c = computer('A 1 that fades')
      const show = (upto: number): Panel[] => [{ id: 'p', kind: 'plot', x: { label: 'ms', min: 0, max: END, ticks: [0, 64, 128, 192, 256] }, y: { label: 'charge in %', min: 0, max: 100, ticks: [0, 50, 100] }, lines: [{ id: 'q', points: points.filter(([t]) => t <= upto), tone: full ? 'done' : 'bad', name: 'a 1' }, { id: 'half', points: [[0, 50], [END, 50]], tone: 'seen', name: 'limit' }] }]
      c.step('It leaks', 'The cell was full, which means 1. Its transistor never closes quite, so the charge runs out.', show(every - 8))
      c.step('The row is opened and written back', full ? 'There was still more than half: it was read as 1 and filled up.' : 'Too late: less than half was left. It is read as 0, and 0 is written back.', show(every * 1.5))
      c.step('Again and again', full ? 'As long as the computer is on, every row of the memory is filled up in turn. That is what “dynamic” in DRAM means.' : 'The 1 is gone for good, and nobody was told.', show(END), { result: full ? `${Math.round(100 * left(every, half))}% left each time: safe` : 'The bit is lost' })
      return c.done()
    },
  }),

  /** Wires times speed. */
  wide: view<{ ways: { name: string; wires: number; speed: number }[] }>({
    make: ({ ways }) => {
      const c = computer('How much comes out in a second')
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'Data wires', 'Bits a second on each', 'Together'], rows: ways.map((w, i) => ({ id: `w${i}`, cells: i < n ? [w.name, w.wires.toLocaleString('en-US'), `${w.speed} billion`, `${((w.wires * w.speed) / 8).toLocaleString('en-US')} GB/s`] : [w.name, '', '', ''], tone: i === n - 1 ? ('now' as const) : undefined })) },
        { id: 'b', kind: 'lanes', span: 2048, unit: 'GB/s', ticks: [0, 512, 1024, 1536, 2048], rows: ways.map((w, i) => ({ id: `w${i}`, name: w.name })), bars: ways.slice(0, n).map((w, i) => ({ id: `b${i}`, row: `w${i}`, from: 0, to: (w.wires * w.speed) / 8, tone: i === n - 1 ? ('now' as const) : ('done' as const) })) }]
      c.step('A stick in a slot', 'Few wires, because each needs a pin, and the way over the board is long.', show(1))
      c.step('Chips soldered round a processor', 'Short ways allow a much higher speed, and there are more wires.', show(2))
      c.step('One stack beside the processor', 'Each wire is slow again. But on silicon there is room for thousands of them.', show(3), { result: `${Math.round((ways[2].wires * ways[2].speed) / (ways[0].wires * ways[0].speed))} times a stick` })
      return c.done()
    },
  }),

  /** More bits in one cell: the same room, more heaps. */
  levels: view<Record<string, never>>({
    controls: () => [{ kind: 'number', key: 'bits', label: 'Bits in one cell', min: 1, max: 4, value: 1 }],
    make: (_, input) => {
      const bits = Number(input.bits)
      const n = 2 ** bits
      const c = computer('How much charge is in the trap?')
      const show = (worn: boolean): Panel[] => {
        const gap = 100 / n
        const wide = worn ? 4.4 : 2.6
        return [{ id: 'p', kind: 'plot', x: { label: 'voltage that opens the cell', min: 0, max: 100, ticks: [] }, y: { label: 'cells', min: 0, max: 1.1, ticks: [] }, lines: Array.from({ length: n }, (_, i) => {
          const m = gap * (i + 0.5)
          return { id: `h${i}`, tone: worn && gap < 13 ? ('bad' as const) : ('done' as const), points: Array.from({ length: 13 }, (_, k): [number, number] => { const x = m + ((k - 6) / 6) * Math.min(gap * 0.75, wide * 2.4); return [Math.max(0, Math.min(100, x)), Math.round(Math.exp(-(((x - m) / wide) ** 2)) * 100) / 100] }) }
        }), points: n <= 8 ? Array.from({ length: n }, (_, i) => ({ id: `n${i}`, x: gap * (i + 0.5), y: 1, label: (n - 1 - i).toString(2).padStart(bits, '0') })) : undefined }]
      }
      c.step(`${n} heaps`, `${bits === 1 ? 'Empty or full: two amounts of charge are one bit.' : `${n} amounts of charge can be told apart, that is ${bits} bits.`} No two cells are quite equal, so each amount is a heap, not a line.`, show(false), { result: `2 to the power ${bits} = ${n} amounts` })
      c.step('After many erasures', n <= 4 ? 'The insulation has suffered and the heaps are broader. There is still room between them.' : 'The insulation has suffered, the heaps are broader and run into each other. The controller must read again and correct errors.', show(true), { result: n <= 4 ? 'Still easy to read' : 'Hard to read' })
      return c.done()
    },
  }),

  /** The blocks of a chip during four pictures of a film, with and without the circuit made for it. */
  awake: view<{ frame: number; block: number; show: number; ask: number; soft: number }>({
    controls: () => [{ kind: 'choice', key: 'by', label: 'Unpacked by', options: [['block', 'the video block'], ['cores', 'the cores']] }],
    make: ({ frame, block, show: out, ask, soft }, input) => {
      const own = input.by !== 'cores'
      const rows = ['Large cores', 'Small core', 'Video block', 'Display']
      const c = computer('Four pictures of a film')
      const show = (n: number): Panel[] => [{ id: 'l', kind: 'lanes', span: frame * 4, unit: 'ms', ticks: [0, 1, 2, 3, 4].map((i) => i * frame), rows: rows.map((name, i) => ({ id: `r${i}`, name })), bars: Array.from({ length: n }, (_, f) => {
        const t = f * frame
        const work = own ? { row: 'r2', to: ask + block, name: 'unpack' } : { row: 'r0', to: ask + soft, name: 'unpack' }
        return [{ id: `a${f}`, row: 'r1', from: t, to: t + ask, name: 'ask', short: '' }, { id: `u${f}`, row: work.row, from: t + ask, to: t + work.to, name: work.name, tone: own ? ('done' as const) : ('bad' as const) }, { id: `d${f}`, row: 'r3', from: t + work.to, to: t + work.to + out, name: 'show', tone: 'done' as const }]
      }).flat() }]
      c.step('One picture', own ? 'The small core says which piece is next. The video block does the work, and the display part sends the result out.' : 'There is no video block. The large cores must do the same work, step by step, as a program.', show(1))
      c.step('And the next ones', own ? 'The row of the large cores stays empty for the whole film. Nobody has to wake them.' : 'The large cores never sleep for long. This is what you hear as a fan, and see as an empty battery.', show(4), { result: own ? 'Large cores: asleep' : `Large cores: awake ${Math.round((100 * soft) / frame)}% of the time` })
      return c.done()
    },
  }),

  /** A measured start, part after part. */
  start: view<{ parts: { name: string; s: number }[] }>({
    make: ({ parts }) => {
      const c = computer('25 seconds, measured')
      const from = parts.map((_, i) => parts.slice(0, i).reduce((n, q) => n + q.s, 0))
      const total = parts.reduce((n, q) => n + q.s, 0)
      const show = (n: number): Panel[] => [{ id: 'l', kind: 'lanes', span: 26, unit: 's', ticks: [0, 5, 10, 15, 20, 25], rows: parts.map((q, i) => ({ id: `p${i}`, name: q.name })), bars: parts.slice(0, n).map((q, i) => ({ id: `b${i}`, row: `p${i}`, from: from[i], to: from[i] + q.s, name: q.s > 2 ? `${q.s.toFixed(1)} s` : '', short: '', tone: i === n - 1 ? ('now' as const) : ('done' as const) })) }]
      c.step('Before the disk is touched', 'The firmware wakes the memory, looks for all devices and tests them.', show(1))
      c.step('The loader', 'It waits a few seconds, in case somebody wants to choose another system. Much of this time is nobody working at all.', show(2))
      c.step('The kernel', 'All cores, virtual memory, the first drivers: one second.', show(3))
      c.step('Looking for the disk', 'A small temporary system in memory finds the real one and opens it.', show(4))
      c.step('All the others', 'Dozens of programs start, as many as possible side by side.', show(5), { result: `${total.toFixed(1)} s from the button to the login` })
      return c.done()
    },
  }),

  /** Programs that need each other, in turn or as early as possible. */
  chain: view<{ jobs: { name: string; s: number; needs: number[] }[] }>({
    controls: () => [{ kind: 'choice', key: 'way', label: 'Start them', options: [['turn', 'one after the other'], ['side', 'side by side']] }],
    make: ({ jobs }, input) => {
      const side = input.way === 'side'
      const end: number[] = []
      const from = jobs.map((j, i) => {
        const t = side ? Math.max(0, ...j.needs.map((k) => end[k])) : i ? end[i - 1] : 0
        end[i] = t + j.s
        return t
      })
      const all = Math.max(...end)
      const chain: number[] = []
      for (let at = end.indexOf(all); at >= 0; at = jobs[at].needs.find((k) => end[k] === from[at]) ?? -1) chain.push(at)
      const c = computer('Who needs whom?')
      const show = (mark: boolean): Panel[] => [{ id: 'l', kind: 'lanes', span: 10, unit: 's', ticks: [0, 2, 4, 6, 8, 10], rows: jobs.map((j, i) => ({ id: `j${i}`, name: j.name })), bars: jobs.map((j, i) => ({ id: `b${i}`, row: `j${i}`, from: from[i], to: end[i], name: `${j.s} s`, tone: mark && side && chain.includes(i) ? ('now' as const) : ('done' as const) })) }]
      c.step(side ? 'Each as early as it can' : 'In turn', side ? 'A program starts as soon as those that it needs are ready.' : 'Safe and simple, but the sound waits for the network, and it has no reason to.', show(false), { result: `${all} s` })
      if (side) c.step('The longest chain', `${chain.reverse().map((i) => jobs[i].name).join(', then ')}. Making any other program faster changes nothing.`, show(true), { result: `${all} s, the length of this chain` })
      return c.done()
    },
  }),

  /** A letter that is ready between two pictures. */
  tick: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'hertz', label: 'Screen', options: [['60', '60 Hz'], ['120', '120 Hz'], ['240', '240 Hz']] }, { kind: 'choice', key: 'ready', label: 'Letter ready at', options: [['2', '2 ms'], ['9', '9 ms'], ['16', '16 ms']], value: '2' }],
    make: (_, input) => {
      const [hertz, ready] = [Number(input.hertz), Number(input.ready)]
      const frame = 1000 / hertz
      const next = Math.ceil(ready / frame - 1e-9) * frame
      const r = (n: number) => Math.round(n * 10) / 10
      const c = computer('Pictures leave in step')
      const show = (n: number): Panel[] => [{ id: 'l', kind: 'lanes', span: 60, unit: 'ms', ticks: [0, 10, 20, 30, 40, 50, 60], rows: [{ id: 's', name: 'Screen shows' }, { id: 'g', name: 'GPU draws' }, { id: 'k', name: 'Letter' }], bars: [
        ...Array.from({ length: Math.ceil(60 / frame - 1e-9) }, (_, i) => ({ id: `f${i}`, row: 's', from: i * frame, to: Math.min(60, (i + 1) * frame), name: 'old', short: '', tone: n > 2 && Math.abs(i * frame - next - frame) < 0.01 ? ('now' as const) : ('seen' as const) })).map((b) => (b.tone === 'now' ? { ...b, name: 'new', short: '' } : b)),
        { id: 'w', row: 'k', from: ready, to: next, name: 'waits', short: '', tone: 'bad' as const },
        ...(n > 1 ? [{ id: 'd', row: 'g', from: next, to: next + frame, name: 'draws', short: '', tone: 'done' as const }] : []),
      ] }]
      c.step('It must wait for the beat', `A new picture may only begin every ${r(frame)} ms. The letter is ready after ${ready} ms and waits ${r(next - ready)} ms.`, show(1))
      c.step('Then it is drawn', 'The GPU has one beat to put the picture together.', show(2))
      c.step('Then it is shown', `The picture goes out during the next beat, line after line.`, show(3), { result: `${r(next + 2 * frame - ready)} ms from ready to shown` })
      return c.done()
    },
  }),

  /** How long a number is on its way, from the nearest place to the far end of a hall. */
  reach: view<{ ways: { name: string; ns: number; says: string }[] }>({
    make: ({ ways }) => {
      const c = computer('How far away is a number?')
      const show = (n: number): Panel[] => [{ id: 'l', kind: 'lanes', span: 320, unit: 'ns', ticks: [0, 100, 200, 300], rows: ways.map((w, i) => ({ id: `w${i}`, name: w.name })), bars: ways.slice(0, n).map((w, i) => ({ id: `b${i}`, row: `w${i}`, from: 0, to: Math.max(w.ns, 2), name: w.ns > 40 ? `${w.ns} ns` : '', short: '', tone: i === n - 1 ? ('now' as const) : ('done' as const) })) }]
      ways.forEach((w, i) => c.step(w.name, w.says, show(i + 1), i === ways.length - 1 ? { result: `${ways[i].ns} times as long as from the cache` } : undefined))
      return c.done()
    },
  }),

  /** One battery, emptied by different work. */
  drain: view<{ wh: number; uses: { name: string; watt: number }[] }>({
    make: ({ wh, uses }) => {
      const c = computer(`One battery of ${wh} Wh`)
      const hours = uses.map((u) => wh / u.watt)
      const end = Math.max(...hours)
      const show = (n: number): Panel[] => [{ id: 'p', kind: 'plot', x: { label: 'hours', min: 0, max: Math.ceil(end), ticks: [0, 5, 10, 15, 20, 25, 30] }, y: { label: 'Wh left', min: 0, max: 15, ticks: [0, 5, 10, 15] }, lines: uses.slice(0, n).map((u, i) => ({ id: `u${i}`, name: u.name, tone: i === n - 1 ? ('now' as const) : ('done' as const), points: [[0, wh], [hours[i], 0]] as [number, number][] })) }]
      uses.forEach((u, i) => c.step(`${u.name}: ${u.watt} W`, `${wh} / ${u.watt} = ${hours[i].toFixed(1)} hours. ${i ? 'More power, less time.' : 'Little is used each second, so the line falls slowly.'}`, show(i + 1), i === uses.length - 1 ? { result: 'Hours = energy / power' } : undefined))
      return c.done()
    },
  }),

  /** A byte with five check bits, and none, one or two of its bits wrong. */
  checks: view<{ letter: string }>({
    controls: () => [{ kind: 'choice', key: 'wrong', label: 'Bits that fall over', options: [['0', 'no fault'], ['1', 'one wrong bit'], ['2', 'two wrong bits']], value: '1' }, { kind: 'number', key: 'place', label: 'Place', min: 0, max: PLACES - 1, value: 6 }],
    make: ({ letter }, input) => {
      const wrong = Number(input.wrong)
      const first = Number(input.place)
      const flips = [first, (first + 5) % PLACES].slice(0, wrong)
      const stored = guard(letter.charCodeAt(0))
      const read = stored.map((b, p) => (flips.includes(p) ? 1 - b : b))
      const found = inspect(read)
      const row = (id: string, w: number[], tone: (p: number) => Cell['tone']): Cell[] => w.map((b, p) => ({ id: `${id}${p}`, v: String(b), tone: tone(p) }))
      const c = computer(`The letter ${letter}, with five bits more`)
      const show = (n: number): Panel[] => [{ id: 'w', kind: 'bits', heads: stored.map((_, p) => String(p)), rows: [
        { id: 'out', name: 'Written', cells: row('out', stored, (p) => (isCheck(p) ? 'seen' : undefined)) },
        ...(n > 1 ? [{ id: 'in', name: 'Read', cells: row('in', read, (p) => (flips.includes(p) ? 'bad' : undefined)) }] : []),
        ...(n > 2 ? [0, 1, 2, 4, 8].map((k) => {
          const mine = (p: number) => (k ? (p & k) > 0 : true)
          const odd = read.reduce((s, b, p) => (mine(p) ? s ^ b : s), 0) === 1
          return { id: `k${k}`, name: k ? `Check ${k}` : 'All', cells: read.map((b, p): Cell => ({ id: `k${k}-${p}`, v: mine(p) ? String(b) : '', tone: !mine(p) ? 'gone' : odd ? 'bad' : 'done' })) }
        }) : []),
      ] }]
      c.step('Written with care', 'The eight bits of the letter stand at the plain places. At 0, 1, 2, 4 and 8 stand check bits, chosen so that each check below counts an even number of 1s.', show(1))
      c.step('Read again later', wrong === 0 ? 'Nothing happened in between. But the memory does not know that yet.' : `${wrong === 1 ? 'One bit has' : 'Two bits have'} fallen over. The memory does not know that yet.`, show(2))
      const odds = [1, 2, 4, 8].filter((k) => found.spelled & k)
      c.step('Every check counts again', 'Pale: an even number of 1s, as it was written. Red: odd, so something is wrong in this row.', show(3))
      c.step(found.verdict === 'good' ? 'All is even' : found.verdict === 'repaired' ? 'The red checks spell the place' : 'Something is wrong, but where?',
        found.verdict === 'good' ? 'The number is handed on. This takes hardly any time.' : found.verdict === 'repaired' ? `${odds.length > 1 ? `${odds.join(' + ')} = ${found.spelled}` : found.spelled ? `Only check ${found.spelled}` : 'Only the count over all'}: the bit at place ${found.spelled} is wrong. A bit can only be 0 or 1, so it is turned round.` : 'Some checks are red, but the count over all is even. So it was not one bit, it was two. The computer stops rather than going on with a wrong number.',
        show(3), { result: found.verdict === 'good' ? 'Good' : found.verdict === 'repaired' ? `Repaired: ${String.fromCharCode(found.byte!)} again` : 'Noticed, not repaired' })
      return c.done()
    },
  }),

  /** What it costs to change one small piece. */
  change: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'level', label: 'RAID', options: [['0', 'RAID 0'], ['1', 'RAID 1'], ['5', 'RAID 5'], ['6', 'RAID 6']], value: '5' }],
    make: (_, input) => {
      const level = input.level as '0' | '1' | '5' | '6'
      const holds = { 0: ['this piece'], 1: ['this piece', 'its copy'], 5: ['this piece', 'P'], 6: ['this piece', 'P', 'Q'] }[level]
      const reads = level === '5' || level === '6'
      const c = computer('One letter is changed')
      const show = (n: number): Panel[] => [{ id: 'l', kind: 'lanes', span: 2, unit: '', ticks: [], rows: Array.from({ length: 4 }, (_, d) => ({ id: `d${d}`, name: `Drive ${d + 1}` })), bars: holds.flatMap((what, d) => [
        ...(reads ? [{ id: `r${d}`, row: `d${d}`, from: 0, to: 0.96, name: `read old ${what.replace('this ', '')}`, short: 'read', tone: n === 1 ? ('now' as const) : ('seen' as const) }] : []),
        ...(n > 1 || !reads ? [{ id: `w${d}`, row: `d${d}`, from: reads ? 1 : 0, to: reads ? 1.96 : 0.96, name: `write new ${what.replace('this ', '').replace('its ', '')}`, short: 'write', tone: 'done' as const }] : []),
      ]) }]
      const count = holds.length * (reads ? 2 : 1)
      if (reads) c.step('First the old ones are read', `The other data need not be touched. Old and new piece together tell which bits of ${level === '5' ? 'the sum' : 'the two sums'} must turn round.`, show(1))
      c.step(reads ? 'Then the new ones are written' : level === '0' ? 'It is written, once' : 'It is written, twice', reads ? `The piece and ${level === '5' ? 'P' : 'P and Q'} are written at the same time. A power cut in this moment is the danger: then the sum no longer fits.` : level === '0' ? 'Nothing else has to know about it.' : 'Both twins write at the same time, so it takes no longer.', show(2), { result: `${count} ${count === 1 ? 'access' : 'accesses'} to the drives for one small change` })
      return c.done()
    },
  }),
}
