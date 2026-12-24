import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { story } from '../story'

/*
 * DP II: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met the table yet.
 */

/* ───────────── Two ways to turn flaw into lawn ───────────── */

export const dp2TwoEdits: Algorithm = {
  id: 'dp2-two-edits',
  title: 'Two ways to turn flaw into lawn',
  blurb: 'The same change, made with four edits and with two.',
  story: true,
  legend: { swap: 'letter changed', new: 'letter added', removed: 'letter to delete' },
  inputs: [],
  code: {
    pseudo: `
first way: replace letter by letter     // @start,replace
second way: start again from flaw       // @restart
  delete the first letter               // @mark,delete
  add a letter at the end               // @insert
compare the number of edits             // @done`,
  },
  run: () =>
    trace((t) => {
      const A = t.array('word', [...'flaw'], { label: 'the word we are changing' })
      t.array('goal', [...'lawn'], { label: 'the word we want' })
      let edits = 0
      t.step('start', 'We want lawn. First way: fix each letter where it stands.', { edits })
      ;[...'lawn'].forEach((ch, i) => {
        const old = A.get(i)
        A.clear().set(i, ch)
        A.role(i, 'swap')
        edits++
        t.step('replace', `Replace ${old} by ${ch}. That is ${edits} edit${edits > 1 ? 's' : ''}.`, { edits })
      })
      A.clear()
      ;[...'flaw'].forEach((ch, i) => A.set(i, ch))
      edits = 0
      t.step('restart', 'Four edits. Now start again, and notice that law is already inside flaw.', { edits })
      A.role(0, 'removed')
      t.step('mark', 'Only the f is in the way.', { edits })
      A.clear().remove(0)
      edits++
      t.step('delete', 'Delete f. The other three letters slide into place for free.', { edits })
      A.push('n')
      A.role(3, 'new')
      edits++
      t.step('insert', 'Add n at the end. Done with 2 edits.', { edits })
      A.clear()
      t.step('done', 'Two edits, not four. The number we want is the fewest over all ways, so we need a method that considers them all.', { edits })
    }),
}

/* ───────────── The same product, bracketed twice ───────────── */

export const dp2Brackets: Algorithm = {
  id: 'dp2-brackets',
  title: 'The same product, bracketed in two ways',
  blurb: 'Three matrices, one answer, very different amounts of work.',
  story: true,
  legend: { active: 'this multiplication', done: 'finished' },
  inputs: [
    { name: 'p', label: 'A rows', type: 'number', default: '10', min: 1, max: 200 },
    { name: 'q', label: 'B rows', type: 'number', default: '100', min: 1, max: 200 },
    { name: 'r', label: 'C rows', type: 'number', default: '5', min: 1, max: 200 },
    { name: 's', label: 'C columns', type: 'number', default: '50', min: 1, max: 200 },
  ],
  code: {
    pseudo: `
(A · B) · C                                  // @start
  multiply A and B, then the result and C    // @left1,left2
A · (B · C)
  multiply B and C, then A and the result    // @right1,right2
compare the work                             // @done`,
  },
  run: ({ p, q, r, s }) =>
    trace((t) => {
      const [P, Q, R, S] = [p, q, r, s].map(Number)
      const g = t.grid('work', [['', '', ''], ['', '', '']], {
        label: `multiplications needed: A is ${P}×${Q}, B is ${Q}×${R}, C is ${R}×${S}`,
        rowLabels: ['(A·B)·C', 'A·(B·C)'],
        colLabels: ['first', 'second', 'total'],
      })
      t.step('start', 'Multiplying an a × b matrix by a b × c matrix takes a · b · c small multiplications.')
      const l1 = P * Q * R
      const l2 = P * R * S
      const r1 = Q * R * S
      const r2 = P * Q * S
      g.set(0, 0, l1)
      g.role(0, 0, 'active')
      t.step('left1', `A·B first: ${P} · ${Q} · ${R} = ${l1}. The result is a ${P}×${R} matrix.`)
      g.clear().role(0, 0, 'done').set(0, 1, l2)
      g.set(0, 2, l1 + l2)
      g.role(0, 1, 'active')
      t.step('left2', `Then that times C: ${P} · ${R} · ${S} = ${l2}. Total ${l1 + l2}.`)
      g.clear().set(1, 0, r1)
      g.role(1, 0, 'active')
      t.step('right1', `Now B·C first: ${Q} · ${R} · ${S} = ${r1}. The result is a ${Q}×${S} matrix.`)
      g.clear().role(1, 0, 'done').set(1, 1, r2)
      g.set(1, 2, r1 + r2)
      g.role(1, 1, 'active')
      t.step('right2', `Then A times that: ${P} · ${Q} · ${S} = ${r2}. Total ${r1 + r2}.`)
      g.clear().role(0, 2, 'compare').role(1, 2, 'compare')
      const L = l1 + l2
      const T = r1 + r2
      const verdict = L === T ? 'Here both ways cost the same.' : `${L < T ? '(A·B)·C' : 'A·(B·C)'} is cheaper.`
      t.step('done', `The same final matrix, for ${L} or ${T} multiplications. ${verdict} Only the brackets moved.`)
    }),
}

