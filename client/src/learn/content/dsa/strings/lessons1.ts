import type { Page } from '../../../types'

/* Strings, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 1–4. */

/* ───────────────────────── 1. Characters, ASCII and Unicode ───────────────────────── */

export const characters: Page = {
  id: 'characters',
  title: 'Characters, ASCII and Unicode',
  summary: 'A string is an array of small numbers. Knowing the numbers turns letters into indices and digits into values.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'A computer stores only numbers. So when you type `Cab`, what is actually in memory? Three numbers. Learn which numbers, and many string tricks become simple arithmetic.',
    },
    {
      t: 'viz',
      algo: 'str-codes',
      caption: 'Each character is read as its code. Watch where letters and digits fall.',
      ask: [{ at: 'look', nth: 3, q: 'str-q-ask-code' }],
    },
    {
      t: 'md',
      md: "**ASCII** gives every English character a code from 0 to 127. Letters come in two runs of 26 in order: `'A'…'Z'` is 65…90 and `'a'…'z'` is 97…122. Digits `'0'…'9'` are 48…57. So `c − 'a'` turns a lowercase letter into 0…25, a perfect array index, and `c − '0'` turns a digit character into its value.",
    },
    {
      t: 'idea',
      md: "**Characters are numbers: subtract `'a'` to get an index, `'0'` to get a digit.**",
      points: ["Capital and small letters are 32 apart", 'Wrap around the alphabet with `% 26`', 'Outside ASCII, one character can take several bytes'],
    },
    {
      t: 'code',
      title: 'Codes, indices and digit values',
      code: {
        cpp: `char c = 'k';
int code = c;                 // 107
int idx = c - 'a';            // 10
int digit = '7' - '0';        // 7
char up = c - 'a' + 'A';      // 'K'
char back = 'a' + 3;          // 'd'`,
        java: `char c = 'k';
int code = c;                 // 107
int idx = c - 'a';            // 10
int digit = '7' - '0';        // 7
char up = (char) (c - 'a' + 'A');   // 'K'
char back = (char) ('a' + 3);       // 'd'`,
        python: `c = 'k'
code = ord(c)                 # 107
idx = ord(c) - ord('a')       # 10
digit = ord('7') - ord('0')   # 7  (or int('7'))
up = chr(ord(c) - 32)         # 'K'  (or c.upper())
back = chr(ord('a') + 3)      # 'd'`,
        js: `const c = 'k';
const code = c.charCodeAt(0);       // 107
const idx = code - 97;              // 10
const digit = '7'.charCodeAt(0) - 48;   // 7
const up = String.fromCharCode(code - 32);  // 'K'
const back = String.fromCharCode(97 + 3);   // 'd'`,
        c: `char c = 'k';
int code = c;                 /* 107 */
int idx = c - 'a';            /* 10 */
int digit = '7' - '0';        /* 7 */
char up = c - 'a' + 'A';      /* 'K' */
char back = 'a' + 3;          /* 'd' */`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-ch-index', 'str-q-ch-digit', 'str-q-ch-case', 'str-q-ch-caesar', 'str-q-ch-column'] },
    {
      t: 'deeper',
      title: 'Shifting letters with % 26',
      blocks: [
        { t: 'md', md: 'A Caesar shift moves every letter k places forward. Turn the letter into 0…25, add k, take `% 26` so z wraps to a, and turn it back. Reduce k first (`k % 26`): shifting by 26 changes nothing, and a huge k would overflow a `char`.' },
        { t: 'viz', algo: 'str-caesar', caption: 'Index, shift, wrap, write.' },
      ],
    },
    {
      t: 'deeper',
      title: 'Unicode and UTF-8: when one character is not one byte',
      blocks: [
        { t: 'md', md: 'ASCII covers only 128 characters. **Unicode** numbers every character of every script (code points up to about 1.1 million): `é` is 233, `न` is 2344, an emoji is above 100,000. **UTF-8** stores a code point in 1 to 4 bytes; ASCII text is unchanged, so old files still read correctly.' },
        { t: 'md', md: 'So "length" can mean three things: bytes (C `strlen`, UTF-8 bytes), code units (Java and JavaScript count UTF-16 units, so an emoji has length 2) or code points (Python `len`). Coding problems almost always use plain ASCII, which is why `c − \'a\'` works there. For real text, use the library functions (`Character.isLetter`, `str.isalpha`) rather than ranges.' },
        { t: 'callout', kind: 'pitfall', title: 'Signed char in C', md: 'In C and C++, `char` may be signed, so bytes above 127 become negative. Cast to `unsigned char` before using a character as an array index or passing it to `isalpha`.' },
      ],
    },
  ],
}

