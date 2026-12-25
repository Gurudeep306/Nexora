import { trace } from '../../../engine/tracer'
import { count, scene } from '../plan-scene'

/* Heaps — one everyday scene per lesson: the problem, played on real values. */

const gap = scene({
  id: 'heap-scene-gap',
  title: 'The first patient is called: who fills the empty chair?',
  blurb: 'Moving up the next most urgent one leaves a hole. Moving up the last one does not.',
  legend: { active: 'moves now', compare: 'compared', removed: 'the hole' },
  plan: `
the top is called, its chair is empty          // @call
FIRST IDEA: the smaller child moves up, again and again // @climb
  the hole ends in the middle of the last row  // @hole
SECOND IDEA: the last one takes the top chair  // @last
  it sinks below its smaller child             // @sink
  no child is smaller: it stays                // @stay`,
  run: () =>
    trace((t) => {
      const start = [1, 2, 4, 3, 9, 6]
      const T = t.tree('T', { label: 'urgency, 1 is the most urgent' })
      let ids = T.fromHeap(start)
      T.role(ids[0], 'compare')
      t.step('call', 'Patient 1 is called and leaves. The top chair is empty.')
      T.set(ids[0], 2)
      T.set(ids[1], 3)
      T.clear().role(ids[1], 'active')
      t.step('climb', 'First idea: 2 moves up, then 3 moves up behind it. The order is right everywhere.')
      T.set(ids[3], '–')
      T.clear().role(ids[3], 'removed')
      t.step('hole', 'But now there is a hole at the left of the last row. The heap lives in an array, and an array with a hole is no longer a heap.')
      t.drop(T)
      const a = [6, 2, 4, 3, 9]
      const U = t.tree('U', { label: 'the same heap, second idea' })
      ids = U.fromHeap(a)
      U.role(ids[0], 'active')
      t.step('last', 'Second idea: the last patient, 6, takes the top chair. No hole, the shape is right at once. Only 6 is in the wrong place.')
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        if (l >= a.length) break
        const r = l + 1
        const c = r < a.length && a[r] < a[l] ? r : l
        if (a[c] >= a[i]) break
        ;[a[i], a[c]] = [a[c], a[i]]
        U.set(ids[i], a[i])
        U.set(ids[c], a[c])
        U.clear().role(ids[c], 'active').role(ids[i], 'compare')
        t.step('sink', `${a[c]} changes places with its smaller child, ${a[i]}. Taking the smaller one keeps the other child in order too.`)
        i = c
      }
      U.clear().role(ids[i], 'active')
      t.step('stay', `${a[i]} has no smaller child any more. One way down was repaired, and everybody else kept their chair.`)
    }),
})

const stairs = scene({
  id: 'heap-scene-stairs',
  title: 'Who has to walk far? Climbing against sinking',
  blurb: 'Under each node: the most steps it may have to walk. Add them up.',
  legend: { window: 'counted now', active: 'counted now', done: 'counted' },
  plan: `
CLIMB: each one may go up to the top           // @climb
  the last row is the largest, and walks most  // @many
SINK: each one may go down to the last row     // @sink
  the last row is the largest, and stays put   // @few`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: '15 values, most steps under each' })
      const ids = T.fromHeap(Array.from({ length: 15 }, () => '·'))
      const depth = (i: number) => Math.floor(Math.log2(i + 1))
      const run = (f: (i: number) => number, a: string, b: string, say: (row: number, n: number, each: number, sum: number) => string) => {
        ids.forEach((id) => T.note(id, null))
        T.clear()
        let sum = 0
        for (let row = 0; row < 4; row++) {
          T.clear()
          const lo = 2 ** row - 1
          for (let i = lo; i <= 2 * lo; i++) {
            sum += f(i)
            T.note(ids[i], String(f(i)))
          }
          t.step(row === 3 ? b : a, say(row, 2 ** row, f(lo), sum), { steps: sum })
        }
      }
      run(depth, 'climb', 'many', (row, n, each, sum) =>
        row === 3 ? `The last row has ${n} values, more than all rows above together, and each may climb ${each} steps. Total: ${sum}.` : `Adding one after another: ${count(n, 'value')} in row ${row}, each may climb up to ${count(each, 'step')}.`)
      run((i) => 3 - depth(i), 'sink', 'few', (row, n, each, sum) =>
        row === 3 ? `The ${n} values in the last row have nowhere to go: 0 steps. Total: ${sum} instead of 34. For a million values it is under 1 million steps instead of about 18 million.` : `Now let them sink instead: ${count(n, 'value')} in row ${row}, each at most ${count(each, 'step')} down.`)
    }),
})

