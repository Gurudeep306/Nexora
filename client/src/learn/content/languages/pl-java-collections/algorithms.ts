import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * The collections: finding the right family, one interface with many classes
 * behind it, numbers in boxes, and a read-only view beside a real copy.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Which family? ───────────── */

const NEEDS = [
  { say: 'by key', kind: 'Map', cls: 'HashMap', why: 'A key leads to a value, like a name to a phone number.' },
  { say: 'by position', kind: 'List', cls: 'ArrayList', why: 'A list keeps the order, and each item has a position.' },
  { say: 'each once', kind: 'Set', cls: 'HashSet', why: 'A set refuses an item that it already has.' },
  { say: 'next in line', kind: 'Queue', cls: 'ArrayDeque', why: 'A queue hands out whoever came first.' },
]

export const family: Algorithm = {
  id: 'pl-java-col-tree',
  title: 'Two trees, four families',
  blurb: 'Ask what you need, and walk down to the class that gives it.',
  legend: { active: 'here now', done: 'the way we came', found: 'the class to make' },
  inputs: [{ name: 's', label: 'You look things up', type: 'string', default: 'by key', hint: 'by key, by position, each once, next in line' }],
  random: () => ({ s: NEEDS[rint(0, 3)].say }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').toLowerCase()
    const need = NEEDS.find((n) => s.includes(n.say.split(' ')[1])) ?? NEEDS[0]
    return trace((t) => {
      const T = t.tree('f', { label: 'java.util' })
      const top = T.node('Collection')
      const map = T.node('Map')
      T.addRoot(top).addRoot(map)
      const at: Record<string, [string, string]> = {}
      for (const n of [NEEDS[1], NEEDS[2], NEEDS[3], NEEDS[0]]) {
        const cls = T.node(n.cls)
        let kind = map
        if (n.kind !== 'Map') T.addChild(top, (kind = T.node(n.kind)))
        T.addChild(kind, cls)
        at[n.kind] = [kind, cls]
      }
      t.step('start', 'Two trees. On top are the interfaces: they say what you can do. At the bottom are classes you can make.')
      const [kind, cls] = at[need.kind]
      const root = need.kind === 'Map' ? map : top
      t.ask({ q: `You need: ${need.say}. Which family is it?`, answer: need.kind, wrong: ['List', 'Set', 'Queue', 'Map'], why: need.why })
      T.role(root, 'active')
      t.step('root', root === map ? 'Pairs of key and value: that is a Map. It stands alone, and is not a Collection.' : 'Single items, not pairs. So it is a Collection, but which one?')
      if (root !== kind) {
        T.role(root, 'done').role(kind, 'active')
        t.step('kind', `${need.kind}: ${need.why}`)
      }
      T.role(kind, 'done').role(cls, 'found')
      t.step('cls', `${need.cls} is the usual class for it. Start with this one.`)
    })
  },
}

/* ───────────── The interface is the plug ───────────── */

const CLASSES = ['ArrayList', 'LinkedList', 'HashSet']

export const plug: Algorithm = {
  id: 'pl-java-col-plug',
  title: 'show asks for a List, any List',
  blurb: 'The method names only the interface. Every class that keeps that promise fits.',
  legend: { active: 'used now', removed: 'refused' },
  inputs: [{ name: 's', label: 'The class you make', type: 'string', default: 'LinkedList', hint: 'ArrayList, LinkedList or HashSet' }],
  random: () => ({ s: CLASSES[rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').toLowerCase()
    const cls = CLASSES.find((c) => s && c.toLowerCase().includes(s.trim())) ?? 'LinkedList'
    const fits = cls !== 'HashSet'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('o', `a ${cls}`, ['tea', 'milk'])
      S.ref('xs', 'o').role('xs', 'active')
      t.step('make', `main makes a ${cls}, and puts two items in.`)
      t.ask({ q: 'show wants a List<String>. May we hand this over?', answer: fits ? 'Yes' : 'No', wrong: ['Yes', 'No'], why: fits ? `${cls} implements List. That is all show asks for.` : 'A HashSet is a Set. It has no positions, so it is no List.' })
      S.clear()
      if (!fits) {
        S.role('xs', 'removed')
        t.step('call', 'The compiler refuses: a HashSet cannot be converted to a List. Nothing runs.')
        return
      }
      S.push('show').ref('list', 'o').role('list', 'active')
      t.step('call', 'It fits. show gets a reference to the same object, and sees it as a List.')
      S.clear().gives('tea')
      t.print('tea')
      t.step('get', `list.get(0) runs the get of ${cls}. show never learns which class it was.`)
      S.pop()
      S.clear()
      t.step('after', 'Tomorrow main may choose another list. Not one letter of show has to change.')
    })
  },
}

