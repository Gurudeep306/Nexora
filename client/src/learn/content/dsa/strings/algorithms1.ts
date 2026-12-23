import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/* Strings — animations, part 1: characters, builders and palindromes. */

/** The characters of a text input, checked for length. */
export const charsOf = (s: unknown, max: number, what = 'text') => {
  const v = [...String(s ?? '')]
  if (!v.length) throw new Error(`Type some ${what}.`)
  if (v.length > max) throw new Error(`Keep it to ${max} characters or fewer.`)
  return v
}
/** A space is drawn as ␣ so it can be seen. */
export const vis = (c: string) => (c === ' ' ? '␣' : c)
export const rword = (n: number, alpha = 'abcdefghijklmnopqrstuvwxyz') => Array.from({ length: n }, () => alpha[rint(0, alpha.length - 1)]).join('')

const kindOf = (c: string) => {
  const x = c.charCodeAt(0)
  if (x >= 97 && x <= 122) return { kind: 'lowercase letter', idx: `index ${x} − 97 = ${x - 97} in the alphabet` }
  if (x >= 65 && x <= 90) return { kind: 'capital letter', idx: `index ${x} − 65 = ${x - 65} in the alphabet` }
  if (x >= 48 && x <= 57) return { kind: 'digit', idx: `value ${x} − 48 = ${x - 48}` }
  if (x === 32) return { kind: 'space', idx: 'not a letter or digit' }
  return { kind: 'symbol', idx: 'not a letter or digit' }
}

/* ───────────────────────── Characters are numbers ───────────────────────── */

