import type { Page } from '../../../types'

/* Binary search, lessons 1–4: halving, lower and upper bound, the invariant template, rotated arrays and peaks. */

export const halving: Page = {
  id: 'halving',
  title: 'Halving a sorted array',
  summary: 'Look at the middle, throw away the half that cannot hold the answer, repeat. A million sorted values need at most 20 looks.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A friend picks a number from 1 to 31 and says only "higher" or "lower". Guessing 1, 2, 3, … can take 31 tries. Guessing the **middle** each time never takes more than 5.`,
    },
    {
      t: 'viz',
      algo: 'bs-guess',
      caption: 'Every answer rules out half of what is left: 31, 15, 7, 3, 1. Pause and predict how many numbers survive.',
      ask: [{ at: 'guess', nth: 3, q: 'bs-q-guess-left' }],
    },
    {
      t: 'md',
      md: `A **sorted array** works the same way. Compare the target with a[mid]. If a[mid] is smaller, the target can only be to its right, because everything left of mid is even smaller. If a[mid] is bigger, it can only be to its left.`,
    },
    {
      t: 'viz',
      algo: 'bs-classic',
      caption: 'lo and hi mark the cells that can still hold the target. Pause and predict the next value of hi.',
      ask: [{ at: 'mid', nth: 2, q: 'bs-q-classic-hi' }],
    },
    {
      t: 'idea',
      md: 'Each comparison **halves** the search space, so n values need about **log₂ n** comparisons. The array must be sorted (or at least ordered by the question you ask).',
      points: ['10⁶ values: 20 looks; 10⁹ values: 30 looks', 'lo > hi means the target is absent', 'lo is then where it would be inserted'],
    },
    {
      t: 'code',
      title: 'Binary search, closed range [lo, hi]',
      code: {
        cpp: `int search(const vector<int>& a, int x) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;      // never overflows
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
// Library: binary_search(a.begin(), a.end(), x) returns true or false.`,
        java: `static int search(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
// Library: Arrays.binarySearch(a, x) (negative if absent).`,
        python: `def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2     # Python ints never overflow
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
        js: `function search(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] === x) return mid;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
        c: `int search(const int *a, int n, int x) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'mid = (lo + hi) / 2 can overflow',
      md: 'With 32-bit ints and lo + hi above 2³¹ − 1, the sum wraps negative. Write **lo + (hi − lo) / 2**. A famous Java library bug lived for nine years because of this one line.',
    },
    { t: 'check', ids: ['bs-q-log-million', 'bs-q-sorted-need', 'bs-q-absent-lo', 'bs-q-mid-overflow', 'bs-q-classic-fill'] },
  ],
}

export const bounds: Page = {
  id: 'bounds',
  title: 'Lower and upper bound',
  summary: 'With repeated values, "find x" is vague. Lower bound gives the first position with a value ≥ x, upper bound the first with a value > x. Together they answer counting, ranges and insert positions.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `In 1 3 3 5 5 5 8 9, where is 5? Index 3, 4 or 5 are all right. Interviews usually want a precise one: the **first** 5, the **last** 5, or where 6 would be inserted. One template answers all of them.`,
    },
    {
      t: 'md',
      md: `Keep the answer inside the half-open range **[lo, hi)**, starting with hi = n, which means "no such value". If a[mid] < x, the answer is right of mid: lo = mid + 1. Otherwise mid itself might be the answer, so keep it: hi = mid. Stop when lo = hi.`,
    },
    {
      t: 'viz',
      algo: 'bs-lower',
      caption: 'Grey cells are known < x, green ones known ≥ x. The unknown middle shrinks to nothing. Pause and predict lo.',
      ask: [{ at: 'mid', nth: 2, q: 'bs-q-lower-lo' }],
    },
    {
      t: 'viz',
      algo: 'bs-upper',
      caption: 'Upper bound: the same loop with ≤ in place of <. It stops one past the last 5. Pause and predict hi.',
      ask: [{ at: 'mid', nth: 2, q: 'bs-q-upper-hi' }],
    },
    {
      t: 'idea',
      md: '**lower_bound(x)** = first index with a[i] ≥ x. **upper_bound(x)** = first index with a[i] > x. The copies of x fill the range between them.',
      points: ['count of x = upper − lower', 'last x = upper − 1 (if lower < upper)', 'values < x: lower; values ≤ x: upper'],
    },
    {
      t: 'viz',
      algo: 'bs-count',
      caption: 'Counting with two bounds costs O(log n), even if x appears a million times. Pause and predict the upper bound.',
      ask: [{ at: 'upper', nth: 1, q: 'bs-q-count-upper' }],
    },
    {
      t: 'code',
      title: 'The library versions',
      code: {
        cpp: `auto L = lower_bound(a.begin(), a.end(), x) - a.begin();
auto R = upper_bound(a.begin(), a.end(), x) - a.begin();
int count = R - L;
bool present = L < (int)a.size() && a[L] == x;`,
        java: `// Java has no lower_bound for arrays: write it once.
static int lowerBound(int[] a, int x) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (a[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}   // upperBound: the same with a[mid] <= x`,
        python: `from bisect import bisect_left, bisect_right
L = bisect_left(a, x)      # lower bound
R = bisect_right(a, x)     # upper bound
count = R - L
present = L < len(a) and a[L] == x`,
        js: `function lowerBound(a, x) {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] < x) lo = mid + 1; else hi = mid;
  }
  return lo;
}  // upperBound: the same with a[mid] <= x`,
        c: `int lower_bound(const int *a, int n, int x) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}   /* upper_bound: the same with a[mid] <= x */`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'First and last position',
      md: 'A classic asks for the first and last index of x, or −1 −1. Answer: L = lower_bound(x); if L = n or a[L] ≠ x, return −1 −1; else return L and upper_bound(x) − 1.',
    },
    { t: 'check', ids: ['bs-q-lb-value', 'bs-q-ub-value', 'bs-q-count', 'bs-q-insert', 'bs-q-less-than', 'bs-q-bound-match'] },
  ],
}

