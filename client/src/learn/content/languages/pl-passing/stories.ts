import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Copies and references, before any code: the everyday problem of each page,
 * played out, with plain words beside it. A text behaves in three ways, so
 * the last page has three stories: for C, for C++ and for the others.
 */

/** Values: the note and the tag. */
const tag = story({
  id: 'pl-pass-story-tag',
  title: 'The tag and the note',
  blurb: 'You may write on your note whatever you like. The tag in the shop does not know.',
  legend: { write: 'just written', active: 'what counts in the shop' },
  inputs: [num('price', 'Price on the tag', 80, 2, 500)],
  random: () => ({ price: String(rint(2, 50) * 10) }),
  plain: [
    ['tag', 'the shop has a tag with the price'],
    ['copy', 'copy the number onto a note'],
    ['change', 'change the number on the note'],
    ['ask', 'the shop looks at the tag: nothing has changed'],
    ['store', 'to change it, the shop writes the new number on the tag'],
  ],
  play: (t, v) => {
    const price = whole(v.price, 2, 500, 'a price')
    const half = Math.floor(price / 2)
    const T = t.array('tag', [price], { label: 'tag in the shop', index: false })
    t.step('tag', `The tag says ${price}.`)
    const N = t.array('note', [price], { label: 'your note', index: false })
    N.role(0, 'write')
    t.step('copy', `You write ${price} on a note. Now the number exists twice.`)
    N.set(0, half)
    t.step('change', `You cross it out and write ${half}, half of it. Only the note has changed.`)
    N.clear()
    T.role(0, 'active')
    t.ask({ q: 'What does the shop ask for now?', answer: String(price), wrong: [half, price - half === half ? price + half : price - half].map(String) })
    t.step('ask', `The shop looks at its tag: ${price}. Your note was never seen here.`)
    T.set(0, half)
    T.clear()
    T.role(0, 'write')
    t.step('store', `If the shop agrees, it writes ${half} on the tag **itself**. Only that line changes the price.`)
  },
})

/** References: two cars, two places and the road. */
const cars = story({
  id: 'pl-pass-story-cars',
  title: 'Swapping two cars',
  blurb: 'Two places are not enough. One car has to wait on the road.',
  legend: { active: 'moves now', compare: 'in the way', done: 'right' },
  inputs: [num('a', 'Number of the car in place A', 12, 1, 99), num('b', 'Number of the car in place B', 47, 1, 99)],
  random: () => ({ a: String(rint(1, 49)), b: String(rint(50, 99)) }),
  plain: [
    ['start', 'each car stands in the other one’s place'],
    ['stuck', 'straight in? no, the place is taken'],
    ['out', 'the first car waits on the road'],
    ['move', 'the second car takes the free place'],
    ['in', 'the waiting car takes the other one'],
    ['done', 'three moves, and both stand right'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 99, 'a number')
    const b = whole(v.b, 1, 99, 'a number')
    const G = t.grid('places', [[a, b, '']], { label: 'places', rowLabels: ['car'], colLabels: ['place A', 'place B', 'the road'] })
    t.step('start', `Car ${a} stands in place A and belongs in B. Car ${b} stands in B and belongs in A.`)
    G.role(0, 0, 'compare')
    t.step('stuck', `Can car ${b} drive straight into place A? No: car ${a} would be crushed.`)
    G.clear()
    G.set(0, 0, '')
    G.set(0, 2, a)
    G.role(0, 2, 'active')
    t.step('out', `So car ${a} drives out first and waits on the road. Place A is free.`)
    G.clear()
    G.set(0, 1, '')
    G.set(0, 0, b)
    G.role(0, 0, 'active')
    t.step('move', `Car ${b} drives into place A. Now place B is free.`)
    G.clear()
    G.set(0, 2, '')
    G.set(0, 1, a)
    G.role(0, 1, 'active').role(0, 0, 'done')
    t.step('in', `Car ${a} comes back from the road into place B.`)
    G.clear()
    G.role(0, 0, 'done').role(0, 1, 'done')
    t.step('done', 'Done, in three moves. The helper had to be at the places themselves. Photos of the cars would not have helped.')
  },
})

