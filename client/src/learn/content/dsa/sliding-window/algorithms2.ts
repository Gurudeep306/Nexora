import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { int, nums, text } from './algorithms1'

/*
 * Sliding window, part 2: windows with a hash map (no repeats, at most k
 * distinct, character replacement), matching windows (anagrams, minimum
 * window), counting windows (at most S, exactly k) and the window maximum.
 */

type R = { from: number; to: number; role: 'window' | 'best' | 'found'; label?: string }

/* ───────────────────────── Map window: longest stretch without a repeat ───────────────────────── */

export const swNoRepeat: Algorithm = {
  id: 'sw-no-repeat',
  title: 'Longest substring without a repeated letter: a window with counts',
  blurb: 'A map counts the letters inside the window. When the letter that just entered appears twice, drop letters from the left until it appears once.',
  legend: { window: 'window with no repeat', active: 'letter just added', removed: 'letter just dropped', best: 'longest so far' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'abcabcbb' }],
  random: () => ({ s: ['pwwkew', 'abcabcbb', 'dvdfab', 'tmmzuxt', 'abba', 'nexoraguru', 'bbbbb', 'anviaj'][rint(0, 7)] }),
  code: {
    pseudo: `
function longestNoRepeat(s)
  l ← 0; cnt ← empty map; best ← 0
  for r ← 0 to n − 1
    cnt[s[r]] ← cnt[s[r]] + 1                    // @grow
    while cnt[s[r]] > 1
      cnt[s[l]] ← cnt[s[l]] − 1; l ← l + 1       // @shrink
    best ← max(best, r − l + 1)                  // @grow
  return best                                    // @done`,
    cpp: `
int longestNoRepeat(const string& s) {
    unordered_map<char, int> cnt;
    int l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r]]++;                                   // @grow
        while (cnt[s[r]] > 1) cnt[s[l++]]--;           // @shrink
        best = max(best, r - l + 1);                   // @grow
    }
    return best;                                       // @done
}`,
    java: `
static int longestNoRepeat(String s) {
    Map<Character, Integer> cnt = new HashMap<>();
    int l = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        cnt.merge(s.charAt(r), 1, Integer::sum);       // @grow
        while (cnt.get(s.charAt(r)) > 1)
            cnt.merge(s.charAt(l++), -1, Integer::sum);   // @shrink
        best = Math.max(best, r - l + 1);              // @grow
    }
    return best;                                       // @done
}`,
    python: `
def longest_no_repeat(s):
    cnt = {}
    l = best = 0
    for r, ch in enumerate(s):
        cnt[ch] = cnt.get(ch, 0) + 1        # @grow
        while cnt[ch] > 1:
            cnt[s[l]] -= 1                  # @shrink
            l += 1                          # @shrink
        best = max(best, r - l + 1)         # @grow
    return best                             # @done`,
    js: `
function longestNoRepeat(s) {
  const cnt = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    cnt.set(s[r], (cnt.get(s[r]) ?? 0) + 1);           // @grow
    while (cnt.get(s[r]) > 1) {
      cnt.set(s[l], cnt.get(s[l]) - 1); l++;           // @shrink
    }
    best = Math.max(best, r - l + 1);                  // @grow
  }
  return best;                                         // @done
}`,
    c: `
int longest_no_repeat(const char *s, int n) {
    int cnt[256] = {0}, l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[(unsigned char)s[r]]++;                    // @grow
        while (cnt[(unsigned char)s[r]] > 1)
            cnt[(unsigned char)s[l++]]--;              // @shrink
        if (r - l + 1 > best) best = r - l + 1;        // @grow
    }
    return best;                                       // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const ch = [...text(s)]
      const n = ch.length
      const A = t.array('s', ch, { label: 's', dense: true })
      const cnt = t.map('cnt', { label: 'counts in the window' })
      let l = 0
      let best = 0
      let bl = 0
      const bestR = (): R[] => (best > 0 ? [{ from: bl, to: bl + best - 1, role: 'best', label: `best ${best}` }] : [])
      for (let r = 0; r < n; r++) {
        const c = ch[r]
        cnt.add(c)
        const twice = (cnt.get(c) as number) > 1
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        cnt.clear().mark(c, 'compare')
        if (twice) {
          A.range([{ from: l, to: r, role: 'window', label: `'${c}' twice` }, ...bestR()])
          t.step('grow', `Add '${c}': it is now in the window twice. Shrink from the left until one '${c}' leaves.`, { l, r, best })
          const from = l
          while ((cnt.get(c) as number) > 1) {
            const d = ch[l]
            const left = (cnt.get(d) as number) - 1
            if (left === 0) cnt.delete(d)
            else cnt.set(d, left)
            l++
          }
          A.clear().ptr('l', l).ptr('r', r).role(l - 1, 'removed').range([{ from: l, to: r, role: 'window', label: 'no repeat' }, ...bestR()])
          cnt.clear()
          t.step('shrink', `Drop ${l - from === 1 ? `'${ch[from]}'` : `'${ch.slice(from, l).join("', '")}'`} from the left: l = ${l}, and '${c}' appears once. Window length ${r - l + 1}.`, { l, r, best })
          continue
        }
        const len = r - l + 1
        const better = len > best
        if (better) {
          best = len
          bl = l
        }
        A.range([{ from: l, to: r, role: 'window', label: 'no repeat' }, ...(better ? [] : bestR())])
        t.step('grow', `Add '${c}': it appears once, so "${ch.slice(l, r + 1).join('')}" has no repeat, length ${len}. ${better ? `New best ${best}.` : `Best stays ${best}.`}`, { l, r, best })
      }
      A.clear().ptr('l', null).ptr('r', null).range(bestR())
      cnt.clear()
      t.step('done', `The longest stretch without a repeated letter is "${ch.slice(bl, bl + best).join('')}", length ${best}. Each letter entered and left the map once: O(n).`, { best })
    }),
}

/* ───────────────────────── Map window: at most k distinct values ───────────────────────── */

export const swKDistinct: Algorithm = {
  id: 'sw-k-distinct',
  title: 'Longest stretch with at most k distinct values: the map size is the rule',
  blurb: 'The map holds a count per value in the window, and its size is the number of distinct values. When the size passes k, shrink until a count drops to zero and its key leaves.',
  legend: { window: 'valid window (≤ k distinct)', active: 'value just added', removed: 'value just dropped', best: 'longest so far' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '1 2 1 3 4 3 5 3', maxLen: 12 },
    { name: 'k', label: 'At most k distinct', type: 'number', default: '2', min: 1, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 11), 1, 4)), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
function longestK(a, k)
  l ← 0; cnt ← empty map; best ← 0
  for r ← 0 to n − 1
    cnt[a[r]] ← cnt[a[r]] + 1                    // @grow
    while size(cnt) > k
      cnt[a[l]] ← cnt[a[l]] − 1                  // @shrink
      if cnt[a[l]] = 0: remove a[l] from cnt     // @shrink
      l ← l + 1                                  // @shrink
    best ← max(best, r − l + 1)                  // @grow
  return best                                    // @done`,
    cpp: `
int longestK(const vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    int l = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        cnt[a[r]]++;                                   // @grow
        while ((int)cnt.size() > k) {
            if (--cnt[a[l]] == 0) cnt.erase(a[l]);     // @shrink
            l++;                                       // @shrink
        }
        best = max(best, r - l + 1);                   // @grow
    }
    return best;                                       // @done
}`,
    java: `
static int longestK(int[] a, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    int l = 0, best = 0;
    for (int r = 0; r < a.length; r++) {
        cnt.merge(a[r], 1, Integer::sum);              // @grow
        while (cnt.size() > k) {
            if (cnt.merge(a[l], -1, Integer::sum) == 0) cnt.remove(a[l]);   // @shrink
            l++;                                       // @shrink
        }
        best = Math.max(best, r - l + 1);              // @grow
    }
    return best;                                       // @done
}`,
    python: `
def longest_k(a, k):
    cnt = {}
    l = best = 0
    for r, x in enumerate(a):
        cnt[x] = cnt.get(x, 0) + 1          # @grow
        while len(cnt) > k:
            cnt[a[l]] -= 1                  # @shrink
            if cnt[a[l]] == 0:              # @shrink
                del cnt[a[l]]               # @shrink
            l += 1                          # @shrink
        best = max(best, r - l + 1)         # @grow
    return best                             # @done`,
    js: `
function longestK(a, k) {
  const cnt = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < a.length; r++) {
    cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);           // @grow
    while (cnt.size > k) {
      cnt.set(a[l], cnt.get(a[l]) - 1);                // @shrink
      if (cnt.get(a[l]) === 0) cnt.delete(a[l]);       // @shrink
      l++;                                             // @shrink
    }
    best = Math.max(best, r - l + 1);                  // @grow
  }
  return best;                                         // @done
}`,
    c: `
// values are 0..MAXV−1; distinct counts how many have cnt > 0
int longest_k(const int *a, int n, int k, int *cnt) {
    int l = 0, best = 0, distinct = 0;
    for (int r = 0; r < n; r++) {
        if (cnt[a[r]]++ == 0) distinct++;              // @grow
        while (distinct > k)
            if (--cnt[a[l++]] == 0) distinct--;        // @shrink
        if (r - l + 1 > best) best = r - l + 1;        // @grow
    }
    return best;                                       // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      const n = a.length
      const K = int(k, 'k', 1, 12)
      const A = t.array('a', a, { label: 'a' })
      const cnt = t.map('cnt', { label: 'value → count in the window' })
      let l = 0
      let best = 0
      let bl = 0
      const bestR = (): R[] => (best > 0 ? [{ from: bl, to: bl + best - 1, role: 'best', label: `best ${best}` }] : [])
      for (let r = 0; r < n; r++) {
        cnt.add(a[r])
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        cnt.clear().mark(a[r], 'compare')
        if (cnt.size > K) {
          A.range([{ from: l, to: r, role: 'window', label: `${cnt.size} distinct` }, ...bestR()])
          t.step('grow', `Add ${a[r]}: the map now has ${cnt.size} keys, more than k = ${K}. Shrink until one key disappears.`, { l, r, distinct: cnt.size, best })
          const from = l
          let gone: number | null = null
          while (cnt.size > K) {
            const d = a[l]
            const left = (cnt.get(d) as number) - 1
            if (left === 0) {
              cnt.delete(d)
              gone = d
            } else cnt.set(d, left)
            l++
          }
          A.clear().ptr('l', l).ptr('r', r).role(l - 1, 'removed').range([{ from: l, to: r, role: 'window', label: `${cnt.size} distinct` }, ...bestR()])
          cnt.clear()
          t.step('shrink', `Drop ${l - from === 1 ? `a[${from}]` : `a[${from}..${l - 1}]`} from the left; the count of the value ${gone} reached 0, so its key left the map. l = ${l}, ${cnt.size} distinct.`, { l, r, distinct: cnt.size, best })
          continue
        }
        const len = r - l + 1
        const better = len > best
        if (better) {
          best = len
          bl = l
        }
        A.range([{ from: l, to: r, role: 'window', label: `${cnt.size} distinct` }, ...(better ? [] : bestR())])
        t.step('grow', `Add ${a[r]}: ${cnt.size} distinct ≤ ${K}, window length ${len}. ${better ? `New best ${best}.` : `Best stays ${best}.`}`, { l, r, distinct: cnt.size, best })
      }
      A.clear().ptr('l', null).ptr('r', null).range(bestR())
      cnt.clear()
      t.step('done', `The longest stretch with at most ${K} distinct values is a[${bl}..${bl + best - 1}], length ${best}. O(n) map updates in total.`, { best })
    }),
}

/* ───────────────────────── Map window: character replacement ───────────────────────── */

export const swReplace: Algorithm = {
  id: 'sw-replace',
  title: 'Longest run after k replacements: window length minus its most common letter',
  blurb: 'To make a window one letter, keep its most common letter and replace the rest. That costs length − maxCount, so the window is valid while length − maxCount ≤ k.',
  legend: { window: 'valid window', active: 'letter just added', removed: 'letter just dropped', best: 'longest so far' },
  inputs: [
    { name: 's', label: 'Text (capital letters)', type: 'string', default: 'AABABBA' },
    { name: 'k', label: 'Replacements k', type: 'number', default: '1', min: 0, max: 5 },
  ],
  random: () => ({ s: ['ABAB', 'AABABBA', 'ABBBCBBA', 'AAABCCCC', 'ABCABCAB', 'BAAAB'][rint(0, 5)], k: String(rint(1, 2)) }),
  code: {
    pseudo: `
function longestReplace(s, k)
  l ← 0; cnt ← 26 zeros; best ← 0
  for r ← 0 to n − 1
    cnt[s[r]] ← cnt[s[r]] + 1                    // @grow
    while (r − l + 1) − max(cnt) > k
      cnt[s[l]] ← cnt[s[l]] − 1; l ← l + 1       // @shrink
    best ← max(best, r − l + 1)                  // @grow
  return best                                    // @done`,
    cpp: `
int longestReplace(const string& s, int k) {
    int cnt[26] = {0}, l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r] - 'A']++;                             // @grow
        while (r - l + 1 - *max_element(cnt, cnt + 26) > k)
            cnt[s[l++] - 'A']--;                       // @shrink
        best = max(best, r - l + 1);                   // @grow
    }
    return best;                                       // @done
}`,
    java: `
static int longestReplace(String s, int k) {
    int[] cnt = new int[26];
    int l = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        cnt[s.charAt(r) - 'A']++;                      // @grow
        while (r - l + 1 - Arrays.stream(cnt).max().getAsInt() > k)
            cnt[s.charAt(l++) - 'A']--;                // @shrink
        best = Math.max(best, r - l + 1);              // @grow
    }
    return best;                                       // @done
}`,
    python: `
def longest_replace(s, k):
    cnt = [0] * 26
    l = best = 0
    for r, ch in enumerate(s):
        cnt[ord(ch) - 65] += 1              # @grow
        while r - l + 1 - max(cnt) > k:
            cnt[ord(s[l]) - 65] -= 1        # @shrink
            l += 1                          # @shrink
        best = max(best, r - l + 1)         # @grow
    return best                             # @done`,
    js: `
function longestReplace(s, k) {
  const cnt = new Array(26).fill(0);
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    cnt[s.charCodeAt(r) - 65]++;                       // @grow
    while (r - l + 1 - Math.max(...cnt) > k)
      cnt[s.charCodeAt(l++) - 65]--;                   // @shrink
    best = Math.max(best, r - l + 1);                  // @grow
  }
  return best;                                         // @done
}`,
    c: `
static int max26(const int *c) { int m = 0; for (int i = 0; i < 26; i++) if (c[i] > m) m = c[i]; return m; }
int longest_replace(const char *s, int n, int k) {
    int cnt[26] = {0}, l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[s[r] - 'A']++;                             // @grow
        while (r - l + 1 - max26(cnt) > k)
            cnt[s[l++] - 'A']--;                       // @shrink
        if (r - l + 1 > best) best = r - l + 1;        // @grow
    }
    return best;                                       // @done
}`,
  },
  run: ({ s, k }) =>
    trace((t) => {
      const str = text(s).toUpperCase()
      if (!/^[A-Z]+$/.test(str)) throw new Error('Use capital letters A to Z only.')
      const ch = [...str]
      const n = ch.length
      const K = int(k, 'k', 0, n)
      const A = t.array('s', ch, { label: 's', dense: true })
      const cnt = t.map('cnt', { label: 'letter → count in the window' })
      const maxc = () => Math.max(0, ...[...new Set(ch)].map((c) => (cnt.get(c) as number | undefined) ?? 0))
      let l = 0
      let best = 0
      let bl = 0
      const bestR = (): R[] => (best > 0 ? [{ from: bl, to: bl + best - 1, role: 'best', label: `best ${best}` }] : [])
      for (let r = 0; r < n; r++) {
        cnt.add(ch[r])
        let len = r - l + 1
        let m = maxc()
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        cnt.clear().mark(ch[r], 'compare')
        if (len - m > K) {
          A.range([{ from: l, to: r, role: 'window', label: `${len} − ${m} = ${len - m}` }, ...bestR()])
          t.step('grow', `Add '${ch[r]}': length ${len}, most common letter ${m} times, so ${len - m} replacements are needed, more than k = ${K}. Shrink.`, { l, r, length: len, maxCount: m, best })
          while (r - l + 1 - maxc() > K) {
            const d = ch[l]
            const left = (cnt.get(d) as number) - 1
            if (left === 0) cnt.delete(d)
            else cnt.set(d, left)
            l++
          }
          len = r - l + 1
          m = maxc()
          A.clear().ptr('l', l).ptr('r', r).role(l - 1, 'removed').range([{ from: l, to: r, role: 'window', label: `${len} − ${m} = ${len - m}` }, ...bestR()])
          cnt.clear()
          t.step('shrink', `Drop '${ch[l - 1]}' from the left: l = ${l}. Length ${len} − most common ${m} = ${len - m} ≤ ${K}, valid again.`, { l, r, length: len, maxCount: m, best })
          continue
        }
        const better = len > best
        if (better) {
          best = len
          bl = l
        }
        A.range([{ from: l, to: r, role: 'window', label: `${len} − ${m} = ${len - m}` }, ...(better ? [] : bestR())])
        t.step('grow', `Add '${ch[r]}': length ${len} − most common ${m} = ${len - m} replacement${len - m === 1 ? '' : 's'} ≤ ${K}. ${better ? `New best ${best}.` : `Best stays ${best}.`}`, { l, r, length: len, maxCount: m, best })
      }
      A.clear().ptr('l', null).ptr('r', null).range(bestR())
      cnt.clear()
      t.step('done', `Replacing at most ${K} letter${K === 1 ? '' : 's'} in "${ch.slice(bl, bl + best).join('')}" makes ${best} equal letters in a row. Each step checks 26 counts at most: O(26 · n).`, { best })
    }),
}

