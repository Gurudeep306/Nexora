import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { ints, num } from './algorithms1'

/* Queues — animations, part 4: simulations. */

/* ───────────────────────── Time to buy tickets ───────────────────────── */

export const queTickets: Algorithm = {
  id: 'que-tickets',
  title: 'Time to buy tickets: watch the line, then count instead',
  blurb: 'Each second the front buys one ticket and rejoins the back if it wants more. The rounds keep the starting order, which gives a one-line formula.',
  legend: { active: 'buying now', found: 'person k is done', done: 'left with all tickets' },
  inputs: [
    { name: 'arr', label: 'Tickets wanted', type: 'array', default: '2 3 2 1', maxLen: 6 },
    { name: 'k', label: 'Person k (from 0)', type: 'number', default: '1', min: 0, max: 5 },
  ],
  random: () => {
    const n = rint(3, 5)
    return { arr: list(rarr(n, 1, 4)), k: String(rint(0, n - 1)) }
  },
  code: {
    pseudo: `
while true                                        // the simulation (slow)
  (i, left) ← dequeue; t ← t + 1                  // @buy
  if left > 1: enqueue (i, left − 1)              // @back
  else if i = k: return t                         // @done
total ← Σ min(t[i], t[k]) for i ≤ k
      + Σ min(t[i], t[k] − 1) for i > k           // the count (fast)   @formula`,
    cpp: `
queue<pair<int, int>> q;                          // (person, tickets left)
int t = 0;
while (true) {
    auto [i, left] = q.front(); q.pop(); t++;     // @buy
    if (left > 1) q.push({i, left - 1});          // @back
    else if (i == k) break;                       // @done
}
long long total = 0;                              // or count, in O(n):
for (int i = 0; i < n; i++)
    total += i <= k ? min(w[i], w[k]) : min(w[i], w[k] - 1);   // @formula`,
    java: `
int time = 0;
while (true) {
    int[] p = q.pollFirst(); time++;              // @buy
    if (p[1] > 1) { p[1]--; q.addLast(p); }       // @back
    else if (p[0] == k) break;                    // @done
}
long total = 0;                                   // or count, in O(n):
for (int i = 0; i < n; i++)
    total += i <= k ? Math.min(w[i], w[k]) : Math.min(w[i], w[k] - 1);   // @formula`,
    python: `
time = 0
while True:
    i, left = q.popleft(); time += 1              # @buy
    if left > 1: q.append((i, left - 1))          # @back
    elif i == k: break                            # @done
total = sum(min(x, w[k]) if i <= k else min(x, w[k] - 1)
            for i, x in enumerate(w))             # or count, in O(n)   @formula`,
    js: `
let time = 0;
while (true) {
  const i = id[head], left = rest[head++]; time++;   // @buy
  if (left > 1) { id.push(i); rest.push(left - 1); } // @back
  else if (i === k) break;                           // @done
}
let total = 0;                                       // or count, in O(n):
for (let i = 0; i < n; i++)
  total += i <= k ? Math.min(w[i], w[k]) : Math.min(w[i], w[k] - 1);   // @formula`,
    c: `
int time = 0;
while (1) {
    int i = id[head], left = rest[head++]; time++;   // @buy
    if (left > 1) { id[tail] = i; rest[tail++] = left - 1; }   // @back
    else if (i == k) break;                          // @done
}
long long total = 0;                                 /* or count, in O(n): */
for (int i = 0; i < n; i++) {
    long long cap = i <= k ? w[k] : w[k] - 1;
    total += w[i] < cap ? w[i] : cap;                // @formula
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const want = ints(arr, 'Tickets', 1, 5, 6)
      const K = num(k, 'k', 0, want.length - 1)
      const Q = t.queue('q', 'the line: person:tickets still wanted (front on the left)')
      const n = want.length
      want.forEach((w, i) => Q.push(`${i}:${w}`))
      let time = 0
      while (true) {
        Q.clear().role(0, 'active')
        const [i, left] = String(Q.peek()!.v).split(':').map(Number)
        time++
        t.step('buy', `Second ${time}: person ${i} buys one ticket.`, { time })
        Q.pop()
        if (left > 1) {
          Q.push(`${i}:${left - 1}`)
          Q.clear()
          t.step('back', `Person ${i} still wants ${left - 1}: to the back of the line.`, { time })
        } else if (i === K) {
          Q.clear()
          t.step('done', `Person ${K} has all ${want[K]} tickets after ${time} seconds.`, { time })
          break
        } else {
          Q.clear()
          t.step('back', `Person ${i} has all their tickets and leaves. Nobody else changes place.`, { time })
        }
      }
      const parts = want.map((x, i) => Math.min(x, i <= K ? want[K] : want[K] - 1))
      t.step('formula', `Count instead: person k finishes in round ${want[K]}. Those up to k buy min(t, ${want[K]}), those after k buy min(t, ${want[K] - 1}): ${parts.join(' + ')} = ${parts.reduce((s, x) => s + x, 0)}. O(n), not O(total tickets).`, { time, total: parts.reduce((s, x) => s + x, 0), n })
    }),
}

/* ───────────────────────── Round-robin scheduling ───────────────────────── */

export const queRoundRobin: Algorithm = {
  id: 'que-round-robin',
  title: 'Round-robin scheduling: one time slice, then the back of the line',
  blurb: 'The ready queue is a plain queue. Run the front for at most q units; if it is not done, it waits again behind everyone else.',
  legend: { active: 'running', done: 'finished', write: 'finish time' },
  inputs: [
    { name: 'arr', label: 'CPU bursts', type: 'array', default: '5 3 1 4', maxLen: 6 },
    { name: 'q', label: 'Time slice q', type: 'number', default: '2', min: 1, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(3, 5), 1, 6)), q: String(rint(1, 3)) }),
  code: {
    pseudo: `
queue every (process, burst); clock ← 0
while queue not empty
  (i, left) ← dequeue; run r ← min(q, left)      // @run
  clock ← clock + r
  if left > r: enqueue (i, left − r)              // not done   @back
  else: finish[i] ← clock                         // @finish`,
    cpp: `
while (!ready.empty()) {
    auto [i, left] = ready.front(); ready.pop();
    int r = min(q, left); clock += r;                  // @run
    if (left > r) ready.push({i, left - r});           // @back
    else finish[i] = clock;                            // @finish
}`,
    java: `
while (!ready.isEmpty()) {
    int[] p = ready.pollFirst();
    int r = Math.min(q, p[1]); clock += r;             // @run
    if (p[1] > r) { p[1] -= r; ready.addLast(p); }     // @back
    else finish[p[0]] = clock;                         // @finish
}`,
    python: `
while ready:
    i, left = ready.popleft()
    r = min(q, left); clock += r                  # @run
    if left > r: ready.append((i, left - r))      # @back
    else: finish[i] = clock                       # @finish`,
    js: `
while (head < id.length) {
  const i = id[head], l = left[head++];
  const r = Math.min(q, l); clock += r;           // @run
  if (l > r) { id.push(i); left.push(l - r); }    // @back
  else finish[i] = clock;                         // @finish
}`,
    c: `
while (size) {
    int i = id[head], l = left[head]; head = (head + 1) % n; size--;
    int r = l < q ? l : q; clock += r;            // @run
    if (l > r) { push(i, l - r); }                // @back
    else finish[i] = clock;                       // @finish
}`,
  },
  run: ({ arr, q }) =>
    trace((t) => {
      const b = ints(arr, 'Bursts', 1, 9, 6)
      const Qs = num(q, 'q', 1, 5)
      const n = b.length
      const Q = t.queue('ready', 'ready queue: process:time left (front on the left)')
      const F = t.array('finish', Array(n).fill(null), { label: 'finish time of each process' })
      b.forEach((x, i) => Q.push(`P${i}:${x}`))
      let clock = 0
      while (Q.length) {
        const [name, l] = String(Q.peek()!.v).split(':')
        const left = Number(l)
        const i = Number(name.slice(1))
        const r = Math.min(Qs, left)
        Q.clear().role(0, 'active')
        F.clear()
        t.step('run', `Clock ${clock}: ${name} runs for ${r} unit${r === 1 ? '' : 's'} (${left} left, slice ${Qs}).`, { clock, running: name })
        clock += r
        Q.pop()
        Q.clear()
        if (left > r) {
          Q.push(`${name}:${left - r}`)
          t.step('back', `Clock ${clock}: ${name} still needs ${left - r}. It goes to the back of the ready queue.`, { clock })
        } else {
          F.set(i, clock)
          F.role(i, 'write')
          t.step('finish', `Clock ${clock}: ${name} is done. Its finish time is ${clock}.`, { clock })
        }
      }
      F.clear()
      t.step('finish', `Finish times: ${F.values().join(' ')}. Short jobs finish early without waiting for long ones to end.`, { clock })
    }),
}

