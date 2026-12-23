import type { Page } from '../../../types'

/* Sliding window, lessons 1–3: fixed windows, variable windows, windows with a hash map. */

export const fixedWindow: Page = {
  id: 'fixed-window',
  title: 'Fixed window',
  summary: 'A window of k cells slides one step at a time. Each step adds the cell entering and removes the cell leaving, so every window costs O(1).',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A shop wants its best week from a year of daily sales. Adding every 7-day stretch from scratch repeats six of the seven numbers each time. Instead, keep one running total and **slide** it: add the new day, drop the oldest. That moving frame is a **sliding window**.`,
    },
    {
      t: 'viz',
      algo: 'sw-brute-vs-slide',
      caption: 'The same window sums, counted two ways. Watch the two work counters in the variables drift apart.',
    },
    {
      t: 'md',
      md: `A fixed window of size k has three moves:

1. **Build** the first window a[0..k − 1] once: k operations.
2. **Slide**: when r moves to the next index, add a[r] and remove a[r − k].
3. **Use** the window's value (a sum, a count) after each slide.

There are n − k + 1 windows and each slide is O(1), so the whole scan is O(n) whatever k is.`,
    },
    {
      t: 'idea',
      md: 'Neighbouring windows share all but two cells, so **update the window, never rebuild it**.',
      points: ['add a[r], remove a[r − k]', 'n − k + 1 windows', 'O(n) time, O(1) memory'],
    },
    {
      t: 'viz',
      algo: 'sw-fixed-sum',
      caption: 'The best block of k: slide, update the sum, keep the best. Pause and predict the next sum.',
      ask: [{ at: 'slide', nth: 2, q: 'sw-q-fixed-next' }],
    },
    {
      t: 'code',
      title: 'Best sum of k consecutive values',
      code: {
        cpp: `long long bestBlock(const vector<int>& a, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;
    for (int r = k; r < (int)a.size(); r++) {
        s += a[r] - a[r - k];
        best = max(best, s);
    }
    return best;
}`,
        java: `static long bestBlock(int[] a, int k) {
    long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long best = s;
    for (int r = k; r < a.length; r++) {
        s += a[r] - a[r - k];
        best = Math.max(best, s);
    }
    return best;
}`,
        python: `def best_block(a, k):
    s = sum(a[:k])
    best = s
    for r in range(k, len(a)):
        s += a[r] - a[r - k]
        best = max(best, s)
    return best`,
        js: `function bestBlock(a, k) {
  let s = 0;
  for (let i = 0; i < k; i++) s += a[i];
  let best = s;
  for (let r = k; r < a.length; r++) {
    s += a[r] - a[r - k];
    best = Math.max(best, s);
  }
  return best;
}`,
        c: `long long best_block(const int *a, int n, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];
        if (s > best) best = s;
    }
    return best;
}`,
      },
    },
    {
      t: 'viz',
      algo: 'sw-vowels',
      caption: 'Any value you can update in O(1) works: here, the number of vowels in the window.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Start best from the first window, not from 0',
      md: 'If every value is negative, the best block is negative too. Starting best at 0 prints 0, a sum no window has. Build the first window, then let best start there.',
    },
    {
      t: 'viz',
      algo: 'sw-circular',
      caption: 'On a ring, index r is really r mod n. The window wraps past the end like any other.',
    },
    { t: 'check', ids: ['sw-q-fixed-count', 'sw-q-fixed-cost', 'sw-q-fixed-update', 'sw-q-fixed-neg', 'sw-q-vowel-trace', 'sw-q-ring'] },
    {
      t: 'deeper',
      title: 'Averages, rings and windows of other things',
      blocks: [
        {
          t: 'md',
          md: `**Averages.** The best average of k values is the best sum divided by k, so never divide inside the loop. "Windows with average ≥ t" become "windows with sum ≥ k · t", which stays in whole numbers.

**Rings.** For a circular array, run r from k to n + k − 1 and read a[r mod n]. Grouping all the 1s on a ring is a window as wide as the number of ones: the swaps needed equal the zeros inside it.

