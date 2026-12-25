import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Generators, before any code: a story with a bookmark, prices read aloud, washing up, a tour of a museum. */

const bookmark = story({
  id: 'pl-py-gen-story-bookmark',
  title: 'One page each evening',
  blurb: 'You read, put in a bookmark, and sleep. How do you know where to go on?',
  legend: { active: 'read this evening', dim: 'read before' },
  inputs: [num('e', 'Evenings', 3, 1, 5)],
  random: () => ({ e: String(rint(1, 5)) }),
  plain: [
    ['start', 'the book is closed, page 1 is next'],
    ['read', '“next page, please”: open at the bookmark, read'],
    ['sleep', 'bookmark in, book closed, good night'],
    ['end', 'no page is left: the story is over'],
    ['stop', 'nobody asks any more: the bookmark stays'],
  ],
  play: (t, v) => {
    const e = whole(v.e, 1, 5, 'a number of evenings')
    const n = 4
    const B = t.array('book', [1, 2, 3, 4], { label: 'pages', index: false })
    B.ptr('mark', 0)
    t.step('start', 'Four pages. Nobody has read anything yet.')
    for (let i = 0; i < e; i++) {
      if (i === n) {
        B.clear()
        for (let k = 0; k < n; k++) B.role(k, 'dim')
        t.step('end', '“Next page, please.” There is none. The story is over, and that is an answer too.')
        return
      }
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'dim')
      B.role(i, 'active')
      t.step('read', `Evening ${i + 1}: “Next page, please.” Open at the bookmark and read page ${i + 1}.`)
      B.ptr('mark', i + 1 < n ? i + 1 : null)
      t.step('sleep', i + 1 < n ? `The bookmark goes to page ${i + 2}. Everything else can be forgotten until tomorrow.` : 'That was the last page. There is no place left for the bookmark.')
    }
    B.clear()
    t.step('stop', e < n ? `Nobody asks any more. ${n - e} page${n - e === 1 ? ' was' : 's were'} never read, and that did no harm.` : 'Nobody asks any more. So nobody has noticed yet that the story is over.')
  },
})

const aloud = story({
  id: 'pl-py-gen-story-aloud',
  title: 'Prices read aloud',
  blurb: 'Someone reads, you add up. You write nothing down but the sum.',
  legend: { active: 'heard now' },
  inputs: [{ name: 'a', label: 'Prices (2 to 5 numbers)', type: 'array', default: '20 35 10', maxLen: 5 }],
  random: () => ({ a: Array.from({ length: rint(3, 5) }, () => rint(1, 9) * 5).join(' ') }),
  plain: [
    ['start', 'the sum is 0'],
    ['hear', 'hear a price, add it, forget it'],
    ['sum', 'nothing more comes: say the sum'],
    ['again', '“and the highest one?” Silence.'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 0, 999, 2, 5)
    const E = t.array('ear', [''], { label: 'in your ear', index: false })
    const S = t.array('sum', [0], { label: 'the sum in your head', index: false })
    t.step('start', 'You keep one number in your head. That works for three prices, and for three thousand.')
    let sum = 0
    for (const x of a) {
      sum += x
      E.set(0, x)
      E.role(0, 'active')
      S.set(0, sum)
      t.step('hear', `“${x}.” The sum is ${sum}. The ${x} itself is forgotten.`)
    }
    E.clear()
    E.set(0, '')
    t.step('sum', `Nothing more comes. The sum is ${sum}.`)
    t.step('again', 'Now someone asks for the highest price. You have only the sum. The prices must be read again, or written down the next time.')
  },
})

const washing = story({
  id: 'pl-py-gen-story-washing',
  title: 'Wash, dry, put away',
  blurb: 'Two ways to do the same work. When is the first plate ready?',
  legend: { active: 'in someone’s hands', done: 'finished' },
  inputs: [num('n', 'Plates', 3, 2, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['start', 'all plates are dirty'],
    ['all', 'first way: one step for all plates'],
    ['late', '    only now is the first one ready'],
    ['again', 'second way: begin again'],
    ['one', 'one plate goes through all steps'],
    ['done', 'the first one was ready much earlier'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 4, 'a number of plates')
    const steps = ['wash', 'dry', 'put']
    const cols = Array.from({ length: n }, (_, i) => `plate ${i + 1}`)
    const G = t.grid('work', steps.map(() => cols.map(() => '')), { label: 'the numbers say what was done when', rowLabels: steps, colLabels: cols })
    t.step('start', `${n} dirty plates, and three things to do with each.`, { jobs: 0 })
    let k = 0
    steps.forEach((s, r) => {
      G.clear()
      for (let c = 0; c < n; c++) G.set(r, c, ++k)
      if (r < 2) t.step('all', `${s === 'wash' ? 'Wash' : 'Dry'} all of them. Not one plate is ready.`, { jobs: k })
      else t.step('late', `Put them away. The first plate was ready after ${2 * n + 1} jobs.`, { jobs: 2 * n + 1 })
    })
    for (let r = 0; r < 3; r++) for (let c = 0; c < n; c++) G.set(r, c, '')
    k = 0
    t.step('again', 'The same plates, dirty again. Now three people stand in a row.', { jobs: 0 })
    for (let c = 0; c < n; c++) {
      for (let r = 0; r < 3; r++) G.set(r, c, ++k)
      G.role(2, c, 'done')
      t.step('one', `Plate ${c + 1}: washed, dried, put away. ${c + 1} ${c ? 'are' : 'is'} ready after ${k} jobs.`, { jobs: k })
    }
    t.step('done', `The work is the same, ${3 * n} jobs. But the first plate was ready after 3, not after ${2 * n + 1}. If you need only one, you can stop there.`, { jobs: k })
  },
})

const museum = story({
  id: 'pl-py-gen-story-museum',
  title: '“Please take over”',
  blurb: 'A guide leads you through three rooms. The second room has a guide of its own.',
  legend: { active: 'speaks now' },
  inputs: [num('n', 'Pictures in room 2', 2, 0, 3)],
  random: () => ({ n: String(rint(0, 3)) }),
  plain: [
    ['one', 'your guide shows room 1'],
    ['hand', '“please take over”'],
    ['inner', '    the colleague shows one picture after the other'],
    ['back', 'no picture is left: your guide goes on'],
    ['three', 'your guide shows room 3'],
    ['done', 'for you it was one tour'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 3, 'a number of pictures')
    const W = t.array('who', ['guide', 'colleague'], { label: 'who speaks', index: false })
    const S = t.array('seen', [], { label: 'what you have seen', index: false, capacity: n + 2 })
    W.role(0, 'active')
    S.push('sun')
    t.step('one', 'Room 1 has one picture, “sun”. Your guide shows it.')
    W.clear().role(1, 'active')
    t.step('hand', 'Room 2. Your guide says “please take over”, and waits at the door.')
    ;['sea', 'hill', 'tree'].slice(0, n).forEach((x) => {
      S.push(x)
      t.step('inner', `The colleague shows you “${x}”. You hear it directly, not through your guide.`)
    })
    W.clear().role(0, 'active')
    t.step('back', n ? 'The colleague has nothing more to show. Your guide goes on, exactly where the tour had stopped.' : 'Room 2 is empty, so the colleague is finished at once. Your guide goes on.')
    S.push('moon')
    t.step('three', 'Room 3: your guide shows “moon”.')
    W.clear()
    t.step('done', `${n + 2} pictures, in one row. You never had to know that there were two guides.`)
  },
})

export const stories: Algorithm[] = [bookmark, aloud, washing, museum]
