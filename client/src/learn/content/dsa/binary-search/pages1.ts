import type { Page } from '../../../types'

/* Binary search: halving, lower and upper bound, the invariant template, rotated arrays and peaks. */

export const halving: Page = {
  id: 'halving',
  title: 'Halving a sorted array',
  summary: 'Look at the middle, throw away the half that cannot hold the answer, repeat. A million sorted values need at most 20 looks.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `You look up "rat" in a dictionary. You open it somewhere in the middle and see "hen". Without thinking, you ignore the whole front half. You have just run one of the most powerful algorithms in computing.`,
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
      t: 'think',
      items: [
        { ask: 'What does one look tell me?', md: 'If the numbers are in order, a lot: whether mine comes before or after.' },
        { ask: 'Which look tells me the most?', md: 'One at the start removes almost nothing if I am unlucky. The **middle** always removes half.' },
        { ask: 'What is left after that?', md: 'The same problem, with half as many numbers.' },
        { ask: 'When is it over?', md: 'When I found it, or when nothing is left. Then it is not there.' },
        { ask: 'So what is the method?', md: 'Ask the middle, keep one half, repeat. This is **binary search**.' },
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
    {
      t: 'examples',
      items: [
        {
          title: 'Dictionary',
          ask: 'A dictionary has 1,000 pages. How many pages must you open at most?',
          work: ['1,000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1.', '2¹⁰ = 1,024 is just above 1,000.'],
          answer: '10',
        },
        {
          title: 'Where would it belong?',
          ask: 'Search 8 in 3 7 11 18 24 30 41. Where does lo end?',
          work: ['Middle 18: too large, hi = 2.', 'Middle 7: too small, lo = 2.', 'Middle 11: too large, hi = 1. Stop.'],
          answer: 'lo = 2, the place where 8 belongs',
        },
        {
          title: 'Not in order',
          ask: 'Search 5 in 5 1 9 3. What goes wrong?',
          work: ['The middle is 1, at index 1. 5 is larger, so go right.', '9 is too large, and nothing is left. The answer is "not there".'],
          answer: 'The 5 at index 0 is missed, because the array is not sorted',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-dictionary-look', 'bs-q-log-million', 'bs-q-sorted-need', 'bs-q-absent-lo', 'bs-q-mid-overflow', 'bs-q-classic-fill'] },
  ],
}

export const bounds: Page = {
  id: 'bounds',
  title: 'Lower and upper bound',
  summary: 'With repeated values, "find x" is vague. Lower bound gives the first position with a value ≥ x, upper bound the first with a value > x. Together they answer counting, ranges and insert positions.',
  minutes: 17,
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
    { t: 'viz', algo: 'bs-grades', caption: 'Three students and four limits. Notice what happens when a mark equals a limit.' },
    {
      t: 'think',
      items: [
        { ask: 'Why was finding a 5 not enough?', md: 'There may be many equal ones. Any of them says nothing about where the group begins.' },
        { ask: 'What describes a group completely?', md: 'Its two borders: where it begins and where it is over.' },
        { ask: 'Can I ask for a border by yes or no?', md: 'Yes. "Is this value at least x?" gives no, no, yes, yes. The border is the first yes.' },
        { ask: 'And the other border?', md: 'The same with "larger than x".' },
        { ask: 'So what is the method?', md: 'Two searches for a first yes. These are **lower bound** and **upper bound**.' },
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
      t: 'steps',
      title: 'One more: the last value that is at most 5, in 2 4 4 4 6 9',
      items: [
        { title: 'Is there a 5?', md: 'No. A search for the value would end with "not found".' },
        { title: 'Ask for the border', md: 'The first value **above** 5 is the 6, at index 4. That is the upper bound.' },
        { title: 'One step back', md: 'Index 3 holds a **4**. That is the last value that is at most 5.' },
        { title: 'And for 1?', md: 'The upper bound is 0. One step back leaves the array, so there is no such value.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'At least 70',
          ask: 'Marks 35 40 40 55 70 70 70 90. How many are 70 or more?',
          work: ['The lower bound of 70 is index 4.', 'From there to the end: 8 − 4.'],
          answer: '4',
        },
        {
          title: 'From 40 to 70',
          ask: 'The same marks. How many lie from 40 to 70, both included?',
          work: ['The lower bound of 40 is 1. The upper bound of 70 is 7.', '7 − 1 = 6.'],
          answer: '6',
        },
        {
          title: 'Nearest value',
          ask: 'The same marks. Which one is nearest to 60?',
          work: ['The lower bound of 60 is index 4, the 70. Distance 10.', 'One before it: 55. Distance 5.'],
          answer: '55',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-lb-value', 'bs-q-ub-value', 'bs-q-count', 'bs-q-insert', 'bs-q-less-than', 'bs-q-bound-match'] },
  ],
}

export const invariant: Page = {
  id: 'invariant',
  title: 'The invariant template',
  summary: 'Every binary search is "find where a yes/no answer flips". State what lo and hi mean, keep it true every step, and the off-by-one bugs disappear.',
  minutes: 17,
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
    { t: 'viz', algo: 'bs-pipe', caption: 'Nine taps on one pipe. Compare what happens to a dry tap and to one with water.' },
    {
      t: 'think',
      items: [
        { ask: 'What did halving really use?', md: 'Not the numbers, but that all **no** come before all **yes**.' },
        { ask: 'What am I looking for?', md: 'The place where the answers flip.' },
        { ask: 'What may I throw away after a yes?', md: 'Everything after it. Not the yes itself, because it may be the first.' },
        { ask: 'And after a no?', md: 'Everything up to it, and the no as well.' },
        { ask: 'So what is the method?', md: 'One sentence that stays true: "the first yes is from lo to hi". That sentence is the **invariant**.' },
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
      t: 'steps',
      title: 'One more: the **last** yes among yes yes yes no no (positions 0 to 4)',
      items: [
        { title: 'Say what lo and hi mean', md: '"The last yes is from lo to hi."' },
        { title: 'mid = 2 is yes', md: 'It may be the last one, so keep it: lo = **2**.' },
        { title: 'Now 2 to 4, mid = 3 is no', md: 'Leave it out: hi = **2**. One place is left: the answer is 2.' },
        { title: 'The trap', md: 'With lo = 2 and hi = 3, rounding down gives mid = 2 again and again. So here mid must round **up**.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'First day over 100',
          ask: 'Total sales after each day: 20 50 90 130 200. On which position is the first total of 100 or more?',
          work: ['Positions 0 to 4. mid = 2: 90, no. lo = 3.', 'mid = 3: 130, yes. hi = 3.'],
          answer: 'Position 3, after 2 looks',
        },
        {
          title: 'How long does it take?',
          ask: '1,000 versions, 10 minutes per test. How long does the search for the bad version take?',
          work: ['1,000 versions need 10 tests.', '10 × 10 minutes.'],
          answer: '100 minutes instead of a week',
        },
        {
          title: 'Perhaps there is none',
          ask: 'Search the first yes among no no no. How do you notice that there is none?',
          work: ['Start with hi = 3, one past the end.', 'mid = 1: no, lo = 2. mid = 2: no, lo = 3.', 'lo = hi = 3.'],
          answer: 'The answer 3 lies past the end, so there is no yes',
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
  minutes: 19,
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
    { t: 'viz', algo: 'bs-shelf', caption: 'Nine volumes, wrongly put back. At each look, one of the two sides is in order.' },
    {
      t: 'think',
      items: [
        { ask: 'What is broken here?', md: '"Smaller means further left" is no longer true everywhere.' },
        { ask: 'What is still true?', md: 'There is only **one** break. If I cut the array in two, one part has no break.' },
        { ask: 'How do I see which part?', md: 'Its first value is smaller than its last.' },
        { ask: 'What can I do with the ordered part?', md: 'Ask whether my value lies between its two ends. If not, it is in the other part.' },
        { ask: 'So what is the method?', md: 'Find the ordered half, decide, drop one half. Binary search works on a **rotated array** too.' },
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
      t: 'steps',
      title: 'One more: find 9 in 20 25 31 4 9 13 17',
      items: [
        { title: 'Middle 4', md: 'From 4 to 17 all is in order.' },
        { title: 'Can 9 be there?', md: '4 < 9 ≤ 17, so yes. Left: 9 13 17.' },
        { title: 'Middle 13', md: 'From 9 to 13 all is in order, and 9 is inside. Left: **9**.' },
        { title: 'Found', md: '3 looks. The rule never changes: find the ordered side, then ask whether the value can be there.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Where is the break?',
          ask: 'Find the smallest in 5 6 7 1 2 3.',
          work: ['Middle 7, last 3: 7 is larger, so go right: 1 2 3.', 'Middle 2, last 3: smaller, so keep 1 2.', 'Middle 1, last 2: keep 1.'],
          answer: '1, at index 3',
        },
        {
          title: 'Climb to the top',
          ask: 'Find a peak in 1 3 8 12 4 2 by comparing neighbours.',
          work: ['8 and 12: it goes up, so go right: 12 4 2.', '4 and 2: it goes down, so keep 12 4.', '12 and 4: it goes down, so keep 12.'],
          answer: '12',
        },
        {
          title: 'Equal values',
          ask: 'Why is 3 3 1 3 a problem for finding the smallest?',
          work: ['The middle is 3, and the last is 3 too.', 'The smallest could lie on either side.', 'Only the last value can be dropped safely.'],
          answer: 'One look no longer rules out half. In the worst case it is O(n)',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-rot-min', 'bs-q-rot-count', 'bs-q-rot-which', 'bs-q-rot-dups', 'bs-q-peak-why'] },
  ],
}