/* ───────────────────────── 2. Immutability and builders ───────────────────────── */

export const builders: Page = {
  id: 'builders',
  title: 'Immutability and builders',
  summary: 'Why s = s + c in a loop is O(n²), and how a builder or a join makes it O(n).',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'You write a loop that adds one letter at a time to a string. It works on 10 letters. On 100,000 letters it takes minutes. Nothing in the code looks slow. What happened?',
    },
    {
      t: 'viz',
      algo: 'str-builder',
      caption: 'Top: a new string for every +. Bottom: a builder that appends in place.',
      ask: [{ at: 'copy', nth: 4, q: 'str-q-ask-copies' }],
    },
    {
      t: 'md',
      md: 'In Java, Python and JavaScript a string is **immutable**: it can never change. `s = s + c` builds a brand-new string and copies all of `s` into it. Do that n times and you copy 1 + 2 + … + n ≈ n²/2 characters. A **builder** (`StringBuilder`, a C++ `string` with `+=`, a Python list joined at the end) keeps spare room and appends in place, copying only when it doubles.',
    },
    {
      t: 'idea',
      md: '**Never grow a string with + in a loop: append to a builder, or collect pieces and join once.**',
      points: ['Immutable: every "change" makes a new string', 'A builder appends in amortised O(1)', 'To edit in place, copy into a character array first'],
    },
    {
      t: 'code',
      title: 'Building a string in O(n)',
      code: {
        cpp: `string out;
out.reserve(n);              // optional: room up front
for (int i = 0; i < n; i++)
    out += char('a' + i % 26);   // std::string is mutable`,
        java: `StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++)
    sb.append((char) ('a' + i % 26));
String out = sb.toString();`,
        python: `parts = []
for i in range(n):
    parts.append(chr(ord('a') + i % 26))
out = ''.join(parts)          # one copy at the end`,
        js: `const parts = [];
for (let i = 0; i < n; i++)
  parts.push(String.fromCharCode(97 + (i % 26)));
const out = parts.join('');`,
        c: `char *out = malloc(n + 1);    /* room for n + '\\0' */
for (int i = 0; i < n; i++)
    out[i] = 'a' + i % 26;
out[n] = '\\0';`,
      },
    },
    {
      t: 'complexity',
      title: 'Cost of building a string of n characters',
      rows: [
        { op: '`s = s + c`, n times (immutable)', time: 'O(n²)', space: 'O(n)' },
        { op: 'Builder append, n times', time: 'O(n)', space: 'O(n)', note: 'amortised O(1) each' },
        { op: 'Collect pieces, then join', time: 'O(n)', space: 'O(n)' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-bd-immutable', 'str-q-bd-cost', 'str-q-bd-python', 'str-q-bd-urlify', 'str-q-bd-doubling'] },
    {
      t: 'deeper',
      title: 'Editing in place: reverse with two pointers',
      blocks: [
        { t: 'md', md: 'To change characters, copy the string into a character array (`toCharArray()` in Java, `list(s)` in Python, `[...s]` in JavaScript), edit the array, and turn it back into a string once. C and C++ strings can be edited directly. Reversing is the classic example: swap the ends and walk inward.' },
        { t: 'viz', algo: 'str-reverse', caption: '⌊n/2⌋ swaps, no second array.' },
        { t: 'check', ids: ['str-q-bd-swaps'] },
      ],
    },
    {
      t: 'deeper',
      title: 'Why are strings immutable at all?',
      blocks: [
        { t: 'md', md: 'Immutable strings can be shared safely: two variables, two threads or a hash map key can all point at the same text, and nobody can change it under the others. A string used as a key keeps its hash forever, and the language can reuse one copy of each literal. The price is the copying you just saw, which builders exist to avoid.' },
      ],
    },
  ],
}

/* ───────────────────────── 3. Palindromes ───────────────────────── */

export const palindromes: Page = {
  id: 'palindromes',
  title: 'Palindromes',
  summary: 'Check a palindrome with two pointers from both ends, and find the longest one by growing from every centre.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: '`racecar`, `madam`, `noon`: words that read the same both ways. Checking one is easy by eye. How does a program do it without making a reversed copy?',
    },
    {
      t: 'viz',
      algo: 'str-palindrome',
      caption: 'Compare mirror pairs from the outside in. The first mismatch ends it.',
      ask: [{ at: 'cmp', q: 'str-q-ask-pal-cmps' }],
    },
    {
      t: 'md',
      md: 'Put `i` at the start and `j` at the end. While `i < j`, compare `s[i]` with `s[j]`: if they differ, it is not a palindrome; if they match, move both inward. At most n/2 comparisons, O(1) extra space. To ignore case and punctuation, let each pointer first skip anything that is not a letter or digit.',
    },
    {
      t: 'idea',
      md: '**Palindromes are about mirror pairs: two pointers check them, and growing from a centre finds them.**',
      points: ['Check: O(n) time, O(1) space', 'Longest: try all 2n − 1 centres, O(n²)', 'Centres include the gaps, for even lengths'],
    },
    {
      t: 'viz',
      algo: 'str-expand-center',
      caption: 'Longest palindrome: grow outward from every letter and every gap.',
    },
    {
      t: 'code',
      title: 'Check, and longest by expanding',
      code: {
        cpp: `bool isPal(const string &s) {
    for (int i = 0, j = (int) s.size() - 1; i < j; i++, j--)
        if (s[i] != s[j]) return false;
    return true;
}
string longest(const string &s) {
    int n = s.size(), bl = 0, blen = 1;
    for (int c = 0; c < n; c++)
        for (int e = 0; e < 2; e++) {
            int lo = c, hi = c + e;
            while (lo >= 0 && hi < n && s[lo] == s[hi]) lo--, hi++;
            if (hi - lo - 1 > blen) bl = lo + 1, blen = hi - lo - 1;
        }
    return s.substr(bl, blen);
}`,
        java: `static boolean isPal(String s) {
    for (int i = 0, j = s.length() - 1; i < j; i++, j--)
        if (s.charAt(i) != s.charAt(j)) return false;
    return true;
}
static String longest(String s) {
    int n = s.length(), bl = 0, blen = 1;
    for (int c = 0; c < n; c++)
        for (int e = 0; e < 2; e++) {
            int lo = c, hi = c + e;
            while (lo >= 0 && hi < n && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }
            if (hi - lo - 1 > blen) { bl = lo + 1; blen = hi - lo - 1; }
        }
    return s.substring(bl, bl + blen);
}`,
        python: `def is_pal(s):
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i, j = i + 1, j - 1
    return True

def longest(s):
    n, bl, blen = len(s), 0, 1
    for c in range(n):
        for lo, hi in ((c, c), (c, c + 1)):
            while lo >= 0 and hi < n and s[lo] == s[hi]:
                lo, hi = lo - 1, hi + 1
            if hi - lo - 1 > blen:
                bl, blen = lo + 1, hi - lo - 1
    return s[bl:bl + blen]`,
        js: `function isPal(s) {
  for (let i = 0, j = s.length - 1; i < j; i++, j--)
    if (s[i] !== s[j]) return false;
  return true;
}
function longest(s) {
  const n = s.length;
  let bl = 0, blen = 1;
  for (let c = 0; c < n; c++)
    for (let e = 0; e < 2; e++) {
      let lo = c, hi = c + e;
      while (lo >= 0 && hi < n && s[lo] === s[hi]) { lo--; hi++; }
      if (hi - lo - 1 > blen) { bl = lo + 1; blen = hi - lo - 1; }
    }
  return s.slice(bl, bl + blen);
}`,
        c: `int is_pal(const char *s) {
    for (int i = 0, j = (int) strlen(s) - 1; i < j; i++, j--)
        if (s[i] != s[j]) return 0;
    return 1;
}
/* longest: start index *bl and length *blen */
void longest(const char *s, int *bl, int *blen) {
    int n = (int) strlen(s);
    *bl = 0; *blen = 1;
    for (int c = 0; c < n; c++)
        for (int e = 0; e < 2; e++) {
            int lo = c, hi = c + e;
            while (lo >= 0 && hi < n && s[lo] == s[hi]) { lo--; hi++; }
            if (hi - lo - 1 > *blen) { *bl = lo + 1; *blen = hi - lo - 1; }
        }
}`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-pal-count', 'str-q-pal-centres', 'str-q-pal-longest', 'str-q-pal-changes', 'str-q-pal-onedel'] },
    {
      t: 'deeper',
      title: 'Ignoring case, spaces and punctuation',
      blocks: [
        { t: 'md', md: 'For sentences like "A man, a plan, a canal: Panama", each pointer first skips characters that are not letters or digits, and letters are compared in lowercase. Keep `i < j` inside the skipping loops, or a line with no letters runs off the ends. No cleaned copy is built, so the space stays O(1).' },
        { t: 'viz', algo: 'str-valid-palindrome', caption: 'Skip, compare, step inward.' },
        { t: 'check', ids: ['str-q-pal-valid'] },
      ],
    },
    {
      t: 'deeper',
      title: 'Why growing from centres finds every palindrome',
      blocks: [
        { t: 'md', md: 'Every palindrome `s[l..r]` has a centre: the middle letter when its length is odd, the gap between the two middle letters when it is even. Growing from that centre succeeds at every step up to `l..r`, because each pair inside it matches. So trying all 2n − 1 centres meets every palindrome, the longest included. Counting the successful steps instead of keeping the longest counts all palindromic substrings with the same loops.' },
        { t: 'md', md: 'Checking every substring separately costs O(n³). Expanding is O(n²) in the worst case (`aaaa…a`). Manacher\'s algorithm reuses the mirror image of earlier palindromes and finishes in O(n); it is in the String algorithms chapter.' },
      ],
    },
  ],
}

/* ───────────────────────── 4. Frequency and anagrams ───────────────────────── */

export const frequency: Page = {
  id: 'frequency',
  title: 'Frequency and anagrams',
  summary: 'Count letters with 26 counters. Anagrams, the first unique letter and ransom notes all become counting.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '`listen` and `silent` use the same letters. So do `dusty` and `study`. Sorting both words would tell you, but there is a faster way that needs only 26 small boxes.',
    },
    {
      t: 'viz',
      algo: 'str-freq',
      caption: 'Each letter adds 1 to its own counter, cnt[c − \'a\'].',
      ask: [{ at: 'count', nth: 3, q: 'str-q-ask-freq' }],
    },
    {
      t: 'md',
      md: "Make an array `cnt` of 26 zeros and walk the string once: `cnt[c − 'a']++`. Now you know how often every letter appears, in O(n) time and constant space. Two words are **anagrams** when their counts are equal: add 1 for each letter of one word, take away 1 for the other, and check that every counter is back at 0.",
    },
    {
      t: 'idea',
      md: '**When order does not matter, count: 26 counters replace sorting and searching.**',
      points: ["`cnt[c − 'a']` is a hash map with no hashing", 'Need a position? Count first, then scan again', 'Other alphabets: an array of 128, or a hash map'],
    },
    {
      t: 'viz',
      algo: 'str-anagram',
      caption: 'One row of counters: up for a, down for b.',
    },
    {
      t: 'code',
      title: 'Anagram check with one counter array',
      code: {
        cpp: `bool anagram(const string &a, const string &b) {
    int cnt[26] = {0};
    for (char c : a) cnt[c - 'a']++;
    for (char c : b) cnt[c - 'a']--;
    for (int k = 0; k < 26; k++) if (cnt[k]) return false;
    return true;
}`,
        java: `static boolean anagram(String a, String b) {
    int[] cnt = new int[26];
    for (char c : a.toCharArray()) cnt[c - 'a']++;
    for (char c : b.toCharArray()) cnt[c - 'a']--;
    for (int x : cnt) if (x != 0) return false;
    return true;
}`,
        python: `def anagram(a, b):
    cnt = [0] * 26
    for c in a: cnt[ord(c) - 97] += 1
    for c in b: cnt[ord(c) - 97] -= 1
    return all(x == 0 for x in cnt)
    # or: collections.Counter(a) == Counter(b)`,
        js: `function anagram(a, b) {
  const cnt = new Array(26).fill(0);
  for (const c of a) cnt[c.charCodeAt(0) - 97]++;
  for (const c of b) cnt[c.charCodeAt(0) - 97]--;
  return cnt.every((x) => x === 0);
}`,
        c: `int anagram(const char *a, const char *b) {
    int cnt[26] = {0};
    for (int i = 0; a[i]; i++) cnt[a[i] - 'a']++;
    for (int i = 0; b[i]; i++) cnt[b[i] - 'a']--;
    for (int k = 0; k < 26; k++) if (cnt[k]) return 0;
    return 1;
}`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-fr-anagram', 'str-q-fr-first-unique', 'str-q-fr-deletions', 'str-q-fr-space', 'str-q-fr-ransom'] },
    {
      t: 'deeper',
      title: 'First unique character: two passes',
      blocks: [
        { t: 'md', md: 'You cannot know that a letter is unique until you have seen the whole string. So count everything in pass 1, then walk again in pass 2 and stop at the first position whose count is 1. Two passes of n steps is still O(n); comparing each letter with all others would be O(n²).' },
        { t: 'viz', algo: 'str-first-unique', caption: 'Count, then scan for the first count of 1.' },
      ],
    },
    {
      t: 'deeper',
      title: 'Grouping anagrams with a key',
      blocks: [
        { t: 'md', md: 'To put many words into anagram groups, give each word a key that all its anagrams share: its letters sorted (`tea` → `aet`), or its 26 counts written out. Words with the same key go in the same bucket of a hash map. With n words of length L, sorted keys cost O(n · L log L) and count keys O(n · L).' },
        { t: 'check', ids: ['str-q-fr-key'] },
      ],
    },
  ],
}