**Other values.** A window can hold a count of letters, a product of non-zero values, or a bitmask, as long as one cell can be added and one removed in O(1). A maximum cannot be removed that way; that needs the deque from the last lesson.`,
        },
      ],
    },
  ],
}

export const variableWindow: Page = {
  id: 'variable-window',
  title: 'Variable window: grow and shrink',
  summary: 'The right end always grows; the left end moves only when the window breaks the rule. Each index enters and leaves once: O(n).',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Reach ₹700 of spending in as few consecutive days of a price list as possible. Take days one by one until you reach ₹700, then drop days from the front while you still can. The window has no fixed size: it **grows** on the right and **shrinks** on the left.`,
    },
    {
      t: 'viz',
      algo: 'sw-min-len',
      caption: 'Grow until the sum reaches S, then shrink while it still does, recording each length. Pause and count the shrinks.',
      ask: [{ at: 'shrink', nth: 2, q: 'sw-q-minlen-shrinks' }],
    },
    {
      t: 'md',
      md: `Every variable window follows one template:

1. **Grow**: move r one step and add a[r].
2. **Shrink**: while the window breaks the rule (or, for shortest answers, still meets the goal), remove a[l] and move l.
3. **Record** the window when it is valid.

Neither pointer ever moves back, so there are at most 2n moves in total.`,
    },
    {
      t: 'idea',
      md: 'A window works when the rule is **monotone**: if a window is valid, every smaller window inside it is valid too.',
      points: ['r always moves right', 'l moves right only to repair', 'O(n): each index in once, out once'],
    },
    {
      t: 'viz',
      algo: 'sw-flips',
      caption: 'k flips means at most k zeros in the window. A (k + 1)-th zero forces l past the first zero.',
    },
    {
      t: 'code',
      title: 'Longest run of 1s with at most k flips',
      code: {
        cpp: `int longestOnes(const vector<int>& a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        zeros += a[r] == 0;
        while (zeros > k) zeros -= a[l++] == 0;
        best = max(best, r - l + 1);
    }
    return best;
}`,
        java: `static int longestOnes(int[] a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < a.length; r++) {
        if (a[r] == 0) zeros++;
        while (zeros > k) if (a[l++] == 0) zeros--;
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
        python: `def longest_ones(a, k):
    l = zeros = best = 0
    for r, x in enumerate(a):
        zeros += x == 0
        while zeros > k:
            zeros -= a[l] == 0
            l += 1
        best = max(best, r - l + 1)
    return best`,
        js: `function longestOnes(a, k) {
  let l = 0, zeros = 0, best = 0;
  for (let r = 0; r < a.length; r++) {
    if (a[r] === 0) zeros++;
    while (zeros > k) if (a[l++] === 0) zeros--;
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
        c: `int longest_ones(const int *a, int n, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < n; r++) {
        zeros += a[r] == 0;
        while (zeros > k) zeros -= a[l++] == 0;
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Negative numbers break the shrink rule',
      md: 'With a negative value, dropping a cell can make the sum bigger, so "the sum is too big, shrink" stops being safe. For sums with negatives, use prefix sums with a hash map instead.',
    },
    { t: 'check', ids: ['sw-q-var-moves', 'sw-q-var-longest-where', 'sw-q-var-shortest-where', 'sw-q-var-neg', 'sw-q-flips-trace', 'sw-q-var-fill'] },
    {
      t: 'deeper',
      title: 'Longest versus shortest, and why O(n) despite the inner loop',
      blocks: [
        {
          t: 'md',
          md: `**Longest windows** shrink while the window is invalid and record after the shrink. **Shortest windows** shrink while the window is still valid and record inside the loop, before each removal.

**The inner while loop.** It can run many times for one r, but every run moves l forward and l never moves back, so over the whole scan it runs at most n times. Amortised, each step is O(1).

**When there is no monotone rule** (sums with negatives, "sum exactly k"), a window cannot decide which end to move. Prefix sums with a hash map solve those in O(n); "shortest with sum ≥ S" with negatives needs a monotonic deque over prefix sums.`,
        },
      ],
    },
  ],
}

export const windowMap: Page = {
  id: 'window-map',
  title: 'Window with a hash map',
  summary: 'When the rule is about which values are inside the window, keep a count per value. The map’s size tells you how many distinct values the window holds.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Find the longest stretch of a playlist where no song repeats. A sum cannot tell you that; you need to know **which** songs are in the window. A hash map from song to count, updated as songs enter and leave, answers it in O(1) per step.`,
    },
    {
      t: 'viz',
      algo: 'sw-no-repeat',
      caption: 'The map counts letters inside the window. A count of 2 means shrink until it drops back to 1.',
      ask: [{ at: 'shrink', nth: 4, q: 'sw-q-norep-l' }],
    },
    {
      t: 'md',
      md: `The map holds a count for each value in the window:

- **Grow**: cnt[a[r]] += 1.
- **Shrink**: cnt[a[l]] −= 1; when a count reaches 0, delete the key.
- The rule reads the map: "no count above 1", "at most k keys", "window length − largest count ≤ k".

Deleting keys at zero keeps size(map) equal to the number of distinct values in the window.`,
    },
    {
      t: 'idea',
      md: 'The map is the window’s **contents**: every value that enters adds one, every value that leaves takes one away.',
      points: ['delete keys that reach 0', 'size = distinct values', 'O(n) map updates in total'],
    },
    {
      t: 'viz',
      algo: 'sw-k-distinct',
      caption: 'At most k distinct values: the rule is size(map) ≤ k. A key leaves only when its count reaches 0.',
    },
    {
      t: 'code',
      title: 'Longest stretch with no repeated letter',
      code: {
        cpp: `int longestNoRepeat(const string& s) {
    unordered_map<char, int> cnt;
    int l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r]]++;
        while (cnt[s[r]] > 1) cnt[s[l++]]--;
        best = max(best, r - l + 1);
    }
    return best;
}`,
        java: `static int longestNoRepeat(String s) {
    Map<Character, Integer> cnt = new HashMap<>();
    int l = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        cnt.merge(s.charAt(r), 1, Integer::sum);
        while (cnt.get(s.charAt(r)) > 1) cnt.merge(s.charAt(l++), -1, Integer::sum);
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
        python: `def longest_no_repeat(s):
    cnt, l, best = {}, 0, 0
    for r, ch in enumerate(s):
        cnt[ch] = cnt.get(ch, 0) + 1
        while cnt[ch] > 1:
            cnt[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`,
        js: `function longestNoRepeat(s) {
  const cnt = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    cnt.set(s[r], (cnt.get(s[r]) ?? 0) + 1);
    while (cnt.get(s[r]) > 1) { cnt.set(s[l], cnt.get(s[l]) - 1); l++; }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
        c: `int longest_no_repeat(const char *s, int n) {
    int cnt[256] = {0}, l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[(unsigned char)s[r]]++;
        while (cnt[(unsigned char)s[r]] > 1) cnt[(unsigned char)s[l++]]--;
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}`,
      },
    },
    {
      t: 'viz',
      algo: 'sw-replace',
      caption: 'Keep the most common letter and replace the rest: the window is valid while length − maxCount ≤ k.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Forgetting to delete zero counts',
      md: 'If a count drops to 0 but the key stays, size(map) still counts a value that left the window. The "at most k distinct" check then shrinks far too much.',
    },
    { t: 'check', ids: ['sw-q-map-size', 'sw-q-map-delete', 'sw-q-norep-trace', 'sw-q-kd-trace', 'sw-q-replace-rule', 'sw-q-map-array'] },
    {
      t: 'deeper',
      title: 'Jumping l, and the count that never needs to shrink',
      blocks: [
        {
          t: 'md',
          md: `**Jumping instead of stepping.** For "no repeats", store each letter's last index. When s[r] was last seen at index j ≥ l, set l = j + 1 at once. Same O(n), fewer steps.

**Character replacement without rescans.** Keep maxCount as the largest count ever seen and never lower it. The window can only get longer when a bigger maxCount appears, so a stale maxCount never produces a wrong longer answer. It turns O(26 · n) into O(n).

**Arrays beat maps for small alphabets.** With only lowercase letters, int cnt[26] is faster than any hash map and has no worst case.`,
        },
      ],
    },
  ],
}
