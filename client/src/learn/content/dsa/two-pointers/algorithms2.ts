import { trace } from '../../../engine/tracer'
import type { Algorithm, Range } from '../../../engine/types'
import { list, rarr, rint, sorted } from '../../../algorithms/util'
import { int, nums } from './algorithms1'

/*
 * Two pointers, part 2: 3-sum, partitioning (even/odd, Dutch flag), merging
 * sorted arrays, and the water problems.
 */

/* ───────────────────────── 3-sum ───────────────────────── */

export const tpThreeSum: Algorithm = {
  id: 'tp-three-sum',
  title: '3-sum: fix one value, then a pair search on the rest',
  blurb: 'Sort. For each i, look for a pair after i that sums to −a[i] with two pointers. Skipping equal values at every pointer keeps each triple unique.',
  legend: { active: 'fixed value a[i]', compare: 'the pair tried', found: 'a triple', dim: 'done with' },
  inputs: [{ name: 'arr', label: 'Values (sorted for you)', type: 'array', default: '-4 -1 -1 0 1 2 2', maxLen: 10 }],
  random: () => ({ arr: list(sorted(rarr(rint(6, 9), -6, 6))) }),
  code: {
    pseudo: `
function threeSum(a)
  sort a                                                 // @init
  for i ← 0 to n − 3
    if i > 0 and a[i] = a[i − 1]: continue               // @skip-i
    lo ← i + 1; hi ← n − 1                               // @fix
    while lo < hi
      s ← a[i] + a[lo] + a[hi]                           // @sum
      if s < 0: lo ← lo + 1
      else if s > 0: hi ← hi − 1
      else
        report (a[i], a[lo], a[hi])                      // @found
        move lo and hi past equal values
  return all triples reported                            // @done`,
    cpp: `
vector<array<int, 3>> threeSum(vector<int> a) {
    sort(a.begin(), a.end());                                    // @init
    vector<array<int, 3>> out;
    int n = a.size();
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;                 // @skip-i
        int lo = i + 1, hi = n - 1;                              // @fix
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];                        // @sum
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                out.push_back({a[i], a[lo], a[hi]});             // @found
                while (lo < hi && a[lo] == a[lo + 1]) lo++;
                while (lo < hi && a[hi] == a[hi - 1]) hi--;
                lo++; hi--;
            }
        }
    }
    return out;                                                  // @done
}`,
    java: `
static List<int[]> threeSum(int[] a) {
    Arrays.sort(a);                                              // @init
    List<int[]> out = new ArrayList<>();
    int n = a.length;
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;                 // @skip-i
        int lo = i + 1, hi = n - 1;                              // @fix
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];                        // @sum
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                out.add(new int[] {a[i], a[lo], a[hi]});         // @found
                while (lo < hi && a[lo] == a[lo + 1]) lo++;
                while (lo < hi && a[hi] == a[hi - 1]) hi--;
                lo++; hi--;
            }
        }
    }
    return out;                                                  // @done
}`,
    python: `
def three_sum(a):
    a.sort()                                        # @init
    out, n = [], len(a)
    for i in range(n - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue                                # @skip-i
        lo, hi = i + 1, n - 1                       # @fix
        while lo < hi:
            s = a[i] + a[lo] + a[hi]                # @sum
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append((a[i], a[lo], a[hi]))    # @found
                while lo < hi and a[lo] == a[lo + 1]:
                    lo += 1
                while lo < hi and a[hi] == a[hi - 1]:
                    hi -= 1
                lo, hi = lo + 1, hi - 1
    return out                                      # @done`,
    js: `
function threeSum(a) {
  a.sort((x, y) => x - y);                                     // @init
  const out = [], n = a.length;
  for (let i = 0; i + 2 < n; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;                  // @skip-i
    let lo = i + 1, hi = n - 1;                                // @fix
    while (lo < hi) {
      const s = a[i] + a[lo] + a[hi];                          // @sum
      if (s < 0) lo++;
      else if (s > 0) hi--;
      else {
        out.push([a[i], a[lo], a[hi]]);                        // @found
        while (lo < hi && a[lo] === a[lo + 1]) lo++;
        while (lo < hi && a[hi] === a[hi - 1]) hi--;
        lo++; hi--;
      }
    }
  }
  return out;                                                  // @done
}`,
    c: `
int three_sum(int *a, int n, int out[][3]) {
    qsort(a, n, sizeof(int), cmp_int);                           // @init
    int k = 0;
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;                 // @skip-i
        int lo = i + 1, hi = n - 1;                              // @fix
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];                        // @sum
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                out[k][0] = a[i]; out[k][1] = a[lo]; out[k][2] = a[hi]; k++; // @found
                while (lo < hi && a[lo] == a[lo + 1]) lo++;
                while (lo < hi && a[hi] == a[hi - 1]) hi--;
                lo++; hi--;
            }
        }
    }
    return k;                                                    // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = sorted(nums(arr, 3, 10))
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      const found: string[] = []
      t.step('init', 'Sorted first. Then each value takes a turn as the fixed one, and two pointers search the part after it for the other two.', { triples: 0 })
      for (let i = 0; i + 2 < n; i++) {
        const paint = (lo: number, hi: number) => {
          A.clear()
          for (let d = 0; d < i; d++) A.role(d, 'dim')
          A.role(i, 'active').ptr('i', i).ptr('lo', lo).ptr('hi', hi)
        }
        if (i > 0 && a[i] === a[i - 1]) {
          paint(i + 1, n - 1)
          A.ptr('lo', null).ptr('hi', null)
          t.step('skip-i', `a[${i}] = ${a[i]} equals the value before it. Every triple it could start was already found: skip it.`, { i, triples: found.length })
          continue
        }
        let lo = i + 1
        let hi = n - 1
        paint(lo, hi)
        A.range([{ from: lo, to: hi, role: 'window', label: `pair summing to ${-a[i]}` }])
        t.step('fix', `Fix a[${i}] = ${a[i]}. Now find two values in a[${lo}..${hi}] that add to ${-a[i]}: the pair-sum search.`, { i, need: -a[i], triples: found.length })
        while (lo < hi) {
          const s = a[i] + a[lo] + a[hi]
          paint(lo, hi)
          A.range([])
          A.role(lo, 'compare').role(hi, 'compare')
          if (s === 0) {
            found.push(`${a[i]} ${a[lo]} ${a[hi]}`)
            A.role(lo, 'found').role(hi, 'found')
            t.step('found', `${a[i]} + ${a[lo]} + ${a[hi]} = 0. Triple #${found.length}. Move both pointers past equal values so it is not reported twice.`, { i, lo, hi, triples: found.length })
            while (lo < hi && a[lo] === a[lo + 1]) lo++
            while (lo < hi && a[hi] === a[hi - 1]) hi--
            lo++
            hi--
          } else {
            t.step('sum', `${a[i]} + ${a[lo]} + ${a[hi]} = ${s}: ${s < 0 ? 'too small, so lo moves right' : 'too big, so hi moves left'}.`, { i, lo, hi, sum: s, triples: found.length })
            if (s < 0) lo++
            else hi--
          }
        }
      }
      A.clear().ptr('i', null).ptr('lo', null).ptr('hi', null).range([])
      t.step('done', found.length ? `${found.length} unique triple${found.length === 1 ? '' : 's'}: ${found.map((f) => `(${f})`).join(', ')}. n fixed values × O(n) pair search = O(n²).` : 'No three values add to 0. The search still took O(n²): n fixed values, each with an O(n) pair search.', { answer: found.length })
    }),
}

