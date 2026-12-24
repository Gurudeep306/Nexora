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
      md: 'You type your name, and the phone shows it, sorts it and sends it to a friend with a different phone. Yet inside both phones there are only **numbers**. How can a number be the letter C?',
    },
    {
      t: 'why',
      title: 'Why text works this way',
      problem: 'A computer stores numbers and nothing else. People want to store names, messages and addresses.',
      first: 'Let every maker choose their own number for each letter.',
      hurts: 'Then your "Hello" arrives as "#q&&" on a phone from another maker. Early computers really had this trouble.',
      idea: 'Everybody agrees on **one table**: this number means this letter. And if the letters stand in order in the table, simple arithmetic can work with them.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Character', md: 'One letter, digit, space or sign.' },
        { term: 'Code', md: 'The number that stands for a character. Capital A is 65.' },
        { term: 'String', md: 'Characters in a row: an array of codes.' },
        { term: 'ASCII', md: 'The old agreed table with 128 codes for English letters, digits and signs.' },
        { term: 'Unicode', md: 'The large table of today, with the letters of nearly all languages, from அ and अ to emoji.' },
      ],
    },
    { t: 'viz', algo: 'str-two-phones', caption: 'Set the second number to 1: every number arrives, and the message is still wrong.' },
    {
      t: 'think',
      items: [
        { ask: 'The memory holds numbers only. How can it hold a C?', md: 'It can’t. But it can hold 67, if everybody agrees that 67 means C.' },
        { ask: 'In which order should the letters get their numbers?', md: 'In alphabetical order, one after the other. Then "is it a small letter?" becomes a question about a range: 97 to 122.' },
        { ask: 'What can I do with letters now that I could not before?', md: `**Calculate.** c − 'a' tells how far c is from a. So b gives 1, and z gives 25.` },
        { ask: 'What is that number good for?', md: 'It runs from 0 to 25, so it can be an **index** into an array with 26 boxes. This one trick returns in nearly every string problem.' },
      ],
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
      t: 'steps',
      title: 'By hand: the word Cab',
      items: [
        { title: 'Look up the codes', md: '`C` is 67, `a` is 97, `b` is 98. That is what lies in memory.' },
        { title: 'Which letter of the alphabet is b?', md: `98 − 97 = 1, counted from 0. That is \`c − 'a'\`.` },
        { title: 'Make C small', md: 'Small letters stand 32 after the capitals: 67 + 32 = 99, which is `c`.' },
        { title: 'Read the digit 7', md: `\`'7'\` has code 55 and \`'0'\` has 48. So 55 − 48 = 7, the real value.` },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Three on',
          ask: 'Move the letter y three places on, round the end of the alphabet.',
          work: ['y − a = 24.', '24 + 3 = 27, and 27 mod 26 = 1.', 'Place 1 is b.'],
          answer: 'b',
        },
        {
          title: 'Digits',
          ask: 'The characters `4` and `2` stand next to each other. How do you get the number 42?',
          work: ['`4` − `0` = 52 − 48 = 4, and `2` − `0` = 2.', '4 · 10 + 2.'],
          answer: '42; adding the codes would give 102',
        },
        {
          title: 'Which kind?',
          ask: 'A character has code 75. Is it a digit, a capital or a small letter?',
          work: ['Digits are 48 to 57, capitals 65 to 90.', '75 − 65 = 10, counted from A = 0.'],
          answer: 'the capital K',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Messages between phones', md: 'Both sides use Unicode, so Hindi, Tamil and English all arrive as they were sent.' },
        { place: 'Checking a form', md: '"Only digits allowed" is the test: is the code between 48 and 57?' },
        { place: 'Simple secret writing', md: 'Shifting every letter by three is adding 3 to its place in the alphabet.' },
      ],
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
      t: 'why',
      problem: 'You are writing a report with a lakh of characters, one piece at a time.',
      first: 'Start with an empty string and add each piece: `s = s + piece`.',
      hurts: 'In many languages a string can never be changed. Each `+` writes a whole new string and copies all the old letters. A lakh of single letters means about 500 crore copies.',
      idea: 'Collect the pieces in something that **can** grow, and make the string once at the end.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Immutable', md: 'Cannot be changed after it is made. A new version is a new object.' },
        { term: 'Builder', md: 'A growing array of characters that you append to.' },
        { term: 'Join', md: 'Glue a list of pieces into one string, in a single pass.' },
      ],
    },
    { t: 'viz', algo: 'str-copy-notebook', caption: 'Compare the two columns, line by line.' },
    {
      t: 'think',
      items: [
        { ask: '`s = s + c` is one short line. What does it do?', md: 'A string can’t be changed, so a new one is made. All old letters are copied, and then c is added.' },
        { ask: 'How much is that for the whole loop?', md: '1 + 2 + 3 + … + n letters. That is about n²/2. A short line can hide a loop.' },
        { ask: 'What do I really want?', md: 'To write each letter once. So I need something that may grow: a list of characters.' },
        { ask: 'And at the end?', md: 'The caller wants a string. So turn the list into one, **once**. Collect, then join: that is a **builder**.' },
      ],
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
      t: 'steps',
      title: 'By hand: build "code" one letter at a time',
      items: [
        { title: 'With +', md: '"c": 1 letter written. "co": 2 written. "cod": 3. "code": 4. In all 1 + 2 + 3 + 4 = 10 for a word of 4.' },
        { title: 'With a builder', md: 'c, o, d, e are each written once, then one join copies the 4 letters. 8 in all, or less.' },
        { title: 'Now 1,000 letters', md: '`+` writes 5,00,500 letters. The builder needs a few thousand.' },
        { title: 'See the family', md: '1 + 2 + … + n is about n²/2, so `+` in a loop is O(n²). The builder is O(n).' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Count the copies',
          ask: 'You build a string of 5 letters with +. How many letters are written?',
          work: ['1 + 2 + 3 + 4 + 5.'],
          answer: '15, and not 5',
        },
        {
          title: 'Numbers with commas',
          ask: 'Make "3,7,1" from 3, 7, 1. Where do the commas go?',
          work: ['A comma after each number would give "3,7,1,".', 'Put it before each number but the first, or use join.'],
          answer: 'join with "," puts it only between',
        },
        {
          title: 'Change one letter',
          ask: 'In a language where strings can’t change, turn "cat" into "cut".',
          work: ['Make a list: c, a, t.', 'Change place 1 to u, then join.'],
          answer: '"cut", as a new string',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Making a web page', md: 'A server puts thousands of small pieces of HTML together, then sends them once.' },
        { place: 'Writing a letter', md: 'You would not copy the whole letter again for each new word.' },
        { place: 'When + is fine', md: 'For joining two or three strings, `+` is clear and quick. The trouble is only the loop.' },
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
      t: 'why',
      problem: 'A program must say if a very long word reads the same from both sides.',
      first: 'Make a reversed copy and compare the two.',
      hurts: 'It works, but needs a second string as long as the first. And it reverses everything, even when the first and last letters already differ.',
      idea: 'A palindrome is made of **mirror pairs**. Compare the outer pair, step inwards, and stop at the first pair that differs. No copy is needed.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Palindrome', md: 'A word that is the same forwards and backwards.' },
        { term: 'Mirror pair', md: 'Two places equally far from the two ends.' },
        { term: 'Pointer', md: 'Here just an index that moves. We use one from the left and one from the right.' },
        { term: 'Centre', md: 'The middle: one letter in `madam`, the gap between two letters in `noon`.' },
      ],
    },
    { t: 'viz', algo: 'str-mirror', caption: 'Try "planet": how early do they stop?' },
    {
      t: 'think',
      items: [
        { ask: 'What does "the same from both sides" mean for one letter?', md: 'The first letter must equal the last, the second the last but one. Each letter has **one partner**.' },
        { ask: 'Where is the partner of place i?', md: 'At n − 1 − i. So I need no reversed copy, I can look there directly.' },
        { ask: 'When can I stop?', md: 'At the first pair that differs, the answer is no. When the two sides meet, each pair has been checked: yes.' },
        { ask: 'What if spaces and marks should not count?', md: 'Then let each side walk past them before it compares. Two **pointers** that move on their own make that easy.' },
      ],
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
      t: 'steps',
      title: 'By hand: madam, then market',
      items: [
        { title: 'm a d a **m**', md: 'First and last are both m. Step inwards.' },
        { title: 'a and a', md: 'Equal. Step inwards again.' },
        { title: 'Only d is left', md: 'The pointers have met, so `madam` is a palindrome after 2 comparisons.' },
        { title: 'Now market', md: 'm and t differ. Stop: one comparison settles it.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'How many looks?',
          ask: 'A palindrome has 11 letters. How many comparisons does it take?',
          work: ['5 pairs, and one letter in the middle.', 'The middle needs no partner.'],
          answer: '5',
        },
        {
          title: 'One change',
          ask: 'Can "abcda" become a palindrome by changing one letter?',
          work: ['a and a agree. b and d differ.', 'c is in the middle. So only one pair is wrong.'],
          answer: 'yes: change b to d, or d to b',
        },
        {
          title: 'With spaces',
          ask: 'Is "never odd or even" a palindrome, without the spaces?',
          work: ['neveroddoreven.', 'n-n, e-e, v-v, e-e, r-r, o-o, d-d.'],
          answer: 'yes',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'DNA', md: 'Some places where enzymes cut DNA read the same on both strands in opposite directions, a close cousin of this idea.' },
        { place: 'Interviews', md: 'It is a first test of whether you can move two pointers without going past the middle.' },
        { place: 'Numbers', md: '1221 can be checked the same way, digit by digit.' },
      ],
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
      t: 'why',
      problem: 'You have magazine letters cut out and want to build the word `silent` from the letters of `listen`. Is each letter there, often enough?',
      first: 'For each letter of one word, hunt for it in the other and cross it out.',
      hurts: 'Each hunt walks the whole word. Two texts of a lakh of letters mean up to 1,000 crore looks.',
      idea: 'The **order** of the letters plays no part. Only the amounts do. So count each letter once, and compare the counts.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Frequency', md: 'How many times something appears.' },
        { term: 'Anagram', md: 'A word made of exactly the same letters as another.' },
        { term: 'Counter', md: 'One box per letter. For small English letters, 26 boxes are enough.' },
        { term: `cnt[c − 'a']`, md: 'The box of letter c: a goes to box 0, b to box 1, z to box 25.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'Are "tea" and "eat" the same letters? What do I do in my head?', md: 'I look for t in the other word, then e, then a. For long words that is a search for each letter.' },
        { ask: 'Does the order matter for my question?', md: 'No. So I may throw the order away, and keep only what matters: **how many of each**.' },
        { ask: 'Where do I write that down?', md: `26 letters, so 26 boxes. The letter itself tells me which box: c − 'a'.` },
        { ask: 'Do I need two rows of boxes?', md: 'One is enough: up for the first word, down for the second. If everything is 0 at the end, the words balance. That is a **frequency count**.' },
      ],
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
      t: 'steps',
      title: 'By hand: are "tea" and "eat" anagrams?',
      items: [
        { title: 'Start', md: 'All 26 boxes hold 0.' },
        { title: 'Add tea', md: 'Boxes t, e and a go up to 1.' },
        { title: 'Take away eat', md: 'e goes to 0, a to 0, t to 0.' },
        { title: 'Look at the boxes', md: 'All are 0, so they are anagrams. With "tee" the box a would stay 1 and e would be −1.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'A ransom note',
          ask: 'Can you cut "hello" from the letters of "yellow hat"?',
          work: ['Needed: h1, e1, l2, o1.', 'There: h1, e1, l2, o1 and some more.'],
          answer: 'yes',
        },
        {
          title: 'Make a palindrome',
          ask: 'Can the letters of "aabbc" be put in an order that reads the same from both sides?',
          work: ['Counts: a2, b2, c1.', 'Only one letter may have an odd count: it goes in the middle.'],
          answer: 'yes: abcba',
        },
        {
          title: 'The first single letter',
          ask: 'Which is the first letter of "swiss" that comes only once?',
          work: ['Counts: s3, w1, i1.', 'Walk again from the left: s has 3, w has 1.'],
          answer: 'w',
        },
      ],
    },
    { t: 'viz', algo: 'str-break-cipher', caption: 'In real use: counting letters breaks a simple secret code.' },
    {
      t: 'world',
      items: [
        { place: 'Word games', md: 'Can this word be made from my tiles? Compare two rows of counts.' },
        { place: 'Breaking simple ciphers', md: 'In English text e is usually the most common letter. Counts give the secret away.' },
        { place: 'Compression', md: 'Common letters get short codes, and rare ones long codes. It starts with counting them.' },
      ],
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