export const strCodes: Algorithm = {
  id: 'str-codes',
  title: 'Every character is a number',
  blurb: 'A string is an array of small numbers. The number says which character it is, and its range says what kind.',
  legend: { active: 'reading', write: 'its code', found: 'decoded' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'Cab 9z!' }],
  random: () => ({ s: rword(2, 'ABCXYZ') + rword(2) + rword(1, '0123456789') + rword(1, '!?.') }),
  code: {
    pseudo: `
// a string is an array of codes     @start
for i ← 0 to n − 1
  c ← s[i]                          // @look
  code ← number of c (ASCII)        // @code
// 'a'…'z' = 97…122                 @end`,
    cpp: `
string s = "Cab 9z!";                      // @start
for (char c : s) {                         // @look
    int code = (unsigned char) c;          // @code
    if (c >= 'a' && c <= 'z') int i = c - 'a';
}                                          // @end`,
    java: `
String s = "Cab 9z!";                      // @start
for (char c : s.toCharArray()) {           // @look
    int code = c;                          // @code
    if (c >= 'a' && c <= 'z') { int i = c - 'a'; }
}                                          // @end`,
    python: `
s = "Cab 9z!"                              # @start
for c in s:                                # @look
    code = ord(c)                          # @code
    if 'a' <= c <= 'z': i = code - ord('a')
# chr(code) turns it back                  # @end`,
    js: `
const s = 'Cab 9z!';                       // @start
for (const c of s) {                       // @look
  const code = c.charCodeAt(0);            // @code
  if (c >= 'a' && c <= 'z') { const i = code - 97; }
}                                          // @end`,
    c: `
char s[] = "Cab 9z!";                      // @start
for (int i = 0; s[i]; i++) {               // @look
    int code = (unsigned char) s[i];       // @code
    if (s[i] >= 'a' && s[i] <= 'z') { int k = s[i] - 'a'; }
}                                          // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 8)
      const a = t.array('s', v.map(vis), { label: 's: characters', dense: true })
      const codes = t.array('code', v.map(() => '?'), { label: 'code of each', dense: true })
      t.step('start', `In memory, the text "${v.join('')}" is ${v.length} numbers in a row, one per character. Read them one by one.`, { n: v.length })
      for (let i = 0; i < v.length; i++) {
        const c = v[i]
        const x = c.charCodeAt(0)
        a.clear().ptr('i', i).role(i, 'active')
        codes.clear().ptr('i', i)
        t.step('look', `s[${i}] is '${vis(c)}'. Which number is stored here?`, { i, c: vis(c) })
        codes.set(i, x)
        codes.role(i, 'write')
        a.role(i, 'found')
        const k = kindOf(c)
        t.step('code', `'${vis(c)}' is stored as ${x}: a ${k.kind}, ${k.idx}.`, { i, code: x })
        a.role(i, 'done')
        codes.role(i, 'done')
      }
      a.clear().ptr('i', null)
      codes.clear().ptr('i', null)
      t.step('end', "Letters sit in two runs of 26: 'A'…'Z' is 65…90 and 'a'…'z' is 97…122, so c − 'a' turns a letter into 0…25. Digits '0'…'9' are 48…57, so c − '0' gives the digit.", {})
    }),
}

/* ───────────────────────── Caesar shift ───────────────────────── */

export const strCaesar: Algorithm = {
  id: 'str-caesar',
  title: 'Shifting letters with % 26',
  blurb: 'Turn a letter into 0…25, add k, wrap with % 26, turn it back.',
  legend: { active: 'reading', write: 'shifted' },
  inputs: [
    { name: 's', label: 'Lowercase word', type: 'string', default: 'zebra' },
    { name: 'k', label: 'Shift k', type: 'number', default: '3', min: 0, max: 1000 },
  ],
  random: () => ({ s: rword(rint(4, 7), 'uvwxyzabc'), k: String(rint(1, 30)) }),
  code: {
    pseudo: `
k ← k mod 26                    // @start
for each letter c
  x ← c − 'a'                   // @idx
  y ← (x + k) mod 26            // @shift
  write 'a' + y                 // @write
// z wraps round to a           @end`,
    cpp: `
k %= 26;                                   // @start
for (char &c : s) {
    int x = c - 'a';                       // @idx
    int y = (x + k) % 26;                  // @shift
    c = 'a' + y;                           // @write
}                                          // @end`,
    java: `
k %= 26;                                   // @start
for (int i = 0; i < s.length; i++) {
    int x = s[i] - 'a';                    // @idx
    int y = (x + k) % 26;                  // @shift
    s[i] = (char) ('a' + y);               // @write
}                                          // @end`,
    python: `
k %= 26                                    # @start
out = []
for c in s:
    x = ord(c) - ord('a')                  # @idx
    y = (x + k) % 26                       # @shift
    out.append(chr(ord('a') + y))          # @write
print(''.join(out))                        # @end`,
    js: `
k %= 26;                                   // @start
const out = [];
for (const c of s) {
  const x = c.charCodeAt(0) - 97;          // @idx
  const y = (x + k) % 26;                  // @shift
  out.push(String.fromCharCode(97 + y));   // @write
}                                          // @end`,
    c: `
k %= 26;                                   // @start
for (int i = 0; s[i]; i++) {
    int x = s[i] - 'a';                    // @idx
    int y = (x + k) % 26;                  // @shift
    s[i] = (char) ('a' + y);               // @write
}                                          // @end`,
  },
  run: ({ s, k }) =>
    trace((t) => {
      const v = charsOf(s, 8, 'letters')
      if (v.some((c) => c < 'a' || c > 'z')) throw new Error('Use lowercase letters a–z only.')
      const K = (k as number) % 26
      const a = t.array('s', v, { label: 'plain', dense: true })
      const out = t.array('out', v.map(() => ''), { label: 'shifted', dense: true })
      t.step('start', `Shift by k = ${k}. Shifting by 26 changes nothing, so only k mod 26 = ${K} matters.`, { k: k as number, 'k mod 26': K })
      for (let i = 0; i < v.length; i++) {
        const x = v[i].charCodeAt(0) - 97
        const y = (x + K) % 26
        a.clear().ptr('i', i).role(i, 'active')
        out.clear().ptr('i', i)
        t.step('idx', `'${v[i]}' − 'a' = ${x}: its place in the alphabet, counting from 0.`, { i, x })
        t.step('shift', `(${x} + ${K}) mod 26 = ${y}.${x + K >= 26 ? ` ${x} + ${K} = ${x + K} passed 25, so it wrapped round to the start.` : ''}`, { x, y })
        a.role(i, 'done')
        out.set(i, String.fromCharCode(97 + y))
        out.role(i, 'write')
        t.step('write', `'a' + ${y} = '${String.fromCharCode(97 + y)}'.`, { i, out: String.fromCharCode(97 + y) })
        out.role(i, 'done')
      }
      a.clear().ptr('i', null)
      out.clear().ptr('i', null)
      t.step('end', `"${v.join('')}" became "${out.values().join('')}". The mod keeps every result inside 0…25, which is why z wraps to a.`, {})
    }),
}