/* ───────────────────────── Matching window: every anagram ───────────────────────── */

export const swAnagram: Algorithm = {
  id: 'sw-anagram',
  title: 'Find every anagram of p in s: a fixed window of letter counts',
  blurb: 'An anagram has the same letter counts. Slide a window of length |p| over s, update one count in and one count out, and keep how many letters already have the right count.',
  legend: { window: 'the current window', active: 'letter entering', removed: 'letter leaving', found: 'an anagram starts here' },
  inputs: [
    { name: 's', label: 'Text s', type: 'string', default: 'cbaebabacd' },
    { name: 'p', label: 'Pattern p', type: 'string', default: 'abc' },
  ],
  random: () => {
    const c = [['abab', 'ab'], ['cbaebabacd', 'abc'], ['baacbcab', 'abc'], ['aaabaa', 'aa'], ['listensilent', 'tin'], ['odcbdocb', 'bcd']][rint(0, 5)]
    return { s: c[0], p: c[1] }
  },
  code: {
    pseudo: `
function anagrams(s, p)
  need ← letter counts of p; have ← empty    // @need
  ok ← 0                                      // letters whose counts already match
  for r ← 0 to n − 1
    add s[r] to have (update ok)              // @slide
    if r ≥ m: remove s[r − m] from have       // @slide
    if ok = number of letters in need
      report r − m + 1                        // @match
  return                                      // @done`,
    cpp: `
vector<int> anagrams(const string& s, const string& p) {
    int need[26] = {0}, have[26] = {0}, kinds = 0, ok = 0, m = p.size();
    for (char c : p) if (need[c - 'a']++ == 0) kinds++;    // @need
    vector<int> out;
    for (int r = 0; r < (int)s.size(); r++) {
        int c = s[r] - 'a';
        if (++have[c] == need[c]) ok++;                    // @slide
        else if (have[c] == need[c] + 1) ok--;             // @slide
        if (r >= m) {
            int d = s[r - m] - 'a';
            if (have[d] == need[d]) ok--;                  // @slide
            else if (have[d] == need[d] + 1) ok++;         // @slide
            have[d]--;                                     // @slide
        }
        if (ok == kinds) out.push_back(r - m + 1);         // @match
    }
    return out;                                            // @done
}`,
    java: `
static List<Integer> anagrams(String s, String p) {
    int[] need = new int[26], have = new int[26];
    int kinds = 0, ok = 0, m = p.length();
    for (char c : p.toCharArray()) if (need[c - 'a']++ == 0) kinds++;   // @need
    List<Integer> out = new ArrayList<>();
    for (int r = 0; r < s.length(); r++) {
        int c = s.charAt(r) - 'a';
        if (++have[c] == need[c]) ok++;                    // @slide
        else if (have[c] == need[c] + 1) ok--;             // @slide
        if (r >= m) {
            int d = s.charAt(r - m) - 'a';
            if (have[d] == need[d]) ok--;                  // @slide
            else if (have[d] == need[d] + 1) ok++;         // @slide
            have[d]--;                                     // @slide
        }
        if (ok == kinds) out.add(r - m + 1);               // @match
    }
    return out;                                            // @done
}`,
    python: `
def anagrams(s, p):
    need = Counter(p)                       # @need
    have = Counter()
    m, out = len(p), []
    for r, ch in enumerate(s):
        have[ch] += 1                       # @slide
        if r >= m:
            have[s[r - m]] -= 1             # @slide
            if have[s[r - m]] == 0:         # @slide
                del have[s[r - m]]          # @slide
        if have == need:                    # O(26) compare
            out.append(r - m + 1)           # @match
    return out                              # @done`,
    js: `
function anagrams(s, p) {
  const need = new Array(26).fill(0), have = new Array(26).fill(0);
  let kinds = 0, ok = 0;
  const m = p.length, A = 97, out = [];
  for (const c of p) if (need[c.charCodeAt(0) - A]++ === 0) kinds++;   // @need
  for (let r = 0; r < s.length; r++) {
    const c = s.charCodeAt(r) - A;
    if (++have[c] === need[c]) ok++;                   // @slide
    else if (have[c] === need[c] + 1) ok--;            // @slide
    if (r >= m) {
      const d = s.charCodeAt(r - m) - A;
      if (have[d] === need[d]) ok--;                   // @slide
      else if (have[d] === need[d] + 1) ok++;          // @slide
      have[d]--;                                       // @slide
    }
    if (ok === kinds) out.push(r - m + 1);             // @match
  }
  return out;                                          // @done
}`,
    c: `
int anagrams(const char *s, int n, const char *p, int m, int *out) {
    int need[26] = {0}, have[26] = {0}, kinds = 0, ok = 0, cnt = 0;
    for (int i = 0; i < m; i++) if (need[p[i] - 'a']++ == 0) kinds++;   // @need
    for (int r = 0; r < n; r++) {
        int c = s[r] - 'a';
        if (++have[c] == need[c]) ok++;                    // @slide
        else if (have[c] == need[c] + 1) ok--;             // @slide
        if (r >= m) {
            int d = s[r - m] - 'a';
            if (have[d] == need[d]) ok--;                  // @slide
            else if (have[d] == need[d] + 1) ok++;         // @slide
            have[d]--;                                     // @slide
        }
        if (ok == kinds) out[cnt++] = r - m + 1;           // @match
    }
    return cnt;                                            // @done
}`,
  },
  run: ({ s, p }) =>
    trace((t) => {
      const S = [...text(s).toLowerCase()]
      const P = [...text(p, 6).toLowerCase()]
      if (![...S, ...P].every((c) => c >= 'a' && c <= 'z')) throw new Error('Use lowercase letters a to z only.')
      const n = S.length
      const m = P.length
      if (m > n) throw new Error('p must not be longer than s.')
      const A = t.array('s', S, { label: 's', dense: true })
      const need = t.map('need', { label: 'need (counts in p)' })
      const have = t.map('have', { label: 'have (counts in the window)' })
      for (const c of P) need.add(c)
      const kinds = need.size
      const okCount = () => [...new Set(P)].filter((c) => have.get(c) === need.get(c)).length
      t.step('need', `Count the letters of "${P.join('')}": ${kinds} different letter${kinds === 1 ? '' : 's'}. A window of ${m} letters is an anagram when all ${kinds} counts match.`, { m, kinds })
      const starts: number[] = []
      for (let r = 0; r < n; r++) {
        have.add(S[r])
        if (r >= m) {
          const d = S[r - m]
          const left = (have.get(d) as number) - 1
          if (left === 0) have.delete(d)
          else have.set(d, left)
        }
        if (r < m - 1) continue
        const l = r - m + 1
        const ok = okCount()
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        if (r >= m) A.role(r - m, 'removed')
        for (const st of starts) if (st < l - 1) A.role(st, 'found')
        A.range([{ from: l, to: r, role: 'window', label: `${ok}/${kinds} match` }])
        have.clear()
        if (r === m - 1) t.step('slide', `The first window "${S.slice(0, m).join('')}": ${ok} of ${kinds} letter counts match.`, { l, r, matching: ok, kinds })
        else t.step('slide', `'${S[r]}' enters, '${S[r - m]}' leaves. Only those two counts changed, so only they can change the match: ${ok} of ${kinds}.`, { l, r, matching: ok, kinds })
        if (ok === kinds) {
          starts.push(l)
          A.clear().ptr('l', l).ptr('r', r).range([{ from: l, to: r, role: 'found', label: 'anagram' }])
          for (const st of starts) if (st < l) A.role(st, 'found')
          t.step('match', `All ${kinds} counts match: "${S.slice(l, r + 1).join('')}" is an anagram of "${P.join('')}", starting at ${l}.`, { l, r, matching: ok, kinds, found: starts.length })
        }
      }
      A.clear().ptr('l', null).ptr('r', null).range([])
      for (const st of starts) A.role(st, 'found')
      t.step('done', starts.length ? `Anagrams start at ${starts.join(', ')}. Each slide changed two counts: O(n) in total, not O(n · m).` : `No window of ${m} letters has the same counts as "${P.join('')}".`, { found: starts.length })
    }),
}