/* ───────────────────────── Two parties vote in turn ───────────────────────── */

export const queSenate: Algorithm = {
  id: 'que-senate',
  title: 'Two parties vote in turn: the earlier senator bans the other',
  blurb: 'One queue of turn positions per party. Compare the fronts: the one who acts first bans the other, then waits for the next round.',
  legend: { compare: 'the two who act next', removed: 'banned', new: 'back for the next round' },
  inputs: [{ name: 's', label: 'Senators (R or D)', type: 'string', default: 'RDDRDRRD' }],
  random: () => ({ s: Array.from({ length: rint(5, 8) }, () => (Math.random() < 0.5 ? 'R' : 'D')).join('') }),
  code: {
    pseudo: `
r ← positions of R; d ← positions of D
while both not empty
  a ← dequeue r; b ← dequeue d                    // @duel
  if a < b: enqueue a + n into r                  // R acts first, bans b   @rwins
  else: enqueue b + n into d                      // @dwins
the non-empty queue wins                          // @win`,
    cpp: `
while (!r.empty() && !d.empty()) {
    int a = r.front(), b = d.front(); r.pop(); d.pop();   // @duel
    if (a < b) r.push(a + n);                             // @rwins
    else d.push(b + n);                                   // @dwins
}
return r.empty() ? "Dire" : "Radiant";                    // @win`,
    java: `
while (!r.isEmpty() && !d.isEmpty()) {
    int a = r.pollFirst(), b = d.pollFirst();             // @duel
    if (a < b) r.addLast(a + n);                          // @rwins
    else d.addLast(b + n);                                // @dwins
}
return r.isEmpty() ? "Dire" : "Radiant";                  // @win`,
    python: `
while r and d:
    a, b = r.popleft(), d.popleft()               # @duel
    if a < b: r.append(a + n)                     # @rwins
    else: d.append(b + n)                         # @dwins
return 'Radiant' if r else 'Dire'                 # @win`,
    js: `
while (rh < r.length && dh < d.length) {
  const a = r[rh++], b = d[dh++];                 // @duel
  if (a < b) r.push(a + n);                       // @rwins
  else d.push(b + n);                             // @dwins
}
return rh < r.length ? 'Radiant' : 'Dire';        // @win`,
    c: `
while (rh < rt && dh < dt) {
    int a = r[rh++], b = d[dh++];                 // @duel
    if (a < b) r[rt++] = a + n;                   // @rwins
    else d[dt++] = b + n;                         // @dwins
}
puts(rh < rt ? "Radiant" : "Dire");               // @win`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).trim().toUpperCase()
      if (!/^[RD]{1,10}$/.test(str)) throw new Error('Use 1 to 10 letters, each R or D.')
      const n = str.length
      const R = t.queue('r', 'R senators: turn positions')
      const D = t.queue('d', 'D senators: turn positions')
      for (let i = 0; i < n; i++) (str[i] === 'R' ? R : D).push(i)
      while (R.length && D.length) {
        const a = R.peek()!.v as number
        const b = D.peek()!.v as number
        R.clear().role(0, 'compare')
        D.clear().role(0, 'compare')
        t.step('duel', `Next to act: R at turn ${a} and D at turn ${b}. ${a < b ? 'R' : 'D'} comes first.`, { r: R.length, d: D.length })
        R.pop()
        D.pop()
        R.clear()
        D.clear()
        if (a < b) {
          R.push(a + n)
          R.role(R.length - 1, 'new')
          t.step('rwins', `R (turn ${a}) bans D (turn ${b}), the opponent who would act soonest. R waits for next round as turn ${a + n}.`, { r: R.length, d: D.length })
        } else {
          D.push(b + n)
          D.role(D.length - 1, 'new')
          t.step('dwins', `D (turn ${b}) bans R (turn ${a}). D waits for next round as turn ${b + n}.`, { r: R.length, d: D.length })
        }
      }
      R.clear()
      D.clear()
      t.step('win', `${R.length ? 'Only R senators are left: Radiant wins' : 'Only D senators are left: Dire wins'}. Each duel removes one senator: O(n).`, { winner: R.length ? 'Radiant' : 'Dire' })
    }),
}

