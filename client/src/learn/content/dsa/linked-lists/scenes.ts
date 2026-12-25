import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../plan-scene'
import { whole } from '../story'

/* Linked lists — one everyday scene per lesson: the problem, played on real values. */

const stops = scene({
  id: 'll-scene-stops',
  title: 'A new stop on a delivery round: an array against a chain',
  blurb: 'The same change twice. Count how many address slips are written.',
  legend: { active: 'written now', compare: 'the neighbours of the change', dim: 'cancelled' },
  plan: `
ARRAY: the round is one row of slips
  make one more slip at the end               // @room
  move every later stop one slip on           // @shift
  write the new stop into the gap             // @fill
CHAIN: each slip names only the next stop     // @chain
  new.next ← park.next                        // @first
  park.next ← new                             // @second
  cancel a stop: the slip before it skips it  // @cancel`,
  run: () =>
    trace((t) => {
      const A = t.array('A', ['Shop', 'Park', 'Mall', 'Bank', 'Home'], { label: 'the round in an array' })
      let w = 0
      A.role(1, 'compare')
      A.push('')
      t.step('room', 'A new stop, Gym, must come after Park. The row needs one more slip.', { writes: w })
      for (let i = 5; i > 2; i--) {
        const moved = String(A.get(i - 1))
        A.clear()
        A.move(i, i - 1)
        A.role(i, 'active')
        w++
        t.step('shift', `${moved} is written one slip further on. Nothing about ${moved} has changed, only its place.`, { writes: w })
      }
      A.clear()
      A.set(2, 'Gym')
      A.role(2, 'active')
      w++
      t.step('fill', `Gym goes in. ${w} slips were written for one new stop. With 40 stops it could be 41.`, { writes: w })
      A.clear()
      t.drop(A)
      const L = t.list('L', ['Shop', 'Park', 'Mall', 'Bank', 'Home'], { label: 'the round as a chain' })
      const [, park, mall, bank, home] = L.ids()
      L.role(park, 'compare').role(mall, 'compare')
      w = 0
      t.step('chain', 'The same round as a chain. Each slip knows only the stop after it.', { writes: w })
      const gym = L.add('Gym', 2)
      L.link(gym, mall).role(gym, 'active')
      w++
      t.step('first', 'Gym names Mall as its next stop. Park still leads to Mall too, so nothing is lost.', { writes: w })
      L.link(park, gym).clear().role(park, 'active')
      w++
      t.step('second', 'Park now names Gym. Two slips written, whether the round has 5 stops or 5,000.', { writes: w })
      L.link(mall, home).clear().role(mall, 'active').role(bank, 'dim')
      w++
      t.step('cancel', 'Bank cancels. Mall names Home instead, and the driver never passes Bank. One slip written.', { writes: w })
    }),
})

const train = scene({
  id: 'll-scene-train',
  title: 'Take the empty coaches out of a train',
  blurb: 'The first coach is empty too. Because the engine stands before it, it needs no special care.',
  legend: { active: 'the coach you hold on to (prev)', compare: 'the coach being checked', dim: 'taken out' },
  plan: `
put the engine in front of the first coach     // @engine
prev ← engine
while there is a coach behind prev
  if it is empty: hook prev to the one after   // @unhook
  else: prev ← that coach                      // @keep
the train is everything behind the engine      // @done`,
  run: () =>
    trace((t) => {
      const L = t.list('L', ['Engine', 'empty', 'Food', 'empty', 'Sleeper'], { label: 'the train', showHead: false })
      let prev = L.ids()[0]
      L.role(prev, 'active').ptr('prev', prev)
      t.step('engine', 'The first coach is empty, and it has no coach in front of it. The engine takes that place, so every coach now has something before it.')
      for (let cur = L.next(prev); cur; cur = L.next(prev)) {
        L.clear().role(prev, 'active').ptr('prev', prev).role(cur, 'compare')
        if (L.v(cur) === 'empty') {
          const nx = L.next(cur)
          L.link(prev, nx)
          L.role(cur, 'dim')
          t.step('unhook', `The coach behind ${L.v(prev)} is empty. Hook ${L.v(prev)} to ${L.v(nx)}. Stay where you are: the new neighbour has not been checked yet.`)
          L.remove(cur)
        } else {
          t.step('keep', `${L.v(cur)} is in use. Keep it, and walk on to it.`)
          prev = cur
        }
      }
      L.clear().ptr('prev', undefined)
      t.step('done', 'The train is everything behind the engine: Food, Sleeper. The first coach was removed by the same rule as the others.')
    }),
})

