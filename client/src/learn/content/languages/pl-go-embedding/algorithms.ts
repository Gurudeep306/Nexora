import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed } from '../own'
import { stories } from './stories'

/*
 * Embedding: how Go looks for a name, level by level; two names on the same
 * level; a method that knows only its own part; and wrappers around an
 * interface.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── The way inwards ───────────── */

export const promote: Algorithm = {
  id: 'pl-go-em-promote',
  title: 'Where is this name?',
  blurb: 'Go looks into the dog first. If the name is not there, it looks into the animal inside.',
  legend: { active: 'looked at now', dim: 'not here' },
  inputs: [{ name: 'x', label: 'd.', type: 'string', default: 'name', hint: 'name, legs or tricks' }],
  random: () => ({ x: pick(['name', 'legs', 'tricks']) }),
  code: {},
  run: (inp) => {
    const x = oneOf(inp.x, ['name', 'legs', 'tricks'] as const)
    const val = { name: 'rex', legs: '4', tricks: '3' }[x]
    return trace((t) => {
      const D = t.grid('d', [['animal', 'tricks'], ['{…}', 3]], { label: 'd, a dog', rowLabels: ['', ''] })
      const A = t.grid('a', [['name', 'legs'], ['rex', 4]], { label: 'the animal inside d', rowLabels: ['', ''] })
      t.step('start', `The dog has two fields. One of them is a whole animal. Where is ${x}?`)
      if (x === 'tricks') {
        t.ask({ q: 'Where does Go find tricks?', answer: 'in the dog', wrong: ['in the animal', 'in both'], why: 'dog has a field with this name.' })
        D.role(0, 1, 'active')
        t.step('own', 'tricks is a field of dog. Go need not look any further.')
        D.clear()
      } else {
        D.role(0, 0, 'dim').role(0, 1, 'dim')
        t.step('own', `dog has animal and tricks, but no ${x}.`)
        t.ask({ q: `What does Go do now with d.${x}?`, answer: 'it looks into the animal', wrong: ['it is an error', `it makes a ${x}`], why: 'animal is embedded: it stands there without a name of its own.' })
        const c = x === 'name' ? 0 : 1
        A.role(0, c, 'active')
        t.step('inner', `There it is. d.${x} is short for d.animal.${x}.`)
        D.clear()
        A.clear()
      }
      t.print(val)
      t.step('after', x === 'tricks' ? 'Try name, which is not in the dog.' : 'The field still lives in the animal. Only the way to write it is shorter.')
    }, { snug: true })
  },
}

/* ───────────── The nearest one wins ───────────── */

export const depth: Algorithm = {
  id: 'pl-go-em-depth',
  title: 'The nearest name wins',
  blurb: 'A button is built from a box and a text. Go goes one level deeper only if it finds nothing.',
  legend: { active: 'found', compare: 'found twice', dim: 'not here' },
  inputs: [{ name: 'x', label: 'b.', type: 'string', default: 'id', hint: 'id, size, color or note' }],
  random: () => ({ x: pick(['id', 'size', 'color', 'note']) }),
  code: {},
  run: (inp) => {
    const x = oneOf(inp.x, ['id', 'size', 'color', 'note'] as const)
    return trace((t) => {
      const L0 = t.grid('l0', [['id 7']], { rowLabels: ['button'] })
      const L1 = t.grid('l1', [['size 40', 'note "a"'], ['color red', 'note "b"']], { rowLabels: ['box', 'text'] })
      t.step('start', `The button has an id of its own. Below it stand the two parts. Looking for ${x}.`)
      if (x === 'id') {
        t.ask({ q: 'How far does Go have to look for id?', answer: 'only at the button', wrong: ['through all parts', 'into the box'], why: 'The first level has an id.' })
        L0.role(0, 0, 'active')
        t.step('level0', 'id is on the first level. Whatever the parts have, this one wins.')
      } else {
        L0.role(0, 0, 'dim')
        t.step('level0', `The button itself has no ${x}. One level down.`)
        const both = x === 'note'
        t.ask({ q: `box and text are on the same level. Who has ${x}?`, answer: both ? 'both' : x === 'size' ? 'only the box' : 'only the text', wrong: both ? ['only the box', 'nobody'] : ['both', x === 'size' ? 'only the text' : 'only the box'], why: both ? 'Each part has its own note.' : `The other part has no ${x}.` })
        if (both) {
          L1.role(0, 1, 'compare').role(1, 1, 'compare')
          t.step('level1', 'Two on the same level. Go does not choose for you: ambiguous selector b.note.')
        } else {
          L1.role(x === 'size' ? 0 : 1, 0, 'active')
          t.step('level1', `Only one part has it, so b.${x} is clear.`)
        }
      }
      L0.clear()
      L1.clear()
      if (x !== 'note') t.print({ id: '7', size: '40', color: 'red' }[x])
      t.step(x === 'note' ? 'err' : 'after', x === 'note' ? 'Say which one: b.box.note or b.text.note. As long as nobody asks for b.note, all is well.' : 'Now try note. Both parts have one.')
    }, { snug: true })
  },
}

