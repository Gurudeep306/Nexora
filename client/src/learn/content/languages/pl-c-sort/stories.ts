import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Sorting and searching in C, before any code: the everyday problem, played out. */

/** functions: one walk past the plants, two notes. */
const garden = story({
  id: 'pl-c-srt-story-garden',
  title: 'The same walk, another note',
  blurb: 'The gardener’s walk never changes. Only the note in the hand does.',
  legend: { active: 'standing here', found: 'does the task here', dim: 'nothing to do' },
  inputs: [{ name: 'cm', label: 'Plants, height in cm (2 to 5 numbers)', type: 'array', default: '15 60 40', maxLen: 5 }],
  random: () => ({ cm: rarr(rint(3, 4), 5, 90).join(' ') }),
  plain: [
    ['note', 'take today’s note'],
    ['yes', 'next plant: the note says yes, do it'],
    ['no', 'next plant: the note says no, walk on'],
    ['done', 'two notes, one walk'],
  ],
  play: (t, v) => {
    const cm = wholes(v.cm, 1, 99, 2, 5)
    const N = t.array('note', [''], { label: 'the note in the hand', index: false })
    const P = t.array('plants', cm, { label: 'the plants, in cm', index: false })
    const days: [string, string, (x: number) => boolean][] = [
      ['cut if over 50', 'Cut it', (x) => x > 50],
      ['water if under 30', 'Water it', (x) => x < 30],
    ]
    days.forEach(([note, act, test], d) => {
      P.clear()
      N.set(0, note)
      N.role(0, 'write')
      t.step('note', d ? `The next day the note says “${note}”. The path past the plants is the old one.` : `Today’s note says “${note}”. The gardener did not know that yesterday.`)
      N.clear()
      const was: boolean[] = []
      cm.forEach((x, i) => {
        P.clear()
        was.forEach((y, k) => P.role(k, y ? 'done' : 'dim'))
        const yes = test(x)
        P.role(i, yes ? 'found' : 'active')
        t.step(yes ? 'yes' : 'no', yes ? `${x} cm. The note says yes. ${act}, and walk on.` : `${x} cm. The note says no. Walk on.`)
        was.push(yes)
      })
    })
    P.clear()
    t.step('done', 'Nobody had to teach a new walk for a new task. A new note was enough.')
  },
})

/** compare: two children, back to back, asked both ways round. */
const backs = story({
  id: 'pl-c-srt-story-backs',
  title: 'Back to back',
  blurb: 'One question about two children. That is all anybody has to answer.',
  legend: { compare: 'back to back', active: 'the answer' },
  inputs: [num('a', 'Asha, in cm', 140, 100, 190), num('b', 'Ravi, in cm', 150, 100, 190)],
  random: () => {
    const a = rint(120, 160)
    return { a: String(a), b: String(a + rint(-1, 1) * rint(3, 15)) }
  },
  plain: [
    ['stand', 'two children, back to back'],
    ['say', 'say how the left one stands to the right'],
    ['turn', 'change places, and ask again'],
    ['done', 'compare the two answers'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 100, 190, 'a height')
    const b = whole(v.b, 100, 190, 'a height')
    const say = (x: number, y: number) => (x < y ? 'shorter' : x > y ? 'taller' : 'the same')
    const P = t.array('pair', [`Asha ${a}`, `Ravi ${b}`], { label: 'left and right, in cm', index: false })
    const R = t.array('answer', [''], { label: 'the left one is …', index: false })
    P.role(0, 'compare').role(1, 'compare')
    t.step('stand', 'Two children, back to back. You need not know how tall they are, only who is taller.')
    R.set(0, say(a, b))
    R.role(0, 'active')
    t.step('say', `The left one is ${say(a, b)}. Three answers are possible, and no fourth one.`)
    P.swap(0, 1)
    R.clear()
    R.set(0, '')
    t.step('turn', 'Now they change places. Same children, same question.')
    R.set(0, say(b, a))
    R.role(0, 'active')
    t.step('say', `The left one is ${say(b, a)}.`)
    P.clear()
    R.clear()
    t.step('done', a === b ? 'The same both times. For two equal children, the order does not matter.' : 'The opposite answer, as it has to be. If both said “shorter”, nobody could line up the class.')
  },
})

