import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { charsOf, rword } from './algorithms1'

/* Strings — animations, part 3: comparing, and the classic problems. */

/* ───────────────────────── Dictionary order ───────────────────────── */

export const strCompare: Algorithm = {
  id: 'str-compare',
  title: 'Dictionary order: the first difference decides',
  blurb: 'Compare position by position. The first pair that differs decides; if one word runs out first, it is the smaller.',
  legend: { compare: 'compared', done: 'equal so far', found: 'decides' },
  inputs: [
    { name: 'a', label: 'Word a', type: 'string', default: 'apple' },
    { name: 'b', label: 'Word b', type: 'string', default: 'apply' },
  ],
  random: () => {
    const p = rword(rint(1, 4), 'ab')
    return { a: p + rword(rint(0, 3), 'abc'), b: p + rword(rint(0, 3), 'abc') }
  },
  code: {
    pseudo: `
i ← 0                                // @start
while both have s[i] and a[i] = b[i]
  i ← i + 1                          // @same
a[i] ≠ b[i]: smaller letter wins     // @differ
one ran out: shorter is smaller      // @shorter,equal
                                     // @end`,
    cpp: `
size_t i = 0;                              // @start
while (i < a.size() && i < b.size() && a[i] == b[i])
    i++;                                   // @same
if (i < a.size() && i < b.size()) return a[i] < b[i] ? -1 : 1;   // @differ
return a.size() == b.size() ? 0 : a.size() < b.size() ? -1 : 1;  // @shorter,equal
// a < b, a.compare(b) and strcmp do this  // @end`,
    java: `
int i = 0;                                 // @start
while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i))
    i++;                                   // @same
if (i < a.length() && i < b.length()) return a.charAt(i) - b.charAt(i);   // @differ
return a.length() - b.length();            // @shorter,equal
// a.compareTo(b) does exactly this        // @end`,
    python: `
i = 0                                      # @start
while i < len(a) and i < len(b) and a[i] == b[i]:
    i += 1                                 # @same
if i < len(a) and i < len(b): return -1 if a[i] < b[i] else 1   # @differ
return (len(a) > len(b)) - (len(a) < len(b))   # @shorter,equal
# a < b on strings does exactly this       # @end`,
    js: `
let i = 0;                                 // @start
while (i < a.length && i < b.length && a[i] === b[i])
  i++;                                     // @same
if (i < a.length && i < b.length) return a[i] < b[i] ? -1 : 1;   // @differ
return Math.sign(a.length - b.length);     // @shorter,equal
// a < b on strings does exactly this      // @end`,
    c: `
int i = 0;                                 // @start
while (a[i] && b[i] && a[i] == b[i])
    i++;                                   // @same
if (a[i] && b[i]) return a[i] < b[i] ? -1 : 1;   // @differ
return (a[i] != 0) - (b[i] != 0);          // @shorter,equal
/* strcmp(a, b) does exactly this */       // @end`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = charsOf(a, 8, 'letters')
      const B = charsOf(b, 8, 'letters')
      const sa = t.array('a', A, { label: 'a', dense: true })
      const sb = t.array('b', B, { label: 'b', dense: true })
      const A_ = A.join('')
      const B_ = B.join('')
      t.step('start', `Which comes first in a dictionary, "${A_}" or "${B_}"? Walk both from the left.`, { i: 0 })
      let i = 0
      while (i < A.length && i < B.length && A[i] === B[i]) {
        sa.clear().ptr('i', i).role(i, 'compare')
        sb.clear().ptr('i', i)
        for (let k = 0; k < i; k++) {
          sa.role(k, 'done')
          sb.role(k, 'done')
        }
        t.step('same', `'${A[i]}' = '${B[i]}': no decision yet, move on.`, { i })
        i++
      }
      sa.clear()
      sb.clear()
      for (let k = 0; k < i; k++) {
        sa.role(k, 'done')
        sb.role(k, 'done')
      }
      if (i < A.length && i < B.length) {
        sa.ptr('i', i).role(i, 'found')
        sb.ptr('i', i).role(i, 'found')
        const r = A[i] < B[i] ? `"${A_}" < "${B_}"` : `"${A_}" > "${B_}"`
        t.step('differ', `First difference at index ${i}: '${A[i]}' (code ${A[i].charCodeAt(0)}) vs '${B[i]}' (code ${B[i].charCodeAt(0)}). The smaller code wins, so ${r}. Nothing after this matters.`, { i })
      } else if (A.length === B.length) {
        sa.ptr('i', null)
        sb.ptr('i', null)
        t.step('equal', 'Both ended together with no difference: the words are equal.', {})
      } else {
        const shorter = A.length < B.length ? `"${A_}"` : `"${B_}"`
        t.step('shorter', `${shorter} ran out first while everything matched: it is a prefix of the other, so it is the smaller one.`, {})
      }
      sa.ptr('i', null)
      sb.ptr('i', null)
      t.step('end', 'Length alone decides nothing ("z" comes after "aaaa"). Comparing costs O(min(n, m)) steps, which is why sorting strings costs more than sorting numbers.', {})
    }),
}

