/*
  From an instruction to its operand: the fields of the instruction, a few registers,
  an adder, the effective address, and the memory. Every move is worked out by ../rules/modes.ts.
*/
import { view } from '../../compiler/view.ts'
import type { Tone } from '../../network/picture.ts'
import { withWires } from '../formats/common.ts'
import { computer, type BoardPanel, type BoardPart, type Drawing, type NetLesson, type Token } from '../picture.ts'
import { find, type Mode, type Move, type Operand } from '../rules/modes.ts'

interface Case extends Operand {
  name: string
  /** As the instruction is written: "LOAD R1, 20(R2)". */
  text: string
  /** The same in C, and why this mode fits it. */
  c?: string
  why?: string
  /** Where it differs from the other cases. */
  regs?: Record<string, number>
}
interface Data {
  cases: Case[]
  regs: Record<string, number>
  /** Address, content, and a name when the place has one. At most seven. */
  mem: { a: number; v: number; name?: string }[]
  /** The address of the instruction, and its length in addresses. */
  at?: number
  length?: number
}

const SAYS: Record<Mode, string> = {
  immediate: 'The number itself stands in the instruction. It came along with the fetch.',
  direct: 'The instruction holds the address of the operand. One look into memory is enough.',
  indirect: 'The instruction holds the address of an address. Memory must be asked twice.',
  register: 'The instruction names a register, and the operand is in it. Memory is not needed.',
  'register-indirect': 'The instruction names a register, and the register holds the address of the operand.',
  displacement: 'The address is a register plus a constant from the instruction.',
  'base-index': 'The address is one register plus another. The second one is the index, counted in items.',
  relative: 'The address is PC plus a constant. PC already points to the next instruction.',
  'auto-increment': 'A register holds the address. After the operand is taken, the register moves on to the next item.',
  'auto-decrement': 'The register first moves back by one item. What it holds then is the address.',
}

const HUE = { instr: 'control', regs: 'register', memory: 'memory' } as const
const WIRES = ['f-add', 'r-add', 'i-add', 'add-ea', 'f-ea', 'r-ea', 'ea-mem', 'mem-op', 'mem-ea', 'f-op', 'r-op', 'r-inc', 'inc-r', 'f-r'] as const
type Wire = (typeof WIRES)[number]

function drawing(regs: string[], mem: { a: number; name?: string }[], narrow: boolean): Drawing {
  const row = 3.05
  // Tall enough for every wire that leaves the registers.
  const rh = Math.max(regs.length * row + 2.9, narrow ? 12.5 : 18.2)
  const mh = mem.length * row + 2.9
  const my = narrow ? 30.5 : 0.2
  const box = (id: string, name: string, at: BoardPart['at'], hue?: BoardPart['hue']): BoardPart => ({ id, shape: 'box', name, at, hue })
  const parts: BoardPart[] = [
    { id: 'instr', shape: 'group', name: 'Instruction', hue: HUE.instr, at: narrow ? [0.2, 0.2, 23.2, 6.8] : [0.2, 0.2, 27, 6.8] },
    box('op', 'does', narrow ? [0.8, 2.5, 6.8, 4] : [1, 2.5, 8, 4]),
    box('f1', 'register', narrow ? [8, 2.5, 7, 4] : [9.6, 2.5, 7.6, 4]),
    box('f2', 'number', narrow ? [15.4, 2.5, 7.4, 4] : [17.8, 2.5, 8.6, 4]),
    { id: 'regs', shape: 'group', name: 'Registers', hue: HUE.regs, at: [0.2, 9, narrow ? 10.8 : 14, rh] },
    ...regs.map((r, i): BoardPart => ({ id: `r${r}`, shape: 'reg', name: r, hue: 'register', at: [narrow ? 0.7 : 1, 11.4 + i * row, narrow ? 9.8 : 12.4, 2.75] })),
    { id: 'inc', shape: 'reg', name: 'step', hue: 'alu', at: narrow ? [1, 27, 8, 2.8] : [2.6, 29.7, 9, 2.8] },
    { id: 'add', shape: 'alu', name: '+', hue: 'alu', dir: narrow ? 'down' : 'right', at: narrow ? [13, 12.5, 9.4, 5] : [22, 11.5, 6, 9] },
    box('ea', 'address', narrow ? [12.6, 21.6, 10.4, 4] : [33, 14, 11, 4], 'register'),
    { id: 'memory', shape: 'group', name: 'Memory', hue: HUE.memory, at: narrow ? [8.6, my, 14.8, mh] : [49, my, 14.8, Math.max(mh, 27)] },
    ...mem.map((m, i): BoardPart => ({ id: `m${m.a}`, shape: 'reg', name: `${m.name ? `${m.name} ` : ''}${m.a}`, hue: 'memory', at: [(narrow ? 8.6 : 49) + 0.7, my + 2.4 + i * row, 13.4, 2.75] })),
    box('operand', narrow ? 'operand' : 'the operand', narrow ? [0.2, my + 6, 6.6, 4] : [33, 23, 11, 4], 'register'),
  ]
  const wide: Record<Wire, [number, number][]> = {
    'f-add': [[20, 6.5], [20, 13.8], [22, 13.8]],
    'r-add': [[14.2, 18.6], [22, 18.6]],
    'i-add': [[14.2, 13], [22, 13]],
    'add-ea': [[28, 16], [33, 16]],
    'f-ea': [[23, 6.5], [23, 8.6], [38, 8.6], [38, 14]],
    'r-ea': [[14.2, 21.8], [30.5, 21.8], [30.5, 17], [33, 17]],
    'ea-mem': [[44, 16], [49, 16]],
    'mem-op': [[49, 25], [44, 25]],
    'mem-ea': [[49, 20], [38.5, 20], [38.5, 18]],
    'f-op': [[26.4, 4.5], [46.6, 4.5], [46.6, 24], [44, 24]],
    'r-op': [[14.2, 25], [33, 25]],
    'r-inc': [[4.6, 9 + rh], [4.6, 29.7]],
    'inc-r': [[9.6, 29.7], [9.6, 9 + rh]],
    'f-r': [[12, 6.5], [12, 9]],
  }
  const tall: Record<Wire, [number, number][]> = {
    'f-add': [[20.4, 6.5], [20.4, 12.5]],
    'r-add': [[11, 10.6], [15.4, 10.6], [15.4, 12.5]],
    'i-add': [[11, 9.6], [19.8, 9.6], [19.8, 12.5]],
    'add-ea': [[17.7, 17.5], [17.7, 21.6]],
    'f-ea': [[22.8, 6.5], [22.8, 21.6]],
    'r-ea': [[11, 20], [14.2, 20], [14.2, 21.6]],
    'ea-mem': [[15.6, 25.6], [15.6, my]],
    'mem-op': [[8.6, my + 8], [6.8, my + 8]],
    'mem-ea': [[20.6, my], [20.6, 25.6]],
    'f-op': [[16.4, 6.5], [16.4, 8.2], [11.8, 8.2], [11.8, 26.4], [9.8, 26.4], [9.8, 29], [3.4, 29], [3.4, my + 6]],
    'r-op': [[5.6, 9 + rh], [5.6, my + 6]],
    'r-inc': [[3, 9 + rh], [3, 27]],
    'inc-r': [[7, 27], [7, 9 + rh]],
    'f-r': [[9.4, 6.5], [9.4, 9]],
  }
  const pts = narrow ? tall : wide
  const wires = WIRES.map((id) => ({ id, pts: pts[id], arrow: 'end' as const, bus: ['ea-mem', 'mem-op', 'mem-ea'].includes(id) }))
  return narrow ? { cols: 23.6, rows: my + Math.max(mh, 10.4) + 0.2, parts, wires } : { cols: 64, rows: Math.max(mh, 32.6) + 0.2, parts, wires }
}

