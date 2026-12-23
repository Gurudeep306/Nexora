import type { Page } from '../../../types'

/* Company rounds, lessons 1–3: service-company tests, their arrays and strings, product-company assessments. */

export const serviceTests: Page = {
  id: 'service-tests',
  title: 'Service-company online tests',
  summary: 'The mass-hiring test: what its coding section asks, and the two skills behind most of it, patterns and digits.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Large service companies hire freshers in big batches through one online test. Its coding questions are short and repeat the same few families: **print a pattern, take a number apart, count things in an array or a string.** Learn the families and most questions become familiar.`,
    },
    {
      t: 'steps',
      title: 'What the test usually looks like',
      items: [
        { title: 'Sections', md: 'Aptitude, reasoning and English first; one to three coding questions after them.' },
        { title: 'Time', md: 'Roughly 30 to 90 minutes for the coding part, shared between the questions.' },
        { title: 'Judging', md: 'Hidden test cases. Marks are often given per test case passed, so a partly right answer still scores.' },
        { title: 'Your check', md: 'Formats change every year. Read the company\'s own current hiring page before the test.' },
      ],
    },
    {
      t: 'viz',
      algo: 'co-pattern-grid',
      caption: 'Write the two counts for row i first (spaces, then stars); the loops follow from them.',
      ask: [{ at: 'space', nth: 3, q: 'co-q-stars-row3' }],
    },
    {
      t: 'idea',
      md: '**Every pattern is a table of counts per row.** Fill in the table for rows 1, 2 and 3, find the formula, then write one loop per column of the table.',
      points: ['Spaces usually fall by one per row: n − i', 'Stars often grow by two: 2i − 1', 'Numbers in a row are a second loop variable'],
    },
    {
      t: 'md',
      md: `**Numbers come apart the same way every time.** \`m % 10\` is the last digit and \`m / 10\` drops it. One loop gives the digit count, the digit sum, the reverse, palindromes and Armstrong numbers.`,
    },
    {
      t: 'viz',
      algo: 'co-digits',
      caption: 'Take the last digit, push it onto rev, drop it from m. When m reaches 0, rev holds the digits reversed.',
      ask: [{ at: 'take', nth: 2, q: 'co-q-digit-second' }],
    },
    {
      t: 'code',
      title: 'Is n an Armstrong number? (sum of digits, each to the power of the digit count)',
      code: {
        cpp: `bool armstrong(long long n) {
    int k = 0;
    for (long long m = n; m > 0; m /= 10) k++;       // count the digits
    long long sum = 0;
    for (long long m = n; m > 0; m /= 10) {
        long long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;           // d to the power k
        sum += p;
    }
    return sum == n;
}`,
        java: `static boolean armstrong(long n) {
    int k = 0;
    for (long m = n; m > 0; m /= 10) k++;            // count the digits
    long sum = 0;
    for (long m = n; m > 0; m /= 10) {
        long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;           // d to the power k
        sum += p;
    }
    return sum == n;
}`,
        python: `def armstrong(n):
    k = len(str(n))                     # count the digits
    return n == sum(int(d) ** k for d in str(n))`,
        js: `function armstrong(n) {
  let k = 0;
  for (let m = n; m > 0; m = Math.floor(m / 10)) k++;   // count the digits
  let sum = 0;
  for (let m = n; m > 0; m = Math.floor(m / 10)) sum += (m % 10) ** k;
  return sum === n;
}`,
        c: `int armstrong(long long n) {
    int k = 0;
    for (long long m = n; m > 0; m /= 10) k++;        /* count the digits */
    long long sum = 0;
    for (long long m = n; m > 0; m /= 10) {
        long long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;            /* d to the power k */
        sum += p;
    }
    return sum == n;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Partial marks are real marks',
      md: 'If the clean solution will not come, submit a simple correct one first. Per-test scoring rewards every case it passes; improve it afterwards if time is left.',
    },
    { t: 'check', ids: ['co-q-service-sections', 'co-q-pattern-formula', 'co-q-digit-count', 'co-q-partial-first'] },
    {
      t: 'deeper',
      title: 'Input traps in online judges',
      blocks: [
        {
          t: 'md',
          md: `**Read exactly what the statement says.** If it says "the first line holds n, then n numbers", the numbers may arrive on one line or several: read numbers, not lines. Print nothing extra: no "Enter n" prompts and no labels, because the judge compares your output with the expected text.

**Zero and negatives.** \`while (m > 0)\` never runs for 0, so 0 has digit count 0 by that loop. Handle it before the loop. For negatives, work on the absolute value and put the sign back.`,
        },
      ],
    },
  ],
}

