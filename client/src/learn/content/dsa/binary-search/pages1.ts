import type { Page } from '../../../types'

/* Binary search: halving, lower and upper bound, the invariant template, rotated arrays and peaks. */

export const halving: Page = {
  id: 'halving',
  title: 'Halving a sorted array',
  summary: 'Look at the middle, throw away the half that cannot hold the answer, repeat. A million sorted values need at most 20 looks.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `You look up "rat" in a dictionary. You open it somewhere in the middle and see "goat". Without thinking, you ignore the whole front half. You have just run one of the most powerful algorithms in computing.`,
    },
    {
      t: 'why',
      problem: 'A phone company has 10 lakh numbers in sorted order. For each call it must find one of them.',
      first: 'Start at the first number and read on until it turns up.',
      hurts: 'On average that is **5 lakh** looks per call. Each look removes only one number from the search.',
      idea: 'Use the order. Look at the **middle** one: it tells you on which side the number must be. One look removes half of everything that is left.',
    },
    {
      t: 'viz',
      algo: 'bs-page-by-page',
      caption: 'First page by page, then by halves. Compare the two counters at the end.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Search space', md: 'The places where the answer can still be. At the start it is everything.' },
        { term: 'lo, hi', md: 'The first and last place of the search space.' },
        { term: 'mid', md: 'The place in the middle, where you look next.' },
        { term: 'log₂ n', md: 'How many times you can halve n until 1 is left. For 10 lakh it is about 20.' },
      ],
    },
    {
      t: 'steps',
      title: 'Find 18 in 3 7 11 18 24 30 41',
      items: [
        { title: 'Look at the middle', md: 'Of seven values the middle one is at index 3. It is **18**: found at once, by luck.' },
        { title: 'Now find 30', md: 'The middle is 18. 30 is larger, so 3 7 11 18 are all out. Left: 24 30 41.' },
        { title: 'Look at the middle again', md: 'It is **30**. Found, after 2 looks.' },
        { title: 'And 8?', md: '18 is too large. Left: 3 7 11. 7 is too small. Left: 11. That is too large. **Nothing is left**, so 8 is not there.' },
      ],
    },
    {
      t: 'md',
      md: `## The same idea as a game

A friend thinks of a number from 1 to 31 and says only "higher" or "lower". Guessing 1, 2, 3, … can take 31 tries. Guessing the **middle** each time never takes more than 5.`,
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
    {
      t: 'world',
      items: [
        { place: 'Databases', md: 'An index is a tree of sorted pages, and inside each page the key is found by halving.' },
        { place: 'Finding a bad change', md: '`git bisect` tests the middle version, then the middle of the half that is left.' },
        { place: 'Repairing a cable', md: 'Test in the middle: if the signal is still good there, the fault lies in the far half.' },
      ],
    },
    {
      t: 'md',
      md: `## The road through this chapter

1. Exact searches, then **first** and **last** positions.
2. One template that ends the off-by-one mistakes.
3. The big step: searching when there is **no array at all**, only a question that turns from no to yes.`,
    },
    { t: 'check', ids: ['bs-q-dictionary-look', 'bs-q-log-million', 'bs-q-sorted-need', 'bs-q-absent-lo', 'bs-q-mid-overflow', 'bs-q-classic-fill'] },
  ],
}

export const bounds: Page = {
  id: 'bounds',
  title: 'Lower and upper bound',
  summary: 'With repeated values, "find x" is vague. Lower bound gives the first position with a value ≥ x, upper bound the first with a value > x. Together they answer counting, ranges and insert positions.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `In 1 3 3 5 5 5 8 9, where is 5? Index 3, 4 or 5 are all right. Interviews usually want a precise one: the **first** 5, the **last** 5, or where 6 would be inserted. One template answers all of them.`,
    },
    {
      t: 'why',
      problem: 'A shop\'s orders are sorted by date. How many came in on 5 March? There may be none, one or thousands.',
      first: 'Find any order of that date by halving, then walk left and right to the ends of the group.',
      hurts: 'If all 10 lakh orders are from that day, the walk takes 10 lakh steps, and halving has gained nothing.',
      idea: 'Do not look for the value, but for the **border**. One search finds where the 5s begin, and another where they are over. The count is the difference.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Lower bound', md: 'The first position whose value is at least x.' },
        { term: 'Upper bound', md: 'The first position whose value is greater than x.' },
        { term: 'Half-open range [lo, hi)', md: 'Contains lo but not hi. When lo = hi it is empty.' },
      ],
    },
    {
      t: 'steps',
      title: 'How many 4s are in 2 4 4 4 6 9?',
      items: [
        { title: 'Lower bound of 4', md: 'The first value that is at least 4 is at index **1**.' },
        { title: 'Upper bound of 4', md: 'The first value above 4 is the 6, at index **4**.' },
        { title: 'Count', md: '4 − 1 = **3**.' },
        { title: 'And how many 5s?', md: 'Both bounds give index 4, because 6 is the first value ≥ 5 and also the first > 5. 4 − 4 = **0**, with no special case.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Date ranges', md: '"Orders from 1 to 7 March" is a lower bound for the first day and an upper bound for the last.' },
        { place: 'Keeping a list sorted', md: 'The upper bound is the place where a new value is inserted without disturbing equal ones.' },
        { place: 'Grades', md: 'From a sorted list of limits 40, 60, 75, the bound of a mark tells which grade it gets.' },
      ],
    },
    { t: 'check', ids: ['bs-q-lb-value', 'bs-q-ub-value', 'bs-q-count', 'bs-q-insert', 'bs-q-less-than', 'bs-q-bound-match'] },
  ],
}

