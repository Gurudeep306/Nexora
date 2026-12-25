import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { oneOf, typed, wholes } from '../own'
import { stories } from './stories'

/*
 * Map and Set beyond counting: keys that keep their kind, objects as keys,
 * two sets together, and a WeakMap that lets go.
 */

/* ───────────── An object turns every key into a text ───────────── */

export const keys: Algorithm = {
  id: 'pl-js-map-keys',
  title: 'What becomes of a key?',
  blurb: 'An object turns every key into a text. A Map keeps the key as it is.',
  legend: { active: 'written now' },
  inputs: [
    { name: 'n', label: 'First key', type: 'string', default: '7', hint: 'a number or a word' },
    { name: 'm', label: 'Second key', type: 'string', default: '"7"', hint: 'the same in quotes: "7"' },
  ],
  random: () => {
    const n = rint(1, 99)
    return { n: String(n), m: [`"${n}"`, `"${n}"`, String(n), '"tea"'][rint(0, 3)] }
  },
  code: {},
  run: (inp) => {
    const say = 'Type a number like 7, or a text in quotes like "7".'
    const a = typed(inp.n, /^(\d{1,3}|"[a-z0-9]{1,5}")$/, say)
    const b = typed(inp.m, /^(\d{1,3}|"[a-z0-9]{1,5}")$/, say)
    const plain = (k: string) => (k.startsWith('"') ? k.slice(1, -1) : String(Number(k)))
    const own = (k: string) => (k.startsWith('"') ? k : String(Number(k)))
    const sameText = plain(a) === plain(b)
    const sameKey = own(a) === own(b)
    return trace((t) => {
      // Two tables with room for both keys from the start, so that nothing moves when a line comes in.
      const table = (id: string, label: string) => {
        const G = t.grid(id, [['', ''], ['', '']], { label, colLabels: ['key', 'value'] })
        const has: string[] = []
        return {
          put(key: string, value: string) {
            const r = has.includes(key) ? has.indexOf(key) : has.push(key) - 1
            G.set(r, 0, key)
            G.set(r, 1, value)
            G.role(r, 1, 'active')
          },
          clear: () => G.clear(),
        }
      }
      const O = table('o', 'obj, an object')
      const M = table('m', 'map, a Map')
      t.step('start', 'An object and a Map, both empty. Both get the same two keys.')
      O.put(`"${plain(a)}"`, 'one')
      t.step('oa', a.startsWith('"') ? `The object takes the text ${a} as its key.` : `The object turns the number ${own(a)} into the text "${plain(a)}".`)
      O.clear()
      M.put(own(a), 'one')
      t.step('ma', `The Map keeps the key as it is: ${a.startsWith('"') ? `the text ${a}` : `the number ${own(a)}`}.`)
      M.clear()
      t.ask({ q: `Now the key ${b}. How many keys has the object then?`, answer: sameText ? '1' : '2', wrong: [sameText ? '2' : '1'], why: sameText ? `As a text, both are "${plain(a)}", so the second one lands on the first.` : 'The two texts are different.' })
      O.put(`"${plain(b)}"`, 'two')
      t.step('ob', sameText ? `"${plain(b)}" is there already. "two" replaces "one".` : `"${plain(b)}" is new, so it gets a line of its own.`)
      O.clear()
      M.put(own(b), 'two')
      t.step('mb', sameKey ? `${own(b)} is there already, so its value is replaced.` : a.startsWith('"') === b.startsWith('"') ? 'Another key, another line.' : 'A number and a text are different keys. The Map has two lines.')
      M.clear()
      t.print(`${sameText ? 1 : 2} ${sameKey ? 1 : 2}`)
      t.step('after', 'The keys of an object are texts (or symbols). A Map takes anything.')
    })
  },
}

/* ───────────── Objects as keys ───────────── */

