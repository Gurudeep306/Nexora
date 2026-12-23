import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { checkArray, clampInt } from './kit'

/*
 * Interview playbook, part 1: the solving routine. Brute force first, then
 * the improvement, on the same input, with the work counted.
 */

/* ───────────── Two sum: every pair, then one pass with a map ───────────── */

export const intTwoSumRace: Algorithm = {
  id: 'int-two-sum-race',
  title: 'Two sum: brute force, then one pass',
  blurb: 'The same question answered twice. Count the checks each way.',
  legend: { compare: 'pair being checked', active: 'current value', found: 'the answer', done: 'already in the map' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '9 4 12 6 1 15 8', maxLen: 9 },
    { name: 'target', label: 'Target', type: 'number', default: '14', min: -200, max: 200 },
  ],
  random: () => {
    const a = rarr(rint(5, 8), 1, 20)
    const i = rint(0, a.length - 2)
    const j = rint(i + 1, a.length - 1)
    return { arr: list(a), target: String(a[i] + a[j]) }
  },
  code: {
    pseudo: `
function twoSumBrute(a, T)                 // try every pair: about n²/2 checks
  for i ← 0 to n − 1
    for j ← i + 1 to n − 1
      if a[i] + a[j] = T                   // @init,brute
        return (i, j)                      // @brute-hit

function twoSumMap(a, T)                   // one pass: n look-ups
  seen ← empty map (value → index)         // @hash-init
  for j ← 0 to n − 1
    need ← T − a[j]
    if need in seen                        // @look
      return (seen[need], j)               // @hit
    seen[a[j]] ← j                         // @store
  return none                              // @done`,
    cpp: `
pair<int,int> twoSumBrute(const vector<int>& a, int T) {
    int n = a.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] + a[j] == T)                    // @init,brute
                return {i, j};                       // @brute-hit
    return {-1, -1};
}
pair<int,int> twoSumMap(const vector<int>& a, int T) {
    unordered_map<int,int> seen;                     // @hash-init
    for (int j = 0; j < (int)a.size(); j++) {
        int need = T - a[j];
        auto it = seen.find(need);                   // @look
        if (it != seen.end()) return {it->second, j};// @hit
        seen[a[j]] = j;                              // @store
    }
    return {-1, -1};                                 // @done
}`,
    java: `
static int[] twoSumBrute(int[] a, int T) {
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] + a[j] == T)                    // @init,brute
                return new int[]{i, j};              // @brute-hit
    return new int[]{-1, -1};
}
static int[] twoSumMap(int[] a, int T) {
    Map<Integer,Integer> seen = new HashMap<>();     // @hash-init
    for (int j = 0; j < a.length; j++) {
        int need = T - a[j];
        Integer i = seen.get(need);                  // @look
        if (i != null) return new int[]{i, j};       // @hit
        seen.put(a[j], j);                           // @store
    }
    return new int[]{-1, -1};                        // @done
}`,
    python: `
def two_sum_brute(a, T):
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == T:          # @init,brute
                return i, j               # @brute-hit
    return None

def two_sum_map(a, T):
    seen = {}                             # @hash-init
    for j, x in enumerate(a):
        need = T - x
        if need in seen:                  # @look
            return seen[need], j          # @hit
        seen[x] = j                       # @store
    return None                           # @done`,
    js: `
function twoSumBrute(a, T) {
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++)
      if (a[i] + a[j] === T)                 // @init,brute
        return [i, j];                       // @brute-hit
  return null;
}
function twoSumMap(a, T) {
  const seen = new Map();                    // @hash-init
  for (let j = 0; j < a.length; j++) {
    const need = T - a[j];
    if (seen.has(need))                      // @look
      return [seen.get(need), j];            // @hit
    seen.set(a[j], j);                       // @store
  }
  return null;                               // @done
}`,
    c: `
/* brute force; the map version needs a hash table, which C lacks:
   values here are small, so an array indexed by value plays the map */
int two_sum_brute(const int *a, int n, int T, int *oi, int *oj) {
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] + a[j] == T) {                  // @init,brute
                *oi = i; *oj = j; return 1;          // @brute-hit
            }
    return 0;
}
int two_sum_map(const int *a, int n, int T, int *oi, int *oj) {
    int seen[401]; for (int v = 0; v < 401; v++) seen[v] = -1;  // @hash-init
    for (int j = 0; j < n; j++) {
        int need = T - a[j];
        if (need >= -200 && need <= 200 && seen[need + 200] >= 0) {  // @look
            *oi = seen[need + 200]; *oj = j; return 1;               // @hit
        }
        seen[a[j] + 200] = j;                        // @store
    }
    return 0;                                        // @done
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = checkArray(arr, 'Values', 2, 9)
      const T = clampInt(target, -200, 200, 'Target')
      const A = t.array('a', a, { label: 'a' })
      const meter = t.meter('checks', 'checks made', [
        { label: 'n', value: a.length },
        { label: 'n(n−1)/2', value: (a.length * (a.length - 1)) / 2 },
      ])
      meter.role = 'done' // a quiet counter: the cells carry the step
      t.step('init', `Brute force first: try every pair i < j and ask whether a[i] + a[j] = ${T}. Correct, and the easiest thing to say out loud.`, { T })
      let brute = -1
      outer: for (let i = 0; i < a.length; i++) {
        for (let j = i + 1; j < a.length; j++) {
          A.clear().ptr('i', i).ptr('j', j).role(i, 'compare').role(j, 'compare')
          meter.add(1)
          if (a[i] + a[j] === T) {
            A.role(i, 'found').role(j, 'found')
            t.step('brute-hit', `${a[i]} + ${a[j]} = ${T}. Found after ${meter.value} checks.`, { T, i, j, checks: meter.value })
            brute = meter.value
            break outer
          }
          t.step('brute', `${a[i]} + ${a[j]} = ${a[i] + a[j]}, not ${T}. Next pair.`, { T, i, j, checks: meter.value })
        }
      }
      if (brute < 0) brute = meter.value
      const seen = t.map('seen', { label: 'seen: value → index' })
      meter.value = 0
      A.clear().ptr('i', null).ptr('j', null)
      t.step('hash-init', `Now improve. For each a[j] the partner must be exactly ${T} − a[j]. Remember every value already passed in a map, so finding the partner is one look-up.`, { T })
      let found = false
      for (let j = 0; j < a.length; j++) {
        const need = T - a[j]
        A.clear().ptr('j', j).role(j, 'active')
        for (let k = 0; k < j; k++) A.role(k, 'done')
        seen.clear()
        meter.add(1)
        if (seen.has(need)) {
          t.step('look', `a[${j}] = ${a[j]} needs a partner ${T} − ${a[j]} = ${need}. Is ${need} in the map?`, { T, j, need, checks: meter.value })
          const i = seen.get(need) as number
          A.role(i, 'found').role(j, 'found')
          seen.mark(need, 'found')
          t.step('hit', `Yes: ${need} was at index ${i}. Answer (${i}, ${j}) after ${meter.value} look-ups, against ${brute} checks by brute force.`, { T, j, need, checks: meter.value })
          found = true
          break
        }
        t.step('look', `a[${j}] = ${a[j]} needs a partner ${T} − ${a[j]} = ${need}. Is ${need} in the map? Not yet.`, { T, j, need, checks: meter.value })
        seen.set(a[j], j).mark(a[j], 'best') // map rows stay quiet: a lit row lights key and value
        t.step('store', `Remember ${a[j]} at index ${j}, in case a later value needs it.`, { T, j, need, checks: meter.value })
      }
      if (!found) {
        A.clear()
        seen.clear()
        t.step('done', `No two values add up to ${T}. The map still did it in one pass of ${a.length} look-ups.`, { T, checks: meter.value })
      }
    }),
}

/* ───────────── Best day to buy and sell: keep the cheapest day so far ───────────── */

export const intStockOnePass: Algorithm = {
  id: 'int-stock-one-pass',
  title: 'Best buy and sell: one pass',
  blurb: 'Sell on day j at the best price seen before it: only the cheapest earlier day matters.',
  legend: { best: 'cheapest day so far', active: 'today', found: 'best trade' },
  inputs: [{ name: 'prices', label: 'Prices', type: 'array', default: '7 2 5 1 6 4 3 8 2 9 5', maxLen: 12 }],
  random: () => ({ prices: list(rarr(rint(6, 11), 1, 20)) }),
  code: {
    pseudo: `
function maxProfit(p)
  low ← p[0]; best ← 0                    // @init
  for j ← 1 to n − 1
    if p[j] < low: low ← p[j]             // @newmin
    else if p[j] − low > best             // @day
      best ← p[j] − low                   // @better
  return best                             // @done`,
    cpp: `
int maxProfit(const vector<int>& p) {
    int low = p[0], best = 0;                    // @init
    for (size_t j = 1; j < p.size(); j++) {
        if (p[j] < low) low = p[j];              // @newmin
        else if (p[j] - low > best)              // @day
            best = p[j] - low;                   // @better
    }
    return best;                                 // @done
}`,
    java: `
static int maxProfit(int[] p) {
    int low = p[0], best = 0;                    // @init
    for (int j = 1; j < p.length; j++) {
        if (p[j] < low) low = p[j];              // @newmin
        else if (p[j] - low > best)              // @day
            best = p[j] - low;                   // @better
    }
    return best;                                 // @done
}`,
    python: `
def max_profit(p):
    low, best = p[0], 0               # @init
    for x in p[1:]:
        if x < low: low = x           # @newmin
        elif x - low > best:          # @day
            best = x - low            # @better
    return best                       # @done`,
    js: `
function maxProfit(p) {
  let low = p[0], best = 0;                    // @init
  for (let j = 1; j < p.length; j++) {
    if (p[j] < low) low = p[j];                // @newmin
    else if (p[j] - low > best)                // @day
      best = p[j] - low;                       // @better
  }
  return best;                                 // @done
}`,
    c: `
int max_profit(const int *p, int n) {
    int low = p[0], best = 0;                    // @init
    for (int j = 1; j < n; j++) {
        if (p[j] < low) low = p[j];              // @newmin
        else if (p[j] - low > best)              // @day
            best = p[j] - low;                   // @better
    }
    return best;                                 // @done
}`,
  },
  run: ({ prices }) =>
    trace((t) => {
      const p = checkArray(prices, 'Prices', 2, 12, 0, 999)
      const A = t.array('p', p, { label: 'price on each day' })
      let low = 0
      let best = 0
      let bi = -1
      let bj = -1
      A.ptr('low', 0).role(0, 'best')
      t.step('init', `Day 0 costs ${p[0]}: so far it is the cheapest day to buy. No trade yet, so the best profit is 0.`, { low: p[0], best })
      for (let j = 1; j < p.length; j++) {
        A.clear().role(low, 'best').ptr('j', j).role(j, 'active')
        if (bi >= 0) A.role(bi, 'found').role(bj, 'found')
        A.role(low, 'best')
        if (p[j] < p[low]) {
          low = j
          A.ptr('low', j).role(j, 'best')
          t.step('newmin', `${p[j]} is cheaper than any earlier day. Any later sale does better buying here, so move low to day ${j}.`, { low: p[low], best })
          continue
        }
        const gain = p[j] - p[low]
        if (gain > best) {
          best = gain
          bi = low
          bj = j
          A.role(low, 'found').role(j, 'found')
          t.step('better', `Sell today at ${p[j]}, bought at ${p[low]}: profit ${gain}, the best so far.`, { low: p[low], best })
        } else t.step('day', `Selling today gives ${p[j]} − ${p[low]} = ${gain}, not more than ${best}.`, { low: p[low], best })
      }
      A.clear().ptr('j', null)
      if (bi >= 0) A.role(bi, 'found').role(bj, 'found')
      t.step('done', best > 0 ? `Best trade: buy on day ${bi} at ${p[bi]}, sell on day ${bj} at ${p[bj]}, profit ${best}. One pass, no pairs.` : 'Prices only fall, so no trade makes money: the answer is 0.', { best })
    }),
}

