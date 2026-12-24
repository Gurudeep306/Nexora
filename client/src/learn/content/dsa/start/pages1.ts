import type { Page } from '../../../types'

/* Start here, lessons 1–5 (lesson format 2: docs/dsa/LESSON-FORMAT.md). */

export const howThisCourseWorks: Page = {
  id: 'how-this-course-works',
  title: 'How this course works',
  summary: 'Watch the real code run, predict the next step, then write it yourself.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `A program that adds three numbers. Before reading any code, guess: how many steps does the computer take, and what does it remember along the way?`,
    },
    {
      t: 'viz',
      algo: 'st-sum3',
      ask: [{ at: 'add', nth: 1, q: 'st-q-tour-total' }],
      caption: 'Press play. The boxes are the variables; the lit line is the line running now. It will stop once and ask you.',
    },
    {
      t: 'md',
      md: `## How to use every animation

- **Play, pause, step.** Go one step at a time when something surprises you.
- **Change the input** and press Run. The algorithm really runs on your numbers.
- **Switch the language** above the code: pseudocode, C++, Java, Python, JavaScript or C.
- **Predict.** When it pauses, answer before you look.`,
    },
    {
      t: 'idea',
      md: 'Every lesson goes **see it, predict it, code it, check it, practise it**.',
      points: ['Text is short; the picture does the explaining', 'Proofs and details wait under "Go deeper"', 'Practice problems are judged in five languages'],
    },
    {
      t: 'code',
      title: 'The same program, in your language',
      code: {
        cpp: `#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;          // read three numbers
    int total = 0;
    total += a;
    total += b;
    total += c;
    cout << total << "\\n";      // print only the answer
    return 0;
}`,
        java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        int total = 0;
        total += a;
        total += b;
        total += c;
        System.out.println(total);   // print only the answer
    }
}`,
        python: `a, b, c = map(int, input().split())   # read three numbers
total = 0
total += a
total += b
total += c
print(total)                          # print only the answer`,
        js: `const [a, b, c] = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
let total = 0;
total += a;
total += b;
total += c;
console.log(total);   // print only the answer`,
        c: `#include <stdio.h>

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);   /* read three numbers */
    int total = 0;
    total += a;
    total += b;
    total += c;
    printf("%d\\n", total);          /* print only the answer */
    return 0;
}`,
      },
    },
    { t: 'check', ids: ['st-q-tour-output', 'st-q-tour-line', 'st-q-tour-change', 'st-q-tour-order'] },
    {
      t: 'deeper',
      title: 'How the course is laid out, and how progress counts',
      blocks: [
        {
          t: 'md',
          md: `The course has nine levels: **Start here**, Foundations, Core techniques, Linear structures, Trees, Graphs, Paradigms, Advanced, and Interview ready. Each level is a set of chapters, each chapter a set of short lessons, and each chapter ends with a cheatsheet and a chapter test.

A lesson counts as read when you reach its end. A judged problem counts once the judge accepts your code. Quiz answers are saved, and the ones you miss come back later for review.

If you already code comfortably, skim this level and start at Foundations; the chapter test at the end of each chapter tells you quickly whether you can skip it.`,
        },
      ],
    },
  ],
}