/* ───────────── Numbers in boxes ───────────── */

export const boxes: Algorithm = {
  id: 'pl-java-col-box',
  title: 'One box, or two?',
  blurb: 'A collection holds only objects, so a number is put into an Integer box. == compares boxes, equals compares what is inside.',
  legend: { active: 'made now', compare: 'compared' },
  inputs: [{ name: 'n', label: 'Number', type: 'number', default: '1000', min: -999, max: 9999 }],
  random: () => ({ n: String([5, 100, 127, 128, 1000, -7][rint(0, 5)]) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 1000, -999, 9999)
    const kept = n >= -128 && n <= 127
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('p', 'an Integer', [n]).put('p', 0, n, 'active')
      S.ref('a', 'p')
      t.step('a', kept ? `${n} is small. Java keeps ready-made boxes for −128 to 127, and hands one out.` : `Java puts ${n} into a box: an Integer object.`)
      S.clear()
      if (!kept) S.object('q', 'an Integer', [n]).put('q', 0, n, 'active')
      S.ref('b', kept ? 'p' : 'q')
      if (kept) S.role('b', 'active')
      t.step('b', kept ? 'Again the ready-made one. Both arrows lead to the same box.' : `The same number once more, and a second box.`)
      S.clear().role('a', 'compare').role('b', 'compare')
      t.ask({ q: `Both hold ${n}. What does a == b say?`, answer: String(kept), wrong: ['true', 'false'], why: kept ? 'The same box, so true. With 128 it would be false.' : '== asks: is it the same box? These are two.' })
      t.print(String(kept))
      t.step('same', `a == b compares the two arrows: ${kept ? 'they lead to one box' : 'they lead to different boxes'}.`)
      S.clear().put('p', 0, n, 'compare')
      if (!kept) S.put('q', 0, n, 'compare')
      t.print('true')
      t.step('equals', `a.equals(b) looks inside: ${n} and ${n}. true, for every number.`)
      S.clear()
      t.step('after', kept ? 'With small numbers == seems to work. That is what makes this mistake so hard to find.' : 'So compare boxes with equals, always.')
    })
  },
}

/* ───────────── A view and a copy ───────────── */

export const view: Algorithm = {
  id: 'pl-java-col-view',
  title: 'A window, and a photo',
  blurb: 'unmodifiableList is a window onto the same list. List.copyOf is a photo of it.',
  legend: { active: 'made or changed now' },
  inputs: [{ name: 'n', label: 'xs.add', type: 'number', default: '9', min: 0, max: 99 }],
  random: () => ({ n: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 9, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('l', 'the list', [4, 7]).far('l')
      S.ref('xs', 'l')
      t.step('start', 'One list, and xs may change it.')
      S.object('v', 'a read-only view', { looks: '' }).aim('v', 0, 'l', 'active')
      S.ref('view', 'v')
      t.step('view', 'The view has no items of its own. It only points at the list, and refuses every change.')
      S.clear()
      S.object('c', 'a copy', [4, 7])
      S.ref('copy', 'c').role('copy', 'active')
      t.step('copy', 'The copy has taken over the items. It cannot be changed either.')
      S.clear().append('l', n, 'active')
      t.step('add', `Now xs adds ${n}. The list itself was never locked.`)
      S.clear()
      t.ask({ q: 'What do view.size() and copy.size() say?', answer: '3 and 2', wrong: ['3 and 3', '2 and 2'], why: 'The view asks the list. The copy asks nobody.' })
      t.print('3 2')
      t.step('size', 'The view sees the new item. The copy does not.')
      t.step('after', 'Read-only means: not through me. Only a copy is safe from others.')
    })
  },
}

export const algorithms: Algorithm[] = [family, plug, boxes, view]
