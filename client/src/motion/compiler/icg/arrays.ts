/* Nexora Motion, compiler, chapter 8: where an element of an array lies in memory. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { flush, small } from './draw.ts'
import { arrayCode, strides } from './lang.ts'

export interface Place {
  name?: string
  rows: number
  cols: number
  bytes: number
  base?: number
  /** The first index of the rows and of the columns (0 in C). */
  low?: [number, number]
}
/** A small array numbered in memory order, and the cells that lie before one element. */
export function place(d: Place, i: number, j: number, byRow: boolean): Lesson {
  const { rows, cols, bytes } = d
  const [li, lj] = d.low ?? [0, 0]
  const name = d.name ?? 'A'
  const [r, c] = [i - li, j - lj]
  const m = motion({ id: 'place', eyebrow: 'Array addresses', title: `Where is ${name}[${i}][${j}]?` })
  const g = m.grid('grid', Array.from({ length: rows }, () => Array.from({ length: cols }, () => null as number | null)), {
    title: `${name}, numbered in memory order`,
    rowHeads: Array.from({ length: rows }, (_, k) => String(k + li)),
    colHeads: Array.from({ length: cols }, (_, k) => String(k + lj)),
  })
  const at = (a: number, b: number) => (byRow ? a * cols + b : b * rows + a)
  for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) g.set(a, b, at(a, b))
  const [outer, inner, long] = byRow ? [r, c, cols] : [c, r, rows]
  const [line, one] = byRow ? ['row', 'column'] : ['column', 'row']
  m.step('Memory has one line only', `The array is stored ${line} after ${line}. Each cell shows how many elements lie before it.`)
  const each = (test: (a: number, b: number) => boolean) => {
    const out: string[] = []
    for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) if (test(a, b)) out.push(g.at(a, b))
    return out
  }
  m.mark(g.at(r, c), 'focus')
  const whole = each((a, b) => (byRow ? a < r : b < c))
  if (whole.length) m.mark(whole, 'active')
  m.set({ skipped: outer * long })
  m.step(`${outer} whole ${line}${outer === 1 ? '' : 's'} before it`, `${byRow ? i : j}${(byRow ? li : lj) ? ` − ${byRow ? li : lj}` : ''} ${line}${outer === 1 ? '' : 's'} of ${long} elements are skipped: ${outer} × ${long} = ${outer * long}.`)
  const rest = each((a, b) => (byRow ? a === r && b < c : b === c && a < r))
  if (rest.length) m.mark(rest, 'active')
  m.set({ skipped: outer * long + inner })
  m.step(`${inner} more in its own ${line}`, `Inside the ${line}, ${inner === 0 ? 'it is the first element' : `${inner} element${inner === 1 ? ' lies' : 's lie'} before it`}. So ${outer} × ${long} + ${inner} = ${outer * long + inner} elements are skipped.`)
  const off = (outer * long + inner) * bytes
  m.calm()
  m.mark(g.at(r, c), 'done')
  const base = d.base ?? 0
  m.set({ skipped: undefined, offset: off })
  if (base) m.set({ address: base + off })
  m.step('Count bytes, not elements', `Each element takes ${bytes} byte${bytes === 1 ? '' : 's'}: ${outer * long + inner} × ${bytes} = ${off}.${base ? ` The array starts at ${base}, so the address is ${base + off}.` : ''} The ${one} count was used only for the ${one === 'column' ? 'row length' : 'column length'}.`, { result: base ? `address ${base + off}` : `offset ${off}` })
  return m.done()
}

