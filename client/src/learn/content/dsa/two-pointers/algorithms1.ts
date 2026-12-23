import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint, sorted } from '../../../algorithms/util'

/*
 * Two pointers, part 1: opposite ends (reverse, palindrome), same direction
 * (remove duplicates, move zeroes, subsequence), and pair sums on sorted data.
 */

export const nums = (v: unknown, lo = 1, hi = 12) => {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || Math.abs(x) > 999)) throw new Error('Use whole numbers between −999 and 999.')
  return a
}

export const int = (v: unknown, name: string) => {
  const x = Number(v)
  if (!Number.isInteger(x) || Math.abs(x) > 9999) throw new Error(`${name} must be a whole number between −9999 and 9999.`)
  return x
}

const word = (v: unknown, max = 14) => {
  const s = String(v ?? '')
  if (!s.length || s.length > max) throw new Error(`Give 1 to ${max} characters.`)
  return s
}

/* ───────────────────────── Opposite ends: reverse ───────────────────────── */

export const tpReverse: Algorithm = {
  id: 'tp-reverse',
  title: 'Reverse in place: swap the two ends and walk inwards',
  blurb: 'One pointer at each end. Swap, step both inwards, stop when they meet. n / 2 swaps and no extra array.',
  legend: { compare: 'the two ends being swapped', done: 'in its final place' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '1 2 3 4 5 6 7', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(5, 10), 1, 30)) }),
  code: {
    pseudo: `
function reverse(a)
  lo ← 0; hi ← n − 1                      // @init
  while lo < hi
    swap a[lo] and a[hi]                  // @swap
    lo ← lo + 1; hi ← hi − 1
  return a                                // @done`,
    cpp: `
void reverseInPlace(vector<int>& a) {
    int lo = 0, hi = (int)a.size() - 1;                // @init
    while (lo < hi) {
        swap(a[lo], a[hi]);                            // @swap
        lo++; hi--;
    }
}                                                      // @done`,
    java: `
static void reverse(int[] a) {
    int lo = 0, hi = a.length - 1;                     // @init
    while (lo < hi) {
        int t = a[lo]; a[lo] = a[hi]; a[hi] = t;       // @swap
        lo++; hi--;
    }
}                                                      // @done`,
    python: `
def reverse(a):
    lo, hi = 0, len(a) - 1                  # @init
    while lo < hi:
        a[lo], a[hi] = a[hi], a[lo]         # @swap
        lo += 1
        hi -= 1
    return a                                # @done`,
    js: `
function reverse(a) {
  let lo = 0, hi = a.length - 1;                       // @init
  while (lo < hi) {
    [a[lo], a[hi]] = [a[hi], a[lo]];                   // @swap
    lo++; hi--;
  }
  return a;                                            // @done
}`,
    c: `
void reverse(int *a, int n) {
    int lo = 0, hi = n - 1;                            // @init
    while (lo < hi) {
        int t = a[lo]; a[lo] = a[hi]; a[hi] = t;       // @swap
        lo++; hi--;
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      let lo = 0
      let hi = n - 1
      A.ptr('lo', lo).ptr('hi', hi)
      if (n > 1) A.role(lo, 'compare').role(hi, 'compare')
      t.step('init', `lo starts at the first cell, hi at the last. Every swap fixes two cells for good.`, { lo, hi })
      let swaps = 0
      while (lo < hi) {
        const x = A.get(lo)
        const y = A.get(hi)
        A.swap(lo, hi)
        swaps++
        A.clear()
        for (let d = 0; d < lo; d++) A.role(d, 'done')
        for (let d = hi + 1; d < n; d++) A.role(d, 'done')
        A.role(lo, 'compare').role(hi, 'compare')
        t.step('swap', `Swap a[${lo}] = ${x} and a[${hi}] = ${y}. Both are now in their final places. Swaps so far: ${swaps}.`, { lo, hi, swaps })
        lo++
        hi--
        A.ptr('lo', lo < n ? lo : null).ptr('hi', hi >= 0 ? hi : null)
      }
      A.clear().ptr('lo', null).ptr('hi', null)
      for (let d = 0; d < n; d++) A.role(d, 'done')
      t.step('done', `The pointers met, so the array is reversed: ${swaps} swap${swaps === 1 ? '' : 's'} for ${n} values (⌊n / 2⌋), O(1) extra memory.`, { swaps })
    }),
}

/* ───────────────────────── Opposite ends: palindrome ───────────────────────── */

export const tpPalindrome: Algorithm = {
  id: 'tp-palindrome',
  title: 'Valid palindrome: compare from both ends, skip what does not count',
  blurb: 'Only letters and digits count, and case is ignored. Each pointer skips the characters that do not count, then the two must match.',
  legend: { compare: 'the two characters compared', dim: 'skipped', done: 'matched' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'No lemon, no melon' }],
  random: () => ({ s: ['Was it a cat I saw?', 'Step on no pets', 'Race a car', 'Top spot!', 'Abba', 'Taco cat', 'Not a palindrome'][rint(0, 6)] }),
  code: {
    pseudo: `
function isPalindrome(s)
  lo ← 0; hi ← n − 1                                    // @init
  while lo < hi
    if s[lo] is not a letter or digit: lo ← lo + 1      // @skip
    else if s[hi] is not a letter or digit: hi ← hi − 1 // @skip
    else if lower(s[lo]) ≠ lower(s[hi]): return false   // @differ
    else lo ← lo + 1; hi ← hi − 1                       // @match
  return true                                           // @done`,
    cpp: `
bool isPalindrome(const string& s) {
    int lo = 0, hi = (int)s.size() - 1;                         // @init
    while (lo < hi) {
        if (!isalnum((unsigned char)s[lo])) lo++;               // @skip
        else if (!isalnum((unsigned char)s[hi])) hi--;          // @skip
        else if (tolower(s[lo]) != tolower(s[hi])) return false; // @differ
        else { lo++; hi--; }                                    // @match
    }
    return true;                                                // @done
}`,
    java: `
static boolean isPalindrome(String s) {
    int lo = 0, hi = s.length() - 1;                            // @init
    while (lo < hi) {
        char a = s.charAt(lo), b = s.charAt(hi);
        if (!Character.isLetterOrDigit(a)) lo++;                // @skip
        else if (!Character.isLetterOrDigit(b)) hi--;           // @skip
        else if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false; // @differ
        else { lo++; hi--; }                                    // @match
    }
    return true;                                                // @done
}`,
    python: `
def is_palindrome(s):
    lo, hi = 0, len(s) - 1                      # @init
    while lo < hi:
        if not s[lo].isalnum():
            lo += 1                             # @skip
        elif not s[hi].isalnum():
            hi -= 1                             # @skip
        elif s[lo].lower() != s[hi].lower():
            return False                        # @differ
        else:
            lo, hi = lo + 1, hi - 1             # @match
    return True                                 # @done`,
    js: `
function isPalindrome(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  let lo = 0, hi = s.length - 1;                              // @init
  while (lo < hi) {
    if (!ok(s[lo])) lo++;                                     // @skip
    else if (!ok(s[hi])) hi--;                                // @skip
    else if (s[lo].toLowerCase() !== s[hi].toLowerCase()) return false; // @differ
    else { lo++; hi--; }                                      // @match
  }
  return true;                                                // @done
}`,
    c: `
bool is_palindrome(const char *s) {
    int lo = 0, hi = (int)strlen(s) - 1;                        // @init
    while (lo < hi) {
        if (!isalnum((unsigned char)s[lo])) lo++;               // @skip
        else if (!isalnum((unsigned char)s[hi])) hi--;          // @skip
        else if (tolower(s[lo]) != tolower(s[hi])) return false; // @differ
        else { lo++; hi--; }                                    // @match
    }
    return true;                                                // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const w = word(s, 20)
      const ch = [...w]
      const n = ch.length
      const ok = (c: string) => /[a-z0-9]/i.test(c)
      const A = t.array('s', ch.map((c) => (c === ' ' ? '␣' : c)), { label: 's', dense: true })
      const done = new Set<number>()
      const skipped = new Set<number>()
      let lo = 0
      let hi = n - 1
      const paint = () => {
        A.clear()
        for (const d of done) A.role(d, 'done')
        for (const d of skipped) A.role(d, 'dim')
        if (lo < hi) A.role(lo, 'compare').role(hi, 'compare')
        A.ptr('lo', lo < n ? lo : null).ptr('hi', hi >= 0 ? hi : null)
      }
      paint()
      t.step('init', 'lo at the first character, hi at the last. Only letters and digits count; upper and lower case are equal.', { lo, hi })
      while (lo < hi) {
        if (!ok(ch[lo])) {
          skipped.add(lo)
          const c = ch[lo]
          lo++
          paint()
          t.step('skip', `s[${lo - 1}] is "${c === ' ' ? 'a space' : c}", which does not count. Move lo right without comparing.`, { lo, hi })
        } else if (!ok(ch[hi])) {
          skipped.add(hi)
          const c = ch[hi]
          hi--
          paint()
          t.step('skip', `s[${hi + 1}] is "${c === ' ' ? 'a space' : c}", which does not count. Move hi left without comparing.`, { lo, hi })
        } else if (ch[lo].toLowerCase() !== ch[hi].toLowerCase()) {
          paint()
          t.step('differ', `"${ch[lo]}" ≠ "${ch[hi]}". One mismatch is enough: not a palindrome.`, { lo, hi, answer: 'false' })
          return
        } else {
          paint()
          t.step('match', `"${ch[lo]}" and "${ch[hi]}" match (case ignored). Step both pointers inwards.`, { lo, hi })
          done.add(lo).add(hi)
          lo++
          hi--
          paint()
        }
      }
      for (let d = 0; d < n; d++) if (!skipped.has(d)) done.add(d)
      lo = n
      hi = -1
      paint()
      t.step('done', 'The pointers met with no mismatch: a palindrome. Each character was looked at once: O(n) time, O(1) memory.', { answer: 'true' })
    }),
}

/* ───────────────────────── Same direction: remove duplicates ───────────────────────── */

export const tpDedupe: Algorithm = {
  id: 'tp-dedupe',
  title: 'Remove duplicates from a sorted array: a reader and a writer',
  blurb: 'The fast pointer reads every value; the slow pointer writes only values that differ from the last one written. Everything left of the writer is the answer.',
  legend: { compare: 'reader and the last kept value', write: 'written', done: 'kept (the answer so far)', dim: 'old leftovers' },
  inputs: [{ name: 'arr', label: 'Sorted values', type: 'array', default: '1 1 2 3 3 3 4 5 5', maxLen: 12 }],
  random: () => ({ arr: list(sorted(rarr(rint(7, 11), 1, 6))) }),
  code: {
    pseudo: `
function dedupe(a)
  w ← 1                                   // @init
  for r ← 1 to n − 1
    if a[r] ≠ a[w − 1]
      a[w] ← a[r]; w ← w + 1              // @keep
    else skip a[r]                        // @skip
  return w                                // @done`,
    cpp: `
int dedupe(vector<int>& a) {
    if (a.empty()) return 0;
    int w = 1;                                         // @init
    for (int r = 1; r < (int)a.size(); r++) {
        if (a[r] != a[w - 1]) a[w++] = a[r];           // @keep
        // else: a duplicate, skip it                     @skip
    }
    return w;                                          // @done
}`,
    java: `
static int dedupe(int[] a) {
    if (a.length == 0) return 0;
    int w = 1;                                         // @init
    for (int r = 1; r < a.length; r++) {
        if (a[r] != a[w - 1]) a[w++] = a[r];           // @keep
        // else: a duplicate, skip it                     @skip
    }
    return w;                                          // @done
}`,
    python: `
def dedupe(a):
    if not a:
        return 0
    w = 1                               # @init
    for r in range(1, len(a)):
        if a[r] != a[w - 1]:
            a[w] = a[r]
            w += 1                      # @keep
        # else: a duplicate, skip it      @skip
    return w                            # @done`,
    js: `
function dedupe(a) {
  if (a.length === 0) return 0;
  let w = 1;                                           // @init
  for (let r = 1; r < a.length; r++) {
    if (a[r] !== a[w - 1]) a[w++] = a[r];              // @keep
    // else: a duplicate, skip it                         @skip
  }
  return w;                                            // @done
}`,
    c: `
int dedupe(int *a, int n) {
    if (n == 0) return 0;
    int w = 1;                                         // @init
    for (int r = 1; r < n; r++) {
        if (a[r] != a[w - 1]) a[w++] = a[r];           // @keep
        // else: a duplicate, skip it                     @skip
    }
    return w;                                          // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = sorted(nums(arr, 1, 12))
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      let w = 1
      const paint = (r: number) => {
        A.clear()
        for (let d = 0; d < w; d++) A.role(d, 'done')
        A.ptr('w', w < n ? w : null).ptr('r', r < n ? r : null)
        A.range([{ from: 0, to: w - 1, role: 'window', label: `${w} kept` }])
      }
      paint(1)
      t.step('init', `a[0] = ${a[0]} is always kept. w = 1 is where the next new value will go; r reads from index 1.`, { w, r: 1 })
      for (let r = 1; r < n; r++) {
        const v = a[r]
        const last = A.get(w - 1) as number
        if (v !== last) {
          A.set(w, v)
          w++
          paint(r)
          A.role(w - 1, 'write').role(r, r === w - 1 ? 'write' : 'compare')
          t.step('keep', `a[${r}] = ${v} differs from the last kept value ${last}: write it at index ${w - 1}. Now w = ${w}.`, { r, w, kept: w })
        } else {
          paint(r)
          A.role(r, 'compare').role(w - 1, 'compare')
          t.step('skip', `a[${r}] = ${v} equals the last kept value. A duplicate: r moves on, w stays at ${w}.`, { r, w })
        }
      }
      A.clear().ptr('r', null).ptr('w', null)
      for (let d = 0; d < w; d++) A.role(d, 'done')
      for (let d = w; d < n; d++) A.role(d, 'dim')
      A.range([{ from: 0, to: w - 1, role: 'window', label: `answer: ${w} values` }])
      t.step('done', `${w} distinct values sit in a[0..${w - 1}]. The cells after them are leftovers. One pass, O(1) extra memory.`, { answer: w })
    }),
}

/* ───────────────────────── Same direction: move zeroes ───────────────────────── */

export const tpMoveZeroes: Algorithm = {
  id: 'tp-move-zeroes',
  title: 'Move zeroes to the end, keeping the order of the rest',
  blurb: 'The reader walks every cell; each non-zero value is swapped down to the writer. The non-zeroes keep their order and the zeroes collect at the back.',
  legend: { compare: 'reader and writer swapped', done: 'final non-zero part', dim: 'zero' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '0 1 0 3 12 0 5', maxLen: 12 }],
  random: () => ({ arr: list(Array.from({ length: rint(6, 10) }, () => (Math.random() < 0.4 ? 0 : rint(1, 9)))) }),
  code: {
    pseudo: `
function moveZeroes(a)
  w ← 0                                   // @init
  for r ← 0 to n − 1
    if a[r] ≠ 0
      swap a[w] and a[r]; w ← w + 1       // @keep
    else leave the zero                   // @skip
  return a                                // @done`,
    cpp: `
void moveZeroes(vector<int>& a) {
    int w = 0;                                         // @init
    for (int r = 0; r < (int)a.size(); r++) {
        if (a[r] != 0) swap(a[w++], a[r]);             // @keep
        // a zero: leave it for now                       @skip
    }
}                                                      // @done`,
    java: `
static void moveZeroes(int[] a) {
    int w = 0;                                         // @init
    for (int r = 0; r < a.length; r++) {
        if (a[r] != 0) { int t = a[w]; a[w] = a[r]; a[r] = t; w++; } // @keep
        // a zero: leave it for now                       @skip
    }
}                                                      // @done`,
    python: `
def move_zeroes(a):
    w = 0                               # @init
    for r in range(len(a)):
        if a[r] != 0:
            a[w], a[r] = a[r], a[w]
            w += 1                      # @keep
        # a zero: leave it for now        @skip
    return a                            # @done`,
    js: `
function moveZeroes(a) {
  let w = 0;                                           // @init
  for (let r = 0; r < a.length; r++) {
    if (a[r] !== 0) { [a[w], a[r]] = [a[r], a[w]]; w++; } // @keep
    // a zero: leave it for now                           @skip
  }
  return a;                                            // @done
}`,
    c: `
void move_zeroes(int *a, int n) {
    int w = 0;                                         // @init
    for (int r = 0; r < n; r++) {
        if (a[r] != 0) { int t = a[w]; a[w] = a[r]; a[r] = t; w++; } // @keep
        // a zero: leave it for now                       @skip
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      let w = 0
      const paint = (r: number) => {
        A.clear()
        for (let d = 0; d < w; d++) A.role(d, 'done')
        for (let d = w; d < n; d++) if (A.get(d) === 0 && d !== r) A.role(d, 'dim')
        A.ptr('w', w < n ? w : null).ptr('r', r < n ? r : null)
      }
      paint(0)
      t.step('init', 'w = 0 marks where the next non-zero value belongs. Everything left of w is finished.', { w, r: 0 })
      for (let r = 0; r < n; r++) {
        const v = A.get(r) as number
        if (v !== 0) {
          const from = w
          A.swap(w, r)
          w++
          paint(r)
          if (from === r) A.role(r, 'compare')
          else A.role(from, 'compare').role(r, 'compare')
          t.step('keep', from === r ? `a[${r}] = ${v} is non-zero and already at the writer: keep it, w = ${w}.` : `a[${r}] = ${v} is non-zero: swap it down to index ${from}; the zero moves up to index ${r}. w = ${w}.`, { r, w })
        } else {
          paint(r)
          A.role(r, 'compare')
          t.step('skip', `a[${r}] = 0: leave it. The writer waits at ${w} for the next non-zero value.`, { r, w })
        }
      }
      A.clear().ptr('r', null).ptr('w', null)
      for (let d = 0; d < w; d++) A.role(d, 'done')
      for (let d = w; d < n; d++) A.role(d, 'dim')
      t.step('done', `${w} non-zero values keep their order at the front, ${n - w} zero${n - w === 1 ? '' : 's'} at the back. One pass, in place.`, { nonzero: w })
    }),
}

/* ───────────────────────── Same direction across two strings: subsequence ───────────────────────── */

export const tpSubsequence: Algorithm = {
  id: 'tp-subsequence',
  title: 'Is s a subsequence of t? One pointer in each string',
  blurb: 'Walk t once. Whenever t[j] equals the next needed letter s[i], i moves on. If i reaches the end of s, every letter was found in order.',
  legend: { compare: 'the two letters compared', done: 'matched', dim: 'skipped in t' },
  inputs: [
    { name: 's', label: 's (the short word)', type: 'string', default: 'ace' },
    { name: 't', label: 't (the long word)', type: 'string', default: 'abcbdce' },
  ],
  random: () => [{ s: 'abc', t: 'ahbgdc' }, { s: 'axc', t: 'ahbgdc' }, { s: 'cat', t: 'concert' }, { s: 'dog', t: 'diagonal' }, { s: 'pin', t: 'planning' }][rint(0, 4)],
  code: {
    pseudo: `
function isSubsequence(s, t)
  i ← 0                                       // @init
  for j ← 0 to |t| − 1
    if i < |s| and s[i] = t[j]: i ← i + 1     // @match
    else skip t[j]                            // @skip
  return i = |s|                              // @done`,
    cpp: `
bool isSubsequence(const string& s, const string& t) {
    size_t i = 0;                                      // @init
    for (size_t j = 0; j < t.size(); j++) {
        if (i < s.size() && s[i] == t[j]) i++;         // @match
        // else: t[j] is not needed, skip it              @skip
    }
    return i == s.size();                              // @done
}`,
    java: `
static boolean isSubsequence(String s, String t) {
    int i = 0;                                         // @init
    for (int j = 0; j < t.length(); j++) {
        if (i < s.length() && s.charAt(i) == t.charAt(j)) i++; // @match
        // else: t[j] is not needed, skip it              @skip
    }
    return i == s.length();                            // @done
}`,
    python: `
def is_subsequence(s, t):
    i = 0                                   # @init
    for ch in t:
        if i < len(s) and s[i] == ch:
            i += 1                          # @match
        # else: not needed, skip it           @skip
    return i == len(s)                      # @done`,
    js: `
function isSubsequence(s, t) {
  let i = 0;                                           // @init
  for (const ch of t) {
    if (i < s.length && s[i] === ch) i++;              // @match
    // else: not needed, skip it                          @skip
  }
  return i === s.length;                               // @done
}`,
    c: `
bool is_subsequence(const char *s, const char *t) {
    size_t i = 0, n = strlen(s);                       // @init
    for (size_t j = 0; t[j]; j++) {
        if (i < n && s[i] == t[j]) i++;                // @match
        // else: not needed, skip it                      @skip
    }
    return i == n;                                     // @done
}`,
  },
  run: ({ s, t: tt }) =>
    trace((t) => {
      const a = [...word(s, 8)]
      const b = [...word(tt, 14)]
      const S = t.array('s', a, { label: 's', dense: true })
      const T = t.array('t', b, { label: 't', dense: true })
      let i = 0
      S.ptr('i', 0)
      T.ptr('j', 0)
      t.step('init', `i points at the next letter of s we still need ("${a[0]}"); j walks through t.`, { i, j: 0 })
      for (let j = 0; j < b.length; j++) {
        S.clear()
        for (let d = 0; d < i; d++) S.role(d, 'done')
        T.clear()
        for (let d = 0; d < j; d++) if (T.get(d) !== undefined) T.role(d, 'dim')
        T.ptr('j', j)
        if (i < a.length && a[i] === b[j]) {
          S.role(i, 'compare')
          T.role(j, 'compare')
          i++
          S.ptr('i', i < a.length ? i : null)
          t.step('match', `t[${j}] = "${b[j]}" is the letter we need: matched. i moves to ${i}${i === a.length ? ' (end of s)' : ` ("${a[i]}")`}.`, { i, j })
          T.role(j, 'done')
        } else {
          if (i < a.length) S.role(i, 'compare')
          T.role(j, 'compare')
          t.step('skip', i < a.length ? `t[${j}] = "${b[j]}" is not "${a[i]}". Skip it; i stays at ${i}.` : `All of s is matched already; the rest of t does not matter.`, { i, j })
        }
      }
      S.clear().ptr('i', null)
      for (let d = 0; d < i; d++) S.role(d, 'done')
      T.clear().ptr('j', null)
      const yes = i === a.length
      t.step('done', yes ? `i reached the end of s: "${a.join('')}" is a subsequence of "${b.join('')}". One pass over t: O(|s| + |t|).` : `t ran out with i = ${i} of ${a.length}: "${a[i]}" was never found in order. Not a subsequence.`, { answer: yes ? 'true' : 'false' })
    }),
}