export const whatIsAnAlgorithm: Page = {
  id: 'what-is-an-algorithm',
  title: 'What an algorithm is',
  summary: 'Exact steps that turn any valid input into the right output, and why some steps are much faster than others.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Seven cards lie face down. You may turn them over one at a time. How do you find the tallest, and how do you **know** you have it?`,
    },
    {
      t: 'viz',
      algo: 'st-tallest',
      ask: [{ at: 'look', nth: 3, q: 'st-q-max-next' }],
      caption: 'Watch best: it always holds the tallest card seen so far. Each new card is compared with it once.',
    },
    {
      t: 'idea',
      md: 'An **algorithm** is a finite list of exact steps that turns every valid input into the right output.',
      points: ['Exact: anyone, or any computer, does the same thing', 'Finite: it always stops', 'Correct: right for every input, not just the example'],
    },
    {
      t: 'code',
      title: 'The tallest card: read n numbers, print the largest',
      code: {
        cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n; cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long best = a[0];               // the first card
    for (int i = 1; i < n; i++)
        if (a[i] > best) best = a[i];    // keep the taller one
    cout << best << "\\n";
}`,
        java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long best = sc.nextLong();           // the first card
        for (int i = 1; i < n; i++) {
            long x = sc.nextLong();
            if (x > best) best = x;          // keep the taller one
        }
        System.out.println(best);
    }
}`,
        python: `import sys
data = sys.stdin.read().split()
n = int(data[0])
a = list(map(int, data[1:1 + n]))
best = a[0]                 # the first card
for x in a[1:]:
    if x > best:            # keep the taller one
        best = x
print(best)`,
        js: `const d = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = d[0];
let best = d[1];                         // the first card
for (let i = 2; i <= n; i++)
  if (d[i] > best) best = d[i];          // keep the taller one
console.log(best);`,
        c: `#include <stdio.h>

int main(void) {
    int n; scanf("%d", &n);
    long long best; scanf("%lld", &best);   /* the first card */
    for (int i = 1; i < n; i++) {
        long long x; scanf("%lld", &x);
        if (x > best) best = x;              /* keep the taller one */
    }
    printf("%lld\\n", best);
    return 0;
}`,
      },
    },
    {
      t: 'md',
      md: `## Same task, different speed

Guess a secret number from 1 to 64. Guessing 1, 2, 3, … is an algorithm: it always works. Guessing the middle and throwing away half each time is also an algorithm. Watch how many guesses each needs.`,
    },
    {
      t: 'viz',
      algo: 'st-guess',
      ask: [{ at: 'guess', nth: 2, q: 'st-q-guess-range' }],
      caption: 'Solid boxes are the numbers the secret could still be. Each guess rules out half of them.',
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Why this course exists',
      md: 'Both strategies are correct. One needs up to 64 guesses, the other at most 7. **Choosing the faster correct algorithm is what DSA is about.**',
    },
    { t: 'check', ids: ['st-q-alg-props', 'st-q-max-compares', 'st-q-halving-64', 'st-q-alg-order'] },
    {
      t: 'deeper',
      title: 'Why the tallest-card algorithm is always right',
      blocks: [
        {
          t: 'md',
          md: `We prove it with a **loop invariant**: a statement that is true before every turn of the loop.

> After looking at the first k cards, \`best\` is the tallest of those k cards.

- **Start** (k = 1): best is the first card, the tallest of one card.
- **Each turn**: card k + 1 is either taller than best (best becomes it) or not (best stays). Either way best is the tallest of the first k + 1 cards.
- **End** (k = n): best is the tallest of all n cards.

The loop looks at each card once, so it makes exactly n − 1 comparisons. No algorithm can do with fewer: a card never compared could be the tallest.`,
        },
        {
          t: 'md',
          md: `**Halving.** Each wrong guess leaves at most half of the range. From 64 numbers: 32, 16, 8, 4, 2, 1 after six wrong guesses, so the seventh is right. In general it needs about $\\log_2 n$ guesses instead of up to $n$. You will meet this idea again as **binary search**.`,
        },
      ],
    },
  ],
}