/* ───────────────────────── Longest common prefix ───────────────────────── */

export const strLcp: Algorithm = {
  id: 'str-lcp',
  title: 'Longest common prefix: cut it down word by word',
  blurb: 'Start with the first word as the answer and shorten it against each next word.',
  legend: { compare: 'compared', done: 'still common', removed: 'cut here' },
  inputs: [{ name: 'words', label: 'Words (space separated)', type: 'string', default: 'flower flow flight' }],
  random: () => {
    const p = rword(rint(1, 3), 'ab')
    return { words: Array.from({ length: rint(3, 4) }, () => p + rword(rint(0, 3), 'abc')).join(' ') }
  },
  code: {
    pseudo: `
p ← words[0]                        // @start
for each next word w                // @next
  i ← first index where p, w differ // @cmp
  p ← p[0 .. i − 1]                 // @cut
return p                            // @end`,
    cpp: `
string p = w[0];                           // @start
for (int k = 1; k < n; k++) {              // @next
    size_t i = 0;
    while (i < p.size() && i < w[k].size() && p[i] == w[k][i]) i++;   // @cmp
    p.resize(i);                           // @cut
}
return p;                                  // @end`,
    java: `
String p = w[0];                           // @start
for (int k = 1; k < n; k++) {              // @next
    int i = 0;
    while (i < p.length() && i < w[k].length() && p.charAt(i) == w[k].charAt(i)) i++;   // @cmp
    p = p.substring(0, i);                 // @cut
}
return p;                                  // @end`,
    python: `
p = words[0]                               # @start
for w in words[1:]:                        # @next
    i = 0
    while i < len(p) and i < len(w) and p[i] == w[i]: i += 1   # @cmp
    p = p[:i]                              # @cut
return p                                   # @end`,
    js: `
let p = words[0];                          // @start
for (const w of words.slice(1)) {          // @next
  let i = 0;
  while (i < p.length && i < w.length && p[i] === w[i]) i++;   // @cmp
  p = p.slice(0, i);                       // @cut
}
return p;                                  // @end`,
    c: `
strcpy(p, w[0]);                           // @start
for (int k = 1; k < n; k++) {              // @next
    int i = 0;
    while (p[i] && w[k][i] && p[i] == w[k][i]) i++;   // @cmp
    p[i] = '\\0';                           // @cut
}
/* p is the answer */                      // @end`,
  },
  run: ({ words }) =>
    trace((t) => {
      const ws = String(words ?? '').trim().split(/\s+/).filter(Boolean)
      if (ws.length < 2 || ws.length > 5) throw new Error('Type 2 to 5 words.')
      if (ws.some((w) => w.length > 8)) throw new Error('Keep each word to 8 letters.')
      let p = [...ws[0]]
      const pa = t.array('p', p, { label: 'p: common prefix so far', dense: true })
      t.step('start', `Nothing longer than "${ws[0]}" can be common to all, so start with p = "${ws[0]}".`, { p: ws[0] })
      for (let k = 1; k < ws.length; k++) {
        const w = [...ws[k]]
        const wa = t.array(`w${k}`, w, { label: `word ${k}: ${ws[k]}`, dense: true })
        pa.clear()
        for (let c = 0; c < p.length; c++) pa.role(c, 'done')
        t.step('next', `Next word: "${ws[k]}".`, { p: p.join('') })
        let i = 0
        while (i < p.length && i < w.length && p[i] === w[i]) i++
        pa.clear().ptr('i', i < p.length ? i : null)
        wa.ptr('i', i < w.length ? i : null)
        for (let c = 0; c < i; c++) {
          pa.role(c, 'done')
          wa.role(c, 'done')
        }
        if (i < p.length && i < w.length) {
          pa.role(i, 'compare')
          wa.role(i, 'compare')
        }
        t.step('cmp', i < p.length && i < w.length ? `They agree on ${i} letter${i === 1 ? '' : 's'}; at index ${i}, '${p[i]}' ≠ '${w[i]}'.` : `They agree until one of them ends, after ${i} letters.`, { i })
        if (i < p.length) {
          pa.clear().ptr('i', null)
          for (let c = i; c < p.length; c++) pa.role(c, 'dim')
          pa.role(i, 'removed')
          t.step('cut', `Cut p to its first ${i} letter${i === 1 ? '' : 's'}: "${p.slice(0, i).join('')}".`, { p: p.slice(0, i).join('') })
          for (let c = p.length - 1; c >= i; c--) pa.remove(c)
          p = p.slice(0, i)
        }
        pa.clear().ptr('i', null)
        t.drop(wa)
        if (!p.length) break
      }
      pa.clear()
      for (let c = 0; c < p.length; c++) pa.role(c, 'found')
      t.step('end', p.length ? `The longest common prefix is "${p.join('')}". Each letter is compared at most once per word: O(total letters).` : 'p became empty, so there is no common prefix, and no later word can bring it back.', { p: p.join('') || '(none)' })
    }),
}

