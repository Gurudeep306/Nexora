import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * Values that turn into others, before any code: two signs on a wall, money
 * from two countries, a guest who wants no sugar, and parcels on a scale.
 */

/** The same two signs, added up or hung side by side. */
const signs = story({
  id: 'pl-js-coe-story-signs',
  title: 'What do the two signs say?',
  blurb: 'Ila counts. Om hangs signs side by side. Both look at the same two.',
  legend: { active: 'the answer' },
  inputs: [num('a', 'First sign', 2, 1, 9), num('b', 'Second sign', 2, 1, 9)],
  random: () => ({ a: String(rint(1, 9)), b: String(rint(1, 9)) }),
  plain: [
    ['start', 'two signs hang on the wall'],
    ['add', 'Ila: they are amounts, so add them'],
    ['hang', 'Om: they are signs, so push them together'],
    ['done', 'ask what was meant'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 9, 'a number')
    const b = whole(v.b, 1, 9, 'a number')
    const G = t.grid('g', [[a, b, ''], [a, b, '']], { rowLabels: ['Ila', 'Om'], colLabels: ['sign', 'sign', 'says'], dense: true })
    t.step('start', `Both look at the same wall: ${a} and ${b}. “What does that make?”`)
    t.ask({ q: 'Ila adds the two. What does Om say, who only pushes them together?', answer: `${a}${b}`, wrong: [`${a + b === Number(`${b}${a}`) ? a * b : a + b}`, 'Nothing'], why: 'Pushing signs together is no sum. The second one simply stands behind the first.' })
    G.set(0, 2, a + b)
    G.role(0, 2, 'active')
    t.step('add', `Ila sees amounts. ${a} things and ${b} things are ${a + b} things.`)
    G.clear()
    G.set(1, 2, `${a}${b}`)
    G.role(1, 2, 'active')
    t.step('hang', `Om sees two signs. Pushed together they read ${a}${b}.`)
    G.clear()
    t.step('done', `${a + b} or ${a}${b}: nobody made a mistake. Somebody should have said what the signs are.`)
  },
})

const MONEY = ['rupees', 'yen']
/** Compared as it is, or changed first without telling anybody. */
const money = story({
  id: 'pl-js-coe-story-money',
  title: 'Is my money the same as yours?',
  blurb: 'At this counter, one rupee is changed into two yen. Who says “the same”?',
  legend: { active: 'looked at now', compare: 'two kinds of money', pick: 'the answer' },
  inputs: [
    { name: 'mine', label: 'Mine', type: 'string', default: '90 rupees', hint: 'a number to 99, then rupees or yen' },
    { name: 'yours', label: 'Yours', type: 'string', default: '180 yen', hint: 'a number, then rupees or yen' },
    { name: 'who', label: 'Who answers', type: 'string', default: 'quiet', hint: 'strict, or quiet (changes it silently)' },
  ],
  random: () => {
    const n = rint(1, 9) * 10
    return { mine: `${n} rupees`, yours: [`${n * 2} yen`, `${n} yen`, `${n} rupees`][rint(0, 2)], who: ['strict', 'quiet'][rint(0, 1)] }
  },
  plain: [
    ['start', 'two purses on the table'],
    ['kind', 'is it the same kind of money?'],
    ['stop', '    strict: no, so not the same'],
    ['swap', '    quiet: change rupees into yen'],
    ['done', 'compare the two numbers'],
  ],
  play: (t, v) => {
    const read = (x: unknown) => {
      const [n, kind] = typed(x, /^\d{1,3} +(rupees|yen)$/i, 'Type a number and the money: 90 rupees.').toLowerCase().split(/ +/)
      return { n: Number(n), kind: oneOf(kind, MONEY) }
    }
    const p = [read(v.mine), read(v.yours)]
    const strict = oneOf(v.who, ['strict', 'quiet']) === 'strict'
    const same = p[0].kind === p[1].kind
    const G = t.grid('g', [[p[0].n, p[0].kind], [p[1].n, p[1].kind], ['', '']], { rowLabels: ['mine', 'yours', 'same?'], colLabels: ['number', 'money'], dense: true })
    t.step('start', `Mine: ${p[0].n} ${p[0].kind}. Yours: ${p[1].n} ${p[1].kind}.`)
    G.role(0, 1, 'compare').role(1, 1, 'compare')
    t.step('kind', same ? `Both are ${p[0].kind}, so the numbers can be compared right away.` : 'Two kinds of money. The numbers alone say nothing yet.')
    G.clear()
    if (!same && strict) {
      G.set(2, 0, 'no')
      G.role(2, 0, 'pick')
      t.step('stop', 'The strict friend stops here: “Different money, not the same.” Nothing was changed.')
      return
    }
    if (!same) {
      const i = p[0].kind === 'rupees' ? 0 : 1
      p[i].n *= 2
      G.set(i, 0, p[i].n)
      G.set(i, 1, 'yen')
      G.role(i, 0, 'active')
      t.step('swap', `The quiet friend changes the rupees: now it is ${p[i].n} yen. You are not told.`)
      G.clear()
    }
    const eq = p[0].n === p[1].n
    G.set(2, 0, eq ? 'yes' : 'no')
    G.role(2, 0, 'pick')
    t.step('done', `${p[0].n} and ${p[1].n}: ${eq ? 'the same' : 'not the same'}.${same ? '' : ' You only hear the answer, not that something was changed for it.'}`)
  },
})