/* ───────────────────────── Builders: why + in a loop is slow ───────────────────────── */

export const strBuilder: Algorithm = {
  id: 'str-builder',
  title: 'Gluing strings: copy or append',
  blurb: 'An immutable string is copied in full by every +. A builder appends in place and only copies when it grows.',
  legend: { new: 'just added', write: 'copied' },
  inputs: [{ name: 'n', label: 'Pieces to glue', type: 'number', default: '8', min: 3, max: 10 }],
  random: () => ({ n: String(rint(5, 10)) }),
  code: {
    pseudo: `
s ← ""                        // @start
repeat n times
  s ← s + c   // copies all   @copy
b ← builder()
repeat n times
  b.append(c)  // in place    @append
  full? copy into 2× room     // @grow
// n² / 2 copies vs about 2n  @end`,
    cpp: `
string s;                                  // @start
for (int i = 0; i < n; i++)
    s = s + c;          // new string each time   @copy
string b;  b.reserve(n);
for (int i = 0; i < n; i++)
    b += c;             // appends in place       @append
// += doubles capacity when full              @grow,end`,
    java: `
String s = "";                             // @start
for (int i = 0; i < n; i++)
    s = s + c;          // copies s every time    @copy
StringBuilder b = new StringBuilder();
for (int i = 0; i < n; i++)
    b.append(c);        // amortised O(1)         @append
// grows by doubling when full                @grow,end`,
    python: `
s = ""                                     # @start
for _ in range(n):
    s = s + c           # may copy all of s    @copy
parts = []
for _ in range(n):
    parts.append(c)     # amortised O(1)       @append
b = ''.join(parts)      # one copy at the end  @grow,end`,
    js: `
let s = '';                                // @start
for (let i = 0; i < n; i++)
  s = s + c;            // engines may copy    @copy
const parts = [];
for (let i = 0; i < n; i++)
  parts.push(c);        // amortised O(1)      @append
const b = parts.join(''); // one copy          @grow,end`,
    c: `
char s[64] = "";                           // @start
for (int i = 0; i < n; i++)
    s = concat(s, c);   /* copies s */     // @copy
char *b = malloc(cap); int len = 0;
for (int i = 0; i < n; i++)
    b[len++] = c;       /* in place */     // @append
/* full: realloc to 2 * cap */             // @grow,end`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = n as number
      if (N < 3 || N > 10) throw new Error('Use 3 to 10 pieces.')
      const letters = 'abcdefghij'.slice(0, N).split('')
      const naive = t.meter('naive', 'characters copied by s = s + c')
      naive.role = 'done'
      const s = t.array('s', [], { label: 's (a new string each time)', dense: true })
      t.step('start', `Glue ${N} one-letter pieces together, first with s = s + c, then with a builder. Watch how many characters get copied.`, { n: N })
      let copied = 0
      for (let i = 0; i < N; i++) {
        copied += i + 1
        naive.add(i + 1)
        s.clear().push(letters[i])
        for (let j = 0; j < i; j++) s.role(j, 'done')
        s.role(i, 'new')
        t.step('copy', `Piece ${i + 1}: strings cannot change, so a new string of ${i + 1} characters is made and all ${i} old ones are copied into it, plus '${letters[i]}'. Copied so far: ${copied}.`, { piece: i + 1, copied })
      }
      s.clear()
      for (let j = 0; j < N; j++) s.role(j, 'done')
      const builder = t.meter('builder', 'characters copied by a builder')
      builder.role = 'best'
      const cap0 = 2
      const b = t.array('b', [], { label: 'builder buffer', dense: true, capacity: cap0 })
      let cap = cap0
      let bcopied = 0
      for (let i = 0; i < N; i++) {
        if (b.length === cap) {
          cap *= 2
          bcopied += b.length
          builder.add(b.length)
          b.capacity = cap
          b.clear()
          for (let j = 0; j < b.length; j++) b.role(j, 'done')
          t.step('grow', `The buffer is full, so it moves to a buffer twice as big (${cap} slots), copying its ${b.length} characters once. Builder copies so far: ${bcopied}.`, { capacity: cap, copied: bcopied })
        }
        b.clear()
        b.push(letters[i])
        bcopied += 1
        builder.add(1)
        for (let j = 0; j < b.length - 1; j++) b.role(j, 'done')
        b.role(b.length - 1, 'new')
        t.step('append', `append('${letters[i]}') writes into a free slot: 1 character. Builder copies so far: ${bcopied}.`, { length: b.length, capacity: cap, copied: bcopied })
      }
      b.clear()
      t.step('end', `For ${N} pieces: s = s + c copied ${copied} characters (about n²/2), the builder ${bcopied} (under 3n). At n = 10⁵ that is 5 billion against 300 thousand.`, { naive: copied, builder: bcopied })
    }),
}

