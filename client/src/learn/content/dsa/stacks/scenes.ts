import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../plan-scene'
import { whole } from '../story'

/* Stacks — one everyday scene per lesson: the problem, played on real values. */

const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

const typo = scene({
  id: 'stk-scene-typo',
  title: 'How an editor finds the wrong bracket',
  blurb: 'Counting says the line is fine. The order says it is not.',
  legend: { active: 'read now', done: 'closed correctly', removed: 'closes the wrong one' },
  inputs: [{ name: 's', label: 'Brackets', type: 'string', default: '[(])', hint: '( ) [ ] { }, 2 to 8 of them' }],
  random: () => ({ s: ['[(])', '{[()]}', '(()', '([]{})'][rint(0, 3)] }),
  plan: `
count openers and closers of each kind         // @count
now keep the open brackets in a pile
  an opener goes on top                        // @open
  a closer must match the one on top           // @close
  it does not match: this is the typo          // @wrong
something is still open at the end             // @left
nothing is open: the line is fine              // @fine`,
  run: ({ s }) => {
    const line = [...String(s).replace(/\s/g, '')]
    if (line.length < 2 || line.length > 8 || line.some((c) => !'()[]{}'.includes(c))) throw new Error('Give 2 to 8 brackets.')
    return trace((t) => {
      const A = t.array('A', line, { label: 'what you typed' })
      const n = (c: string) => line.filter((x) => x === c).length
      const kinds = (['()', '[]', '{}'] as const).filter((k) => n(k[0]) + n(k[1]) > 0)
      const agree = kinds.every((k) => n(k[0]) === n(k[1]))
      t.step('count', `Counting: ${kinds.map((k) => `${n(k[0])} of ${k[0]} and ${n(k[1])} of ${k[1]}`).join('; ')}. ${agree ? 'All counts agree, but that says nothing about the order.' : 'The counts already disagree, but they do not say where the mistake is.'}`)
      const S = t.stack('S', 'still open')
      for (let i = 0; i < line.length; i++) {
        const c = line[i]
        A.role(i, 'active')
        if (!PAIR[c]) {
          S.push(c)
          t.step('open', `"${c}" opens. It lies on top of the pile, so it must be closed first.`)
        } else if (S.length && S.peek().v === PAIR[c]) {
          S.pop()
          t.step('close', `"${c}" closes the "${PAIR[c]}" that was on top. Both are finished.`)
          A.role(i, 'done')
          continue
        } else {
          A.role(i, 'removed')
          t.step('wrong', S.length ? `"${c}" arrives, but "${S.peek().v}" was opened last and is still open. The editor marks this place in red.` : `"${c}" arrives, but nothing is open. The editor marks this place in red.`)
          return
        }
        A.role(i, 'done')
      }
      if (S.length) t.step('left', `The line is over, and ${count(S.length, 'bracket')} ${S.length === 1 ? 'is' : 'are'} still open.`)
      else t.step('fine', 'Nothing is left open. The line is fine.')
    })
  },
})