/* ───────────────────────── Matching window: minimum window substring ───────────────────────── */

export const swMinWindow: Algorithm = {
  id: 'sw-min-window',
  title: 'Smallest window that contains every letter of t',
  blurb: 'Grow until the window covers t (every needed count is met), then shrink from the left while it still covers, recording each window. Then grow again.',
  legend: { window: 'the current window', active: 'letter just added', removed: 'letter just dropped', best: 'smallest so far' },
  inputs: [
    { name: 's', label: 'Text s', type: 'string', default: 'ADOBECODEBANC' },
    { name: 'tt', label: 'Letters t', type: 'string', default: 'ABC' },
  ],
  random: () => {
    const c = [['ADOBECODEBANC', 'ABC'], ['AAFLSABA', 'AB'], ['XYZAXBYC', 'XYZ'], ['ABAACBAB', 'ABC'], ['CABWEFGEWCWAEFGCF', 'CAE']][rint(0, 4)]
    return { s: c[0], tt: c[1] }
  },
  code: {
    pseudo: `
function minWindow(s, t)
  need ← counts of t; missing ← |t|            // @need
  l ← 0; best ← none
  for r ← 0 to n − 1
    if need[s[r]] > 0: missing ← missing − 1     // @grow
    need[s[r]] ← need[s[r]] − 1                  // @grow
    while missing = 0                            // the window covers t
      record [l, r] if shorter                   // @shrink
      need[s[l]] ← need[s[l]] + 1                // @shrink
      if need[s[l]] > 0: missing ← missing + 1   // @shrink
      l ← l + 1                                  // @shrink
  return best                                    // @done`,
    cpp: `
string minWindow(const string& s, const string& t) {
    int need[128] = {0}, missing = t.size();
    for (char c : t) need[c]++;                        // @need
    int l = 0, bl = 0, bestLen = INT_MAX;
    for (int r = 0; r < (int)s.size(); r++) {
        if (need[s[r]]-- > 0) missing--;               // @grow
        while (missing == 0) {
            if (r - l + 1 < bestLen) bestLen = r - l + 1, bl = l;   // @shrink
            if (++need[s[l++]] > 0) missing++;         // @shrink
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bl, bestLen);   // @done
}`,
    java: `
static String minWindow(String s, String t) {
    int[] need = new int[128];
    int missing = t.length();
    for (char c : t.toCharArray()) need[c]++;          // @need
    int l = 0, bl = 0, bestLen = Integer.MAX_VALUE;
    for (int r = 0; r < s.length(); r++) {
        if (need[s.charAt(r)]-- > 0) missing--;        // @grow
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bl = l; }   // @shrink
            if (++need[s.charAt(l++)] > 0) missing++;  // @shrink
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bl, bl + bestLen);   // @done
}`,
    python: `
def min_window(s, t):
    need = Counter(t)                       # @need
    missing = len(t)
    l, best = 0, (float('inf'), 0)
    for r, ch in enumerate(s):
        if need[ch] > 0:                    # @grow
            missing -= 1                    # @grow
        need[ch] -= 1                       # @grow
        while missing == 0:
            best = min(best, (r - l + 1, l))   # @shrink
            need[s[l]] += 1                 # @shrink
            if need[s[l]] > 0:              # @shrink
                missing += 1                # @shrink
            l += 1                          # @shrink
    size, start = best
    return '' if size == float('inf') else s[start:start + size]   # @done`,
    js: `
function minWindow(s, t) {
  const need = new Map();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);   // @need
  let missing = t.length, l = 0, bl = 0, bestLen = Infinity;
  for (let r = 0; r < s.length; r++) {
    if ((need.get(s[r]) ?? 0) > 0) missing--;          // @grow
    need.set(s[r], (need.get(s[r]) ?? 0) - 1);         // @grow
    while (missing === 0) {
      if (r - l + 1 < bestLen) { bestLen = r - l + 1; bl = l; }   // @shrink
      need.set(s[l], need.get(s[l]) + 1);              // @shrink
      if (need.get(s[l]) > 0) missing++;               // @shrink
      l++;                                             // @shrink
    }
  }
  return bestLen === Infinity ? '' : s.slice(bl, bl + bestLen);   // @done
}`,
    c: `
int min_window(const char *s, int n, const char *t, int *start) {
    int need[128] = {0}, missing = strlen(t);
    for (int i = 0; t[i]; i++) need[(int)t[i]]++;      // @need
    int l = 0, bestLen = n + 1;
    for (int r = 0; r < n; r++) {
        if (need[(int)s[r]]-- > 0) missing--;          // @grow
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; *start = l; }   // @shrink
            if (++need[(int)s[l++]] > 0) missing++;    // @shrink
        }
    }
    return bestLen == n + 1 ? 0 : bestLen;             // @done
}`,
  },
  run: ({ s, tt }) =>
    trace((t) => {
      const S = [...text(s, 18)]
      const Tt = [...text(tt, 6)]
      const n = S.length
      const A = t.array('s', S, { label: 's', dense: true })
      const need = t.map('need', { label: 'still needed (≤ 0 means covered)' })
      for (const c of Tt) need.add(c)
      let missing = Tt.length
      t.step('need', `The window must hold ${Tt.length} letter${Tt.length === 1 ? '' : 's'} of "${Tt.join('')}". missing counts how many are still not covered.`, { missing })
      let l = 0
      let bestLen = Infinity
      let bl = 0
      const bestR = (): R[] => (bestLen < Infinity ? [{ from: bl, to: bl + bestLen - 1, role: 'best', label: `best ${bestLen}` }] : [])
      for (let r = 0; r < n; r++) {
        const c = S[r]
        const useful = need.has(c) && (need.get(c) as number) > 0
        if (useful) missing--
        if (need.has(c)) need.add(c, -1)
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        need.clear()
        if (need.has(c)) need.mark(c, 'compare')
        A.range([{ from: l, to: r, role: 'window', label: `missing ${missing}` }, ...bestR()])
        t.step('grow', `Add '${c}': ${useful ? `it was needed, so missing drops to ${missing}` : need.has(c) ? `an extra '${c}' (not needed now), missing stays ${missing}` : `not in t, missing stays ${missing}`}.${missing === 0 ? ' The window covers t: shrink it.' : ''}`, { l, r, missing, best: bestLen === Infinity ? '∞' : bestLen })
        while (missing === 0) {
          const len = r - l + 1
          if (len < bestLen) {
            bestLen = len
            bl = l
          }
          const d = S[l]
          let lost = false
          if (need.has(d)) {
            need.add(d, 1)
            if ((need.get(d) as number) > 0) {
              missing++
              lost = true
            }
          }
          l++
          A.clear().ptr('l', l <= r ? l : null).ptr('r', r).role(l - 1, 'removed')
          need.clear()
          A.range([...(l <= r ? [{ from: l, to: r, role: 'window' as const, label: `missing ${missing}` }] : []), ...bestR()])
          t.step('shrink', `"${S.slice(l - 1, r + 1).join('')}" covers t, length ${len} (best ${bestLen}). Drop '${d}': ${lost ? `it was needed, missing is ${missing}, so grow again.` : 'nothing needed is lost, keep shrinking.'}`, { l, r, missing, best: bestLen })
        }
      }
      A.clear().ptr('l', null).ptr('r', null).range(bestR())
      need.clear()
      t.step('done', bestLen === Infinity ? `No window of s holds every letter of "${Tt.join('')}".` : `The smallest window is "${S.slice(bl, bl + bestLen).join('')}", length ${bestLen}. l and r each crossed s once: O(n + |t|).`, { best: bestLen === Infinity ? 0 : bestLen })
    }),
}