/* ───────────────────────── Reverse in place ───────────────────────── */

export const strReverse: Algorithm = {
  id: 'str-reverse',
  title: 'Reverse with two pointers',
  blurb: 'Swap the two ends and walk inward until the pointers meet.',
  legend: { swap: 'swapping', done: 'in place' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'stressed' }],
  random: () => ({ s: rword(rint(5, 9)) }),
  code: {
    pseudo: `
i ← 0;  j ← n − 1             // @start
while i < j
  swap s[i], s[j]             // @swap
  i ← i + 1;  j ← j − 1       // @move
// meet: done                 @end`,
    cpp: `
int i = 0, j = (int) s.size() - 1;         // @start
while (i < j) {
    swap(s[i], s[j]);                      // @swap
    i++; j--;                              // @move
}                                          // @end`,
    java: `
char[] a = s.toCharArray();                // @start
for (int i = 0, j = a.length - 1; i < j; i++, j--) {   // @move
    char t = a[i]; a[i] = a[j]; a[j] = t;  // @swap
}
String r = new String(a);                  // @end`,
    python: `
a = list(s); i, j = 0, len(a) - 1          # @start
while i < j:
    a[i], a[j] = a[j], a[i]                # @swap
    i, j = i + 1, j - 1                    # @move
r = ''.join(a)                             # @end`,
    js: `
const a = [...s];                          // @start
for (let i = 0, j = a.length - 1; i < j; i++, j--) {   // @move
  [a[i], a[j]] = [a[j], a[i]];             // @swap
}
const r = a.join('');                      // @end`,
    c: `
int i = 0, j = (int) strlen(s) - 1;        // @start
while (i < j) {
    char t = s[i]; s[i] = s[j]; s[j] = t;  // @swap
    i++; j--;                              // @move
}                                          // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 10, 'letters')
      const a = t.array('s', v.map(vis), { label: 's as a character array', dense: true })
      let i = 0
      let j = v.length - 1
      a.ptr('i', i).ptr('j', j)
      t.step('start', `Strings in Java, Python and JavaScript cannot change, so copy "${v.join('')}" into a character array. i starts at the left end, j at the right.`, { i, j })
      let swaps = 0
      while (i < j) {
        a.clear().ptr('i', i).ptr('j', j)
        for (let k = 0; k < i; k++) a.role(k, 'done')
        for (let k = j + 1; k < v.length; k++) a.role(k, 'done')
        a.swap(i, j)
        a.role(i, 'swap')
        swaps++
        t.step('swap', `Swap s[${i}] and s[${j}]. Swap ${swaps}.`, { i, j, swaps })
        a.role(i, 'done').role(j, 'done')
        i++
        j--
        a.ptr('i', i).ptr('j', j)
        t.step('move', i < j ? `Both ends are in place. Move inward: i = ${i}, j = ${j}.` : i === j ? `i = j = ${i}: the middle character is its own mirror.` : 'The pointers have crossed.', { i, j })
      }
      a.clear().ptr('i', null).ptr('j', null)
      for (let k = 0; k < v.length; k++) a.role(k, 'done')
      t.step('end', `"${a.values().join('')}" after ${swaps} swaps: ⌊n/2⌋ for n = ${v.length}. O(n) time, no second array needed.`, { swaps })
    }),
}

/* ───────────────────────── Palindrome check ───────────────────────── */

export const strPalindrome: Algorithm = {
  id: 'str-palindrome',
  title: 'Palindrome: compare the mirror pairs',
  blurb: 'Two pointers from both ends; the first pair that differs ends it.',
  legend: { compare: 'mirror pair', done: 'matched', removed: 'mismatch' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'racecar' }],
  random: () => {
    const h = rword(rint(2, 4), 'abc')
    return { s: Math.random() < 0.6 ? h + [...h].reverse().join('').slice(rint(0, 1)) : rword(rint(4, 8), 'abc') }
  },
  code: {
    pseudo: `
i ← 0;  j ← n − 1            // @start
while i < j
  if s[i] ≠ s[j]             // @cmp
    return NO                // @miss
  i ← i + 1;  j ← j − 1      // @match
return YES                   // @yes,end`,
    cpp: `
int i = 0, j = (int) s.size() - 1;         // @start
while (i < j) {
    if (s[i] != s[j])                      // @cmp
        return false;                      // @miss
    i++; j--;                              // @match
}
return true;                               // @yes,end`,
    java: `
int i = 0, j = s.length() - 1;             // @start
while (i < j) {
    if (s.charAt(i) != s.charAt(j))        // @cmp
        return false;                      // @miss
    i++; j--;                              // @match
}
return true;                               // @yes,end`,
    python: `
i, j = 0, len(s) - 1                       # @start
while i < j:
    if s[i] != s[j]:                       # @cmp
        return False                       # @miss
    i, j = i + 1, j - 1                    # @match
return True                                # @yes,end`,
    js: `
let i = 0, j = s.length - 1;               // @start
while (i < j) {
  if (s[i] !== s[j])                       // @cmp
    return false;                          // @miss
  i++; j--;                                // @match
}
return true;                               // @yes,end`,
    c: `
int i = 0, j = (int) strlen(s) - 1;        // @start
while (i < j) {
    if (s[i] != s[j])                      // @cmp
        return 0;                          // @miss
    i++; j--;                              // @match
}
return 1;                                  // @yes,end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 10, 'letters')
      const a = t.array('s', v.map(vis), { label: 's', dense: true })
      let i = 0
      let j = v.length - 1
      a.ptr('i', i).ptr('j', j)
      t.step('start', `Is "${v.join('')}" the same backwards? Check the mirror pairs from the outside in.`, { i, j })
      while (i < j) {
        a.clear().ptr('i', i).ptr('j', j)
        for (let k = 0; k < i; k++) a.role(k, 'done').role(v.length - 1 - k, 'done')
        a.role(i, 'compare').role(j, 'compare')
        t.step('cmp', `Compare s[${i}] = '${vis(v[i])}' with its mirror s[${j}] = '${vis(v[j])}'.`, { i, j })
        if (v[i] !== v[j]) {
          a.role(i, 'removed').role(j, 'dim')
          t.step('miss', `'${vis(v[i])}' ≠ '${vis(v[j])}': not a palindrome. No need to look at the rest.`, { i, j })
          a.clear()
          t.step('end', `Answer: NO, found after ${i + 1} comparison${i ? 's' : ''}.`, {})
          return
        }
        a.role(i, 'done').role(j, 'done')
        t.step('match', `They match. Step inward.`, { i: i + 1, j: j - 1 })
        i++
        j--
      }
      a.clear().ptr('i', null).ptr('j', null)
      for (let k = 0; k < v.length; k++) a.role(k, 'done')
      t.step('yes', `The pointers met${i === j ? ` at the middle character '${vis(v[i])}', which has no partner` : ''}. Every pair matched: a palindrome.`, {})
    }),
}

/* ───────────────────────── Palindrome, skipping the rest ───────────────────────── */

const alnum = (c: string) => /[A-Za-z0-9]/.test(c)

export const strValidPalindrome: Algorithm = {
  id: 'str-valid-palindrome',
  title: 'Palindrome, skipping spaces and marks',
  blurb: 'The same two pointers, but each one first steps over anything that is not a letter or digit.',
  legend: { compare: 'compared', dim: 'skipped', done: 'matched', removed: 'mismatch' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'Ma, dam!' }],
  random: () => ({ s: ['No on', 'Ma, dam', 'Ab, c ba', 'Top, spot!', 'Was it?'][rint(0, 4)] }),
  code: {
    pseudo: `
i ← 0;  j ← n − 1              // @start
while i < j
  skip non-letters at i and j  // @skip
  if lower(s[i]) ≠ lower(s[j]) // @cmp
    return NO                  // @miss
  i ← i + 1;  j ← j − 1        // @match
return YES                     // @yes,end`,
    cpp: `
int i = 0, j = (int) s.size() - 1;         // @start
while (i < j) {
    while (i < j && !isalnum(s[i])) i++;   // @skip
    while (i < j && !isalnum(s[j])) j--;
    if (tolower(s[i]) != tolower(s[j]))    // @cmp
        return false;                      // @miss
    i++; j--;                              // @match
}
return true;                               // @yes,end`,
    java: `
int i = 0, j = s.length() - 1;             // @start
while (i < j) {
    while (i < j && !Character.isLetterOrDigit(s.charAt(i))) i++;  // @skip
    while (i < j && !Character.isLetterOrDigit(s.charAt(j))) j--;
    if (Character.toLowerCase(s.charAt(i)) != Character.toLowerCase(s.charAt(j)))  // @cmp
        return false;                      // @miss
    i++; j--;                              // @match
}
return true;                               // @yes,end`,
    python: `
i, j = 0, len(s) - 1                       # @start
while i < j:
    while i < j and not s[i].isalnum(): i += 1   # @skip
    while i < j and not s[j].isalnum(): j -= 1
    if s[i].lower() != s[j].lower():       # @cmp
        return False                       # @miss
    i, j = i + 1, j - 1                    # @match
return True                                # @yes,end`,
    js: `
let i = 0, j = s.length - 1;               // @start
while (i < j) {
  while (i < j && !/[a-z0-9]/i.test(s[i])) i++;   // @skip
  while (i < j && !/[a-z0-9]/i.test(s[j])) j--;
  if (s[i].toLowerCase() !== s[j].toLowerCase())   // @cmp
    return false;                          // @miss
  i++; j--;                                // @match
}
return true;                               // @yes,end`,
    c: `
int i = 0, j = (int) strlen(s) - 1;        // @start
while (i < j) {
    while (i < j && !isalnum(s[i])) i++;   // @skip
    while (i < j && !isalnum(s[j])) j--;
    if (tolower(s[i]) != tolower(s[j]))    // @cmp
        return 0;                          // @miss
    i++; j--;                              // @match
}
return 1;                                  // @yes,end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 10)
      const a = t.array('s', v.map(vis), { label: 's', dense: true })
      let i = 0
      let j = v.length - 1
      const paint = () => {
        a.clear().ptr('i', i).ptr('j', j)
        v.forEach((c, k) => {
          if (!alnum(c)) a.role(k, 'dim')
          else if (k < i || k > j) a.role(k, 'done')
        })
      }
      paint()
      t.step('start', `Only letters and digits count, and case does not. Pointers start at both ends.`, { i, j })
      while (i < j) {
        if (!alnum(v[i]) || !alnum(v[j])) {
          const from = [i, j]
          while (i < j && !alnum(v[i])) i++
          while (i < j && !alnum(v[j])) j--
          paint()
          t.step('skip', `Step over ${[from[0] !== i ? `'${vis(v[from[0]])}'` : '', from[1] !== j ? `'${vis(v[from[1]])}'` : ''].filter(Boolean).join(' and ')}: not a letter or digit. Now i = ${i}, j = ${j}.`, { i, j })
          if (i >= j) break
        }
        paint()
        a.role(i, 'compare').role(j, 'compare')
        t.step('cmp', `Compare '${v[i]}' and '${v[j]}' in lowercase: '${v[i].toLowerCase()}' and '${v[j].toLowerCase()}'.`, { i, j })
        if (v[i].toLowerCase() !== v[j].toLowerCase()) {
          a.role(i, 'removed').role(j, 'dim')
          t.step('miss', 'They differ: not a palindrome.', {})
          t.step('end', 'Answer: NO.', {})
          return
        }
        a.role(i, 'done').role(j, 'done')
        t.step('match', 'Same letter. Step inward.', { i: i + 1, j: j - 1 })
        i++
        j--
      }
      a.clear().ptr('i', null).ptr('j', null)
      v.forEach((c, k) => a.role(k, alnum(c) ? 'done' : 'dim'))
      t.step('yes', `Every pair of letters matched: "${v.filter(alnum).join('').toLowerCase()}" reads the same both ways. No cleaned copy was built: O(1) extra space.`, {})
    }),
}

/* ───────────────────────── Longest palindrome: expand around centres ───────────────────────── */

export const strExpandCenter: Algorithm = {
  id: 'str-expand-center',
  title: 'Longest palindrome: grow from every centre',
  blurb: 'Each palindrome has a centre: a letter or a gap. Grow outward from all 2n − 1 centres and keep the longest.',
  legend: { window: 'growing palindrome', best: 'longest so far', active: 'centre' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'babbad' }],
  random: () => ({ s: rword(rint(5, 8), 'ab') }),
  code: {
    pseudo: `
best ← s[0]                          // @start
for each centre (letter or gap)      // @centre
  while ends match: grow outward     // @grow
  stop at a mismatch or an edge      // @stop
  longer than best? keep it          // @best
return best                          // @end`,
    cpp: `
int bl = 0, blen = 1;                      // @start
for (int c = 0; c < n; c++)
  for (int e = 0; e < 2; e++) {            // @centre
    int lo = c, hi = c + e;
    while (lo >= 0 && hi < n && s[lo] == s[hi]) lo--, hi++;  // @grow
    int len = hi - lo - 1;                 // @stop
    if (len > blen) bl = lo + 1, blen = len;  // @best
  }
return s.substr(bl, blen);                 // @end`,
    java: `
int bl = 0, blen = 1;                      // @start
for (int c = 0; c < n; c++)
  for (int e = 0; e < 2; e++) {            // @centre
    int lo = c, hi = c + e;
    while (lo >= 0 && hi < n && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }  // @grow
    int len = hi - lo - 1;                 // @stop
    if (len > blen) { bl = lo + 1; blen = len; }  // @best
  }
return s.substring(bl, bl + blen);         // @end`,
    python: `
bl, blen = 0, 1                            # @start
for c in range(n):
    for lo, hi in ((c, c), (c, c + 1)):    # @centre
        while lo >= 0 and hi < n and s[lo] == s[hi]:
            lo, hi = lo - 1, hi + 1        # @grow
        length = hi - lo - 1               # @stop
        if length > blen:
            bl, blen = lo + 1, length      # @best
return s[bl:bl + blen]                     # @end`,
    js: `
let bl = 0, blen = 1;                      // @start
for (let c = 0; c < n; c++)
  for (let e = 0; e < 2; e++) {            // @centre
    let lo = c, hi = c + e;
    while (lo >= 0 && hi < n && s[lo] === s[hi]) { lo--; hi++; }  // @grow
    const len = hi - lo - 1;               // @stop
    if (len > blen) { bl = lo + 1; blen = len; }  // @best
  }
return s.slice(bl, bl + blen);             // @end`,
    c: `
int bl = 0, blen = 1;                      // @start
for (int c = 0; c < n; c++)
  for (int e = 0; e < 2; e++) {            // @centre
    int lo = c, hi = c + e;
    while (lo >= 0 && hi < n && s[lo] == s[hi]) { lo--; hi++; }  // @grow
    int len = hi - lo - 1;                 // @stop
    if (len > blen) { bl = lo + 1; blen = len; }  // @best
  }
/* answer: s[bl .. bl + blen - 1] */       // @end`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 9, 'letters')
      const n = v.length
      const a = t.array('s', v.map(vis), { label: 's', dense: true })
      let bl = 0
      let blen = 1
      const showBest = () => a.range([{ from: bl, to: bl + blen - 1, role: 'best', label: 'best' }])
      showBest()
      t.step('start', `Every single letter is a palindrome, so the best starts as "${v[0]}". Now try every centre: each letter, and each gap between two letters.`, { best: blen })
      for (let c = 0; c < n; c++) {
        for (let e = 0; e < 2; e++) {
          if (e === 1 && c + 1 >= n) continue
          let lo = c
          let hi = c + e
          a.clear().ptr('lo', null).ptr('hi', null)
          showBest()
          if (e === 0) a.role(c, 'active')
          t.step('centre', e === 0 ? `Centre on the letter s[${c}] = '${v[c]}' (odd lengths).` : `Centre on the gap between s[${c}] and s[${c + 1}] (even lengths).`, { centre: e === 0 ? `${c}` : `${c}|${c + 1}` })
          let grew = false
          while (lo >= 0 && hi < n && v[lo] === v[hi]) {
            lo--
            hi++
            grew = true
          }
          const len = hi - lo - 1
          if (grew) {
            a.clear().ptr('lo', lo >= 0 ? lo : null).ptr('hi', hi < n ? hi : null)
            a.range([{ from: lo + 1, to: hi - 1, role: 'window', label: `"${v.slice(lo + 1, hi).join('')}"` }])
            t.step('grow', `Ends keep matching, so it grows to "${v.slice(lo + 1, hi).join('')}", length ${len}.`, { length: len })
          }
          t.step('stop', lo < 0 || hi >= n ? `It reached the edge of the string. Length ${len}.` : `s[${lo}] = '${v[lo]}' and s[${hi}] = '${v[hi]}' differ, so it stops. Length ${len}.`, { length: len })
          if (len > blen) {
            bl = lo + 1
            blen = len
            a.clear()
            showBest()
            t.step('best', `${len} beats the best so far: the new best is "${v.slice(bl, bl + blen).join('')}".`, { best: blen })
          }
        }
      }
      a.clear().ptr('lo', null).ptr('hi', null)
      showBest()
      t.step('end', `Longest palindrome: "${v.slice(bl, bl + blen).join('')}" (length ${blen}). 2n − 1 = ${2 * n - 1} centres, each growing at most n/2 steps: O(n²) time, O(1) space.`, { best: blen })
    }),
}

export const algorithms1: Algorithm[] = [strCodes, strCaesar, strBuilder, strReverse, strPalindrome, strValidPalindrome, strExpandCenter]
