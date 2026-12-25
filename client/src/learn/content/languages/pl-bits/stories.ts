import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Bits, before any code: the everyday problem of each page, played out. One
 * picture for every language, with the method in plain words beside it.
 */

const WORTH = [16, 8, 4, 2, 1]
const fingers = story({
  id: 'pl-bit-story-fingers',
  title: 'Counting past five on one hand',
  blurb: 'Each finger is worth twice its neighbour. Count up by one, and watch which fingers move.',
  legend: { found: 'up', active: 'up since this step', dim: 'folded in this step' },
  inputs: [num('upto', 'Count up to', 6, 1, 12)],
  random: () => ({ upto: String(rint(3, 9)) }),
  plain: [
    ['start', 'all fingers down: that is 0'],
    ['one', 'one more, and the 1 is down: put it up'],
    ['carry', 'one more, and it is up: fold it, try the next'],
    ['done', 'add what the raised fingers are worth'],
  ],
  play: (t, v) => {
    const upto = whole(v.upto, 1, 12, 'a number')
    const G = t.grid('hand', [WORTH, WORTH.map(() => '')], { rowLabels: ['worth', 'finger'] })
    const up = (n: number, i: number) => Math.floor(n / WORTH[i]) % 2 === 1
    t.step('start', 'Five fingers, all down. The count is 0.', { count: 0 })
    for (let n = 1; n <= upto; n++) {
      G.clear()
      WORTH.forEach((_, i) => {
        const now = up(n, i)
        const was = up(n - 1, i)
        G.set(1, i, now ? 'up' : '')
        if (now) G.role(1, i, was ? 'found' : 'active')
        else if (was) G.role(1, i, 'dim')
      })
      const raised = WORTH.filter((_, i) => up(n, i))
      const sum = raised.length > 1 ? `${raised.join(' + ')} is ${n}` : `only the ${n} is up`
      t.step(n % 2 ? 'one' : 'carry', n % 2 ? `The finger worth 1 is free. Put it up: ${sum}.` : `The 1 is up already. Fold it, and carry on to the next that is down: ${sum}.`, { count: n })
    }
    G.clear()
    WORTH.forEach((_, i) => up(upto, i) && G.role(0, i, 'found').role(1, i, 'found'))
    t.step('done', `${WORTH.filter((_, i) => up(upto, i)).join(' + ')} = ${upto}. With all five up you reach 31, and every number has its own hand.`, { count: upto })
  },
})

const storm = story({
  id: 'pl-bit-story-storm',
  title: 'Which lamps changed in the storm?',
  blurb: 'Two rows of notes, one from before and one from after. Hold them under each other.',
  legend: { active: 'being compared', found: 'changed' },
  inputs: [{ name: 'hit', label: 'Lamps the storm switched (up to 6 numbers, 1 to 6)', type: 'array', default: '2 5', maxLen: 6 }],
  random: () => ({ hit: [...new Set([rint(1, 6), rint(1, 6), rint(1, 6)])].join(' ') }),
  plain: [
    ['start', 'one row from before, one from after'],
    ['same', 'the two agree: leave the place empty'],
    ['differ', 'the two differ: mark it'],
    ['done', 'the marks are the answer'],
  ],
  play: (t, v) => {
    const hit = wholes(v.hit, 1, 6, 1, 6)
    const before = [true, true, false, false, true, false]
    const after = before.map((x, i) => (hit.includes(i + 1) ? !x : x))
    const say = (x: boolean) => (x ? 'on' : 'off')
    const G = t.grid('lamps', [before.map(say), after.map(say), before.map(() => '')], { rowLabels: ['before', 'after', 'changed'], dense: true })
    t.step('start', 'Six lamps. You wrote down which were on, and wrote them down again after the storm.')
    before.forEach((x, i) => {
      G.keep('found').role(0, i, 'active').role(1, i, 'active')
      if (x === after[i]) t.step('same', `Lamp ${i + 1}: ${say(x)} and ${say(x)}. Nothing changed here.`)
      else {
        G.set(2, i, '!')
        G.role(2, i, 'found')
        t.step('differ', `Lamp ${i + 1}: ${say(x)}, then ${say(after[i])}. They differ, so mark it.`)
      }
    })
    G.keep('found')
    const n = after.filter((x, i) => x !== before[i]).length
    t.step('done', `${n} lamp${n === 1 ? '' : 's'} changed. No place needed its neighbour, so all six could be compared at the same moment.`)
  },
})

const slide = story({
  id: 'pl-bit-story-slide',
  title: 'A zero behind the number',
  blurb: 'Nobody multiplies here. The digits only move to other places.',
  legend: { active: 'a digit that moved', write: 'a new 0', removed: 'falls off' },
  inputs: [num('n', 'Your number', 35, 1, 99), num('times', 'Zeros to add', 2, 1, 2)],
  random: () => ({ n: String(rint(1, 99)), times: String(rint(1, 2)) }),
  plain: [
    ['start', 'write the number at the right end'],
    ['left', 'move every digit one place, and add a 0'],
    ['right', 'now cut the last digit off'],
    ['done', 'cut a digit that is not 0, and it is lost'],
  ],
  play: (t, v) => {
    let n = whole(v.n, 1, 99, 'a number')
    const times = whole(v.times, 1, 2, 'a number of zeros')
    const G = t.grid('places', [Array(4).fill('')], { colLabels: ['1000', '100', '10', '1'], label: 'what each place is worth' })
    const put = (role: 'active' | null) => {
      const d = [...String(n).padStart(4, ' ')]
      G.clear()
      d.forEach((x, i) => {
        G.set(0, i, x.trim())
        if (role && x.trim()) G.role(0, i, role)
      })
    }
    put(null)
    t.step('start', `Here is ${n}. The last digit counts ones, the one before it tens.`, { number: n })
    for (let k = 0; k < times; k++) {
      n *= 10
      put('active')
      G.role(0, 3, 'write')
      t.step('left', `Every digit moves one place to the left, and a 0 fills the gap: ${n}. Ten times as much.`, { number: n })
    }
    n /= 10
    put('active')
    t.step('right', `Cut the last 0 off, and everything moves back: ${n}. A tenth, and nothing was lost.`, { number: n })
    while (n % 10 === 0) n /= 10
    const last = n % 10
    put(null)
    G.role(0, 3, 'removed')
    t.step('done', `But cut the last digit off ${n}, and the ${last} falls away: ${Math.floor(n / 10)} is left. No 0 behind it brings the ${last} back.`, { number: n })
  },
})