const bill = scene({
  id: 'stk-scene-bill',
  title: 'Tea for 2 and three cakes at 4: why 20 is wrong',
  blurb: 'The bill is 2 + 3 × 4. Reading from left to right, the machine must learn to wait.',
  legend: { active: 'read now', compare: 'waiting', removed: 'wrong' },
  plan: `
HASTY: work out each part at once              // @hasty
  2 + 3, then × 4                              // @wrong
PATIENT: read one item at a time               // @read
  a stronger sign may follow: let + wait       // @wait
  × is stronger, so do it first                // @mul
  the line is over: now do the waiting +       // @add`,
  run: () =>
    trace((t) => {
      const A = t.array('A', [2, '+', 3, '×', 4], { label: 'the bill, read from the left' })
      A.role(2, 'active')
      t.step('hasty', 'A hasty machine has read 2 + 3 and works it out at once: 5.', { total: 5 })
      A.clear().role(4, 'removed')
      t.step('wrong', 'Then × 4 makes 20. But the 4 is the price of a cake, and it belongs to the 3 cakes only.', { total: 20 })
      const N = t.stack('N', 'numbers')
      const S = t.stack('S', 'signs that wait')
      A.clear().role(0, 'active')
      N.push(2)
      t.step('read', 'Start again, with patience. 2 is read and kept.', { total: '?' })
      A.clear().role(1, 'active')
      S.push('+')
      t.step('wait', 'A + is read. What comes after its second number? Nobody knows yet, so the + waits.')
      A.clear().role(2, 'active')
      N.push(3)
      t.step('read', '3 is read and kept.')
      A.clear().role(3, 'active')
      S.push('×')
      t.step('wait', '× is stronger than the + below it. It will be done first, so it lies on top.')
      A.clear().role(4, 'active')
      N.push(4)
      t.step('read', '4 is read, and the line is over.')
      A.clear()
      N.pop()
      N.pop()
      S.pop()
      N.push(12)
      N.role(1, 'active')
      t.step('mul', 'The sign on top goes first: 3 × 4 = 12, the price of the cakes.')
      N.pop()
      N.pop()
      S.pop()
      N.clear()
      N.push(14)
      N.role(0, 'active')
      t.step('add', 'Now the + that waited: 2 + 12 = 14. The sign that came last was needed first, and that is a stack.', { total: 14 })
    }),
})

const weather = scene({
  id: 'stk-scene-weather',
  title: 'When is the next warmer day? Let the days wait',
  blurb: 'Each day waits until a warmer one comes and answers it.',
  legend: { active: 'today', compare: 'gets its answer now' },
  inputs: [{ name: 'temps', label: 'Temperatures', type: 'array', default: '30 28 25 27 31 29', maxLen: 8, min: 10, max: 45 }],
  random: () => ({ temps: Array.from({ length: 6 }, () => rint(20, 38)).join(' ') }),
  plan: `
SEARCHING: every day walks forward by itself   // @search
WAITING: for each new day
  it answers every colder day on top           // @answer
  then it waits for a warmer one too           // @wait
who still waits at the end gets no answer      // @none`,
  run: ({ temps }) => {
    const a = temps as number[]
    if (a.length < 2) throw new Error('Give at least two temperatures.')
    return trace((t) => {
      let looks = 0
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++) {
          looks++
          if (a[j] > a[i]) break
        }
      const A = t.array('A', a, { label: 'temperature, day 0 on the left', bars: true })
      const D = t.array('D', a.map(() => ''), { label: 'days until it is warmer' })
      t.step('search', `If every day searches for itself, these ${a.length} days take ${count(looks, 'look')}. In a long cold spell each one walks to the very end.`)
      const S = t.stack('S', 'days that still wait')
      const wait: number[] = []
      for (let i = 0; i < a.length; i++) {
        A.clear().role(i, 'active')
        while (wait.length && a[wait[wait.length - 1]] < a[i]) {
          const j = wait.pop()!
          S.pop()
          D.clear()
          D.set(j, i - j)
          D.role(j, 'compare')
          t.step('answer', `Day ${i} has ${a[i]}°. Day ${j} with ${a[j]}° waited for that: the answer is ${count(i - j, 'day')}.`)
        }
        D.clear()
        wait.push(i)
        S.push(`day ${i}: ${a[i]}°`)
        t.step('wait', `Day ${i} waits now. ${wait.length > 1 ? 'Everybody below it is at least as warm, so the coldest one lies on top.' : 'It is the only one waiting.'}`)
      }
      A.clear()
      for (const j of wait) D.set(j, '–')
      t.step('none', `${count(wait.length, 'day')} never got a warmer one. Each day was put down once and picked up at most once, however long the list is.`)
    })
  },
})