/* ───────────────────────── Run-length encoding ───────────────────────── */

export const strRle: Algorithm = {
  id: 'str-rle',
  title: 'Run-length encoding',
  blurb: 'From the start of each run, a second pointer runs ahead while the letter stays the same. Write the letter and the run length.',
  legend: { window: 'current run', done: 'encoded', write: 'written' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'aaabccdd' }],
  random: () => ({ s: Array.from({ length: rint(2, 3) }, () => 'abcd'[rint(0, 3)].repeat(rint(1, 3))).join('') }),
  code: {
    pseudo: `
i ← 0                          // @start
while i < n
  j ← i
  while s[j] = s[i]: j ← j + 1 // @grow
  write s[i], then j − i       // @run
  i ← j
// each letter visited once    @end`,
    cpp: `
size_t i = 0;                              // @start
while (i < s.size()) {
    size_t j = i;
    while (j < s.size() && s[j] == s[i]) j++;   // @grow
    out += s[i] + to_string(j - i);        // @run
    i = j;
}                                          // @end`,
    java: `
int i = 0;                                 // @start
while (i < n) {
    int j = i;
    while (j < n && s.charAt(j) == s.charAt(i)) j++;   // @grow
    out.append(s.charAt(i)).append(j - i); // @run
    i = j;
}                                          // @end`,
    python: `
i = 0                                      # @start
while i < n:
    j = i
    while j < n and s[j] == s[i]: j += 1   # @grow
    out.append(s[i] + str(j - i))          # @run
    i = j
''.join(out)                               # @end`,
    js: `
let i = 0;                                 // @start
while (i < n) {
  let j = i;
  while (j < n && s[j] === s[i]) j++;      // @grow
  out.push(s[i] + (j - i));                // @run
  i = j;
}                                          // @end`,
    c: `
int i = 0;                                 // @start
while (s[i]) {
    int j = i;
    while (s[j] && s[j] == s[i]) j++;      // @grow
    printf("%c%d", s[i], j - i);           // @run
    i = j;
}                                          // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 10, 'letters')
      const a = t.array('s', v, { label: 's', dense: true })
      const out = t.array('out', [], { label: 'encoding', dense: true })
      t.step('start', `Compress "${v.join('')}" by writing each run of equal letters as letter + length.`, { i: 0 })
      let i = 0
      while (i < v.length) {
        let j = i
        while (j < v.length && v[j] === v[i]) j++
        a.clear().ptr('i', i).ptr('j', j < v.length ? j : null)
        for (let k = 0; k < i; k++) a.role(k, 'done')
        a.range([{ from: i, to: j - 1, role: 'window', label: `${j - i}× ${v[i]}` }])
        t.step('grow', `From i = ${i}, j runs ahead while the letter is '${v[i]}': ${j - i} of them${j < v.length ? `, then '${v[j]}' stops it` : ', up to the end'}.`, { i, j })
        out.clear()
        out.push(v[i])
        out.push(j - i)
        for (let k = 0; k < out.length - 2; k++) out.role(k, 'done')
        out.role(out.length - 1, 'write')
        t.step('run', `Write '${v[i]}' and ${j - i}. The next run starts at i = j = ${j}.`, { written: `${v[i]}${j - i}` })
        i = j
      }
      a.clear().ptr('i', null).ptr('j', null).range([])
      out.clear()
      for (let k = 0; k < v.length; k++) a.role(k, 'done')
      t.step('end', `"${out.values().join('')}". Two loops, but j never moves back, so every letter is visited once: O(n).`, {})
    }),
}

/* ───────────────────────── Find a word in a text ───────────────────────── */

export const strFind: Algorithm = {
  id: 'str-find',
  title: 'Finding a word: try every start',
  blurb: 'Line the pattern up at each start in the text and compare until the first mismatch.',
  legend: { compare: 'compared', done: 'matched so far', removed: 'mismatch', found: 'found' },
  inputs: [
    { name: 'text', label: 'Text', type: 'string', default: 'abababc' },
    { name: 'p', label: 'Pattern', type: 'string', default: 'abc' },
  ],
  random: () => ({ text: rword(rint(6, 9), 'ab') + 'c', p: rword(rint(1, 2), 'ab') + 'c' }),
  code: {
    pseudo: `
for i ← 0 to n − m              // @start,try
  j ← 0
  while j < m and t[i+j] = p[j]
    j ← j + 1                   // @match
  if j = m: return i            // @found
  else: mismatch, next i        // @miss
return −1                       // @none,end`,
    cpp: `
for (int i = 0; i + m <= n; i++) {         // @start,try
    int j = 0;
    while (j < m && t[i + j] == p[j])
        j++;                               // @match
    if (j == m) return i;                  // @found
}                                          // @miss
return -1;                                 // @none,end`,
    java: `
for (int i = 0; i + m <= n; i++) {         // @start,try
    int j = 0;
    while (j < m && t.charAt(i + j) == p.charAt(j))
        j++;                               // @match
    if (j == m) return i;                  // @found
}                                          // @miss
return -1;                                 // @none,end`,
    python: `
for i in range(n - m + 1):                 # @start,try
    j = 0
    while j < m and t[i + j] == p[j]:
        j += 1                             # @match
    if j == m: return i                    # @found
    # mismatch: try the next start         # @miss
return -1                                  # @none,end`,
    js: `
for (let i = 0; i + m <= n; i++) {         // @start,try
  let j = 0;
  while (j < m && t[i + j] === p[j])
    j++;                                   // @match
  if (j === m) return i;                   // @found
}                                          // @miss
return -1;                                 // @none,end`,
    c: `
for (int i = 0; i + m <= n; i++) {         // @start,try
    int j = 0;
    while (j < m && t[i + j] == p[j])
        j++;                               // @match
    if (j == m) return i;                  // @found
}                                          // @miss
return -1;                                 // @none,end`,
  },
  run: ({ text, p }) =>
    trace((t) => {
      const T = charsOf(text, 10)
      const P = charsOf(p, 5, 'pattern')
      const n = T.length
      const m = P.length
      const ta = t.array('t', T, { label: 'text', dense: true })
      t.step('start', `Look for "${P.join('')}" in "${T.join('')}": ${Math.max(0, n - m + 1)} possible starts.`, { n, m })
      let compares = 0
      for (let i = 0; i + m <= n; i++) {
        ta.clear().ptr('i', i)
        ta.range([{ from: i, to: i + m - 1, role: 'window', label: P.join('') }])
        t.step('try', `Line the pattern up at i = ${i}.`, { i, compares })
        let j = 0
        while (j < m && T[i + j] === P[j]) {
          compares++
          j++
        }
        if (j > 0) {
          ta.clear().ptr('i', i)
          for (let k = 0; k < j; k++) ta.role(i + k, 'done')
          t.step('match', `${j} letter${j === 1 ? '' : 's'} match${j === 1 ? 'es' : ''}: "${P.slice(0, j).join('')}".`, { i, j, compares })
        }
        if (j === m) {
          ta.clear().ptr('i', i)
          for (let k = 0; k < m; k++) ta.role(i + k, 'found')
          t.step('found', `All ${m} letters match: the first occurrence starts at index ${i}. ${compares} letter comparisons in total.`, { answer: i, compares })
          ta.clear()
          t.step('end', `In the worst case (text "aaaa…ab", pattern "aa…ab") every start compares almost m letters: O(n·m). KMP and the Z-function bring it to O(n + m).`, {})
          return
        }
        compares++
        ta.clear().ptr('i', i)
        for (let k = 0; k < j; k++) ta.role(i + k, 'done')
        ta.role(i + j, 'removed')
        t.step('miss', `'${T[i + j]}' ≠ '${P[j]}' at pattern position ${j}: this start fails. Slide one place right.`, { i, j, compares })
      }
      ta.clear().ptr('i', null)
      t.step('none', 'No start matched: the answer is −1.', { answer: -1, compares })
    }),
}