/* ───────────── Not a parent ───────────── */

export const parent: Algorithm = {
  id: 'pl-go-em-parent',
  title: 'The animal does not know the dog',
  blurb: 'intro belongs to animal. It gets the animal part, and nothing tells it that a dog is around it.',
  legend: { active: 'comes back' },
  inputs: [{ name: 's', label: 'The dog says', type: 'string', default: 'wuff', hint: 'up to 6 letters' }],
  random: () => ({ s: pick(['wuff', 'woof', 'yip', 'grrr']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[a-z]{1,6}$/i, 'Type 1 to 6 letters.')
    return trace((t) => {
      const S = t.calls('c')
      S.push('main', { d: 'dog{animal}' })
      t.step('start', `d is a dog. Its own sound() gives ${s}. The one of animal gives “…”.`)
      S.push('intro', { a: 'animal' }).copy('d', 'a')
      t.step('call', 'dog has no intro, so the one of animal runs. It gets d.animal, not d.')
      t.ask({ q: 'intro calls a.sound(). Which sound runs?', answer: 'the one of animal', wrong: ['the one of dog', 'both, dog first'], why: 'a is an animal. It cannot see what is around it.' })
      S.clear().push('sound', { a: 'animal' }).copy('a', 'a')
      t.step('inner', 'a is an animal, so this is the sound of animal.')
      S.clear().gives('…')
      t.step('sound', 'It gives “…”. The sound of the dog was never asked for.')
      S.pop().pop().clear()
      t.print('I say …')
      t.step('after', `In Java or Python you would get “I say ${s}”. In Go you would pass an interface instead.`)
    }, { snug: true })
  },
}

/* ───────────── Wrappers ───────────── */

export const wrap: Algorithm = {
  id: 'pl-go-em-wrap',
  title: 'One around the other',
  blurb: 'Each wrapper holds a speaker, and is a speaker itself. The call goes in, the text comes out and changes on the way.',
  legend: { active: 'comes back' },
  inputs: [{ name: 'w', label: 'The dog says', type: 'string', default: 'wuff', hint: 'up to 4 letters' }],
  random: () => ({ w: pick(['wuff', 'yip', 'woof', 'grr']) }),
  code: {},
  run: (inp) => {
    const w = typed(inp.w, /^[a-z]{1,4}$/, 'Type 1 to 4 small letters.')
    return trace((t) => {
      const S = t.calls('c')
      S.push('main', { s: 'loud{…}' })
      t.step('start', 's is a loud, around a twice, around a dog.')
      S.push('loud')
      t.step('loud', 's.speak() runs the method of the outer one. It first asks the speaker inside.')
      S.push('twice')
      t.step('twice', 'Inside sits a twice. It asks its own speaker, too.')
      S.push('dog').gives(w)
      t.step('dog', `The dog holds nobody else. It gives ${w}.`)
      S.pop('x')
      S.clear().gives(`${w} ${w}`)
      t.step('two', `twice doubles what it got: ${w} ${w}.`)
      t.ask({ q: 'loud changes small to capital letters. What does it give?', answer: `${w} ${w}`.toUpperCase(), wrong: [`${w} ${w}`, w.toUpperCase()], why: 'It gets the doubled text and changes all of it.' })
      S.pop('x')
      S.clear().gives(`${w} ${w}`.toUpperCase())
      t.step('big', 'loud turns all of it into capital letters.')
      S.pop().clear()
      t.print(`${w} ${w}`.toUpperCase())
      t.step('after', 'main knows only a speaker. It cannot tell how many layers there are.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, promote, depth, parent, wrap]