export const dryRuns: Page = {
  id: 'dry-runs',
  title: 'Dry runs: think like the computer',
  summary: 'Trace variables line by line on a small input, the skill that finds most bugs.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `What does this print for n = 4721?

\`s = 0; while n > 0: s += n % 10; n = n // 10\`

Don't guess the idea; follow the lines. That is a **dry run**.`,
    },
    {
      t: 'viz',
      algo: 'st-digit-sum',
      ask: [{ at: 'add', nth: 1, q: 'st-q-digit-n' }],
      caption: 'Every box is one variable. A box lights up when its line changes it, with its old value under it. The digits fade as they are peeled off.',
    },
    {
      t: 'idea',
      md: 'A **dry run** is running the code by hand on a small input, writing down every variable after every line.',
      points: ['Trace the start, one middle turn, and the end', 'Watch loop bounds: the first and last turn', 'Try an edge case: 0, one item, negatives'],
    },
    {
      t: 'md',
      md: `## A trace table

On paper, a dry run is a table: one column per variable, one row per step. The animation below builds that table as the loop runs.`,
    },
    {
      t: 'viz',
      algo: 'st-loop-total',
      caption: 'Each row of the table is one turn of the loop: i, then total after adding i.',
    },
    {
      t: 'code',
      title: 'Sum of digits',
      code: {
        cpp: `#include <iostream>
using namespace std;

int main() {
    long long n; cin >> n;
    long long s = 0;
    while (n > 0) {
        s += n % 10;     // last digit
        n /= 10;         // drop it
    }
    cout << s << "\\n";
}`,
        java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long s = 0;
        while (n > 0) {
            s += n % 10;     // last digit
            n /= 10;         // drop it
        }
        System.out.println(s);
    }
}`,
        python: `n = int(input())
s = 0
while n > 0:
    s += n % 10     # last digit
    n //= 10        # drop it
print(s)`,
        js: `let n = Number(require('fs').readFileSync(0, 'utf8').trim());
let s = 0;
while (n > 0) {
  s += n % 10;              // last digit
  n = Math.floor(n / 10);   // drop it
}
console.log(s);`,
        c: `#include <stdio.h>

int main(void) {
    long long n; scanf("%lld", &n);
    long long s = 0;
    while (n > 0) {
        s += n % 10;     /* last digit */
        n /= 10;         /* drop it */
    }
    printf("%lld\\n", s);
    return 0;
}`,
      },
    },
    {
      t: 'md',
      md: `## A dry run catches a bug

This version of "find the largest" starts \`best\` at 0. Predict its output before you play it.`,
    },
    {
      t: 'viz',
      algo: 'st-tallest-bug',
      ask: [{ at: 'look', q: 'st-q-bug-output' }],
      caption: 'All the numbers are negative. Watch whether best ever changes.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Starting values',
      md: 'Start a maximum at the first element, not at 0. Start a minimum at the first element, not at a "big" number you made up.',
    },
    { t: 'check', ids: ['st-q-digit-final', 'st-q-trace-loop', 'st-q-trace-while', 'st-q-loop-count', 'st-q-dry-why'] },
    {
      t: 'deeper',
      title: 'Why n % 10 and n / 10 peel digits',
      blocks: [
        {
          t: 'md',
          md: `Any whole number can be written as $n = 10q + r$ with $0 \\le r < 10$. Here $r$ is the last digit and $q$ is the number with that digit removed. So \`n % 10\` gives $r$ and \`n / 10\` (whole-number division) gives $q$.

The loop stops because $q < n$ whenever $n > 0$: n gets strictly smaller every turn and cannot go below 0. A loop that always makes a whole number smaller and stops at 0 always ends.

For n = 0 the loop never runs and the answer is 0, which is right. For negative n the loop also never runs, so a problem with negative input needs \`n = abs(n)\` first.`,
        },
      ],
    },
  ],
}

export const pseudocode: Page = {
  id: 'pseudocode',
  title: 'Pseudocode: plan before you code',
  summary: 'Write the steps in plain, exact words; decisions with if / else-if, repetition with loops.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `A teacher gives A for 90 and above, B for 75 and above, C for 60, D for 40, F below. Write the steps so that a computer can never be unsure which grade to give.`,
    },
    {
      t: 'viz',
      algo: 'st-grade',
      ask: [{ at: 'check', nth: 2, q: 'st-q-grade-next' }],
      caption: 'Conditions are checked top to bottom. The first true one wins; the rest are never looked at.',
    },
    {
      t: 'idea',
      md: '**Pseudocode** is the algorithm in plain words, exact enough to turn line by line into any language.',
      points: ['Decide with if / else if / else', 'Repeat with for (known count) or while (until a condition)', 'Name the input and the output first'],
    },
    {
      t: 'md',
      md: `## Three building blocks

Every algorithm in this course is built from three things: **do in order** (one line after another), **decide** (if / else) and **repeat** (loops). Here is "decide" inside "repeat": count the even numbers.`,
    },
    {
      t: 'viz',
      algo: 'st-count-evens',
      ask: [{ at: 'check', nth: 4, q: 'st-q-evens-count' }],
      caption: 'Even numbers are counted; odd ones fade out and are skipped.',
    },
    {
      t: 'code',
      title: 'Marks to grade',
      code: {
        cpp: `#include <iostream>
using namespace std;

int main() {
    int marks; cin >> marks;
    char g;
    if (marks >= 90) g = 'A';
    else if (marks >= 75) g = 'B';
    else if (marks >= 60) g = 'C';
    else if (marks >= 40) g = 'D';
    else g = 'F';
    cout << g << "\\n";
}`,
        java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        char g;
        if (marks >= 90) g = 'A';
        else if (marks >= 75) g = 'B';
        else if (marks >= 60) g = 'C';
        else if (marks >= 40) g = 'D';
        else g = 'F';
        System.out.println(g);
    }
}`,
        python: `marks = int(input())
