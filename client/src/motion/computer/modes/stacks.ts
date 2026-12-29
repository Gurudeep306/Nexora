/* The stack, calls that keep their way back on it, and register windows. The moves come from ../rules/stack.ts. */
import { view, type Control } from '../../compiler/view.ts'
import type { LinePanel, TablePanel, Tone } from '../../network/picture.ts'
import { plural, table } from '../formats/common.ts'
import { computer, type MemoryPanel } from '../picture.ts'
import { calls, pop, push, spilled, windowRegisters, type Order, type Stack, type Windows } from '../rules/stack.ts'

const ORDERS: [string, string][] = [['down top', 'down, SP at the top item'], ['down free', 'down, SP at the free place'], ['up top', 'up, SP at the top item'], ['up free', 'up, SP at the free place']]
const orderOf = (s: string) => ({ grows: s.split(' ')[0], sp: s.split(' ')[1] }) as Order
const name = (o: Order) => `${o.grows} ${o.sp}`

interface Pushing { tries: { name: string; lines: string[] }[]; order: Order; sp: number; orders?: boolean }
const SUM: Record<string, (a: number, b: number) => number> = { ADD: (a, b) => a + b, SUB: (a, b) => a - b, MUL: (a, b) => a * b }

export const pushing = view<Pushing>({
  controls: (d) => [
    { kind: 'lines', key: 'ops', label: 'PUSH, POP, ADD, SUB, MUL', max: 120, tries: d.tries },
    ...(d.orders === false ? [] : [{ kind: 'choice', key: 'order', label: 'The stack grows', options: ORDERS, value: name(d.order) } satisfies Control]),
  ],
  make: (d, input) => {
    const order = orderOf(input.order ?? name(d.order))
    const ops = input.ops.split('\n').map((l) => l.trim().toUpperCase()).filter(Boolean)
    if (!ops.length || ops.length > 9) throw new Error('Write one to nine lines, such as PUSH 5 or POP.')
    // First the whole run, to know which places the picture needs.
    type Shot = { title: string; why: string; s: Stack; now?: number; gone?: number; result?: string }
    let s: Stack = { sp: d.sp, mem: {}, order }
    const shots: Shot[] = [{ title: `SP holds ${d.sp}`, why: order.sp === 'top' ? 'SP points to the item on top. The stack is empty now, so a push must move SP first and then write.' : 'SP points to the first free place. So a push writes first and moves SP afterwards.', s }]
    const way = order.grows === 'up' ? 'up by 1' : 'down by 1'
    let depth = 0
    const take = () => {
      if (!depth--) throw new Error('This stack is empty: there is nothing to take off.')
      const p = pop(s, 1)
      s = p.stack
      return p
    }
    const put = (v: string) => {
      depth++
      const p = push(s, v, 1)
      s = p.stack
      return p.at
    }
    for (const op of ops) {
      const m = /^PUSH\s+(-?\d{1,4}|[A-Z])$/.exec(op)
      if (m) {
        const at = put(m[1])
        shots.push({ title: `${op}: written at ${at}`, why: order.sp === 'top' ? `SP moves ${way} to ${s.sp}, then ${m[1]} is written there.` : `${m[1]} is written at ${at}, where SP pointed. Then SP moves ${way} to ${s.sp}.`, s, now: at, result: `SP = ${s.sp}` })
      } else if (op === 'POP') {
        const p = take()
        shots.push({ title: `POP gives ${p.v}`, why: `The last one in is the first one out. ${order.sp === 'top' ? `It is read at ${p.at}, then SP moves back to ${s.sp}.` : `SP moves back to ${s.sp}, then the word there is read.`} The old word is not wiped; it only no longer counts.`, s, gone: p.at, result: `SP = ${s.sp}` })
      } else if (SUM[op]) {
        const [b, a] = [take(), take()]
        if (isNaN(Number(a.v)) || isNaN(Number(b.v))) throw new Error(`${op} needs two numbers on the stack.`)
        const v = SUM[op](Number(a.v), Number(b.v))
        const at = put(String(v))
        shots.push({ title: `${op}: ${a.v} and ${b.v} become ${v}`, why: 'It names no operand. Two pops fetch the two upper numbers, the ALU works, and one push puts the result back. So the stack is one item shorter.', s, now: at, gone: b.at, result: `SP = ${s.sp}` })
      } else throw new Error(`“${op}” is not known here. Use PUSH 5, POP, ADD, SUB or MUL.`)
    }
    const used = shots.flatMap((x) => [x.s.sp, ...Object.keys(x.s.mem).map(Number)])
    const [lo, hi] = [Math.min(...used) - 1, Math.max(...used) + 1]
    if (hi - lo > 11) throw new Error('This stack grows too deep for the picture.')
    const c = computer('Push and pop')
    for (const x of shots) {
      const live = (a: number) => (order.grows === 'up' ? (order.sp === 'top' ? a <= x.s.sp : a < x.s.sp) : order.sp === 'top' ? a >= x.s.sp : a > x.s.sp)
      const panel: MemoryPanel = {
        id: 'stack', kind: 'memory',
        cells: Array.from({ length: hi - lo + 1 }, (_, i) => {
          const a = lo + i
          const v = x.s.mem[a] ?? ''
          return { addr: String(a), v, tone: (a === x.now ? 'now' : !v ? undefined : live(a) ? 'done' : 'gone') as Tone | undefined }
        }),
        pointers: [{ id: 'sp', name: 'SP', at: String(x.s.sp), tone: 'now' }],
      }
      c.step(x.title, x.why, [panel], { result: x.result })
    }
    return c.done()
  },
})

