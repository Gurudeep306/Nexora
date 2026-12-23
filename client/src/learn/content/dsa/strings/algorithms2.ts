import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { charsOf, rword, vis } from './algorithms1'

/* Strings — animations, part 2: frequency counting and parsing. */

const lowerOnly = (v: string[]) => {
  if (v.some((c) => c < 'a' || c > 'z')) throw new Error('Use lowercase letters a–z only.')
  return v
}

/* ───────────────────────── Counting letters ───────────────────────── */

export const strFreq: Algorithm = {
  id: 'str-freq',
  title: 'Counting letters with 26 counters',
  blurb: 'cnt[c − \'a\']++ for every letter: one pass, and the counters come out in alphabetical order.',
  legend: { compare: 'reading', write: 'counter changed' },
  inputs: [{ name: 's', label: 'Lowercase word', type: 'string', default: 'banana' }],
  random: () => ({ s: rword(rint(5, 9), 'abcd') }),
  code: {
    pseudo: `
cnt[0..25] ← 0                 // @start
for each letter c of s
  cnt[c − 'a'] += 1            // @count
// read cnt in order a…z       @end`,
    cpp: `
int cnt[26] = {0};                         // @start
for (char c : s)
    cnt[c - 'a']++;                        // @count
// cnt[k] = copies of 'a' + k              // @end`,
    java: `
int[] cnt = new int[26];                   // @start
for (int i = 0; i < s.length(); i++)
    cnt[s.charAt(i) - 'a']++;              // @count
// cnt[k] = copies of 'a' + k              // @end`,
    python: `
cnt = [0] * 26                             # @start
for c in s:
    cnt[ord(c) - ord('a')] += 1            # @count
# collections.Counter(s) does the same     # @end`,
    js: `
const cnt = new Array(26).fill(0);         // @start
for (const c of s)
  cnt[c.charCodeAt(0) - 97]++;             // @count
// cnt[k] = copies of 'a' + k              // @end`,
    c: `
int cnt[26] = {0};                         // @start
for (int i = 0; s[i]; i++)
    cnt[s[i] - 'a']++;                     // @count
/* cnt[k] = copies of 'a' + k */           // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = lowerOnly(charsOf(s, 10, 'letters'))
      const a = t.array('s', v, { label: 's', dense: true })
      const letters = [...new Set(v)].sort()
      const cnt = t.grid('cnt', [letters.map(() => 0)], { label: 'cnt (only the letters that appear)', colLabels: letters, rowLabels: ['count'] })
      t.step('start', `26 counters, one per letter, all 0. Only the ${letters.length} letters that appear in "${v.join('')}" are drawn.`, {})
      const c = new Map<string, number>()
      for (let i = 0; i < v.length; i++) {
        const k = letters.indexOf(v[i])
        c.set(v[i], (c.get(v[i]) ?? 0) + 1)
        a.clear().ptr('i', i).role(i, 'compare')
        for (let j = 0; j < i; j++) a.role(j, 'done')
        cnt.clear()
        cnt.set(0, k, c.get(v[i]) as number)
        cnt.role(0, k, 'write')
        t.step('count', `'${v[i]}' − 'a' = ${v[i].charCodeAt(0) - 97}, so cnt[${v[i].charCodeAt(0) - 97}] goes up to ${c.get(v[i])}.`, { i, [v[i]]: c.get(v[i]) as number })
      }
      a.clear().ptr('i', null)
      cnt.clear()
      t.step('end', `${letters.map((l) => `${l}: ${c.get(l)}`).join(', ')}. One pass, O(n) time, and only 26 counters of space whatever the length.`, {})
    }),
}

/* ───────────────────────── Anagram check ───────────────────────── */

export const strAnagram: Algorithm = {
  id: 'str-anagram',
  title: 'Anagrams: add for one word, take away for the other',
  blurb: 'One set of counters: +1 for each letter of a, −1 for each letter of b. Anagrams leave every counter at 0.',
  legend: { compare: 'reading', write: 'counter changed', removed: 'not zero' },
  inputs: [
    { name: 'a', label: 'Word a', type: 'string', default: 'listen' },
    { name: 'b', label: 'Word b', type: 'string', default: 'silent' },
  ],
  random: () => {
    const w = rword(rint(4, 6), 'abcde')
    const b = [...w].sort(() => Math.random() - 0.5).join('')
    return { a: w, b: Math.random() < 0.7 ? b : rword(w.length, 'abcde') }
  },
  code: {
    pseudo: `
cnt[0..25] ← 0               // @start
for c in a: cnt[c] += 1      // @add
for c in b: cnt[c] −= 1      // @sub
all counters 0?              // @check
  YES : NO                   // @yes,no,end`,
    cpp: `
int cnt[26] = {0};                         // @start
for (char c : a) cnt[c - 'a']++;           // @add
for (char c : b) cnt[c - 'a']--;           // @sub
bool ok = true;
for (int k = 0; k < 26; k++) if (cnt[k]) ok = false;   // @check
return ok;                                 // @yes,no,end`,
    java: `
int[] cnt = new int[26];                   // @start
for (char c : a.toCharArray()) cnt[c - 'a']++;   // @add
for (char c : b.toCharArray()) cnt[c - 'a']--;   // @sub
boolean ok = true;
for (int x : cnt) if (x != 0) ok = false;  // @check
return ok;                                 // @yes,no,end`,
    python: `
cnt = [0] * 26                             # @start
for c in a: cnt[ord(c) - 97] += 1          # @add
for c in b: cnt[ord(c) - 97] -= 1          # @sub
ok = all(x == 0 for x in cnt)              # @check
return ok                                  # @yes,no,end`,
    js: `
const cnt = new Array(26).fill(0);         // @start
for (const c of a) cnt[c.charCodeAt(0) - 97]++;   // @add
for (const c of b) cnt[c.charCodeAt(0) - 97]--;   // @sub
const ok = cnt.every((x) => x === 0);      // @check
return ok;                                 // @yes,no,end`,
    c: `
int cnt[26] = {0}, ok = 1;                 // @start
for (int i = 0; a[i]; i++) cnt[a[i] - 'a']++;   // @add
for (int i = 0; b[i]; i++) cnt[b[i] - 'a']--;   // @sub
for (int k = 0; k < 26; k++) if (cnt[k]) ok = 0;   // @check
return ok;                                 // @yes,no,end`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = lowerOnly(charsOf(a, 8, 'letters'))
      const B = lowerOnly(charsOf(b, 8, 'letters'))
      const letters = [...new Set([...A, ...B])].sort()
      const sa = t.array('a', A, { label: 'a', dense: true })
      const sb = t.array('b', B, { label: 'b', dense: true })
      const cnt = t.grid('cnt', [letters.map(() => 0)], { label: 'cnt', colLabels: letters, rowLabels: ['a − b'] })
      t.step('start', `Do "${A.join('')}" and "${B.join('')}" use the same letters the same number of times? One row of counters answers it.`, {})
      const c = new Map<string, number>()
      const bump = (ch: string, d: number) => {
        c.set(ch, (c.get(ch) ?? 0) + d)
        const k = letters.indexOf(ch)
        cnt.clear()
        cnt.set(0, k, c.get(ch) as number)
        cnt.role(0, k, 'write')
      }
      for (let i = 0; i < A.length; i++) {
        sa.clear().ptr('i', i).role(i, 'compare')
        for (let j = 0; j < i; j++) sa.role(j, 'done')
        bump(A[i], 1)
        t.step('add', `a has '${A[i]}': cnt['${A[i]}'] + 1 = ${c.get(A[i])}.`, { [A[i]]: c.get(A[i]) as number })
      }
      sa.clear().ptr('i', null)
      for (let j = 0; j < A.length; j++) sa.role(j, 'done')
      for (let i = 0; i < B.length; i++) {
        sb.clear().ptr('j', i).role(i, 'compare')
        for (let j = 0; j < i; j++) sb.role(j, 'done')
        bump(B[i], -1)
        t.step('sub', `b has '${B[i]}': cnt['${B[i]}'] − 1 = ${c.get(B[i])}.`, { [B[i]]: c.get(B[i]) as number })
      }
      sb.clear().ptr('j', null)
      for (let j = 0; j < B.length; j++) sb.role(j, 'done')
      cnt.clear()
      const bad = letters.filter((l) => c.get(l) !== 0)
      if (bad.length) cnt.role(0, letters.indexOf(bad[0]), 'removed')
      t.step('check', bad.length ? `cnt['${bad[0]}'] is ${c.get(bad[0])}, not 0: the counts differ.` : 'Every counter is back at 0: each letter appears equally often in both.', {})
      if (bad.length) t.step('no', `Not anagrams.`, {})
      else t.step('yes', `Anagrams. Time O(n + m), space 26 counters. Sorting both words also works, but costs O(n log n).`, {})
    }),
}