export const serviceArraysStrings: Page = {
  id: 'service-arrays-strings',
  title: 'Arrays and strings, counted',
  summary: 'Frequency tables, second largest, rotations and the first unique letter: one pass, a small table, no nested loops.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `The second family of test questions works on an array or a string: count, find, reverse, rotate, remove duplicates. Nearly all of them fall to one tool: **a counting table filled in one pass**, then read in a second.`,
    },
    {
      t: 'viz',
      algo: 'co-first-unique',
      caption: 'Pass 1 fills the counts. Pass 2 walks the string in order and stops at the first count of 1.',
      ask: [{ at: 'scan', nth: 3, q: 'co-q-first-unique-stop' }],
    },
    {
      t: 'idea',
      md: '**Count first, decide second.** A table of 26 counts (letters) or a hash map (any values) turns "does it repeat?" from a loop into one look-up.',
      points: ['Letters: an array of 26 counts', 'Digits: an array of 10', 'Anything else: a hash map, or sort first'],
    },
    {
      t: 'md',
      md: `**Second largest** needs no sorting: keep \`first\` and \`second\` while walking once. A larger value pushes \`first\` down into \`second\`; a value strictly between them replaces \`second\`; equal values are skipped so the answer is distinct.`,
    },
    {
      t: 'code',
      title: 'Second largest distinct value in one pass (or −1)',
      code: {
        cpp: `long long secondLargest(const vector<long long>& a) {
    const long long NONE = LLONG_MIN;
    long long first = NONE, second = NONE;
    for (long long x : a) {
        if (x > first) { second = first; first = x; }      // new largest
        else if (x < first && x > second) second = x;      // between the two
    }
    return second == NONE ? -1 : second;
}`,
        java: `static long secondLargest(long[] a) {
    final long NONE = Long.MIN_VALUE;
    long first = NONE, second = NONE;
    for (long x : a) {
        if (x > first) { second = first; first = x; }      // new largest
        else if (x < first && x > second) second = x;      // between the two
    }
    return second == NONE ? -1 : second;
}`,
        python: `def second_largest(a):
    first = second = None
    for x in a:
        if first is None or x > first:
            first, second = x, first                     # new largest
        elif x < first and (second is None or x > second):
            second = x                                   # between the two
    return -1 if second is None else second`,
        js: `function secondLargest(a) {
  let first = -Infinity, second = -Infinity;
  for (const x of a) {
    if (x > first) { second = first; first = x; }        // new largest
    else if (x < first && x > second) second = x;        // between the two
  }
  return second === -Infinity ? -1 : second;
}`,
        c: `long long second_largest(const long long *a, int n) {
    const long long NONE = LLONG_MIN;
    long long first = NONE, second = NONE;
    for (int i = 0; i < n; i++) {
        if (a[i] > first) { second = first; first = a[i]; }        /* new largest */
        else if (a[i] < first && a[i] > second) second = a[i];     /* between the two */
    }
    return second == NONE ? -1 : second;
}`,
      },
    },
    {
      t: 'md',
      md: `**Rotate by k** in place with three reversals: reverse the whole array, then the first k, then the rest. Take \`k % n\` first, so a rotation by n + 2 is a rotation by 2.`,
    },
    { t: 'check', ids: ['co-q-count-table', 'co-q-second-equal', 'co-q-rotate-mod', 'co-q-anagram-count'] },
    {
      t: 'deeper',
      title: 'Why three reversals rotate an array',
      blocks: [
        {
          t: 'md',
          md: `Write the array as $A\\,B$, where $B$ is the last $k$ values. Rotating right by $k$ should give $B\\,A$. Reversing everything gives $B^R A^R$ (each part reversed, and the order swapped). Reversing the first $k$ values turns $B^R$ back into $B$, and reversing the rest turns $A^R$ into $A$: the result is $B\\,A$. Each value moves at most twice, so it is $O(n)$ time and $O(1)$ extra space.`,
        },
      ],
    },
  ],
}

