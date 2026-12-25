import type { Page } from '../../../types'

export const rollingHash: Page = {
  id: 'rolling-hash',
  title: 'Rolling hashes and Rabin–Karp',
  summary: 'Give every piece of a string a fingerprint, compare pieces in O(1), and slide a window in O(1).',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'Are two 1,000-letter pieces of a string equal? Letter by letter that is 1,000 steps, and you may need a million such checks. What if every piece had a fingerprint, one number, ready in O(1)?',
    },
    {
      t: 'why',
      problem: 'A college collects 10⁵ essays. Which passages of 50 letters appear in more than one of them?',
      first: 'Compare each passage with every other passage, letter by letter.',
      hurts: 'A million passages make about 5 × 10¹¹ pairs, with up to 50 letters each.',
      idea: 'Give each passage a **fingerprint**: one number worked out from its letters. Compare numbers, not letters. And when the window slides by one letter, update the number and do not start again.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Hash', md: 'The number worked out from a string. Equal strings always get equal hashes.' },
        { term: 'Modulus', md: 'We keep only the remainder after dividing by M, so that the number stays small.' },
        { term: 'Collision', md: 'Two different strings that happen to get the same hash.' },
        { term: 'Rolling', md: 'Updating the hash when one letter leaves the window and one enters.' },
      ],
    },
    { t: 'viz', algo: 'sal-fingerprints', caption: 'The first idea gives a false alarm. What did it forget?' },
    {
      t: 'think',
      items: [
        { ask: 'What is slow?', md: 'Comparing two long texts letter by letter. Two **numbers** can be compared in one step.' },
        { ask: 'Which number? The sum of the letters?', md: '"sun" and "nus" have the same sum. The number must notice the order.' },
        { ask: 'Where does a number notice the order?', md: 'In our own way of writing: 352 is not 253, because the place counts. So read a text as a number, with a base of 31 in place of 10.' },
        { ask: 'And the next window? Work it all out again?', md: 'From 352 to 527 in 3527: take away 300, times 10, plus 7. Three small steps, however long the window is.' },
        { ask: 'So what is the method?', md: 'Keep the remainder of that number, slide it, and look at the letters only when two remainders agree. That is a **rolling hash**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-hash',
      caption: 'h[k] is the hash of the first k letters. Any piece’s hash is then one subtraction and one multiplication.',
    },
    {
      t: 'md',
      md: `
Read a string as a number in base B, modulo a prime M: hash("abc") = (1·B² + 2·B + 3) mod M, with a = 1, b = 2, ….

Store h[k] for every prefix and p[k] = Bᵏ. Then any piece is

hash(s[l..r]) = h[r + 1] − h[l] · p[r − l + 1]   (mod M).

**Different hashes prove the pieces differ. Equal hashes only say "probably equal".**
`,
    },
    {
      t: 'viz',
      algo: 'sal-rabin-karp',
      caption: 'Rabin–Karp slides a window over the text, rolling its hash in O(1). Letters are compared only when the hashes agree.',
      ask: [{ at: 'cmp', nth: 4, q: 'sal-q-rk-check' }],
    },
    {
      t: 'idea',
      md: '**A hash turns "are these pieces equal?" into comparing two numbers.**',
      points: ['Prefix hashes: any piece in O(1)', 'Roll a window: remove, shift, add', 'Use two moduli (or a random base) against collisions'],
    },
    {
      t: 'steps',
      title: 'By hand: "abcabc" with base 31, keeping remainders by 101',
      items: [
        { title: 'Prefix by prefix', md: 'h[1] = 1. h[2] = 1 × 31 + 2 = 33. h[3] = 33 × 31 + 3 = 1026, and its remainder is 16.' },
        { title: 'Go on', md: 'h[6] comes out as 53, and 31³ has the remainder 97.' },
        { title: 'The hash of the last "abc"', md: '53 − 16 × 97 = −1499, and its remainder is 16.' },
        { title: 'Compare', md: 'The first "abc" has h[3] = 16. The numbers agree, so the pieces are probably equal. Here they are.' },
      ],
    },
    {
      t: 'code',
      title: 'Prefix hashes with two moduli',
      code: {
        cpp: `// Two moduli below 2^26: every product stays exact, even in JavaScript.
const long long M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;

struct Hasher {
    vector<long long> h1, h2, p1, p2;
    Hasher(const string& s) {
        int n = s.size();
        h1.assign(n + 1, 0); h2 = h1; p1.assign(n + 1, 1); p2 = p1;
        for (int i = 0; i < n; i++) {
            h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
            h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
            p1[i + 1] = p1[i] * B1 % M1;
            p2[i + 1] = p2[i] * B2 % M2;
        }
    }
    long long get(int l, int r) {      // hash of s[l..r], inclusive
        long long a = ((h1[r + 1] - h1[l] * p1[r - l + 1]) % M1 + M1) % M1;
        long long b = ((h2[r + 1] - h2[l] * p2[r - l + 1]) % M2 + M2) % M2;
        return a * M2 + b;             // one number for both hashes
    }
};`,
        java: `// Two moduli below 2^26: every product stays exact, even in JavaScript.
static final long M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;

static class Hasher {
    long[] h1, h2, p1, p2;
    Hasher(String s) {
        int n = s.length();
        h1 = new long[n + 1]; h2 = new long[n + 1];
        p1 = new long[n + 1]; p2 = new long[n + 1];
        p1[0] = p2[0] = 1;
        for (int i = 0; i < n; i++) {
            h1[i + 1] = (h1[i] * B1 + s.charAt(i)) % M1;
            h2[i + 1] = (h2[i] * B2 + s.charAt(i)) % M2;
            p1[i + 1] = p1[i] * B1 % M1;
            p2[i + 1] = p2[i] * B2 % M2;
        }
    }
    long get(int l, int r) {           // hash of s[l..r], inclusive
        long a = ((h1[r + 1] - h1[l] * p1[r - l + 1]) % M1 + M1) % M1;
        long b = ((h2[r + 1] - h2[l] * p2[r - l + 1]) % M2 + M2) % M2;
        return a * M2 + b;             // one number for both hashes
    }
}`,
        python: `# Two moduli below 2^26: every product stays exact, even in JavaScript.
M1, M2, B1, B2 = 67108859, 67108837, 131, 137

class Hasher:
    def __init__(self, s):
        n = len(s)
        self.h1, self.h2 = [0] * (n + 1), [0] * (n + 1)
        self.p1, self.p2 = [1] * (n + 1), [1] * (n + 1)
        for i, ch in enumerate(s):
            c = ord(ch)
            self.h1[i + 1] = (self.h1[i] * B1 + c) % M1
            self.h2[i + 1] = (self.h2[i] * B2 + c) % M2
            self.p1[i + 1] = self.p1[i] * B1 % M1
            self.p2[i + 1] = self.p2[i] * B2 % M2

    def get(self, l, r):               # hash of s[l..r], inclusive
        a = (self.h1[r + 1] - self.h1[l] * self.p1[r - l + 1]) % M1
        b = (self.h2[r + 1] - self.h2[l] * self.p2[r - l + 1]) % M2
        return a * M2 + b              # one number for both hashes`,
        js: `// Two moduli below 2^26: every product stays below 2^53, so it is exact.
const M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;

class Hasher {
  constructor(s) {
    const n = s.length;
    this.h1 = new Array(n + 1).fill(0); this.h2 = new Array(n + 1).fill(0);
    this.p1 = new Array(n + 1).fill(1); this.p2 = new Array(n + 1).fill(1);
    for (let i = 0; i < n; i++) {
      const c = s.charCodeAt(i);
      this.h1[i + 1] = (this.h1[i] * B1 + c) % M1;
      this.h2[i + 1] = (this.h2[i] * B2 + c) % M2;
      this.p1[i + 1] = (this.p1[i] * B1) % M1;
      this.p2[i + 1] = (this.p2[i] * B2) % M2;
    }
  }
  get(l, r) {                        // hash of s[l..r], inclusive
    const a = (((this.h1[r + 1] - this.h1[l] * this.p1[r - l + 1]) % M1) + M1) % M1;
    const b = (((this.h2[r + 1] - this.h2[l] * this.p2[r - l + 1]) % M2) + M2) % M2;
    return a * M2 + b;               // one number for both hashes
  }
}`,
        c: `/* Two moduli below 2^26: every product stays exact, even in JavaScript. */
#define M1 67108859LL
#define M2 67108837LL
#define B1 131LL
#define B2 137LL

long long h1[200005], h2[200005], p1[200005], p2[200005];

void build(const char *s, int n) {
    h1[0] = h2[0] = 0; p1[0] = p2[0] = 1;
    for (int i = 0; i < n; i++) {
        h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
        h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
        p1[i + 1] = p1[i] * B1 % M1;
        p2[i + 1] = p2[i] * B2 % M2;
    }
}

long long get(int l, int r) {          /* hash of s[l..r], inclusive */
    long long a = ((h1[r + 1] - h1[l] * p1[r - l + 1]) % M1 + M1) % M1;
    long long b = ((h2[r + 1] - h2[l] * p2[r - l + 1]) % M2 + M2) % M2;
    return a * M2 + b;                 /* one number for both hashes */
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Plagiarism checks', md: 'Documents are compared by the hashes of their short passages.' },
        { place: 'Backup tools', md: 'The rsync program uses a rolling checksum to find the parts of a file that the other side already has.' },
        { place: 'Version control', md: 'Git names every file version by a hash of its content. It uses a stronger kind, made to avoid collisions.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Sliding by hand',
          ask: 'The digits are 4 1 5 2, and the window has 3 digits. Go from 415 to 152 without starting again.',
          work: [
            'Take away the first digit: 415 − 400 = 15.',
            'Make room: 15 × 10 = 150.',
            'Add the next one: 150 + 2.',
          ],
          answer: '152',
        },
        {
          title: 'How many false alarms?',
          ask: 'Numbers are kept as remainders by 1,000,003, and a million pairs of different texts are compared. How many false alarms do you expect?',
          work: [
            'Two different texts meet by accident about once in 1,000,003 pairs.',
            'A million pairs, so about one.',
            'With a modulus of about 10¹⁸, the chance of even one is about 1 in a million million.',
          ],
          answer: 'about 1, so check the letters, or take a larger modulus',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'One small modulus is not enough',
      md: 'With M ≈ 10⁹ and 10⁵ strings, a collision is almost certain (the birthday paradox). Two moduli, or one modulus near 2⁶¹, make it negligible.',
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-hash-ab', 'sal-q-hash-roll', 'sal-q-hash-sub', 'sal-q-birthday', 'sal-q-hash-safe'] },
    {
      t: 'deeper',
      title: 'How likely is a collision, and what hashing is good for',
      blocks: [
        {
          t: 'md',
          md: `
**One pair.** Two different strings of length L collide when their difference, a polynomial of degree below L in B, is 0 mod M. For a random base B, such a polynomial has at most L − 1 roots, so the chance is at most (L − 1)/M. With M ≈ 6.7·10⁷ per modulus and two independent moduli, it is about L²/4.5·10¹⁵.

**Many pairs.** k strings make k(k − 1)/2 pairs. With one modulus near 10⁹ and k = 10⁵, about 5 collisions are expected, so one is almost certain. That is why one modulus fails on large tests, and why a fixed base can be attacked: someone can build two strings with the same hash on purpose. A base chosen at random when the program starts cannot be prepared against.

**Never 64-bit overflow with a fixed base.** Arithmetic mod 2⁶⁴ is broken by the Thue–Morse strings for every base.
`,
        },
        {
          t: 'md',
          md: `
**Where hashes shine.** Comparing arbitrary pieces in O(1); counting different windows of length k (put their hashes in a set); the longest repeated piece (binary search the length L, and check "some length-L piece appears twice" in O(n) with a set: O(n log n)); comparing pieces of two strings.

**Rabin–Karp’s cost.** O(n + m) expected, because letters are checked only on equal hashes. If every window collided, each check costs m: O(n·m). Comparing hashes only, without checking letters, makes it always O(n + m) but leaves a tiny chance of a wrong answer: a Monte Carlo algorithm.
`,
        },
      ],
    },
  ],
}

export const manacher: Page = {
  id: 'manacher',
  title: 'Palindromes: Manacher’s algorithm',
  summary: 'The longest palindrome, and every palindrome’s radius, in O(n) by reusing mirror images.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'Find the longest palindrome inside "abacdcaba". The simple way: try every centre and grow outwards while both sides match. It is short to write, but on "aaaa…a" every centre grows far.',
    },
    {
      t: 'why',
      problem: 'Find the longest piece of a text that reads the same in both directions, such as "madam".',
      first: 'Take every piece, and check it from both ends.',
      hurts: 'A string of 5,000 letters has about 12 million pieces, and long ones take thousands of steps each.',
      idea: 'Start from the **middle**. A palindrome grows by one letter on each side while they agree. And inside a big palindrome, the right half repeats the left half, so half of the answers can be copied.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Palindrome', md: 'A string that reads the same forwards and backwards.' },
        { term: 'Centre', md: 'Its middle: a letter in "aba", a gap between letters in "abba".' },
        { term: 'Radius', md: 'How far it stretches from its centre.' },
        { term: 'Mirror', md: 'The position equally far on the other side of the centre.' },
      ],
    },
    { t: 'viz', algo: 'sal-beads', caption: 'Fold at each bead. At the end, look at the longest piece: its right half was known before we folded there.' },
    {
      t: 'think',
      items: [
        { ask: 'Where do I begin to look for a mirrored piece?', md: 'In its middle. From there, each step outwards needs only one comparison of two letters.' },
        { ask: 'How many middles are there?', md: 'One at each letter and one between each two. So about 2n, and each may grow far.' },
        { ask: 'What is worked out twice?', md: 'Suppose a large palindrome is known. Its right half is its left half in a mirror. So a middle in the right half has a twin on the left, and the twin is done.' },
        { ask: 'May I copy the twin\'s answer?', md: 'As far as the large palindrome goes. Beyond its edge I know nothing, so I compare from there.' },
        { ask: 'So what is the method?', md: 'The same trick as in the Z-function: copy inside, compare only at the edge, and the edge moves only to the right. That is **Manacher\'s algorithm**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-expand',
      caption: 'Every letter and every gap is a centre: 2n − 1 of them. Each grows until the two sides differ.',
    },
    {
      t: 'md',
      md: `
Two tricks make it linear.

**One kind of centre.** Put # around and between the letters: "aba" becomes "#a#b#a#". Now every palindrome has a single middle.

**Mirrors.** Keep the box [l, r], the palindrome found so far that reaches furthest right. A centre i inside it has a mirror on the left side, already solved. Inside the box the two sides are mirror images, so start from the mirror’s radius (capped at r − i) and compare only past r.
`,
    },
    {
      t: 'viz',
      algo: 'sal-manacher',
      caption: 'Watch d[i] start from its mirror’s value. Comparisons only happen past the right end of the box, which never moves back.',
      ask: [{ at: 'mirror', nth: 12, q: 'sal-q-man-final' }],
    },
    {
      t: 'idea',
      md: '**Inside the rightmost palindrome, a centre starts from its mirror’s radius.**',
      points: ['Add # so every palindrome is odd', 'd[i] starts at min(d[2c − i], r − i)', 'r only moves right: O(n)'],
    },
    {
      t: 'steps',
      title: 'By hand: "#a#b#a#c#a#b#a#c#"',
      items: [
        { title: 'Centre on b, place 3', md: 'It grows to "aba", so the radius is 3. The box covers places 0 to 6.' },
        { title: 'Place 5 is inside the box', md: 'Its mirror is place 1, where the radius is 1. Start from 1. One comparison shows that it stops there.' },
        { title: 'Centre on c, place 7', md: 'Outside the box. It grows to "abacaba", radius 7. The box now covers 0 to 14.' },
        { title: 'Places 8 to 14', md: 'Their mirrors, 6 down to 0, are solved. Copy the radius, and compare only where the copy touches the edge of the box.' },
        { title: 'Read the answer', md: 'The largest radius is 7, so the longest palindrome has 7 letters.' },
      ],
    },
    {
      t: 'code',
      title: 'Manacher: the longest palindromic substring',
      code: {
        cpp: `string longestPalindrome(const string& s) {
    string t = "#";
    for (char c : s) { t += c; t += '#'; }       // abc -> #a#b#c#
    int m = t.size(), c = 0, r = 0, best = 0;
    vector<int> d(m, 0);                        // radius = palindrome length in s
    for (int i = 0; i < m; i++) {
        if (i < r) d[i] = min(d[2 * c - i], r - i);   // copy from the mirror
        while (i - d[i] - 1 >= 0 && i + d[i] + 1 < m && t[i - d[i] - 1] == t[i + d[i] + 1]) d[i]++;
        if (i + d[i] > r) { c = i; r = i + d[i]; }
        if (d[i] > d[best]) best = i;
    }
    return s.substr((best - d[best]) / 2, d[best]);
}`,
        java: `static String longestPalindrome(String s) {
    StringBuilder sb = new StringBuilder("#");
    for (char ch : s.toCharArray()) sb.append(ch).append('#');  // abc -> #a#b#c#
    String t = sb.toString();
    int m = t.length(), c = 0, r = 0, best = 0;
    int[] d = new int[m];                       // radius = palindrome length in s
    for (int i = 0; i < m; i++) {
        if (i < r) d[i] = Math.min(d[2 * c - i], r - i);    // copy from the mirror
        while (i - d[i] - 1 >= 0 && i + d[i] + 1 < m && t.charAt(i - d[i] - 1) == t.charAt(i + d[i] + 1)) d[i]++;
        if (i + d[i] > r) { c = i; r = i + d[i]; }
        if (d[i] > d[best]) best = i;
    }
    return s.substring((best - d[best]) / 2, (best - d[best]) / 2 + d[best]);
}`,
        python: `def longest_palindrome(s):
    t = '#' + '#'.join(s) + '#'                 # abc -> #a#b#c#
    m = len(t)
    d = [0] * m                                 # radius = palindrome length in s
    c = r = best = 0
    for i in range(m):
        if i < r:
            d[i] = min(d[2 * c - i], r - i)     # copy from the mirror
        while i - d[i] - 1 >= 0 and i + d[i] + 1 < m and t[i - d[i] - 1] == t[i + d[i] + 1]:
            d[i] += 1
        if i + d[i] > r:
            c, r = i, i + d[i]
        if d[i] > d[best]:
            best = i
    start = (best - d[best]) // 2
    return s[start:start + d[best]]`,
        js: `function longestPalindrome(s) {
  const t = '#' + s.split('').join('#') + '#';   // abc -> #a#b#c#
  const m = t.length, d = new Array(m).fill(0);  // radius = palindrome length in s
  let c = 0, r = 0, best = 0;
  for (let i = 0; i < m; i++) {
    if (i < r) d[i] = Math.min(d[2 * c - i], r - i);   // copy from the mirror
    while (i - d[i] - 1 >= 0 && i + d[i] + 1 < m && t[i - d[i] - 1] === t[i + d[i] + 1]) d[i]++;
    if (i + d[i] > r) { c = i; r = i + d[i]; }
    if (d[i] > d[best]) best = i;
  }
  const start = (best - d[best]) / 2;
  return s.slice(start, start + d[best]);
}`,
        c: `/* Returns the length; *start receives where the palindrome begins in s.
   t and d need room for 2n + 1 values. */
int longest_palindrome(const char *s, int n, char *t, int *d, int *start) {
    int m = 2 * n + 1, c = 0, r = 0, best = 0;
    for (int i = 0; i < m; i++) t[i] = (i % 2) ? s[i / 2] : '#';   /* abc -> #a#b#c# */
    for (int i = 0; i < m; i++) {
        d[i] = 0;
        if (i < r) d[i] = d[2 * c - i] < r - i ? d[2 * c - i] : r - i;  /* copy from the mirror */
        while (i - d[i] - 1 >= 0 && i + d[i] + 1 < m && t[i - d[i] - 1] == t[i + d[i] + 1]) d[i]++;
        if (i + d[i] > r) { c = i; r = i + d[i]; }
        if (d[i] > d[best]) best = i;
    }
    *start = (best - d[best]) / 2;
    return d[best];
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'DNA', md: 'Many enzymes cut where a strand equals its partner strand read backwards. That is a close cousin of a palindrome.' },
        { place: 'Puzzles and interviews', md: '"Longest palindromic substring" is a classic. The simple growing method is usually accepted there.' },
        { place: 'Many questions on one text', md: 'Once the radii are known, "is this piece a palindrome?" takes one look.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Fewest letters in front',
          ask: 'Put as few letters as possible **in front** of "abac" to make it read the same both ways.',
          work: [
            'Look for the longest palindrome that begins at the first letter: "aba".',
            'Only "c" is left over at the end.',
            'Its mirror goes to the front.',
          ],
          answer: 'one letter: c + abac = cabac',
        },
        {
          title: 'How many are there?',
          ask: 'How many pieces of "aaa" read the same both ways, counting equal pieces at different places?',
          work: [
            'Three of length 1.',
            'Two of length 2.',
            'One of length 3.',
          ],
          answer: '6',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-pal-count', 'sal-q-centres', 'sal-q-man-cap', 'sal-q-expand-cost', 'sal-q-man-order', 'sal-q-pal-query'] },
    {
      t: 'deeper',
      title: 'Why it is linear, and what d[] gives you',
      blocks: [
        {
          t: 'md',
          md: `
**Why the mirror is right.** The box is one palindrome centred at c with right end r. Reflecting through c maps i to 2c − i and keeps letters equal inside the box. So every palindrome around the mirror that stays inside the box appears around i too: d[i] ≥ min(d[2c − i], r − i). If the mirror’s palindrome ends strictly inside the box, d[i] equals it exactly; only when it touches the edge can d[i] grow, and then we compare past r.

**Why O(n).** Each successful comparison in the while loop pushes i + d[i] past r, and afterwards r moves there. r only increases, up to 2n + 1, so there are O(n) successful comparisons, plus one failed one per centre.
`,
        },
        {
          t: 'md',
          md: `
**Reading d[].** In t, d[i] is exactly the length of the longest palindrome of s centred at i. Letter centres sit at odd i, gap centres at even i.

- **Count palindromic substrings:** a centre with radius d holds ⌈d / 2⌉ palindromes (lengths d, d − 2, …). Summing over all centres counts every palindrome by position, O(n).
- **Is s[l..r] a palindrome?** Its middle is t[l + r + 1]; check d[l + r + 1] ≥ r − l + 1. O(1) per query.
- **Two arrays instead of #.** Many references keep d₁ (odd) and d₂ (even) on s directly. It is the same algorithm; the # version needs one loop and no off-by-one between the two.
`,
        },
      ],
    },
  ],
}