const forget = scene({
  id: 'heap-scene-forget',
  title: 'Sort by taking the largest: what is forgotten each time?',
  blurb: 'Find the largest, put it at the end, start again. Count the looks.',
  legend: { active: 'the largest left', done: 'in its final place', window: 'read again' },
  plan: `
read everything that is left                   // @scan
  the largest goes to the end of the row       // @place
start again, and remember nothing              // @again
one value is left: sorted                      // @done`,
  run: () =>
    trace((t) => {
      const v = [5, 9, 3, 8, 7, 2]
      const A = t.array('A', v, { label: 'readings', bars: true })
      let looks = 0
      for (let end = v.length - 1; end > 0; end--) {
        const cur = A.values() as number[]
        let m = 0
        for (let i = 0; i <= end; i++) if (cur[i] > cur[m]) m = i
        looks += end
        A.clear()
        for (let i = end + 1; i < v.length; i++) A.role(i, 'done')
        A.role(m, 'active')
        A.range([{ from: 0, to: end, role: 'window' }])
        t.step(end === v.length - 1 ? 'scan' : 'again', `${end === v.length - 1 ? 'Read all values' : `Read the ${end + 1} that are left`}: ${count(end, 'comparison')}. The largest is ${cur[m]}.${end === v.length - 2 ? ' We compared these with each other a moment ago, and kept nothing of it.' : ''}`, { comparisons: looks })
        A.swap(m, end)
        A.clear()
        for (let i = end + 1; i < v.length; i++) A.role(i, 'done')
        A.role(end, 'active')
        A.range([])
        t.step('place', `${A.get(end)} changes places with the last one. That place is final.`, { comparisons: looks })
      }
      A.clear()
      for (let i = 0; i < v.length; i++) A.role(i, 'done')
      t.step('done', `Sorted with ${looks} comparisons and no second array. For a million values it would be 500 billion. A heap keeps what it has learned, so finding the next largest takes about 40 comparisons at most instead of a million.`, { comparisons: looks })
    }),
})

const flip = scene({
  id: 'heap-scene-flip',
  title: 'The same three pushes, two different answers',
  blurb: 'Push 5, 2, 8 and pop until it is empty. The default order depends on the language.',
  legend: { active: 'comes out first' },
  plan: `
push 5, 2, 8 and pop three times
  C++: the largest comes first                 // @cpp
  Java, Python: the smallest comes first       // @min
want the largest in Python? push −5, −2, −8    // @minus
  pop, and turn the sign again                 // @back`,
  run: () =>
    trace((t) => {
      const G = t.grid('G', [['', '', ''], ['', '', ''], ['', '', '']], { label: 'order in which they come out', rowLabels: ['C++', 'Java', 'Python'], colLabels: ['1st', '2nd', '3rd'] })
      const fill = (r: number, v: (number | string)[]) => v.forEach((x, c) => G.set(r, c, x))
      fill(0, [8, 5, 2])
      G.role(0, 0, 'active')
      t.step('cpp', 'C++: a priority_queue gives 8 first. If your solution needs the smallest, the answer is wrong, and no error is shown.')
      fill(1, [2, 5, 8])
      G.clear()
      G.role(1, 0, 'active')
      t.step('min', 'Java: a PriorityQueue gives 2 first.')
      fill(2, [2, 5, 8])
      G.clear()
      G.role(2, 0, 'active')
      t.step('min', 'Python: heapq gives 2 first as well.')
      fill(2, ['−8', '−5', '−2'])
      G.clear()
      G.role(2, 0, 'active')
      t.step('minus', 'Need the largest from heapq? Push the numbers with a minus. The smallest of −5, −2, −8 is −8.')
      fill(2, [8, 5, 2])
      t.step('back', 'Turn the sign again after each pop: 8, 5, 2. One small test like this before you start saves a long search for a mistake.')
    }),
})