/* ───────────── A trader is always in one of three situations ───────────── */

const DAYS: { price: number; act: 'wait' | 'buy' | 'sell' }[] = [
  { price: 5, act: 'wait' },
  { price: 2, act: 'buy' },
  { price: 4, act: 'wait' },
  { price: 6, act: 'sell' },
  { price: 3, act: 'wait' },
  { price: 1, act: 'buy' },
  { price: 4, act: 'sell' },
]

export const dp2DayStates: Algorithm = {
  id: 'dp2-day-states',
  title: 'Three situations, one per night',
  blurb: 'One trader’s week, as moves between resting, holding a share and having just sold.',
  story: true,
  legend: { active: 'tonight' },
  inputs: [],
  code: {
    pseudo: `
start with no share: rest             // @start
each day follow one arrow
  buy: rest → hold                    // @buy
  sell: hold → sold                   // @sell
  do nothing: hold → hold, rest → rest, sold → rest   // @wait
the profit is what we earned minus what we paid   // @done`,
  },
  run: () =>
    trace((t) => {
      const G = t.graph(
        'states',
        [
          { id: 'rest', x: 10, y: 50 },
          { id: 'hold', x: 55, y: 12 },
          { id: 'sold', x: 90, y: 78 },
        ],
        [
          { from: 'rest', to: 'hold', w: 'buy' },
          { from: 'hold', to: 'sold', w: 'sell' },
          { from: 'sold', to: 'rest', w: 'wait' },
        ],
        { label: 'the only situations, and the moves between them', directed: true },
      )
      const P = t.array('prices', DAYS.map((d) => d.price), { label: 'price each day' })
      let at = 'rest'
      let money = 0
      G.role(at, 'active')
      t.step('start', 'We own nothing, so we are resting. The rule: after a sale, wait one day before buying again.', { money })
      DAYS.forEach((d, i) => {
        const from = at
        if (d.act === 'buy') {
          at = 'hold'
          money -= d.price
        } else if (d.act === 'sell') {
          at = 'sold'
          money += d.price
        } else if (at === 'sold') at = 'rest'
        G.clear().role(at, 'active')
        P.clear().role(i, 'active')
        if (from !== at) G.edgeRole(from, at, 'active')
        const note =
          d.act === 'buy'
            ? `Day ${i + 1}: buy at ${d.price}. Tonight we hold a share.`
            : d.act === 'sell'
              ? `Day ${i + 1}: sell at ${d.price}. Tonight we have just sold.`
              : from === 'sold'
                ? `Day ${i + 1}: the waiting day. Tonight we are free to buy again.`
                : `Day ${i + 1}: do nothing. We stay in "${at}".`
        t.step(d.act, note, { money })
      })
      G.clear()
      P.clear()
      t.step('done', `This week made ${money}. A plan can be anything, but every night it stands in one of these three places.`, { money })
    }),
}

/* ───────────── Two shopping lists ───────────── */