/* ───────────────────────── Rotting oranges ───────────────────────── */

export const queRotting: Algorithm = {
  id: 'que-rotting',
  title: 'Rotting oranges: BFS from every rotten orange at once',
  blurb: 'All rotten oranges start in the queue together. The queue serves minute 0, then minute 1, and so on: each minute is one wave.',
  legend: { active: 'spreading now', done: 'rotten' },
  inputs: [{ name: 'grid', label: 'Rows (0 empty, 1 fresh, 2 rotten)', type: 'string', default: '211 110 011' }],
  random: () => {
    const r = rint(3, 4)
    const c = rint(3, 4)
    const g = Array.from({ length: r }, () => Array.from({ length: c }, () => '0111'[rint(0, 3)]))
    g[rint(0, r - 1)][rint(0, c - 1)] = '2'
    return { grid: g.map((row) => row.join('')).join(' ') }
  },
  code: {
    pseudo: `
enqueue every rotten cell with minute 0; count fresh   // @start
while queue not empty
  (cell, m) ← dequeue                                  // @spread
  for each fresh neighbour: rot it, enqueue (it, m + 1)   // @rot
answer ← last minute, or −1 if fresh remain            // @done`,
    cpp: `
for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) if (g[i][j] == '2') q.push({i, j, 0}); else if (g[i][j] == '1') fresh++;   // @start
while (!q.empty()) {
    auto [i, j, m] = q.front(); q.pop(); last = m;     // @spread
    for (auto [a, b] : nbrs(i, j))
        if (g[a][b] == '1') { g[a][b] = '2'; fresh--; q.push({a, b, m + 1}); }   // @rot
}
return fresh ? -1 : last;                              // @done`,
    java: `
for (int x = 0; x < r * c; x++) if (g[x] == '2') { q[t] = x; tm[t++] = 0; } else if (g[x] == '1') fresh++;   // @start
while (h < t) {
    int cell = q[h], m = tm[h++]; last = m;            // @spread
    for (int nb : nbrs(cell))
        if (g[nb] == '1') { g[nb] = '2'; fresh--; q[t] = nb; tm[t++] = m + 1; }   // @rot
}
return fresh > 0 ? -1 : last;                          // @done`,
    python: `
q = deque((i, j, 0) for i in range(r) for j in range(c) if g[i][j] == '2')
fresh = sum(row.count('1') for row in g)       # @start
while q:
    i, j, m = q.popleft(); last = m               # @spread
    for a, b in nbrs(i, j):
        if g[a][b] == '1':
            g[a][b] = '2'; fresh -= 1; q.append((a, b, m + 1))   # @rot
return -1 if fresh else last                      # @done`,
    js: `
for (let x = 0; x < r * c; x++) if (g[x] === '2') { q[t] = x; tm[t++] = 0; } else if (g[x] === '1') fresh++;   // @start
while (h < t) {
  const cell = q[h], m = tm[h++]; last = m;       // @spread
  for (const nb of nbrs(cell))
    if (g[nb] === '1') { g[nb] = '2'; fresh--; q[t] = nb; tm[t++] = m + 1; }   // @rot
}
return fresh ? -1 : last;                         // @done`,
    c: `
for (int x = 0; x < r * c; x++) if (g[x] == '2') { q[t] = x; tm[t++] = 0; } else if (g[x] == '1') fresh++;   // @start
while (h < t) {
    int cell = q[h], m = tm[h++]; last = m;       // @spread
    for (int k = 0; k < 4; k++) { int nb = nbr(cell, k);
        if (nb >= 0 && g[nb] == '1') { g[nb] = '2'; fresh--; q[t] = nb; tm[t++] = m + 1; } }   // @rot
}
return fresh ? -1 : last;                         // @done`,
  },
  run: ({ grid }) =>
    trace((t) => {
      const rows = String(grid).trim().split(/[\s,;]+/).filter(Boolean)
      if (!rows.length || rows.length > 5) throw new Error('Give 1 to 5 rows.')
      const c = rows[0].length
      if (c < 1 || c > 6 || rows.some((r) => r.length !== c || !/^[012]+$/.test(r))) throw new Error('Rows must be equal, 1 to 6 digits of 0, 1 and 2.')
      const r = rows.length
      const g = rows.map((row) => [...row])
      const show = (ch: string) => (ch === '0' ? '' : ch === '1' ? 'fresh' : 'rot')
      const G = t.grid('g', g.map((row) => row.map(show)), { label: 'the box of oranges' })
      const Q = t.queue('q', 'queue: row,col @ minute (front on the left)')
      const minute: number[][] = g.map((row) => row.map(() => -1))
      let fresh = 0
      const paint = () => {
        G.clear()
        for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] === '2') G.role(i, j, 'done')
        Q.clear()
      }
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
        if (g[i][j] === '2') {
          Q.push(`${i},${j}@0`)
          minute[i][j] = 0
        } else if (g[i][j] === '1') fresh++
      }
      paint()
      t.step('start', `Every rotten orange enters the queue at minute 0, together. ${fresh} fresh orange${fresh === 1 ? '' : 's'}.`, { fresh, minute: 0 })
      let last = 0
      while (Q.length) {
        const [pos, mm] = String(Q.peek()!.v).split('@')
        const [i, j] = pos.split(',').map(Number)
        const m = Number(mm)
        last = m
        Q.pop()
        const rotted: string[] = []
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (a < 0 || a >= r || b < 0 || b >= c || g[a][b] !== '1') continue
          g[a][b] = '2'
          fresh--
          minute[a][b] = m + 1
          G.set(a, b, `rot ${m + 1}`)
          Q.push(`${a},${b}@${m + 1}`)
          rotted.push(`(${a}, ${b})`)
        }
        paint()
        G.role(i, j, 'active')
        if (rotted.length) {
          t.step('rot', `(${i}, ${j}) rotted at minute ${m}. At minute ${m + 1} it rots ${rotted.join(' and ')}; they join the back.`, { fresh, minute: m })
        } else {
          t.step('spread', `(${i}, ${j}) at minute ${m} has no fresh neighbour.`, { fresh, minute: m })
        }
      }
      paint()
      t.step('done', fresh ? `The queue is empty but ${fresh} fresh orange${fresh === 1 ? '' : 's'} never met rot: −1.` : `Every orange is rotten after ${last} minute${last === 1 ? '' : 's'}. Each cell entered the queue at most once: O(rc).`, { fresh, answer: fresh ? -1 : last })
    }),
}