/* ───────────────────────── 3-sum closest ───────────────────────── */

export const tpThreeClosest: Algorithm = {
  id: 'tp-three-closest',
  title: '3-sum closest: the same walk, keeping the nearest sum',
  blurb: 'Fix a[i], walk lo and hi inwards. Every sum tried is a candidate; keep the one nearest the target. Below the target, lo moves; above, hi moves.',
  legend: { active: 'fixed value', compare: 'the pair tried', dim: 'done with' },
  inputs: [
    { name: 'arr', label: 'Values (sorted for you)', type: 'array', default: '-4 -1 1 2 5 8', maxLen: 10 },
    { name: 'target', label: 'Target', type: 'number', default: '7' },
  ],
  random: () => ({ arr: list(sorted(rarr(rint(5, 8), -9, 12))), target: String(rint(-5, 15)) }),
  code: {
    pseudo: `
function threeClosest(a, target)
  sort a; best ← a[0] + a[1] + a[2]                     // @init
  for i ← 0 to n − 3
    lo ← i + 1; hi ← n − 1                              // @fix
    while lo < hi
      s ← a[i] + a[lo] + a[hi]
      if |s − target| < |best − target|: best ← s       // @sum
      if s < target: lo ← lo + 1
      else if s > target: hi ← hi − 1
      else return s                                     // @exact
  return best                                           // @done`,
    cpp: `
int threeClosest(vector<int> a, int target) {
    sort(a.begin(), a.end());
    int n = a.size(), best = a[0] + a[1] + a[2];                // @init
    for (int i = 0; i + 2 < n; i++) {
        int lo = i + 1, hi = n - 1;                             // @fix
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];
            if (abs(s - target) < abs(best - target)) best = s; // @sum
            if (s < target) lo++;
            else if (s > target) hi--;
            else return s;                                      // @exact
        }
    }
    return best;                                                // @done
}`,
    java: `
static int threeClosest(int[] a, int target) {
    Arrays.sort(a);
    int n = a.length, best = a[0] + a[1] + a[2];                // @init
    for (int i = 0; i + 2 < n; i++) {
        int lo = i + 1, hi = n - 1;                             // @fix
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];
            if (Math.abs(s - target) < Math.abs(best - target)) best = s; // @sum
            if (s < target) lo++;
            else if (s > target) hi--;
            else return s;                                      // @exact
        }
    }
    return best;                                                // @done
}`,
    python: `
def three_closest(a, target):
    a.sort()
    n, best = len(a), a[0] + a[1] + a[2]            # @init
    for i in range(n - 2):
        lo, hi = i + 1, n - 1                       # @fix
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if abs(s - target) < abs(best - target):
                best = s                            # @sum
            if s < target:
                lo += 1
            elif s > target:
                hi -= 1
            else:
                return s                            # @exact
    return best                                     # @done`,
    js: `
function threeClosest(a, target) {
  a.sort((x, y) => x - y);
  const n = a.length;
  let best = a[0] + a[1] + a[2];                               // @init
  for (let i = 0; i + 2 < n; i++) {
    let lo = i + 1, hi = n - 1;                                // @fix
    while (lo < hi) {
      const s = a[i] + a[lo] + a[hi];
      if (Math.abs(s - target) < Math.abs(best - target)) best = s; // @sum
      if (s < target) lo++;
      else if (s > target) hi--;
      else return s;                                           // @exact
    }
  }
  return best;                                                 // @done
}`,
    c: `
int three_closest(int *a, int n, int target) {
    qsort(a, n, sizeof(int), cmp_int);
    int best = a[0] + a[1] + a[2];                              // @init
    for (int i = 0; i + 2 < n; i++) {
        int lo = i + 1, hi = n - 1;                             // @fix
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];
            if (abs(s - target) < abs(best - target)) best = s; // @sum
            if (s < target) lo++;
            else if (s > target) hi--;
            else return s;                                      // @exact
        }
    }
    return best;                                                // @done
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = sorted(nums(arr, 3, 10))
      const T = int(target, 'The target')
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      let best = a[0] + a[1] + a[2]
      t.step('init', `Start with best = a[0] + a[1] + a[2] = ${best}, distance ${Math.abs(best - T)} from ${T}.`, { best, target: T })
      for (let i = 0; i + 2 < n; i++) {
        let lo = i + 1
        let hi = n - 1
        const paint = () => {
          A.clear()
          for (let d = 0; d < i; d++) A.role(d, 'dim')
          A.role(i, 'active').ptr('i', i).ptr('lo', lo).ptr('hi', hi)
        }
        paint()
        t.step('fix', `Fix a[${i}] = ${a[i]}; lo and hi search a[${lo}..${hi}].`, { i, best })
        while (lo < hi) {
          const s = a[i] + a[lo] + a[hi]
          const better = Math.abs(s - T) < Math.abs(best - T)
          if (better) best = s
          paint()
          A.role(lo, 'compare').role(hi, 'compare')
          if (s === T) {
            t.step('exact', `${a[i]} + ${a[lo]} + ${a[hi]} = ${T} exactly. Nothing can be closer: stop.`, { i, lo, hi, sum: s, answer: s })
            return
          }
          t.step('sum', `${a[i]} + ${a[lo]} + ${a[hi]} = ${s}, distance ${Math.abs(s - T)}.${better ? ` New best ${best}.` : ` Best stays ${best}.`} ${s < T ? 'Below the target: lo moves right.' : 'Above the target: hi moves left.'}`, { i, lo, hi, sum: s, best })
          if (s < T) lo++
          else hi--
        }
      }
      A.clear().ptr('i', null).ptr('lo', null).ptr('hi', null)
      t.step('done', `The closest sum to ${T} is ${best}. O(n²) pairs of moves instead of O(n³) triples.`, { answer: best })
    }),
}

/* ───────────────────────── Partition: evens before odds ───────────────────────── */

export const tpPartition: Algorithm = {
  id: 'tp-partition',
  title: 'Partition from both ends: evens to the front, odds to the back',
  blurb: 'lo finds an odd value that is too far left, hi finds an even value too far right; swap them. Each swap fixes two cells. The order inside each group is not kept.',
  legend: { compare: 'the misplaced pair', done: 'in its group' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '3 8 5 2 7 6 1 4', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 30)) }),
  code: {
    pseudo: `
function partition(a)
  lo ← 0; hi ← n − 1                                    // @init
  while lo < hi
    while lo < hi and a[lo] is even: lo ← lo + 1        // @scan
    while lo < hi and a[hi] is odd: hi ← hi − 1         // @scan
    swap a[lo] and a[hi]                                // @swap
  return a                                              // @done`,
    cpp: `
void partitionEvenOdd(vector<int>& a) {
    int lo = 0, hi = (int)a.size() - 1;                         // @init
    while (lo < hi) {
        while (lo < hi && a[lo] % 2 == 0) lo++;                 // @scan
        while (lo < hi && a[hi] % 2 != 0) hi--;                 // @scan
        swap(a[lo], a[hi]);                                     // @swap
    }
}                                                               // @done`,
    java: `
static void partition(int[] a) {
    int lo = 0, hi = a.length - 1;                              // @init
    while (lo < hi) {
        while (lo < hi && a[lo] % 2 == 0) lo++;                 // @scan
        while (lo < hi && a[hi] % 2 != 0) hi--;                 // @scan
        int t = a[lo]; a[lo] = a[hi]; a[hi] = t;                // @swap
    }
}                                                               // @done`,
    python: `
def partition(a):
    lo, hi = 0, len(a) - 1                          # @init
    while lo < hi:
        while lo < hi and a[lo] % 2 == 0:
            lo += 1                                 # @scan
        while lo < hi and a[hi] % 2 == 1:
            hi -= 1                                 # @scan
        a[lo], a[hi] = a[hi], a[lo]                 # @swap
    return a                                        # @done`,
    js: `
function partition(a) {
  let lo = 0, hi = a.length - 1;                               // @init
  while (lo < hi) {
    while (lo < hi && a[lo] % 2 === 0) lo++;                   // @scan
    while (lo < hi && a[hi] % 2 !== 0) hi--;                   // @scan
    [a[lo], a[hi]] = [a[hi], a[lo]];                           // @swap
  }
  return a;                                                    // @done
}`,
    c: `
void partition(int *a, int n) {
    int lo = 0, hi = n - 1;                                     // @init
    while (lo < hi) {
        while (lo < hi && a[lo] % 2 == 0) lo++;                 // @scan
        while (lo < hi && a[hi] % 2 != 0) hi--;                 // @scan
        int t = a[lo]; a[lo] = a[hi]; a[hi] = t;                // @swap
    }
}                                                               // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 12).map((x) => Math.abs(x))
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const even = (i: number) => (A.get(i) as number) % 2 === 0
      let lo = 0
      let hi = n - 1
      const paint = () => {
        A.clear()
        for (let d = 0; d < lo; d++) A.role(d, 'done')
        for (let d = hi + 1; d < n; d++) A.role(d, 'done')
        A.ptr('lo', lo).ptr('hi', hi)
        A.range([...(lo > 0 ? [{ from: 0, to: lo - 1, role: 'window' as const, label: 'even' }] : []), ...(hi < n - 1 ? [{ from: hi + 1, to: n - 1, role: 'window' as const, label: 'odd' }] : [])])
      }
      paint()
      t.step('init', 'Goal: all even values before all odd ones. lo grows the even part from the left, hi grows the odd part from the right.', { lo, hi })
      let swaps = 0
      while (lo < hi) {
        const lo0 = lo
        const hi0 = hi
        while (lo < hi && even(lo)) lo++
        while (lo < hi && !even(hi)) hi--
        if (lo !== lo0 || hi !== hi0) {
          paint()
          if (lo < hi) A.role(lo, 'compare').role(hi, 'compare')
          t.step('scan', lo < hi ? `lo skips the evens already in place and stops at ${A.get(lo)} (odd); hi skips the odds and stops at ${A.get(hi)} (even). Both are on the wrong side.` : 'The scans met: every value is on its side.', { lo, hi, swaps })
        }
        if (lo < hi) {
          const odd = A.get(lo)
          const ev = A.get(hi)
          A.swap(lo, hi)
          swaps++
          paint()
          A.role(lo, 'compare').role(hi, 'compare')
          t.step('swap', `a[${lo}] = ${odd} is odd on the left and a[${hi}] = ${ev} is even on the right: swap them. ${ev} joins the evens, ${odd} joins the odds. Swaps: ${swaps}.`, { lo, hi, swaps })
        }
      }
      A.clear().ptr('lo', null).ptr('hi', null).range([])
      for (let d = 0; d < n; d++) A.role(d, 'done')
      let cut = 0
      while (cut < n && even(cut)) cut++
      A.range([...(cut > 0 ? [{ from: 0, to: cut - 1, role: 'window' as const, label: 'even' }] : []), ...(cut < n ? [{ from: cut, to: n - 1, role: 'window' as const, label: 'odd' }] : [])])
      t.step('done', `Partitioned with ${swaps} swap${swaps === 1 ? '' : 's'}, each pointer crossing the array once: O(n). Quick sort's partition step works the same way.`, { swaps })
    }),
}