/* ───────────────────────── Counting windows: sum at most S ───────────────────────── */

export const swCountAtMost: Algorithm = {
  id: 'sw-count-at-most',
  title: 'Count every subarray with sum ≤ S: each right end adds r − l + 1',
  blurb: 'With positive values, if a[l..r] is valid then every shorter window ending at r is valid too. So the valid windows ending at r are exactly those starting in [l, r]: r − l + 1 of them.',
  legend: { window: 'valid window', active: 'value just added', removed: 'value just dropped' },
  inputs: [
    { name: 'arr', label: 'Positive values', type: 'array', default: '3 1 2 4 1 1', maxLen: 12 },
    { name: 'S', label: 'At most S', type: 'number', default: '5', min: 1, max: 999 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 5)), S: String(rint(4, 9)) }),
  code: {
    pseudo: `
function countAtMost(a, S)
  l ← 0; s ← 0; count ← 0
  for r ← 0 to n − 1
    s ← s + a[r]                                 // @grow
    while s > S
      s ← s − a[l]; l ← l + 1                    // @shrink
    count ← count + (r − l + 1)                  // @count
  return count                                   // @done`,
    cpp: `
long long countAtMost(const vector<int>& a, long long S) {
    long long s = 0, count = 0;
    int l = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        s += a[r];                                     // @grow
        while (s > S) s -= a[l++];                     // @shrink
        count += r - l + 1;                            // @count
    }
    return count;                                      // @done
}`,
    java: `
static long countAtMost(int[] a, long S) {
    long s = 0, count = 0;
    int l = 0;
    for (int r = 0; r < a.length; r++) {
        s += a[r];                                     // @grow
        while (s > S) s -= a[l++];                     // @shrink
        count += r - l + 1;                            // @count
    }
    return count;                                      // @done
}`,
    python: `
def count_at_most(a, S):
    l = s = count = 0
    for r, x in enumerate(a):
        s += x                              # @grow
        while s > S:
            s -= a[l]                       # @shrink
            l += 1                          # @shrink
        count += r - l + 1                  # @count
    return count                            # @done`,
    js: `
function countAtMost(a, S) {
  let l = 0, s = 0, count = 0;
  for (let r = 0; r < a.length; r++) {
    s += a[r];                                         // @grow
    while (s > S) s -= a[l++];                         // @shrink
    count += r - l + 1;                                // @count
  }
  return count;                                        // @done
}`,
    c: `
long long count_at_most(const int *a, int n, long long S) {
    long long s = 0, count = 0;
    int l = 0;
    for (int r = 0; r < n; r++) {
        s += a[r];                                     // @grow
        while (s > S) s -= a[l++];                     // @shrink
        count += r - l + 1;                            // @count
    }
    return count;                                      // @done
}`,
  },
  run: ({ arr, S }) =>
    trace((t) => {
      const a = nums(arr, 1, 12, 1)
      const n = a.length
      const T = int(S, 'S', 1, 99999)
      const A = t.array('a', a, { label: 'a' })
      let l = 0
      let s = 0
      let count = 0
      for (let r = 0; r < n; r++) {
        s += a[r]
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active').range([{ from: l, to: r, role: 'window', label: `sum ${s}` }])
        t.step('grow', `Add a[${r}] = ${a[r]}: sum ${s}${s > T ? ` > ${T}, too big.` : ` ≤ ${T}.`}`, { l, r, sum: s, count })
        if (s > T) {
          const from = l
          while (s > T) {
            s -= a[l]
            l++
          }
          A.clear().ptr('l', l <= r ? l : null).ptr('r', r).role(l - 1, 'removed')
          A.range(l <= r ? [{ from: l, to: r, role: 'window', label: `sum ${s}` }] : [])
          t.step('shrink', `Drop ${l - from === 1 ? `a[${from}]` : `a[${from}..${l - 1}]`} from the left: l = ${l}, sum ${s} ≤ ${T}.`, { l, r, sum: s, count })
        }
        const add = r - l + 1
        count += add
        A.clear().ptr('l', l <= r ? l : null).ptr('r', r)
        A.range(add > 0 ? [{ from: l, to: r, role: 'window', label: `+${add}` }] : [])
        t.step('count', add > 0 ? `${add === 1 ? `Only a[${r}..${r}] ends here with sum ≤ ${T}` : `Every window ending at ${r} and starting from ${l} to ${r} has sum ≤ ${T}`}: add ${add}, count ${count}.` : `Even a[${r}] alone is more than ${T}: no window ends here. Count ${count}.`, { l, r, sum: s, count })
      }
      A.clear().ptr('l', null).ptr('r', null).range([])
      t.step('done', `${count} of the ${(n * (n + 1)) / 2} subarrays have sum ≤ ${T}, counted in O(n) without listing them.`, { count })
    }),
}

