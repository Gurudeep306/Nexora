import type { Page } from '../../../types'
import { blockOf, fold } from './lessons1'
import { counting as oldCounting, pascalBinomial as oldPascal } from './pages3'
import { cheatsheet as oldCheatsheet, inclusionExclusion as oldPie, probability as oldProbability } from './pages4'

/* Math, lesson format 2, lessons 8–12, the cheatsheet and the chapter test. */

/* ───────────────────────── 8. Counting and nCr ───────────────────────── */

const exactCode = blockOf(oldCounting, 'code', 'Exact C(n, k) without overflow (answer must fit in 64 bits)')

export const counting: Page = {
  id: 'counting',
  title: 'Counting and nCr',
  summary: 'The product rule, choosing k of n, and stars and bars: count without listing.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'In how many ways can 4 identical sweets go to 3 children? Listing works for 4 sweets but not for 400. Turn every way into a row of stars and bars, and the count is one binomial.',
    },
    {
      t: 'viz',
      algo: 'math-count-stars',
      caption: 'Each way to place the 2 bars among 6 slots is one way to share the sweets.',
      ask: [{ at: 'place', nth: 2, q: 'math-q-ask-stars' }],
    },
    {
      t: 'md',
      md: '**Product rule:** k independent choices with n₁, n₂, … options give n₁ · n₂ · … outcomes. Ordered picks of k from n: n!/(n−k)!. Unordered: `C(n, k) = n! / (k!(n−k)!)`. **Stars and bars:** non-negative x₁ + … + xₖ = n has `C(n + k − 1, k − 1)` solutions, since you choose where the k − 1 bars go among n + k − 1 slots.',
    },
    {
      t: 'idea',
      md: '**Count by matching each object to something easy to count.**',
      points: ['Order matters: n!/(n−k)!; it does not: C(n, k)', 'Stars and bars: C(n + k − 1, k − 1)', 'Modulo a prime: factorials and inverse factorials, O(1) per C(n, k)'],
    },
    exactCode,
    blockOf(oldCounting, 'complexity', 'Choosing a binomial method'),
    { t: 'check', title: 'Check yourself', ids: ['math-q-count-pin', 'math-q-count-banana', 'math-q-count-stars', 'math-q-count-positive', 'math-q-count-gaps', 'math-q-count-noconsec', 'math-q-count-lucas', 'math-q-count-which'] },
    fold('Counting in full: bijections, binomials in code and Lucas', oldCounting, [exactCode, blockOf(oldCounting, 'complexity', 'Choosing a binomial method')]),
  ],
}

/* ───────────────────────── 9. Pascal's triangle ───────────────────────── */

const tableCode = blockOf(oldPascal, 'code', 'Binomials modulo any m: full table, and one rolling row')

export const pascalBinomial: Page = {
  id: 'pascal-binomial',
  title: 'Pascal’s triangle',
  summary: 'C(n, k) = C(n−1, k−1) + C(n−1, k): a table that works for any modulus, grid paths and Catalan numbers.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Factorial tables need a prime modulus. When the modulus is not prime, or n is small, one addition rule builds every binomial from the two above it.',
    },
    {
      t: 'viz',
      algo: 'math-pascal-table',
      caption: 'Each entry is the sum of the two entries above it.',
      ask: [{ at: 'add', nth: 1, q: 'math-q-ask-pascal' }],
    },
    {
      t: 'md',
      md: 'Pick k of n items and look at the last item. Either you take it, and choose k − 1 more from n − 1, or you leave it, and choose k from n − 1. So `C(n, k) = C(n−1, k−1) + C(n−1, k)`, with 1s on both edges. Only additions, so it works modulo any m. The table costs O(n²); one rolling row needs O(n) memory.',
    },
    {
      t: 'idea',
      md: '**Take the last item or leave it: C(n, k) = C(n−1, k−1) + C(n−1, k).**',
      points: ['Any modulus, no inverses needed', 'Paths in an a × b grid: C(a + b, a)', 'Row n adds up to 2ⁿ'],
    },
    tableCode,
    blockOf(oldPascal, 'complexity', 'Costs on this page'),
    { t: 'check', title: 'Check yourself', ids: ['math-q-pascal-row', 'math-q-pascal-identities', 'math-q-pascal-hockey', 'math-q-pascal-hockey-name', 'math-q-pascal-rolling', 'math-q-pascal-bst', 'math-q-pascal-reflect', 'math-q-pascal-through'] },
    fold('Pascal’s triangle in full: the binomial theorem, grid paths and Catalan', oldPascal, [tableCode, blockOf(oldPascal, 'complexity', 'Costs on this page')]),
  ],
}