const price = scene({
  id: 'stk-scene-price',
  title: 'How far back does today’s price reach?',
  blurb: 'Walk back from one day until a higher price stands in the way, like a wall.',
  legend: { active: 'today', window: 'not higher than today', pivot: 'the wall' },
  inputs: [{ name: 'day', label: 'Today is day', type: 'number', default: '5', min: 0, max: 6, hint: '0 to 6' }],
  random: () => ({ day: String(rint(1, 6)) }),
  plan: `
stand on today                                 // @today
while the day before is not higher
  count it, go one more back                   // @back
a higher price: this is the wall               // @wall
no wall at all: it reaches the first day       // @open
days = today − wall                            // @answer`,
  run: ({ day }) => {
    const a = [100, 80, 60, 70, 60, 75, 85]
    const d = whole(day, 0, 6, 'a day')
    return trace((t) => {
      const A = t.array('A', a, { label: 'price of the share', bars: true })
      A.role(d, 'active')
      t.step('today', `Day ${d}, price ${a[d]}. For how many days in a row was the price not higher than this?`, { days: 1 })
      let j = d - 1
      while (j >= 0 && a[j] <= a[d]) {
        A.range([{ from: j, to: d, role: 'window' }])
        t.step('back', `Day ${j} had ${a[j]}, which is not higher. It counts.`, { days: d - j + 1 })
        j--
      }
      A.range([{ from: j + 1, to: d, role: 'window' }])
      if (j >= 0) {
        A.role(j, 'pivot')
        t.step('wall', `Day ${j} had ${a[j]}, which is higher. It is a wall: nothing behind it can count, however low it is.`, { days: d - j })
      } else t.step('open', 'No higher price stands in the way. The stretch reaches the first day.', { days: d + 1 })
      t.step('answer', `So the only thing to find is the wall, "the nearest higher one before me": ${d} − ${j < 0 ? '(−1)' : j} = ${d - j}. That is the next-greater question, looking to the left.`, { days: d - j })
    })
  },
})

const poster = scene({
  id: 'stk-scene-poster',
  title: 'The biggest poster on a wall of houses',
  blurb: 'Try each house as the lowest one under the poster, and stretch as far as it goes.',
  legend: { active: 'sets the height', window: 'covered by the poster' },
  plan: `
for each house: let it set the height
  stretch left and right over taller houses
  area = height × width                        // @area
the largest area wins                          // @best`,
  run: () =>
    trace((t) => {
      const h = [2, 1, 5, 6, 2, 3]
      const A = t.array('A', h, { label: 'heights of the houses', bars: true })
      let best = 0
      let at: [number, number, number] = [0, 0, 0]
      let looks = 0
      for (let i = 0; i < h.length; i++) {
        let l = i
        let r = i
        while (l > 0) {
          looks++
          if (h[l - 1] < h[i]) break
          l--
        }
        while (r < h.length - 1) {
          looks++
          if (h[r + 1] < h[i]) break
          r++
        }
        A.clear().role(i, 'active')
        A.range([{ from: l, to: r, role: 'window' }])
        const area = h[i] * (r - l + 1)
        const walls = [l > 0 ? `house ${l - 1} on the left` : '', r < h.length - 1 ? `house ${r + 1} on the right` : ''].filter(Boolean).join(' and ')
        t.step('area', `House ${i} is ${h[i]} high. ${walls ? `Lower houses stop the poster: ${walls}.` : 'No house is lower, so it covers the whole street.'} ${h[i]} × ${r - l + 1} = ${area}.`, { best: Math.max(best, area), looks })
        if (area > best) {
          best = area
          at = [l, r, i]
        }
      }
      A.clear().role(at[2], 'active')
      A.range([{ from: at[0], to: at[1], role: 'window' }])
      t.step('best', `The largest is ${best}. All the ${looks} looks went into one question: where is the nearest lower house on each side? A stack answers that for everybody in one pass.`, { best, looks })
    }),
})

