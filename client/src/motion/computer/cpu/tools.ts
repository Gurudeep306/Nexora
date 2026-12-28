/* From a line of C to words in memory: a small compiler, an assembler in two passes, a linker with a loader, and what a wrong operand does. */
import { view, type Task } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type MemoryPanel } from '../picture.ts'
import { assemble, boot, run, signed, type Program } from '../rules/n16.ts'

const bin = (w: number) => w.toString(2).padStart(16, '0').replace(/(.{4})(?=.)/g, '$1 ')
const now = 'now' as const

/* ------------------------------------------------------ one line of C */

type Node = { v: number } | { name: string } | { op: '+' | '-' | '*'; a: Node; b: Node }
export interface Line { line: string; why: string }

function parse(src: string, names: string[]): { to: string; e: Node } {
  const t = src.replace(/;\s*$/, '').match(/[A-Za-z_]\w*|\d+|[^\s]/g) ?? []
  let i = 0
  const known = (n: string | undefined) => (n !== undefined && names.includes(n) ? n : fail(`Use the variables ${names.join(', ')}, numbers, +, −, * and brackets.`))
  const fail = (s: string): never => { throw new Error(s) }
  const atom = (): Node => {
    const x = t[i++]
    if (x === '(') {
      const e = sum()
      if (t[i++] !== ')') fail('A bracket is not closed.')
      return e
    }
    return x && /^\d+$/.test(x) ? { v: Number(x) } : { name: known(x) }
  }
  const chain = (ops: string, next: () => Node) => () => {
    let a = next()
    while (t[i] && ops.includes(t[i])) a = { op: t[i++] as '+', a, b: next() }
    return a
  }
  const sum = chain('+-', chain('*', atom))
  const to = known(t[i++])
  if (t[i++] !== '=') fail('Write it like this: x = a + b')
  const e = sum()
  if (i < t.length) fail(`“${t[i]}” is not expected here.`)
  return { to, e }
}
/** Instructions for `x = a + b - 3`; `at` says in which box each variable stands. */
export function compile(src: string, at: Record<string, number>): Line[] {
  const { to, e } = parse(src, Object.keys(at))
  const out: Line[] = []
  const put = (line: string, why: string) => out.push({ line, why })
  const go = (n: Node, r: number) => {
    if (r > 6) throw new Error('This line needs more registers than the machine has.')
    if ('v' in n) {
      if (n.v > 255) throw new Error('Use numbers up to 255.')
      put(`LI R${r}, ${n.v}`, `The number ${n.v} stands in the C line itself, so it goes into the instruction.`)
    } else if ('name' in n) put(`LOAD R${r}, ${at[n.name]}`, `The ALU cannot reach into memory. So ${n.name} is fetched from box ${at[n.name]} first.`)
    else if (n.op === '*') {
      const times = 'v' in n.b ? n.b.v : 0
      if (![2, 4, 8].includes(times)) throw new Error('N16 cannot multiply. Only times 2, 4 or 8 works here, by doubling.')
      go(n.a, r)
      for (let k = 1; k < times; k *= 2) put(`ADD R${r}, R${r}, R${r}`, `There is no instruction for multiplying. Adding a number to itself doubles it: ${2 * k} times now.`)
    } else {
      go(n.a, r)
      if ('v' in n.b && n.b.v <= 31) put(`ADDI R${r}, R${r}, ${n.op === '-' ? '-' : ''}${n.b.v}`, `A small number fits into the instruction, so no other register is needed.`)
      else {
        go(n.b, r + 1)
        put(`${n.op === '+' ? 'ADD' : 'SUB'} R${r}, R${r}, R${r + 1}`, `Now both values stand in registers, and the ALU can ${n.op === '+' ? 'add' : 'subtract'} them.`)
      }
    }
  }
  go(e, 1)
  put(`STORE R1, ${at[to]}`, `The result stands in a register only. The C line wants it in ${to}, so it goes to box ${at[to]}.`)
  return out
}
export const line = view<{ tries: string[]; vars: Record<string, number>; from: number }>({
  controls: (d) => [{ kind: 'text', key: 'c', label: 'Your own line of C', tries: d.tries, max: 28 }],
  make: (d, input) => {
    const src = (input.c ?? d.tries[0]).trim()
    const names = Object.keys(d.vars)
    const at = Object.fromEntries(names.map((n, i) => [n, d.from + i]))
    const code = compile(src, at)
    if (code.length > 11) throw new Error(`This line becomes ${code.length} instructions; the table has room for 11.`)
    const p = assemble(code.map((x) => x.line).join('\n'))
    const s = boot(p)
    names.forEach((n) => { s.mem[at[n]] = d.vars[n] })
    const c = computer('One line of C')
    const show = (k: number, end = false): Panel[] => [
      { id: 't', kind: 'table', cols: ['instruction', 'the word'], rows: code.map((x, i) => ({ id: `i${i}`, cells: i < k ? [x.line, bin(p.words[i])] : ['', ''], tone: !end && i === k - 1 ? now : undefined })) } satisfies TablePanel,
      { id: 'm', kind: 'memory', beside: true, cells: names.map((n) => ({ addr: String(at[n]), v: String(signed(s.mem[at[n]])), note: n, tone: end && code.at(-1)!.line.endsWith(`, ${at[n]}`) ? ('done' as const) : undefined })) } satisfies MemoryPanel,
    ]
    c.step(src, `The compiler has given every variable a box in memory: ${names.map((n) => `${n} is ${at[n]}`).join(', ')}. Now it reads the line and writes instructions.`, show(0))
    code.forEach((x, i) => c.step(x.line, x.why, show(i + 1)))
    s.mem[at[parse(src, names).to]] = value(src, d.vars)
    c.step('When it runs', 'The processor never sees the C line. It gets only the words on the left.', show(code.length, true), { result: `1 line of C, ${code.length} instructions, ${code.length} words` })
    return c.done()
  },
})
/** What the C line means, worked out without any instruction; the tests hold the program against it. */
export function value(src: string, vars: Record<string, number>): number {
  const go = (n: Node): number => ('v' in n ? n.v : 'name' in n ? vars[n.name] : n.op === '+' ? go(n.a) + go(n.b) : n.op === '-' ? go(n.a) - go(n.b) : go(n.a) * go(n.b))
  return ((go(parse(src, Object.keys(vars)).e) % 65536) + 65536) % 65536
}

