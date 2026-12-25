import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Generics: one function written, a copy for each type; what a bound lets in;
 * a struct that holds any type; and a size that is part of the type.
 */

const mix = <T>(all: readonly T[]) => all.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])

/* ───────────── One in the source, many in the program ───────────── */

const SAMPLE: Record<string, string> = { i32: '&[3, 8, 5]', f64: '&[2.5, 1.0]', char: "&['a', 'z']" }

export const one: Algorithm = {
  id: 'pl-rust-gen-one',
  title: 'Written once, built twice',
  blurb: 'largest is written for some type T. The compiler fills in the real types.',
  legend: { active: 'this call', new: 'built now', found: 'there already' },
  inputs: [{ name: 's', label: 'Called with', type: 'string', default: 'i32 char i32', hint: 'two or three of i32, f64, char' }],
  random: () => ({ s: Array.from({ length: 3 }, () => ['i32', 'f64', 'char'][rint(0, 2)]).join(' ') }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^(i32|f64|char)( +(i32|f64|char)){1,2}$/, 'Type two or three of i32, f64 and char.').split(/ +/)
    const hit = s.findIndex((k, i) => s.indexOf(k) < i)
    const ask = hit > 0 ? hit : s.length - 1
    return trace((t) => {
      const F = t.files('f', [{ id: 'main', name: 'largest(…) is called with' }, { id: 'made', name: 'in the finished program' }])
      s.forEach((k, i) => F.put(`c${i}`, SAMPLE[k], 'main'))
      F.clear()
      t.step('start', 'One function in the source. So far, none in the program.')
      s.forEach((k, i) => {
        const again = s.indexOf(k) < i
        F.clear().role(`c${i}`, 'active')
        if (i === ask) t.ask({ q: `Now a list of ${k}. Which copy does the call use?`, answer: again ? `The one for ${k}` : 'A new one', wrong: again ? ['A new one'] : [`The one for ${s[0]}`], why: again ? `The one for ${k} is there already.` : `There is none for ${k} yet.` })
        if (again) {
          F.role(k, 'found').link(`c${i}`, k)
          t.step('again', `largest::<${k}> exists, so this call uses it.`)
        } else {
          F.role(`c${i}`, null).put(k, `largest::<${k}>`, 'made', 'new').link(`c${i}`, k)
          t.step('new', `T is ${k} here. The compiler builds a copy with ${k} in place of every T.`)
        }
      })
      F.clear()
      const n = new Set(s).size
      t.step('after', n === 1 ? 'One type, one copy. It is as fast as one written by hand.' : `${n} types, ${n} copies. Each is as fast as one written by hand.`)
    }, { snug: true })
  },
}

/* ───────────── What a bound lets in ───────────── */

const CAN: Record<string, [boolean, boolean]> = { i32: [true, true], f64: [true, true], String: [true, false], Pen: [false, false] }

export const bounds: Algorithm = {
  id: 'pl-rust-gen-bounds',
  title: 'Who may come in?',
  blurb: 'largest asks two things of T. The compiler checks each type against them.',
  legend: { active: 'the answer', compare: 'checked' },
  inputs: [{ name: 's', label: 'Types', type: 'string', default: 'i32 f64 String Pen', hint: 'two to four of i32, f64, String, Pen' }],
  random: () => ({ s: mix(Object.keys(CAN)).slice(0, rint(3, 4)).join(' ') }),
  code: {},
  run: (inp) => {
    const s = [...new Set(typed(inp.s, /^(i32|f64|String|Pen)( +(i32|f64|String|Pen)){1,3}$/, 'Type two to four of i32, f64, String and Pen.').split(/ +/))]
    const ask = Math.max(0, s.findIndex((k) => !CAN[k][1]))
    return trace((t) => {
      const G = t.grid('g', s.map(() => [' ', ' ', ' ']), { rowLabels: s, colLabels: ['PartialOrd', 'Copy', 'so it'] })
      t.step('bound', 'T must have PartialOrd, so that > works, and Copy, so that a value can be taken out.')
      s.forEach((k, r) => {
        const [ord, copy] = CAN[k]
        G.clear()
        if (r === ask) t.ask({ q: `${k} ${ord ? 'has PartialOrd' : 'has derived nothing'}${ord ? (copy ? ' and Copy' : ', but not Copy') : ''}. May it go into largest?`, answer: ord && copy ? 'It fits' : 'It is refused', wrong: [ord && copy ? 'It is refused' : 'It fits'], why: 'All the traits after the colon are needed, joined by +.' })
        G.set(r, 0, ord ? 'yes' : 'no')
        G.role(r, 0, 'compare')
        G.set(r, 1, copy ? 'yes' : 'no')
        G.role(r, 1, 'compare')
        G.set(r, 2, ord && copy ? 'fits' : 'no')
        G.role(r, 2, 'active')
        t.step('check', ord && copy ? `${k} has both. The call is allowed.` : ord ? 'A String can be compared. But taking it out of the list would move it, so it is refused.' : 'Pen is our own struct without any derive. It has neither, so it is refused.')
      })
      G.clear()
      t.step('after', 'The bound is checked at the call, before the program runs. Inside, only what it promises may be used.')
    }, { snug: true })
  },
}