const bouncer = scene({
  id: 'heap-scene-bar',
  title: 'Three seats for the best: who sits next to the door?',
  blurb: 'Two ways to seat the best three. Count who has to be asked when a new score comes.',
  legend: { active: 'the new score', compare: 'asked', dim: 'does not get in' },
  plan: `
best one at the door: a new score comes        // @maxdoor
  who must leave? ask all seats                // @askall
weakest one at the door: a new score comes     // @mindoor
  not better than the weakest: goes home       // @home
  better: they change places                   // @swap`,
  run: () =>
    trace((t) => {
      const N = t.array('N', [8, 1, 9], { label: 'new scores' })
      const S = t.array('S', [9, 7, 5], { label: 'seats, the best at the door (left)' })
      let asked = 0
      N.role(0, 'active')
      S.role(0, 'compare')
      t.step('maxdoor', '8 arrives. At the door sits 9, the best of all. That says nothing: 8 is lower than 9 and may still belong here.', { asked: ++asked })
      asked += 2
      S.clear().role(1, 'compare').role(2, 'compare')
      t.step('askall', 'So the others must be asked too, to find the weakest. With a hundred seats, that is a hundred questions for every new score.', { asked })
      t.drop(S)
      const M = t.array('M', [5, 7, 9], { label: 'seats, the weakest at the door (left)' })
      asked = 1
      M.role(0, 'compare')
      t.step('mindoor', 'Turn it round: the weakest sits at the door. 8 arrives and asks only 5.', { asked })
      M.set(0, 7)
      M.set(1, 8)
      M.clear().role(0, 'compare')
      N.clear().role(0, 'done')
      t.step('swap', '8 is better, so 5 leaves. The new weakest, 7, comes to the door.', { asked })
      asked++
      N.role(1, 'active')
      t.step('home', '1 arrives and asks 7. Not better, so it goes home after one question. In a long list almost everyone does.', { asked })
      asked++
      N.role(1, 'dim').role(2, 'active')
      M.set(0, 8)
      M.set(1, 9)
      t.step('swap', 'The second 9 arrives, beats 7 and gets in. So for the largest k, keep a heap with the SMALLEST on top.', { asked })
    }),
})

const shops = scene({
  id: 'heap-scene-shops',
  title: 'Three shops, one list of sales in order of time',
  blurb: 'Only the first sale of each shop can be next. Remember those three.',
  legend: { active: 'the earliest', compare: 'the shop sends its next one' },
  plan: `
write down the first sale of each shop         // @fronts
take the earliest one                          // @take
  only its own shop sends a new one            // @refill
  that shop has nothing left                   // @empty
nothing is written down any more: done         // @done`,
  run: () =>
    trace((t) => {
      const data: Record<string, number[]> = { A: [9, 14], B: [10, 11], C: [12] }
      const qs = Object.fromEntries(Object.keys(data).map((k) => [k, t.queue(k, `shop ${k}`)]))
      for (const k in data) data[k].forEach((x) => qs[k].push(x))
      const F = t.array('F', [], { label: 'the first of each shop, earliest on the left' })
      const R = t.array('R', [], { label: 'the company’s list' })
      let front: [number, string][] = []
      for (const k in data) front.push([data[k][0], k])
      const draw = () => {
        front.sort((a, b) => a[0] - b[0])
        F.cells = []
        F.clear()
        front.forEach(([x, k]) => F.push(`${x} ${k}`))
      }
      draw()
      t.step('fronts', 'Each shop’s list is in order of time. So the earliest sale of all must be the first of some shop: 9, 10 or 12.')
      while (front.length) {
        F.role(0, 'active')
        const [x, k] = front[0]
        t.step('take', `The earliest is ${x} o’clock, from shop ${k}.`)
        R.push(x)
        qs[k].pop()
        data[k].shift()
        front = front.slice(1)
        if (data[k].length) {
          front.push([data[k][0], k])
          draw()
          qs[k].role(0, 'compare')
          t.step('refill', `Shop ${k} sends its next one, ${data[k][0]}. The other shops have not changed, so they are not asked again.`)
          qs[k].clear()
        } else {
          draw()
          t.step('empty', `Shop ${k} has nothing left. ${front.length ? `${count(front.length, 'shop')} still in the race.` : 'It was the last one.'}`)
        }
      }
      t.step('done', `The list is ${R.values().join(', ')}. The job in the middle, "earliest out, one new in", is exactly what a heap does. With 50 shops it takes about 6 steps instead of 50 looks.`)
    }),
})