/* ───────────────────────── Rotation check ───────────────────────── */

export const strRotation: Algorithm = {
  id: 'str-rotation',
  title: 'Is b a rotation of a? Look inside a + a',
  blurb: 'Every rotation of a sits inside a written twice. So the question becomes a substring search.',
  legend: { window: 'block of length n', found: 'b found', done: 'rotation' },
  inputs: [
    { name: 'a', label: 'Word a', type: 'string', default: 'water' },
    { name: 'b', label: 'Word b', type: 'string', default: 'terwa' },
  ],
  random: () => {
    const a = rword(rint(4, 6), 'abc')
    const k = rint(1, a.length - 1)
    return { a, b: Math.random() < 0.7 ? a.slice(k) + a.slice(0, k) : rword(a.length, 'abc') }
  },
  code: {
    pseudo: `
lengths differ: NO              // @start
aa ← a + a                      // @double
for each start k in 0…n − 1
  aa[k .. k+n−1] = b ?          // @try
    YES                         // @found
NO                              // @none,end`,
    cpp: `
if (a.size() != b.size()) return false;    // @start
string aa = a + a;                         // @double
size_t k = aa.find(b);                     // @try
return k != string::npos;                  // @found,none,end`,
    java: `
if (a.length() != b.length()) return false;   // @start
String aa = a + a;                         // @double
int k = aa.indexOf(b);                     // @try
return k >= 0;                             // @found,none,end`,
    python: `
if len(a) != len(b): return False          # @start
aa = a + a                                 # @double
k = aa.find(b)                             # @try
return k >= 0                              # @found,none,end`,
    js: `
if (a.length !== b.length) return false;   // @start
const aa = a + a;                          // @double
const k = aa.indexOf(b);                   // @try
return k >= 0;                             // @found,none,end`,
    c: `
if (strlen(a) != strlen(b)) return 0;      // @start
strcpy(aa, a); strcat(aa, a);              // @double
char *k = strstr(aa, b);                   // @try
return k != NULL;                          // @found,none,end`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = charsOf(a, 6, 'letters')
      const B = charsOf(b, 6, 'letters')
      const n = A.length
      const bb = t.array('b', B, { label: 'b', dense: true })
      t.step('start', `A rotation moves letters from the front of a to its back. Is "${B.join('')}" one of "${A.join('')}"?${A.length !== B.length ? ' The lengths differ, so no.' : ''}`, { n })
      if (A.length !== B.length) {
        t.step('none', 'Answer: NO.', {})
        t.step('end', 'A rotation never changes the length.', {})
        return
      }
      const aa = t.array('aa', [...A, ...A], { label: 'a + a', dense: true })
      for (let k = n; k < 2 * n; k++) aa.role(k, 'dim')
      t.step('double', `Write a twice: "${A.join('')}${A.join('')}". Rotating a by k is exactly the block of ${n} letters that starts at k.`, {})
      for (let k = 0; k < n; k++) {
        const block = [...A, ...A].slice(k, k + n).join('')
        aa.clear().ptr('k', k)
        aa.range([{ from: k, to: k + n - 1, role: 'window', label: `rotate by ${k}` }])
        t.step('try', `Start ${k}: the block is "${block}"${block === B.join('') ? ', which is b' : ''}.`, { k })
        if (block === B.join('')) {
          aa.range([])
          for (let c = k; c < k + n; c++) aa.role(c, 'found')
          for (let c = 0; c < n; c++) bb.role(c, 'found')
          t.step('found', `Found b at start ${k}: "${B.join('')}" is a rotated by ${k}. Answer: YES.`, { k })
          aa.clear().ptr('k', null)
          t.step('end', 'The search is one call to find, indexOf or strstr. With KMP it is O(n).', {})
          return
        }
      }
      aa.clear().ptr('k', null).range([])
      t.step('none', `No block of a + a equals b, so it is not a rotation. Answer: NO.`, {})
    }),
}