/* ───────────────────────── 10. Inclusion–exclusion ───────────────────────── */

const coprimeCode = blockOf(oldPie, 'code', 'Count x in [1, n] coprime to m')

export const inclusionExclusion: Page = {
  id: 'inclusion-exclusion',
  title: 'Inclusion–exclusion',
  summary: 'Count a union by adding singles, subtracting pairs, adding triples: every element ends up counted once.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'How many numbers from 1 to 30 are divisible by 2, 3 or 5? Adding 15 + 10 + 6 counts 6 twice and 30 three times. Correct the overlaps in layers.',
    },
    {
      t: 'viz',
      algo: 'math-pie-count-once',
      caption: 'Watch each number’s net count settle at exactly 1.',
      ask: [{ at: 'term', nth: 1, q: 'math-q-ask-pie' }],
    },
    {
      t: 'md',
      md: '`|A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|`. In general, add every odd-sized intersection and subtract every even-sized one. Numbers divisible by all of a set of divisors are the multiples of their **lcm**, so each term is `⌊n / lcm⌋`. With k divisors, loop over all 2ᵏ subsets as bitmasks.',
    },
    {
      t: 'idea',
      md: '**Odd-sized intersections add, even-sized ones subtract.**',
      points: ['Divisible by all of a set: multiples of its lcm, not its product', 'k conditions: 2ᵏ terms, one per bitmask', 'Count the bad cases, subtract from the total: derangements, surjections'],
    },
    coprimeCode,
    blockOf(oldPie, 'complexity', 'Inclusion–exclusion patterns'),
    { t: 'check', title: 'Check yourself', ids: ['math-q-pie-74', 'math-q-pie-lcm-not-product', 'math-q-pie-range', 'math-q-pie-coprime-12', 'math-q-pie-derange-5', 'math-q-pie-surj', 'math-q-pie-signs', 'math-q-pie-mobius', 'math-q-pie-rec-fill', 'math-q-pie-exact-k'] },
    fold('Inclusion–exclusion in full: bitmasks, derangements, surjections and Möbius', oldPie, [coprimeCode, blockOf(oldPie, 'complexity', 'Inclusion–exclusion patterns')]),
  ],
}

/* ───────────────────────── 11. Pigeonhole ───────────────────────── */

