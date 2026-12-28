/* Memory today (docs/gate/coa/BEYOND.md, chapter 16). What the hardware does is in ../beyond/rules/storage.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { left, serve } from '../beyond/rules/storage.ts'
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
}
