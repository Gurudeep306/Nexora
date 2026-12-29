/* Who may use the bus, and what a trip over it costs. What happens is worked out in ../rules/arbiter.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { bars, choice, formula, number, part, plural, wire } from '../alu/common.ts'
import { CHAIN } from '../io/interrupts.ts'
import { computer, type BoardPanel, type Drawing, type Signal, type Tone } from '../picture.ts'
import { blockCycles, choose, contest, rides, wiresFor, type Order } from '../rules/arbiter.ts'

interface Masters { masters: string[]; ask: string[]; last?: string }
const HEAD = { name: 'Arbiter', hue: 'control' as const }

/** Every master with a request and a grant of its own. */
const star = (names: string[], wide: boolean): Drawing => {
  const [aw, x, w] = wide ? [15, 42, 16] : [9, 20.4, 12]
  const rows = names.length * 6.6 - 1.6
  return {
    cols: x + w + (wide ? 2 : 0), rows,
    parts: [part('arb', 'box', [0, 0.4, aw, rows - 0.8], HEAD), ...names.map((name, i) => part(`m${i}`, 'box', [x, i * 6.6 + 0.4, w, 4.4], { name, hue: 'io' }))],
    wires: names.flatMap((_, i) => [
      wire(`r${i}`, [[x, i * 6.6 + 1.6], [aw, i * 6.6 + 1.6]], { arrow: 'end' }),
      wire(`g${i}`, [[aw, i * 6.6 + 3.8], [x, i * 6.6 + 3.8]], { arrow: 'end' }),
    ]),
  }
}
/** One bundle of number wires that all masters read; one request wire for all. */
const counter = (names: string[], wide: boolean): Drawing => {
  const [aw, t, u, x, w] = wide ? [15, 24, 32, 42, 16] : [9, 12, 16, 20.4, 12]
  const n = names.length
  const y = (i: number) => i * 6.6 + 1.6
  const rows = n * 6.6 - 1.6
  return {
    cols: x + w + (wide ? 2 : 0), rows,
    parts: [
      part('arb', 'box', [0, 0.4, aw, rows - 0.8], HEAD), ...names.map((name, i) => part(`m${i}`, 'box', [x, i * 6.6 + 0.4, w, 4.4], { name, hue: 'io' })),
      ...names.slice(1, -1).map((_, i) => part(`d${i}`, 'dot', [t - 0.5, y(i + 1) - 0.5, 1, 1])),
      ...names.slice(1, -1).map((_, i) => part(`e${i}`, 'dot', [u - 0.5, y(i + 1) + 1.7, 1, 1])),
    ],
    wires: [
      wire('c0', [[aw, y(0)], [t, y(0)]], { bus: true }),
      ...names.slice(1).map((_, i) => wire(`t${i + 1}`, [[t, y(i)], [t, y(i + 1)]], { bus: true })),
      ...names.map((_, i) => wire(`b${i}`, [[t, y(i)], [x, y(i)]], { arrow: 'end', bus: true })),
      ...names.map((_, i) => wire(`q${i}`, i === n - 1 ? [[x, y(i) + 2.2], [aw, y(i) + 2.2]] : [[x, y(i) + 2.2], [u, y(i) + 2.2], [u, y(i + 1) + 2.2]], i === n - 1 ? { arrow: 'end' } : {})),
    ],
  }
}
const taps = (d: Masters, asks: boolean[], id: string) => Object.fromEntries(d.masters.map((name, i) => [`${id}${i}`, { set: { key: `m${i}`, value: asks[i] ? '0' : '1' }, label: `${name} ${asks[i] ? 'asks for the bus' : 'is quiet'}. Tap to change it.` }]))
const switches = (d: Masters) => d.masters.map((name, i) => ({ kind: 'tap' as const, key: `m${i}`, label: name, options: ['0', '1'], value: d.ask.includes(name) ? '1' : '0' }))
const list = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
const ORDER: [string, string][] = [['fixed', 'always the same order'], ['turn', 'in turn']]