const flats = scene({
  id: 'heap-scene-flats',
  title: 'What does a normal flat cost here?',
  blurb: 'One palace spoils the average. The middle price does not move much.',
  legend: { active: 'the new price', compare: 'the two values at the cut' },
  plan: `
the average: one palace pulls it up            // @mean
the median: half are cheaper, half are dearer  // @median
cut the row in the middle                      // @cut
  a new price goes into its half               // @add
  only the two values at the cut are needed    // @two`,
  run: () =>
    trace((t) => {
      const A = t.array('A', [40, 42, 45, 48, 900], { label: 'prices in lakh, sorted' })
      A.role(4, 'compare')
      t.step('mean', 'The average is (40 + 42 + 45 + 48 + 900) / 5 = 215. Nobody here can buy or sell for 215.', { average: 215 })
      A.clear().role(2, 'active')
      t.step('median', 'The middle price is 45: two flats are cheaper, two are dearer. If the palace cost 9,000, the middle would still be 45.', { median: 45 })
      A.clear()
      t.drop(A)
      const L = t.array('L', [40, 42, 45], { label: 'lower half' })
      const U = t.array('U', [48, 900], { label: 'upper half' })
      L.role(2, 'compare')
      t.step('cut', 'Cut the row in the middle. The median is the largest of the lower half.', { median: 45 })
      U.insert(0, 46)
      L.clear()
      U.role(0, 'active')
      t.step('add', 'A flat for 46 is listed. It is dearer than 45, so it goes into the upper half. Now both halves have three.', { median: '?' })
      U.clear().role(0, 'compare')
      L.role(2, 'compare')
      t.step('two', 'With 6 flats the median lies between 45 and 46: 45.5. Only the largest of the lower half and the smallest of the upper half were needed. Two heaps keep exactly those two on top.', { median: 45.5 })
    }),
})

const rooms = scene({
  id: 'heap-scene-rooms',
  title: 'How many rooms do these classes need?',
  blurb: 'Classes in order of their start. Ask only the room that gets free first.',
  legend: { active: 'the class placed now' },
  plan: `
take the classes in order of their start
no room gets free in time: open a new one      // @open
the room that gets free first is free: use it  // @reuse
rooms opened = rooms needed                    // @done`,
  run: () =>
    trace((t) => {
      const cls: [string, number, number][] = [['A', 9, 11], ['B', 9, 10], ['C', 10, 12], ['D', 11, 13], ['E', 11, 12]]
      const G = t.grid('G', Array.from({ length: 3 }, () => ['', '', '', '']), { label: 'rooms by hour', rowLabels: ['room 1', 'room 2', 'room 3'], colLabels: ['9', '10', '11', '12'] })
      const end: number[] = []
      for (const [n, s, e] of cls) {
        G.clear()
        let r = -1
        end.forEach((x, i) => {
          if (r < 0 || x < end[r]) r = i
        })
        const ok = r >= 0 && end[r] <= s
        const was = r >= 0 ? end[r] : 0
        const name = r + 1
        if (!ok) {
          r = end.length
          end.push(e)
        } else end[r] = e
        for (let h = s; h < e; h++) G.set(r, h - 9, n)
        G.role(r, s - 9, 'active')
        t.step(ok ? 'reuse' : 'open', ok ? `Class ${n}, ${s} to ${e}: room ${name} gets free first, at ${was}. That is in time, so use it again.` : end.length === 1 ? `Class ${n}, ${s} to ${e}: no room is open yet. Open room 1.` : `Class ${n}, ${s} to ${e}: the first room to get free is room ${name}, at ${was}. Too late. If even that one is busy, all are. Open room ${r + 1}.`, { rooms: end.length })
      }
      G.clear()
      t.step('done', `${end.length} rooms are enough, and fewer are not: at 11 o’clock ${cls.filter(([, s, e]) => s <= 11 && e > 11).length} classes run at the same time. Each class asked one question, "which room gets free first?"`, { rooms: end.length })
    }),
})

export const scenes = [gap, stairs, forget, flip, bouncer, shops, flats, rooms]