export const invariant: Page = {
  id: 'invariant',
  title: 'The invariant template',
  summary: 'Every binary search is "find where a yes/no answer flips". State what lo and hi mean, keep it true every step, and the off-by-one bugs disappear.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Most binary search bugs are off by one: an endless loop, or an answer one cell away. They all come from not knowing **what lo and hi mean**. Fix a meaning before writing code.`,
    },
    {
      t: 'why',
      problem: 'A program worked last month and fails today. There were 1,000 versions in between. Which one broke it?',
      first: 'Test the versions one after another.',
      hurts: 'If each test takes ten minutes, 1,000 of them take a week. And there is **no sorted array** here, so halving seems out of the question.',
      idea: 'Look at the answers instead: works, works, works, **fails, fails, fails**. They change only once. That is all the order you need: halve towards the point where they flip.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Predicate', md: 'A question with the answer yes or no, asked about each position. Here: "is version v bad?"' },
        { term: 'Monotone', md: 'Once the answer has changed to yes, it stays yes.' },
        { term: 'Invariant', md: 'A sentence about lo and hi that is true before and after every step.' },
      ],
    },
    {
      t: 'steps',
      title: 'First yes among: no no no yes yes yes yes (positions 0 to 6)',
      items: [
        { title: 'Say what lo and hi mean', md: '"The first yes is somewhere from lo to hi." Start with 0 and 6.' },
        { title: 'mid = 3 is yes', md: 'It may be the first one, so **keep it**: hi = 3.' },
        { title: 'mid = 1 is no', md: 'It cannot be the first yes, so leave it out: lo = 2.' },
        { title: 'mid = 2 is no', md: 'lo = 3. Now lo = hi = **3**. One place is left, and the sentence is still true, so that is the answer.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'git bisect', md: 'Finds the first bad commit among 1,000 in about 10 tests.' },
        { place: 'Capacity tests', md: '"Does the server survive v users?" is yes up to some v and no after it.' },
        { place: 'Medicine', md: 'The smallest dose that works is found between one that does not and one that does.' },
      ],
    },
    { t: 'check', ids: ['bs-q-tpl-monotone', 'bs-q-tpl-roundup', 'bs-q-tpl-loop', 'bs-q-tpl-none', 'bs-q-tpl-fill'] },
  ],
}

export const rotated: Page = {
  id: 'rotated',
  title: 'Rotated arrays and peaks',
  summary: 'Binary search works on arrays that are not fully sorted, as long as one comparison tells you which half is safe to drop: rotated sorted arrays, and peaks in any array.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `Take 2 5 9 14 20 26 30 34 41 47 and move its last four values to the front: 30 34 41 47 2 5 9 14 20 26. This is a **rotated** sorted array: two sorted runs, with one drop between them. Binary search still works.`,
    },
    {
      t: 'why',
      problem: 'A log keeps the last 1,000 events in a ring. New events overwrite the oldest, so the smallest time stamp stands **somewhere in the middle**.',
      first: 'Read all of them to find the oldest one.',
      hurts: 'That is O(n), though the data is almost sorted: two sorted pieces with a single break between them.',
      idea: 'Halving never needed "sorted". It needs **one look that rules out half**. Cut the ring anywhere: the break is in one piece, so the other piece is properly sorted.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Rotated', md: 'A sorted list whose front part has been moved to the end.' },
        { term: 'Break', md: 'The one place where a value is smaller than the one before it.' },
        { term: 'Peak', md: 'A value larger than both of its neighbours.' },
      ],
    },
    {
      t: 'steps',
      title: 'Find the smallest in 20 25 31 4 9 13 17',
      items: [
        { title: 'Compare the middle with the last', md: 'The middle is 4, the last is 17. 4 is smaller, so from 4 to 17 all is in order.' },
        { title: 'What does that rule out?', md: 'Everything right of 4. But 4 itself **may** be the smallest. Left: 20 25 31 4.' },
        { title: 'Again', md: 'The middle is 25, the last is 4. 25 is larger, so the break lies to the right. Left: 31 4.' },
        { title: 'Again', md: 'The middle is 31, larger than 4. Left: **4**.' },
      ],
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
      t: 'md',
      md: `## Climbing in fog

You stand on a hill in thick fog and want to reach some top. You cannot see it, but you feel which way is **up**. Follow it, and you must arrive at a top, because the climb has to end somewhere.

So one look at the slope is enough to forget the half behind you.`,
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
    {
      t: 'world',
      items: [
        { place: 'Ring buffers', md: 'Logs and audio buffers wrap around, so their oldest entry sits after a break.' },
        { place: 'Shift timetables', md: 'A day that starts at 22:00 lists 22, 23, 0, 1, …: a rotated order.' },
        { place: 'Tuning', md: 'Finding a best setting when results first rise and then fall is a peak search.' },
      ],
    },
    { t: 'check', ids: ['bs-q-rot-min', 'bs-q-rot-count', 'bs-q-rot-which', 'bs-q-rot-dups', 'bs-q-peak-why'] },
  ],
}