/* ───────────────────────── Isomorphic strings ───────────────────────── */

export const strIsomorphic: Algorithm = {
  id: 'str-isomorphic',
  title: 'Isomorphic strings: a renaming both ways',
  blurb: 'Record what each letter of a becomes, and where each letter of b came from. Any clash means no renaming exists.',
  legend: { compare: 'pair being read', write: 'new pair', done: 'consistent', removed: 'clash' },
  inputs: [
    { name: 'a', label: 'Word a', type: 'string', default: 'paper' },
    { name: 'b', label: 'Word b', type: 'string', default: 'title' },
  ],
  random: () => ({ ...[{ a: 'egg', b: 'add' }, { a: 'foo', b: 'bar' }, { a: 'abca', b: 'zyxz' }, { a: 'abab', b: 'cdcc' }, { a: 'ab', b: 'aa' }][rint(0, 4)] }),
  code: {
    pseudo: `
f, g ← empty maps              // @start
for each pair (x, y)
  f[x] set and ≠ y? clash      // @clash
  g[y] set and ≠ x? clash
  f[x] ← y;  g[y] ← x          // @pair,same
no clash: YES                  // @end`,
    cpp: `
int f[26], g[26]; fill(f, f + 26, -1); fill(g, g + 26, -1);   // @start
for (size_t i = 0; i < a.size(); i++) {
    int x = a[i] - 'a', y = b[i] - 'a';
    if ((f[x] != -1 && f[x] != y) || (g[y] != -1 && g[y] != x)) return false;   // @clash
    f[x] = y; g[y] = x;                    // @pair,same
}
return true;                               // @end`,
    java: `
int[] f = new int[26], g = new int[26]; Arrays.fill(f, -1); Arrays.fill(g, -1);   // @start
for (int i = 0; i < a.length(); i++) {
    int x = a.charAt(i) - 'a', y = b.charAt(i) - 'a';
    if ((f[x] != -1 && f[x] != y) || (g[y] != -1 && g[y] != x)) return false;   // @clash
    f[x] = y; g[y] = x;                    // @pair,same
}
return true;                               // @end`,
    python: `
f, g = {}, {}                              # @start
for x, y in zip(a, b):
    if f.get(x, y) != y or g.get(y, x) != x:
        return False                       # @clash
    f[x], g[y] = y, x                      # @pair,same
return True                                # @end`,
    js: `
const f = new Map(), g = new Map();        // @start
for (let i = 0; i < a.length; i++) {
  const x = a[i], y = b[i];
  if ((f.has(x) && f.get(x) !== y) || (g.has(y) && g.get(y) !== x)) return false;   // @clash
  f.set(x, y); g.set(y, x);                // @pair,same
}
return true;                               // @end`,
    c: `
int f[26], g[26]; for (int k = 0; k < 26; k++) f[k] = g[k] = -1;   // @start
for (int i = 0; a[i]; i++) {
    int x = a[i] - 'a', y = b[i] - 'a';
    if ((f[x] != -1 && f[x] != y) || (g[y] != -1 && g[y] != x)) return 0;   // @clash
    f[x] = y; g[y] = x;                    // @pair,same
}
return 1;                                  // @end`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = charsOf(a, 7, 'letters')
      const B = charsOf(b, 7, 'letters')
      if (A.length !== B.length) throw new Error('Use two words of the same length.')
      const sa = t.array('a', A, { label: 'a', dense: true })
      const sb = t.array('b', B, { label: 'b', dense: true })
      const fm = t.map('f', { label: 'f: a → b' })
      const gm = t.map('g', { label: 'g: b → a' })
      t.step('start', `Can we rename the letters of "${A.join('')}" to get "${B.join('')}"? Pair them up position by position.`, {})
      const f = new Map<string, string>()
      const g = new Map<string, string>()
      for (let i = 0; i < A.length; i++) {
        const x = A[i]
        const y = B[i]
        sa.clear().ptr('i', i).role(i, 'compare')
        sb.clear().ptr('i', i)
        for (let k = 0; k < i; k++) {
          sa.role(k, 'done')
          sb.role(k, 'done')
        }
        fm.clear()
        gm.clear()
        if ((f.has(x) && f.get(x) !== y) || (g.has(y) && g.get(y) !== x)) {
          sb.role(i, 'removed')
          if (f.has(x) && f.get(x) !== y) fm.mark(x, 'removed')
          else gm.mark(y, 'removed')
          t.step('clash', f.has(x) && f.get(x) !== y ? `'${x}' already became '${f.get(x)}', but here it would have to become '${y}'. No renaming works.` : `'${y}' already came from '${g.get(y)}', so '${x}' cannot become '${y}' too: two letters would share one name.`, { i })
          t.step('end', 'Answer: NO. Two maps are needed: f alone misses two letters going to the same name.', {})
          return
        }
        const fresh = !f.has(x)
        f.set(x, y)
        g.set(y, x)
        fm.set(x, y).mark(x, fresh ? 'write' : 'done')
        gm.set(y, x).mark(y, 'done')
        t.step(fresh ? 'pair' : 'same', fresh ? `New pair: '${x}' → '${y}'.` : `'${x}' → '${y}' again, consistent with before.`, { i })
      }
      sa.clear().ptr('i', null)
      sb.clear().ptr('i', null)
      fm.clear()
      gm.clear()
      t.step('end', `No clash: the renaming ${[...f].map(([x, y]) => `${x}→${y}`).join(', ')} turns a into b. Answer: YES. O(n) time.`, {})
    }),
}