const ROOMS = ['hall', 'bath', 'kitchen', 'bedroom', 'porch']
const cover = story({
  id: 'pl-bit-story-cover',
  title: 'One switch in the dark',
  blurb: 'A strip of card lies over the switches. It has one hole, so the finger can’t hit the wrong one.',
  legend: { found: 'the hole', write: 'just switched', dim: 'covered' },
  inputs: [num('at', 'Switch off number', 3, 1, 5)],
  random: () => ({ at: String(rint(1, 5)) }),
  plain: [
    ['start', 'five switches in a row, some are on'],
    ['cut', 'cut one hole into the card'],
    ['lay', 'lay it over: only one switch shows'],
    ['off', 'press through the hole: off'],
    ['again', 'press “off” once more'],
    ['done', 'take the card away'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 1, 5, 'a switch') - 1
    const on = [true, false, true, true, false]
    const was = on[at]
    const G = t.grid('row', ROOMS.map((r, i) => [r, on[i] ? 'on' : 'off', '']), { colLabels: ['room', 'lamp', 'card'] })
    t.step('start', `You want the ${ROOMS[at]} lamp off, and nobody else may notice.`)
    ROOMS.forEach((_, i) => (G.set(i, 2, i === at ? 'hole' : 'cover'), G.role(i, 2, i === at ? 'found' : 'dim')))
    t.step('cut', `The card gets one hole, at the ${ROOMS[at]}. Making it needs no look at the lamps.`)
    ROOMS.forEach((_, i) => i !== at && G.role(i, 0, 'dim').role(i, 1, 'dim'))
    t.step('lay', 'Lay it on. Four switches are covered, so four lamps are safe.')
    on[at] = false
    G.set(at, 1, 'off')
    G.role(at, 1, 'write')
    t.step('off', was ? `Off. The ${ROOMS[at]} is dark now.` : `It was off already, and “off” leaves it off.`)
    t.step('again', 'Do it again, and still nothing goes wrong. “Off” is not the same as “the other way round”.')
    G.clear()
    ROOMS.forEach((_, i) => G.set(i, 2, ''))
    t.step('done', 'The other four are as they were. The card can be used for every row of five.')
  },
})

const two = (n: number) => String(n).padStart(2, '0')
const label = story({
  id: 'pl-bit-story-label',
  title: 'Three amounts on one label',
  blurb: 'A paint shop writes red, green and blue on one tin, two digits each, with nothing in between.',
  legend: { write: 'just written', active: 'still there', found: 'the amount you want' },
  inputs: [num('red', 'Red', 40, 0, 99), num('green', 'Green', 7, 0, 99), num('blue', 'Blue', 25, 0, 99)],
  random: () => ({ red: String(rint(0, 99)), green: String(rint(0, 99)), blue: String(rint(0, 99)) }),
  plain: [
    ['start', 'six squares: two for each colour'],
    ['put', 'write a colour into its own two'],
    ['slide', 'want green? slide blue off the end'],
    ['keep', 'keep only the last two squares'],
    ['done', 'read what is left'],
  ],
  play: (t, v) => {
    const parts = [['red', whole(v.red, 0, 99)], ['green', whole(v.green, 0, 99)], ['blue', whole(v.blue, 0, 99)]] as const
    const L = t.array('label', Array(6).fill(''), { label: 'the label', index: false, dense: true })
    t.step('start', 'No amount is above 99, so two squares are always enough.')
    parts.forEach(([name, n], i) => {
      L.clear()
      ;[...two(n)].forEach((d, k) => (L.set(2 * i + k, d), L.role(2 * i + k, 'write')))
      t.step('put', `${name[0].toUpperCase() + name.slice(1)} is ${n}: write ${two(n)} into its own two squares.${n < 10 ? ' The 0 in front keeps the others in place.' : ''}`)
    })
    const all = parts.map(([, n]) => two(n)).join('')
    L.clear()
    ;[...`  ${all.slice(0, 4)}`].forEach((d, k) => (L.set(k, d.trim()), d.trim() && L.role(k, 'active')))
    t.step('slide', `One number, ${all}, holds all three. To get green, slide it two places: blue falls off.`)
    L.clear()
    for (let k = 0; k < 4; k++) L.set(k, '')
    L.role(4, 'found').role(5, 'found')
    t.step('keep', 'Red still stands in front. Cover everything but the last two squares.')
    t.step('done', `What is left is ${all.slice(2, 4)}: green is ${parts[1][1]}. Slide, then cover.`)
  },
})

export const stories: Algorithm[] = [fingers, storm, slide, cover, label]