const photos = scene({
  id: 'll-scene-photos',
  title: 'Swipe back one photo: one arrow against two',
  blurb: 'You look at a photo and want the one before it.',
  legend: { active: 'where you look now', compare: 'the photo on the screen', dim: 'deleted' },
  inputs: [{ name: 'at', label: 'Photo on the screen', type: 'number', default: '5', min: 3, max: 5, hint: '3 to 5' }],
  random: () => ({ at: String(rint(3, 5)) }),
  plan: `
ONE ARROW: the photo knows only the next one
  start again at photo 1                       // @restart
  walk until the next photo is this one        // @walk
TWO ARROWS: it knows both neighbours           // @both
  go to photo.prev                             // @back
  delete: join its two neighbours              // @cut`,
  run: ({ at }) => {
    const k = whole(at, 3, 5, 'a photo')
    const all = [1, 2, 3, 4, 5, 6].map((i) => `P${i}`)
    return trace((t) => {
      const L = t.list('L', all, { label: 'one arrow each' })
      const ids = L.ids()
      let steps = 0
      L.role(ids[k - 1], 'compare').role(ids[0], 'active')
      t.step('restart', `P${k} is on the screen. Which photo came before? P${k} cannot say, so start again at P1.`, { steps })
      for (let i = 1; i < k - 1; i++) {
        steps++
        L.clear().role(ids[k - 1], 'compare').role(ids[i], 'active')
        t.step('walk', i === k - 2 ? `P${i + 1} points to P${k}, so it is the one. ${count(steps, 'step')} for one swipe. At photo 200 it would be 198.` : `P${i + 1} does not point to P${k}. Go on.`, { steps })
      }
      t.drop(L)
      const D = t.list('D', all, { label: 'two arrows each', doubly: true })
      const d = D.ids()
      steps = 0
      D.role(d[k - 1], 'active')
      t.step('both', `Now each photo also points back. P${k} knows P${k - 1} and P${k + 1}.`, { steps })
      steps = 1
      D.clear().role(d[k - 1], 'compare').role(d[k - 2], 'active')
      t.step('back', `One hop to P${k - 1}. It costs the same at photo 5 and at photo 5,000.`, { steps })
      D.clear()
      D.link(d[k - 2], d[k])
      D.role(d[k - 1], 'dim').role(d[k - 2], 'compare').role(d[k], 'compare')
      t.step('cut', `Delete P${k}: it names both neighbours itself, so they can be joined at once. No walk from the start.`, { steps })
    })
  },
})

const payments = scene({
  id: 'll-scene-payments',
  title: 'Turn an arrow without losing the rest',
  blurb: 'Payments stand from January to April. The newest should come first.',
  legend: { active: 'the payment being turned', compare: 'held on to', dim: 'lost' },
  plan: `
CARELESS: turn an arrow at once                // @lose
CAREFUL: for each payment
  hold on to the one after it                  // @hold
  turn its arrow to the one before             // @turn
the last payment is the new first one          // @done`,
  run: () =>
    trace((t) => {
      const names = ['Jan', 'Feb', 'Mar', 'Apr']
      const L = t.list('L', names, { label: 'payments' })
      const ids = L.ids()
      L.link(ids[0], null).role(ids[0], 'active')
      for (const id of ids.slice(1)) L.role(id, 'dim')
      t.step('lose', 'Turn the arrow of Jan straight away, and nothing points to Feb any more. Three payments are lost, because that arrow was the only way to them.')
      L.link(ids[0], ids[1]).clear()
      let prev: string | null = null
      for (let i = 0; i < ids.length; i++) {
        const cur = ids[i]
        const nx = ids[i + 1] ?? null
        L.clear().role(cur, 'active').role(nx, 'compare').ptr('hold', nx)
        t.step('hold', nx ? `At ${names[i]}: first take hold of ${names[i + 1]}. Now nothing can get lost.` : `At ${names[i]}: nothing comes after it.`)
        L.link(cur, prev)
        t.step('turn', prev ? `Turn the arrow: ${names[i]} now points back to ${names[i - 1]}.` : `Turn the arrow: ${names[i]} will be the last one, so it points nowhere.`)
        prev = cur
      }
      L.clear().ptr('hold', undefined).setHead(prev)
      L.relayout()
      t.step('done', 'Read from Apr: Apr, Mar, Feb, Jan. The same four boxes, with four arrows turned and no copy made.')
    }),
})