if marks >= 90: g = 'A'
elif marks >= 75: g = 'B'
elif marks >= 60: g = 'C'
elif marks >= 40: g = 'D'
else: g = 'F'
print(g)`,
        js: `const marks = Number(require('fs').readFileSync(0, 'utf8').trim());
let g;
if (marks >= 90) g = 'A';
else if (marks >= 75) g = 'B';
else if (marks >= 60) g = 'C';
else if (marks >= 40) g = 'D';
else g = 'F';
console.log(g);`,
        c: `#include <stdio.h>

int main(void) {
    int marks; scanf("%d", &marks);
    char g;
    if (marks >= 90) g = 'A';
    else if (marks >= 75) g = 'B';
    else if (marks >= 60) g = 'C';
    else if (marks >= 40) g = 'D';
    else g = 'F';
    printf("%c\\n", g);
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Odd numbers below zero',
      md: 'In C, C++, Java and JavaScript, `-3 % 2` is `-1`. Test odd with `x % 2 != 0`, never `x % 2 == 1`.',
    },
    { t: 'check', ids: ['st-q-grade-reversed', 'st-q-max3-fill', 'st-q-leap', 'st-q-odd-negative'] },
    {
      t: 'deeper',
      title: 'Flowcharts, and turning pseudocode into code',
      blocks: [
        {
          t: 'complexity',
          title: 'Flowchart shapes',
          rows: [
            { op: 'Oval', time: 'Start / end', note: 'where the algorithm begins and stops' },
            { op: 'Parallelogram', time: 'Input / output', note: 'read n, print the answer' },
            { op: 'Rectangle', time: 'Process', note: 'total ← total + x' },
            { op: 'Diamond', time: 'Decision', note: 'marks ≥ 90? with a yes and a no arrow' },
          ],
        },
        {
          t: 'md',
          md: `Flowcharts are useful for drawing one tricky decision; pseudocode is better for everything else because it is shorter and maps line by line onto code.

**Turning pseudocode into code:** \`for i ← 1 to n\` becomes \`for (int i = 1; i <= n; i++)\` in C, C++, Java and JavaScript and \`for i in range(1, n + 1)\` in Python. \`x ← y\` is assignment (\`=\`); \`x = y\` in a condition is comparison (\`==\`, or \`===\` in JavaScript). \`div\` is whole-number division: \`/\` on integers in C, C++ and Java, \`//\` in Python, \`Math.floor(a / b)\` in JavaScript for non-negative numbers.`,
        },
      ],
    },
  ],
}

