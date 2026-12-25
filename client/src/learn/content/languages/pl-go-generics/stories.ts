import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { typed } from '../own'

/* Generics, before any code: a mould, a job for drivers, a guest list at two doors, a sieve. */

const mould = story({
  id: 'pl-go-ge-story-mould',
  title: 'One mould for every taste',
  blurb: 'What goes in decides the taste. The mould decides only the shape.',
  legend: { active: 'goes in', write: 'comes out' },
  inputs: [{ name: 'taste', label: 'Tastes (2 to 4 words, up to 3 letters each)', type: 'string', default: 'fig nut' }],
  random: () => ({ taste: ['fig nut', 'jam tea fig', 'nut oat'][rint(0, 2)] }),
  plain: [
    ['start', 'one mould, and no taste in it'],
    ['fill', 'fill in some dough'],
    ['bake', 'bake: a cake of that taste'],
    ['done', 'the mould is as it was'],
  ],
  play: (t, v) => {
    const tastes = typed(v.taste, /^[a-z]{1,3}( [a-z]{1,3}){1,3}$/i, 'Type 2 to 4 short words with spaces between them.').split(' ')
    const G = t.grid('bakery', [tastes.map(() => ''), tastes.map(() => '')], { label: 'the bakery', rowLabels: ['dough', 'cake'], dense: true })
    t.step('start', 'The mould knows how a cake is shaped. It does not know what the cake tastes of.')
    tastes.forEach((x, i) => {
      G.clear()
      G.set(0, i, x)
      G.role(0, i, 'active')
      t.step('fill', `Now with ${x}.`)
      G.clear()
      G.set(1, i, x)
      G.role(1, i, 'write')
      t.step('bake', `${x} went in, so a ${x} cake comes out. Not “some cake”.`)
    })
    G.clear()
    t.step('done', `${tastes.length} tastes, one mould. For the next taste, there is nothing to buy.`)
  },
})

const licence = story({
  id: 'pl-go-ge-story-licence',
  title: 'Wanted: driver, with a licence',
  blurb: 'The condition stands on the poster. So whoever is in may be given the keys.',
  legend: { active: 'at the door', write: 'may drive', removed: 'sent home' },
  inputs: [{ name: 'has', label: 'Licence, 1 or 0 (2 to 4 people)', type: 'array', default: '1 0 1', maxLen: 4 }],
  random: () => ({ has: rarr(rint(2, 4), 0, 1).join(' ') }),
  plain: [
    ['start', 'the condition stands on the poster'],
    ['ask', 'at the door: “Your licence?”'],
    ['in', '    yes: come in, here are the keys'],
    ['out', '    no: not this job'],
    ['done', 'inside, nobody has to ask again'],
  ],
  play: (t, v) => {
    const has = wholes(v.has, 0, 1, 2, 4)
    const G = t.grid('door', [has.map((_, i) => 'ABCD'[i]), has.map((x) => (x ? '✓' : '–')), has.map(() => '')], { label: 'at the door', rowLabels: ['who', 'licence', 'keys'], dense: true })
    t.step('start', '“Wanted: driver. You need a licence.”')
    has.forEach((x, i) => {
      const who = 'ABCD'[i]
      G.clear()
      G.role(0, i, 'active')
      t.step('ask', `${who} comes to the door. “Your licence, please.”`)
      G.clear()
      G.set(2, i, x ? 'yes' : 'no')
      G.role(2, i, x ? 'write' : 'removed')
      t.step(x ? 'in' : 'out', x ? `${who} has one. Come in, here are the keys.` : `${who} has none. Better now than on the road.`)
    })
    G.clear()
    t.step('done', 'Whoever is inside can drive. That is sure, because of one line on the poster.')
  },
})

