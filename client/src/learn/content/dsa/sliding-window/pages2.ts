import type { Page } from '../../../types'

/* Sliding window (matching windows, counting windows, window maximum), the cheatsheet and the chapter test. */

export const matchWindow: Page = {
  id: 'match-window',
  title: 'Matching windows: anagrams and the minimum window',
  summary: 'Compare the window’s letter counts with a target’s counts. Keep a number of letters still missing, so each step checks the match in O(1).',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `A search box must find every place where the letters of "listen" appear in some order. An anagram has exactly the same letter counts, so slide a window of 6 letters and compare its counts with the word's. The trick is to compare without rescanning the alphabet every step.`,
    },
    {
      t: 'why',
      problem: 'In a long text, find every place where the six letters of "listen" stand together **in any order**.',
      first: 'At each position take the six letters, sort them, and compare with the sorted word.',
      hurts: 'A text of 10 lakh letters means 10 lakh little sorts, though each window differs from the last by **one letter in and one out**.',
      idea: 'Order does not matter, so only the **counts** do. Keep the counts of the window, and one number that says how many letters are already right.',
    },
    {
      t: 'terms',
      items: [
        { term: 'need', md: 'How many of each letter the target has. It is worked out once.' },
        { term: 'have', md: 'How many of each letter the window has now.' },
        { term: 'Cover', md: 'The window covers the target if it has at least as many of every letter.' },
        { term: 'Permutation', md: 'The same letters in any order.' },
      ],
    },
    { t: 'viz', algo: 'sw-aisle', caption: 'Three things on the list, eight shelves. First walk until all are there, then see what can be left out.' },
    {
      t: 'think',
      items: [
        { ask: 'When do two pieces have the same letters?', md: 'When the **counts** are the same. The order plays no part.' },
        { ask: 'Must I compare all 26 counts each time?', md: 'Only two counts change when the window moves by one. The others stay right or wrong as they were.' },
        { ask: 'Can I keep "how many are right" as one number?', md: 'Yes. Update it when a count becomes right or stops being right.' },
        { ask: 'What if the length is not fixed?', md: 'Then grow until all is inside, and shrink while it stays inside.' },
        { ask: 'So what is the method?', md: 'Counts plus one number for "how much matches". This finds **anagrams** and the **minimum window**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Where does "ab" appear in any order in c a b b a?',
      items: [
        { title: 'need', md: 'a 1, b 1. The window is two letters long.' },
        { title: 'ca', md: 'a is right, b is missing.' },
        { title: 'ab', md: 'c went out and b came in. Both are right. **Match.**' },
        { title: 'bb', md: 'a went out and b came in. Now b is 2 and a is 0. No match.' },
        { title: 'ba', md: 'b went out and a came in. Both are right again. **Match.**' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-anagram',
      caption: 'need holds the pattern’s counts, have the window’s. Only the letter entering and the letter leaving can change the match. Pause and predict it.',
      ask: [{ at: 'slide', nth: 2, q: 'sw-q-ana-match' }],
    },
    {
      t: 'md',
      md: `Two maps and one number:

- **need**: counts of the target, built once.
- **have**: counts in the window, updated as letters enter and leave.
- **ok** (or **missing**): how far the window is from covering the target.

A letter entering or leaving changes one count, so it can change ok by at most one. The match test is "ok equals the number of target letters": O(1).`,
    },
    {
      t: 'idea',
      md: 'Keep a **single number** that says how close the window is to a match, and update it with each count change.',
      points: ['need: built once', 'have: one change in, one out', 'match test in O(1)'],
    },
    {
      t: 'steps',
      title: 'One more: the shortest piece of "xaybba" that has a, b and b',
      items: [
        { title: 'Need', md: 'a 1, b 2.' },
        { title: 'Walk', md: 'x a y b b: now one a and two b are inside. Length 5.' },
        { title: 'Leave out', md: 'x is not needed: length **4**, "aybb". Without the a it is broken, so stop.' },
        { title: 'Walk on', md: 'Take in a: "ybba" has all. y is not needed: "bba", length **3**. That is the answer.' },
      ],
    },
    {
      t: 'md',
      md: `## When the window may be longer

Now the letters of the target may stand anywhere in the window, with other letters between them. Which window is the **shortest**?

This is the variable window again. Grow until nothing is missing. Then let go of letters on the left as long as nothing becomes missing, and note the length each time.`,
    },
    {
      t: 'viz',
      algo: 'sw-min-window',
      caption: 'The minimum window: grow until missing reaches 0, then shrink while it stays 0, recording every window.',
    },
    {
      t: 'code',
      title: 'Smallest window of s containing every letter of t',
      code: {
        cpp: `string minWindow(const string& s, const string& t) {
    int need[128] = {0}, missing = t.size();
    for (char c : t) need[c]++;
    int l = 0, bl = 0, bestLen = INT_MAX;
    for (int r = 0; r < (int)s.size(); r++) {
        if (need[s[r]]-- > 0) missing--;
        while (missing == 0) {
            if (r - l + 1 < bestLen) bestLen = r - l + 1, bl = l;
            if (++need[s[l++]] > 0) missing++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bl, bestLen);
}`,
        java: `static String minWindow(String s, String t) {
    int[] need = new int[128];
    int missing = t.length();
    for (char c : t.toCharArray()) need[c]++;
    int l = 0, bl = 0, bestLen = Integer.MAX_VALUE;
    for (int r = 0; r < s.length(); r++) {
        if (need[s.charAt(r)]-- > 0) missing--;
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bl = l; }
            if (++need[s.charAt(l++)] > 0) missing++;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bl, bl + bestLen);
}`,
        python: `def min_window(s, t):
    need = Counter(t)
    missing, l, best = len(t), 0, (float('inf'), 0)
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            best = min(best, (r - l + 1, l))
            need[s[l]] += 1
            if need[s[l]] > 0:
                missing += 1
            l += 1
    size, start = best
    return '' if size == float('inf') else s[start:start + size]`,
        js: `function minWindow(s, t) {
  const need = new Map();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length, l = 0, bl = 0, bestLen = Infinity;
  for (let r = 0; r < s.length; r++) {
    if ((need.get(s[r]) ?? 0) > 0) missing--;
    need.set(s[r], (need.get(s[r]) ?? 0) - 1);
    while (missing === 0) {
      if (r - l + 1 < bestLen) { bestLen = r - l + 1; bl = l; }
      need.set(s[l], need.get(s[l]) + 1);
      if (need.get(s[l]) > 0) missing++;
      l++;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bl, bl + bestLen);
}`,
        c: `int min_window(const char *s, int n, const char *t, int *start) {
    int need[128] = {0}, missing = strlen(t);
    for (int i = 0; t[i]; i++) need[(int)t[i]]++;
    int l = 0, bestLen = n + 1;
    for (int r = 0; r < n; r++) {
        if (need[(int)s[r]]-- > 0) missing--;
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; *start = l; }
            if (++need[(int)s[l++]] > 0) missing++;
        }
    }
    return bestLen == n + 1 ? 0 : bestLen;
}`,
      },
      note: 'need[c] below 0 means the window has extra copies of c. Only a count going from 0 to 1 when a letter leaves makes it missing again.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Counting missing letters, not missing kinds',
      md: 'For t = "AAB" the window needs two As. If missing only counts kinds of letters, a window with one A looks complete. Count every copy, or compare each kind’s count with its need.',
    },
    {
      t: 'world',
      items: [
        { place: 'Search results', md: 'The short preview under a result is a small window of the page that holds all your words.' },
        { place: 'Biology', md: 'Finding places in DNA where a set of markers lie close together.' },
        { place: 'Reading logs', md: 'The shortest time span in which all of several warnings occurred.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Is an anagram inside?',
          ask: 'Does "eidbaooo" contain "ab" or "ba"?',
          work: ['Slide a window of 2: ei, id, db, ba.', 'In "ba" the counts are a 1, b 1, as needed.'],
          answer: 'Yes, at position 3',
        },
        {
          title: 'Shortest with all',
          ask: 'Shortest piece of "adobec" that contains a, b and c?',
          work: ['Walk to the end: a at 0, b at 3, c at 5.', 'The first letter a is needed, so nothing can be left out.'],
          answer: 'The whole "adobec", length 6',
        },
        {
          title: 'Not enough letters',
          ask: 'Shortest piece of "abc" that contains two a\'s?',
          work: ['Need a 2. The whole text has a 1.', 'The window never holds everything.'],
          answer: 'There is none',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-ana-size', 'sw-q-ana-cost', 'sw-q-mw-trace', 'sw-q-mw-neg', 'sw-q-mw-copies', 'sw-q-mw-order'] },
    {
      t: 'deeper',
      title: 'Permutation checks, and words instead of letters',
      blocks: [
        {
          t: 'md',
          md: `**Does s contain any permutation of p?** That is the anagram search stopping at the first match: same window, same counts.

**Substring with all words.** If p is a list of words of equal length w, slide windows over w different starting offsets, moving one whole word at a time, with a map from word to count. Each offset is a variable window over words.

**Why the minimum window is O(n + |t|).** Building need costs |t|. After that, r crosses s once and l crosses s at most once, each step O(1).`,
        },
      ],
    },
  ],
}

export const countingWindows: Page = {
  id: 'counting-windows',
  title: 'Counting windows: at most k, then exactly k',
  summary: 'To count every valid subarray, add r − l + 1 for each right end. Exactly k is at most k minus at most k − 1.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Sometimes the question is not the best window but **how many** windows work. Listing all n(n + 1) / 2 subarrays is far too slow for n = 10⁵. The window can count them anyway, a whole batch of subarrays per step.`,
    },
    {
      t: 'why',
      problem: 'A shop asks: in **how many** stretches of days did we sell at most 5 items in all?',
      first: 'List every stretch and test it.',
      hurts: '100 days have 5,050 stretches, and 1,00,000 days have about 5 billion. Only to write them down takes too long.',
      idea: '**Count them in batches.** Fix the last day. If the longest good stretch ending there has 4 days, then the ones with 3, 2 and 1 days are good too. That is 4 at once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Ending at r', md: 'All windows whose last cell is r. They differ only in where they start.' },
        { term: 'At most k', md: 'k or fewer.' },
        { term: 'Exactly k', md: 'Those with at most k, without those with at most k − 1.' },
      ],
    },
    { t: 'viz', algo: 'sw-stairs', caption: 'All stretches of five days in one table. In each column, the good cells stand together.' },
    {
      t: 'think',
      items: [
        { ask: 'Can I count without listing?', md: 'Only if many stretches can be counted in one step. I need groups.' },
        { ask: 'How do I group them so that none is counted twice?', md: 'By their **last day**. Each stretch has exactly one.' },
        { ask: 'What do I know inside one group?', md: 'If the longest good one has 4 days, the shorter ones cost less and are good as well.' },
        { ask: 'And "exactly k"?', md: 'There the shorter ones are not all good. But "at most k" without "at most k − 1" is what is left.' },
        { ask: 'So what is the method?', md: 'At each right end add the window\'s length. This is **counting with at most k**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Stretches with sum at most 4 in 2 1 3 1',
      items: [
        { title: 'Ending at 2', md: 'The longest good one is 2. That is **1**.' },
        { title: 'Ending at 1', md: '2 1 has sum 3. Good, and so is 1 alone. That is **2**.' },
        { title: 'Ending at 3', md: '2 1 3 has sum 6, too much. 1 3 has sum 4. So 1 3 and 3: **2**.' },
        { title: 'Ending at the last 1', md: '1 3 1 is 5, too much. 3 1 is 4. So **2**.' },
        { title: 'Total', md: '1 + 2 + 2 + 2 = **7**, without listing any stretch twice.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-count-at-most',
      caption: 'After each shrink, every window ending at r and starting from l to r is valid. Pause and count them.',
      ask: [{ at: 'count', nth: 3, q: 'sw-q-count-add' }],
    },
    {
      t: 'md',
      md: `Why r − l + 1? After shrinking, a[l..r] is the **longest** valid window ending at r. The rule is monotone, so every shorter window ending at r, a[l + 1..r] down to a[r..r], is valid too, and anything starting before l is not. That is exactly r − l + 1 windows.

**Exactly k** has no shrink rule: a window with too few can grow into one with too many. But at most k does, so:

exactly(k) = atMost(k) − atMost(k − 1).`,
    },
    {
      t: 'idea',
      md: 'Each right end adds **r − l + 1** valid windows, and **exactly k = at most k − at most k − 1**.',
      points: ['count, never list', 'two passes for "exactly"', 'O(n) each'],
    },
    {
      t: 'steps',
      title: 'One more: exactly two different letters in a b a c',
      items: [
        { title: 'At most 2 kinds', md: 'Ending at each letter: 1, 2, 3, then "ac" only: 2. Together **8**.' },
        { title: 'At most 1 kind', md: 'Each letter stands alone, because neighbours differ: 1, 1, 1, 1. Together **4**.' },
        { title: 'Exactly 2', md: '8 − 4 = **4**.' },
        { title: 'Check', md: 'ab, ba, aba and ac. Four.' },
      ],
    },
    {
      t: 'md',
      md: `## From "at most" to "exactly"

How many people in a hall are **exactly** 20 years old? Count those who are at most 20, and take away those who are at most 19. What remains is exactly 20.

Windows work the same way. "At most k" is easy to count, so do it twice and subtract.`,
    },
    {
      t: 'viz',
      algo: 'sw-exactly-k',
      caption: 'Two passes of the same counter, at most k and at most k − 1, then one subtraction.',
    },
    {
      t: 'code',
      title: 'Subarrays with exactly k distinct values',
      code: {
        cpp: `long long atMost(const vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    long long count = 0;
    for (int l = 0, r = 0; r < (int)a.size(); r++) {
        cnt[a[r]]++;
        while ((int)cnt.size() > k) {
            if (--cnt[a[l]] == 0) cnt.erase(a[l]);
            l++;
        }
        count += r - l + 1;
    }
    return count;
}
long long exactly(const vector<int>& a, int k) { return atMost(a, k) - atMost(a, k - 1); }`,
        java: `static long atMost(int[] a, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    long count = 0;
    for (int l = 0, r = 0; r < a.length; r++) {
        cnt.merge(a[r], 1, Integer::sum);
        while (cnt.size() > k) {
            if (cnt.merge(a[l], -1, Integer::sum) == 0) cnt.remove(a[l]);
            l++;
        }
        count += r - l + 1;
    }
    return count;
}
static long exactly(int[] a, int k) { return atMost(a, k) - atMost(a, k - 1); }`,
        python: `def at_most(a, k):
    cnt, l, count = {}, 0, 0
    for r, x in enumerate(a):
        cnt[x] = cnt.get(x, 0) + 1
        while len(cnt) > k:
            cnt[a[l]] -= 1
            if cnt[a[l]] == 0:
                del cnt[a[l]]
            l += 1
        count += r - l + 1
    return count

def exactly(a, k):
    return at_most(a, k) - at_most(a, k - 1)`,
        js: `function atMost(a, k) {
  const cnt = new Map();
  let l = 0, count = 0;
  for (let r = 0; r < a.length; r++) {
    cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);
    while (cnt.size > k) {
      cnt.set(a[l], cnt.get(a[l]) - 1);
      if (cnt.get(a[l]) === 0) cnt.delete(a[l]);
      l++;
    }
    count += r - l + 1;
  }
  return count;
}
const exactly = (a, k) => atMost(a, k) - atMost(a, k - 1);`,
        c: `// values in 0..MAXV−1; cnt zeroed before each call
long long at_most(const int *a, int n, int k, int *cnt) {
    long long count = 0;
    int l = 0, distinct = 0;
    for (int r = 0; r < n; r++) {
        if (cnt[a[r]]++ == 0) distinct++;
        while (distinct > k)
            if (--cnt[a[l++]] == 0) distinct--;
        count += r - l + 1;
    }
    return count;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Counts overflow 32 bits',
      md: 'n = 10⁵ allows about 5·10⁹ subarrays, more than a 32-bit int holds. Keep the count in a 64-bit integer in C++, Java and C.',
    },
    {
      t: 'world',
      items: [
        { place: 'Quality control', md: 'The number of production runs with at most two faulty pieces.' },
        { place: 'Language study', md: 'How many passages use exactly three different words from a list?' },
        { place: 'Interviews', md: '"Count the subarrays that …" is one of the most common forms of this chapter.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Small products',
          ask: 'How many runs in 2 5 3 have a product below 20?',
          work: ['Ending at 2: 1 run.', 'Ending at 5: 5 and 2 × 5 = 10: 2 runs.', 'Ending at 3: 2 × 5 × 3 = 30 is too much; 5 × 3 = 15 and 3: 2 runs.'],
          answer: '5 runs',
        },
        {
          title: 'Exactly one odd number',
          ask: 'How many runs in 2 1 2 3 have exactly one odd number?',
          work: ['At most one odd: ending at each value 1, 2, 3, 2. Together 8.', 'No odd at all: 1, 0, 1, 0. Together 2.', '8 − 2 = 6.'],
          answer: '6 runs',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-count-why', 'sw-q-count-total', 'sw-q-exact-why', 'sw-q-exact-calc', 'sw-q-count-k0', 'sw-q-count-fill'] },
    {
      t: 'deeper',
      title: 'Products, binary sums and "at least"',
      blocks: [
        {
          t: 'md',
          md: `**Product less than k.** With positive values the product grows as the window grows, so the same counter works: multiply on the right, divide on the left while the product is ≥ k, add r − l + 1.

**Binary subarrays with sum exactly g.** Values are 0 or 1, so atMost(g) − atMost(g − 1) applies. Prefix sums with a hash map also work, and handle negatives.

**At least k.** Count the complement: atLeast(k) = total − atMost(k − 1), where total = n(n + 1) / 2.`,
        },
      ],
    },
  ],
}

export const windowMaximum: Page = {
  id: 'window-maximum',
  title: 'Window maximum: the monotonic deque',
  summary: 'A maximum cannot be updated by removing one value, so keep a deque of candidates whose values decrease. The front is always the window’s maximum.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `A sum can drop the value that leaves. A **maximum** cannot: if the biggest value leaves, which one takes over? Rescanning the window costs O(k) per step. A deque of the values that could still become the maximum does it in O(1) on average.`,
    },
    {
      t: 'why',
      problem: 'A dashboard shows, for every minute, the **highest** temperature of the last 60 minutes.',
      first: 'Look through the 60 values again each minute.',
      hurts: 'That is n × k steps. And repairing seems impossible: when the highest value leaves, a stored maximum does not tell you who comes **second**.',
      idea: 'Keep only those who can **still become the highest**. A colder value that came earlier will leave sooner and never win, so forget it at once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Candidate', md: 'A value that could still be the maximum of some later window.' },
        { term: 'Deque', md: 'A queue open at both ends. You can add or remove at the front and at the back. Say "deck".' },
        { term: 'Monotonic', md: 'Always going one way. Here the values only get smaller from front to back.' },
      ],
    },
    { t: 'viz', algo: 'sw-squad', caption: 'One bowler joins each year and stays three years. Only those who may still become the best stay on the list.' },
    {
      t: 'think',
      items: [
        { ask: 'Why does repairing fail here?', md: 'When the largest leaves, I need the second largest, and I did not keep it.' },
        { ask: 'Must I keep everything then?', md: 'No. Who can never become the largest? A value with a **larger and younger** one behind it.' },
        { ask: 'What do the others look like?', md: 'Oldest first, each smaller than the one before. So the largest is always in front.' },
        { ask: 'Where do changes happen?', md: 'At the back, when a new one drives out smaller ones, and at the front, when the oldest is too old. A deque can do both.' },
        { ask: 'So what is the method?', md: 'Keep only the candidates. This is the **monotonic deque**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Highest of each 3 in 5 2 4 1 3',
      items: [
        { title: '5 comes, then 2', md: 'Candidates: 5, 2. The 2 is smaller but **younger**, so it may win later.' },
        { title: '4 comes', md: '4 is larger than 2 and younger. The 2 can never win again, so drop it. Candidates: 5, 4. Highest: **5**.' },
        { title: '1 comes', md: 'Add it: 5, 4, 1. But the 5 is now too old and leaves at the front. Highest: **4**.' },
        { title: '3 comes', md: 'It beats 1, so drop the 1. Candidates: 4, 3. Highest: **4**.' },
      ],
    },
    {
      t: 'md',
      md: `Think of a team that always sends its best player. A new player who is better **and** will stay longer makes all weaker, older ones useless for good.`,
    },
    {
      t: 'viz',
      algo: 'sw-deque-max',
      caption: 'Smaller values behind a new one are popped from the back; the front leaves when it falls out of the window. Pause at the first front pop.',
      ask: [{ at: 'pop-front', nth: 1, q: 'sw-q-dq-front' }],
    },
    {
      t: 'md',
      md: `For each new index r:

1. **Pop back** while a[back] ≤ a[r]. Those values are older and not bigger, so a[r] outlives them in every future window.
2. **Push** r at the back.
3. **Pop front** if the front index is r − k, now outside the window.
4. **Read** the maximum at the front once r ≥ k − 1.

The deque stores indices, not values, so step 3 can tell when the front has expired.`,
    },
    {
      t: 'idea',
      md: 'A value with a **bigger value after it** can never be a window maximum again, so throw it away.',
      points: ['deque values decrease front to back', 'front = maximum', 'each index pushed once, popped once'],
    },
    {
      t: 'steps',
      title: 'One more: the smallest of each 2 in 4 2 3 1',
      items: [
        { title: 'Turn the rule round', md: 'Now a **larger** value that came earlier is useless.' },
        { title: '4, then 2', md: '2 is smaller and younger, so drop 4. List: 2. Smallest: **2**.' },
        { title: '3', md: '3 is larger, but younger. Keep it. List: 2, 3. Smallest: **2**.' },
        { title: '1', md: 'The 2 is too old. 3 is larger than 1, so drop it. List: 1. Smallest: **1**. The result is 2 2 1.' },
      ],
    },
    {
      t: 'code',
      title: 'Maximum of every window of size k',
      code: {
        cpp: `vector<int> windowMax(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> out;
    for (int r = 0; r < (int)a.size(); r++) {
        while (!dq.empty() && a[dq.back()] <= a[r]) dq.pop_back();
        dq.push_back(r);
        if (dq.front() == r - k) dq.pop_front();
        if (r >= k - 1) out.push_back(a[dq.front()]);
    }
    return out;
}`,
        java: `static int[] windowMax(int[] a, int k) {
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    int[] out = new int[a.length - k + 1];
    for (int r = 0; r < a.length; r++) {
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[r]) dq.pollLast();
        dq.addLast(r);
        if (dq.peekFirst() == r - k) dq.pollFirst();
        if (r >= k - 1) out[r - k + 1] = a[dq.peekFirst()];
    }
    return out;
}`,
        python: `def window_max(a, k):
    dq, out = deque(), []
    for r, x in enumerate(a):
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(r)
        if dq[0] == r - k:
            dq.popleft()
        if r >= k - 1:
            out.append(a[dq[0]])
    return out`,
        js: `function windowMax(a, k) {
  const dq = [], out = [];
  let head = 0;
  for (let r = 0; r < a.length; r++) {
    while (dq.length > head && a[dq[dq.length - 1]] <= a[r]) dq.pop();
    dq.push(r);
    if (dq[head] === r - k) head++;
    if (r >= k - 1) out.push(a[dq[head]]);
  }
  return out;
}`,
        c: `int window_max(const int *a, int n, int k, int *out) {
    int *dq = malloc(sizeof(int) * n), h = 0, t = 0, m = 0;
    for (int r = 0; r < n; r++) {
        while (t > h && a[dq[t - 1]] <= a[r]) t--;
        dq[t++] = r;
        if (dq[h] == r - k) h++;
        if (r >= k - 1) out[m++] = a[dq[h]];
    }
    free(dq);
    return m;
}`,
      },
      note: 'In JavaScript, shift() on an array is O(n); a moving head index keeps the front pop O(1).',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Storing values instead of indices',
      md: 'With values alone you cannot tell whether the front has left the window, and equal values become ambiguous. Store indices and read a[i] when you need the value.',
    },
    {
      t: 'world',
      items: [
        { place: 'Network monitors', md: 'The peak load of the last five minutes, refreshed with every new reading.' },
        { place: 'Share charts', md: 'The highest and lowest price of the last 14 days are used in several trading indicators.' },
        { place: 'Image filters', md: 'The brightest pixel around each point (dilation) is a window maximum along rows, then columns.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Follow the deque',
          ask: 'Largest of each 2 in 1 3 2 5?',
          work: ['1, then 3 drives out 1: largest 3.', '2 goes behind 3: largest 3.', '5 drives out 2, and 3 is too old: largest 5.'],
          answer: '3 3 5',
        },
        {
          title: 'How much work in all?',
          ask: '1,000 values and k = 100. How many times can a value be put in or taken out?',
          work: ['Each value goes in once.', 'Each comes out at most once, at the front or at the back.', 'So at most 2 × 1,000.'],
          answer: 'At most 2,000 moves, whatever k is',
        },
        {
          title: 'Falling values',
          ask: 'What does the deque hold for 9 7 5 3 with k = 3 at the end?',
          work: ['No value ever drives out another one, because each is smaller.', '9 is too old when 3 comes.'],
          answer: '7, 5, 3, and the largest is 7',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-dq-why-pop', 'sw-q-dq-order', 'sw-q-dq-cost', 'sw-q-dq-trace', 'sw-q-dq-min', 'sw-q-dq-heap'] },
    {
      t: 'deeper',
      title: 'Minimums, heaps and the deque on prefix sums',
      blocks: [
        {
          t: 'md',
          md: `**Window minimum.** Flip the comparison: pop back while a[back] ≥ a[r]. The deque then increases from front to back.

**A heap also works**, in O(n log n): push (value, index) and pop the top while its index is outside the window. The deque is faster and simpler once you trust it.

**Shortest subarray with sum ≥ S, negatives allowed.** Keep a deque of prefix-sum indices with increasing values. For each j, pop the front while P[j] − P[front] ≥ S (recording lengths), and pop the back while P[back] ≥ P[j]. O(n) where the plain window fails.

**Max − min ≤ limit.** Two deques, one for the maximum and one for the minimum, inside a variable window: shrink while max − min exceeds the limit.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: sliding window',
  summary: 'Every window pattern on one page: what the window keeps, when it shrinks, and what it costs.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| The problem says | Window |
|---|---|
| every block of exactly k | **fixed**: add a[r], drop a[r − k] |
| longest with a rule | **grow**, shrink while invalid |
| shortest reaching a goal | **grow**, shrink while still valid |
| distinct values, repeats | **map** of counts, delete at 0 |
| anagram, contains all of t | **need / have** with one counter |
| count subarrays | add **r − l + 1** per r |
| exactly k | **atMost(k) − atMost(k − 1)** |
| max or min of each window | **monotonic deque** of indices |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'fixed window (sum, count)', time: 'O(n)', space: 'O(1)' },
        { op: 'variable window', time: 'O(n)', space: 'O(1)', note: 'each index in once, out once' },
        { op: 'window with a map', time: 'O(n)', space: 'O(distinct values)' },
        { op: 'anagrams, minimum window', time: 'O(n + m)', space: 'O(alphabet)' },
        { op: 'count windows, exactly k', time: 'O(n)', space: 'as above', note: 'two passes for exactly' },
        { op: 'window maximum (deque)', time: 'O(n)', space: 'O(k)' },
      ],
    },
    {
      t: 'code',
      title: 'The variable-window skeleton',
      code: {
        cpp: `int l = 0;
for (int r = 0; r < n; r++) {
    add(a[r]);
    while (!valid()) remove(a[l++]);
    best = max(best, r - l + 1);      // longest; count += r - l + 1 to count
}`,
        java: `int l = 0;
for (int r = 0; r < n; r++) {
    add(a[r]);
    while (!valid()) remove(a[l++]);
    best = Math.max(best, r - l + 1);
}`,
        python: `l = 0
for r in range(n):
    add(a[r])
    while not valid():
        remove(a[l]); l += 1
    best = max(best, r - l + 1)       # longest; count += r - l + 1 to count`,
        js: `let l = 0;
for (let r = 0; r < n; r++) {
  add(a[r]);
  while (!valid()) remove(a[l++]);
  best = Math.max(best, r - l + 1);
}`,
        c: `int l = 0;
for (int r = 0; r < n; r++) {
    add(a[r]);
    while (!valid()) remove(a[l++]);
    if (r - l + 1 > best) best = r - l + 1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The five bugs',
      md: '1. A window on sums with negative numbers. 2. best starting at 0 when every window can be negative. 3. Keys left in the map at count 0. 4. 32-bit counts of subarrays. 5. Values in the deque instead of indices.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: sliding window',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of the chapter, mixed. Aim for 16 or more before moving on to sorting.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'sw-t-fixed-sum',
        'sw-t-fixed-cost',
        'sw-t-ring',
        'sw-t-minlen',
        'sw-t-flips',
        'sw-t-monotone',
        'sw-t-negative',
        'sw-t-norep',
        'sw-t-kdistinct',
        'sw-t-replace',
        'sw-t-anagram',
        'sw-t-minwindow',
        'sw-t-count',
        'sw-t-exactly',
        'sw-t-deque-trace',
        'sw-t-deque-cost',
        'sw-t-skeleton',
        'sw-t-order',
        'sw-t-match',
        'sw-t-which',
      ],
    },
  ],
}