/* ───────────────────────── Pair sum on sorted data ───────────────────────── */

export const tpPairSum: Algorithm = {
  id: 'tp-pair-sum',
  title: 'Pair with a given sum in a sorted array',
  blurb: 'Start with the smallest and largest values. Too small: the left one can never be in the answer, move it right. Too big: the right one cannot, move it left.',
  legend: { compare: 'the pair tried', dim: 'ruled out', found: 'the pair' },
  inputs: [
    { name: 'arr', label: 'Values (sorted for you)', type: 'array', default: '1 2 4 6 8 9 11 14', maxLen: 12 },
    { name: 'target', label: 'Target sum', type: 'number', default: '17' },
  ],
  random: () => {
    const a = sorted(rarr(rint(7, 10), 1, 25))
    const i = rint(0, a.length - 2)
    const j = rint(i + 1, a.length - 1)
    return { arr: list(a), target: String(Math.random() < 0.8 ? a[i] + a[j] : 2 * a[a.length - 1] + 1) }
  },
  code: {
    pseudo: `
function pairSum(a, target)            ▹ a is sorted
  lo ← 0; hi ← n − 1                              // @init
  while lo < hi
    s ← a[lo] + a[hi]                             // @sum
    if s = target: return (lo, hi)                // @found
    if s < target: lo ← lo + 1                    // @move-lo
    else hi ← hi − 1                              // @move-hi
  return none                                     // @none`,
    cpp: `
pair<int, int> pairSum(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;                // @init
    while (lo < hi) {
        int s = a[lo] + a[hi];                         // @sum
        if (s == target) return {lo, hi};              // @found
        if (s < target) lo++;                          // @move-lo
        else hi--;                                     // @move-hi
    }
    return {-1, -1};                                   // @none
}`,
    java: `
static int[] pairSum(int[] a, int target) {
    int lo = 0, hi = a.length - 1;                     // @init
    while (lo < hi) {
        int s = a[lo] + a[hi];                         // @sum
        if (s == target) return new int[] {lo, hi};    // @found
        if (s < target) lo++;                          // @move-lo
        else hi--;                                     // @move-hi
    }
    return null;                                       // @none
}`,
    python: `
def pair_sum(a, target):
    lo, hi = 0, len(a) - 1                  # @init
    while lo < hi:
        s = a[lo] + a[hi]                   # @sum
        if s == target:
            return lo, hi                   # @found
        if s < target:
            lo += 1                         # @move-lo
        else:
            hi -= 1                         # @move-hi
    return None                             # @none`,
    js: `
function pairSum(a, target) {
  let lo = 0, hi = a.length - 1;                       // @init
  while (lo < hi) {
    const s = a[lo] + a[hi];                           // @sum
    if (s === target) return [lo, hi];                 // @found
    if (s < target) lo++;                              // @move-lo
    else hi--;                                         // @move-hi
  }
  return null;                                         // @none
}`,
    c: `
bool pair_sum(const int *a, int n, int target, int *li, int *hj) {
    int lo = 0, hi = n - 1;                            // @init
    while (lo < hi) {
        int s = a[lo] + a[hi];                         // @sum
        if (s == target) { *li = lo; *hj = hi; return true; } // @found
        if (s < target) lo++;                          // @move-lo
        else hi--;                                     // @move-hi
    }
    return false;                                      // @none
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = sorted(nums(arr, 2, 12))
      const T = int(target, 'The target')
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      let lo = 0
      let hi = n - 1
      const paint = () => {
        A.clear()
        for (let d = 0; d < lo; d++) A.role(d, 'dim')
        for (let d = hi + 1; d < n; d++) A.role(d, 'dim')
        A.ptr('lo', lo).ptr('hi', hi)
      }
      paint()
      t.step('init', `lo at the smallest value, hi at the largest. We look for two values adding to ${T}.`, { lo, hi, target: T })
      while (lo < hi) {
        const s = a[lo] + a[hi]
        paint()
        A.role(lo, 'compare').role(hi, 'compare')
        if (s === T) {
          A.role(lo, 'found').role(hi, 'found')
          t.step('found', `a[${lo}] + a[${hi}] = ${a[lo]} + ${a[hi]} = ${T}. Found the pair.`, { lo, hi, sum: s, answer: `${lo} ${hi}` })
          return
        }
        t.step('sum', `a[${lo}] + a[${hi}] = ${a[lo]} + ${a[hi]} = ${s}, ${s < T ? 'smaller' : 'larger'} than ${T}.`, { lo, hi, sum: s, target: T })
        if (s < T) {
          lo++
          paint()
          t.step('move-lo', `Even with the largest partner a[${hi}], ${a[lo - 1]} is too small. Every pair using ${a[lo - 1]} is too small: rule it out, lo → ${lo}.`, { lo, hi })
        } else {
          hi--
          paint()
          t.step('move-hi', `Even with the smallest partner a[${lo}], ${a[hi + 1]} is too big. Every pair using ${a[hi + 1]} is too big: rule it out, hi → ${hi}.`, { lo, hi })
        }
      }
      A.clear().ptr('lo', null).ptr('hi', null)
      for (let d = 0; d < n; d++) A.role(d, 'dim')
      t.step('none', `The pointers met: no two values add to ${T}. At most n − 1 steps, each ruling out one value: O(n).`, { answer: 'none' })
    }),
}

/* ───────────────────────── Counting pairs with sum below a target ───────────────────────── */

export const tpCountPairs: Algorithm = {
  id: 'tp-count-pairs',
  title: 'Count pairs with sum less than a target: many pairs per step',
  blurb: 'If a[lo] + a[hi] is below the target, then a[lo] pairs with every index from lo + 1 to hi. Count them all at once and move lo.',
  legend: { compare: 'the pair tried', window: 'partners counted at once', dim: 'finished' },
  inputs: [
    { name: 'arr', label: 'Values (sorted for you)', type: 'array', default: '1 3 4 5 7 9', maxLen: 12 },
    { name: 'target', label: 'Sum must be less than', type: 'number', default: '10' },
  ],
  random: () => {
    const a = sorted(rarr(rint(6, 9), 1, 15))
    return { arr: list(a), target: String(rint(a[0] + a[1] + 1, a[a.length - 1] + a[a.length - 2])) }
  },
  code: {
    pseudo: `
function countPairs(a, target)           ▹ a is sorted
  lo ← 0; hi ← n − 1; count ← 0                   // @init
  while lo < hi
    if a[lo] + a[hi] < target
      count ← count + (hi − lo); lo ← lo + 1      // @count
    else hi ← hi − 1                              // @move-hi
  return count                                    // @done`,
    cpp: `
long long countPairs(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;                // @init
    long long count = 0;
    while (lo < hi) {
        if (a[lo] + a[hi] < target) { count += hi - lo; lo++; } // @count
        else hi--;                                     // @move-hi
    }
    return count;                                      // @done
}`,
    java: `
static long countPairs(int[] a, int target) {
    int lo = 0, hi = a.length - 1;                     // @init
    long count = 0;
    while (lo < hi) {
        if (a[lo] + a[hi] < target) { count += hi - lo; lo++; } // @count
        else hi--;                                     // @move-hi
    }
    return count;                                      // @done
}`,
    python: `
def count_pairs(a, target):
    lo, hi, count = 0, len(a) - 1, 0        # @init
    while lo < hi:
        if a[lo] + a[hi] < target:
            count += hi - lo
            lo += 1                         # @count
        else:
            hi -= 1                         # @move-hi
    return count                            # @done`,
    js: `
function countPairs(a, target) {
  let lo = 0, hi = a.length - 1, count = 0;            // @init
  while (lo < hi) {
    if (a[lo] + a[hi] < target) { count += hi - lo; lo++; } // @count
    else hi--;                                         // @move-hi
  }
  return count;                                        // @done
}`,
    c: `
long long count_pairs(const int *a, int n, int target) {
    int lo = 0, hi = n - 1;                            // @init
    long long count = 0;
    while (lo < hi) {
        if (a[lo] + a[hi] < target) { count += hi - lo; lo++; } // @count
        else hi--;                                     // @move-hi
    }
    return count;                                      // @done
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = sorted(nums(arr, 2, 12))
      const T = int(target, 'The target')
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      const M = t.meter('count', 'pairs counted')
      let lo = 0
      let hi = n - 1
      let count = 0
      const paint = () => {
        A.clear().range([])
        for (let d = 0; d < lo; d++) A.role(d, 'dim')
        for (let d = hi + 1; d < n; d++) A.role(d, 'dim')
        A.ptr('lo', lo).ptr('hi', hi)
      }
      paint()
      t.step('init', `Count pairs i < j with a[i] + a[j] < ${T}. lo at the smallest value, hi at the largest.`, { lo, hi, count })
      while (lo < hi) {
        const s = a[lo] + a[hi]
        if (s < T) {
          const add = hi - lo
          count += add
          M.add(add)
          paint()
          A.role(lo, 'compare').role(hi, 'compare')
          A.range([{ from: lo + 1, to: hi, role: 'window', label: `${add} partner${add === 1 ? '' : 's'}` }])
          t.step('count', `${a[lo]} + ${a[hi]} = ${s} < ${T}. Every value between them is ≤ ${a[hi]}, so ${a[lo]} works with ${add === 1 ? `a[${hi}]` : `all ${add} of a[${lo + 1}..${hi}]`}. Count += ${add} → ${count}.`, { lo, hi, sum: s, added: add, count })
          lo++
        } else {
          paint()
          A.role(lo, 'compare').role(hi, 'compare')
          t.step('move-hi', `${a[lo]} + ${a[hi]} = ${s} ≥ ${T}. ${a[hi]} is too big even with the smallest partner left: hi → ${hi - 1}.`, { lo, hi, sum: s, count })
          hi--
        }
      }
      paint()
      A.ptr('lo', null).ptr('hi', null)
      for (let d = 0; d < n; d++) A.role(d, 'dim')
      M.role = 'done'
      t.step('done', `${count} pair${count === 1 ? '' : 's'} with sum below ${T}, found in O(n) steps, though there can be O(n²) pairs.`, { answer: count })
    }),
}

export const algorithms1 = [tpReverse, tpPalindrome, tpDedupe, tpMoveZeroes, tpSubsequence, tpPairSum, tpCountPairs]