/* ───────────── Kadane: extend the run or start again ───────────── */

export const intKadane: Algorithm = {
  id: 'int-kadane',
  title: 'Largest sum of a contiguous run',
  blurb: 'At each value, the best run ending here either extends the previous run or starts fresh.',
  legend: { window: 'best run ending here', found: 'best run overall', active: 'current value' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '-2 1 -3 4 -1 2 1 -5 4', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 11), -9, 9)) }),
  code: {
    pseudo: `
function maxRun(a)
  cur ← a[0]; best ← a[0]                 // @init
  for i ← 1 to n − 1
    cur ← max(a[i], cur + a[i])           // @extend,restart
    best ← max(best, cur)                 // @best
  return best                             // @done`,
    cpp: `
long long maxRun(const vector<long long>& a) {
    long long cur = a[0], best = a[0];           // @init
    for (size_t i = 1; i < a.size(); i++) {
        cur = max(a[i], cur + a[i]);             // @extend,restart
        best = max(best, cur);                   // @best
    }
    return best;                                 // @done
}`,
    java: `
static long maxRun(long[] a) {
    long cur = a[0], best = a[0];                // @init
    for (int i = 1; i < a.length; i++) {
        cur = Math.max(a[i], cur + a[i]);        // @extend,restart
        best = Math.max(best, cur);              // @best
    }
    return best;                                 // @done
}`,
    python: `
def max_run(a):
    cur = best = a[0]                 # @init
    for x in a[1:]:
        cur = max(x, cur + x)         # @extend,restart
        best = max(best, cur)         # @best
    return best                       # @done`,
    js: `
function maxRun(a) {
  let cur = a[0], best = a[0];                 // @init
  for (let i = 1; i < a.length; i++) {
    cur = Math.max(a[i], cur + a[i]);          // @extend,restart
    best = Math.max(best, cur);                // @best
  }
  return best;                                 // @done
}`,
    c: `
long long max_run(const long long *a, int n) {
    long long cur = a[0], best = a[0];           // @init
    for (int i = 1; i < n; i++) {
        cur = a[i] > cur + a[i] ? a[i] : cur + a[i];   // @extend,restart
        if (cur > best) best = cur;              // @best
    }
    return best;                                 // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = checkArray(arr, 'Values', 1, 12)
      const A = t.array('a', a, { label: 'a' })
      let cur = a[0]
      let best = a[0]
      let start = 0
      let bl = 0
      let br = 0
      const show = (i: number) => {
        A.clear().range([
          { from: start, to: i, role: 'window', label: 'cur' },
          { from: bl, to: br, role: 'found', label: 'best' },
        ])
        A.ptr('i', i).role(i, 'active')
      }
      show(0)
      t.step('init', `The best run ending at index 0 is just ${a[0]}, and so is the best run so far.`, { cur, best })
      for (let i = 1; i < a.length; i++) {
        if (a[i] > cur + a[i]) {
          const prev = cur
          cur = a[i]
          start = i
          show(i)
          t.step('restart', `The run so far sums to ${prev}, which is negative: ${a[i]} alone beats ${prev} + ${a[i]} = ${prev + a[i]}, so start a new run at index ${i}.`, { cur, best })
        } else {
          cur += a[i]
          show(i)
          t.step('extend', `Carrying the run on is better than starting over: cur = ${cur - a[i]} + ${a[i]} = ${cur}.`, { cur, best })
        }
        if (cur > best) {
          best = cur
          bl = start
          br = i
          show(i)
          t.step('best', `${cur} beats the best so far: the best run is now indexes ${bl} to ${br}.`, { cur, best })
        }
      }
      A.clear().ptr('i', null).range([{ from: bl, to: br, role: 'found', label: 'best' }])
      t.step('done', `The largest sum of a contiguous run is ${best}, from index ${bl} to ${br}.`, { best })
    }),
}

export const algorithms1: Algorithm[] = [intTwoSumRace, intStockOnePass, intKadane]