export const dp2TwoLists = story({
  id: 'dp2-two-lists',
  title: 'What do two lists have in common?',
  blurb: 'Two versions of one shopping list. Compare them place by place, then let the lists slide.',
  legend: { active: 'my item', compare: 'the item in the same place', window: 'in both lists' },
  inputs: [],
  plain: [
    ['start', 'two people changed the same list'],
    ['place', 'compare 1st with 1st, 2nd with 2nd …'],
    ['slide', 'leave gaps, so that equal items stand together'],
    ['done', 'count the pairs'],
  ],
  play: (t) => {
    const mine = ['egg', 'jam', 'oil', 'tea']
    const yours = ['nut', 'egg', 'jam', 'tea']
    const g = t.grid('lists', [mine, yours], { label: 'two versions of a list', rowLabels: ['mine', 'yours'], colLabels: ['1', '2', '3', '4'] })
    t.step('start', 'You wrote nut at the top. I added oil. Everything else came from the same old list.', { same: 0 })
    let same = 0
    mine.forEach((m, i) => {
      g.clear().role(0, i, 'active').role(1, i, 'compare')
      if (m === yours[i]) same++
      t.step('place', `Place ${i + 1}: ${m} and ${yours[i]}. ${m === yours[i] ? 'Equal.' : 'Different.'}`, { same })
    })
    t.drop(g)
    const a = ['', 'egg', 'jam', 'oil', 'tea']
    const b = ['nut', 'egg', 'jam', '', 'tea']
    const h = t.grid('apart', [a, b], { label: 'the same lists, with gaps', rowLabels: ['mine', 'yours'], colLabels: ['1', '2', '3', '4', '5'] })
    t.step('slide', `Only ${same} place matched, because nut pushed all the rest down by one. Now leave a gap where one of us has something extra.`, { same: 0 })
    a.forEach((x, i) => x && x === b[i] && h.role(0, i, 'window').role(1, i, 'window'))
    t.step('done', '3 items are common, in the same order: egg, jam, tea. The hard part is to know where the gaps belong.', { same: 3 })
  },
})

/* ───────────── Reading the same letters again ───────────── */

export const dp2ReadAgain = story({
  id: 'dp2-read-again',
  title: 'Reading the same letters again',
  blurb: 'Is each middle part of RACECAR a palindrome? First check every part from scratch, then use the part inside.',
  legend: { window: 'the part we ask about', compare: 'the two letters compared last' },
  inputs: [],
  plain: [
    ['start', 'ask about CEC, ACECA and RACECAR'],
    ['scratch', 'from scratch: compare every pair of the part'],
    ['inside', 'with a note: compare the two ends, then read the note'],
    ['done', 'compare the work'],
  ],
  play: (t) => {
    const w = 'RACECAR'
    const A = t.array('word', [...w], { label: 'the word' })
    let looks = 0
    t.step('start', 'Three questions: is CEC a palindrome? Is ACECA? Is RACECAR?', { comparisons: 0 })
    for (const note of [false, true]) {
      looks = 0
      for (let k = 1; k <= 3; k++) {
        const [i, j] = [3 - k, 3 + k]
        const part = w.slice(i, j + 1)
        looks += note ? 1 : k
        A.clear().range([{ from: i, to: j, role: 'window' }])
        if (note) A.role(i, 'compare').role(j, 'compare')
        const pairs = Array.from({ length: k }, (_, x) => `${w[i + x]}${w[j - x]}`).join(', ')
        t.step(note ? 'inside' : 'scratch', note ? `${part}: the ends ${w[i]} and ${w[j]} match. Is the inside ${w.slice(i + 1, j)} one? ${k === 1 ? 'One letter always is.' : 'Our note says yes.'} 1 comparison.` : `${part} from scratch: compare ${pairs}. ${k} comparison${k > 1 ? 's' : ''}${k > 1 ? `, and ${k - 1} of them ${k > 2 ? 'were' : 'was'} made before` : ''}.`, { comparisons: looks })
      }
    }
    A.clear().range([])
    t.step('done', '6 comparisons from scratch, 3 with notes. In a word of 1,000 letters, a long part would need up to 500 comparisons, or just 1.', { 'from scratch': 6, 'with notes': 3 })
  },
})

/* ───────────── Cutting too early ───────────── */