/* ───────────────────────── Counting windows: exactly k distinct ───────────────────────── */

export const swExactlyK: Algorithm = {
  id: 'sw-exactly-k',
  title: 'Subarrays with exactly k distinct values: at most k minus at most k − 1',
  blurb: '"Exactly k" has no shrink rule, but "at most k" does. Count at most k, count at most k − 1, and subtract: what is left has exactly k.',
  legend: { window: 'valid window', active: 'value just added', removed: 'value just dropped' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '1 2 1 2 3', maxLen: 10 },
    { name: 'k', label: 'Exactly k distinct', type: 'number', default: '2', min: 1, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 3)), k: String(rint(1, 2)) }),
  code: {
    pseudo: `
function atMost(a, k)                    // windows with ≤ k distinct
  l ← 0; cnt ← empty map; count ← 0
  for r ← 0 to n − 1
    cnt[a[r]] ← cnt[a[r]] + 1                    // @add
    while size(cnt) > k
      drop a[l] from cnt; l ← l + 1              // @shrink
    count ← count + (r − l + 1)                  // @count
  return count
exactly(a, k) = atMost(a, k) − atMost(a, k − 1)  // @combine`,
    cpp: `
long long atMost(const vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    long long count = 0;
    for (int l = 0, r = 0; r < (int)a.size(); r++) {
        cnt[a[r]]++;                                   // @add
        while ((int)cnt.size() > k)
            if (--cnt[a[l]] == 0) cnt.erase(a[l++]); else l++;   // @shrink
        count += r - l + 1;                            // @count
    }
    return count;
}
long long exactly(const vector<int>& a, int k) {
    return atMost(a, k) - atMost(a, k - 1);            // @combine
}`,
    java: `
static long atMost(int[] a, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    long count = 0;
    for (int l = 0, r = 0; r < a.length; r++) {
        cnt.merge(a[r], 1, Integer::sum);              // @add
        while (cnt.size() > k) {
            if (cnt.merge(a[l], -1, Integer::sum) == 0) cnt.remove(a[l]);   // @shrink
            l++;                                       // @shrink
        }
        count += r - l + 1;                            // @count
    }
    return count;
}
static long exactly(int[] a, int k) {
    return atMost(a, k) - atMost(a, k - 1);            // @combine
}`,
    python: `
def at_most(a, k):
    cnt, l, count = {}, 0, 0
    for r, x in enumerate(a):
        cnt[x] = cnt.get(x, 0) + 1          # @add
        while len(cnt) > k:
            cnt[a[l]] -= 1                  # @shrink
            if cnt[a[l]] == 0:              # @shrink
                del cnt[a[l]]               # @shrink
            l += 1                          # @shrink
        count += r - l + 1                  # @count
    return count

def exactly(a, k):
    return at_most(a, k) - at_most(a, k - 1)   # @combine`,
    js: `
function atMost(a, k) {
  const cnt = new Map();
  let l = 0, count = 0;
  for (let r = 0; r < a.length; r++) {
    cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);           // @add
    while (cnt.size > k) {
      cnt.set(a[l], cnt.get(a[l]) - 1);                // @shrink
      if (cnt.get(a[l]) === 0) cnt.delete(a[l]);       // @shrink
      l++;                                             // @shrink
    }
    count += r - l + 1;                                // @count
  }
  return count;
}
const exactly = (a, k) => atMost(a, k) - atMost(a, k - 1);   // @combine`,
    c: `
// values 0..MAXV−1; cnt must be zeroed before each call
long long at_most(const int *a, int n, int k, int *cnt) {
    long long count = 0;
    int l = 0, distinct = 0;
    for (int r = 0; r < n; r++) {
        if (cnt[a[r]]++ == 0) distinct++;              // @add
        while (distinct > k)
            if (--cnt[a[l++]] == 0) distinct--;        // @shrink
        count += r - l + 1;                            // @count
    }
    return count;
}
// exactly = at_most(a, n, k, cnt1) − at_most(a, n, k − 1, cnt2)   // @combine`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr, 1, 10)
      const n = a.length
      const K = int(k, 'k', 1, 10)
      const A = t.array('a', a, { label: 'a' })
      const results: number[] = []
      for (const kk of [K, K - 1]) {
        const cnt = new Map<number, number>()
        let l = 0
        let count = 0
        for (let r = 0; r < n; r++) {
          cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1)
          A.clear().ptr('l', l).ptr('r', r).role(r, 'active').range([{ from: l, to: r, role: 'window', label: `${cnt.size} distinct` }])
          t.step('add', `Pass "at most ${kk}": add ${a[r]}, the window has ${cnt.size} distinct value${cnt.size === 1 ? '' : 's'}.`, { pass: `≤ ${kk}`, l, r, distinct: cnt.size, count })
          if (cnt.size > kk) {
            while (cnt.size > kk) {
              const left = (cnt.get(a[l]) as number) - 1
              if (left === 0) cnt.delete(a[l])
              else cnt.set(a[l], left)
              l++
            }
            A.clear().ptr('l', l <= r ? l : null).ptr('r', r).role(l - 1, 'removed').range(l <= r ? [{ from: l, to: r, role: 'window', label: `${cnt.size} distinct` }] : [])
            t.step('shrink', `More than ${kk} distinct: shrink to l = ${l}, now ${cnt.size}.`, { pass: `≤ ${kk}`, l, r, distinct: cnt.size, count })
          }
          count += r - l + 1
          A.clear().ptr('l', l <= r ? l : null).ptr('r', r).range(r - l + 1 > 0 ? [{ from: l, to: r, role: 'window', label: `+${r - l + 1}` }] : [])
          t.step('count', `Windows ending at ${r} with ≤ ${kk} distinct start at ${l}…${r}: add ${r - l + 1}, count ${count}.`, { pass: `≤ ${kk}`, l, r, distinct: cnt.size, count })
        }
        results.push(count)
        A.clear().ptr('l', null).ptr('r', null).range([])
      }
      const ex = results[0] - results[1]
      t.step('combine', `At most ${K}: ${results[0]}. At most ${K - 1}: ${results[1]}. Exactly ${K} = ${results[0]} − ${results[1]} = ${ex}. Each window with exactly ${K} distinct values is counted in the first pass and not in the second.`, { 'at most k': results[0], 'at most k−1': results[1], exactly: ex })
    }),
}