/* ───────────── A stack of T ───────────── */

export const struct: Algorithm = {
  id: 'pl-rust-gen-struct',
  title: 'Two stacks from one struct',
  blurb: 'Stack<T> is written once. n holds numbers, c holds letters.',
  legend: { active: 'just pushed', compare: 'comes off' },
  inputs: [{ name: 's', label: 'Push', type: 'string', default: '3 a 7 b', hint: '2 to 6 digits and letters' }],
  random: () => ({ s: ['3', 'a', ...Array.from({ length: rint(1, 3) }, () => (rint(0, 1) ? String(rint(0, 9)) : 'bcde'[rint(0, 3)]))].join(' ') }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[0-9a-z]( +[0-9a-z]){1,5}$/, 'Type 2 to 6 single digits and letters, with spaces between.').split(/ +/)
    return trace((t) => {
      const N = t.array('n', [], { label: 'n: Stack<i32>', index: false, capacity: 6, dense: true })
      const C = t.array('c', [], { label: 'c: Stack<char>', index: false, capacity: 6, dense: true })
      t.step('make', 'Both are empty. In n, T is i32. In c, T is char.')
      const nums: number[] = []
      const chars: string[] = []
      for (const x of s) {
        N.clear()
        C.clear()
        const digit = /\d/.test(x)
        if (digit) {
          nums.push(Number(x))
          N.push(Number(x))
          N.role(nums.length - 1, 'active')
        } else {
          chars.push(x)
          C.push(x)
          C.role(chars.length - 1, 'active')
        }
        t.step(digit ? 'num' : 'let', digit ? `n.push(${x}): push of Stack<i32> takes an i32.` : `c.push('${x}'): push of Stack<char> takes a char.`)
      }
      N.clear()
      C.clear()
      t.ask({ q: "What would n.push('x') do?", answer: 'The compiler refuses it', wrong: ['It goes on top', 'It is turned into a number'], why: 'T of n is i32, once and for all.' })
      if (nums.length) N.role(nums.length - 1, 'compare')
      t.step('popn', nums.length ? `n.pop() gives Some(${nums[nums.length - 1]}), and it is surely a number.` : 'n is empty, so n.pop() gives None. Its type is still Option<i32>.')
      if (nums.length) N.remove(nums.length - 1)
      N.clear()
      t.step('after', 'One struct, many types. And none of them can be mixed up.')
    }, { snug: true })
  },
}

/* ───────────── The size is part of the type ───────────── */

export const number: Algorithm = {
  id: 'pl-rust-gen-number',
  title: 'Keep the last few',
  blurb: 'Last<N> has N cells. When they are full, the oldest number makes room.',
  legend: { active: 'written now', pick: 'at' },
  inputs: [
    { name: 'a', label: 'Numbers', type: 'array', default: '4 8 1 6 9', maxLen: 7 },
    { name: 'n', label: 'N', type: 'number', default: '3', min: 2, max: 5 },
  ],
  random: () => ({ a: rarr(rint(4, 6), 1, 99).join(' '), n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 2, 7, 0, 99)
    const n = whole(inp.n, 2, 5)
    const ask = Math.min(n, a.length - 1)
    return trace((t) => {
      const V = t.array('v', Array<number>(n).fill(0), { label: `cells: [i32; ${n}]` })
      t.step('make', `N is ${n}, so there are ${n} cells: no more, no fewer. They lie right in the struct.`, { at: 0 })
      let at = 0
      a.forEach((x, i) => {
        V.clear()
        if (i === ask) {
          const old = V.get(at)
          t.ask({ q: `at is ${at}. Where does ${x} go?`, answer: `Into cell ${at}`, wrong: [`Into cell ${(at + 1) % n}`, 'Into a new cell at the end'], why: i >= n ? `The oldest number, ${old}, makes room.` : 'at says which cell is next.' })
        }
        V.set(at, x)
        V.role(at, 'active')
        const was = at
        at = (at + 1) % n
        t.step('push', `${x} goes into cell ${was}. Next is ${at}${at === 0 ? ', the first one again' : ''}.`, { at })
      })
      V.clear()
      t.step('after', `Last<${n}> and Last<${n + 1}> are two different types. The compiler knows the size of each.`, { at })
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, one, bounds, struct, number]