interface Calling {
  /** Each try: the routines that are called, "ret" for a return. Numbers as the question writes them. */
  tries: { name: string; todo: string[] }[]
  hex?: boolean
  start: { pc: number; sp: number }
  order: Order
  call: number
  pc: number
  psw?: number
  body?: number
  /** The reader may take the status word away. */
  choose?: boolean
}
export const calling = view<Calling>({
  controls: (d) => [
    ...(d.tries.length > 1 ? [{ kind: 'choice', key: 'todo', label: 'What happens', options: d.tries.map((t, i): [string, string] => [String(i), t.name]) } satisfies Control] : []),
    ...(d.choose ? [{ kind: 'choice', key: 'psw', label: 'A call keeps', options: [['yes', 'PC and PSW'], ['no', 'only PC']], value: d.psw ? 'yes' : 'no' } satisfies Control] : []),
  ],
  make: (d, input) => {
    const show = (n: number) => (d.hex ? n.toString(16).toUpperCase().padStart(4, '0') : String(n))
    const todo = d.tries[Number(input.todo ?? 0)].todo.map((t) => (t === 'ret' ? null : parseInt(t, d.hex ? 16 : 10)))
    const psw = (d.choose ? input.psw === 'yes' : !!d.psw) ? d.psw || d.pc : undefined
    const moves = calls(todo, { call: d.call, pc: d.pc, psw }, { ...d.start, order: d.order }, d.body)
    const item = d.pc
    const dir = d.order.grows === 'up' ? 1 : -1
    const places = [d.start.sp, ...moves.flatMap((m) => ('sp' in m ? [m.sp, m.at] : []))]
    const [lo, hi] = [Math.min(...places), Math.max(...places)]
    const mem: Record<number, string> = {}
    let [pc, sp] = [d.start.pc, d.start.sp]
    const panels = (now?: number, tone?: 'pc' | 'sp') => {
      const cells = Array.from({ length: (hi - lo) / item + 1 }, (_, i) => lo + i * item)
      const live = (a: number) => (d.order.sp === 'top' ? (a - sp) * dir <= 0 : (a - sp) * dir < 0)
      const stack: MemoryPanel = { id: 'stack', kind: 'memory', title: 'The stack', cells: cells.map((a) => ({ addr: show(a), v: mem[a] ?? (a === d.start.sp && d.order.sp === 'top' ? 'older' : ''), tone: a === now ? 'now' : mem[a] === undefined ? undefined : live(a) ? 'done' : 'gone' })), pointers: [{ id: 'sp', name: 'SP', at: show(sp), tone: 'now' }] }
      const regs: TablePanel = { ...table(['Register', 'holds'], [{ id: 'pc', cells: ['PC', show(pc)], tone: tone === 'pc' ? 'now' : undefined }, { id: 'sp', cells: ['SP', show(sp)], tone: tone === 'sp' ? 'now' : undefined }], 'regs'), beside: true }
      return [stack, regs]
    }
    const c = computer('Calls and the stack')
    c.step(`PC holds ${show(pc)}, SP holds ${show(sp)}`, `PC points to a CALL. The stack grows ${d.order.grows === 'up' ? 'towards higher' : 'towards lower'} addresses${d.hex ? '; all addresses are hexadecimal' : ''}.`, panels())
    for (const m of moves) {
      if (m.do === 'fetch') {
        pc = m.pc
        c.step(`Fetch the CALL at ${show(m.at)}`, `The CALL is ${plural(d.call, 'address', 'addresses')} long, so its fetch moves PC on to ${show(m.pc)}. That is the instruction after the CALL: the place to come back to.`, panels(undefined, 'pc'), { result: `PC = ${show(m.pc)}` })
      } else if (m.do === 'push') {
        sp = m.sp
        mem[m.at] = m.what === 'PC' ? `PC ${show(m.v!)}` : 'PSW'
        c.step(m.what === 'PC' ? 'The way back goes on the stack' : 'The status word follows', m.what === 'PC' ? `${show(m.v!)} is written at ${show(m.at)}. PC will be overwritten in a moment, and this is the only copy.` : `The flags must be the same after the return, as if nothing had happened. PSW is written at ${show(m.at)}.`, panels(m.at, 'sp'), { result: `SP = ${show(m.sp)}` })
      } else if (m.do === 'jump') {
        pc = m.pc
        c.step(`PC becomes ${show(m.pc)}`, 'Now the address of the routine goes into PC. The next fetch happens there. This is the whole jump.', panels(undefined, 'pc'), { result: `PC = ${show(pc)}, SP = ${show(sp)}` })
      } else {
        sp = m.sp
        pc = m.pc
        c.step(m.what === 'PC' ? `RET: back to ${show(m.pc)}` : 'RET takes PSW first', m.what === 'PC' ? `The top of the stack goes back into PC. The call that came last returns first, and that is exactly the order in which a stack gives things back.` : 'It went on last, so it comes off first. The flags are as they were before the call.', panels(m.at, m.what === 'PC' ? 'pc' : 'sp'), { result: `PC = ${show(pc)}, SP = ${show(sp)}` })
      }
    }
    return c.done()
  },
})