/** Reads the sizes of an array back from the multipliers in its code. */
export function sizes(text: string): Lesson {
  const k = text.trim().split(/[\s,]+/).map(Number)
  if (k.some((x) => !Number.isInteger(x) || x < 1) || k.length < 2 || k.length > 4) throw new Error('Write two to four multipliers, the first index first, such as 1024 32 4.')
  for (let i = 1; i < k.length; i++) if (k[i - 1] % k[i]) throw new Error(`${k[i - 1]} is not a multiple of ${k[i]}, so this is no array stored by rows.`)
  const names = ['i', 'j', 'k', 'l']
  const m = motion({ id: 'sizes', eyebrow: 'Array addresses', title: 'Read the sizes from the code' })
  const t = small(m, 'sizes', ['index', 'bytes', 'tells us'], k.map((x, i) => [names[i], x, '?']))
  const rows = t.ids()
  m.step('What one step costs', 'Each multiplier is the number of bytes skipped when that index grows by 1.')
  const last = k.length - 1
  t.mark(rows[last], 'active')
  t.set(rows[last], 2, `${k[last]} per item`)
  m.step(`${names[last]} moves by one element`, `So one element has ${k[last]} byte${k[last] === 1 ? '' : 's'}. ${k[last] === 1 ? 'That is a char.' : k[last] === 4 ? 'That is a 32-bit int.' : ''}`.trim())
  for (let i = last; i > 0; i--) {
    m.calm()
    t.set(rows[i - 1], 2, `${k[i - 1] / k[i]} ${names[i]} values`)
    t.mark(rows[i - 1], 'active')
    m.step(`${k[i - 1]} ÷ ${k[i]} = ${k[i - 1] / k[i]}`, `One step of ${names[i - 1]} skips all values of ${names[i]}. So the size of ${names[i]} is ${k[i - 1] / k[i]}.`)
  }
  m.calm()
  const got = k.slice(1).map((x, i) => `[${k[i] / x}]`).join('')
  m.step('The first size is not there', `No multiplier needs the size of ${names[0]}. The code fits X[any]${got}.`, { result: `X[?]${got}` })
  return m.done()
}

/** The lines a compiler writes for X[i][j][k]. */
export function access(text: string, bytes: number): Lesson {
  const x = /^([A-Za-z]\w*)((?:\[\d{1,4}\]){1,3})$/.exec(text.replace(/\s+/g, ''))
  if (!x) throw new Error('Write a declaration such as X[4][3][5], with one to three sizes.')
  const size = [...x[2].matchAll(/\d+/g)].map((z) => Number(z[0]))
  if (size.some((s) => s < 1)) throw new Error('A size is at least 1.')
  const names = ['i', 'j', 'k'].slice(0, size.length)
  const s = strides(size, bytes)
  const code = flush(arrayCode(x[1], size, bytes, names))
  const m = motion({ id: 'access', eyebrow: 'Array addresses', title: `${x[1]}${names.map((n) => `[${n}]`).join('')}` })
  const t = small(m, 'code', [`${x[1]}${names.map((n) => `[${n}]`).join('')}`])
  m.step('One multiplier for each index', `The sizes are known, so the compiler works out the multipliers. Only the index values wait for the run.`)
  names.forEach((n, i) => {
    m.calm()
    t.mark(t.add([code[i]]), 'active')
    const after = size.slice(i + 1)
    m.step(`${n} counts ${s[i]} bytes`, after.length ? `One step of ${n} skips ${after.join(' × ')} element${after.length === 1 && after[0] === 1 ? '' : 's'} of ${bytes} byte${bytes === 1 ? '' : 's'}.` : `${n} is the last index: one step is one element, ${bytes} byte${bytes === 1 ? '' : 's'}.`)
  })
  m.calm()
  const adds = code.slice(names.length, -1)
  if (adds.length) {
    adds.forEach((l) => t.mark(t.add([l]), 'active'))
    m.step('Add the parts', 'The sum is the distance from the start of the array, in bytes.')
    m.calm()
  }
  t.mark(t.add([code.at(-1)!]), 'done')
  m.step('Read the element', `The first size, ${size[0]}, was never used: it is needed only to reserve memory or to check a bound.`, { result: `${code.length} lines` })
  return m.done()
}