const marathon = scene({
  id: 'll-scene-marathon',
  title: 'Who runs in the middle? Counting against two walkers',
  blurb: 'Nobody knows how many runners there are. Count the steps of both ways.',
  legend: { active: 'the slow walker', compare: 'the fast walker, or the one who counts' },
  inputs: [{ name: 'n', label: 'Number of runners', type: 'number', default: '7', min: 3, max: 9, hint: '3 to 9' }],
  random: () => ({ n: String(rint(3, 9)) }),
  plan: `
COUNT FIRST
  walk to the end and count                    // @count
  walk again, half as far                      // @half
TWO WALKERS start together                     // @start
  slow goes 1 step, fast goes 2                // @move
  fast is at the end: slow is in the middle    // @mid`,
  run: ({ n }) => {
    const k = whole(n, 3, 9, 'a number of runners')
    return trace((t) => {
      const L = t.list('L', Array.from({ length: k }, (_, i) => `R${i + 1}`), { label: 'runners on the road' })
      const ids = L.ids()
      const mid = Math.floor(k / 2)
      L.role(ids[k - 1], 'compare').ptr('count', ids[k - 1])
      t.step('count', `First way: walk to the end and count ${k} runners. Only now do you know where the middle is.`, { steps: k - 1 })
      L.clear().role(ids[mid], 'compare').ptr('count', ids[mid])
      t.step('half', `Walk again from the start to runner ${mid + 1}. Together ${k - 1 + mid} steps, and the road was walked twice.`, { steps: k - 1 + mid })
      L.clear().ptr('count', undefined)
      let s = 0
      let f = 0
      const show = () => {
        L.clear().role(ids[f], 'compare').role(ids[s], 'active').ptr('slow', ids[s]).ptr('fast', ids[f])
      }
      show()
      t.step('start', 'Second way: two walkers start at runner 1. One is exactly twice as fast.', { rounds: 0 })
      let r = 0
      while (f + 1 < k) {
        const jump = Math.min(2, k - 1 - f)
        f += jump
        s += 1
        r++
        show()
        t.step('move', jump === 2 ? `Round ${r}: slow is at runner ${s + 1}, fast at runner ${f + 1}. Fast is always twice as far from the start.` : `Round ${r}: fast steps off the end after runner ${f + 1}. Slow goes to runner ${s + 1}.`, { rounds: r })
      }
      t.step('mid', `The road is over for fast, so slow stands in the middle, at runner ${s + 1}. One walk of the road, and nothing was counted.`, { rounds: r })
    })
  },
})