export const pigeonhole: Page = {
  id: 'pigeonhole',
  title: 'The pigeonhole principle',
  summary: 'n + 1 items in n boxes: two must share. A one-line argument that proves answers exist and often finds them.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: 'Pick any 5 numbers. Some run of consecutive ones adds up to a multiple of 5, every time. Why? Because 6 things cannot fit into 5 boxes without two sharing.',
    },
    {
      t: 'viz',
      algo: 'math-pigeon',
      caption: 'Prefix sums go into boxes by their remainder. The first clash marks the run.',
      ask: [{ at: 'box', nth: 2, q: 'math-q-ask-pigeon' }],
    },
    {
      t: 'md',
      md: '**Pigeonhole:** n + 1 items in n boxes put two in one box. More generally, m items in n boxes put at least ⌈m/n⌉ in some box. For the runs: the n + 1 prefix sums s₀ … sₙ have only n remainders mod n, so two match, say sₗ₋₁ and sᵣ. Their difference aₗ + … + aᵣ is then divisible by n.',
    },
    {
      t: 'idea',
      md: '**More items than boxes: two items share a box.**',
      points: ['m items, n boxes: some box holds ⌈m/n⌉', 'Choose the boxes: remainders, values, positions', 'To find the pair, remember where each box was first filled'],
    },
    {
      t: 'code',
      title: 'A run whose sum is divisible by n, in O(n)',
      code: {
        cpp: `// returns 1-based {l, r}; one always exists
pair<int, int> runDivisibleByN(const vector<long long>& a) {
    int n = a.size();
    vector<int> seen(n, -1);   // seen[r] = prefix index with remainder r
    seen[0] = 0;               // the empty prefix
    long long s = 0;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[s] != -1) return {seen[s] + 1, i};
        seen[s] = i;
    }
    return {-1, -1};           // unreachable for n >= 1
}`,
        java: `// returns 1-based {l, r}; one always exists
static int[] runDivisibleByN(long[] a) {
    int n = a.length;
    int[] seen = new int[n];
    Arrays.fill(seen, -1);
    seen[0] = 0;                       // the empty prefix
    long s = 0;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[(int) s] != -1) return new int[] {seen[(int) s] + 1, i};
        seen[(int) s] = i;
    }
    return new int[] {-1, -1};         // unreachable for n >= 1
}`,
        python: `def run_divisible_by_n(a):
    """1-based (l, r) with a[l..r] summing to a multiple of len(a)."""
    n = len(a)
    seen = [-1] * n
    seen[0] = 0                        # the empty prefix
    s = 0
    for i in range(1, n + 1):
        s = (s + a[i - 1]) % n
        if seen[s] != -1:
            return seen[s] + 1, i
        seen[s] = i
    return None                        # unreachable for n >= 1`,
        js: `// returns 1-based [l, r]; one always exists
function runDivisibleByN(a) {
  const n = a.length;
  const seen = new Array(n).fill(-1);
  seen[0] = 0;                         // the empty prefix
  let s = 0;
  for (let i = 1; i <= n; i++) {
    s = (s + a[i - 1]) % n;
    if (seen[s] !== -1) return [seen[s] + 1, i];
    seen[s] = i;
  }
  return null;                         // unreachable for n >= 1
}`,
        c: `/* writes 1-based l and r; seen must hold n ints */
void run_divisible_by_n(const long long *a, int n, int *seen, int *l, int *r) {
    for (int k = 0; k < n; k++) seen[k] = -1;
    seen[0] = 0;                       /* the empty prefix */
    long long s = 0;
    *l = *r = -1;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[s] != -1) { *l = seen[s] + 1; *r = i; return; }
        seen[s] = i;
    }
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Pigeonhole patterns',
      rows: [
        { op: 'Run with sum divisible by n', time: 'O(n)', space: 'O(n)' },
        { op: 'Items needed to force k in one of n boxes', time: 'O(1)', note: 'n(k − 1) + 1' },
        { op: 'Repeat in a sequence over n states', time: 'O(n)', note: 'within n + 1 steps' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-pig-socks', 'math-q-pig-general', 'math-q-pig-birthday', 'math-q-pig-cycle', 'math-q-pig-diff'] },
    {
      t: 'deeper',
      title: 'Where else the pigeonhole hides',
      blocks: [
        {
          t: 'md',
          md: '**Repeats in sequences.** `x → (a·x + b) mod m` has only m values, so within m + 1 steps a value repeats and the sequence cycles from then on. Fast power with a cycle, Fibonacci mod m (the Pisano period) and Floyd’s cycle finding all rest on this.',
        },
        {
          t: 'md',
          md: '**Two of n + 1 numbers in 1…2n.** Put x and x + 1 in one box, for n boxes {1, 2}, {3, 4}, …: two numbers share a box, so they are consecutive and coprime. Put each number with its odd part instead, and one divides the other.',
        },
        {
          t: 'md',
          md: '**It proves, then you search.** Pigeonhole tells you an answer exists, which can turn a “print −1 if impossible” branch into dead code. The proof also says where to look: the boxes. Store the first item of each box, and the second arrival is your pair.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 12. Expected value ───────────────────────── */

const couponCode = blockOf(oldProbability, 'code', 'Coupon collector n·Hₙ as P·Q⁻¹ mod 998244353')

export const probability: Page = {
  id: 'probability',
  title: 'Expected value',
  summary: 'Linearity of expectation: split a random count into 0/1 pieces and add their probabilities.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Shuffle a deck of n cards. On average, how many stay in their place? Listing n! orders is hopeless, yet the answer is one line, and it does not depend on n.',
    },
    {
      t: 'viz',
      algo: 'math-prob-fixed-points',
      caption: 'Every order of 4, with its fixed points. Watch the column totals.',
      ask: [{ at: 'perm', nth: 2, q: 'math-q-ask-expect' }],
    },
    {
      t: 'md',
      md: 'The **expected value** E[X] is the average of X weighted by probability. **Linearity:** `E[X + Y] = E[X] + E[Y]`, always, even when X and Y depend on each other. So write a count as a sum of 0/1 indicators. Card i stays put with probability 1/n, so the expected number of fixed cards is n · 1/n = 1.',
    },
    {
      t: 'idea',
      md: '**Split the count into 0/1 pieces; E[count] = sum of their probabilities.**',
      points: ['Linearity needs no independence', 'Waiting for a success of chance p: 1/p tries on average', 'Fractions mod p: print P · Q⁻¹'],
    },
    couponCode,
    blockOf(oldProbability, 'complexity', 'Probability toolkit'),
    { t: 'check', title: 'Check yourself', ids: ['math-q-prob-linearity', 'math-q-prob-inversions', 'math-q-prob-geometric', 'math-q-prob-coupon', 'math-q-prob-modp', 'math-q-prob-cond', 'math-q-prob-bayes', 'math-q-prob-reservoir', 'math-q-prob-naive-shuffle', 'math-q-prob-match'] },
    fold('Probability in full: indicators, fractions mod p, reservoir sampling and shuffles', oldProbability, [couponCode, blockOf(oldProbability, 'complexity', 'Probability toolkit')]),
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'Every tool of the chapter on one page: the templates, their costs and the bugs to avoid.',
  minutes: 6,
  blocks: [
    blockOf(oldCheatsheet, 'complexity', 'Every pattern at a glance'),
    {
      t: 'steps',
      title: 'Which tool?',
      items: [
        { title: '“Print it mod 10⁹ + 7”', md: 'Reduce after every add, subtract and multiply; divide by multiplying with an inverse.' },
        { title: 'A huge exponent', md: 'Fast power, O(log b). A linear recurrence: matrix power.' },
        { title: 'Many numbers to factorise', md: 'A smallest-prime-factor sieve once, then O(log x) each.' },
        { title: 'Choose k of n', md: 'Prime modulus: factorial tables. Any modulus or small n: Pascal’s triangle.' },
        { title: '“At least one of …”', md: 'Inclusion–exclusion over subsets, with lcm, not product.' },
        { title: '“Prove one exists”', md: 'Pigeonhole: more items than boxes. The boxes also find it.' },
        { title: '“Expected number of …”', md: 'Indicators and linearity of expectation.' },
      ],
    },
    blockOf(oldCheatsheet, 'code', 'gcd · lcm · extended Euclid · modular inverse · CRT'),
    blockOf(oldCheatsheet, 'code', 'Fast power, safe mulmod, matrix power (Fibonacci mod m)'),
    blockOf(oldCheatsheet, 'code', 'Factorial tables, nCr mod p, Lucas'),
    blockOf(oldCheatsheet, 'callout', 'The ten bugs that fail hidden tests'),
    blockOf(oldCheatsheet, 'callout', 'Thirty seconds before you code'),
    { t: 'check', title: 'Mixed review', ids: ['math-q-cheat-recognize', 'math-q-cheat-constraints', 'math-q-cheat-needs-inverse', 'math-q-cheat-order-ie', 'math-q-cheat-fib-mod', 'math-q-cheat-lucas'] },
  ],
}

/* ───────────────────────── Chapter test ───────────────────────── */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty questions over the whole chapter.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions over every lesson. Try each one before you look at the hint.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'math-q-t-count', 'math-q-t-mod-neg', 'math-q-t-digit-sum', 'math-q-t-gcd', 'math-q-t-lcm',
        'math-q-t-prime', 'math-q-t-sieve-start', 'math-q-t-divisors', 'math-q-t-phi', 'math-q-t-mod-mul',
        'math-q-t-pow', 'math-q-t-inverse', 'math-q-t-no-inverse', 'math-q-t-ncr', 'math-q-t-stars',
        'math-q-t-pascal', 'math-q-t-pie', 'math-q-t-pigeon', 'math-q-t-expect', 'math-q-t-match',
      ],
    },
  ],
}