export function trail(d: Data, k: Case): NetLesson {
  const at = d.at ?? 200
  const pc = at + (d.length ?? 1)
  const regs: Record<string, number> = { ...d.regs, ...k.regs, ...(k.mode === 'relative' || k.reg === 'PC' ? { PC: pc } : {}) }
  const f = find(k, { regs, mem: Object.fromEntries(d.mem.map((m) => [m.a, m.v])), pc })
  const names = [...new Set([...Object.keys(regs), ...d.cases.flatMap((x) => (x.mode === 'relative' || x.reg === 'PC' ? ['PC'] : []))])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  if (names.length > 5 || d.mem.length > 7) throw new Error('This picture has room for five registers and seven places of memory.')
  const reg = k.mode === 'relative' ? 'PC' : k.reg
  let values: Record<string, string> = {
    op: k.text.split(' ')[0], f1: [reg, k.index].filter(Boolean).join(' '), f2: k.a === undefined ? '' : String(k.a), ea: '', operand: '', add: '',
    ...Object.fromEntries(names.map((r) => [`r${r}`, String(regs[r] ?? (r === 'PC' ? pc : ''))])), ...Object.fromEntries(d.mem.map((m) => [`m${m.a}`, String(m.v)])),
  }
  const c = computer(k.name)
  const uses = new Set<Wire>(reg ? ['f-r'] : [])
  const plan: { title: string; why: string; set: Record<string, string>; tones: Record<string, Tone>; tokens: Token[] }[] = []
  let trips = 0
  const add = (title: string, why: string, set: Record<string, string>, tones: Record<string, Tone>, go: [Wire, string][]) => {
    go.forEach(([w]) => uses.add(w))
    plan.push({ title, why, set, tones: { ...Object.fromEntries(go.map(([w]) => [w, 'now' as Tone])), ...tones }, tokens: go.map(([w, name], i) => ({ id: `t${i}`, name, via: [w] })) })
  }
  const step = (m: Move) => {
    if (m.do === 'take') add('The operand came with the instruction', `The number ${m.value} is a part of the instruction, and the instruction is here already. No register and no trip is needed.`, { operand: String(m.value) }, { f2: 'seen', operand: 'now' }, [['f-op', String(m.value)]])
    else if (m.do === 'register') add(`The operand is in ${m.reg}`, `The instruction only says which register. ${m.reg} holds ${m.value}, and that is the operand itself, not an address.`, { operand: String(m.value) }, { f1: 'seen', [`r${m.reg}`]: 'seen', operand: 'now' }, [['r-op', String(m.value)]])
    else if (m.do === 'address') {
      const from = m.from === 'field'
      add(`Address ${m.value}, straight from ${from ? 'the instruction' : reg}`, from ? 'The number in the instruction is an address. It goes to memory as it is, and nothing has to be added.' : `${reg} holds an address, not the operand. In C this register would be a pointer.`, { ea: String(m.value) }, { [from ? 'f2' : `r${reg}`]: 'seen', ea: 'now' }, [[from ? 'f-ea' : 'r-ea', String(m.value)]])
    } else if (m.do === 'add') {
      const [a, b] = m.parts
      const second = (b.times ?? 1) > 1 ? `${b.value} × ${b.times}` : String(b.value)
      const sum = second.startsWith('-') ? `${a.value} − ${second.slice(1)}` : `${a.value} + ${second}`
      const why = k.mode === 'relative' ? `PC holds ${a.value}, the address of the next instruction, because the fetch has moved it on. The distance ${b.value} is added to that.`
        : k.mode === 'base-index' ? `${a.from} holds where the items begin, ${b.from} says how many items further.${(b.times ?? 1) > 1 ? ` Each item is ${b.times} addresses long, so the index is multiplied by ${b.times}.` : ''}`
        : `${a.from} holds ${a.value}, and the instruction says ${b.value}. The register can change while the program runs, the number cannot.`
      add(`${sum} = ${m.value}`, why, { add: String(m.value), ea: String(m.value) }, { [`r${a.from}`]: 'seen', [b.from === 'field' ? 'f2' : `r${b.from}`]: 'seen', add: 'seen', ea: 'now' }, [['r-add', String(a.value)], [b.from === 'field' ? 'f-add' : 'i-add', second], ['add-ea', String(m.value)]])
    } else if (m.do === 'read') {
      trips++
      if (m.what === 'address') add(`Trip 1: at ${m.at} stands an address`, `Memory gives back ${m.value}. This is not the operand yet. It says where the operand is, so it goes back into the address register.`, { ea: String(m.value) }, { [`m${m.at}`]: 'seen', ea: 'now' }, [['mem-ea', String(m.value)]])
      else add(`Trip ${trips}: the operand is ${m.value}`, `Memory opens address ${m.at}. What stands there is the operand, so ${m.at} was the effective address.`, { operand: String(m.value) }, { ea: 'seen', 'ea-mem': 'seen', [`m${m.at}`]: 'seen', operand: 'now' }, [['ea-mem', String(m.at)], ['mem-op', String(m.value)]])
    } else {
      const by = m.by < 0 ? `− ${-m.by}` : `+ ${m.by}`
      add(`${m.reg} moves ${m.by < 0 ? 'back' : 'on'} to ${m.value}`, `${m.by < 0 ? 'First' : 'Afterwards'} the size of one item, ${Math.abs(m.by)}, is ${m.by < 0 ? 'taken from' : 'added to'} ${m.reg}. ${m.by < 0 ? 'So the address is ready before memory is asked.' : `The next time, the same instruction finds the next item.`}`, { [`r${m.reg}`]: String(m.value), inc: by }, { inc: 'seen', [`r${m.reg}`]: 'now' }, [['r-inc', String(m.value - m.by)], ['inc-r', String(m.value)]])
    }
  }
  f.moves.forEach(step)
  // The address of a read is seen on its way from the step before.
  const [wide, narrow] = [false, true].map((small) => {
    const all = withWires(drawing(names, d.mem, small), uses)
    return uses.has('r-inc') ? all : { ...all, parts: all.parts.filter((p) => p.id !== 'inc') }
  })
  const panel = (tones: Record<string, Tone>, tokens: Token[]): BoardPanel => ({ id: 'trail', kind: 'board', wide, narrow, values, tones, tokens })
  c.step(k.c ? `${k.c}: ${k.name.toLowerCase()}` : k.text, `${k.why ? `${k.why} ` : ''}${SAYS[k.mode]}`, [panel({ op: 'seen', ...(reg ? { f1: 'now' } : { f2: 'now' }) }, [])])
  plan.forEach((p, i) => {
    values = { ...values, ...p.set }
    c.step(p.title, p.why, [panel(p.tones, p.tokens)], i === plan.length - 1 ? { result: `${f.ea === undefined ? 'No effective address' : `Effective address ${f.ea}`}, operand ${f.value}, ${f.trips ? `${f.trips} trip${f.trips > 1 ? 's' : ''}` : 'no trip'}` } : {})
  })
  return c.done()
}

export const trails = view<Data>({
  controls: (d) => (d.cases.length > 1 ? [{ kind: 'choice', key: 'mode', label: d.cases[0].c ? 'In C' : 'Mode', options: d.cases.map((k, i): [string, string] => [String(i), k.c ?? k.name]) }] : []),
  make: (d, input) => trail(d, d.cases[Number(input.mode ?? 0)]),
})
