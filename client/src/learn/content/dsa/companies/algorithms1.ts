import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { checkArray, clampInt } from './kit'

/*
 * Company rounds, part 1: the staples of mass-hiring online tests.
 * A pattern printed row by row, a number taken apart digit by digit,
 * and a count-then-scan pass over a string.
 */

/* ───────────── A pattern is two counts per row ───────────── */

export const coPatternGrid: Algorithm = {
  id: 'co-pattern-grid',
  title: 'Star pyramid, row by row',
  blurb: 'Every pattern question is the same question: for row i, how many of each character? Here: n − i spaces, then 2i − 1 stars.',
  legend: { dim: 'spaces', found: 'stars printed' },
  inputs: [{ name: 'n', label: 'Rows', type: 'number', default: '5', min: 1, max: 7 }],
  random: () => ({ n: String(rint(3, 7)) }),
  code: {
    pseudo: `
function pyramid(n)
  for i ← 1 to n                     // @row
    print (n − i) spaces             // @space
    print (2i − 1) stars             // @star
  end                                // @done`,
    cpp: `
void pyramid(int n) {
    for (int i = 1; i <= n; i++) {                  // @row
        cout << string(n - i, ' ');                 // @space
        cout << string(2 * i - 1, '*') << "\\n";     // @star
    }
}                                                   // @done`,
    java: `
static void pyramid(int n) {
    for (int i = 1; i <= n; i++) {                       // @row
        System.out.print(" ".repeat(n - i));             // @space
        System.out.println("*".repeat(2 * i - 1));       // @star
    }
}                                                        // @done`,
    python: `
def pyramid(n):
    for i in range(1, n + 1):          # @row
        spaces = ' ' * (n - i)         # @space
        print(spaces + '*' * (2 * i - 1))  # @star
    # @done`,
    js: `
function pyramid(n) {
  for (let i = 1; i <= n; i++) {                        // @row
    const spaces = ' '.repeat(n - i);                   // @space
    console.log(spaces + '*'.repeat(2 * i - 1));        // @star
  }
}                                                       // @done`,
    c: `
void pyramid(int n) {
    for (int i = 1; i <= n; i++) {                      // @row
        for (int s = 0; s < n - i; s++) putchar(' ');   // @space
        for (int k = 0; k < 2 * i - 1; k++) putchar('*');   // @star
        putchar('\\n');
    }
}                                                       // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = clampInt(n, 1, 7, 'Rows')
      const W = 2 * N - 1
      const G = t.grid(
        'g',
        Array.from({ length: N }, () => Array.from({ length: W }, () => '')),
        { label: 'what gets printed', rowLabels: Array.from({ length: N }, (_, i) => `row ${i + 1}`), colLabels: Array.from({ length: W }, (_, c) => `${c}`) },
      )
      for (let i = 1; i <= N; i++) {
        G.clear()
        t.step('row', `Row ${i}: it needs ${N} − ${i} = ${N - i} space${N - i === 1 ? '' : 's'}, then 2·${i} − 1 = ${2 * i - 1} star${i === 1 ? '' : 's'}.`, { n: N, i })
        for (let c = 0; c < N - i; c++) G.role(i - 1, c, 'dim')
        t.step('space', N - i ? `Print ${N - i} space${N - i === 1 ? '' : 's'}: they push the stars to the middle.` : 'The last row needs no spaces.', { n: N, i, spaces: N - i })
        for (let c = N - i; c < N - i + 2 * i - 1; c++) {
          G.set(i - 1, c, '*')
          G.role(i - 1, c, 'found')
        }
        t.step('star', `Print ${2 * i - 1} star${i === 1 ? '' : 's'}. Each row has two more than the one above.`, { n: N, i, stars: 2 * i - 1 })
      }
      G.clear()
      t.step('done', `${N} rows. The whole trick was writing the two counts, n − i and 2i − 1, before writing any loop.`, { n: N })
    }),
}

/* ───────────── Take a number apart: mod 10 and div 10 ───────────── */

export const coDigits: Algorithm = {
  id: 'co-digits',
  title: 'Reverse a number, digit by digit',
  blurb: 'm mod 10 is the last digit; m div 10 drops it. Building rev × 10 + d puts the digits back in reverse order.',
  legend: { active: 'the last digit', found: 'just added to rev' },
  inputs: [{ name: 'n', label: 'Number', type: 'number', default: '12321', min: 1, max: 99999999 }],
  random: () => ({ n: String([12321, 4730, 9, 1221, 86420, 123456][rint(0, 5)]) }),
  code: {
    pseudo: `
function reverse(n)
  rev ← 0; m ← n                      // @init
  while m > 0
    d ← m mod 10                      // @take
    rev ← rev·10 + d; m ← m div 10    // @push
  return rev       (palindrome if rev = n)   // @done`,
    cpp: `
long long reverseNum(long long n) {
    long long rev = 0, m = n;          // @init
    while (m > 0) {
        int d = m % 10;                // @take
        rev = rev * 10 + d; m /= 10;   // @push
    }
    return rev;                        // @done
}`,
    java: `
static long reverseNum(long n) {
    long rev = 0, m = n;               // @init
    while (m > 0) {
        long d = m % 10;               // @take
        rev = rev * 10 + d; m /= 10;   // @push
    }
    return rev;                        // @done
}`,
    python: `
def reverse_num(n):
    rev, m = 0, n                      # @init
    while m > 0:
        d = m % 10                     # @take
        rev = rev * 10 + d; m //= 10   # @push
    return rev                         # @done`,
    js: `
function reverseNum(n) {
  let rev = 0, m = n;                      // @init
  while (m > 0) {
    const d = m % 10;                      // @take
    rev = rev * 10 + d; m = Math.floor(m / 10);   // @push
  }
  return rev;                              // @done
}`,
    c: `
long long reverse_num(long long n) {
    long long rev = 0, m = n;          // @init
    while (m > 0) {
        int d = m % 10;                // @take
        rev = rev * 10 + d; m /= 10;   // @push
    }
    return rev;                        // @done
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = clampInt(n, 1, 99999999, 'Number')
      const M = t.array('m', String(N).split('').map(Number), { label: 'm (what is left)' })
      const R = t.array('rev', [], { label: 'rev (built so far)' })
      let m = N
      let rev = 0
      t.step('init', `Start with m = ${N} and rev = 0.`, { m, rev })
      while (m > 0) {
        const d = m % 10
        M.clear().role(M.length - 1, 'active')
        R.clear()
        t.step('take', `m mod 10 = ${m} mod 10 = ${d}: the last digit.`, { m, rev, d })
        rev = rev * 10 + d
        m = Math.floor(m / 10)
        M.remove(M.length - 1)
        M.clear()
        R.push(d)
        R.clear().role(R.length - 1, 'found')
        t.step('push', `rev = rev·10 + ${d} = ${rev}; m div 10 drops that digit, leaving ${m || 0}.`, { m, rev, d })
      }
      R.clear()
      t.step('done', rev === N ? `rev = ${rev} equals n: ${N} reads the same both ways, so it is a palindrome.` : `rev = ${rev}, not ${N}, so ${N} is not a palindrome. The same loop also counts digits and sums them.`, { m, rev })
    }),
}

/* ───────────── First letter that appears once: count, then scan ───────────── */

export const coFirstUnique: Algorithm = {
  id: 'co-first-unique',
  title: 'First letter that appears once',
  blurb: 'Two passes: count every letter, then walk the string again and stop at the first count of 1.',
  legend: { active: 'the letter in hand', found: 'the answer' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'aabcbdc' }],
  random: () => ({ s: Array.from({ length: rint(6, 10) }, () => 'abcde'[rint(0, 4)]).join('') }),
  code: {
    pseudo: `
function firstUnique(s)
  cnt ← counts of 26 letters, all 0          // @init
  for each letter c in s: cnt[c] ← cnt[c] + 1   // @count
  for i ← 0 to |s| − 1
    if cnt[s[i]] = 1                          // @scan
      return i                                // @found
  return −1                                   // @none`,
    cpp: `
int firstUnique(const string& s) {
    int cnt[26] = {0};                              // @init
    for (char c : s) cnt[c - 'a']++;                // @count
    for (int i = 0; i < (int)s.size(); i++)
        if (cnt[s[i] - 'a'] == 1)                   // @scan
            return i;                               // @found
    return -1;                                      // @none
}`,
    java: `
static int firstUnique(String s) {
    int[] cnt = new int[26];                              // @init
    for (char c : s.toCharArray()) cnt[c - 'a']++;        // @count
    for (int i = 0; i < s.length(); i++)
        if (cnt[s.charAt(i) - 'a'] == 1)                  // @scan
            return i;                                     // @found
    return -1;                                            // @none
}`,
    python: `
def first_unique(s):
    cnt = [0] * 26                          # @init
    for c in s: cnt[ord(c) - 97] += 1       # @count
    for i, c in enumerate(s):
        if cnt[ord(c) - 97] == 1:           # @scan
            return i                        # @found
    return -1                               # @none`,
    js: `
function firstUnique(s) {
  const cnt = new Array(26).fill(0);                       // @init
  for (const c of s) cnt[c.charCodeAt(0) - 97]++;          // @count
  for (let i = 0; i < s.length; i++)
    if (cnt[s.charCodeAt(i) - 97] === 1)                   // @scan
      return i;                                            // @found
  return -1;                                               // @none
}`,
    c: `
int first_unique(const char *s) {
    int cnt[26] = {0};                              // @init
    for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;   // @count
    for (int i = 0; s[i]; i++)
        if (cnt[s[i] - 'a'] == 1)                   // @scan
            return i;                               // @found
    return -1;                                      // @none
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s ?? '').replace(/\s+/g, '').toLowerCase()
      if (!str.length) throw new Error('Type at least one letter')
      if (str.length > 14) throw new Error('Keep the text to 14 letters or fewer here')
      if (!/^[a-z]+$/.test(str)) throw new Error('Use the letters a to z only')
      const chars = [...str]
      const A = t.array('s', chars, { label: 's' })
      const cnt = t.map('cnt', { label: 'count of each letter' })
      t.step('init', 'Pass 1 counts every letter. Pass 2 finds the first one whose count is 1.', {})
      chars.forEach((c, i) => {
        A.clear().ptr('i', i).role(i, 'active')
        cnt.clear()
        cnt.add(c)
        cnt.mark(c, 'best')
        t.step('count', `'${c}' seen: its count is now ${cnt.get(c)}.`, { i })
      })
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i]
        A.clear().ptr('i', i).role(i, 'active')
        cnt.clear()
        cnt.mark(c, 'best')
        if (cnt.get(c) === 1) {
          A.clear().ptr('i', i).role(i, 'found')
          t.step('found', `'${c}' appears once: the answer is index ${i}. Every letter before it repeats.`, { i })
          return
        }
        t.step('scan', `'${c}' at index ${i} appears ${cnt.get(c)} times. Keep going.`, { i })
      }
      A.clear().ptr('i', null)
      cnt.clear()
      t.step('none', 'Every letter repeats, so the answer is −1. Two passes over the string: O(n) time and a 26-slot table.', {})
    }),
}

/* ───────────── Subarrays with a sum divisible by k: remainders of prefix sums ───────────── */

export const coModPrefix: Algorithm = {
  id: 'co-mod-prefix',
  title: 'Sums divisible by k: count equal remainders',
  blurb: 'a[i+1..j] is divisible by k exactly when the prefix sums at i and j leave the same remainder. Count each remainder as you go.',
  legend: { active: 'the value added', compare: 'its remainder bucket' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '4 5 0 -2 -3 1', maxLen: 10 },
    { name: 'k', label: 'k', type: 'number', default: '5', min: 2, max: 9 },
  ],
  random: () => ({ arr: list(rarr(rint(5, 9), -6, 9)), k: String(rint(2, 7)) }),
  code: {
    pseudo: `
function countDivisible(a, k)
  cnt[0..k−1] ← 0; cnt[0] ← 1; P ← 0; ans ← 0    // @init
  for each x in a
    P ← P + x; r ← ((P mod k) + k) mod k         // @add
    ans ← ans + cnt[r]                           // @count
    cnt[r] ← cnt[r] + 1                          // @store
  return ans                                     // @done`,
    cpp: `
long long countDivisible(const vector<long long>& a, int k) {
    vector<long long> cnt(k, 0); cnt[0] = 1; long long P = 0, ans = 0;   // @init
    for (long long x : a) {
        P += x; int r = ((P % k) + k) % k;           // @add
        ans += cnt[r];                               // @count
        cnt[r]++;                                    // @store
    }
    return ans;                                      // @done
}`,
    java: `
static long countDivisible(long[] a, int k) {
    long[] cnt = new long[k]; cnt[0] = 1; long P = 0, ans = 0;   // @init
    for (long x : a) {
        P += x; int r = (int) (((P % k) + k) % k);   // @add
        ans += cnt[r];                               // @count
        cnt[r]++;                                    // @store
    }
    return ans;                                      // @done
}`,
    python: `
def count_divisible(a, k):
    cnt = [0] * k; cnt[0] = 1; P = ans = 0   # @init
    for x in a:
        P += x; r = P % k                    # @add
        ans += cnt[r]                        # @count
        cnt[r] += 1                          # @store
    return ans                               # @done`,
    js: `
function countDivisible(a, k) {
  const cnt = new Array(k).fill(0); cnt[0] = 1; let P = 0, ans = 0;   // @init
  for (const x of a) {
    P += x; const r = ((P % k) + k) % k;       // @add
    ans += cnt[r];                             // @count
    cnt[r]++;                                  // @store
  }
  return ans;                                  // @done
}`,
    c: `
long long count_divisible(const long long *a, int n, int k) {
    long long cnt[64] = {0}, P = 0, ans = 0; cnt[0] = 1;   // @init
    for (int i = 0; i < n; i++) {
        P += a[i]; int r = ((P % k) + k) % k;   // @add
        ans += cnt[r];                          // @count
        cnt[r]++;                               // @store
    }
    return ans;                                 // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = checkArray(arr, 'Values', 1, 10, -50, 50)
      const K = clampInt(k, 2, 9, 'k')
      const A = t.array('a', a, { label: 'a' })
      const C = t.array('cnt', Array.from({ length: K }, (_, r) => (r === 0 ? 1 : 0)), { label: 'prefix sums seen, by remainder' })
      let P = 0
      let ans = 0
      t.step('init', `cnt[0] = 1 stands for the empty start (prefix sum 0). Two prefix sums with the same remainder mod ${K} enclose a stretch divisible by ${K}.`, { P, ans })
      a.forEach((x, i) => {
        P += x
        const r = ((P % K) + K) % K
        A.clear().ptr('i', i).role(i, 'active')
        C.clear().ptr('r', r).role(r, 'compare')
        t.step('add', `P = ${P - x} ${x < 0 ? '−' : '+'} ${Math.abs(x)} = ${P}; its remainder mod ${K} is ${r}${P < 0 ? ' (made non-negative)' : ''}.`, { P, r, ans })
        const add = Number(C.cells[r].v)
        ans += add
        t.step('count', `${add} earlier prefix sum${add === 1 ? '' : 's'} left remainder ${r}: each one starts a stretch ending here. ans = ${ans}.`, { P, r, ans })
        C.set(r, add + 1)
        t.step('store', `Remember this prefix sum: cnt[${r}] = ${add + 1}.`, { P, r, ans })
      })
      A.clear().ptr('i', null)
      C.clear().ptr('r', null)
      t.step('done', `${ans} stretch${ans === 1 ? '' : 'es'} with a sum divisible by ${K}, in one pass. Checking every stretch would take O(n²).`, { ans })
    }),
}

export const algorithms1: Algorithm[] = [coPatternGrid, coDigits, coFirstUnique, coModPrefix]
