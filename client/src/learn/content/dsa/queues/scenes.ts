import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../plan-scene'
import { whole } from '../story'

/* Queues — one everyday scene per lesson: the problem, played on real values. */

const recorder = scene({
  id: 'que-scene-recorder',
  title: 'Full, although two places are free',
  blurb: 'A sound recorder with 4 places. Pieces come in at the back and are played from the front.',
  legend: { active: 'written now', compare: 'next to be played', dim: 'played, place is free' },
  plan: `
record A B C D                                 // @fill
play two pieces                                // @play
the back is at the end: no room for E?         // @stuck
after the last place comes place 0             // @wrap
play on: C, D, then round to E                 // @round`,
  run: () =>
    trace((t) => {
      const A = t.array('A', ['A', 'B', 'C', 'D'], { label: '4 places' })
      A.role(0, 'compare').ptr('front', 0)
      t.step('fill', 'Four pieces of sound are waiting. A is played first.', { waiting: 4 })
      A.clear().role(0, 'dim').role(1, 'dim').role(2, 'compare').ptr('front', 2)
      t.step('play', 'A and B have been played. Their places are free, and C is next.', { waiting: 2 })
      A.ptr('back', 3)
      t.step('stuck', 'E arrives. The back stands at the last place, and there is no place 4. Half the room is empty, and still nothing fits.', { waiting: 2 })
      A.clear().ptr('back', 0)
      A.set(0, 'E')
      A.role(0, 'active').role(1, 'dim').role(2, 'compare')
      t.step('wrap', 'A clock goes from 12 to 1. Do the same: after place 3 comes place 0. E goes there.', { waiting: 3 })
      A.clear().role(1, 'dim').role(2, 'dim').role(3, 'dim').role(0, 'compare').ptr('front', 0)
      t.step('round', 'C and D are played, and the front goes round to place 0 as well. E is next. The same 4 places can be used all day.', { waiting: 1 })
    }),
})

const plates = scene({
  id: 'que-scene-plates',
  title: 'Serve the oldest plate from a pile: turn it over once',
  blurb: 'Two piles. Count every plate that is moved.',
  legend: { active: 'served now' },
  inputs: [{ name: 'n', label: 'Plates', type: 'number', default: '4', min: 2, max: 5, hint: '2 to 5' }],
  random: () => ({ n: String(rint(2, 5)) }),
  plan: `
plates lie in a pile, the oldest at the bottom // @pile
EAGER: turn the pile over, serve one, turn it back // @eager
LAZY: turn it over once                        // @pour
  serve from the turned pile until it is empty // @serve`,
  run: ({ n }) => {
    const k = whole(n, 2, 5, 'a number of plates')
    return trace((t) => {
      const I = t.stack('I', 'new plates come here')
      const O = t.stack('O', 'turned over')
      for (let i = 1; i <= k; i++) I.push(`plate ${i}`)
      t.step('pile', 'Plate 1 has waited longest, but it lies at the bottom. A pile only gives its top.', { moves: 0 })
      let eager = 0
      for (let left = k; left > 0; left--) eager += left + (left - 1)
      t.step('eager', `The eager way turns the pile over, serves one, and turns the rest back, every time. For ${k} plates that is ${eager} moves.`, { moves: eager })
      let moves = 0
      while (I.length) {
        O.push(I.pop()!.v)
        moves++
      }
      t.step('pour', `Turn the pile over once: ${moves} moves. Plate 1 is on top now, and plate 2 lies right below it. The order is already what we need.`, { moves })
      while (O.length) {
        O.role(O.length - 1, 'active')
        t.step('serve', `Serve ${O.peek().v}. ${O.length > 1 ? 'Why turn the pile back? The next oldest is just below.' : `All served after ${moves} moves, one per plate, instead of ${eager}.`}`, { moves })
        O.clear()
        O.pop()
      }
    })
  },
})

