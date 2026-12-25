import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Memory, before any code: a desk in the evening, a cellar, cups in the sink, a shelf of magazines. */

const desk = story({
  id: 'pl-go-gc-story-desk',
  title: 'The desk in the evening',
  blurb: 'The desk is swept every evening. What you need tomorrow has to lie somewhere else.',
  legend: { active: 'where to put it?', write: 'just put there' },
  inputs: [{ name: 'need', label: 'Needed tomorrow 1, not 0 (1 to 4)', type: 'array', default: '0 1 0', maxLen: 4 }],
  random: () => ({ need: Array.from({ length: 4 }, () => rint(0, 1)).join(' ') }),
  plain: [
    ['start', 'a desk, and a store room'],
    ['desk', 'not needed tomorrow: on the desk'],
    ['store', 'needed tomorrow: store room'],
    ['sweep', 'evening: sweep the whole desk'],
    ['done', 'what about the store room?'],
  ],
  play: (t, v) => {
    const a = wholes(v.need, 0, 1, 1, 4)
    const names = ['cup', 'map', 'pen', 'key'].slice(0, a.length)
    const T = t.array('today', names, { label: 'today', index: false, inline: true })
    const D = t.array('desk', [], { label: 'the desk', index: false, inline: true, capacity: a.length })
    const S = t.array('store', [], { label: 'store room', index: false, inline: true, capacity: a.length })
    t.step('start', 'For each thing you ask first: do I need it tomorrow?')
    a.forEach((need, i) => {
      T.clear()
      D.clear()
      S.clear()
      T.role(i, 'active')
      const to = need ? S : D
      to.push(names[i])
      to.role(to.length - 1, 'write')
      t.step(need ? 'store' : 'desk', need ? `The ${names[i]} is needed tomorrow. So it goes into the store room.` : `The ${names[i]} is only for today. It may lie on the desk.`)
    })
    T.clear()
    D.clear()
    S.clear()
    const swept = D.length
    while (D.length) D.remove(0)
    t.step('sweep', swept ? 'Evening. One sweep, and the desk is empty. Nobody looks at the single things.' : 'Evening. The desk is empty already.')
    t.step('done', S.length ? 'What is in the store room stays. Somebody has to go through it later, and that is work.' : 'The store room is empty, too. There is nothing left to tidy: the cheapest day of all.')
  },
})

const cellar = story({
  id: 'pl-go-gc-story-cellar',
  title: 'Tidying the cellar',
  blurb: 'Ask in the house what is still wanted, and mark it. All the rest can go.',
  legend: { active: 'marked now' },
  inputs: [num('owner', 'The box has an owner: 1, or not: 0', 0, 0, 1)],
  random: () => ({ owner: String(rint(0, 1)) }),
  plain: [
    ['start', 'things in a cellar'],
    ['ask', 'ask the house: what is yours?'],
    ['mark', 'mark it, and what belongs to it'],
    ['look', 'what has no mark?'],
    ['clear', 'take that away'],
  ],
  play: (t, v) => {
    const own = whole(v.owner, 0, 1, 'a number')
    const G = t.graph(
      'g',
      [
        { id: 'house', label: 'house', x: 16, y: 10 },
        { id: 'bike', label: 'bike', x: 3, y: 0 },
        { id: 'pump', label: 'pump', x: 0, y: 20 },
        { id: 'box', label: 'box', x: 29, y: 0 },
        { id: 'lid', label: 'lid', x: 32, y: 20 },
      ],
      [{ from: 'house', to: 'bike' }, ...(own ? [{ from: 'house', to: 'box' }] : []), { from: 'bike', to: 'pump' }, { from: 'box', to: 'lid' }, { from: 'lid', to: 'box' }],
      { directed: true },
    )
    t.step('start', 'An arrow means: “I need this”. The bike needs its pump. The box needs its lid, and the lid its box.')
    t.step('ask', own ? 'You ask in the house. They want the bike, and the box.' : 'You ask in the house. They want the bike. Nobody mentions the box.')
    const mark = (id: string, say: string) => {
      G.clear()
      G.role(id, 'active').note(id, '✓')
      t.step('mark', say)
    }
    mark('bike', 'The bike gets a mark.')
    mark('pump', 'The bike needs the pump, so the pump gets a mark, too.')
    if (own) {
      mark('box', 'The box gets a mark.')
      mark('lid', 'The box needs its lid: a mark for the lid. The lid needs the box, which has one already.')
    }
    G.clear()
    if (own) {
      t.step('look', 'Everything has a mark. Nothing goes today.')
      return
    }
    t.step('look', 'Box and lid have no mark. Each needs the other, but nobody needs the two of them.')
    G.nodes = G.nodes.filter((n) => n.id !== 'box' && n.id !== 'lid')
    G.edges = G.edges.filter((e) => e.from !== 'box' && e.from !== 'lid')
    t.step('clear', 'You take both away. What had a mark was not even touched.')
  },
})