export const productOa: Page = {
  id: 'product-oa',
  title: 'Product-company online assessments',
  summary: 'Two to four harder problems with large hidden tests: the constraints decide the method, and one pass with a map is the most common answer.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Product companies often start with an online assessment: two to four problems, about 60 to 120 minutes, hidden tests with large inputs. A correct but slow solution passes the small tests and times out on the rest, so **reading the constraints first** matters more here than anywhere.`,
    },
    {
      t: 'viz',
      algo: 'co-mod-prefix',
      caption: 'A classic assessment problem: count the stretches whose sum is divisible by k. Equal remainders of prefix sums mark each one.',
      ask: [{ at: 'add', nth: 3, q: 'co-q-mod-add' }],
    },
    {
      t: 'idea',
      md: '**Turn "count the stretches" into "count equal earlier values".** A stretch is a difference of two prefix sums; a map of what came before answers each step in O(1).',
      points: ['Sum equal to k: look for P − k', 'Divisible by k: look for the same remainder', 'Equal numbers of 0s and 1s: map 0 to −1, look for the same sum'],
    },
    {
      t: 'md',
      md: `**Read the limits, then pick.** With n up to 10⁵ or more, only O(n) or O(n log n) fit in a second or two. Values up to 10⁹ summed over 10⁵ items pass $2^{31}$: use 64-bit. Many lines of input need fast reading.`,
    },
    {
      t: 'code',
      title: 'Fast input and output',
      code: {
        cpp: `int main() {
    ios::sync_with_stdio(false);   // stop syncing with C streams
    cin.tie(nullptr);              // do not flush cout before every read
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    // ... solve, and build the output in one string before printing
}`,
        java: `public static void main(String[] args) throws IOException {
    StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
    st.nextToken(); int n = (int) st.nval;          // exact for values up to 2^53
    StringBuilder out = new StringBuilder();         // print once at the end
    // ... solve
    System.out.print(out);
}`,
        python: `import sys

def main():
    data = sys.stdin.buffer.read().split()   # read everything at once
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    # ... solve, then print once
    sys.stdout.write('\\n'.join(map(str, a)) + '\\n')

main()`,
        js: `const data = require('fs').readFileSync(0, 'utf8').split(/\\s+/).filter(Boolean);
let p = 0;
const n = Number(data[p++]);
const a = [];
for (let i = 0; i < n; i++) a.push(Number(data[p++]));   // BigInt above 2^53
// ... solve, then one console.log with join('\\n')`,
        c: `int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;   /* scanf is fast enough for 10^6 numbers */
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    /* ... solve, print with printf */
    free(a);
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Order of attack',
      md: 'Read every problem first (five minutes). Solve the one you are surest of, submit, then the next. A full score on two beats half-scores on four.',
    },
    { t: 'check', ids: ['co-q-oa-limits', 'co-q-oa-overflow', 'co-q-oa-pattern', 'co-q-oa-order'] },
    {
      t: 'deeper',
      title: 'Why equal remainders mean divisible',
      blocks: [
        {
          t: 'md',
          md: `Let $P_j$ be the sum of the first $j$ values. The stretch $a[i+1..j]$ sums to $P_j - P_i$. It is divisible by $k$ exactly when $P_j \\equiv P_i \\pmod k$. So the number of good stretches ending at $j$ is the number of earlier prefix sums (including $P_0 = 0$) with the same remainder as $P_j$. In C++, Java, JavaScript and C, \`%\` of a negative number is negative or zero: use \`((P % k) + k) % k\`. Python's \`%\` is already non-negative.`,
        },
      ],
    },
  ],
}