export const invariant: Page = {
  id: 'invariant',
  title: 'The invariant template',
  summary: 'Every binary search is "find where a yes/no answer flips". State what lo and hi mean, keep it true every step, and the off-by-one bugs disappear.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Most binary search bugs are off by one: an endless loop, or an answer one cell away. They all come from not knowing **what lo and hi mean**. Fix a meaning before writing code.`,
    },
    {
      t: 'md',
      md: `Imagine a row of yes/no answers: **no no no yes yes yes**. Nothing else needs to be sorted. The task is to find the first yes. Here the question is "is version v bad?": good versions come first, then every version after the first bad one is bad too.`,
    },
    {
      t: 'viz',
      algo: 'bs-first-bad',
      caption: 'The answer always stays inside [lo, hi]. When they meet, that cell is the first bad version. Pause and predict the next test.',
      ask: [{ at: 'bad', nth: 1, q: 'bs-q-firstbad-next' }],
    },
    {
      t: 'idea',
      md: 'Write down the **invariant**: "the first yes is in [lo, hi]". A yes at mid keeps mid (hi = mid); a no rules it out (lo = mid + 1). The loop runs while lo < hi and ends with one candidate.',
      points: ['first yes: hi = mid / lo = mid + 1, mid rounds down', 'last yes: lo = mid / hi = mid − 1, mid rounds up', 'if the yes might not exist, start hi one past the end'],
    },
    {
      t: 'code',
      title: 'Two templates for every problem',
      code: {
        cpp: `// first index in [lo, hi] where ok(i) is true (ok: false...false true...true)
long long firstTrue(long long lo, long long hi) {
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;          // rounds down
        if (ok(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}
// last index in [lo, hi] where ok(i) is true (ok: true...true false...false)
long long lastTrue(long long lo, long long hi) {
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;      // rounds up
        if (ok(mid)) lo = mid; else hi = mid - 1;
    }
    return lo;
}`,
        java: `static long firstTrue(long lo, long hi) {
    while (lo < hi) {
        long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}
static long lastTrue(long lo, long hi) {
    while (lo < hi) {
        long mid = lo + (hi - lo + 1) / 2;
        if (ok(mid)) lo = mid; else hi = mid - 1;
    }
    return lo;
}`,
        python: `def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid
        else: lo = mid + 1
    return lo

def last_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if ok(mid): lo = mid
        else: hi = mid - 1
    return lo`,
        js: `function firstTrue(lo, hi, ok) {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (ok(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}
function lastTrue(lo, hi, ok) {
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (ok(mid)) lo = mid; else hi = mid - 1;
  }
  return lo;
}`,
        c: `long long first_true(long long lo, long long hi) {
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}
long long last_true(long long lo, long long hi) {
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;
        if (ok(mid)) lo = mid; else hi = mid - 1;
    }
    return lo;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'Why mid must round up for "last true"',
      md: 'With lo = 4 and hi = 5, rounding down gives mid = 4. If ok(4) is true, lo = mid = 4 again: the loop never ends. Rounding up gives mid = 5, so every step shrinks the range.',
    },
    {
      t: 'deeper',
      title: 'Why the loop always ends with the right answer',
      blocks: [
        {
          t: 'derive',
          title: 'First true',
          lines: [
            { tex: '\\text{invariant: } \\mathrm{ok}(hi) \\text{ and } \\neg\\mathrm{ok}(lo-1)', why: 'true at the start if the answer exists in [lo, hi]' },
            { tex: '\\mathrm{ok}(mid) \\Rightarrow hi := mid', why: 'mid is a yes, so the first yes is at mid or earlier' },
            { tex: '\\neg\\mathrm{ok}(mid) \\Rightarrow lo := mid+1', why: 'mid is a no, and so is everything before it' },
            { tex: 'lo \\le mid < hi', why: 'mid rounds down, so both branches shrink hi − lo' },
          ],
          result: 'The range shrinks every step and the invariant holds, so when lo = hi that cell is the first yes.',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-tpl-monotone', 'bs-q-tpl-roundup', 'bs-q-tpl-loop', 'bs-q-tpl-none', 'bs-q-tpl-fill'] },
  ],
}

export const rotated: Page = {
  id: 'rotated',
  title: 'Rotated arrays and peaks',
  summary: 'Binary search works on arrays that are not fully sorted, as long as one comparison tells you which half is safe to drop: rotated sorted arrays, and peaks in any array.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Take 2 5 9 14 20 26 30 34 41 47 and move its last four values to the front: 30 34 41 47 2 5 9 14 20 26. This is a **rotated** sorted array: two sorted runs, with one drop between them. Binary search still works.`,
    },
    {
      t: 'md',
      md: `**The minimum** sits right after the drop. Compare a[mid] with the last value a[hi]. If a[mid] > a[hi], mid is in the higher run and the drop is to its right. Otherwise a[mid..hi] is sorted, so the minimum is mid or to its left.`,
    },
    {
      t: 'viz',
      algo: 'bs-rotated-min',
      caption: 'Each step compares a[mid] with a[hi] and keeps the side holding the drop. Pause and predict the next mid.',
      ask: [{ at: 'left', nth: 1, q: 'bs-q-rotmin-next' }],
    },
    {
      t: 'md',
      md: `**Searching** for a value: cut at mid, and at least one half is sorted (check a[lo] ≤ a[mid]). If the target lies within that sorted half's range, search there. If not, it can only be in the other half.`,
    },
    {
      t: 'viz',
      algo: 'bs-rotated-search',
      caption: 'The highlighted half is sorted, so one range check decides where to go. Pause and count the cells left.',
      ask: [{ at: 'lefthalf', nth: 1, q: 'bs-q-rotsearch-left' }],
    },
    {
      t: 'idea',
      md: 'Binary search needs a way to **rule out half**, not a sorted array. Rotated: one half is always sorted. Peak: walk uphill, because a climb must end at a peak.',
      points: ['rotated min: compare with a[hi], not a[lo]', 'search: find the sorted half first', 'peak: compare a[mid] with a[mid + 1]'],
    },
    {
      t: 'viz',
      algo: 'bs-peak',
      caption: 'Climbing toward the bigger neighbour always reaches a peak. Pause and predict where it ends.',
      ask: [{ at: 'down', nth: 1, q: 'bs-q-peak-end' }],
    },
    {
      t: 'code',
      title: 'Search a rotated sorted array',
      code: {
        cpp: `int searchRotated(const vector<int>& a, int x) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {                       // left half sorted
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {                                     // right half sorted
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}`,
        java: `static int searchRotated(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}`,
        python: `def search_rotated(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[lo] <= a[mid]:                      # left half sorted
            if a[lo] <= x < a[mid]: hi = mid - 1
            else: lo = mid + 1
        else:                                    # right half sorted
            if a[mid] < x <= a[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1`,
        js: `function searchRotated(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;
    if (a[lo] <= a[mid]) {
      if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
    } else {
      if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
    }
  }
  return -1;
}`,
        c: `int search_rotated(const int *a, int n, int x) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Duplicates break the guarantee',
      md: 'With repeats, 3 1 3 3 3 has a[lo] = a[mid] = a[hi], and neither half can be ruled out. The fix is to shrink by one (hi = hi − 1), which makes the worst case **O(n)**. Say so in an interview.',
    },
    { t: 'check', ids: ['bs-q-rot-min', 'bs-q-rot-count', 'bs-q-rot-which', 'bs-q-rot-dups', 'bs-q-peak-why'] },
  ],
}