/* ───────────────────────── Printer queue ───────────────────────── */

export const quePrinter: Algorithm = {
  id: 'que-printer',
  title: 'Printer queue with priorities: higher waiting? go to the back',
  blurb: 'The printer takes the front job. If a more urgent job is waiting, the taken job goes to the back; otherwise it prints.',
  legend: { active: 'taken by the printer', compare: 'a more urgent job', done: 'printed', found: 'job m printed' },
  inputs: [
    { name: 'arr', label: 'Priorities (1 to 9)', type: 'array', default: '1 1 9 1 1 1', maxLen: 7 },
    { name: 'm', label: 'Watch job m (from 0)', type: 'number', default: '0', min: 0, max: 6 },
  ],
  random: () => {
    const n = rint(4, 6)
    return { arr: list(rarr(n, 1, 4)), m: String(rint(0, n - 1)) }
  },
  code: {
    pseudo: `
loop
  (p, i) ← dequeue                                  // @take
  if some waiting priority > p: enqueue (p, i)      // @skip
  else: print it; minutes++; if i = m: stop         // @print`,
    cpp: `
while (true) {
    auto [p, i] = q.front(); q.pop();                // @take
    if (higherWaiting(p)) { q.push({p, i}); continue; }   // @skip
    minutes++; cnt[p]--; if (i == m) break;          // @print
}`,
    java: `
while (true) {
    int[] job = q.pollFirst();                       // @take
    if (higherWaiting(job[0])) { q.addLast(job); continue; }   // @skip
    minutes++; cnt[job[0]]--; if (job[1] == m) break;   // @print
}`,
    python: `
while True:
    p, i = q.popleft()                            # @take
    if any(cnt[x] for x in range(p + 1, 10)):
        q.append((p, i)); continue                # @skip
    minutes += 1; cnt[p] -= 1
    if i == m: break                              # @print`,
    js: `
while (true) {
  const p = pr[head], i = job[head++];            // @take
  if (higherWaiting(p)) { pr.push(p); job.push(i); continue; }   // @skip
  minutes++; cnt[p]--; if (i === m) break;        // @print
}`,
    c: `
while (1) {
    int p = pr[head], i = job[head]; pop();       // @take
    if (higher_waiting(p)) { push(p, i); continue; }   // @skip
    minutes++; cnt[p]--; if (i == m) break;       // @print
}`,
  },
  run: ({ arr, m }) =>
    trace((t) => {
      const pr = ints(arr, 'Priorities', 1, 9, 7)
      const M = num(m, 'm', 0, pr.length - 1)
      const Q = t.queue('q', 'jobs: job#priority (front on the left)')
      const P = t.array('printed', [], { label: 'printed, in order' })
      pr.forEach((p, i) => Q.push(`${i}#${p}`))
      const cnt = Array(10).fill(0)
      for (const p of pr) cnt[p]++
      let minutes = 0
      for (let guard = 0; guard < 40; guard++) {
        const [i, p] = String(Q.peek()!.v).split('#').map(Number)
        Q.clear().role(0, 'active')
        P.clear()
        const hi = Q.items.findIndex((c) => Number(String(c.v).split('#')[1]) > p)
        if (hi >= 0) {
          Q.role(hi, 'compare')
          t.step('skip', `Job ${i} (priority ${p}) is taken, but job ${String(Q.items[hi].v).split('#')[0]} with priority ${String(Q.items[hi].v).split('#')[1]} is waiting. Job ${i} goes to the back.`, { minutes })
          Q.pop()
          Q.push(`${i}#${p}`)
          continue
        }
        t.step('take', `Job ${i} (priority ${p}): nothing more urgent is waiting.`, { minutes })
        Q.pop()
        Q.clear()
        cnt[p]--
        minutes++
        P.push(`${i}#${p}`)
        P.role(P.values().length - 1, i === M ? 'found' : 'done')
        t.step('print', i === M ? `Job ${M} prints at minute ${minutes}. Done.` : `Job ${i} prints at minute ${minutes}.`, { minutes })
        if (i === M) break
      }
      Q.clear()
      P.clear()
      t.step('print', `Answer: ${minutes}. Priorities are 1 to 9, so a count per priority answers "anything more urgent?" in O(1).`, { minutes })
    }),
}

export const algorithms4: Algorithm[] = [queTickets, queRoundRobin, queSenate, queRotting, quePrinter]