/* ───────────────────────── First unique character ───────────────────────── */

export const strFirstUnique: Algorithm = {
  id: 'str-first-unique',
  title: 'First unique character: count, then scan',
  blurb: 'You cannot tell that a letter repeats until the end. So count everything first, then walk again and stop at the first count of 1.',
  legend: { compare: 'reading', active: 'checking', write: 'counter changed', found: 'answer' },
  inputs: [{ name: 's', label: 'Lowercase word', type: 'string', default: 'swiss' }],
  random: () => ({ s: rword(rint(5, 8), 'abcd') }),
  code: {
    pseudo: `
cnt[0..25] ← 0                // @start
for c in s: cnt[c] += 1       // @count
for i ← 0 to n − 1            // @scan
  if cnt[s[i]] = 1: return i  // @found
return −1                     // @none,end`,
    cpp: `
int cnt[26] = {0};                         // @start
for (char c : s) cnt[c - 'a']++;           // @count
for (int i = 0; i < n; i++)                // @scan
    if (cnt[s[i] - 'a'] == 1) return i;    // @found
return -1;                                 // @none,end`,
    java: `
int[] cnt = new int[26];                   // @start
for (char c : s.toCharArray()) cnt[c - 'a']++;   // @count
for (int i = 0; i < n; i++)                // @scan
    if (cnt[s.charAt(i) - 'a'] == 1) return i;   // @found
return -1;                                 // @none,end`,
    python: `
cnt = [0] * 26                             # @start
for c in s: cnt[ord(c) - 97] += 1          # @count
for i, c in enumerate(s):                  # @scan
    if cnt[ord(c) - 97] == 1: return i     # @found
return -1                                  # @none,end`,
    js: `
const cnt = new Array(26).fill(0);         // @start
for (const c of s) cnt[c.charCodeAt(0) - 97]++;   // @count
for (let i = 0; i < n; i++)                // @scan
  if (cnt[s.charCodeAt(i) - 97] === 1) return i;  // @found
return -1;                                 // @none,end`,
    c: `
int cnt[26] = {0};                         // @start
for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;   // @count
for (int i = 0; s[i]; i++)                 // @scan
    if (cnt[s[i] - 'a'] == 1) return i;    // @found
return -1;                                 // @none,end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = lowerOnly(charsOf(s, 10, 'letters'))
      const letters = [...new Set(v)].sort()
      const a = t.array('s', v, { label: 's', dense: true })
      const cnt = t.grid('cnt', [letters.map(() => 0)], { label: 'cnt', colLabels: letters, rowLabels: ['count'] })
      t.step('start', 'Pass 1 counts every letter. Pass 2 finds the first one whose count is 1.', {})
      const c = new Map<string, number>()
      for (let i = 0; i < v.length; i++) {
        c.set(v[i], (c.get(v[i]) ?? 0) + 1)
        a.clear().ptr('i', i).role(i, 'compare')
        cnt.clear()
        cnt.set(0, letters.indexOf(v[i]), c.get(v[i]) as number)
        cnt.role(0, letters.indexOf(v[i]), 'write')
        t.step('count', `Pass 1: '${v[i]}' → count ${c.get(v[i])}.`, { i })
      }
      cnt.clear()
      for (let i = 0; i < v.length; i++) {
        a.clear().ptr('i', i).role(i, 'active')
        for (let j = 0; j < i; j++) a.role(j, 'dim')
        t.step('scan', `Pass 2: s[${i}] = '${v[i]}' appears ${c.get(v[i])} time${c.get(v[i]) === 1 ? '' : 's'}.`, { i, count: c.get(v[i]) as number })
        if (c.get(v[i]) === 1) {
          a.role(i, 'found')
          cnt.role(0, letters.indexOf(v[i]), 'found')
          t.step('found', `Count 1: '${v[i]}' at index ${i} is the first unique character.`, { answer: i })
          t.step('end', 'Two passes of n steps: O(n) time and 26 counters. Checking each letter against all the others would be O(n²).', {})
          return
        }
      }
      a.clear().ptr('i', null)
      t.step('none', 'Every letter repeats: the answer is −1.', { answer: -1 })
    }),
}

/* ───────────────────────── Splitting into words ───────────────────────── */

export const strTokenize: Algorithm = {
  id: 'str-tokenize',
  title: 'Splitting a line into words',
  blurb: 'A word starts where a non-space follows a space. One flag, inWord, is all the state you need.',
  legend: { active: 'reading', dim: 'space', window: 'current word', done: 'word found' },
  inputs: [{ name: 's', label: 'Line (spaces allowed)', type: 'string', default: 'go  to   it' }],
  random: () => ({ s: ['to be  or', ' a  bc d', 'hi   there', 'x y  z'][rint(0, 3)] }),
  code: {
    pseudo: `
words ← [];  inWord ← false       // @start
for each character c
  if c is a space
    inWord ← false                // @space
  else if not inWord
    new word starts here          // @begin
    inWord ← true
  else: add c to the word         // @letter
// words found                    @end`,
    cpp: `
vector<string> words; bool inWord = false; // @start
for (char c : s) {
    if (c == ' ') inWord = false;          // @space
    else if (!inWord) {
        words.push_back(string(1, c));     // @begin
        inWord = true;
    } else words.back() += c;              // @letter
}                                          // @end`,
    java: `
List<String> words = new ArrayList<>(); boolean inWord = false;   // @start
StringBuilder w = null;
for (char c : s.toCharArray()) {
    if (c == ' ') inWord = false;          // @space
    else if (!inWord) { w = new StringBuilder(); words.add(...); inWord = true; }   // @begin
    else w.append(c);                      // @letter
}                                          // @end`,
    python: `
words, in_word = [], False                 # @start
for c in s:
    if c == ' ':
        in_word = False                    # @space
    elif not in_word:
        words.append(c); in_word = True    # @begin
    else:
        words[-1] += c                     # @letter
# s.split() does exactly this              # @end`,
    js: `
const words = []; let inWord = false;      // @start
for (const c of s) {
  if (c === ' ') inWord = false;           // @space
  else if (!inWord) { words.push(c); inWord = true; }   // @begin
  else words[words.length - 1] += c;       // @letter
}
// s.trim().split(/\\s+/) does the same     // @end`,
    c: `
int count = 0, inWord = 0;                 // @start
for (int i = 0; s[i]; i++) {
    if (s[i] == ' ') inWord = 0;           // @space
    else if (!inWord) { count++; inWord = 1; }   // @begin
    else { /* still inside the word */ }   // @letter
}                                          // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 12)
      if (!v.some((c) => c !== ' ')) throw new Error('Type at least one word.')
      const a = t.array('s', v.map(vis), { label: 's', dense: true })
      const words: string[] = []
      let inWord = false
      let start = -1
      const paint = (i: number) => {
        a.clear().ptr('i', i)
        v.forEach((c, k) => {
          if (c === ' ') a.role(k, 'dim')
          else if (k < i && !(inWord && k >= start)) a.role(k, 'done')
        })
        a.range(inWord ? [{ from: start, to: i, role: 'window', label: `word ${words.length}` }] : [])
      }
      t.step('start', 'Walk the line once, remembering only whether we are inside a word.', { inWord: false, words: 0 })
      for (let i = 0; i < v.length; i++) {
        const c = v[i]
        if (c === ' ') {
          const was = inWord
          inWord = false
          paint(i)
          t.step('space', was ? `A space ends "${words[words.length - 1]}". inWord = false.` : 'Another space: nothing to do.', { inWord: false, words: words.length })
        } else if (!inWord) {
          inWord = true
          start = i
          words.push(c)
          paint(i)
          a.role(i, 'active')
          t.step('begin', `'${c}' follows a space (or the start): word ${words.length} begins here.`, { inWord: true, words: words.length })
        } else {
          words[words.length - 1] += c
          paint(i)
          t.step('letter', `'${c}' continues the word: "${words[words.length - 1]}".`, { inWord: true, words: words.length })
        }
      }
      inWord = false
      a.clear().ptr('i', null).range([])
      v.forEach((c, k) => a.role(k, c === ' ' ? 'dim' : 'done'))
      t.step('end', `${words.length} word${words.length === 1 ? '' : 's'}: ${words.map((w) => `"${w}"`).join(', ')}. Extra spaces at the ends or in between never create empty words.`, { words: words.length })
    }),
}

/* ───────────────────────── String to integer ───────────────────────── */

export const strAtoi: Algorithm = {
  id: 'str-atoi',
  title: 'Reading a number out of text',
  blurb: 'Skip spaces, read one sign, then value = value × 10 + digit until the first non-digit.',
  legend: { dim: 'skipped', active: 'reading', done: 'used', removed: 'stops here' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: '-4096xy' }],
  random: () => ({ s: `${' '.repeat(rint(0, 2))}${['', '-', '+'][rint(0, 2)]}${rint(1, 9999)}${['x', ' 5', '', 'b7'][rint(0, 3)]}` }),
  code: {
    pseudo: `
i ← 0;  sign ← +1;  v ← 0        // @start
skip spaces                      // @skip
read one + or −                  // @sign
while s[i] is a digit
  v ← v × 10 + digit             // @digit
first non-digit: stop            // @stop
return sign × v (clamped)        // @end`,
    cpp: `
int i = 0; long long sign = 1, v = 0;      // @start
while (s[i] == ' ') i++;                   // @skip
if (s[i] == '+' || s[i] == '-') sign = s[i++] == '-' ? -1 : 1;   // @sign
while (isdigit(s[i]))
    v = min(v * 10 + (s[i++] - '0'), 1LL << 31);   // @digit
// s[i] is not a digit                     // @stop
return clamp(sign * v, INT_MIN, INT_MAX);  // @end`,
    java: `
int i = 0; long sign = 1, v = 0;           // @start
while (i < n && s.charAt(i) == ' ') i++;   // @skip
if (i < n && "+-".indexOf(s.charAt(i)) >= 0) sign = s.charAt(i++) == '-' ? -1 : 1;   // @sign
while (i < n && Character.isDigit(s.charAt(i)))
    v = Math.min(v * 10 + (s.charAt(i++) - '0'), 1L << 31);   // @digit
// first non-digit                         // @stop
return Math.max(Integer.MIN_VALUE, Math.min(Integer.MAX_VALUE, sign * v));   // @end`,
    python: `
i, sign, v = 0, 1, 0                       # @start
while i < n and s[i] == ' ': i += 1        # @skip
if i < n and s[i] in '+-':
    sign = -1 if s[i] == '-' else 1; i += 1   # @sign
while i < n and s[i].isdigit():
    v = min(v * 10 + int(s[i]), 2**31); i += 1   # @digit
# first non-digit                          # @stop
return max(-2**31, min(2**31 - 1, sign * v))   # @end`,
    js: `
let i = 0, sign = 1, v = 0;                // @start
while (s[i] === ' ') i++;                  // @skip
if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;   // @sign
while (s[i] >= '0' && s[i] <= '9')
  v = Math.min(v * 10 + (s.charCodeAt(i++) - 48), 2 ** 31);   // @digit
// first non-digit                         // @stop
return Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, sign * v));   // @end`,
    c: `
int i = 0; long long sign = 1, v = 0;      // @start
while (s[i] == ' ') i++;                   // @skip
if (s[i] == '+' || s[i] == '-') sign = s[i++] == '-' ? -1 : 1;   // @sign
while (isdigit((unsigned char) s[i])) {
    v = v * 10 + (s[i++] - '0'); if (v > (1LL << 31)) v = 1LL << 31;   // @digit
}
/* s[i] is not a digit */                  // @stop
/* clamp sign * v to the int range */      // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 12)
      const a = t.array('s', v.map(vis), { label: 's', dense: true })
      let i = 0
      let sign = 1
      let val = 0
      const CAP = 2 ** 31
      t.step('start', 'Read a number from the start of the text, the way a program reads user input.', { sign: 1, value: 0 })
      if (v[i] === ' ') {
        while (i < v.length && v[i] === ' ') {
          a.role(i, 'dim')
          i++
        }
        a.ptr('i', i < v.length ? i : null)
        t.step('skip', `Skip ${i} leading space${i === 1 ? '' : 's'}.`, { i })
      }
      if (v[i] === '+' || v[i] === '-') {
        sign = v[i] === '-' ? -1 : 1
        a.role(i, 'done')
        i++
        a.ptr('i', i < v.length ? i : null)
        t.step('sign', `'${v[i - 1]}' sets the sign to ${sign > 0 ? '+' : '−'}. Only one sign is allowed.`, { sign })
      }
      while (i < v.length && v[i] >= '0' && v[i] <= '9') {
        const d = v[i].charCodeAt(0) - 48
        const before = val
        val = Math.min(CAP, val * 10 + d)
        a.ptr('i', i).role(i, 'active')
        t.step('digit', `'${v[i]}' − '0' = ${d}, so value = ${before} × 10 + ${d} = ${val}${val === CAP ? ' (capped: it already passed the int range)' : ''}.`, { digit: d, value: val })
        a.role(i, 'done')
        i++
      }
      if (i < v.length) {
        a.ptr('i', i).role(i, 'removed')
        t.step('stop', `'${vis(v[i])}' is not a digit: stop reading. The rest of the text is ignored.`, { i })
      } else {
        a.ptr('i', null)
        t.step('stop', 'The text ended.', {})
      }
      const r = Math.max(-CAP, Math.min(CAP - 1, sign * val))
      a.clear().ptr('i', null)
      t.step('end', `Result: ${r}${val === 0 && !v.some((c) => c >= '0' && c <= '9') ? ' (no digits were read)' : ''}. Each digit multiplies what came before by 10: that is what "place value" means.`, { result: r })
    }),
}

/* ───────────────────────── Reverse the words ───────────────────────── */

export const strReverseWords: Algorithm = {
  id: 'str-reverse-words',
  title: 'Reverse the order of the words',
  blurb: 'Split into words, then write them from last to first with one space between.',
  legend: { window: 'word', write: 'written', dim: 'space' },
  inputs: [{ name: 's', label: 'Line', type: 'string', default: ' sky is  blue' }],
  random: () => ({ s: ['the sky is', ' a b  cd', 'hello  world', 'one two  six'][rint(0, 3)] }),
  code: {
    pseudo: `
words ← split s on runs of spaces   // @start,split
for k ← last word down to first
  write words[k], then one space    // @write
// no spaces at the ends            @end`,
    cpp: `
stringstream ss(s); vector<string> w; string x;   // @start
while (ss >> x) w.push_back(x);            // @split
for (int k = w.size() - 1; k >= 0; k--)
    cout << w[k] << (k ? " " : "\\n");      // @write
                                           // @end`,
    java: `
String[] w = s.trim().split("\\\\s+");       // @start,split
StringBuilder out = new StringBuilder();
for (int k = w.length - 1; k >= 0; k--)
    out.append(w[k]).append(k > 0 ? " " : "");   // @write
return out.toString();                     // @end`,
    python: `
w = s.split()                              # @start,split
out = []
for k in range(len(w) - 1, -1, -1):
    out.append(w[k])                       # @write
return ' '.join(out)                       # @end`,
    js: `
const w = s.trim().split(/\\s+/);           // @start,split
const out = [];
for (let k = w.length - 1; k >= 0; k--)
  out.push(w[k]);                          // @write
return out.join(' ');                      // @end`,
    c: `
/* find each word's start and length */    // @start,split
for (int k = count - 1; k >= 0; k--)
    printf("%.*s%c", len[k], s + st[k], k ? ' ' : '\\n');   // @write
                                           // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 14)
      const words: { from: number; to: number }[] = []
      for (let i = 0; i < v.length; ) {
        if (v[i] === ' ') {
          i++
          continue
        }
        let j = i
        while (j < v.length && v[j] !== ' ') j++
        words.push({ from: i, to: j - 1 })
        i = j
      }
      if (!words.length) throw new Error('Type at least one word.')
      const a = t.array('s', v.map(vis), { label: 's', dense: true })
      v.forEach((c, k) => c === ' ' && a.role(k, 'dim'))
      t.step('start', 'Find the words first; how many spaces sit between them does not matter.', {})
      a.range(words.map((w, k) => ({ from: w.from, to: w.to, role: 'window' as const, label: `${k}` })))
      t.step('split', `${words.length} words: ${words.map((w) => `"${v.slice(w.from, w.to + 1).join('')}"`).join(', ')}.`, { words: words.length })
      const out = t.array('out', [], { label: 'answer', dense: true })
      for (let k = words.length - 1; k >= 0; k--) {
        const w = words[k]
        a.range([{ from: w.from, to: w.to, role: 'window', label: `word ${k}` }])
        out.clear()
        if (out.length) out.push('␣')
        for (let c = w.from; c <= w.to; c++) out.push(v[c])
        for (let c = 0; c < out.length; c++) out.role(c, 'done')
        out.role(out.length - 1, 'write')
        t.step('write', `Write word ${k}, "${v.slice(w.from, w.to + 1).join('')}"${k < words.length - 1 ? ', after a single space' : ''}.`, { word: k })
      }
      a.range([])
      out.clear()
      t.step('end', `"${words.map((w) => v.slice(w.from, w.to + 1).join('')).reverse().join(' ')}": one space between words and none at the ends. O(n) time.`, {})
    }),
}

/* ───────────────────────── Adding numbers written as strings ───────────────────────── */

export const strAdd: Algorithm = {
  id: 'str-add',
  title: 'Adding two numbers written as text',
  blurb: 'Line them up on the right and add column by column, carrying a 1 when a column reaches 10.',
  legend: { compare: 'this column', write: 'digit written' },
  inputs: [
    { name: 'a', label: 'Number a', type: 'string', default: '958' },
    { name: 'b', label: 'Number b', type: 'string', default: '67' },
  ],
  random: () => ({ a: String(rint(100, 9999)), b: String(rint(1, 999)) }),
  code: {
    pseudo: `
i, j ← last digits;  carry ← 0     // @start
while digits or carry remain
  sum ← a[i] + b[j] + carry        // @col
  write sum mod 10                 // @write
  carry ← sum div 10               // @carry
read the digits backwards          // @end`,
    cpp: `
int i = a.size() - 1, j = b.size() - 1, carry = 0;   // @start
while (i >= 0 || j >= 0 || carry) {
    int sum = carry + (i >= 0 ? a[i--] - '0' : 0) + (j >= 0 ? b[j--] - '0' : 0);   // @col
    out += char('0' + sum % 10);           // @write
    carry = sum / 10;                      // @carry
}
reverse(out.begin(), out.end());           // @end`,
    java: `
int i = a.length() - 1, j = b.length() - 1, carry = 0;   // @start
while (i >= 0 || j >= 0 || carry > 0) {
    int sum = carry + (i >= 0 ? a.charAt(i--) - '0' : 0) + (j >= 0 ? b.charAt(j--) - '0' : 0);   // @col
    out.append(sum % 10);                  // @write
    carry = sum / 10;                      // @carry
}
out.reverse();                             // @end`,
    python: `
i, j, carry = len(a) - 1, len(b) - 1, 0    # @start
while i >= 0 or j >= 0 or carry:
    s = carry + (int(a[i]) if i >= 0 else 0) + (int(b[j]) if j >= 0 else 0)   # @col
    out.append(s % 10); i -= 1; j -= 1     # @write
    carry = s // 10                        # @carry
out.reverse()                              # @end`,
    js: `
let i = a.length - 1, j = b.length - 1, carry = 0;   // @start
while (i >= 0 || j >= 0 || carry) {
  const sum = carry + (i >= 0 ? +a[i--] : 0) + (j >= 0 ? +b[j--] : 0);   // @col
  out.push(sum % 10);                      // @write
  carry = Math.floor(sum / 10);            // @carry
}
out.reverse();                             // @end`,
    c: `
int i = strlen(a) - 1, j = strlen(b) - 1, carry = 0, w = 0;   // @start
while (i >= 0 || j >= 0 || carry) {
    int sum = carry + (i >= 0 ? a[i--] - '0' : 0) + (j >= 0 ? b[j--] - '0' : 0);   // @col
    out[w++] = '0' + sum % 10;             // @write
    carry = sum / 10;                      // @carry
}
/* print out[] backwards */                // @end`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = charsOf(a, 5, 'digits')
      const B = charsOf(b, 5, 'digits')
      if (![...A, ...B].every((c) => c >= '0' && c <= '9')) throw new Error('Use digits 0–9 only.')
      const W = Math.max(A.length, B.length) + 1
      const pad = (x: string[]) => [...Array(W - x.length).fill(''), ...x]
      const g = t.grid('sum', [pad(A), pad(B), Array(W).fill(''), Array(W).fill('')], { label: 'column addition', rowLabels: ['a', 'b', 'carry', 'a + b'] })
      t.step('start', `Add ${A.join('')} + ${B.join('')} the school way: from the rightmost column, carrying into the next.`, { carry: 0 })
      let carry = 0
      let col = W - 1
      let i = A.length - 1
      let j = B.length - 1
      while (i >= 0 || j >= 0 || carry) {
        const da = i >= 0 ? +A[i] : 0
        const db = j >= 0 ? +B[j] : 0
        const sum = da + db + carry
        g.clear()
        g.role(0, col, 'compare')
        g.role(1, col, 'compare')
        t.step('col', `Column ${W - 1 - col}: ${da} + ${db}${carry ? ' + carry 1' : ''} = ${sum}.`, { sum })
        g.set(3, col, sum % 10)
        g.clear()
        g.role(3, col, 'write')
        t.step('write', `Write ${sum} mod 10 = ${sum % 10}.`, { digit: sum % 10 })
        carry = Math.floor(sum / 10)
        if (col > 0) g.set(2, col - 1, carry ? 1 : '')
        t.step('carry', carry ? `${sum} ≥ 10, so carry 1 into the next column.` : 'No carry.', { carry })
        i--
        j--
        col--
      }
      g.clear()
      const res = String(BigInt(A.join('')) + BigInt(B.join('')))
      t.step('end', `${A.join('')} + ${B.join('')} = ${res}. Each column is at most 9 + 9 + 1 = 19, so the carry is never more than 1. This works for numbers of any length.`, { result: res })
    }),
}

export const algorithms2: Algorithm[] = [strFreq, strAnagram, strFirstUnique, strTokenize, strAtoi, strReverseWords, strAdd]
