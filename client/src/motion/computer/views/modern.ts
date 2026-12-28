/* Inside today's CPU (docs/gate/coa/BEYOND.md, chapter 14). What the hardware does is in ../beyond/rules/. */
import { view, type Views } from '../../compiler/view.ts'
import type { Cell, Panel, Tone } from '../../network/picture.ts'
import { access, fresh } from '../beyond/rules/memory.ts'
import { PROGRAMS, slowFirst, type Op } from '../beyond/rules/programs.ts'
import { chain, guesses, schedule } from '../beyond/rules/schedule.ts'
import { classWork, ports, type Class } from '../beyond/rules/together.ts'
import { computer } from '../picture.ts'

type ProgramId = keyof typeof PROGRAMS
const program = (ids: ProgramId[]) => ({ kind: 'choice' as const, key: 'program', label: 'Program', options: ids.map((k): [string, string] => [k, PROGRAMS[k].name]) })
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

export const views: Views = {
  /** A wider core helps until the needs between the instructions are all that is left. */
  widths: view<Record<string, never>>({
    controls: () => [program(['free', 'mixed', 'chain'])],
    make: (_, input) => {
      const { code, name } = PROGRAMS[input.program as ProgramId]
      const widths = [1, 2, 3, 4, 6, 8]
      const run = (w: number) => schedule(code, { width: w, order: 'in order' }).cycles
      const long = chain(code)
      const c = computer('Is twice as wide twice as fast?')
      const show = (upto: number): Panel[] => [{
        id: 'p', kind: 'plot', x: { label: 'instructions in one cycle', min: 0, max: 8, ticks: [1, 2, 3, 4, 6, 8] }, y: { label: 'cycles for ten', min: 0, max: 24, ticks: [0, 5, 10, 15, 20] },
        lines: [{ id: 'l', points: widths.slice(0, upto).map((w): [number, number] => [w, run(w)]), tone: 'seen' }],
        points: widths.slice(0, upto).map((w, i) => ({ id: `w${w}`, x: w, y: run(w), label: i === upto - 1 ? `${run(w)}` : undefined, tone: i === upto - 1 ? 'now' : 'done' })),
        marks: upto >= widths.length ? [{ id: 'c', axis: 'y', at: long, label: `longest chain: ${long}`, tone: 'bad' }] : [],
      }]
      c.step('One in each cycle', `“${name}”: a plain pipeline needs ${run(1)} cycles for the ten instructions.`, show(1), { result: `${run(1)} cycles` })
      c.step('Two in each cycle', run(2) < run(1) ? `Now ${run(2)}. That is less, but not half.` : `Still ${run(2)}. A second place helps nobody when each instruction waits for the one before.`, show(2), { result: `${run(2)} cycles` })
      c.step('Four in each cycle', run(4) < run(2) ? `${run(4)} cycles. Each doubling brings less than the one before.` : `${run(4)} cycles. Nothing is gained any more.`, show(4), { result: `${run(4)} cycles` })
      c.step('Eight, and the wall behind it', `The longest chain of needs takes ${plural(long, 'cycle')} by itself. No core, however wide, gets below that line, and fetching and decoding come on top.`, show(widths.length), { result: `${run(8)} cycles, never below ${long}` })
      return c.done()
    },
  }),

  /** Started in any order, finished in the order of the program. */
  order: view<{ wait: number }>({
    controls: () => [{ kind: 'choice', key: 'how', label: 'Overtaking', options: [['yes', 'allowed'], ['no', 'not allowed']] }],
    make: ({ wait }, input) => {
      const code: Op[] = slowFirst(PROGRAMS.mixed.code, wait).slice(0, 7)
      const { slots, cycles } = schedule(code, input.how === 'yes' ? { width: 2, order: 'out of order', window: 16 } : { width: 2, order: 'in order' })
      const c = computer('Who works when')
      const show = (part: 1 | 2 | 3): Panel[] => [{
        id: 'l', kind: 'lanes', span: 40, unit: 'cycle', ticks: [0, 10, 20, 30, 40], rows: code.map((o, i) => ({ id: `i${i}`, name: `${i + 1}  ${o.text.replace('load ', 'M[').replace(/\[(\w)$/, '[$1]')}` })),
        bars: slots.flatMap((s, i) => [
          ...(part > 1 && s.issue > s.fetch ? [{ id: `w${i}`, row: `i${i}`, from: s.fetch, to: s.issue, tone: 'gone' as const }] : []),
          { id: `x${i}`, row: `i${i}`, from: s.issue, to: s.done, name: i ? undefined : 'loading', tone: 'now' as const },
          ...(part > 2 && s.retire > s.done ? [{ id: `r${i}`, row: `i${i}`, from: s.done, to: s.retire, tone: 'done' as const }] : []),
        ]),
      }]
      const early = slots.flatMap((s, i) => (slots.slice(0, i).some((e) => e.issue > s.issue) ? [i + 1] : []))
      c.step('When each one works', early.length ? `Instruction 1 loads for ${wait} cycles. Instructions ${early.join(', ')} need nothing from it, so they work in the meantime.` : `Instruction 1 loads for ${wait} cycles. Everybody behind it stands still, although some of them need nothing from it.`, show(1))
      c.step('Before that: they wait', 'Dashed: the instruction is in the core already and waits for its inputs or its turn.', show(2))
      c.step('After that: they queue to leave', 'The results are kept back and count only in the order of the program. If instruction 1 fails, nothing that came later has happened.', show(3), { result: `${cycles} cycles for seven instructions` })
      return c.done()
    },
  }),

  /** The same name used twice is no need: each result gets a place of its own. */
  rename: view<Record<string, never>>({
    make: () => {
      const c = computer('One name, two boxes')
      const lines: [string, string][] = [['r1 = load A', 'p1 = load A'], ['r2 = r1 + 1', 'p2 = p1 + 1'], ['r1 = load B', 'p3 = load B'], ['r3 = r1 + 1', 'p4 = p3 + 1']]
      const show = (upto: number, tones: Record<number, Tone>): Panel[] => [{ id: 't', kind: 'table', cols: ['Program says', 'Core does'], rows: lines.map(([a, b], i) => ({ id: `l${i}`, cells: [a, i < upto ? b : ''], tone: tones[i] })) }]
      c.step('The program uses r1 twice', 'Lines 1 and 2 are one job, lines 3 and 4 another. They share nothing but the name r1.', show(0, { 0: 'seen', 2: 'seen' }))
      c.step('That looks like a danger', 'If line 3 runs before line 2, it overwrites the r1 that line 2 still needs. So may line 3 not go first?', show(0, { 1: 'bad', 2: 'bad' }))
      c.step('Each result gets a fresh box', 'The core has hundreds of boxes, p1, p2 and so on. The first r1 lives in p1.', show(2, { 0: 'now', 1: 'now' }))
      c.step('The second r1 is another box', 'Line 3 writes p3. The number in p1 stays as long as somebody needs it.', show(4, { 2: 'now', 3: 'now' }))
      c.step('Now the jobs are free', 'Only true needs are left: 2 needs 1, and 4 needs 3. Lines 3 and 4 may overtake.', show(4, { 0: 'seen', 1: 'seen', 2: 'done', 3: 'done' }), { result: 'A name can be used again without waiting' })
      return c.done()
    },
  }),

  /** Two bits that learn a loop. */
  counter: view<{ rounds: number }>({
    controls: () => [{ kind: 'choice', key: 'loop', label: 'The loop runs', options: [['1110', '4 times'], ['11111110', '8 times']] }],
    make: ({ rounds }, input) => {
      const run = guesses(input.loop.repeat(rounds), 'two bits')
      const c = computer('A counter that guesses')
      const NAME = ['surely not', 'rather not', 'rather yes', 'surely yes']
      const show = (n: number, right?: boolean): Panel[] => [{
        id: 's', kind: 'states', boxes: NAME.map((id, i) => ({ id, at: [i % 2 ? 1 : 0, i > 1 ? 0 : 1] as [number, number], tone: i === n ? (right === false ? ('bad' as const) : ('now' as const)) : undefined })),
        arrows: [[0, 1], [1, 0], [1, 2], [2, 1], [2, 3], [3, 2]].map(([a, b]) => ({ a: NAME[a], b: NAME[b] })),
        markers: [{ id: 'm', name: String(n), at: NAME[n] }],
      }]
      c.step('It starts at 2: rather yes', 'The question is “go round again?”. At 2 or 3 the core guesses yes and fetches the loop once more. Every yes counts up, every no counts down.', show(2))
      let good = 0
      run.forEach((g, i) => {
        if (g.right) good++
        const after = g.taken ? Math.min(3, g.counter! + 1) : Math.max(0, g.counter! - 1)
        const round = Math.floor(i / input.loop.length) + 1
        const place = (i % input.loop.length) + 1
        // Only what teaches: the first yes, every no, and the yes right after a no.
        if (i === 0) c.step('Yes: right', 'The loop goes round, as guessed. The counter goes up to 3.', show(after, true))
        else if (!g.taken) c.step(`Time ${place} of round ${round}: no`, `The loop ends. It had guessed yes, so this one is wrong. But the counter falls only to ${after}: one surprise does not change its mind.`, show(after, false), { result: `${good} of ${i + 1} right` })
        else if (!run[i - 1].taken) c.step(`Round ${round} begins: yes`, 'The guess is yes and it is right again. With one bit of memory it would have been wrong here too.', show(after, true), { result: `${good} of ${i + 1} right` })
      })
      return c.done()
    },
  }),

  /** What wrong guesses cost. */
  cost: view<{ width: number; share: number }>({
    controls: () => [{ kind: 'choice', key: 'right', label: 'Guesses right', options: [['90', '90%'], ['95', '95%'], ['99', '99%']], value: '95' }, { kind: 'number', key: 'lost', label: 'Cycles lost by a wrong one', min: 5, max: 25, step: 5, value: 15 }],
    make: ({ width, share }, input) => {
      const [right, lost] = [Number(input.right), Number(input.lost)]
      const n = 1000
      const best = n / width
      const branches = n / share
      const wrong = Math.round((branches * (100 - right)) / 100)
      const c = computer('A thousand instructions')
      const show = (k: number): Panel[] => [{ id: 'l', kind: 'line', max: 800, ticks: [0, 200, 400, 600, 800].map((v) => ({ at: v, label: String(v) })), rows: [
        { id: 'b', name: 'If all are right', bars: [{ id: 'b1', from: 0, to: best, label: String(best), tone: 'seen' }] },
        { id: 'w', name: `With ${right}%`, bars: k ? [{ id: 'w1', from: 0, to: best, label: String(best), tone: 'seen' }, { id: 'w2', from: best, to: best + wrong * lost, label: `+ ${wrong * lost}`, tag: '+', tone: 'bad' }] : [] },
      ] }]
      c.step(`${width} in each cycle, if nothing goes wrong`, `${n} instructions in ${best} cycles. About one in ${share} is a branch, so ${branches} times the core has to guess.`, show(0), { result: `${best} cycles` })
      c.step(`${wrong} guesses are wrong`, `Each throws away what was fetched since, and costs ${lost} cycles in this model: ${wrong} × ${lost} = ${wrong * lost}.`, show(1), { result: `${best + wrong * lost} cycles, ${((best + wrong * lost) / best).toFixed(2)} times as long` })
      return c.done()
    },
  }),

  /** What is thrown away leaves a warm place in the cache. */
  spectre: view<{ secret: number }>({
    make: ({ secret }) => {
      const c = computer('A trace of something that never happened')
      const at = [secret - 2, secret - 1, secret, secret + 1]
      const show = (warm: boolean, timed: boolean, tones: Record<string, Tone> = {}): Panel[] => [
        { id: 'mem', kind: 'memory', cells: [['a[0]', '10'], ['a[1]', '20'], ['a[2]', '30'], ['beyond', String(secret)]].map(([addr, v]) => ({ addr, v, tone: tones[addr] })), pointers: [{ id: 'x', name: 'x', at: 'beyond' }] },
        { id: 't', kind: 'table', cols: ['Line of b', 'In the cache', 'Time to load'], rows: at.map((k) => ({ id: `b${k}`, cells: [String(k), warm && k === secret ? 'yes' : 'no', timed ? (k === secret ? 'short' : 'long') : ''], tone: k === secret && warm ? (timed ? 'now' : 'seen') : undefined })) },
      ]
      c.step('A careful program', '“If x is less than 3, load line a[x] of b.” Behind the array lies a secret. The check keeps everybody away from it.', show(false, false, { beyond: 'bad' }))
      c.step('The guess: x will be fine', 'It was fine the last hundred times. The check has to wait for a slow load, so the core goes ahead.', show(false, false, { beyond: 'now' }))
      c.step(`It loads the secret ${secret}, and line ${secret} of b`, 'All this is work on trial. Nothing of it counts yet, and no program can see the number.', show(true, false, { beyond: 'now' }))
      c.step('The guess was wrong', 'The core throws the number away, as it should. In the registers nothing has happened. But the line of b stays in the cache.', show(true, false))
      c.step('The attacker takes the time', `Every line of b is loaded and timed. One answers quickly: line ${secret}. That is the secret.`, show(true, true), { result: `The secret is ${secret}, and nobody ever read it` })
      return c.done()
    },
  }),

  /** One instruction, many sums; the last ones do not fill it. */
  leftover: view<Record<string, never>>({
    controls: () => [{ kind: 'number', key: 'n', label: 'Numbers', min: 1, max: 24, value: 19 }, { kind: 'choice', key: 'w', label: 'In one instruction', options: [['4', '4'], ['8', '8']], value: '8' }],
    make: (_, input) => {
      const [n, w] = [Number(input.n), Number(input.w)]
      const need = Math.ceil(n / w)
      const c = computer('Ten more for every number')
      const old = (i: number) => (i * 7 + 3) % 50
      const show = (done: number): Panel[] => [{ id: 'v', kind: 'bits', rows: Array.from({ length: need }, (_, r) => ({ id: `r${r}`, name: `${r + 1}`, cells: Array.from({ length: w }, (_, k): Cell => { const i = r * w + k; return { id: `c${i}`, v: i >= n ? '' : String(old(i) + (r < done ? 10 : 0)), tone: i >= n ? 'gone' : r === done - 1 ? 'now' : r < done ? 'done' : undefined } }) })) }]
      c.step(`${plural(n, 'number')}, ${w} in a row`, `Each row fits into one wide register. Each number has a lane of its own.`, show(0))
      for (let r = 1; r <= need; r++) {
        const empty = r === need ? need * w - n : 0
        c.step(`Instruction ${r}`, empty ? `The last row has ${plural(empty, 'empty lane')}. The instruction takes as long as a full one, and a mask says which lanes count.` : `One “add”, and ${w} sums are done in the same moment.`, show(r), r === need ? { result: `${plural(need, 'instruction')} instead of ${n}: ${(n / need).toFixed(1)} times fewer` } : {})
      }
      return c.done()
    },
  }),

  /** Two cores add 1 to the same number. */
  lost: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'how', label: 'Adding is', options: [['three', 'three steps'], ['one', 'one step nobody can split']] }],
    make: (_, input) => {
      const c = computer('Two cores count visitors')
      const show = (mem: number, a: string, b: string, tones: Record<string, Tone> = {}): Panel[] => [{ id: 't', kind: 'table', cols: ['Core 1 holds', 'Counter', 'Core 2 holds'], rows: [{ id: 'r', cells: [a, String(mem), b], tones: [tones.a, tones.m, tones.b] }] }]
      c.step('The counter is at 7', 'At each door a core counts. Now one visitor comes through each door at the same moment. It should be 9 afterwards.', show(7, '', ''))
      if (input.how === 'three') {
        c.step('Core 1 reads 7', 'Adding 1 is really three steps: read, add, write.', show(7, '7', '', { a: 'now' }))
        c.step('Core 2 reads 7 too', 'Nothing forbids it. Core 1 has not written yet.', show(7, '7', '7', { a: 'seen', b: 'now' }))
        c.step('Both add 1', 'Each has 8 in its own register, and each is right as far as it knows.', show(7, '8', '8', { a: 'now', b: 'now' }))
        c.step('Core 1 writes 8, core 2 writes 8', 'The second write covers the first. One visitor is lost.', show(8, '8', '8', { m: 'bad' }), { result: '8 instead of 9' })
      } else {
        c.step('Core 1 takes the line for itself', 'It asks for the only copy and lets nobody have it until it has read, added and written.', show(8, '8', '', { a: 'now', m: 'now' }))
        c.step('Core 2 had to wait', 'It gets the line only now, so it reads 8.', show(8, '', '8', { b: 'now' }))
        c.step('Core 2 writes 9', 'Both visitors are counted. The price is that one had to wait: this work cannot be done side by side.', show(9, '', '9', { m: 'done' }), { result: '9, as it should be' })
      }
      return c.done()
    },
  }),

  /** Two counters that nobody shares, in one line of the cache or in two. */
  neighbours: view<{ rounds: number; own: number; far: number }>({
    controls: () => [{ kind: 'choice', key: 'where', label: 'The two counters lie', options: [['same', 'side by side'], ['apart', 'in lines of their own']] }],
    make: ({ rounds, own, far }, input) => {
      const same = input.where === 'same'
      let lines = same ? [fresh(2)] : [fresh(2), fresh(2)]
      const c = computer('Two cores, two counters')
      const span = 2 * rounds * far
      const bars: { id: string; row: string; from: number; to: number; tone: Tone }[] = []
      let [t, talk] = [0, 0]
      const free = [0, 0]
      for (let r = 0; r < rounds; r++) for (const core of [0, 1]) {
        const which = same ? 0 : core
        const told = access(lines[which], { core, write: r + 1 })
        lines = lines.map((l, i) => (i === which ? told.after : l))
        const moved = told.bus.length > 0
        if (moved) talk++
        // A line can be in one place only: the other core waits until it is there.
        const from = same ? Math.max(free[core], t) : free[core]
        const to = from + (moved ? far : own)
        bars.push({ id: `b${core}${r}`, row: `c${core}`, from, to, tone: moved ? 'bad' : 'done' })
        free[core] = t = to
      }
      const end = Math.max(...free)
      const show = (upto: number): Panel[] => [{ id: 'l', kind: 'lanes', span, unit: 'cycle', rows: [{ id: 'c0', name: 'Core 1' }, { id: 'c1', name: 'Core 2' }], bars: bars.slice(0, upto) }]
      c.step('The first two additions', same ? `Core 1 fetches the line with both counters. Core 2 wants to write its own counter, but it lies in the same line, so the line has to move: about ${far} cycles in this model.` : `Each core fetches its own line once. That takes about ${far} cycles in this model.`, show(2))
      c.step(`All ${rounds} additions of each core`, same ? 'The cores never use the same number. Still every addition takes the line away from the other one.' : `From now on each finds its line at home, and an addition takes ${plural(own, 'cycle')}. Nobody says a word.`, show(bars.length), { result: `${end} cycles, ${plural(talk, 'time')} a line had to travel` })
      return c.done()
    },
  }),

  /** Two programs share the places of one core. */
  threads: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'who', label: 'In the core', options: [['a', 'program A'], ['b', 'program B'], ['both', 'both at once']], value: 'both' }],
    make: (_, input) => {
      const W = 4
      const own = (code: Op[], p: string): Op[] => code.map((o) => ({ ...o, to: o.to && p + o.to, from: o.from.map((r) => p + r) }))
      const [a, b] = [own(slowFirst(PROGRAMS.mixed.code, 12), 'a'), own(slowFirst(PROGRAMS.free.code, 8), 'b')]
      const code = input.who === 'a' ? a.map((o) => ({ o, p: 'A' })) : input.who === 'b' ? b.map((o) => ({ o, p: 'B' })) : a.flatMap((o, i) => [{ o, p: 'A' }, { o: b[i], p: 'B' }])
      const run = (list: Op[]) => schedule(list, { width: W, order: 'out of order', window: 32 })
      const { slots, cycles } = run(code.map((x) => x.o))
      const most = 24
      const used = new Map<number, string[]>()
      slots.forEach((s, i) => used.set(s.issue, [...(used.get(s.issue) ?? []), code[i].p]))
      const c = computer('Four places in every cycle')
      const show = (upto: number): Panel[] => [{ id: 'g', kind: 'bits', wrap: 12, heads: Array.from({ length: most }, (_, i) => String(i + 1)), rows: Array.from({ length: W }, (_, k) => ({ id: `p${k}`, name: `Place ${k + 1}`, cells: Array.from({ length: most }, (_, i): Cell => { const v = i < upto ? used.get(i + 1)?.[k] : undefined; return { id: `s${k}-${i}`, v: v ?? '', tone: v === 'A' ? 'now' : v === 'B' ? 'done' : i >= cycles ? 'gone' : undefined } }) })) }]
      const share = Math.round((code.length / (cycles * W)) * 100)
      c.step('The first cycles', 'Each column is a cycle, each row a place where an instruction can start. An empty field is a chance that nobody used.', show(8))
      c.step('To the end', input.who === 'both' ? 'While one program waits for memory, the other one fills the gaps. To the outside this looks like two cores.' : 'The program waits for its loads again and again, and four places stand empty.', show(most), { result: `${code.length} instructions in ${cycles} cycles, ${share}% of the places used` })
      if (input.who === 'both') { const [x, y] = [run(a).cycles, run(b).cycles]; c.step('Was it worth it?', `One after the other: ${x} + ${y} = ${x + y} cycles. Together: ${cycles}. But A alone would have been done after ${x}, so each program by itself may be a little slower.`, show(most), { result: `${x + y} cycles become ${cycles}` }) }
      return c.done()
    },
  }),

  /** Flynn's four classes: how many instructions, on how many data. */
  classes: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'kind', label: 'Class', options: [['SISD', 'SISD'], ['SIMD', 'SIMD'], ['MISD', 'MISD'], ['MIMD', 'MIMD']], value: 'SIMD' }],
    make: (_, input) => {
      const kind = input.kind as Class
      const work = classWork(kind)
      const units = Math.max(...work.map((w) => w.unit)) + 1
      const beats = Math.max(...work.map((w) => w.beat)) + 1
      const c = computer('Who works on what?')
      const show = (upto: number): Panel[] => [{ id: 'l', kind: 'lanes', span: 8, unit: 'beat', ticks: [0, 2, 4, 6, 8], rows: Array.from({ length: units }, (_, u) => ({ id: `u${u}`, name: `Unit ${u + 1}` })), bars: work.filter((w) => w.beat < upto).map((w) => ({ id: `${w.unit}-${w.beat}`, row: `u${w.unit}`, from: w.beat, to: w.beat + 1, name: `${w.does} ${w.on}`, short: w.on, tone: w.beat === upto - 1 ? ('now' as const) : ('done' as const) })) }]
      const first = { SISD: 'One unit, one instruction at a time, on one number at a time.', SIMD: 'One instruction for all units: add. But each unit adds to a number of its own.', MISD: 'Three programs, written by different people, get the same number a1. Then they compare what they found.', MIMD: 'Each unit has its own program and its own data. None waits for the others.' }[kind]
      const then = { SISD: 'This is the processor of chapters 4 to 6.', SIMD: 'The rows of adders in a core work like this, and so does a warp of a graphics chip.', MISD: 'No faster, but safer: one wrong result is outvoted. Hardly any machine is built this way.', MIMD: 'Every chip with several cores, every server hall and every supercomputer.' }[kind]
      c.step(kind === 'SISD' ? 'One after the other' : 'In the first beat', first, show(1))
      c.step({ SISD: 'Single instruction, single data', SIMD: 'Single instruction, multiple data', MISD: 'Multiple instruction, single data', MIMD: 'Multiple instruction, multiple data' }[kind], then, show(beats), { result: kind === 'SISD' ? '8 numbers in 8 beats' : kind === 'SIMD' ? '8 numbers in 2 beats' : kind === 'MISD' ? 'The same 2 numbers, three times' : '4 different jobs at once' })
      return c.done()
    },
  }),

  /** One way into memory for instructions and data, or one for each. */
  ports: view<{ code: { text: string; data: boolean }[] }>({
    controls: () => [{ kind: 'choice', key: 'way', label: 'Ways to memory', options: [['one', 'one for all'], ['two', 'one for each']] }],
    make: ({ code }, input) => {
      const split = input.way === 'two'
      const { jobs, cycles } = ports(code.map((q) => q.data), split)
      const other = ports(code.map((q) => q.data), !split).cycles
      const span = Math.max(cycles, other)
      const c = computer(code.map((q, i) => `${i + 1} ${q.text}`).join('   '))
      const show = (upto: number): Panel[] => [{ id: 'l', kind: 'lanes', span, unit: 'cycle', ticks: Array.from({ length: span + 1 }, (_, i) => i), rows: [{ id: 'code', name: 'Instructions' }, { id: 'data', name: 'Data' }], bars: jobs.filter((j) => j.from < upto).map((j) => ({ id: `${j.row}${j.what}`, row: j.row, from: j.from, to: j.from + 1, name: j.what, tone: j.from === upto - 1 ? ('now' as const) : ('done' as const) })) }]
      c.step('The first two cycles', split ? 'Instruction 1 is fetched. In the next cycle its number is read, and instruction 2 is fetched at the same time.' : 'Instruction 1 is fetched. In the next cycle its number is read, so instruction 2 cannot be fetched.', show(2))
      c.step('All of them', split ? 'Both ways are used in the same cycle, and nobody waits.' : 'Whenever a number is read or written, no instruction can come in.', show(cycles), { result: `${cycles} cycles, ${split ? `not ${other}` : `with two ways only ${other}`}` })
      return c.done()
    },
  }),
}