const track = scene({
  id: 'll-scene-track',
  title: 'Two runners on a round track must meet',
  blurb: 'One runs twice as fast. Watch the gap between them.',
  legend: { active: 'the slow runner', compare: 'the fast runner' },
  inputs: [{ name: 'gap', label: 'Fast starts this far behind', type: 'number', default: '4', min: 1, max: 7, hint: '1 to 7 posts' }],
  random: () => ({ gap: String(rint(1, 7)) }),
  plan: `
the track has 8 posts, in a circle             // @start
each second: slow runs 1 post, fast runs 2     // @run
so the gap shrinks by exactly 1
gap 0: they stand at the same post             // @meet`,
  run: ({ gap }) => {
    const g0 = whole(gap, 1, 7, 'a gap')
    return trace((t) => {
      const names = Array.from({ length: 8 }, (_, i) => String(i))
      // eight posts on a circle, so the road looks round
      const posts = names.map((id, i) => ({ id, x: Math.round(50 + 44 * Math.sin((i * Math.PI) / 4)), y: Math.round(50 - 44 * Math.cos((i * Math.PI) / 4)) }))
      const G = t.graph('G', posts, names.map((a, i) => ({ from: a, to: String((i + 1) % 8) })), { label: 'the round track', directed: true })
      let slow = g0
      let fast = 0
      let g = g0
      const show = () => {
        G.clear()
        G.role(String(fast), 'compare').role(String(slow), 'active')
      }
      show()
      t.step('start', `Fast stands ${count(g, 'post')} behind slow. On a straight road fast would run past and never come back. Here the road is a circle.`, { gap: g })
      while (g > 0) {
        slow = (slow + 1) % 8
        fast = (fast + 2) % 8
        g--
        if (g) {
          show()
          t.step('run', `Slow is at post ${slow}, fast at post ${fast}. The gap went down by one, to ${g}.`, { gap: g })
        }
      }
      G.clear()
      G.role(String(slow), 'active')
      t.step('meet', `Both are at post ${slow}. The gap falls 1 at a time, so it can never jump over 0. If two runners meet, the road has a loop.`, { gap: 0 })
    })
  },
})

const word = scene({
  id: 'll-scene-word',
  title: 'Does the word read the same backwards?',
  blurb: 'Two fingers do it in a row of letters. In a list the right finger is stuck.',
  legend: { compare: 'the two letters compared', done: 'agree', removed: 'differ', active: 'arrow just turned' },
  inputs: [{ name: 'w', label: 'A word', type: 'string', default: 'madam', hint: '3 to 7 letters' }],
  random: () => ({ w: ['madam', 'level', 'noon', 'radar', 'rotor'][rint(0, 4)] }),
  plan: `
ROW: one finger at each end
  compare the two letters, move both inwards   // @row
  a pair differs: it is not the same           // @differ
LIST: no arrow leads back from the last letter // @stuck
  turn the arrows of the second half           // @turn
  now both halves are read forwards            // @halves`,
  run: ({ w }) => {
    const s = String(w).trim().toLowerCase()
    if (!/^[a-z]{3,7}$/.test(s)) throw new Error('Give one word of 3 to 7 letters.')
    return trace((t) => {
      const A = t.array('A', [...s], { label: 'letters in a row' })
      let same = true
      for (let i = 0, j = s.length - 1; i < j; i++, j--) {
        A.role(i, 'compare').role(j, 'compare')
        A.ptr('left', i)
        A.ptr('right', j)
        if (s[i] !== s[j]) {
          A.role(j, 'removed')
          t.step('differ', `"${s[i]}" and "${s[j]}" differ, so "${s}" does not read the same backwards.`)
          same = false
          break
        }
        t.step('row', `"${s[i]}" and "${s[j]}" agree. Both fingers move inwards.`)
        A.role(i, 'done').role(j, 'done')
      }
      t.drop(A)
      const L = t.list('L', [...s], { label: 'the same letters in a list' })
      const ids = L.ids()
      const n = ids.length
      L.role(ids[n - 1], 'compare').ptr('right', ids[n - 1])
      t.step('stuck', `In a list the right finger stands on the last "${s[n - 1]}" and cannot move left. No arrow leads there.`)
      const h = Math.ceil(n / 2)
      L.ptr('right', undefined)
      for (let i = h; i < n; i++) L.link(ids[i], i === h ? null : ids[i - 1])
      L.link(ids[h - 1], null)
      L.clear().role(ids[n - 1], 'active')
      t.step('turn', `Cut the list after "${s[h - 1]}" and turn the arrows of the second half. Now the last letter leads inwards.`)
      L.clear().role(ids[0], 'compare').role(ids[n - 1], 'compare').ptr('left', ids[0]).ptr('right', ids[n - 1])
      t.step('halves', `Both fingers can now walk along arrows, one half each${same ? ', and every pair agrees' : ', and they find the same difference'}. No copy of the word was needed.`)
    })
  },
})