/** Zero is an answer. Silence is none. */
const sugar = story({
  id: 'pl-js-coe-story-sugar',
  title: 'How much sugar?',
  blurb: 'Whoever says nothing gets two spoons. A dash means: no answer.',
  legend: { active: 'served now', compare: 'not what was asked for', done: 'fine' },
  inputs: [
    { name: 'said', label: 'The guests say', type: 'string', default: '3 0 -', hint: '2 to 5 answers: 0 to 9, or - for nothing' },
    { name: 'waiter', label: 'The waiter is', type: 'string', default: 'hurried', hint: 'hurried or careful' },
  ],
  random: () => ({ said: Array.from({ length: rint(3, 5) }, () => ['0', '1', '3', '-'][rint(0, 3)]).join(' '), waiter: ['hurried', 'careful'][rint(0, 1)] }),
  plain: [
    ['start', 'the answers are on the paper'],
    ['given', 'a number of spoons: bring them'],
    ['zero', 'zero spoons'],
    ['none', 'no answer: bring two'],
    ['done', 'did all get what they asked for?'],
  ],
  play: (t, v) => {
    const said = typed(v.said, /^[\d-]( +[\d-]){1,4}$/, 'Type 2 to 5 answers with spaces: 3 0 -').split(/ +/)
    const hurried = oneOf(v.waiter, ['hurried', 'careful']) === 'hurried'
    const G = t.grid('g', [said.map((x) => (x === '-' ? '–' : x)), said.map(() => '')], { rowLabels: ['said', 'gets'], colLabels: said.map((_, i) => `${i + 1}`), dense: true })
    t.step('start', `${said.length} guests were asked. The waiter is ${hurried ? 'in a hurry, and only looks for sugar on the paper' : 'careful, and looks whether something was said'}.`)
    let bad = 0
    said.forEach((x, i) => {
      G.clear()
      for (let k = 0; k < i; k++) if (!(hurried && said[k] === '0')) G.role(1, k, 'done')
      const wrong = x === '0' && hurried
      const gets = x === '-' || wrong ? 2 : Number(x)
      if (wrong) bad++
      G.set(1, i, gets)
      G.role(1, i, wrong ? 'compare' : 'active')
      t.step(x === '-' ? 'none' : x === '0' ? 'zero' : 'given', x === '-' ? `Guest ${i + 1} said nothing. The usual two spoons are fine.` : wrong ? `Guest ${i + 1} said zero. The waiter sees no sugar on the paper and brings two.` : x === '0' ? `Guest ${i + 1} said zero. That is an answer, so there is no sugar.` : `Guest ${i + 1} said ${x}, and gets ${x}.`)
    })
    G.clear()
    t.step('done', bad ? `${bad === 1 ? 'One guest is' : `${bad} guests are`} angry: “I said zero!” Zero and silence were treated as the same.` : said.includes('0') ? 'All are content. Zero stayed zero, and only silence was filled in.' : 'All are content. But nobody said zero this time, so the waiter was never put to the test.')
  },
})

/** Only what has a label can be added. */
const parcels = story({
  id: 'pl-js-coe-story-parcels',
  title: 'How heavy are they together?',
  blurb: 'The clerk may not open the parcels. The clerk reads the labels.',
  legend: { active: 'asked now', compare: 'cannot answer' },
  inputs: [{ name: 'row', label: 'Labels', type: 'string', default: '200 300 none', hint: '2 to 4 labels: grams from 1 to 999, or none' }],
  random: () => ({ row: Array.from({ length: rint(2, 4) }, () => (rint(0, 3) ? String(rint(1, 9) * 100) : 'none')).join(' ') }),
  plain: [
    ['start', 'parcels lie on the counter'],
    ['label', '“how much?” the label says it: add it'],
    ['none', '“how much?” no label: “a parcel”'],
    ['done', 'read out the sum'],
  ],
  play: (t, v) => {
    const row = typed(v.row, /^([1-9]\d{0,2}|none)( +([1-9]\d{0,2}|none)){1,3}$/i, 'Type 2 to 4 labels: 200 300 none.').toLowerCase().split(/ +/)
    const G = t.grid('g', [row.map((x) => (x === 'none' ? '' : x)), row.map(() => '')], { rowLabels: ['label', 'sum'], colLabels: row.map((_, i) => `${i + 1}`), dense: true })
    t.step('start', `${row.length} parcels. The clerk asks each one the same: “How much?”`)
    let sum: number | null = 0
    row.forEach((x, i) => {
      G.clear()
      const none = x === 'none'
      const lost = sum === null
      sum = none || sum === null ? null : sum + Number(x)
      G.set(1, i, sum ?? '?')
      G.role(1, i, none ? 'compare' : 'active')
      t.step(none ? 'none' : 'label', none ? `Number ${i + 1} has no label. All the clerk can write is “a parcel”, and that cannot be added.` : lost ? `Number ${i + 1} says ${x}. But the sum was lost before, and it stays lost.` : `Number ${i + 1} says ${x} grams. The sum is ${sum} now.`)
    })
    G.clear()
    t.step('done', sum === null ? 'There is no sum. One label more, and there would be one.' : `${sum} grams. Nobody had to open a parcel, because each could answer by itself.`)
  },
})

export const stories: Algorithm[] = [signs, money, sugar, parcels]