/** Sharing: one list on two phones, then a copy on paper. */
const list = story({
  id: 'pl-pass-story-list',
  title: 'One list, two phones',
  blurb: 'Two people look at one list. A copy on paper is a list of its own.',
  legend: { active: 'changed now', done: 'has it' },
  inputs: [num('at', 'Which item is struck out first?', 1, 1, 4)],
  random: () => ({ at: String(rint(1, 4)) }),
  plain: [
    ['shared', 'one list, and two phones show it'],
    ['change', 'one of you strikes something out'],
    ['both', '    both phones show it: there is only one list'],
    ['paper', 'someone copies the list onto paper'],
    ['alone', '    a change on the paper stays on the paper'],
    ['done', 'before you change something: is it the list, or a copy?'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 1, 4, 'an item') - 1
    const items = ['milk', 'rice', 'soap', 'eggs']
    const L = t.array('list', items, { label: 'the list, online', index: false })
    const S = t.grid('phones', [[items.length], [items.length]], { label: 'who sees how many items?', rowLabels: ['your phone', 'other phone'], colLabels: ['items'] })
    t.step('shared', 'There is one list. Both phones only show it, neither has a list of its own.')
    const gone = items[at]
    L.set(at, '–')
    L.role(at, 'active')
    t.step('change', `On the other phone somebody strikes out the ${gone}.`)
    S.set(0, 0, 3)
    S.set(1, 0, 3)
    S.role(0, 0, 'done').role(1, 0, 'done')
    t.step('both', `Your phone shows 3 items too. Nobody sent you anything: it is the same list.`)
    L.clear()
    S.clear()
    const left = items.filter((_, i) => i !== at)
    const P = t.array('paper', left, { label: 'a copy on paper', index: false })
    t.step('paper', 'Now somebody copies the list onto paper. From now on there are two lists.')
    P.set(0, '–')
    P.role(0, 'active')
    t.step('alone', `The ${left[0]} is struck out on the paper. Both phones still show 3 items.`)
    P.clear()
    t.step('done', 'The same action, and two outcomes. What decides is whether you hold the list or a copy.')
  },
})

/** Read only: notes that are lent, and a copy to sort. */
const notes = story({
  id: 'pl-pass-story-notes',
  title: 'Lending your notes',
  blurb: 'Whoever only reads needs no copy. Whoever wants another order makes one first.',
  legend: { window: 'read', write: 'put in order', active: 'the copy' },
  inputs: [{ name: 'pages', label: 'Pages, in your own order (2 to 5 numbers)', type: 'array', default: '7 3 9 4', maxLen: 5 }],
  random: () => ({ pages: Array.from({ length: rint(3, 5) }, () => rint(1, 40)).join(' ') }),
  plain: [
    ['yours', 'your notes lie there in your own order'],
    ['read', 'a friend reads them: nothing changes'],
    ['want', 'the friend would like them sorted'],
    ['copy', '    so the friend makes a copy first'],
    ['sort', '    and sorts the copy'],
    ['back', 'your notes: still in your order'],
  ],
  play: (t, v) => {
    const pages = wholes(v.pages, 0, 99, 2, 5)
    const Y = t.array('yours', pages, { label: 'your notes', index: false })
    t.step('yours', 'These are your page numbers, in the order in which you learn them.')
    pages.forEach((_, i) => Y.role(i, 'window'))
    t.step('read', 'A friend looks through all of them, at your table. Nothing was copied and nothing has changed.')
    Y.clear()
    t.step('want', 'The friend wants them from the smallest to the largest. Doing that to your pages would ruin your order.')
    const C = t.array('copy', pages, { label: 'the friend’s copy', index: false })
    t.step('copy', 'So the friend copies them first. That is work, but now it is needed.')
    const sorted = [...pages].sort((a, b) => a - b)
    sorted.forEach((x, i) => C.set(i, x))
    C.role(0, 'active')
    t.step('sort', `The copy is sorted. The smallest page, ${sorted[0]}, comes first.`)
    C.clear()
    t.step('back', `Your notes still begin with ${pages[0]}. Whoever changed something did it on a copy.`)
  },
})

const word = (v: unknown, most: number) => {
  const s = String(v ?? '').trim()
  if (!/^\p{L}+$/u.test(s) || s.length > most) throw new Error(`Use 1 to ${most} letters.`)
  return s
}

/** Texts that never change: a printed badge. */
const badge = story({
  id: 'pl-pass-story-badge',
  title: 'One more letter on a badge',
  blurb: 'A printed badge can’t be changed. A new one is printed, and the old one still exists.',
  legend: { write: 'the new letter', dim: 'old' },
  inputs: [{ name: 'name', label: 'Name on the badge (up to 6 letters)', type: 'string', default: 'Ash' }],
  random: () => ({ name: ['Ash', 'Rit', 'Min', 'Nish'][rint(0, 3)] }),
  plain: [
    ['old', 'the badge is printed: these letters are fixed'],
    ['print', 'print a new badge: the old letters first'],
    ['add', '    then the new letter'],
    ['wait', 'the old badge is still on the jacket'],
    ['swap', 'only now: put the new one on the jacket'],
  ],
  play: (t, v) => {
    const name = word(v.name, 6)
    const O = t.array('jacket', name.split(''), { label: 'on the jacket', index: false })
    t.step('old', `The badge says “${name}”. It should say “${name}a”, but nothing can be added to plastic.`)
    const N = t.array('new', name.split(''), { label: 'from the printer', index: false, capacity: name.length + 1 })
    t.step('print', `A new badge is printed. First the ${name.length === 1 ? 'letter' : `${name.length} letters`} of the old one.`)
    N.push('a')
    N.role(name.length, 'write')
    t.step('add', `Then the new letter. “${name}a” is ready.`)
    N.clear()
    t.step('wait', `But on the jacket it still says “${name}”. A new badge in the printer helps nobody.`)
    t.drop(N)
    O.push('a')
    t.step('swap', `Take the old one off and put the new one on. Now everyone reads “${name}a”.`)
  },
})