/** qsort: an office that can't read the forms. */
const office = story({
  id: 'pl-c-srt-story-office',
  title: 'The office that can’t read your forms',
  blurb: 'They know how to sort. You know what is written on the forms.',
  legend: { compare: 'asked about', active: 'changed places', done: 'in order' },
  inputs: [{ name: 'day', label: 'Day written on each form (2 to 4 numbers)', type: 'array', default: '20 8 14', maxLen: 4 }],
  random: () => ({ day: rarr(3, 1, 30).join(' ') }),
  plain: [
    ['start', 'hand over the pile, and say how many'],
    ['ask', '“Of these two, which goes first?”'],
    ['stay', '    you say: as they lie. They leave them'],
    ['swap', '    you say: the other one. They swap'],
    ['done', 'no question left: the pile is sorted'],
  ],
  play: (t, v) => {
    const day = wholes(v.day, 1, 31, 2, 4)
    const O = t.array('office', day.map((_, i) => `form ${'ABCD'[i]}`), { label: 'what the office sees', index: false })
    const Y = t.array('you', day, { label: 'what you read: the day', index: false })
    let asked = 0
    t.step('start', `${day.length} forms in a language nobody in the office can read. They can still sort them.`, { questions: 0 })
    for (let i = 1; i < day.length; i++)
      for (let j = i; j > 0; j--) {
        O.clear().role(j - 1, 'compare').role(j, 'compare')
        Y.clear()
        t.step('ask', `“${O.get(j - 1)} or ${O.get(j)}, which goes first?”`, { questions: ++asked })
        const [x, y] = [Number(Y.get(j - 1)), Number(Y.get(j))]
        if (x <= y) {
          t.step('stay', x === y ? `Both say day ${x}, so it makes no difference. They stay as they lie.` : `You read ${x} and ${y}. “As they lie.”`, { questions: asked })
          break
        }
        O.clear()
        O.swap(j - 1, j)
        Y.swap(j - 1, j)
        O.role(j - 1, 'active')
        Y.role(j - 1, 'active')
        t.step('swap', `You read ${x} and ${y}. “The other one first.” They swap the two forms.`, { questions: asked })
      }
    O.clear()
    Y.clear()
    for (let k = 0; k < day.length; k++) O.role(k, 'done')
    t.step('done', `Sorted after ${asked === 1 ? 'one question' : `${asked} questions`}. The office never learned what a day is.`, { questions: asked })
  },
})

const BOOK = ['ant', 'cup', 'fan', 'hen', 'lid', 'pen', 'tub']
/** search: a dictionary, opened in the middle. */
const book = story({
  id: 'pl-c-srt-story-book',
  title: 'A word in the dictionary',
  blurb: 'Open the book in the middle. One look, and half of it is out.',
  legend: { compare: 'the page you opened', dim: 'can’t be here', found: 'found' },
  inputs: [{ name: 'w', label: 'Look for', type: 'string', default: 'lid', hint: `${BOOK.join(', ')}, or another word` }],
  random: () => ({ w: ['ant', 'fan', 'lid', 'tub', 'dog', 'sun'][rint(0, 5)] }),
  plain: [
    ['start', 'the words stand in order'],
    ['open', 'open what is left in the middle'],
    ['left', '    your word comes before: right half out'],
    ['right', '    your word comes after: left half out'],
    ['found', '    this is the word'],
    ['none', 'no page left: it is not in the book'],
  ],
  play: (t, v) => {
    const w = String(v.w ?? '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 8) || 'lid'
    const B = t.array('book', BOOK, { label: 'the book, page by page', index: false })
    let [lo, hi, looks] = [0, BOOK.length, 0]
    const paint = () => {
      B.clear()
      BOOK.forEach((_, k) => (k < lo || k >= hi) && B.role(k, 'dim'))
    }
    t.step('start', `Where is “${w}”? The words are in order, so no page has to be guessed.`, { looks })
    while (lo < hi) {
      const m = (lo + hi) >> 1
      paint()
      B.role(m, 'compare')
      t.step('open', `Open in the middle: “${BOOK[m]}”.`, { looks: ++looks })
      if (BOOK[m] === w) {
        paint()
        B.role(m, 'found')
        t.step('found', `Found, after ${looks === 1 ? 'one look' : `${looks} looks`}. Page by page it would have been ${m + 1}.`, { looks })
        return
      }
      const before = w < BOOK[m]
      if (before) hi = m
      else lo = m + 1
      paint()
      t.step(before ? 'left' : 'right', `“${w}” comes ${before ? 'before' : 'after'} “${BOOK[m]}”. So this page is out, and everything ${before ? 'behind' : 'in front of'} it too.`, { looks })
    }
    t.step('none', `No page is left. ${looks} looks were enough to be sure that “${w}” is not in the book.`, { looks })
  },
})

export const stories: Algorithm[] = [garden, backs, office, book]