const score = scene({
  id: 'stk-scene-score',
  title: 'Undo in a game: what was the lowest score before?',
  blurb: 'One variable forgets. A note beside every score does not.',
  legend: { active: 'happens now', removed: 'wrong now' },
  plan: `
ONE VARIABLE: lowest ← min(lowest, score)      // @one
  undo takes the score away, not the variable  // @stale
A NOTE BESIDE EACH: write the lowest so far    // @note
  undo removes score and note together         // @undo`,
  run: () =>
    trace((t) => {
      const V = t.map('V', { label: 'one variable' })
      const S = t.stack('S', 'scores of your moves')
      let low = Infinity
      for (const x of [5, 3, 8]) {
        S.clear()
        S.push(x)
        S.role(S.length - 1, 'active')
        low = Math.min(low, x)
        V.set('lowest', low)
        t.step('one', `Move with score ${x}. The variable says: lowest is ${low}.`)
      }
      S.clear()
      S.pop()
      S.pop()
      V.mark('lowest', 'removed')
      t.step('stale', 'Undo twice: 8 and 3 are gone. The variable still says 3, although only the 5 is left. It never wrote down what was true before the 3.')
      t.drop(V)
      t.drop(S)
      const N = t.stack('N', 'score, and the lowest up to here')
      low = Infinity
      for (const x of [5, 3, 8]) {
        N.clear()
        low = Math.min(low, x)
        N.push(`${x} · low ${low}`)
        N.role(N.length - 1, 'active')
        t.step('note', `Score ${x}. Beside it goes the lowest so far: ${low}.`)
      }
      for (const [gone, now] of [[8, 3], [3, 5]]) {
        N.clear()
        N.pop()
        N.role(N.length - 1, 'active')
        t.step('undo', `Undo removes ${gone} and its note. The top now says: lowest is ${now}. Nothing was searched.`)
      }
    }),
})

const path = scene({
  id: 'stk-scene-path',
  title: 'What does cd ../song do? Walking through folders',
  blurb: 'A path is a list of orders. ".." takes back the newest one.',
  legend: { active: 'read now', done: 'carried out' },
  inputs: [{ name: 'p', label: 'Path', type: 'string', default: 'home/pics/../song/./rock/..', hint: 'names, . and .. with / between them, at most 8 parts' }],
  random: () => ({ p: ['a/b/../../c', 'home/../..', 'x/./y/../z'][rint(0, 2)] }),
  plan: `
for each part of the path
  a name: go into that folder                  // @into
  "..": leave the newest folder                // @up
  "..": you are at the top already, stay       // @top
  ".": this folder, nothing to do              // @stay
the pile, from the bottom, is where you are    // @done`,
  run: ({ p }) => {
    const parts = String(p).split('/').map((x) => x.trim()).filter(Boolean)
    if (!parts.length || parts.length > 8 || parts.some((x) => x.length > 7)) throw new Error('Give 1 to 8 parts, each up to 7 letters.')
    return trace((t) => {
      const A = t.array('A', parts, { label: 'the path, part by part' })
      const S = t.stack('S', 'folders you are inside')
      parts.forEach((x, i) => {
        A.role(i, 'active')
        if (x === '.') t.step('stay', '"." means the folder you are in. Nothing changes.')
        else if (x === '..' && !S.length) t.step('top', '".." means one up, but you are at the top already. Stay there.')
        else if (x === '..') {
          const w = S.pop()!.v
          t.step('up', `".." means one up. You entered ${w} last, so ${w} is the one you leave.`)
        } else {
          S.push(x)
          t.step('into', `Go into ${x}. It lies on top of the folders you came through.`)
        }
        A.role(i, 'done')
      })
      t.step('done', `You are in /${S.items.map((c) => c.v).join('/')}. Each new part only ever touched the newest folder, never one below it. That is the sign of a stack.`)
    })
  },
})

export const scenes = [typo, bill, weather, price, poster, score, path]