/* ───────────────────────── Window maximum: the monotonic deque ───────────────────────── */

export const swDequeMax: Algorithm = {
  id: 'sw-deque-max',
  title: 'Maximum of every window: a deque that keeps only useful candidates',
  blurb: 'A value with a bigger value to its right can never be a window maximum again. The deque keeps indices whose values decrease from front to back; the front is the maximum.',
  legend: { window: 'the current window', active: 'value entering', removed: 'dropped from the deque', found: 'the window maximum' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '9 4 6 2 1 8 3 5', maxLen: 12 },
    { name: 'k', label: 'Window size k', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 10), -5, 9)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
function windowMax(a, k)
  dq ← empty deque of indices
  for r ← 0 to n − 1
    while dq not empty and a[back] ≤ a[r]: pop back    // @pop-back
    push r at the back                                 // @push
    if front = r − k: pop front                        // @pop-front
    if r ≥ k − 1: output a[front]                      // @max
  return                                               // @done`,
    cpp: `
vector<int> windowMax(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> out;
    for (int r = 0; r < (int)a.size(); r++) {
        while (!dq.empty() && a[dq.back()] <= a[r]) dq.pop_back();   // @pop-back
        dq.push_back(r);                               // @push
        if (dq.front() == r - k) dq.pop_front();       // @pop-front
        if (r >= k - 1) out.push_back(a[dq.front()]);  // @max
    }
    return out;                                        // @done
}`,
    java: `
static int[] windowMax(int[] a, int k) {
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    int[] out = new int[a.length - k + 1];
    for (int r = 0; r < a.length; r++) {
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[r]) dq.pollLast();   // @pop-back
        dq.addLast(r);                                 // @push
        if (dq.peekFirst() == r - k) dq.pollFirst();   // @pop-front
        if (r >= k - 1) out[r - k + 1] = a[dq.peekFirst()];   // @max
    }
    return out;                                        // @done
}`,
    python: `
def window_max(a, k):
    dq, out = deque(), []
    for r, x in enumerate(a):
        while dq and a[dq[-1]] <= x:        # @pop-back
            dq.pop()                        # @pop-back
        dq.append(r)                        # @push
        if dq[0] == r - k:                  # @pop-front
            dq.popleft()                    # @pop-front
        if r >= k - 1:
            out.append(a[dq[0]])            # @max
    return out                              # @done`,
    js: `
function windowMax(a, k) {
  const dq = [], out = [];
  let head = 0;                                        // dq[head..] is the deque
  for (let r = 0; r < a.length; r++) {
    while (dq.length > head && a[dq[dq.length - 1]] <= a[r]) dq.pop();   // @pop-back
    dq.push(r);                                        // @push
    if (dq[head] === r - k) head++;                    // @pop-front
    if (r >= k - 1) out.push(a[dq[head]]);             // @max
  }
  return out;                                          // @done
}`,
    c: `
int window_max(const int *a, int n, int k, int *out) {
    int *dq = malloc(sizeof(int) * n), h = 0, t = 0, m = 0;   // dq[h..t-1]
    for (int r = 0; r < n; r++) {
        while (t > h && a[dq[t - 1]] <= a[r]) t--;     // @pop-back
        dq[t++] = r;                                   // @push
        if (dq[h] == r - k) h++;                       // @pop-front
        if (r >= k - 1) out[m++] = a[dq[h]];           // @max
    }
    free(dq);
    return m;                                          // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      const n = a.length
      const K = int(k, 'k', 1, n)
      const A = t.array('a', a, { label: 'a' })
      const D = t.queue('dq', 'deque (front on the left): indices, values decreasing')
      const dq: number[] = []
      const show = () => {
        D.items = dq.map((i) => ({ id: `d${i}`, v: `${i}: ${a[i]}` }))
        D.clear()
      }
      const win = (r: number): R[] => [{ from: Math.max(0, r - K + 1), to: r, role: 'window', label: r >= K - 1 ? 'window' : 'filling' }]
      const outs: number[] = []
      for (let r = 0; r < n; r++) {
        const popped: number[] = []
        while (dq.length && a[dq[dq.length - 1]] <= a[r]) popped.push(dq.pop() as number)
        if (popped.length) {
          A.clear().ptr('r', r).role(r, 'active')
          for (const p of popped) if (p >= r - K + 1 && popped[popped.length - 1] === p) A.role(p, 'removed')
          A.range(win(r))
          show()
          t.step('pop-back', `${a[r]} enters. ${popped.map((p) => a[p]).join(', ')} ${popped.length === 1 ? 'is' : 'are'} ≤ ${a[r]} and to its left, so ${popped.length === 1 ? 'it' : 'they'} can never be a maximum again: pop from the back.`, { r })
        }
        dq.push(r)
        A.clear().ptr('r', r).role(r, 'active').range(win(r))
        show()
        D.role(dq.length - 1, 'compare')
        t.step('push', `Push index ${r} (value ${a[r]}) at the back. Values in the deque still decrease from front to back.`, { r })
        if (dq[0] === r - K) {
          const f = dq.shift() as number
          A.clear().ptr('r', r).role(f, 'removed').range(win(r))
          show()
          t.step('pop-front', `The front index ${f} is now outside the window [${r - K + 1}, ${r}]: pop it from the front.`, { r })
        }
        if (r >= K - 1) {
          outs.push(a[dq[0]])
          A.clear().ptr('r', r).role(dq[0], 'found').range(win(r))
          show()
          D.role(0, 'found')
          t.print(`max of a[${r - K + 1}..${r}] = ${a[dq[0]]}`)
          t.step('max', `The front holds the maximum of a[${r - K + 1}..${r}]: ${a[dq[0]]}.`, { r, max: a[dq[0]] })
        }
      }
      A.clear().ptr('r', null).range([])
      show()
      t.step('done', `Window maxima: ${outs.join(' ')}. Each index is pushed once and popped at most once, so O(n) in total, whatever k is.`, { windows: outs.length })
    }),
}

export const algorithms2 = [swNoRepeat, swKDistinct, swReplace, swAnagram, swMinWindow, swCountAtMost, swExactlyK, swDequeMax]
