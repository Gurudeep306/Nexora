import type { Page } from '../../../types'

/* Two pointers, lessons 1–4: opposite ends, same direction, pair sums on sorted data, 3-sum and k-sum. */

export const oppositeEnds: Page = {
  id: 'opposite-ends',
  title: 'Opposite ends',
  summary: 'One pointer at each end, both walking inwards. Every step settles at least one cell, so the walk takes O(n).',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `To check whether a word reads the same backwards, you do not copy it. One finger on the first letter, one on the last: compare, then move both inwards. Those two fingers are **two pointers**, and this chapter is about where to put them and when to move each one.`,
    },
    {
      t: 'viz',
      algo: 'tp-reverse',
      caption: 'lo and hi swap and step inwards. After each swap both cells are final. Pause and predict the array after the second swap.',
      ask: [{ at: 'swap', nth: 2, q: 'tp-q-rev-second' }],
    },
    {
      t: 'md',
      md: `The pattern has three parts:

1. **Start** lo = 0 and hi = n − 1.
2. **Each step** does something with a[lo] and a[hi], then moves at least one pointer inwards.
3. **Stop** when lo ≥ hi.

The pointers together move at most n times, so the loop is O(n) with O(1) extra memory. Reversing, palindrome checks and partitioning all follow this shape.`,
    },
    {
      t: 'idea',
      md: 'Two pointers that only move inwards **meet after at most n steps**, so any work that settles a cell per step is linear.',
      points: ['lo = 0, hi = n − 1', 'loop while lo < hi', 'every step moves a pointer', 'O(n) time, O(1) memory'],
    },
    {
      t: 'viz',
      algo: 'tp-palindrome',
      caption: 'Characters that do not count are skipped by the pointer standing on them. Only letters and digits are compared, ignoring case.',
    },
    {
      t: 'code',
      title: 'Palindrome check, ignoring punctuation and case',
      code: {
        cpp: `bool isPalindrome(const string& s) {
    int lo = 0, hi = (int)s.size() - 1;
    while (lo < hi) {
        if (!isalnum((unsigned char)s[lo])) lo++;
        else if (!isalnum((unsigned char)s[hi])) hi--;
        else if (tolower(s[lo++]) != tolower(s[hi--])) return false;
    }
    return true;
}`,
        java: `static boolean isPalindrome(String s) {
    int lo = 0, hi = s.length() - 1;
    while (lo < hi) {
        if (!Character.isLetterOrDigit(s.charAt(lo))) lo++;
        else if (!Character.isLetterOrDigit(s.charAt(hi))) hi--;
        else if (Character.toLowerCase(s.charAt(lo++)) != Character.toLowerCase(s.charAt(hi--))) return false;
    }
    return true;
}`,
        python: `def is_palindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if not s[lo].isalnum(): lo += 1
        elif not s[hi].isalnum(): hi -= 1
        elif s[lo].lower() != s[hi].lower(): return False
        else: lo, hi = lo + 1, hi - 1
    return True`,
        js: `function isPalindrome(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    if (!ok(s[lo])) lo++;
    else if (!ok(s[hi])) hi--;
    else if (s[lo++].toLowerCase() !== s[hi--].toLowerCase()) return false;
  }
  return true;
}`,
        c: `bool is_palindrome(const char *s) {
    int lo = 0, hi = (int)strlen(s) - 1;
    while (lo < hi) {
        if (!isalnum((unsigned char)s[lo])) lo++;
        else if (!isalnum((unsigned char)s[hi])) hi--;
        else if (tolower(s[lo++]) != tolower(s[hi--])) return false;
    }
    return true;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'lo < hi, not lo ≤ hi',
      md: 'When lo = hi both pointers stand on the same middle cell. Swapping or comparing it with itself is harmless but wasted; in partitioning code it can double-count. Stop at lo < hi unless the loop truly needs the middle cell.',
    },
    { t: 'check', ids: ['tp-q-rev-swaps', 'tp-q-rev-memory', 'tp-q-pal-skip', 'tp-q-pal-trace', 'tp-q-stop', 'tp-q-why-linear'] },
    {
      t: 'deeper',
      title: 'Almost a palindrome, and reversing parts',
      blocks: [
        {
          t: 'md',
          md: `**One deletion allowed.** Walk inwards as usual. At the first mismatch you may delete either a[lo] or a[hi], so check whether s[lo + 1..hi] or s[lo..hi − 1] is a palindrome. Two O(n) checks, still O(n) in total, because the outer walk stops at the first mismatch.

**Reversing a part.** The same loop reverses any range [l, r]: start lo = l, hi = r. Rotating an array by k is three reversals: the whole array, then the first k cells, then the rest. Each is O(n) with O(1) memory.

**Reversing words.** Reverse the whole string, then reverse each word inside it: "the sky is blue" becomes "blue is sky the".`,
        },
      ],
    },
  ],
}

export const sameDirection: Page = {
  id: 'same-direction',
  title: 'Same direction: reader and writer',
  summary: 'A fast pointer reads every cell; a slow pointer marks where the next kept value goes. The array is filtered in place.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Imagine a sorted pile of exam papers with duplicates. You read every paper, but only put a paper on the "keep" pile when it differs from the last one you kept. The reader moves every step; the writer moves only on a keep. That is the **same-direction** pattern.`,
    },
    {
      t: 'viz',
      algo: 'tp-dedupe',
      caption: 'r reads every value; w is where the next new value goes. Everything left of w is the answer.',
      ask: [{ at: 'keep', nth: 3, q: 'tp-q-dedupe-w' }],
    },
    {
      t: 'md',
      md: `The invariant does all the work: **a[0..w − 1] is the finished answer** for everything read so far. Each step either keeps a[r] (write it at w, w + 1) or skips it.

Because w ≤ r always, a write never destroys a value that has not been read yet. That is why the filter can run in the same array with O(1) extra memory.`,
    },
    {
      t: 'idea',
      md: 'Keep the invariant "**everything left of the writer is finished**", and in-place filtering becomes one pass.',
      points: ['r: reads every cell', 'w: next free slot of the answer', 'w ≤ r, so no unread value is lost', 'the answer is a[0..w − 1]'],
    },
    {
      t: 'viz',
      algo: 'tp-move-zeroes',
      caption: 'Each non-zero value is swapped down to w. Non-zeroes keep their order; the zeroes drift to the back.',
    },
    {
      t: 'viz',
      algo: 'tp-subsequence',
      caption: 'The same idea across two strings: j reads t, and i moves only when t[j] is the letter s still needs.',
    },
    {
      t: 'code',
      title: 'Remove duplicates from a sorted array',
      code: {
        cpp: `int dedupe(vector<int>& a) {
    if (a.empty()) return 0;
    int w = 1;
    for (int r = 1; r < (int)a.size(); r++)
        if (a[r] != a[w - 1]) a[w++] = a[r];
    return w;                 // a[0..w-1] holds the distinct values
}`,
        java: `static int dedupe(int[] a) {
    if (a.length == 0) return 0;
    int w = 1;
    for (int r = 1; r < a.length; r++)
        if (a[r] != a[w - 1]) a[w++] = a[r];
    return w;
}`,
        python: `def dedupe(a):
    if not a:
        return 0
    w = 1
    for r in range(1, len(a)):
        if a[r] != a[w - 1]:
            a[w] = a[r]
            w += 1
    return w`,
        js: `function dedupe(a) {
  if (a.length === 0) return 0;
  let w = 1;
  for (let r = 1; r < a.length; r++)
    if (a[r] !== a[w - 1]) a[w++] = a[r];
  return w;
}`,
        c: `int dedupe(int *a, int n) {
    if (n == 0) return 0;
    int w = 1;
    for (int r = 1; r < n; r++)
        if (a[r] != a[w - 1]) a[w++] = a[r];
    return w;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Compare with the last kept value',
      md: 'For "at most two copies of each value", compare a[r] with **a[w − 2]**, not a[r − 1]. The cells before r may already be overwritten, so compare with what was kept.',
    },
    { t: 'check', ids: ['tp-q-dedupe-invariant', 'tp-q-dedupe-result', 'tp-q-zero-order', 'tp-q-two-copies', 'tp-q-subseq', 'tp-q-remove-val'] },
    {
      t: 'deeper',
      title: 'Fast and slow pointers elsewhere',
      blocks: [
        {
          t: 'md',
          md: `**Linked lists.** The same names mean something else there: a slow pointer moving one node and a fast pointer moving two. They find the middle of a list and detect cycles (Floyd's algorithm, Linked lists chapter).

**Stable or not.** Move zeroes keeps the order of the non-zeroes because values only move left, in reading order. The opposite-ends partition in lesson 5 is faster in swaps but does not keep order.

**Counting writes.** Copying a[r] to a[w] even when r = w costs a write. If writes are expensive (flash memory), test r ≠ w first.`,
        },
      ],
    },
  ],
}

export const pairSum: Page = {
  id: 'pair-sum',
  title: 'Pair sum on sorted data',
  summary: 'On a sorted array, the sum of the two ends tells you which end can never be in the answer. Each step rules out one value.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Find two values that add up to a target. Trying every pair is O(n²). A hash map does it in O(n) with O(n) memory. If the array is **sorted**, two pointers need no extra memory at all, and the reason they work is a small, beautiful proof.`,
    },
    {
      t: 'viz',
      algo: 'tp-pair-sum',
      caption: 'Too small: lo moves right. Too big: hi moves left. Pause when the sum first goes over the target.',
      ask: [{ at: 'sum', nth: 3, q: 'tp-q-pair-move' }],
    },
    {
      t: 'md',
      md: `Why may we throw a value away? If a[lo] + a[hi] < target, then a[lo] plus **any** value left of hi is even smaller, since those values are ≤ a[hi]. So a[lo] is in no answer: lo moves right.

If the sum is too big, a[hi] plus any value right of lo is even bigger, so a[hi] is in no answer: hi moves left. Every step rules out one value with proof, so at most n − 1 steps.`,
    },
    {
      t: 'idea',
      md: 'On sorted data, comparing the two ends with the target **proves one of them useless**, so each step shrinks the search by one.',
      points: ['sum < target → lo + 1', 'sum > target → hi − 1', 'sum = target → found', 'O(n) time, O(1) memory'],
    },
    {
      t: 'viz',
      algo: 'tp-count-pairs',
      caption: 'Counting pairs with sum below a target: when a[lo] + a[hi] fits, a[lo] fits with every value in between, so count them all in one step.',
      ask: [{ at: 'count', nth: 1, q: 'tp-q-count-add' }],
    },
    {
      t: 'code',
      title: 'Pair with a given sum',
      code: {
        cpp: `pair<int, int> pairSum(const vector<int>& a, int target) {   // a is sorted
    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        long long s = (long long)a[lo] + a[hi];
        if (s == target) return {lo, hi};
        if (s < target) lo++; else hi--;
    }
    return {-1, -1};
}`,
        java: `static int[] pairSum(int[] a, int target) {   // a is sorted
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        long s = (long) a[lo] + a[hi];
        if (s == target) return new int[] {lo, hi};
        if (s < target) lo++; else hi--;
    }
    return null;
}`,
        python: `def pair_sum(a, target):   # a is sorted
    lo, hi = 0, len(a) - 1
    while lo < hi:
        s = a[lo] + a[hi]
        if s == target:
            return lo, hi
        if s < target:
            lo += 1
        else:
            hi -= 1
    return None`,
        js: `function pairSum(a, target) {   // a is sorted
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const s = a[lo] + a[hi];
    if (s === target) return [lo, hi];
    if (s < target) lo++; else hi--;
  }
  return null;
}`,
        c: `int pair_sum(const int *a, int n, int target, int *i, int *j) {   /* a is sorted */
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        long long s = (long long)a[lo] + a[hi];
        if (s == target) { *i = lo; *j = hi; return 1; }
        if (s < target) lo++; else hi--;
    }
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Unsorted input',
      md: 'The proof needs sorted order. On unsorted data, sort first (O(n log n)) if you only need the values; if the original indices matter, sort (value, index) pairs or use a hash map instead.',
    },
    { t: 'check', ids: ['tp-q-pair-proof', 'tp-q-pair-steps', 'tp-q-pair-vs-hash', 'tp-q-pair-unsorted', 'tp-q-count-trace', 'tp-q-closest-pair'] },
    {
      t: 'deeper',
      title: 'Variants of the same walk',
      blocks: [
        {
          t: 'md',
          md: `**Closest pair to a target.** Same moves; record |sum − target| at every step. The best pair is among the pairs visited, because every skipped pair was proven worse in the same direction.

**Pairs with difference k.** Here both pointers move right: if a[j] − a[i] < k move j, if > k move i. Same direction, still O(n) on sorted data.

**Counting pairs equal to the target.** When a[lo] + a[hi] = target with repeated values, count the run of equal values at each end and multiply, or the count is too small.

**Two sorted arrays.** One pointer at the start of A and one at the end of B finds a + b = target the same way.`,
        },
      ],
    },
  ],
}

export const kSum: Page = {
  id: 'k-sum',
  title: '3-sum and k-sum',
  summary: 'Fix one value, then run the pair search on the rest. Sorting lets you skip duplicates so each answer appears once.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `"Find all triples that add up to 0" is one of the most asked interview questions. Checking every triple is O(n³). The trick reuses the last lesson: **fix the first value, and the other two are a pair-sum problem** on the part of the array after it.`,
    },
    {
      t: 'viz',
      algo: 'tp-three-sum',
      caption: 'a[i] is fixed; lo and hi look for −a[i] in the rest. Equal values are skipped at all three pointers so no triple repeats.',
      ask: [{ at: 'skip-i', nth: 1, q: 'tp-q-skip-why' }],
    },
    {
      t: 'md',
      md: `Steps:

1. **Sort** the array: O(n log n).
2. For each i, if a[i] equals a[i − 1], **skip** it: its triples were already found.
3. Run the pair search on a[i + 1..n − 1] for the target −a[i]. After a match, move lo and hi past equal values.

n values × an O(n) pair search = **O(n²)**, and the sort is cheaper than that.`,
    },
    {
      t: 'idea',
      md: 'Each extra value in a k-sum costs one more loop around the pair search, **so k-sum is O(n^(k − 1))** after sorting.',
      points: ['2-sum: O(n)', '3-sum: O(n²)', '4-sum: O(n³)', 'skip equal values to avoid repeats'],
    },
    {
      t: 'viz',
      algo: 'tp-three-closest',
      caption: 'The closest version keeps the nearest sum seen. Below the target lo moves; above it hi moves; an exact hit ends the search.',
    },
    {
      t: 'code',
      title: '3-sum with no repeated triples',
      code: {
        cpp: `vector<array<int, 3>> threeSum(vector<int> a) {
    sort(a.begin(), a.end());
    vector<array<int, 3>> out;
    for (int i = 0, n = a.size(); i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                out.push_back({a[i], a[lo], a[hi]});
                while (lo < hi && a[lo] == a[lo + 1]) lo++;
                while (lo < hi && a[hi] == a[hi - 1]) hi--;
                lo++; hi--;
            }
        }
    }
    return out;
}`,
        java: `static List<int[]> threeSum(int[] a) {
    Arrays.sort(a);
    List<int[]> out = new ArrayList<>();
    for (int i = 0, n = a.length; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                out.add(new int[] {a[i], a[lo], a[hi]});
                while (lo < hi && a[lo] == a[lo + 1]) lo++;
                while (lo < hi && a[hi] == a[hi - 1]) hi--;
                lo++; hi--;
            }
        }
    }
    return out;
}`,
        python: `def three_sum(a):
    a.sort()
    out, n = [], len(a)
    for i in range(n - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, n - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append((a[i], a[lo], a[hi]))
                while lo < hi and a[lo] == a[lo + 1]: lo += 1
                while lo < hi and a[hi] == a[hi - 1]: hi -= 1
                lo, hi = lo + 1, hi - 1
    return out`,
        js: `function threeSum(a) {
  a.sort((x, y) => x - y);
  const out = [];
  for (let i = 0, n = a.length; i + 2 < n; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    let lo = i + 1, hi = n - 1;
    while (lo < hi) {
      const s = a[i] + a[lo] + a[hi];
      if (s < 0) lo++;
      else if (s > 0) hi--;
      else {
        out.push([a[i], a[lo], a[hi]]);
        while (lo < hi && a[lo] === a[lo + 1]) lo++;
        while (lo < hi && a[hi] === a[hi - 1]) hi--;
        lo++; hi--;
      }
    }
  }
  return out;
}`,
        c: `/* a sorted with qsort; out has room for the triples; returns how many */
int three_sum(const int *a, int n, int out[][3]) {
    int k = 0;
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                out[k][0] = a[i]; out[k][1] = a[lo]; out[k][2] = a[hi]; k++;
                while (lo < hi && a[lo] == a[lo + 1]) lo++;
                while (lo < hi && a[hi] == a[hi - 1]) hi--;
                lo++; hi--;
            }
        }
    }
    return k;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Overflow in 4-sum',
      md: 'Four values up to 10⁹ add to 4·10⁹, past a 32-bit int. Add them as 64-bit (`long long`, `long`) before comparing with the target.',
    },
    { t: 'check', ids: ['tp-q-3sum-cost', 'tp-q-3sum-sort', 'tp-q-3sum-dupes', 'tp-q-4sum-cost', 'tp-q-closest-exact', 'tp-q-3sum-trace'] },
    {
      t: 'deeper',
      title: 'Faster? And k-sum in general',
      blocks: [
        {
          t: 'md',
          md: `**Is O(n²) the limit?** For 3-sum, algorithms slightly faster than n² exist, but none is known that runs in O(n^(2 − ε)). Many geometry problems are proven "3-sum hard": as hard as 3-sum itself.

**General k-sum.** Write it recursively: kSum(start, k, target) loops over a[i] (skipping repeats) and calls kSum(i + 1, k − 1, target − a[i]); the base case k = 2 is the two-pointer pair search. Pruning helps: if a[i] · k > target, no later choice can work.

**Counting triples with sum below a target.** Combine lesson 3's counting trick with the fixed value: O(n²) in total.`,
        },
      ],
    },
  ],
}
