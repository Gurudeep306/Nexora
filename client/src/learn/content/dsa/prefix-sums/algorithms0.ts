import { list, rarr, rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { pairs } from './algorithms1'

/* Prefix sums, the opening lesson: towns on a highway, their roads and their kilometre stones. */

export const preMilestones: Algorithm = {
  id: 'pre-milestones',
  title: 'Kilometre stones: the distance between two towns',
  story: true,
  blurb: 'Each trip is measured twice: by adding the roads on the way, and by subtracting two stones.',
  legend: { active: 'road being added', compare: 'road or stones read', write: 'new stone', done: 'the fast way', dim: 'the slow way' },
  inputs: [
    { name: 'roads', label: 'Roads between neighbouring towns (km)', type: 'array', default: '40 25 60 15 30 50 20', maxLen: 8 },
    { name: 'trips', label: 'Trips "from to; from to"', type: 'string', default: '1 5; 0 4; 2 7' },
  ],
  random: () => {
    const n = rint(5, 8)
    const a = rint(0, 2)
    const b = rint(1, 3)
    return { roads: list(rarr(n, 5, 60)), trips: `${a} ${rint(a + 1, n)}; ${b} ${rint(b + 1, n)}` }
  },
  code: {
    pseudo: `
stone[0] ← 0                              // @start
for each road i
  stone[i + 1] ← stone[i] + road[i]       // @stone
for each trip (from, to)
  slow: add road[from] … road[to − 1]     // @add
  fast: stone[to] − stone[from]           // @subtract`,
    cpp: `
vector<int> stone(n + 1, 0);              // @start
for (int i = 0; i < n; i++)
    stone[i + 1] = stone[i] + road[i];    // @stone
for (auto [from, to] : trips) {
    int slow = 0;
    for (int i = from; i < to; i++) slow += road[i];   // @add
    int fast = stone[to] - stone[from];   // @subtract
}`,
    java: `
int[] stone = new int[n + 1];             // @start
for (int i = 0; i < n; i++)
    stone[i + 1] = stone[i] + road[i];    // @stone
for (int[] t : trips) {
    int slow = 0;
    for (int i = t[0]; i < t[1]; i++) slow += road[i];   // @add
    int fast = stone[t[1]] - stone[t[0]]; // @subtract
}`,
    python: `
stone = [0]                               # @start
for km in road:
    stone.append(stone[-1] + km)          # @stone
for frm, to in trips:
    slow = sum(road[frm:to])              # @add
    fast = stone[to] - stone[frm]         # @subtract`,
    js: `
const stone = [0];                        // @start
for (const km of road)
  stone.push(stone[stone.length - 1] + km);   // @stone
for (const [from, to] of trips) {
  let slow = 0;
  for (let i = from; i < to; i++) slow += road[i];   // @add
  const fast = stone[to] - stone[from];   // @subtract
}`,
    c: `
int stone[MAXN + 1] = {0};                // @start
for (int i = 0; i < n; i++)
    stone[i + 1] = stone[i] + road[i];    // @stone
for (int q = 0; q < trips; q++) {
    int slow = 0;
    for (int i = from[q]; i < to[q]; i++) slow += road[i];   // @add
    int fast = stone[to[q]] - stone[from[q]];   // @subtract
}`,
  },
  run: ({ roads, trips }) =>
    trace((t) => {
      const a = roads as number[]
      const n = a.length
      if (n < 2 || a.some((x) => !Number.isInteger(x) || x < 1 || x > 500)) throw new Error('Give 2 to 8 roads of 1 to 500 km.')
      const ts = pairs(trips, n + 1, 3)
      if (ts.some(([f, g]) => f === g)) throw new Error('A trip needs two different towns.')
      const R = t.array('roads', a, { label: 'road i joins town i to town i + 1 (km)' })
      const S = t.array('stones', Array.from({ length: n + 1 }, (_, i) => (i ? '' : 0)), { label: 'stone at town i (km from the start)' })
      const slow = t.meter('slow', 'roads added, the slow way')
      slow.role = 'dim'
      const fast = t.meter('fast', 'stones read, the fast way')
      fast.role = 'done'
      const st = [0]
      S.role(0, 'write')
      t.step('start', `Town 0 is the start of the highway, so its stone says 0. The ${n} roads lead to ${n} more towns.`)
      a.forEach((km, i) => {
        st.push(st[i] + km)
        R.clear().role(i, 'compare')
        S.clear().role(i + 1, 'write').set(i + 1, st[i + 1])
        t.step('stone', `Drive road ${i}: ${st[i]} + ${km} = ${st[i + 1]}. Town ${i + 1} gets the stone ${st[i + 1]}.`, { town: i + 1 })
      })
      for (const [f, g] of ts) {
        S.clear()
        let sum = 0
        for (let i = f; i < g; i++) {
          sum += a[i]
          slow.add()
          R.clear().role(i, 'active').range([{ from: f, to: g - 1, role: 'window', label: `town ${f} to ${g}` }])
          t.step('add', `Town ${f} to town ${g}, adding roads: ${i === f ? `the first is ${a[i]}` : `${sum - a[i]} + ${a[i]} = ${sum}`} km.`, { from: f, to: g, sum })
        }
        R.clear()
        fast.add(2)
        S.role(f, 'compare').role(g, 'compare')
        t.step('subtract', `With the stones: ${st[g]} − ${st[f]} = ${st[g] - st[f]} km. The same answer from two stones, not ${g - f} road${g - f > 1 ? 's' : ''}.`, { from: f, to: g, km: st[g] - st[f] })
        R.range([])
      }
    }),
}