export const views: Views = {
  /** The grant goes from one to the next. */
  chain: view<Masters>({
    controls: switches,
    make: (d, input) => {
      const asks = d.masters.map((_, i) => input[`m${i}`] === '1')
      const [wide, narrow] = [CHAIN(d.masters, true, HEAD), CHAIN(d.masters, false, HEAD)]
      const c = computer('A chain')
      const k = choose(asks, 'fixed')
      const lit = Object.fromEntries(asks.flatMap((a, i) => (a ? [[`r${i}`, 'seen' as Tone]] : [])))
      const p = (arb: string, tones: Record<string, Tone>, via?: string): Panel[] => [{ id: 'b', kind: 'board', wide, narrow, taps: taps(d, asks, 'd'), values: { cpu: arb, ...Object.fromEntries(asks.map((a, i) => [`d${i}`, i === k && arb === 'busy' ? 'has the bus' : a ? 'asks' : 'quiet'])) }, tones: { ...lit, ...tones }, tokens: via ? [{ id: 't', name: 'grant', via: [via] }] : [] } as BoardPanel]
      if (k < 0) {
        c.step('Nobody asks', 'The bus is free. Tap a master to let it ask.', p('free', {}))
        return c.done()
      }
      const names = d.masters.filter((_, i) => asks[i])
      c.step(`${list(names)} ask${names.length > 1 ? '' : 's'}`, 'One request wire serves all. The arbiter knows that the bus is wanted, but not by whom.', p('request', {}))
      for (let i = 0; i <= k; i++) c.step(i ? `${d.masters[i - 1]} hands it on` : 'The arbiter lets the grant go', i ? `It does not need the bus. Handing on costs the time of a gate or two, in every master on the way.` : 'One wire, and it ends at the first master.', p('grant', { [`g${i}`]: 'now' }, `g${i}`))
      c.step(`${d.masters[k]} keeps it, and says “busy”`, 'It pulls the busy wire. As long as it does, no new grant is given. When the wire goes back, the next round begins.', p('busy', { [`v${k}`]: 'now', [`d${k}`]: 'done' }), { result: names.length > 1 ? `${list(names.slice(1))} must wait: further down the chain` : `${d.masters[k]} uses the bus` })
      return c.done()
    },
  }),

  /** A number goes round; the one that asked and hears its own number takes the bus. */
  poll: view<Masters>({
    controls: switches,
    make: (d, input) => {
      const n = d.masters.length
      const asks = d.masters.map((_, i) => input[`m${i}`] === '1')
      const bits = Math.ceil(Math.log2(n))
      const code = (i: number) => i.toString(2).padStart(bits, '0')
      const [wide, narrow] = [counter(d.masters, true), counter(d.masters, false)]
      const c = computer('A counter calls the numbers')
      const k = choose(asks, 'fixed')
      const lit = Object.fromEntries(asks.flatMap((a, i) => (a ? d.masters.slice(i).map((_, j): [string, Tone] => [`q${i + j}`, 'seen']) : [])))
      const way = (i: number) => ['c0', ...Array.from({ length: i }, (_, j) => `t${j + 1}`), `b${i}`]
      const p = (arb: string, tones: Record<string, Tone>, i?: number): Panel[] => [{ id: 'b', kind: 'board', wide, narrow, taps: taps(d, asks, 'm'), values: { arb, ...Object.fromEntries(asks.map((a, j) => [`m${j}`, `${code(j)}${a ? ', asks' : ''}`])) }, tones: { ...lit, ...tones }, tokens: i === undefined ? [] : [{ id: 't', name: code(i), via: way(i) }] } as BoardPanel]
      if (k < 0) {
        c.step('Nobody asks', 'The counter stands still. Tap a master to let it ask.', p('waits', {}))
        return c.done()
      }
      c.step('Somebody asks', `Every master has a number of ${plural(bits, 'bit')}. The arbiter sees one request wire, so it has to find out who it was.`, p('request', {}))
      for (let i = 0; i <= k; i++) c.step(`It calls ${code(i)}`, i === k ? `${d.masters[i]} has this number, and it asked. It says “busy”, and the counter stops.` : `${d.masters[i]} has this number but did not ask. The counter goes on.`, p(code(i), { ...Object.fromEntries(way(i).map((w) => [w, 'now' as Tone])), [`m${i}`]: i === k ? 'done' : 'seen' }, i), i === k ? { result: `${d.masters[k]} after ${plural(k + 1, 'call')}. Next time the counter can go on from here: then everybody has a turn` } : {})
      return c.done()
    },
  }),

  /** Request and grant for each: the arbiter sees everything at once. */
  own: view<Masters & { order?: Order }>({
    controls: (d) => [choice('o', 'Rule', ORDER, d.order ?? 'fixed'), choice('last', 'Served last', d.masters.map((m, i): [string, string] => [String(i), m]), String(d.masters.indexOf(d.last ?? d.masters[0]))), ...switches(d)],
    make: (d, input) => {
      const asks = d.masters.map((_, i) => input[`m${i}`] === '1')
      const order = input.o as Order
      const last = Number(input.last)
      const [wide, narrow] = [star(d.masters, true), star(d.masters, false)]
      const c = computer('A pair of wires for each')
      const k = choose(asks, order, last)
      const lit = Object.fromEntries(asks.flatMap((a, i) => (a ? [[`r${i}`, 'seen' as Tone]] : [])))
      const p = (arb: string, tones: Record<string, Tone>, give = false): Panel[] => [{ id: 'b', kind: 'board', wide, narrow, taps: taps(d, asks, 'm'), values: { arb, ...Object.fromEntries(asks.map((a, i) => [`m${i}`, give && i === k ? 'has the bus' : a ? 'asks' : 'quiet'])) }, tones: { ...lit, ...tones }, tokens: give ? [{ id: 't', name: 'grant', via: [`g${k}`] }] : [] } as BoardPanel]
      if (k < 0) {
        c.step('Nobody asks', 'Tap a master to let it ask.', p('free', {}))
        return c.done()
      }
      const who = d.masters.filter((_, i) => asks[i])
      c.step(`${list(who)} ask${who.length > 1 ? '' : 's'}`, 'Each has a request wire of its own. So the arbiter sees at once who wants the bus.', p('sees all', {}))
      const n = d.masters.length
      const row = Array.from({ length: n }, (_, i) => d.masters[order === 'fixed' ? i : (last + 1 + i) % n])
      c.step(order === 'fixed' ? 'The rule: from top to bottom' : `The rule: start after ${d.masters[last]}`, `It looks in the order ${row.join(', ')}. The first that asks is ${d.masters[k]}. In hardware this is a few gates, not a search.`, p(order === 'fixed' ? 'top first' : 'in turn', { arb: 'now' }))
      c.step(`${d.masters[k]} gets its own grant`, 'The answer goes straight there, past nobody. The time does not grow with the length of a row.', p('grant', { [`g${k}`]: 'now', [`m${k}`]: 'done' }, true), { result: `${d.masters[k]} uses the bus${order === 'turn' ? ', and is the last in the order next time' : ''}` })
      return c.done()
    },
  }),

  /** All drive their numbers at once; the largest is left. */
  contest: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ids', label: 'Numbers', tries: d.tries, max: 20 }],
    make: (_, input) => {
      const words = input.ids.trim().split(/[\s,]+/)
      if (words.length < 2 || words.length > 4 || words.some((w) => !/^[01]{4}$/.test(w))) throw new Error('Write two to four numbers of four bits each, for example 0101 0110.')
      if (new Set(words).size < words.length) throw new Error('Every master needs a number of its own.')
      const ids = words.map((w) => parseInt(w, 2))
      const all = contest(ids, 4)
      const c = computer('The numbers decide it')
      const p = (k: number, look: number | null): Panel[] => [{ id: 'b', kind: 'bits', rows: [
        ...words.map((w, i) => ({ id: `w${i}`, name: `No. ${ids[i]}`, cells: [...w].map((v, j) => {
          const mine = all[k].drives[i].bits[j]
          const clash = look !== null && v === '0' && all[k].lines[j] === '1' && ![...w].slice(0, j).some((x, q) => x === '0' && all[k].lines[q] === '1')
          return { v: mine, tone: v === '1' && mine === '0' ? ('gone' as Tone) : clash ? ('bad' as Tone) : undefined }
        }) })),
        { id: 'l', name: 'On the wires', rule: true, cells: [...all[k].lines].map((v) => ({ v, tone: 'now' as Tone })) },
      ] }]
      c.step(`${words.length} masters put their numbers on the same wires`, 'A wire shows 1 as soon as one of them drives a 1. So the wires show a mixture, which may be nobody’s number.', p(0, null))
      all.forEach((l, k) => {
        const out = l.drives.flatMap((x, i) => (x.out ? [`No. ${ids[i]}`] : []))
        const next = all[k + 1]
        if (next) {
          c.step(`${list(out)} see${out.length > 1 ? '' : 's'} a 1 where ${out.length > 1 ? 'they have' : 'it has'} a 0`, 'Someone with a larger number is there. Whoever sees this takes this bit and all bits below it back.', p(k, k))
          c.step('The wires settle again', 'With those bits gone, some wires may fall back to 0. Then a master that had given up too much puts its bits on again.', p(k + 1, null))
        }
      })
      const best = Math.max(...ids)
      c.step(`The wires show ${all.at(-1)!.lines}`, `That is No. ${best}, the largest. It sees its own number and takes the bus. No arbiter was asked.`, p(all.length - 1, all.length - 1), { result: `No. ${best} has the bus` })
      return c.done()
    },
  }),

  /** The bus over time under two rules. */
  fair: view<{ masters: string[]; every: number[]; long: number; until: number }>({
    controls: () => [choice('o', 'Rule', ORDER, 'fixed')],
    make: (d, input) => {
      const { runs, longest } = rides(d.every, d.long, d.until, input.o as Order)
      const c = computer('Who waits how long?')
      const p = (now: number): Panel[] => [{ id: 'l', kind: 'lanes', span: d.until, unit: '', now, rows: d.masters.map((name, i) => ({ id: `m${i}`, name })), bars: runs.map((r, i) => ({ id: `r${i}`, row: `m${r.who}`, from: r.from, to: r.to, name: 'bus', short: '', tone: r.to === now ? ('now' as Tone) : undefined })) }]
      runs.slice(0, 4).forEach((r, i) => c.step(`${d.masters[r.who]} has the bus`, i ? (input.o === 'fixed' ? 'As soon as the bus is free, the first in the order that asks gets it. How long the others have waited does not count.' : 'The one that was just served is now last in the order.') : 'All ask at the start. The first in the order gets it.', p(r.to)))
      const worst = longest.indexOf(Math.max(...longest))
      const served = d.masters.map((_, i) => runs.filter((r) => r.who === i).length)
      c.step('Look at the whole time', input.o === 'fixed' && !served[worst] ? `${d.masters[worst]} never got the bus. This is called starvation: every single decision was right, and still somebody waits for ever.` : `Rides: ${served.join(', ')}. The longest wait was ${longest[worst]} cycles.`, p(d.until), { result: input.o === 'fixed' ? `Longest wait: ${longest[worst]} cycles, ${d.masters[worst]}` : `Nobody waits longer than ${longest[worst]} cycles` })
      return c.done()
    },
  }),

  /** Wires, for more and more masters. */
  wires: view<{ n: number; sizes: number[] }>({
    controls: (d) => [choice('n', 'Masters', d.sizes.map((v): [string, string] => [String(v), String(v)]), String(d.n))],
    make: (d, input) => {
      const n = Number(input.n)
      const w = wiresFor(n)
      const max = wiresFor(Math.max(...d.sizes)).own + 1
      const c = computer('What the ways cost')
      const all: [string, number][] = [['Chain', w.chain], ['Counter', w.poll], ['A pair each', w.own]]
      const p = (k: number, tex: string): Panel[] => [bars('l', max, [0, max / 2, max], all.map(([name, v], i) => ({ id: `w${i}`, name, bars: i <= k ? [{ id: 'b', from: 0, to: v, label: String(v), tone: i === k ? 'now' : undefined }] : [] }))), formula(tex)]
      c.step(`A chain: ${w.chain} wires`, 'Request, grant, busy. A new master is simply put at the end. But the grant has to pass all before it.', p(0, String.raw`1 + 1 + 1 = \now{3}`))
      c.step(`A counter: ${w.poll} wires`, `The number of a master needs ${plural(w.poll - 2, 'wire')}, and request and busy come on top.`, p(1, String.raw`\lceil \log_2 ${n} \rceil + 2 = \now{${w.poll}}`))
      c.step(`A pair for each: ${w.own} wires`, 'Request and grant for every master, and one busy wire. The most wires, and the fastest answer.', p(2, String.raw`2 \times ${n} + 1 = \now{${w.own}}`), { result: `${w.chain}, ${w.poll} and ${w.own} wires for ${n} masters` })
      return c.done()
    },
  }),

  /** A read with a common clock: the slow side asks for time. */
  sync: view<{ wait: number }>({
    controls: (d) => [number('w', 'Memory needs more', 0, 3, d.wait)],
    make: (_, input) => {
      const w = Number(input.w)
      const end = 3 + w
      const signals = (on: string): Signal[] => [
        { id: 'clk', name: 'Clock', kind: 'clock', period: 1 },
        { id: 'a', name: 'Address', kind: 'bus', points: [[0, ''], [0.2, 'A'], [end, '']], tone: on === 'a' ? 'now' : undefined },
        { id: 'r', name: 'Read', kind: 'bit', points: [[0, '0'], [0.5, '1'], [end, '0']], tone: on === 'r' ? 'now' : undefined },
        { id: 'wait', name: 'Wait', kind: 'bit', points: w ? [[0, '0'], [1, '1'], [1 + w, '0']] : [[0, '0']], tone: on === 'wait' ? 'now' : undefined },
        { id: 'd', name: 'Data', kind: 'bus', points: [[0, ''], [1.4 + w, 'D'], [end, '']], tone: on === 'd' ? 'now' : undefined },
      ]
      const c = computer('One clock for all')
      const s = (now: number, on: string, title: string, why: string, result?: string) => c.step(title, why, [{ id: 'w', kind: 'wave', span: 6.5, now, signals: signals(on) }], { result })
      s(0.95, 'a', 'Cycle 1: the address', 'Everybody on the bus looks at the wires at the clock edge, not in between. So no answer is needed.')
      if (w) s(1 + w, 'wait', `${plural(w, 'wait state')}`, `Memory is not ready. It holds “wait”, and the master does nothing for ${plural(w, 'whole cycle')}, also if only a nanosecond was missing.`)
      s(2.4 + w, 'd', `Cycle ${2 + w}: the data`, 'The word is on the wires. At the next clock edge the master takes it.')
      s(6.5, '', 'Done', `The trip took ${3 + w} cycles. With a handshake instead of a clock it would take just as long as memory needs, and two answers.`, `3 + ${w} = ${3 + w} cycles`)
      return c.done()
    },
  }),

  /** One address, many words. */
  block: view<{ words: number; wait: number; bytes: number; mhz: number }>({
    controls: (d) => [choice('k', 'Words in one go', ['1', '4', '8', '16', '32'].map((v): [string, string] => [v, v]), String(d.words)), number('w', 'Waiting cycles', 1, 6, d.wait)],
    make: (d, input) => {
      const [k, w] = [Number(input.k), Number(input.w)]
      const all = blockCycles(k, w)
      const ns = 1000 / d.mhz
      const rate = (k * d.bytes * d.mhz) / all
      const c = computer('A block over the bus')
      const by = [2, 3, 4, 5, 8, 10].find((s) => s * 5 >= blockCycles(32, 6))!
      const p = (n: number, tex: string): Panel[] => [bars('l', by * 5, [0, 1, 2, 3, 4, 5].map((i) => i * by), [{ id: 'b', name: 'Bus', bars: [
        { id: 'a', from: 0, to: 1, label: 'address', tag: '', tone: n === 0 ? 'now' : undefined },
        ...(n > 0 ? [{ id: 'w', from: 1, to: 1 + w, label: 'wait', tag: '', tone: 'gone' as Tone }] : []),
        ...(n > 1 ? [{ id: 'd', from: 1 + w, to: all, label: plural(k, 'word'), tag: String(k), tone: 'now' as Tone }] : []),
      ] }]), formula(tex)]
      c.step('One cycle for the address', 'It has to be sent whether one word is wanted or a thousand.', p(0, String.raw`\now{1}\ \text{cycle}`))
      c.step(`${plural(w, 'cycle')} until memory answers`, 'The bus is taken, but nothing moves.', p(1, String.raw`1 + ${w} = \now{${1 + w}}\ \text{cycles}`))
      c.step(`${plural(k, 'word')}, one in each cycle`, k === 1 ? 'One word, and the bus was busy for much longer. Take more words.' : 'Memory counts the following addresses by itself.', p(2, String.raw`1 + ${w} + ${k} = \now{${all}}\ \text{cycles}`))
      c.step('Bytes by time', `At ${d.mhz} MHz a cycle takes ${ns} ns. At best ${d.bytes * d.mhz} MB each second would be possible.`, p(2, String.raw`\frac{${k} \times ${d.bytes}\ \text{B}}{${all} \times ${ns}\ \text{ns}} = \now{${+rate.toFixed(1)}}\ \text{MB/s}`), { result: `${Math.round((100 * k) / all)}% of the best` })
      return c.done()
    },
  }),
}