/* ───────────────────────── Dutch national flag ───────────────────────── */

export const tpDutch: Algorithm = {
  id: 'tp-dutch',
  title: 'Dutch national flag: three groups in one pass',
  blurb: 'Three pointers split the array into 0s | 1s | unknown | 2s. Look at a[mid]: a 0 is swapped to lo, a 1 stays, a 2 is swapped to hi and looked at again.',
  legend: { active: 'a[mid], being placed', compare: 'swap partner', done: 'placed' },
  inputs: [{ name: 'arr', label: 'Values 0, 1 and 2', type: 'array', default: '2 0 2 1 1 0 1 2 0', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(7, 11), 0, 2)) }),
  code: {
    pseudo: `
function dutchFlag(a)
  lo ← 0; mid ← 0; hi ← n − 1                              // @init
  while mid ≤ hi
    if a[mid] = 0: swap a[lo], a[mid]; lo++; mid++          // @zero
    else if a[mid] = 1: mid++                               // @one
    else: swap a[mid], a[hi]; hi−−                          // @two
  return a                                                  // @done`,
    cpp: `
void dutchFlag(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;                // @init
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);               // @zero
        else if (a[mid] == 1) mid++;                            // @one
        else swap(a[mid], a[hi--]);                             // @two
    }
}                                                               // @done`,
    java: `
static void dutchFlag(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;                     // @init
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; } // @zero
        else if (a[mid] == 1) mid++;                            // @one
        else { int t = a[hi]; a[hi--] = a[mid]; a[mid] = t; }   // @two
    }
}                                                               // @done`,
    python: `
def dutch_flag(a):
    lo, mid, hi = 0, 0, len(a) - 1                  # @init
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo, mid = lo + 1, mid + 1               # @zero
        elif a[mid] == 1:
            mid += 1                                # @one
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1                                 # @two
    return a                                        # @done`,
    js: `
function dutchFlag(a) {
  let lo = 0, mid = 0, hi = a.length - 1;                      // @init
  while (mid <= hi) {
    if (a[mid] === 0) { [a[lo], a[mid]] = [a[mid], a[lo]]; lo++; mid++; } // @zero
    else if (a[mid] === 1) mid++;                              // @one
    else { [a[mid], a[hi]] = [a[hi], a[mid]]; hi--; }          // @two
  }
  return a;                                                    // @done
}`,
    c: `
void dutch_flag(int *a, int n) {
    int lo = 0, mid = 0, hi = n - 1;                            // @init
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; } // @zero
        else if (a[mid] == 1) mid++;                            // @one
        else { int t = a[hi]; a[hi--] = a[mid]; a[mid] = t; }   // @two
    }
}                                                               // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      if (a.some((x) => x < 0 || x > 2)) throw new Error('Use only 0, 1 and 2.')
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      let lo = 0
      let mid = 0
      let hi = n - 1
      const paint = () => {
        A.clear()
        for (let d = 0; d < mid; d++) A.role(d, 'done')
        for (let d = hi + 1; d < n; d++) A.role(d, 'done')
        A.ptr('lo', lo < n ? lo : null).ptr('mid', mid < n ? mid : null).ptr('hi', hi >= 0 ? hi : null)
        const rs: Range[] = []
        if (lo > 0) rs.push({ from: 0, to: lo - 1, role: 'window', label: '0s' })
        if (mid > lo) rs.push({ from: lo, to: mid - 1, role: 'window', label: '1s' })
        if (hi < n - 1) rs.push({ from: hi + 1, to: n - 1, role: 'window', label: '2s' })
        A.range(rs)
      }
      paint()
      if (n) A.role(0, 'active')
      t.step('init', 'Invariant: a[0..lo−1] are 0s, a[lo..mid−1] are 1s, a[mid..hi] are unknown, a[hi+1..] are 2s. At the start everything is unknown.', { lo, mid, hi })
      while (mid <= hi) {
        const v = A.get(mid) as number
        if (v === 0) {
          const from = lo
          const at = mid
          A.swap(lo, mid)
          lo++
          mid++
          paint()
          A.role(at, 'active')
          if (from !== at) A.role(from, 'compare')
          t.step('zero', from === at ? `a[${at}] = 0 and it is already at the end of the 0s. lo and mid both move on.` : `a[${at}] = 0: swap it with a[${from}] (a 1) to the end of the 0s. lo = ${lo}, mid = ${mid}.`, { lo, mid, hi })
        } else if (v === 1) {
          mid++
          paint()
          A.role(mid - 1, 'active')
          t.step('one', `a[${mid - 1}] = 1: already in the middle group. Only mid moves, to ${mid}.`, { lo, mid, hi })
        } else {
          const at = mid
          const to = hi
          A.swap(mid, hi)
          hi--
          paint()
          A.role(at, 'active')
          if (to !== at) A.role(to, 'compare')
          t.step('two', `a[${at}] = 2: swap it to the 2s at index ${to}; hi = ${hi}. mid stays, because the value that came back (${A.get(at)}) has not been looked at yet.`, { lo, mid, hi })
        }
      }
      A.clear().ptr('lo', null).ptr('mid', null).ptr('hi', null)
      for (let d = 0; d < n; d++) A.role(d, 'done')
      t.step('done', `mid passed hi, so nothing is unknown: sorted in one pass with O(1) memory. Each step either moves mid or shrinks the unknown part by one.`, { lo, mid, hi })
    }),
}

/* ───────────────────────── Merge two sorted arrays ───────────────────────── */

export const tpMerge: Algorithm = {
  id: 'tp-merge',
  title: 'Merge two sorted arrays: always take the smaller front',
  blurb: 'One pointer at the front of each array. The smaller of the two fronts is the smallest value left overall, so it goes next. When one array runs out, copy the rest of the other.',
  legend: { compare: 'the two fronts', write: 'just written', done: 'used' },
  inputs: [
    { name: 'a', label: 'A (sorted for you)', type: 'array', default: '1 4 7 9', maxLen: 7 },
    { name: 'b', label: 'B (sorted for you)', type: 'array', default: '2 3 8 10 12', maxLen: 7 },
  ],
  random: () => ({ a: list(sorted(rarr(rint(3, 6), 1, 20))), b: list(sorted(rarr(rint(3, 6), 1, 20))) }),
  code: {
    pseudo: `
function merge(A, B)
  i ← 0; j ← 0; out ← empty                       // @init
  while i < |A| and j < |B|
    if A[i] ≤ B[j]: append A[i]; i ← i + 1         // @take
    else: append B[j]; j ← j + 1                   // @take
  append the rest of A and of B                    // @rest
  return out                                       // @done`,
    cpp: `
vector<int> mergeSorted(const vector<int>& A, const vector<int>& B) {
    size_t i = 0, j = 0;                                         // @init
    vector<int> out;
    while (i < A.size() && j < B.size()) {
        if (A[i] <= B[j]) out.push_back(A[i++]);                 // @take
        else out.push_back(B[j++]);                              // @take
    }
    while (i < A.size()) out.push_back(A[i++]);                  // @rest
    while (j < B.size()) out.push_back(B[j++]);                  // @rest
    return out;                                                  // @done
}`,
    java: `
static int[] merge(int[] A, int[] B) {
    int i = 0, j = 0, k = 0;                                     // @init
    int[] out = new int[A.length + B.length];
    while (i < A.length && j < B.length) {
        if (A[i] <= B[j]) out[k++] = A[i++];                     // @take
        else out[k++] = B[j++];                                  // @take
    }
    while (i < A.length) out[k++] = A[i++];                      // @rest
    while (j < B.length) out[k++] = B[j++];                      // @rest
    return out;                                                  // @done
}`,
    python: `
def merge(A, B):
    i = j = 0                                   # @init
    out = []
    while i < len(A) and j < len(B):
        if A[i] <= B[j]:
            out.append(A[i]); i += 1            # @take
        else:
            out.append(B[j]); j += 1            # @take
    out += A[i:] + B[j:]                        # @rest
    return out                                  # @done`,
    js: `
function merge(A, B) {
  let i = 0, j = 0;                                            // @init
  const out = [];
  while (i < A.length && j < B.length) {
    if (A[i] <= B[j]) out.push(A[i++]);                        // @take
    else out.push(B[j++]);                                     // @take
  }
  while (i < A.length) out.push(A[i++]);                       // @rest
  while (j < B.length) out.push(B[j++]);                       // @rest
  return out;                                                  // @done
}`,
    c: `
void merge(const int *A, int n, const int *B, int m, int *out) {
    int i = 0, j = 0, k = 0;                                    // @init
    while (i < n && j < m) {
        if (A[i] <= B[j]) out[k++] = A[i++];                    // @take
        else out[k++] = B[j++];                                 // @take
    }
    while (i < n) out[k++] = A[i++];                            // @rest
    while (j < m) out[k++] = B[j++];                            // @rest
}                                                               // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const x = sorted(nums(a, 1, 7))
      const y = sorted(nums(b, 1, 7))
      const A = t.array('A', x, { label: 'A' })
      const B = t.array('B', y, { label: 'B' })
      const O = t.array('out', Array.from({ length: x.length + y.length }, () => ''), { label: 'out' })
      let i = 0
      let j = 0
      let k = 0
      const paint = () => {
        A.clear().ptr('i', i < x.length ? i : null)
        B.clear().ptr('j', j < y.length ? j : null)
        for (let d = 0; d < i; d++) A.role(d, 'done')
        for (let d = 0; d < j; d++) B.role(d, 'done')
        O.clear().ptr('k', k < x.length + y.length ? k : null)
        for (let d = 0; d < k; d++) O.role(d, 'done')
      }
      paint()
      A.role(0, 'compare')
      B.role(0, 'compare')
      t.step('init', 'i and j start at the fronts. The smallest value of all must be one of the two fronts.', { i, j, k })
      while (i < x.length && j < y.length) {
        const takeA = x[i] <= y[j]
        const v = takeA ? x[i] : y[j]
        const ai = i
        const bj = j
        O.set(k, v)
        if (takeA) i++
        else j++
        k++
        paint()
        A.role(ai, 'compare')
        B.role(bj, 'compare')
        O.role(k - 1, 'write')
        t.step('take', `Fronts ${x[ai]} and ${y[bj]}: ${takeA ? `A's ${v} is smaller${x[ai] === y[bj] ? ' (or equal: take A first, which keeps the merge stable)' : ''}` : `B's ${v} is smaller`}. Write it to out[${k - 1}].`, { i, j, k, wrote: v })
      }
      if (i < x.length || j < y.length) {
        const rest = i < x.length ? x.slice(i) : y.slice(j)
        const from = k
        for (const v of rest) O.set(k++, v)
        i = x.length
        j = y.length
        paint()
        O.range([{ from, to: k - 1, role: 'window', label: 'copied' }])
        t.step('rest', `One array is empty, so the rest of the other (${rest.join(', ')}) is already sorted and larger than everything written: copy it as it is.`, { k })
      }
      paint()
      O.range([])
      t.step('done', `Merged ${x.length} + ${y.length} values with ${x.length + y.length} writes: O(n + m). This is the heart of merge sort.`, { k })
    }),
}

/* ───────────────────────── Merge into the first array from the back ───────────────────────── */

export const tpMergeBack: Algorithm = {
  id: 'tp-merge-back',
  title: 'Merge in place from the back: fill the largest first',
  blurb: 'A has empty room at its end for B. Writing from the front would overwrite A\'s values, so write from the back: the larger of the two last values goes into the last free cell.',
  legend: { compare: 'the two values compared', write: 'just written', done: 'final' },
  inputs: [
    { name: 'a', label: 'A (sorted for you)', type: 'array', default: '1 3 5 8', maxLen: 6 },
    { name: 'b', label: 'B (sorted for you)', type: 'array', default: '2 4 9', maxLen: 6 },
  ],
  random: () => ({ a: list(sorted(rarr(rint(2, 5), 1, 20))), b: list(sorted(rarr(rint(2, 5), 1, 20))) }),
  code: {
    pseudo: `
function mergeBack(A, m, B, n)        ▹ A has room for m + n values
  i ← m − 1; j ← n − 1; w ← m + n − 1               // @init
  while j ≥ 0
    if i ≥ 0 and A[i] > B[j]: A[w] ← A[i]; i ← i − 1 // @write
    else: A[w] ← B[j]; j ← j − 1                     // @write
    w ← w − 1
  return A                                          // @done`,
    cpp: `
void mergeBack(vector<int>& A, int m, const vector<int>& B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;                     // @init
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];              // @write
        else A[w--] = B[j--];                                    // @write
    }
}                                                                // @done`,
    java: `
static void mergeBack(int[] A, int m, int[] B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;                     // @init
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];              // @write
        else A[w--] = B[j--];                                    // @write
    }
}                                                                // @done`,
    python: `
def merge_back(A, m, B, n):
    i, j, w = m - 1, n - 1, m + n - 1           # @init
    while j >= 0:
        if i >= 0 and A[i] > B[j]:
            A[w] = A[i]; i -= 1                 # @write
        else:
            A[w] = B[j]; j -= 1                 # @write
        w -= 1
    return A                                    # @done`,
    js: `
function mergeBack(A, m, B, n) {
  let i = m - 1, j = n - 1, w = m + n - 1;                     // @init
  while (j >= 0) {
    if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];                // @write
    else A[w--] = B[j--];                                      // @write
  }
  return A;                                                    // @done
}`,
    c: `
void merge_back(int *A, int m, const int *B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;                    // @init
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];             // @write
        else A[w--] = B[j--];                                   // @write
    }
}                                                               // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const x = sorted(nums(a, 1, 6))
      const y = sorted(nums(b, 1, 6))
      const m = x.length
      const n = y.length
      const A = t.array('A', [...x, ...Array.from({ length: n }, () => '')], { label: 'A (with room for B)' })
      const B = t.array('B', y, { label: 'B' })
      let i = m - 1
      let j = n - 1
      let w = m + n - 1
      const paint = () => {
        A.clear().ptr('i', i >= 0 ? i : null).ptr('w', w >= 0 ? w : null)
        B.clear().ptr('j', j >= 0 ? j : null)
        for (let d = w + 1; d < m + n; d++) A.role(d, 'done')
        for (let d = j + 1; d < n; d++) B.role(d, 'dim')
      }
      paint()
      A.range([{ from: m, to: m + n - 1, role: 'window', label: 'free room' }])
      t.step('init', `i at A's last value, j at B's last value, w at the last free cell (${w}). The free room is at the back, so fill from the back.`, { i, j, w })
      A.range([])
      while (j >= 0) {
        const fromA = i >= 0 && (A.get(i) as number) > y[j]
        const ai = i
        const bj = j
        const v = fromA ? (A.get(i) as number) : y[j]
        const av = ai >= 0 ? (A.get(ai) as number) : null
        A.set(w, v)
        if (fromA) i--
        else j--
        w--
        paint()
        if (ai >= 0 && ai !== w + 1) A.role(ai, 'compare')
        B.role(bj, 'compare')
        A.role(w + 1, 'write')
        t.step('write', av == null ? `A has no values left; B's ${v} goes to A[${w + 1}].` : `Compare A[${ai}] = ${av} and B[${bj}] = ${y[bj]}: ${fromA ? `A's ${v}` : `B's ${v}`} is larger${!fromA && av === y[bj] ? ' or equal' : ''}, so it goes to A[${w + 1}].`, { i, j, w, wrote: v })
      }
      paint()
      for (let d = 0; d < m + n; d++) A.role(d, 'done')
      t.step('done', `B is used up. A's remaining values were already in place, so we stop. The writer w never overtakes i: every write lands in a cell that is free or already copied. O(m + n), no extra array.`, { i, j, w })
    }),
}