const cups = story({
  id: 'pl-go-gc-story-cups',
  title: 'When to wash up?',
  blurb: 'Twelve coffees a day. Wash up after each one, or let some cups come together?',
  legend: { write: 'used' },
  inputs: [num('n', 'Used cups before you wash up', 2, 1, 4)],
  random: () => ({ n: String(rint(1, 4)) }),
  plain: [
    ['start', 'all cups are clean'],
    ['use', 'drink until enough are used'],
    ['wash', 'go to the sink, wash them all'],
    ['done', 'count the walks and the cups'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'cups')
    const C = t.array('sink', [], { label: 'used cups', index: false, inline: true, capacity: n })
    const W = t.array('walks', [0], { label: 'walks to the sink', index: false, inline: true })
    t.step('start', `You drink 12 coffees today, and wash up when ${n} cup${n === 1 ? ' is' : 's are'} used.`)
    for (let r = 1; r <= 2; r++) {
      for (let i = 0; i < n; i++) {
        C.push('cup')
        C.role(i, 'write')
      }
      t.step('use', `${n === 1 ? 'One cup is' : `${n} cups are`} used. That is enough.`)
      while (C.length) C.remove(0)
      C.clear()
      W.set(0, r)
      t.step('wash', `One walk, hot water, and ${n === 1 ? 'it is' : 'all are'} clean.`)
    }
    const walks = 12 / n
    W.set(0, walks)
    t.step('done', `By the evening: ${walks} walks, and never more than ${n} used cup${n === 1 ? '' : 's'}. ${n === 1 ? 'Little room, but many walks.' : n === 4 ? 'Few walks, but you need more cups.' : 'More cups would mean fewer walks.'}`)
  },
})

const magazines = story({
  id: 'pl-go-gc-story-magazines',
  title: 'One photo, a hundred pages',
  blurb: 'Every year you like one photo in a magazine. What do you put on the shelf?',
  legend: { active: 'the photo is in here', write: 'just put there' },
  inputs: [num('cut', 'Cut the photo out? Yes 1, no 0', 0, 0, 1)],
  random: () => ({ cut: String(rint(0, 1)) }),
  plain: [
    ['start', 'an empty shelf'],
    ['buy', 'a magazine with a nice photo'],
    ['keep', 'keep the whole magazine'],
    ['cut', 'cut it out, throw the rest away'],
    ['done', 'how full is the shelf?'],
  ],
  play: (t, v) => {
    const cut = whole(v.cut, 0, 1, 'a number')
    const M = t.array('new', [''], { label: 'this year’s, in pages', index: false, inline: true })
    const S = t.array('shelf', [], { label: 'on the shelf, in pages', index: false, inline: true, capacity: 3 })
    t.step('start', 'You want to keep one photo a year. It is one page.')
    for (let y = 1; y <= 3; y++) {
      S.clear()
      M.set(0, 100)
      M.role(0, 'active')
      t.step('buy', `Year ${y}: 100 pages, and one photo that you like.`)
      M.clear()
      M.set(0, '')
      S.push(cut ? 1 : 100)
      S.role(y - 1, 'write')
      t.step(cut ? 'cut' : 'keep', cut ? 'You cut out the page, and let go of the other 99.' : 'You put it on the shelf. The other 99 pages come along.')
    }
    S.clear()
    t.step('done', cut ? '3 photos, 3 pages. The same photos, and hardly any room.' : '3 photos, 300 pages. Nobody tidies them away, because you hold on to them.')
  },
})

export const stories: Algorithm[] = [desk, cellar, cups, magazines]