export const dp2CutEarly = story({
  id: 'dp2-cut-early',
  title: 'Cut as soon as you see a word',
  blurb: 'Read “iamin” with the words i, a, am and in. Cutting at the first word you see can leave letters that nothing fits.',
  legend: { window: 'cut off as a word', active: 'stuck here' },
  inputs: [],
  plain: [
    ['start', 'the spaces are missing'],
    ['cut', 'cut as soon as the letters make a word'],
    ['stuck', 'no word starts here'],
    ['back', 'go back to the last cut and make that word longer'],
    ['done', 'every letter belongs to a word'],
  ],
  play: (t) => {
    const s = 'iamin'
    const words = ['i', 'a', 'am', 'in']
    const A = t.array('text', [...s], { label: 'text' })
    const N = t.array('word', [...s].map(() => ''), { label: 'belongs to word number' })
    const cuts: number[] = [0]
    let tries = 0
    const paint = () => {
      A.clear()
      for (let i = 0; i < s.length; i++) {
        const k = cuts.findIndex((c, x) => x > 0 && i < c)
        N.set(i, k > 0 ? k : '')
        if (k > 0) A.role(i, 'window')
      }
    }
    t.step('start', 'Which words are these? We know i, a, am and in.', { cuts: 0 })
    let from = 1
    for (;;) {
      const at = cuts[cuts.length - 1]
      if (at === s.length) break
      let end = at + from
      while (end <= s.length && !words.includes(s.slice(at, end))) end++
      if (end <= s.length) {
        cuts.push(end)
        tries++
        from = 1
        paint()
        t.step('cut', `“${s.slice(at, end)}” is a word. Cut.`, { cuts: tries })
      } else {
        paint()
        A.role(at, 'active')
        if (from === 1) t.step('stuck', `Now “${s.slice(at)}” is left, and no word fits here. An earlier cut was wrong.`, { cuts: tries })
        const gone = cuts.pop() ?? 0
        const prev = cuts[cuts.length - 1]
        from = gone - prev + 1
        paint()
        t.step('back', `Take back “${s.slice(prev, gone)}” and look for a longer word from there.`, { cuts: tries })
      }
    }
    paint()
    t.step('done', `${cuts.slice(1).map((c, i) => s.slice(cuts[i], c)).join(' ')}. It took ${tries} cuts for ${cuts.length - 1} words. A cut looked right and still ruined the rest.`, { cuts: tries })
  },
})

/* ───────────── All games from four stones ───────────── */

export const dp2AllGames = story({
  id: 'dp2-all-games',
  title: 'Every game that starts with 4 stones',
  blurb: 'Take 1, 3 or 4 stones. Draw every possible game, then look at which piles come up again.',
  legend: { window: 'the same pile again' },
  inputs: [],
  plain: [
    ['start', 'the number in a circle is how many stones are left'],
    ['grow', 'draw every move from every pile'],
    ['same', 'look for equal piles'],
    ['judge', 'judge each different pile once, from the smallest'],
  ],
  play: (t) => {
    const T = t.tree('games', { label: 'stones left' })
    const nodes: { id: string; left: number }[] = [{ id: T.node(4), left: 4 }]
    T.setRoot(nodes[0].id)
    t.step('start', 'Four stones. Each player takes 1, 3 or 4. Whoever cannot move loses.', { positions: 1 })
    let level = [...nodes]
    for (let d = 1; level.some((x) => x.left); d++) {
      const next: typeof nodes = []
      for (const p of level) [1, 3, 4].filter((m) => m <= p.left).forEach((m, i) => {
        const k = { id: T.node(p.left - m), left: p.left - m }
        T.setChild(p.id, i, k.id)
        next.push(k)
      })
      nodes.push(...next)
      level = next
      t.step('grow', `After ${d} move${d > 1 ? 's' : ''} there can be ${[...new Set(next.map((x) => x.left))].join(', ')} left.`, { positions: nodes.length })
    }
    for (const v of [1, 0]) {
      T.clear()
      const same = nodes.filter((x) => x.left === v)
      same.forEach((x) => T.role(x.id, 'window'))
      t.step('same', `A pile of ${v} appears ${same.length} times. It is the same situation each time, however we got there.`, { positions: nodes.length })
    }
    T.clear()
    const win = [false]
    for (let v = 1; v <= 4; v++) win[v] = [1, 3, 4].some((m) => m <= v && !win[v - m])
    t.array('judged', win.map((w) => (w ? 'W' : 'L')), { label: 'pile of 0 to 4: W = won, L = lost' })
    t.step('judge', `${nodes.length} circles, but only 5 different piles: 0 to 4. Judge each once. 0 is lost (L). A pile is won (W) if some move leaves an L. So 1, 3 and 4 are W, and 2 is L.`, { positions: nodes.length, different: 5 })
  },
})

export const algorithmsIntro = [dp2TwoLists, dp2TwoEdits, dp2ReadAgain, dp2Brackets, dp2CutEarly, dp2DayStates, dp2AllGames]