/* ───────────────────────── Roman numerals ───────────────────────── */

const ROMAN: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
const VAL: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

export const strRoman: Algorithm = {
  id: 'str-roman',
  title: 'Reading a Roman numeral',
  blurb: 'Add each symbol, except that a symbol smaller than the one after it is subtracted.',
  legend: { compare: 'compared with the next', write: 'added', removed: 'subtracted' },
  inputs: [{ name: 's', label: 'Roman numeral', type: 'string', default: 'MCMXCIV' }],
  random: () => {
    let n = rint(1, 3999)
    let r = ''
    for (const [v, sym] of ROMAN)
      while (n >= v) {
        r += sym
        n -= v
      }
    return { s: r.slice(0, 9) }
  },
  code: {
    pseudo: `
total ← 0                          // @start
for i ← 0 to n − 1
  if value(s[i]) < value(s[i+1])   // @cmp
    total −= value(s[i])           // @sub
  else total += value(s[i])        // @add
return total                       // @end`,
    cpp: `
int total = 0;                             // @start
for (size_t i = 0; i < s.size(); i++) {
    if (i + 1 < s.size() && val(s[i]) < val(s[i + 1]))   // @cmp
        total -= val(s[i]);                // @sub
    else total += val(s[i]);               // @add
}
return total;                              // @end`,
    java: `
int total = 0;                             // @start
for (int i = 0; i < s.length(); i++) {
    if (i + 1 < s.length() && val(s.charAt(i)) < val(s.charAt(i + 1)))   // @cmp
        total -= val(s.charAt(i));         // @sub
    else total += val(s.charAt(i));        // @add
}
return total;                              // @end`,
    python: `
total = 0                                  # @start
for i, c in enumerate(s):
    if i + 1 < len(s) and VAL[c] < VAL[s[i + 1]]:   # @cmp
        total -= VAL[c]                    # @sub
    else:
        total += VAL[c]                    # @add
return total                               # @end`,
    js: `
let total = 0;                             // @start
for (let i = 0; i < s.length; i++) {
  if (i + 1 < s.length && VAL[s[i]] < VAL[s[i + 1]])   // @cmp
    total -= VAL[s[i]];                    // @sub
  else total += VAL[s[i]];                 // @add
}
return total;                              // @end`,
    c: `
int total = 0;                             // @start
for (int i = 0; s[i]; i++) {
    if (s[i + 1] && val(s[i]) < val(s[i + 1]))   // @cmp
        total -= val(s[i]);                // @sub
    else total += val(s[i]);               // @add
}
return total;                              // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(String(s ?? '').toUpperCase(), 10, 'numeral')
      if (v.some((c) => !(c in VAL))) throw new Error('Use the symbols I, V, X, L, C, D and M.')
      const a = t.array('s', v, { label: 's', dense: true })
      let total = 0
      t.step('start', `I 1, V 5, X 10, L 50, C 100, D 500, M 1000. Read "${v.join('')}" left to right.`, { total })
      for (let i = 0; i < v.length; i++) {
        const x = VAL[v[i]]
        const y = i + 1 < v.length ? VAL[v[i + 1]] : 0
        a.clear().ptr('i', i)
        for (let k = 0; k < i; k++) a.role(k, 'done')
        a.role(i, 'compare')
        if (i + 1 < v.length) a.role(i + 1, 'compare')
        t.step('cmp', i + 1 < v.length ? `${v[i]} = ${x}, and the next symbol ${v[i + 1]} = ${y}.` : `${v[i]} = ${x}, the last symbol.`, { i, total })
        a.clear().ptr('i', i)
        for (let k = 0; k < i; k++) a.role(k, 'done')
        if (x < y) {
          total -= x
          a.role(i, 'removed')
          t.step('sub', `${x} < ${y}: this ${v[i]} is the first half of a pair like IV or CM, so subtract it. Total ${total}.`, { total })
        } else {
          total += x
          a.role(i, 'write')
          t.step('add', `Add ${x}. Total ${total}.`, { total })
        }
      }
      a.clear().ptr('i', null)
      for (let k = 0; k < v.length; k++) a.role(k, 'done')
      t.step('end', `"${v.join('')}" = ${total}. The other way round, write the largest of M, CM, D, CD, C, XC, L, XL, X, IX, V, IV, I that fits, again and again.`, { total })
    }),
}

export const algorithms3: Algorithm[] = [strCompare, strLcp, strRle, strFind, strRotation, strIsomorphic, strRoman]
