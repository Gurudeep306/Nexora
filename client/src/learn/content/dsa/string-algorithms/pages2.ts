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
