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
      t: 'why',
      problem: 'Thousands of students sit the same test. You have about an hour for a few short problems, and a computer marks them.',
      first: 'Learn the answers to old questions by heart.',
      hurts: 'The next test asks for a different shape or a different rule, and a remembered program no longer fits. One changed line, and the output is wrong.',
      idea: 'The questions belong to a **few small families**. Learn how to work out a pattern from its rows, and how to take a number apart. Then a new shape is only a new formula.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Test case', md: 'One input with its right output. Your program is run on many of them.' },
        { term: 'Pattern question', md: '"Print this shape made of stars or numbers."' },
        { term: 'mod (%)', md: 'What is left after dividing: 1234 % 10 is 4.' },
        { term: 'Armstrong number', md: 'The sum of its digits, each raised to the number of digits, gives the number itself. 153 is one.' },
      ],
    },
    { t: 'viz', algo: 'co-check-digit', caption: 'One loop takes the number apart. Change a digit, and see whether the check notices.' },
    {
      t: 'think',
      items: [
        { ask: 'Hundreds of old questions. What do they share?', md: 'Most are either a shape made of stars and numbers, or a number that has to be taken apart.' },
        { ask: 'How do I get a shape into a program?', md: 'Do not look at the shape. Look at **one row** and count: how many spaces, how many stars? Do the same for the next row.' },
        { ask: 'And then?', md: 'Compare the counts with the number of the row. 3, 2, 1, 0 spaces in rows 1 to 4: that is 4 minus the row.' },
        { ask: 'How do I take a number apart?', md: 'The last digit is what is left after dividing by 10. Dividing by 10 drops it. Repeat until nothing is left.' },
        { ask: 'So what is the method?', md: 'Small table first, then the formula, then one loop for each column. A new question is only a **new formula**.' },
      ],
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
      t: 'idea',
      md: '**Every pattern is a table of counts per row.** Fill in the table for rows 1, 2 and 3, find the formula, then write one loop per column of the table.',
      points: ['Spaces usually fall by one per row: n − i', 'Stars often grow by two: 2i − 1', 'Numbers in a row are a second loop variable'],
    },
    {
      t: 'steps',
      title: 'By hand: is 153 an Armstrong number?',
      items: [
        { title: 'Count the digits', md: 'Three, so each digit is raised to the power 3.' },
        { title: 'Take the last digit', md: '153 % 10 = 3, and 3³ = 27. Then 153 / 10 leaves 15.' },
        { title: 'Take the next', md: '15 % 10 = 5, and 5³ = 125. The sum is 152, and 1 is left.' },
        { title: 'Take the last one', md: '1³ = 1. The sum is 153, and nothing is left.' },
        { title: 'Compare with the original', md: '153 = 153, so yes. Keep a copy of n, because the loop has used it up.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Check digits', md: 'The last digit of a card number is worked out from the others by taking them apart, to catch typing mistakes.' },
        { place: 'Printed reports', md: 'Lining up a table is the pattern question again: how many spaces, then how many characters.' },
        { place: 'Number systems', md: 'The same loop with 2 in place of 10 gives the binary digits.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A shape from a table',
          ask: 'Row 1: 1 star, row 2: 3 stars, row 3: 5 stars, with 4 rows in the middle of the screen. How many spaces and stars does row r have?',
          work: [
            'Stars: 1, 3, 5, so two more each time: 2r − 1.',
            'Row 4 has 7 stars and no space. Row 1 has 3 spaces.',
            'Spaces: 3, 2, 1, 0.',
          ],
          answer: '4 − r spaces and 2r − 1 stars',
        },
        {
          title: 'Is it the same backwards?',
          ask: 'Turn 1221 round with % and /, and compare.',
          work: [
            'r = 0. Digit 1: r = 1. Digit 2: r = 12.',
            'Digit 2: r = 122. Digit 1: r = 1221.',
            'Each step is r = r × 10 + digit.',
          ],
          answer: 'yes, 1221 is a palindrome',
        },
      ],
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
      t: 'why',
      problem: 'Given a text of 10⁵ letters, find the first letter that appears only once.',
      first: 'For each letter, look through the whole text for another one like it.',
      hurts: 'That is up to 10⁵ × 10⁵ = 10¹⁰ looks. The small tests pass, and the large ones run out of time.',
      idea: 'The text is read again and again for the same thing. Read it once and **keep a tally**, as when counting votes. After that, every question about a letter is one look.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Frequency table', md: 'For each value, how often it appears.' },
        { term: 'Pass', md: 'One walk over the data from start to end.' },
        { term: 'In place', md: 'Changing the array itself, without a second one.' },
        { term: 'Anagram', md: 'The same letters in another order: *listen* and *silent*.' },
      ],
    },
    { t: 'viz', algo: 'co-votes', caption: 'The papers are read once. After that, the board answers every question.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the simple way read again and again?', md: 'The whole text, once for each letter. The text does not change, so it says the same thing every time.' },
        { ask: 'What do I want to know about each letter?', md: 'One number: how often it comes. So write that number down once.' },
        { ask: 'Where do I write it, so that I find it at once?', md: 'On a board with one place for each letter. For the letters a to z, 26 places are enough.' },
        { ask: 'Can I decide while I am counting?', md: 'Often not. The first letter looks lonely until its partner comes, and that may be at the very end.' },
        { ask: 'So what is the method?', md: 'One walk to **count**, then a second one to decide. Two walks are still far less than one for each letter.' },
      ],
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
      t: 'steps',
      title: 'By hand: the second largest of 4, 9, 9, 2, 7',
      items: [
        { title: 'Start', md: 'Nothing is known yet: first and second are both empty.' },
        { title: '4, then 9', md: '4 becomes first. 9 is larger, so 4 moves down to second, and 9 is first.' },
        { title: '9 again', md: 'It is equal to first. Skip it, or second would wrongly become 9.' },
        { title: '2', md: 'It is smaller than second. Nothing changes.' },
        { title: '7', md: 'It lies between 4 and 9, so second becomes 7. The answer is 7, after one pass.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Counting votes', md: 'One tally per candidate, one pass over the ballots.' },
        { place: 'Finding doubles in a list', md: 'A shop that checks its customer list for repeated numbers uses the same table.' },
        { place: 'Word counts', md: 'The most used words of a text come from a map from word to count.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The same letters?',
          ask: 'Can "listen" be turned into "silent"? How do you check that without trying out orders?',
          work: [
            'Count the letters of the first word: one each of l, i, s, t, e, n.',
            'Take one away for each letter of the second word.',
            'Every count must end at 0.',
          ],
          answer: 'yes, all counts are 0',
        },
        {
          title: 'Which number is missing?',
          ask: 'The numbers 1 to 6 should be there, but only 3, 1, 6, 2, 5 came. Which is missing, without sorting?',
          work: [
            '1 + 2 + 3 + 4 + 5 + 6 = 21.',
            '3 + 1 + 6 + 2 + 5 = 17.',
            '21 − 17.',
          ],
          answer: '4',
        },
      ],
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
      t: 'why',
      problem: 'You get three problems and 90 minutes, and nobody to ask. The hidden tests go up to 10⁵ values.',
      first: 'Write the first correct idea for each problem, and submit it.',
      hurts: 'Trying every stretch of 10⁵ values means 5·10⁹ of them. Such a program passes the small tests, and then times out on all the others.',
      idea: 'Read the **limits first**. They tell you which speed is needed. Then look for the thing you compute again and again, and remember it in a map.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Online assessment (OA)', md: 'A timed coding test in the browser, before any interview.' },
        { term: 'Time limit exceeded', md: 'The program was stopped because it took too long, even if its answer was right.' },
        { term: 'Prefix sum', md: 'The total from the start up to here.' },
        { term: 'Remainder', md: 'What is left after dividing by k. Two totals with the same remainder differ by a multiple of k.' },
      ],
    },
    { t: 'viz', algo: 'co-bank', caption: 'Do not look for stretches. Look for the same number twice.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the simple way do?', md: 'It takes each start, and adds up to each end. For 10⁵ values these are billions of stretches.' },
        { ask: 'What is worked out again and again?', md: 'Sums that begin at the same place. A **running total** has them all: one stretch is one total minus another.' },
        { ask: 'When is a stretch 0?', md: 'When both totals are equal. So the question about stretches has become a question about equal numbers.' },
        { ask: 'How do I find equal numbers quickly?', md: 'A map: how often did this total come before? Each earlier one gives a stretch that ends here.' },
        { ask: 'So what is the method?', md: 'One walk with a running total and a map. For "can be divided by k", keep only the **remainder** of the total.' },
      ],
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
      t: 'steps',
      title: 'By hand: 4 5 0 −2 −3 1, stretches whose sum is divisible by 5',
      items: [
        { title: 'Running totals', md: '0 at the start, then 4, 9, 9, 7, 4, 5.' },
        { title: 'Remainders by 5', md: '0, then 4, 4, 4, 2, 4, 0.' },
        { title: 'What a match means', md: 'Totals 4 and 9 both leave 4, so the stretch between them has the sum 5.' },
        { title: 'Count the pairs', md: 'The remainder 4 appears four times, which gives 6 pairs. The remainder 0 appears twice, which gives 1.' },
        { title: 'Answer', md: '7 stretches, after one walk. Trying all of them would check 21.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Bank statements', md: '"Between which two days did the balance change by exactly this amount?" compares running totals.' },
        { place: 'Large files', md: 'In a program that reads millions of lines, slow reading can cost more than the method itself.' },
        { place: 'Real services', md: 'Requests have time limits too. An answer that comes too late is no answer.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'As many wins as losses',
          ask: 'W L L W W L. How many stretches have as many wins as losses?',
          work: [
            'Count a win as +1, and a loss as −1. Now a sum of 0 is wanted.',
            'Totals: 0, 1, 0, −1, 0, 1, 0.',
            '0 comes 4 times: 6 pairs. 1 comes twice: 1 pair.',
          ],
          answer: '7 stretches',
        },
        {
          title: 'Will it fit?',
          ask: '100,000 values of up to 1,000,000,000 are added up. Which kind of number do you need?',
          work: [
            '10⁵ × 10⁹ = 10¹⁴.',
            'A 32-bit number ends at about 2.1 × 10⁹.',
            'A 64-bit number goes up to about 9.2 × 10¹⁸.',
          ],
          answer: '64 bits',
        },
      ],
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