interface Window extends Windows { depth: number }
const ROUTINES = ['main', 'A', 'B', 'C', 'D', 'E']
export const windows = view<Window>({
  controls: (d) => [
    { kind: 'number', key: 'depth', label: 'Calls inside each other', min: 0, max: 4, value: d.depth - 1 },
    { kind: 'choice', key: 'windows', label: 'Windows in the processor', options: [['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']], value: String(d.windows) },
  ],
  make: (d, input) => {
    const w = { ...d, windows: Number(input.windows) }
    const depth = Number(input.depth) + 1
    const step = w.ins + w.locals
    const max = 5 * step + w.ins
    const c = computer('Register windows')
    const line = (n: number): LinePanel => ({
      id: 'file', kind: 'line', max, ticks: Array.from({ length: 6 }, (_, i) => ({ at: i * step, label: String(i * step) })),
      rows: ROUTINES.slice(0, 5).map((r, i) => ({
        id: r, name: r === 'main' ? 'main' : `routine ${r}`,
        bars: i > n ? [] : [
          { id: 'in', from: i * step, to: i * step + w.ins, label: 'in', tone: (i === n ? 'now' : i === n - 1 ? 'seen' : 'gone') as Tone },
          { id: 'local', from: i * step + w.ins, to: (i + 1) * step, label: 'local', tag: 'L', tone: (i === n ? 'done' : i === n - 1 ? 'seen' : 'gone') as Tone },
          { id: 'out', from: (i + 1) * step, to: (i + 1) * step + w.ins, label: 'out', tone: (i === n ? 'done' : i === n - 1 ? 'now' : 'gone') as Tone },
        ],
      })),
    })
    const total = windowRegisters(w)
    c.step('main sees one window', `The processor has many registers, but an instruction can only name a few of them: those in its window. Here ${w.ins} in, ${w.locals} local, ${w.ins} out, and ${w.globals} global ones that everybody sees.`, [line(0)])
    for (let i = 1; i < depth; i++) {
      const caller = i === 1 ? 'main' : ROUTINES[i - 1]
      const s = spilled(w, i + 1)
      c.step(`${caller} calls ${ROUTINES[i]}: the window slides`, s ? 'All windows are in use now. The oldest one has to be saved in memory after all, to make room.' : `The “out” registers of ${caller} are the “in” registers of ${ROUTINES[i]}: the very same ones. The parameters are there already, and nobody wrote them to memory.`, [line(i)], { result: s ? `${plural(s, 'window')} saved in memory` : 'No trip to memory' })
    }
    c.step(`${total} registers in all`, `Every window adds only its locals and one overlap: ${w.globals} + ${w.windows} × (${w.locals} + ${w.ins}). The windows stand in a ring, so the last one hands over to the first.`, [line(depth - 1)], { result: `${w.globals} + ${w.windows} × ${step} = ${total}` })
    return c.done()
  },
})