const history = scene({
  id: 'que-scene-history',
  title: 'A browser that remembers the last 4 pages',
  blurb: 'Back takes the newest page. A fifth page pushes out the oldest. Both ends are busy.',
  legend: { active: 'arrives', dim: 'leaves' },
  plan: `
a new page joins at the back                   // @visit
more than 4: the oldest leaves at the front    // @forget
Back: the newest leaves at the back            // @back
nothing in the middle ever moves               // @done`,
  run: () =>
    trace((t) => {
      const A = t.array('A', [], { label: 'remembered pages, oldest on the left' })
      for (const p of ['news', 'mail', 'maps', 'shop', 'quiz', 'back', 'chat']) {
        A.clear()
        if (p === 'back') {
          A.role(A.length - 1, 'dim')
          t.step('back', `You press Back. ${A.get(A.length - 1)} came last, so it leaves at the right end.`)
          A.remove(A.length - 1)
          continue
        }
        A.push(p)
        A.role(A.length - 1, 'active')
        t.step('visit', `You open ${p}. It joins at the right end.`)
        if (A.length > 4) {
          A.role(0, 'dim')
          t.step('forget', `That makes five, and the limit is 4. ${A.get(0)} is the oldest, so it leaves at the left end.`)
          A.remove(0)
        }
      }
      A.clear()
      t.step('done', 'Pages came in and went out at both ends, and nobody in the middle was touched. A stack could not drop the oldest, and a queue could not go back.')
    }),
})

const temps = scene({
  id: 'que-scene-temps',
  title: 'The hottest of the last 3 hours: who can still win?',
  blurb: 'An older hour that is not hotter than the newest can be crossed off for good.',
  legend: { active: 'this hour', dim: 'can never win again', compare: 'the hottest now' },
  inputs: [{ name: 'a', label: 'Temperatures', type: 'array', default: '31 28 26 29 24 33', maxLen: 8, min: 0, max: 45 }],
  random: () => ({ a: Array.from({ length: 6 }, () => rint(20, 38)).join(' ') }),
  plan: `
NAIVE: look at all 3 values, every hour        // @naive
for each new hour
  it is older than 3 hours: it has left        // @old
  cross off earlier hours that are not hotter  // @cross
  the first one not crossed off is the answer  // @best`,
  run: ({ a }) => {
    const v = a as number[]
    if (v.length < 3) throw new Error('Give at least three temperatures.')
    return trace((t) => {
      const A = t.array('A', v, { label: 'temperature by hour', bars: true })
      t.step('naive', 'Looking at 3 values each time is easy. For "the last 10,000 hours" it would be 10,000 looks every hour, nearly all at values we saw an hour ago.')
      const alive: number[] = []
      const gone = new Set<number>()
      const show = (i: number) => {
        A.clear()
        for (const g of gone) A.role(g, 'dim')
        A.role(i, 'active')
        A.range([{ from: Math.max(0, i - 2), to: i, role: 'window' }])
      }
      for (let i = 0; i < v.length; i++) {
        if (alive.length && alive[0] <= i - 3) {
          const o = alive.shift()!
          gone.add(o)
          show(i)
          t.step('old', `Hour ${o} is no longer among the last 3. It leaves, although it was the hottest.`)
        }
        const out: number[] = []
        while (alive.length && v[alive[alive.length - 1]] <= v[i]) out.push(alive.pop()!)
        out.forEach((o) => gone.add(o))
        alive.push(i)
        if (out.length) {
          show(i)
          t.step('cross', `Hour ${i} has ${v[i]}°. So ${out.reverse().map((o) => `hour ${o} (${v[o]}°)`).join(' and ')} ${out.length > 1 ? 'are' : 'is'} not hotter and will leave earlier: no chance to win any more.`)
        }
        show(i)
        if (alive[0] !== i) A.role(alive[0], 'compare')
        t.step('best', `Still in the race: ${alive.map((j) => `${v[j]}°`).join(', ')}. They fall from left to right, so the first one is the hottest: ${v[alive[0]]}°.`)
      }
    })
  },
})