/** C: a text is a board with slots, and everybody writes on the same one. */
const board = story({
  id: 'pl-pass-story-board',
  title: 'A board with eight slots',
  blurb: 'Everyone changes the same board. The last sign shows where the text ends, and it needs a slot too.',
  legend: { active: 'just put in', pick: 'the end sign', removed: 'no slot left' },
  inputs: [{ name: 'text', label: 'Text on the board (up to 7 letters)', type: 'string', default: 'SALE' }, num('marks', 'Exclamation marks to add', 1, 1, 4)],
  random: () => ({ text: ['SALE', 'OPEN', 'TEA', 'WELCOME'][rint(0, 3)], marks: String(rint(1, 3)) }),
  plain: [
    ['start', 'the text, then a sign that says: ends here'],
    ['add', 'put the next letter where the end sign is'],
    ['end', '    and the end sign one slot further'],
    ['full', '    no slot left for it: stop'],
    ['done', 'whoever looks at the board sees it'],
  ],
  play: (t, v) => {
    const text = word(v.text, 7)
    const marks = whole(v.marks, 1, 4, 'a number of marks')
    const cells = Array.from({ length: 8 }, (_, i) => text[i] ?? (i === text.length ? '■' : ''))
    const B = t.array('board', cells, { label: 'the board in the shop' })
    let end = text.length
    B.role(end, 'pick')
    t.step('start', `“${text}” takes ${text.length} of 8 slots. The black sign behind it says where the text ends.`)
    for (let k = 0; k < marks; k++) {
      if (end + 1 > 7) {
        B.clear()
        B.role(end, 'removed')
        t.step('full', 'One more letter would push the end sign off the board. There is no slot for it, so stop here.')
        return
      }
      B.clear()
      B.set(end, '!')
      B.role(end, 'active')
      t.step('add', 'The ! goes where the end sign was.')
      end++
      B.set(end, '■')
      B.clear()
      B.role(end, 'pick')
      t.step('end', `The end sign moves to slot ${end}.`)
    }
    B.clear()
    t.step('done', `There is only this one board. So the owner of the shop reads “${text}${'!'.repeat(marks)}” as well.`)
  },
})

/** C++: a string is copied, letter by letter. */
const letter = story({
  id: 'pl-pass-story-letter',
  title: 'Signing a photocopy',
  blurb: 'What is written on the copy stays there. To sign the letter, somebody needs the letter itself.',
  legend: { write: 'just written' },
  inputs: [{ name: 'text', label: 'Last word of the letter (up to 6 letters)', type: 'string', default: 'Bye' }],
  random: () => ({ text: ['Bye', 'Thanks', 'Yours', 'Love'][rint(0, 3)] }),
  plain: [
    ['letter', 'your letter lies on your desk'],
    ['copy', 'a photocopy goes to a colleague'],
    ['sign', '    the colleague signs it'],
    ['desk', 'your letter: no signature'],
    ['self', 'so hand over the letter itself, and it gets signed'],
  ],
  play: (t, v) => {
    const text = word(v.text, 6)
    const L = t.array('letter', [text], { label: 'your letter', index: false, capacity: 2 })
    t.step('letter', `Your letter ends with “${text}”. A signature is missing.`)
    const C = t.array('copy', [text], { label: 'the photocopy', index: false, capacity: 2 })
    t.step('copy', 'The colleague gets a photocopy. Every word is on it, but it is another sheet.')
    C.push('Asha')
    C.role(1, 'write')
    t.step('sign', 'The colleague signs the sheet in their hand: the photocopy.')
    C.clear()
    t.step('desk', `Your letter still ends with “${text}”. Nobody has written on it.`)
    t.drop(C)
    L.push('Asha')
    L.role(1, 'write')
    t.step('self', 'This time you hand over the letter itself. Now the signature is where you want it.')
  },
})

export const stories: Algorithm[] = [tag, cars, list, notes, badge, board, letter]