/* ───────────────────────── Container with most water ───────────────────────── */

export const tpContainer: Algorithm = {
  id: 'tp-container',
  title: 'Container with most water: always move the shorter wall',
  blurb: 'The water is width × the shorter wall. Moving the taller wall inwards can never help, because the shorter one still limits the height. So the shorter wall is discarded.',
  legend: { compare: 'the two walls', window: 'water now', dim: 'discarded' },
  inputs: [{ name: 'arr', label: 'Heights', type: 'array', default: '1 8 6 2 5 4 8 3 7', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(7, 11), 1, 9)) }),
  code: {
    pseudo: `
function maxArea(h)
  lo ← 0; hi ← n − 1; best ← 0                          // @init
  while lo < hi
    area ← (hi − lo) · min(h[lo], h[hi])                // @area
    best ← max(best, area)
    if h[lo] < h[hi]: lo ← lo + 1                       // @move
    else hi ← hi − 1                                    // @move
  return best                                           // @done`,
    cpp: `
long long maxArea(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1; long long best = 0;    // @init
    while (lo < hi) {
        long long area = 1LL * (hi - lo) * min(h[lo], h[hi]);    // @area
        best = max(best, area);
        if (h[lo] < h[hi]) lo++;                               // @move
        else hi--;                                             // @move
    }
    return best;                                               // @done
}`,
    java: `
static long maxArea(int[] h) {
    int lo = 0, hi = h.length - 1; long best = 0;              // @init
    while (lo < hi) {
        long area = (long) (hi - lo) * Math.min(h[lo], h[hi]);    // @area
        best = Math.max(best, area);
        if (h[lo] < h[hi]) lo++;                               // @move
        else hi--;                                             // @move
    }
    return best;                                               // @done
}`,
    python: `
def max_area(h):
    lo, hi, best = 0, len(h) - 1, 0                 # @init
    while lo < hi:
        area = (hi - lo) * min(h[lo], h[hi])        # @area
        best = max(best, area)
        if h[lo] < h[hi]:
            lo += 1                                 # @move
        else:
            hi -= 1                                 # @move
    return best                                     # @done`,
    js: `
function maxArea(h) {
  let lo = 0, hi = h.length - 1, best = 0;                     // @init
  while (lo < hi) {
    const area = (hi - lo) * Math.min(h[lo], h[hi]);           // @area
    best = Math.max(best, area);
    if (h[lo] < h[hi]) lo++;                                   // @move
    else hi--;                                                 // @move
  }
  return best;                                                 // @done
}`,
    c: `
long long max_area(const int *h, int n) {
    int lo = 0, hi = n - 1; long long best = 0;                 // @init
    while (lo < hi) {
        int m = h[lo] < h[hi] ? h[lo] : h[hi];
        long long area = (long long)(hi - lo) * m;              // @area
        if (area > best) best = area;
        if (h[lo] < h[hi]) lo++;                                // @move
        else hi--;                                              // @move
    }
    return best;                                                // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const h = nums(arr, 2, 12)
      if (h.some((x) => x < 0)) throw new Error('Heights cannot be negative.')
      const n = h.length
      const A = t.array('h', h, { label: 'wall heights', bars: true })
      const M = t.meter('best', 'best area')
      let lo = 0
      let hi = n - 1
      let best = 0
      const paint = () => {
        A.clear().ptr('lo', lo).ptr('hi', hi).range([])
        for (let d = 0; d < lo; d++) A.role(d, 'dim')
        for (let d = hi + 1; d < n; d++) A.role(d, 'dim')
        A.role(lo, 'compare').role(hi, 'compare')
      }
      paint()
      t.step('init', 'Start with the widest container: the two outermost walls.', { lo, hi, best })
      while (lo < hi) {
        const ht = Math.min(h[lo], h[hi])
        const area = (hi - lo) * ht
        const improved = area > best
        if (improved) {
          M.add(area - best)
          best = area
        }
        paint()
        A.range([{ from: lo, to: hi, role: 'window', label: `${hi - lo} × ${ht} = ${area}` }])
        t.step('area', `Width ${hi - lo} × height min(${h[lo]}, ${h[hi]}) = ${area}.${improved ? ' New best.' : ` Best stays ${best}.`}`, { lo, hi, area, best })
        if (h[lo] < h[hi]) {
          lo++
          paint()
          t.step('move', `h[${lo - 1}] = ${h[lo - 1]} is the shorter wall. Any container with it and a closer right wall is narrower and still at most ${h[lo - 1]} tall: never better than ${area}. Discard it.`, { lo, hi, best })
        } else {
          hi--
          paint()
          t.step('move', `h[${hi + 1}] = ${h[hi + 1]} is the shorter (or equal) wall. Every container keeping it is narrower and no taller: discard it.`, { lo, hi, best })
        }
      }
      A.clear().ptr('lo', null).ptr('hi', null).range([])
      M.role = 'done'
      t.step('done', `Best area ${best}. Each step discards one wall with a proof, so n − 1 steps: O(n) instead of trying all O(n²) pairs.`, { answer: best })
    }),
}

/* ───────────────────────── Trapping rain water ───────────────────────── */

export const tpTrap: Algorithm = {
  id: 'tp-trap',
  title: 'Trapping rain water with two pointers',
  blurb: 'Water above a bar = min(tallest on its left, tallest on its right) − its height. Whichever side has the lower maximum so far is already decided: settle that bar and move inwards.',
  legend: { compare: 'the two pointers', write: 'water just found', done: 'settled' },
  inputs: [{ name: 'arr', label: 'Bar heights', type: 'array', default: '0 1 0 2 1 0 1 3 2 1 2 1', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(7, 12), 0, 5)) }),
  code: {
    pseudo: `
function trap(h)
  lo ← 0; hi ← n − 1; leftMax ← 0; rightMax ← 0; water ← 0  // @init
  while lo < hi
    if h[lo] < h[hi]
      leftMax ← max(leftMax, h[lo])
      water ← water + leftMax − h[lo]; lo ← lo + 1          // @left
    else
      rightMax ← max(rightMax, h[hi])
      water ← water + rightMax − h[hi]; hi ← hi − 1         // @right
  return water                                              // @done`,
    cpp: `
long long trap(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1, leftMax = 0, rightMax = 0;  // @init
    long long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) {
            leftMax = max(leftMax, h[lo]);
            water += leftMax - h[lo++];                             // @left
        } else {
            rightMax = max(rightMax, h[hi]);
            water += rightMax - h[hi--];                            // @right
        }
    }
    return water;                                                   // @done
}`,
    java: `
static long trap(int[] h) {
    int lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0;       // @init
    long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) {
            leftMax = Math.max(leftMax, h[lo]);
            water += leftMax - h[lo++];                             // @left
        } else {
            rightMax = Math.max(rightMax, h[hi]);
            water += rightMax - h[hi--];                            // @right
        }
    }
    return water;                                                   // @done
}`,
    python: `
def trap(h):
    lo, hi, left_max, right_max, water = 0, len(h) - 1, 0, 0, 0     # @init
    while lo < hi:
        if h[lo] < h[hi]:
            left_max = max(left_max, h[lo])
            water += left_max - h[lo]; lo += 1                      # @left
        else:
            right_max = max(right_max, h[hi])
            water += right_max - h[hi]; hi -= 1                     # @right
    return water                                                    # @done`,
    js: `
function trap(h) {
  let lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0, water = 0; // @init
  while (lo < hi) {
    if (h[lo] < h[hi]) {
      leftMax = Math.max(leftMax, h[lo]);
      water += leftMax - h[lo++];                                    // @left
    } else {
      rightMax = Math.max(rightMax, h[hi]);
      water += rightMax - h[hi--];                                   // @right
    }
  }
  return water;                                                      // @done
}`,
    c: `
long long trap(const int *h, int n) {
    int lo = 0, hi = n - 1, left_max = 0, right_max = 0;            // @init
    long long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) {
            if (h[lo] > left_max) left_max = h[lo];
            water += left_max - h[lo++];                            // @left
        } else {
            if (h[hi] > right_max) right_max = h[hi];
            water += right_max - h[hi--];                           // @right
        }
    }
    return water;                                                   // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const h = nums(arr, 1, 12)
      if (h.some((x) => x < 0 || x > 20)) throw new Error('Use heights from 0 to 20.')
      const n = h.length
      const A = t.array('h', h, { label: 'bars', bars: true })
      const W = t.array('w', h.map(() => ''), { label: 'water above each bar', dense: true })
      const M = t.meter('water', 'total water')
      let lo = 0
      let hi = n - 1
      let leftMax = 0
      let rightMax = 0
      let water = 0
      const settled = new Set<number>()
      const paint = () => {
        A.clear().ptr('lo', lo < n ? lo : null).ptr('hi', hi >= 0 ? hi : null)
        W.clear()
        for (const d of settled) {
          A.role(d, 'done')
          W.role(d, 'done')
        }
      }
      paint()
      t.step('init', 'lo and hi start at the two ends; leftMax and rightMax are the tallest bars seen from each side so far.', { lo, hi, leftMax, rightMax, water })
      while (lo < hi) {
        if (h[lo] < h[hi]) {
          leftMax = Math.max(leftMax, h[lo])
          const add = leftMax - h[lo]
          water += add
          if (add) M.add(add)
          W.set(lo, add)
          settled.add(lo)
          paint()
          A.role(lo, 'compare').role(hi, 'compare')
          W.role(lo, 'found')
          t.step('left', `h[${lo}] = ${h[lo]} < h[${hi}] = ${h[hi]}, so a wall at least ${h[hi]} tall waits on the right: the left side decides. leftMax = ${leftMax}, water here = ${leftMax} − ${h[lo]} = ${add}.`, { lo, hi, leftMax, rightMax, water })
          lo++
        } else {
          rightMax = Math.max(rightMax, h[hi])
          const add = rightMax - h[hi]
          water += add
          if (add) M.add(add)
          W.set(hi, add)
          settled.add(hi)
          paint()
          A.role(hi, 'compare').role(lo, 'compare')
          W.role(hi, 'found')
          t.step('right', `h[${hi}] = ${h[hi]} ≤ h[${lo}] = ${h[lo]}, so the right side decides. rightMax = ${rightMax}, water here = ${rightMax} − ${h[hi]} = ${add}.`, { lo, hi, leftMax, rightMax, water })
          hi--
        }
      }
      W.set(lo, 0)
      settled.add(lo)
      paint()
      A.ptr('lo', null).ptr('hi', null)
      M.role = 'done'
      t.step('done', `The pointers met at the tallest bar, which holds no water. Total ${water}. One pass, O(1) extra memory: no prefix-maximum arrays needed.`, { answer: water })
    }),
}

export const algorithms2 = [tpThreeSum, tpThreeClosest, tpPartition, tpDutch, tpMerge, tpMergeBack, tpContainer, tpTrap]