const till = scene({
  id: 'que-scene-till',
  title: 'The shortest run of days that earned at least 6',
  blurb: 'One day is a loss. Look at the money in the till, not at single days.',
  legend: { active: 'today', compare: 'the start that fits', dim: 'never a good start again' },
  plan: `
till after each day = all earnings so far      // @till
for each evening, today
  an earlier evening with MORE in the till is a worse start // @cross
  till today − till at the start ≥ 6: a run    // @run
keep the shortest run                          // @best`,
  run: () =>
    trace((t) => {
      const day = [4, -3, 2, 5]
      const P = [0]
      day.forEach((d) => P.push(P[P.length - 1] + d))
      t.array('D', day, { label: 'earned on day 1, 2, 3, 4' })
      const A = t.array('P', P, { label: 'in the till (place 0: before day 1)' })
      t.step('till', 'What a run of days earned is a difference: the till after its last day minus the till before its first day.')
      const gone = new Set<number>()
      const alive: number[] = [0]
      let best = Infinity
      for (let j = 1; j < P.length; j++) {
        const draw = () => {
          A.clear()
          gone.forEach((g) => A.role(g, 'dim'))
          A.role(j, 'active')
        }
        while (alive.length && P[j] - P[alive[0]] >= 6) {
          const s = alive.shift()!
          best = Math.min(best, j - s)
          draw()
          A.role(s, 'compare')
          t.step('run', `Evening ${j}: ${P[j]} − ${P[s]} = ${P[j] - P[s]}, at least 6. The run has ${count(j - s, 'day')}. Later evenings could only make it longer, so this start is used up.`)
          gone.add(s)
        }
        while (alive.length && P[alive[alive.length - 1]] >= P[j]) {
          const s = alive.pop()!
          gone.add(s)
          draw()
          t.step('cross', `Evening ${j}: only ${P[j]} in the till. Evening ${s} had ${P[s]}. Starting now needs less and gives a shorter run, so evening ${s} is crossed off.`)
        }
        alive.push(j)
      }
      A.clear()
      t.step('best', `The shortest run has ${count(best, 'day')}: days 3 and 4 earned 2 + 5 = 7. Two reasons crossed starts off: used up, or beaten by a later and lower one.`)
    }),
})

const apps = scene({
  id: 'que-scene-apps',
  title: 'Three apps, one processor: finish first, or take turns?',
  blurb: 'A game needs 6 units of time, music 2, a chat message 1. Who waits how long?',
  legend: { active: 'runs now', done: 'finished' },
  plan: `
ONE AFTER ANOTHER: finish the game first       // @first
  the message waits for the whole game         // @long
TURNS: the front app runs for 1 unit           // @turn
  not finished: to the back of the line        // @again
  finished: it leaves                          // @leave`,
  run: () =>
    trace((t) => {
      const B = t.array('B', ['G', 'G', 'G', 'G', 'G', 'G', 'M', 'M', 'C'], { label: 'one after another (G game, M music, C chat)' })
      for (let i = 0; i < 6; i++) B.role(i, 'dim')
      t.step('first', 'The game came first, so it runs until it is finished: 6 units.')
      B.clear().role(8, 'active')
      t.step('long', 'The chat message needs 1 unit, but it is sent at time 9. Your phone feels frozen.')
      B.clear()
      t.drop(B)
      const T = t.array('T', [], { label: 'taking turns' })
      const Q = t.queue('Q', 'the line (units still needed)')
      const line: [string, string, number][] = [['Game', 'G', 6], ['Music', 'M', 2], ['Chat', 'C', 1]]
      line.forEach(([n, , u]) => Q.push(`${n} ${u}`))
      let time = 0
      while (line.length > 1) {
        const [n, c, u] = line.shift()!
        Q.pop()
        T.clear()
        T.push(c)
        T.role(T.length - 1, 'active')
        time++
        if (u > 1) {
          line.push([n, c, u - 1])
          Q.push(`${n} ${u - 1}`)
          t.step(time === 1 ? 'turn' : 'again', `${n} runs for 1 unit. It still needs ${u - 1}, so it goes to the back of the line.`, { time })
        } else t.step('leave', `${n} runs for 1 unit and is finished at time ${time}.${n === 'Chat' ? ' That was 9 before.' : ''}`, { time })
      }
      T.clear()
      t.step('again', `Only the game is left, and runs alone until time 9. In total nothing got faster, but nobody had to wait for the long one.`, { time: 9 })
    }),
})

export const scenes = [recorder, plates, history, temps, till, apps]