export const same: Algorithm = {
  id: 'pl-js-map-same',
  title: 'The same object, or one that looks like it?',
  blurb: 'A Map finds an object by asking: is it this very one?',
  legend: { active: 'looked for now' },
  inputs: [{ name: 'w', label: 'Look for', type: 'string', default: 'twin', hint: 'asha or twin' }],
  random: () => ({ w: ['asha', 'twin'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const w = oneOf(inp.w, ['asha', 'twin'])
    const hit = w === 'asha'
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('a', 'a user', { id: 1 }).ref('asha', 'a').role('asha', 'active')
        t.step('one', 'One user, with the id 1.')
        S.clear()
        S.object('b', 'a user', { id: 1 }).ref('twin', 'b').role('twin', 'active')
        t.step('two', 'A second object with the same contents. It is another object.')
        S.clear()
        S.object('m', 'seen', { key: '·', value: "'Mon'" }).aim('m', 'key', 'a')
        t.step('put', 'The Map keeps an arrow to the first one as its key.')
        t.ask({ q: `seen.get(${w}): what comes back?`, answer: hit ? 'Mon' : 'undefined', wrong: [hit ? 'undefined' : 'Mon'], why: hit ? 'asha points to the very object that is the key.' : 'twin points to another object, whatever is in it.' })
        S.clear()
        S.role(w, 'active')
        t.step('get', hit ? 'asha and the key point to the same object: found.' : 'The arrow of twin ends somewhere else, so this is another key.')
        S.clear()
        t.print(hit ? 'Mon' : 'undefined')
        t.step('after', 'For objects, "the same key" means the same object. Equal contents do not count.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Two sets ───────────── */

const OPS = ['union', 'intersection', 'difference'] as const

export const together: Algorithm = {
  id: 'pl-js-map-sets',
  title: 'Two sets, one question',
  blurb: 'In one of them, in both, or only in the first?',
  legend: { compare: 'looked at', active: 'goes in' },
  inputs: [
    { name: 'op', label: 'Method', type: 'string', default: 'intersection', hint: 'union, intersection or difference' },
    { name: 'a', label: 'a', type: 'array', default: '1 2 3', maxLen: 4 },
    { name: 'b', label: 'b', type: 'array', default: '2 3 5', maxLen: 4 },
  ],
  random: () => ({ op: OPS[rint(0, 2)], a: [...new Set(rarr(4, 1, 6))].join(' '), b: [...new Set(rarr(4, 1, 6))].join(' ') }),
  code: {},
  run: (inp) => {
    const op = oneOf(inp.op, OPS)
    const a = [...new Set(wholes(inp.a, 1, 4, 0, 99))]
    const b = [...new Set(wholes(inp.b, 1, 4, 0, 99))]
    // What is in both is looked for from the smaller set, and that decides the order.
    const fromB = op === 'intersection' && a.length > b.length
    const [walk, there] = fromB ? [b, a] : [a, b]
    const out = op === 'union' ? [...new Set([...a, ...b])] : walk.filter((x) => there.includes(x) === (op === 'intersection'))
    return trace((t) => {
      const A = t.array('a', a, { label: 'a', index: false, dense: true })
      const B = t.array('b', b, { label: 'b', index: false, dense: true })
      const R = t.array('r', [], { label: 'r', index: false, dense: true, capacity: Math.max(1, op === 'union' ? a.length + b.length : a.length) })
      t.step('start', `Two sets. ${{ union: 'We want whatever is in one of them.', intersection: 'We want what is in both.', difference: 'We want what is only in a.' }[op]}`)
      t.ask({ q: `How many items will ${op} have?`, answer: String(out.length), wrong: [...new Set([a.length + b.length, a.length, Math.max(0, out.length - 1), out.length + 1])].filter((x) => x !== out.length).slice(0, 2).map(String), why: { union: 'Those in both count once.', intersection: 'Only those that stand in both count.', difference: 'Those that are in b as well fall away.' }[op] })
      const steps: [typeof A, number, number][] = [...walk.map((x, i) => [fromB ? B : A, i, x] as [typeof A, number, number]), ...(op === 'union' ? b.map((x, i) => [B, i, x] as [typeof A, number, number]) : [])]
      for (const [from, i, x] of steps) {
        A.clear()
        B.clear()
        R.clear()
        from.role(i, 'compare')
        const other = from === A ? B : A
        const at = (other === B ? b : a).indexOf(x)
        const takes = op === 'union' ? from === A || at < 0 : at >= 0 === (op === 'intersection')
        if (at >= 0 && (op !== 'union' || from === B)) other.role(at, 'compare')
        if (takes) {
          R.push(x)
          R.role(R.length - 1, 'active')
        }
        t.step('make', op === 'union' ? (from === A ? `${x} is in a: in it goes.` : takes ? `${x} is only in b: in it goes, too.` : `${x} is in r already. A set keeps it once.`) : at >= 0 ? `${x} is in ${fromB ? 'a' : 'b'} as well${takes ? ': in it goes.' : ', so it stays out.'}` : `${x} is not in ${fromB ? 'a' : 'b'}${takes ? ': in it goes.' : ', so it stays out.'}`)
      }
      A.clear()
      B.clear()
      R.clear()
      t.print(out.length ? `[ ${out.join(', ')} ]` : '[]')
      t.step('after', 'r is a new set. a and b are as they were.')
    })
  },
}

/* ───────────── WeakMap ───────────── */

export const weak: Algorithm = {
  id: 'pl-js-map-weak',
  title: 'Who keeps it alive?',
  blurb: 'A Map holds on to its keys. A WeakMap does not.',
  legend: { active: 'now', dim: 'nobody can reach it' },
  inputs: [{ name: 'k', label: 'Kind', type: 'string', default: 'WeakMap', hint: 'Map or WeakMap' }],
  random: () => ({ k: ['Map', 'WeakMap'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const k = oneOf(inp.k, ['Map', 'WeakMap'])
    const holds = k === 'Map'
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('u', 'a page', { url: "'/a'" }).ref('page', 'u').role('page', 'active')
        t.step('make', 'A page object. The name page points to it.')
        S.clear()
        S.object('m', `notes, a ${k}`, { key: '·', value: "'read'" }).aim('m', 'key', 'u')
        t.print("'read'".slice(1, -1))
        t.step('put', `The ${k} keeps a note about this page. The page itself knows nothing of it.`)
        S.clear()
        S.set('page', 'null').role('page', 'active')
        t.step('gone', 'page = null: the program lets go of the page.')
        t.ask({ q: `Only the ${k} still knows it. Can it be cleaned up?`, answer: holds ? 'No, the Map holds it' : 'Yes', wrong: [holds ? 'Yes' : 'No, the WeakMap holds it'], why: holds ? 'You could still walk over the Map and meet it.' : 'The arrow of a WeakMap does not count.' })
        S.clear()
        if (holds) {
          S.aim('m', 'key', 'u', 'active')
          t.step('later', 'The Map can still reach the page, so page and note stay, for as long as the Map lives.')
        } else {
          S.put('u', 'url', "'/a'", 'dim')
          t.step('later', 'Nobody can reach the page any more. The garbage collector may take it.')
          S.drop('u').object('m', `notes, a ${k}`, { key: '', value: '' })
          t.step('later', 'With the key, the note goes, too. When that happens is up to the engine.')
        }
        S.clear()
        t.step('after', holds ? 'A Map that is never emptied grows and grows. That is a memory leak.' : 'Notes about objects, and no cleaning up: that is what WeakMap is for.')
      },
      { snug: true },
    )
  },
}

export const algorithms: Algorithm[] = [...stories, keys, same, together, weak]