const papers = scene({
  id: 'll-scene-papers',
  title: 'Two sorted piles of answer sheets become one',
  blurb: 'Only the top sheet of each pile can be next.',
  legend: { compare: 'the two top sheets', active: 'just placed' },
  plan: `
two piles, each sorted by roll number          // @start
while both piles have sheets
  look at the two top sheets                   // @look
  move the smaller one to the result           // @take
one pile is empty: put the rest below          // @rest`,
  run: () =>
    trace((t) => {
      const a = [3, 8, 12, 20]
      const b = [5, 9, 10]
      const A = t.queue('A', 'hall 1 (top sheet first)')
      const B = t.queue('B', 'hall 2 (top sheet first)')
      a.forEach((x) => A.push(x))
      b.forEach((x) => B.push(x))
      const R = t.array('R', [], { label: 'one sorted pile' })
      let looks = 0
      t.step('start', 'Seven sheets in two sorted piles. The smallest sheet of all must be on top of one of them.', { looks })
      const fresh = () => {
        A.clear()
        B.clear()
        R.clear()
      }
      while (a.length && b.length) {
        fresh()
        A.role(0, 'compare')
        B.role(0, 'compare')
        looks++
        const first = a[0] < b[0]
        t.step('look', `${a[0]} or ${b[0]}? ${Math.min(a[0], b[0])} is smaller. Everything below it in both piles is larger still.`, { looks })
        fresh()
        const x = first ? a.shift()! : b.shift()!
        ;(first ? A : B).pop()
        R.push(x)
        R.role(R.length - 1, 'active')
        t.step('take', `${x} goes to the result.`, { looks })
      }
      fresh()
      const left = a.length ? a : b
      const Q = a.length ? A : B
      while (left.length) {
        R.push(left.shift()!)
        Q.pop()
      }
      t.step('rest', `One pile is empty. The rest is already in order, so it goes below as it is. ${looks} looks for 7 sheets; sorting all of them again would throw the old order away.`, { looks })
    }),
})

const roads = scene({
  id: 'll-scene-roads',
  title: 'Where do the two roads to school join?',
  blurb: 'Asha’s road is shorter. Each walks their own road, then the other’s.',
  legend: { active: 'Asha', compare: 'Ravi' },
  plan: `
Asha starts at home A, Ravi at home B           // @start
each minute both walk one post on              // @walk
at the school: go to the OTHER home            // @swap
the first post where both stand is the junction // @meet`,
  run: () =>
    trace((t) => {
      const G = t.graph(
        'G',
        [
          { id: 'A', x: 12, y: 18 },
          { id: 'B', x: 0, y: 82 },
          { id: 'c', x: 18, y: 82 },
          { id: 'd', x: 36, y: 82 },
          { id: 'J', x: 52, y: 50 },
          { id: 'e', x: 72, y: 50 },
          { id: 'S', x: 92, y: 50 },
        ],
        [
          { from: 'A', to: 'J' },
          { from: 'B', to: 'c' },
          { from: 'c', to: 'd' },
          { from: 'd', to: 'J' },
          { from: 'J', to: 'e' },
          { from: 'e', to: 'S' },
        ],
        { label: 'A: Asha’s home, B: Ravi’s home, S: the school', directed: true },
      )
      const pathA = ['A', 'J', 'e', 'S', 'B', 'c', 'd', 'J']
      const pathB = ['B', 'c', 'd', 'J', 'e', 'S', 'A', 'J']
      const show = (i: number) => {
        G.clear()
        G.role(pathB[i], 'compare').role(pathA[i], 'active').ptr('Asha', pathA[i]).ptr('Ravi', pathB[i])
      }
      show(0)
      t.step('start', 'Both start walking. Asha’s home is nearer, so Asha reaches the junction J before Ravi, and they miss each other.', { minute: 0 })
      for (let i = 1; i < pathA.length - 1; i++) {
        show(i)
        const swapA = pathA[i - 1] === 'S'
        const swapB = pathB[i - 1] === 'S'
        t.step(
          swapA || swapB ? 'swap' : 'walk',
          swapA ? 'Asha was at the school, and now starts again from Ravi’s home, B.' : swapB ? 'Ravi was at the school, and now starts again from Asha’s home, A.' : `Asha is at ${pathA[i]}, Ravi at ${pathB[i]}.`,
          { minute: i },
        )
      }
      G.clear()
      G.role('J', 'active').ptr('Asha', 'J').ptr('Ravi', 'J')
      t.step('meet', 'Both are at J. Each has walked A’s own road, B’s own road and the shared road once: the same distance, so they arrive in the same minute.', { minute: 7 })
    }),
})