/* ------------------------------------------------------ two passes */

const split = (l: string) => { const m = /^\s*(?:([A-Za-z_]\w*)\s*:)?\s*(.*?)\s*$/.exec(l)!; return { label: m[1] as string | undefined, text: m[2] } }
const symbols = (known: [string, number][], names: string[], hot?: string): Panel => ({
  id: 's', kind: 'table', title: 'Names', beside: true, cols: ['name', 'address'],
  rows: names.map((n, i) => { const k = known.find((x) => x[0] === n); return { id: `s${i}`, cells: k ? [n, String(k[1])] : ['', ''], tone: k && n === hot ? now : undefined } }),
})
export const passes = view<{ programs: { name: string; lines: string[] }[] }>({
  controls: (d) => [{ kind: 'lines', key: 'program', label: 'Your program', max: 160, tries: d.programs }],
  make: (d, input) => {
    const src = (input.program ?? d.programs[0].lines.join('\n')).split('\n').map((l) => l.replace(/[;#].*$/, '').trim()).filter(Boolean)
    if (src.length > 6) throw new Error(`This program has ${src.length} lines; the table has room for 6.`)
    const items = src.map(split)
    if (items.some((x) => !x.text)) throw new Error('Write the name and its instruction on one line.')
    const p = assemble(src.join('\n'))
    const names = Object.keys(p.labels)
    const c = computer('An assembler in two passes')
    const known: [string, number][] = []
    const show = (addrs: number, words: number, at: number, hot?: string): Panel[] => [
      { id: 't', kind: 'table', cols: ['', 'line', 'word'], rows: src.map((l, i) => ({ id: `l${i}`, cells: [i < addrs ? String(i) : '', l, i < words ? bin(p.words[i]) : ''], tone: i === at ? now : undefined })) },
      ...(names.length ? [symbols(known, names, hot)] : []),
    ]
    items.forEach((x, i) => {
      if (x.label) known.push([x.label, i])
      const uses = names.find((n) => new RegExp(`\\b${n}\\b`).test(x.text))
      const open = uses && !known.some((k) => k[0] === uses)
      c.step(`Pass 1: line ${i + 1} gets address ${i}`, x.label ? `A name stands in front: “${x.label}” is address ${i}. It goes into the list.` : open ? `“${uses}” has not been seen yet, so this line cannot become a word now. The assembler goes on and only counts.` : 'No new name here. The assembler only counts on: each instruction of N16 takes one word.', show(i + 1, 0, i, x.label))
    })
    items.forEach((x, i) => {
      const uses = names.find((n) => new RegExp(`\\b${n}\\b`).test(x.text))
      const branch = /^B(EQ|NE)/i.test(x.text)
      c.step(`Pass 2: ${p.code[i] ? p.source[i] : `the number ${p.source[i]}`}`, uses ? `“${uses}” stands in the list with ${p.labels[uses]}. ${branch ? `A branch counts from the next address, ${i + 1}: ${p.labels[uses]} − ${i + 1} = ${p.labels[uses] - i - 1}.` : 'So the gap can be filled.'}` : 'Operation code, registers and number are put next to each other: 16 bits.', show(src.length, i + 1, i, uses), i === items.length - 1 ? { result: 'Every line is one word' } : {})
    })
    return c.done()
  },
})

interface Sized { label?: string; text: string; bytes: number }
/** Where each line begins when instructions have different lengths. */
export const places = (start: number, ls: Sized[]) => ls.map((_, i) => ls.slice(0, i).reduce((s, l) => s + l.bytes, start))
export const lengths = view<{ start: number; lines: Sized[] }>({
  controls: (d) => [{ kind: 'number', key: 'start', label: 'the program begins at', min: 0, max: 500, step: 100, value: d.start }],
  make: (d, input) => {
    const at = places(Number(input.start ?? d.start), d.lines)
    const names = d.lines.flatMap((l) => (l.label ? [l.label] : []))
    const c = computer('Lines of different length')
    const known: [string, number][] = []
    d.lines.forEach((l, i) => {
      if (l.label) known.push([l.label, at[i]])
      const op = l.text.split(' ')[0]
      c.step(`${l.label ? `${l.label} is` : 'This line begins at'} ${at[i]}`, `${l.label ? `The name goes into the list with ${at[i]}. ` : ''}Now ${op} is looked up in the table of instructions: ${l.bytes} byte${l.bytes > 1 ? 's' : ''}. The next line begins at ${at[i]} + ${l.bytes} = ${at[i] + l.bytes}.`, [
        { id: 't', kind: 'table', cols: ['at', 'line', 'bytes'], rows: d.lines.map((x, k) => ({ id: `l${k}`, cells: [k <= i ? String(at[k]) : '', `${x.label ? `${x.label}: ` : ''}${x.text}`, k <= i ? String(x.bytes) : ''], tone: k === i ? now : undefined })) },
        symbols(known, names, l.label),
      ], i === d.lines.length - 1 ? { result: names.map((n, k) => `${n} = ${known[k][1]}`).join(', ') } : {})
    })
    return c.done()
  },
})

/* ------------------------------------------------------ linker and loader */

export const link = view<{ main: string[]; lib: string[]; name: string; load: number }>({
  controls: (d) => [{ kind: 'number', key: 'load', label: 'free memory begins at', min: 0, max: 200, step: 20, value: d.load }],
  make: (d, input) => {
    const L = Number(input.load ?? d.load)
    const [n, k] = [d.main.length, d.lib.length]
    const p = assemble([...d.main, `${d.name}: ${d.lib[0]}`, ...d.lib.slice(1)].join('\n'))
    const call = d.main.findIndex((l) => l.includes(d.name))
    const op = d.main[call].slice(0, d.main[call].lastIndexOf(d.name))
    const cells = (from: number, to: number, base: number, target: string, tone = now) => Array.from({ length: to - from }, (_, i) => ({ addr: String(base + i), v: from + i === call ? `${op}${target}` : p.source[from + i], tone: from + i === call ? tone : undefined }))
    const c = computer('Two files become one')
    const two = (target: string): Panel[] => [
      { id: 'a', kind: 'memory', title: 'main', cells: cells(0, n, 0, target) },
      { id: 'b', kind: 'memory', title: 'library', beside: true, cells: cells(n, n + k, 0, '') },
    ]
    c.step('Two files, each counted from 0', `They were translated on different days. The first one calls “${d.name}”, but the assembler has not seen it. It leaves a gap and a note.`, two('?'))
    const one = (base: number, target: string, title: string): Panel[] => [{ id: 'a', kind: 'memory', title, cells: cells(0, n + k, base, target) }]
    c.step('The linker puts them behind each other', `The first file takes ${n} words, 0 to ${n - 1}. So the library now begins at ${n}, not at 0.`, one(0, '?', 'one program'))
    c.step('The linker fills the gap', `“${d.name}” was the first line of the library, so it stands at ${n} now.`, one(0, String(n), 'one program'))
    const s = [...(L ? [`JUMP ${L}`, ...Array(L - 1).fill('0')] : [])]
    const shown = L + n + k <= 64 ? out(assemble([...s, ...d.main, `${d.name}: ${d.lib[0]}`, ...d.lib.slice(1)].join('\n'))) : out(p)
    c.step(`The loader copies it to ${L} and following`, L ? `Below ${L} other programs are at work. All words move by ${L}, so the address in the call moves too: ${n} + ${L} = ${n + L}.` : 'The memory is free from 0 on, so nothing has to be changed.', one(L, String(n + L), 'in memory'))
    c.step(`PC gets ${L}`, 'That is the start. From now on it is an ordinary program.', one(L, String(n + L), 'in memory').map((m) => ({ ...(m as MemoryPanel), pointers: [{ id: 'pc', name: 'PC', at: String(L), tone: now }] })), { result: `It shows ${shown}` })
    return c.done()
  },
})
const out = (p: Program) => run(p).at(-1)!.after.out.map((v) => signed(v)).join(', ')

/* ------------------------------------------------------ the missing operand */

interface Gap { ask: string; clue?: string; lines: string[]; gaps: { key: string; options: string[] }[]; answer: Record<string, string>; name: string; at: string; want: number[] }
/** Runs the program with the operands put in; what stands at `at` afterwards, or null when it never stops. */
export function filled(d: Gap, given: Record<string, string>): number[] | null {
  const p = assemble(d.lines.map((l) => l.replace(/\{(\w+)\}/g, (_, k: string) => given[k])).join('\n'))
  const end = run(p, 300).at(-1)!.after
  return end.halted ? d.want.map((_, i) => signed(end.mem[p.labels[d.at] + i] ?? 0)) : null
}
export const gap = view<Gap>({
  problems: (d) => (String(filled(d, d.answer)) === String(d.want) ? [] : ['the answer does not give what is wanted']),
  task: (d): Task => ({
    ask: d.ask,
    clue: d.clue,
    // Numbers that follow each other stand on one line.
    lines: d.lines.join('\n').replace(/\n(?=\d+(\n|$))/g, ', ').replace(/\{(\w+)\}/g, '[$1]').split('\n'),
    gaps: d.gaps.map((g) => ({ key: g.key, label: g.key, options: g.options })),
    answer: d.answer,
    check: (given) => {
      const got = filled(d, given)
      if (!got) return { ok: false, say: 'It was started, and after 300 instructions it was still running. Which jump goes too far back?' }
      return String(got) === String(d.want) ? { ok: true, say: `It ran, and ${d.name} holds ${got.join(', ')}.` } : { ok: false, say: `It ran, but ${d.name} holds ${got.join(', ')}. Wanted: ${d.want.join(', ')}.` }
    },
  }),
})

/* ------------------------------------------------------ a pointer over bytes */

/** The number in four bytes from `at` on, the smallest byte first; null outside. */
export const read4 = (bytes: number[], at: number) => (at + 4 > bytes.length ? null : bytes.slice(at, at + 4).reduce((s, b, i) => s + b * 256 ** i, 0))
export const walk = view<{ b: number[]; step: number; shift: number; steps: number[]; shifts: number[] }>({
  controls: (d) => [
    { kind: 'choice', key: 'step', label: 'after each pass add', options: d.steps.map((s): [string, string] => [String(s), `add ${s}`]), value: String(d.step) },
    ...(d.shifts.length < 2 ? [] : [{ kind: 'choice' as const, key: 'shift', label: 'shift left by', options: d.shifts.map((s): [string, string] => [String(s), `shift ${s}`]), value: String(d.shift) }]),
  ],
  make: (d, input) => {
    const step = Number(input.step ?? d.step)
    const shift = Number(input.shift ?? d.shift)
    const bytes = d.b.flatMap((v) => [0, 1, 2, 3].map((i) => Math.floor(v / 256 ** i) % 256))
    const c = computer('A pointer walks over an array')
    const rows: string[][] = []
    let ok = true
    for (let k = 0; k < 3; k++) {
      const at = k * step
      const v = read4(bytes, at)
      const right = v === d.b[k]
      const r = v === null ? null : (v * 2 ** shift) % 2 ** 32
      const good = right && shift === 3
      ok &&= good
      rows.push([String(k), `+${at}`, v === null ? '?' : String(v), r === null ? '?' : String(r)])
      c.step(v === null ? `Pass ${k}: byte ${at} is behind the array` : `Pass ${k}: b[${k}] is read as ${v}`, v === null ? 'The pointer has run past the end. Whatever stands there belongs to something else.' : !right ? at % 4 ? `The pointer stands in the middle of a number. Four bytes from ${at} on mix two neighbours.` : `The pointer has jumped too far: here stands another element, not b[${k}].` : shift !== 3 ? `The right number. But a shift by ${shift} is a multiplication by ${2 ** shift}, not by 8.` : `Four bytes from ${at} on are one number. Shifted by 3 places it is 8 times as large.`, [
        { id: 'b', kind: 'bits', title: 'the bytes of b', wrap: 8, group: 4, heads: bytes.map((_, i) => String(i)), rows: [{ id: 'w', cells: bytes.map((x, i) => ({ v: String(x), tone: i >= at && i < at + 4 ? (right ? now : ('bad' as const)) : undefined })) }] },
        { id: 't', kind: 'table', cols: ['i', 'address', 'b[i] read', 'a[i] written'], rows: [0, 1, 2].map((i) => ({ id: `r${i}`, cells: rows[i] ?? ['', '', '', ''], tone: i === k ? (good ? now : ('bad' as const)) : undefined })) },
      ], k === 2 ? { result: ok ? `a gets ${rows.map((r) => r[3]).join(', ')}: right` : 'Not what the C line says' } : {})
    }
    return c.done()
  },
})
