import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Inheritance: an object built from the base up, a call that climbs until it
 * finds its method, a method that only looks overridden, and the way back down.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const pick = (v: unknown, from: string[], d: string) => from.find((x) => x.toLowerCase() === String(v ?? '').trim().toLowerCase()) ?? d

/* ───────────── From the base up ───────────── */

const NAMES = ['Rex', 'Moti', 'Sheru', 'Bruno']

export const build: Algorithm = {
  id: 'pl-java-in-build',
  title: 'The base is built first',
  blurb: 'A Dog has all that an Animal has, and more. super(…) builds the Animal part before anything else.',
  legend: { active: 'set now' },
  inputs: [
    { name: 's', label: 'Name', type: 'string', default: 'Rex' },
    { name: 'k', label: 'Tricks', type: 'number', default: '3', min: 0, max: 99 },
  ],
  random: () => ({ s: NAMES[rint(0, 3)], k: String(rint(1, 9)) }),
  code: {},
  run: (inp: Inputs) => {
    const s = String(inp.s ?? '').trim().slice(0, 6) || 'Rex'
    const k = num(inp.k, 3, 0, 99)
    return trace((t) => {
      const G = t.grid('g', [['name', 'null'], ['tricks', 0]], { label: 'one Dog object', rowLabels: ['Animal', 'Dog'] })
      t.step('dog', 'new Dog: one object with room for the fields of both classes.')
      t.ask({ q: 'Which field is set first?', answer: 'name, from Animal', wrong: ['tricks, from Dog', 'Both at once'], why: 'super(name) comes first in the constructor of Dog.' })
      G.set(0, 1, s)
      G.role(0, 1, 'active')
      t.step('super', 'super(name) runs the constructor of Animal. It fills in the Animal part.')
      G.clear().set(1, 1, k)
      G.role(1, 1, 'active')
      t.step('body', 'Back in Dog. The Animal part is ready, now comes its own.')
      G.clear()
      t.step('after', 'One object, not two. Whatever an Animal can do, this Dog can do as well.')
    })
  },
}

/* ───────────── Climb until you find it ───────────── */

const CLASSES = ['Puppy', 'Dog', 'Animal']
const HAS: Record<string, string[]> = { Animal: ['eat', 'speak'], Dog: ['speak', 'fetch'], Puppy: ['fetch'] }
const METHODS = ['eat', 'speak', 'fetch']

export const climb: Algorithm = {
  id: 'pl-java-in-climb',
  title: 'The object answers, not the variable',
  blurb: 'Java starts at the class of the object, and climbs until it finds the method.',
  legend: { active: 'looked at', removed: 'not here', found: 'this one runs' },
  inputs: [
    { name: 's', label: 'The object is a', type: 'string', default: 'Puppy', hint: 'Animal, Dog or Puppy' },
    { name: 'm', label: 'Call', type: 'string', default: 'speak', hint: 'eat or speak' },
  ],
  random: () => ({ s: CLASSES[rint(0, 2)], m: METHODS[rint(0, 1)] }),
  code: {},
  run: (inp: Inputs) => {
    const s = pick(inp.s, CLASSES, 'Puppy')
    const m = pick(inp.m, METHODS.slice(0, 2), 'speak')
    const col = METHODS.indexOf(m)
    // The base stands on top, so the search goes up.
    const rows = [...CLASSES].reverse()
    return trace((t) => {
      const G = t.grid('g', rows.map((c) => METHODS.map((x) => (HAS[c].includes(x) ? 'yes' : ''))), { rowLabels: rows, colLabels: METHODS })
      t.step('start', `a is declared as Animal. The object behind it is ${s === 'Animal' ? 'an' : 'a'} ${s}.`)
      const from = rows.indexOf(s)
      let r = from
      while (!HAS[rows[r]].includes(m)) r--
      t.ask({ q: `a.${m}() is called. Whose ${m} runs?`, answer: `The one of ${rows[r]}`, wrong: rows.filter((_, i) => i !== r).map((c) => `The one of ${c}`), why: `Start at ${s}, and go up to the first class that has it.` })
      for (let i = from; i > r; i--) {
        G.clear().role(i, col, 'removed')
        t.step('look', `${rows[i]} has no ${m} of its own. Go up.`)
      }
      G.clear().role(r, col, 'found')
      t.print(`${rows[r]}.${m}`)
      t.step('run', `${rows[r]} has one. It runs${r > 0 && HAS.Animal.includes(m) ? ', and the one of Animal is never asked' : ''}.`)
      G.clear()
      t.step('after', 'The type of the variable says what you may call. The object says what happens.')
    })
  },
}