const lines = scene({
  id: 'll-scene-lines',
  title: 'First years here, second years there, then join',
  blurb: 'One line of students becomes two, and one again. Nobody is copied, everybody moves once.',
  legend: { compare: 'next to be sent', active: 'joined the end of a line' },
  plan: `
one mixed line, two empty lines                // @start
while somebody is in the mixed line
  send the first to the end of the right line  // @send
join: line 2 behind the last of line 1         // @join`,
  run: () =>
    trace((t) => {
      const people: [string, number][] = [['Asha', 2], ['Ravi', 1], ['Ila', 1], ['Dev', 2], ['Om', 1]]
      const Q = t.queue('Q', 'the mixed line, with the year')
      people.forEach(([n, y]) => Q.push(`${n} ${y}`))
      const F = t.queue('F', 'first years')
      const S = t.queue('S', 'second years')
      Q.role(0, 'compare')
      t.step('start', 'The teacher wants first years in front, and everybody must keep their order.')
      for (const [n, y] of people) {
        for (const q of [Q, F, S]) q.clear()
        Q.pop()
        const to = y === 1 ? F : S
        to.push(n)
        to.role(to.length - 1, 'active')
        if (Q.length) Q.role(0, 'compare')
        t.step('send', `${n} is in year ${y} and goes to the end of that line. Whoever came earlier stands in front.`)
      }
      t.drop(Q)
      F.clear()
      S.clear()
      const all = S.items.map((c) => c.v)
      const first = F.items.map((c) => c.v)
      t.drop(S)
      t.drop(F)
      const J = t.queue('J', 'one line again')
      ;[...first, ...all].forEach((v) => J.push(v))
      J.role(3, 'active')
      t.step('join', 'Asha steps behind Om. That single move joins the two lines: Ravi, Ila, Om, Asha, Dev. In a list it is one arrow.')
    }),
})

const friends = scene({
  id: 'll-scene-friends',
  title: 'A double for every student, with the right best friend',
  blurb: 'Upper row: the students. Lower row: their doubles. An arrow leads to the best friend.',
  legend: { active: 'the double being worked on', compare: 'who it must point to', removed: 'wrong: a real student' },
  plan: `
TOO EARLY: set the friend while copying        // @early
FIRST make all the doubles                     // @make
THEN, for each student
  friend of the double ← double of the friend  // @set
no arrow leads back to the upper row           // @done`,
  run: () =>
    trace((t) => {
      const who = ['Asha', 'Ravi', 'Ila']
      const friend: Record<string, string> = { Asha: 'Ila', Ravi: 'Asha', Ila: 'Ravi' }
      const x = [8, 50, 92]
      const G = t.graph(
        'G',
        [...who.map((n, i) => ({ id: n, x: x[i], y: i === 1 ? 6 : 26 })), { id: 'Asha′', x: x[0], y: 94 }],
        who.map((n) => ({ from: n, to: friend[n] })),
        { label: 'students and doubles', directed: true },
      )
      G.role('Asha′', 'active').role('Ila', 'compare')
      t.step('early', 'Copy Asha first. The best friend is Ila, but Ila has no double yet. Pointing to the real Ila would tie the play to the real class.')
      G.addNode({ id: 'Ravi′', x: x[1], y: 74 })
      G.addNode({ id: 'Ila′', x: x[2], y: 94 })
      G.clear()
      t.step('make', 'So make all the doubles first, without friends. Now everybody who could be pointed to exists.')
      for (const n of who) {
        G.clear()
        G.addEdge(`${n}′`, `${friend[n]}′`)
        G.role(`${n}′`, 'active').role(`${friend[n]}′`, 'compare')
        t.step('set', `${n}’s friend is ${friend[n]}, so ${n}′ points to the double of ${friend[n]}.`)
      }
      G.clear()
      t.step('done', 'The lower row has the same shape as the upper one, and no arrow crosses between them. The copy stands on its own.')
    }),
})

export const scenes = [stops, train, photos, payments, marathon, track, word, papers, roads, lines, friends]