export const readingAProblem: Page = {
  id: 'reading-a-problem',
  title: 'Reading a problem: input, output, constraints',
  summary: 'How judged input arrives, what the output must look like, and what the limits tell you.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A problem says: "The first line has n. The second line has n integers, each at most 10⁹. n ≤ 2·10⁵. Print their sum." Hidden in those lines: how to read, which type to use, and how fast you must be.`,
    },
    {
      t: 'viz',
      algo: 'st-read-input',
      ask: [{ at: 'item', nth: 2, q: 'st-q-read-next' }],
      caption: 'Input is one stream of tokens. Line breaks and spaces only separate them; the program reads them left to right.',
    },
    {
      t: 'idea',
      md: 'Read a problem in three passes: **input format, output format, constraints**.',
      points: ['Constraints decide the approach: n ≤ 2·10⁵ means about n log n', 'Value limits decide the type: sums past 2·10⁹ need 64 bits', 'Print exactly what is asked, nothing more'],
    },
    {
      t: 'complexity',
      title: 'What the limit on n tells you (about 10⁸ simple steps a second)',
      rows: [
        { op: 'n ≤ 10–12', time: 'O(n!)', note: 'try every order' },
        { op: 'n ≤ 20–25', time: 'O(2ⁿ)', note: 'try every subset' },
        { op: 'n ≤ 500', time: 'O(n³)', note: 'three nested loops' },
        { op: 'n ≤ 5,000', time: 'O(n²)', note: 'every pair' },
        { op: 'n ≤ 2·10⁵ to 10⁶', time: 'O(n log n) or O(n)', note: 'sort, or one pass' },
        { op: 'n ≤ 10¹⁸', time: 'O(log n) or O(1)', note: 'a formula or halving' },
      ],
    },
    {
      t: 'code',
      title: 'Read n and n numbers fast, print the sum',
      code: {
        cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);   // fast input and output
    cin.tie(nullptr);
    int n; cin >> n;
    long long sum = 0;             // up to 2e5 * 1e9 = 2e14
    for (int i = 0; i < n; i++) { long long x; cin >> x; sum += x; }
    cout << sum << "\\n";
}`,
        java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StreamTokenizer st = new StreamTokenizer(br);   // fast for numbers below 2^53
        st.nextToken(); int n = (int) st.nval;
        long sum = 0;
        for (int i = 0; i < n; i++) { st.nextToken(); sum += (long) st.nval; }
        System.out.println(sum);
    }
}`,
        python: `import sys

def main():
    data = sys.stdin.buffer.read().split()   # read everything at once
    n = int(data[0])
    print(sum(map(int, data[1:1 + n])))

main()`,
        js: `const data = require('fs').readFileSync(0, 'utf8').split(/\\s+/).filter(Boolean);
const n = Number(data[0]);
let sum = 0;   // exact up to 2^53 ≈ 9e15, enough for 2e14
for (let i = 1; i <= n; i++) sum += Number(data[i]);
console.log(String(sum));`,
        c: `#include <stdio.h>

int main(void) {
    int n; scanf("%d", &n);
    long long sum = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); sum += x; }
    printf("%lld\\n", sum);
    return 0;
}`,
      },
    },
    { t: 'check', ids: ['st-q-constraint-ops', 'st-q-overflow-type', 'st-q-match-n', 'st-q-io-exact', 'st-q-tokens'] },
    {
      t: 'deeper',
      title: 'Number sizes, many test cases, and fast input',
      blocks: [
        {
          t: 'complexity',
          title: 'Integer types',
          rows: [
            { op: '32-bit int', time: '±2.1·10⁹', note: 'int in C, C++, Java' },
            { op: '64-bit integer', time: '±9.2·10¹⁸', note: 'long long (C, C++), long (Java)' },
            { op: 'Python int', time: 'no limit', note: 'grows as needed, but slower' },
            { op: 'JavaScript number', time: 'exact to ±9·10¹⁵', note: '2⁵³; use BigInt beyond' },
          ],
        },
        {
          t: 'md',
          md: `**Many test cases.** Input often starts with T, then T separate cases. Read T, loop T times, and create fresh variables inside the loop so nothing carries over. When the statement bounds "the sum of n over all test cases", that sum is what your time must fit.

**Fast input.** For 10⁵ numbers or more, slow reading alone can exceed the time limit: use \`ios::sync_with_stdio(false)\` in C++, a \`BufferedReader\` or a byte reader in Java, \`sys.stdin.buffer.read()\` in Python, and read the whole input at once in JavaScript.`,
        },
      ],
    },
  ],
}