/* ───────────── It only looks overridden ───────────── */

export const overload: Algorithm = {
  id: 'pl-java-in-overload',
  title: 'Two decisions, at two times',
  blurb: 'The compiler picks the signature, from the declared types. Only then, at run time, the object picks the class.',
  legend: { active: 'chosen by the compiler', found: 'runs', removed: 'empty' },
  inputs: [{ name: 's', label: 'Point has equals(…)', type: 'string', default: 'Point', hint: 'Point or Object' }],
  random: () => ({ s: ['Point', 'Object'][rint(0, 1)] }),
  code: {},
  run: (inp: Inputs) => {
    const s = pick(inp.s, ['Point', 'Object'], 'Point')
    const good = s === 'Object'
    return trace((t) => {
      const G = t.grid('g', [['yes', good ? 'yes' : ''], ['', good ? '' : 'yes']], { rowLabels: ['(Object)', '(Point)'], colLabels: ['Object', 'Point'] })
      t.step('start', `Two points (1, 2), one of them in a list. Point wrote equals(${s} o).`)
      G.role(0, 0, 'active')
      t.step('compile', 'Inside the list, contains knows only Objects. So the compiler fixes the call: equals(Object).')
      t.ask({ q: 'Will the list find the point?', answer: good ? 'Yes' : 'No', wrong: [good ? 'No' : 'Yes'], why: good ? 'Point has overridden equals(Object).' : 'Point has no equals(Object) of its own. What it has is another method with the same name.' })
      G.clear().role(0, 1, good ? 'found' : 'removed')
      t.step('look', good ? 'At run time: does Point have its own equals(Object)? Yes.' : 'At run time: does Point have its own equals(Object)? No.')
      G.clear().role(0, good ? 1 : 0, 'found')
      t.print(String(good))
      t.step('run', good ? 'It compares x and y: true.' : 'So the one of Object runs. It compares the arrows: false.')
      G.clear()
      t.step('after', good ? 'Same name and same parameters: that is overriding.' : 'With @Override above it, the compiler would have told you.')
    })
  },
}

/* ───────────── Down again ───────────── */

export const down: Algorithm = {
  id: 'pl-java-in-down',
  title: 'Ask first, then treat it as a Dog',
  blurb: 'fetch is something only a Dog can do. instanceof asks the object what it is.',
  legend: { active: 'asked now', found: 'a Dog', dim: 'done' },
  inputs: [{ name: 's', label: 'In the list', type: 'string', default: 'Dog Cat Puppy', hint: 'Dog, Cat, Puppy' }],
  random: () => ({ s: Array.from({ length: 3 }, () => ['Dog', 'Cat', 'Puppy'][rint(0, 2)]).join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    let w = String(inp.s ?? '').split(/\s+/).map((x) => pick(x, ['Dog', 'Cat', 'Puppy'], '')).filter(Boolean).slice(0, 5)
    if (!w.length) w = ['Dog', 'Cat', 'Puppy']
    return trace((t) => {
      const A = t.array('a', w, { label: 'a list of Animal', index: false })
      const q = Math.max(0, w.indexOf('Puppy'))
      t.step('start', 'The list says Animal. What is really in it, only the objects know.')
      w.forEach((x, i) => {
        A.clear()
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        A.role(i, 'active')
        const dog = x !== 'Cat'
        if (i === q) t.ask({ q: `Is a ${x} an instance of Dog?`, answer: dog ? 'Yes' : 'No', wrong: [dog ? 'No' : 'Yes'], why: x === 'Puppy' ? 'Puppy extends Dog, so every Puppy is a Dog.' : dog ? 'It was made with new Dog().' : 'Cat and Dog both extend Animal, but neither extends the other.' })
        t.step('ask', `Is this ${x} a Dog? ${dog ? 'Yes.' : 'No, so the body is skipped.'}`)
        if (!dog) return
        A.role(i, 'found')
        t.print('fetch')
        t.step('fetch', 'Then d is the same object, seen as a Dog. Now d.fetch() is allowed.')
      })
      A.clear()
      t.step('after', 'If you ask like this all the time, a method in Animal is the better way.')
    })
  },
}

export const algorithms: Algorithm[] = [build, climb, overload, down]