const guests = story({
  id: 'pl-go-ge-story-guests',
  title: 'Each name counts once',
  blurb: 'The list at the door knows who has come already. It works for names and for ticket numbers.',
  legend: { active: 'at the door', write: 'new on the list', compare: 'on the list already', dim: 'has gone in' },
  inputs: [{ name: 'who', label: 'Names or numbers (2 to 5, up to 3 signs)', type: 'string', default: 'om eva om ali' }],
  random: () => ({ who: ['om eva om ali', '12 7 12 12', 'ria ria om'][rint(0, 2)] }),
  plain: [
    ['start', 'the list is empty'],
    ['ask', 'who is next? Look at the list'],
    ['new', '    not on it: write it down'],
    ['again', '    on it already: don’t count again'],
    ['done', 'count the list'],
  ],
  play: (t, v) => {
    const who = typed(v.who, /^(\d{1,3}( \d{1,3}){1,4}|[a-z]{1,3}( [a-z]{1,3}){1,4})$/i, 'Type 2 to 5 names, or 2 to 5 numbers, up to 3 signs each.').split(' ')
    const D = t.array('door', who, { label: 'at the door', index: false, inline: true })
    const L = t.array('list', [], { label: 'the list', index: false, inline: true, capacity: 5 })
    t.step('start', /\d/.test(who[0]) ? 'At this door, only ticket numbers go on the list.' : 'At this door, only names go on the list.')
    who.forEach((x, i) => {
      L.clear()
      D.clear()
      for (let k = 0; k < i; k++) D.role(k, 'dim')
      D.role(i, 'active')
      t.step('ask', `${x} is next. Is ${x} on the list?`)
      D.role(i, 'dim')
      const at = L.values().indexOf(x)
      if (at < 0) {
        L.push(x)
        L.role(L.length - 1, 'write')
        t.step('new', `No. Write ${x} down.`)
      } else {
        L.role(at, 'compare')
        t.step('again', `Yes, ${x} has been here. The list stays as it is.`)
      }
    })
    L.clear()
    t.step('done', `${who.length} times someone came, and ${L.length} ${L.length === 1 ? 'entry is' : 'entries are'} on the list. The rule never asked whether they are names or numbers.`)
  },
})

const sieve = story({
  id: 'pl-go-ge-story-sieve',
  title: 'The same shaking, another net',
  blurb: 'Every piece goes over the net. Only the net decides what stays on top.',
  legend: { active: 'on the net', dim: 'has been there', write: 'stays on top' },
  inputs: [num('net', 'Holes of the net, in mm', 5, 1, 9)],
  random: () => ({ net: String(rint(1, 9)) }),
  plain: [
    ['start', 'put a net into the sieve'],
    ['shake', 'the next piece goes over the net'],
    ['stay', '    larger than the holes: it stays'],
    ['fall', '    otherwise it falls through'],
    ['done', 'take what is on top'],
  ],
  play: (t, v) => {
    const net = whole(v.net, 1, 9, 'a size')
    const pieces = [3, 8, 5, 9]
    const P = t.array('pieces', pieces, { label: 'mm', index: false, inline: true })
    const T = t.array('top', [], { label: 'on top', index: false, inline: true, capacity: 4 })
    t.step('start', `This net has holes of ${net} mm. The sieve itself is always the same.`)
    pieces.forEach((x, i) => {
      P.clear()
      T.clear()
      for (let k = 0; k < i; k++) P.role(k, 'dim')
      P.role(i, 'active')
      t.step('shake', `A piece of ${x} mm. Is it larger than ${net}?`)
      P.role(i, 'dim')
      if (x > net) {
        T.push(x)
        T.role(T.length - 1, 'write')
        t.step('stay', `Yes, so the ${x} stays on top.`)
      } else t.step('fall', `No, so the ${x} falls through.`)
    })
    T.clear()
    t.step('done', `${T.length ? `On top: ${T.values().join(', ')}.` : 'Nothing is left on top.'} For beans, you would change the net and shake in the same way.`)
  },
})

export const stories: Algorithm[] = [mould, licence, guests, sieve]
