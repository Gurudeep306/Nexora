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
      md: 'Your phone finds one name among 2,000 contacts while you are still typing. A map app picks one route out of millions in about a second. The computer is fast, but speed alone does not explain it. **What is the program doing that is so clever?**',
    },
    {
      t: 'why',
      title: 'Why this subject exists',
      problem: 'A program works on data: names, marks, roads, messages. When the data grows from 100 items to 10 crore, the same program that felt instant can take hours.',
      first: 'Buy a faster computer, or write any code that gives the right answer.',
      hurts: 'A computer twice as fast only halves the wait. If the method compares every item with every other item, ten times the data means a hundred times the work.',
      idea: 'Change the **method**. Keep the data in a shape that suits the question (a **data structure**), and take fewer steps to the answer (an **algorithm**). That is DSA.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Data structure', md: 'A way of arranging data so that some questions become quick. A phone book sorted by name is one.' },
        { term: 'Algorithm', md: 'Exact steps that turn an input into the right answer. A recipe is close, if nothing in it is left to taste.' },
        { term: 'Program', md: 'An algorithm written in a language a computer can run.' },
        { term: 'Variable', md: 'A named box that holds one value. The program can read it or replace it.' },
      ],
    },
    { t: 'viz', algo: 'st-library', caption: 'The same books and the same question. Watch how much one good arrangement saves.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the computer do that I would not?', md: 'Nothing magic. It can only look at one thing, compare two things, and move one thing. It does so very fast.' },
        { ask: 'Then why is one program slow and another quick?', md: 'They take a different **number of steps**. In the pile every look ruled out one book. On the shelf one look ruled out half of them.' },
        { ask: 'What made the shelf better?', md: 'Somebody put it in order before. Work done once, in arranging, is saved again at every search.' },
        { ask: 'So what do I ask of a new problem?', md: 'Which question will be asked again and again? Which arrangement answers it in few steps? That is how you will choose a **data structure** and an **algorithm** in every chapter.' },
      ],
    },
    {
      t: 'md',
      md: `## The whole subject on one page

| What you need to do | What helps | Where you see it |
|---|---|---|
| Reach item number i | array | seats in a hall |
| Look a thing up by name | hash map | phone contacts |
| Undo the last action | stack | text editor |
| Serve in order of arrival | queue | printer |
| Always take the most urgent | heap | hospital desk |
| Keep things sorted while they change | search tree | price lists |
| Find a way through connections | graph | maps |
| Avoid solving the same part twice | dynamic programming | spelling correction |`,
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
      points: ['First the reason, then the picture, then the code', 'Proofs and details wait under "Go deeper"', 'Practice problems are judged in five languages'],
    },
    {
      t: 'steps',
      title: 'One small program, by hand: add 4, 7 and 2',
      items: [
        { title: 'Read the input', md: 'Three boxes are filled: `a = 4`, `b = 7`, `c = 2`.' },
        { title: 'Start the total', md: '`total = 0`, because nothing has been added yet.' },
        { title: 'Add one at a time', md: '`total` becomes 4, then 11, then 13. The old value is gone each time; only the new one stays in the box.' },
        { title: 'Print the answer', md: 'The program prints 13. The animation above does these same moves on your numbers.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'A dictionary',
          ask: 'A dictionary has 1,000 pages. You open it in the middle, and keep the half that can hold your word. How many openings at most?',
          work: ['Each opening halves the pages: 1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1.', 'That is 10 halvings.'],
          answer: 'about 10, and not 1,000',
        },
        {
          title: 'Which arrangement?',
          ask: 'A help desk must always call the person who has waited longest. Which row of the table fits?',
          work: ['The question that repeats is "who came first?"', 'That is serving in order of arrival.'],
          answer: 'a queue',
        },
        {
          title: 'A faster computer',
          ask: 'A method compares every item with every other one. For 1,000 items it takes 1 second. How long for 10,000 items? And on a computer twice as fast?',
          work: ['Ten times the items make 10 · 10 = 100 times the pairs: 100 seconds.', 'Twice as fast: 50 seconds. The better machine did not save the method.'],
          answer: '100 seconds, and 50 seconds',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Searching contacts', md: 'Names kept in order, so most of them never have to be looked at.' },
        { place: 'Maps', md: 'Roads stored as a graph, and a shortest-path algorithm that runs on it.' },
        { place: 'Undo in an editor', md: 'A stack: the last thing done is the first thing undone.' },
        { place: 'Coding interviews', md: 'A small problem that has a slow answer and a fast one. You are asked to find the fast one and say why it works.' },
      ],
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
      md: 'A sports teacher wants the tallest student for the basketball team. Seven students stand behind a curtain and step out one at a time. How do you find the tallest, and how do you **know** you have the right one?',
    },
    {
      t: 'why',
      problem: 'You can see at a glance who is tallest in a group of seven. A computer cannot glance. It can look at **one** value, or compare **two**, and nothing more.',
      first: 'Tell it "pick the tallest one".',
      hurts: 'That says what you want, not how to get it. A computer follows steps. A step it cannot carry out exactly is no step at all.',
      idea: 'Break the wish into moves so small that no judgement is left: look at one, compare it with the best so far, keep the taller. Such a list of moves is an algorithm.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Input', md: 'What the steps are given. Here: the seven heights.' },
        { term: 'Output', md: 'What they must hand back. Here: the largest height.' },
        { term: 'Step', md: 'One simple action, such as reading a value or comparing two of them.' },
        { term: 'Best so far', md: 'The largest value seen up to now, kept in a variable while we go on looking.' },
      ],
    },
    { t: 'viz', algo: 'st-robot', caption: 'The robot follows the letters and nothing else. Change one letter and press Run.' },
    {
      t: 'think',
      items: [
        { ask: 'I can see the tallest child at once. Why write steps?', md: 'Your eyes see seven children together. The computer sees **one value at a time**. So ask what you would do if they came out from behind the curtain one by one.' },
        { ask: 'When a new child steps out, what must I still know?', md: 'Not everybody from before. Only the tallest so far. One box is enough.' },
        { ask: 'What do I do with the new child?', md: 'Compare it with that box. If it is taller, it takes the place in the box. If not, forget it.' },
        { ask: 'How do I know that I am right at the end?', md: 'After each child the box holds the tallest of **all seen so far**. When all were seen, that is the tallest of all. A fact that stays true after each step is what makes you sure.' },
      ],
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
      t: 'steps',
      title: 'By hand: heights 150, 162, 158, 171',
      items: [
        { title: 'Start with the first', md: '`best = 150`. It is the tallest of the one student seen so far.' },
        { title: 'Meet 162', md: '162 is more than 150, so `best = 162`.' },
        { title: 'Meet 158', md: '158 is less than 162. Nothing changes, and 158 can never win now.' },
        { title: 'Meet 171', md: '171 is more than 162, so `best = 171`.' },
        { title: 'Nobody is left', md: 'Each one was compared with the best of all before it, so 171 is the tallest. It took 3 comparisons for 4 students.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'The cheapest bus',
          ask: 'Fares come one by one: 90, 75, 120, 60, 85. Find the cheapest with one box.',
          work: ['Start with `best = 90`.', '75 is less: 75. 120 is not. 60 is less: 60. 85 is not.'],
          answer: '60, after 4 comparisons',
        },
        {
          title: 'Is this an algorithm?',
          ask: '"Pick a number. If it is not the answer, pick another one, until you are lucky." Is anything missing?',
          work: ['It does not say **which** number to pick next, so two people act differently.', 'It may never end, because the same wrong number can come again.'],
          answer: 'no: the steps are not exact, and it may not stop',
        },
        {
          title: 'The two tallest',
          ask: 'Heights 150, 171, 162, 168. Keep the tallest and the second tallest.',
          work: ['Start with 150, and no second.', '171 is the tallest now, and 150 becomes second.', '162 is more than 150: second is 162. Then 168 beats 162.'],
          answer: '171 and 168, with two boxes',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'An exam topper list', md: 'The same pass over the marks finds the highest score.' },
        { place: 'A shopping site', md: '"Lowest price" is this algorithm with the comparison turned round.' },
        { place: 'A weather app', md: `Today's maximum temperature is the best so far, updated with each new reading.` },
      ],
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

Guessing what the code is "about" goes wrong quickly. There is a surer way.`,
    },
    {
      t: 'why',
      problem: 'Your program runs and prints 13. The right answer is 14. No error, no red line. The computer did exactly what you wrote, which is not what you meant.',
      first: 'Stare at the code, change a `<` to `<=`, run it again, and hope.',
      hurts: 'You are guessing. A change that repairs one input often breaks another, and you never learn which line was wrong.',
      idea: 'Be the computer. Take a tiny input, go line by line, and write down every box after every line. The first line where your paper differs from what you meant is the bug.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Trace table', md: 'A table with one column for each variable and one row for each step.' },
        { term: 'Turn', md: 'One pass through the body of a loop. Also called an iteration.' },
        { term: 'Edge case', md: 'An unusual but allowed input: 0, one item, all equal, all negative.' },
        { term: 'n % 10', md: 'The remainder after dividing by 10, which is the last digit of n.' },
      ],
    },
    { t: 'viz', algo: 'st-passbook', caption: 'Each line can be checked by itself. The first wrong line is where the mistake is.' },
    {
      t: 'think',
      items: [
        { ask: 'The program prints a wrong number. Where do I look?', md: 'The end shows only **that** it is wrong. The mistake happened earlier, at one single line.' },
        { ask: 'What would show me that line?', md: 'The values of all boxes after every line. If I write them down, the first wrong value points at the line that made it.' },
        { ask: 'Do I have to do it for big inputs?', md: 'No. Take the smallest input that still goes wrong. Three or four turns of the loop are usually enough.' },
        { ask: 'What do I write in the table?', md: 'A column for each variable and a row for each turn. Read a line, change one box, go to the next. That is a **dry run**.' },
      ],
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
      t: 'steps',
      title: 'By hand: the digits of 4721',
      items: [
        { title: 'Before the loop', md: '`n = 4721`, `s = 0`.' },
        { title: 'Turn 1', md: 'The last digit is 1, so `s = 1`. Dropping it leaves `n = 472`.' },
        { title: 'Turn 2', md: 'The last digit is 2, so `s = 3`, and `n = 47`.' },
        { title: 'Turns 3 and 4', md: '`s = 10`, `n = 4`. Then `s = 14`, `n = 0`.' },
        { title: 'The loop stops', md: '`n > 0` is false, so it prints 14. That is 4 + 7 + 2 + 1.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Swap that does not swap',
          ask: '`a = 3`, `b = 8`. Then `a = b` and `b = a`. What are a and b?',
          work: ['After `a = b`: a is 8. The 3 is gone.', 'After `b = a`: b is 8.'],
          answer: 'both are 8; you need a third box to keep the 3',
        },
        {
          title: 'Doubling',
          ask: '`x = 1`. Repeat while `x < 50`: `x = x * 2`. What is x at the end?',
          work: ['1, 2, 4, 8, 16, 32: all less than 50, so go on.', '64 is not less than 50, so stop.'],
          answer: '64',
        },
        {
          title: 'One turn too few',
          ask: 'To add 1 to 5: `s = 0`, and for i from 1 while `i < 5`: `s = s + i`. What comes out?',
          work: ['i takes 1, 2, 3, 4. With 5 the test fails.', 's is 1, 3, 6, 10.'],
          answer: '10 and not 15; the test must be `i <= 5`',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Debuggers', md: 'A debugger does a dry run for you: it stops at a line and shows every variable.' },
        { place: 'Interviews', md: 'You walk through your own code on a small input, aloud, before you call it finished.' },
        { place: 'Written exams', md: '"What is the output?" questions are dry runs and nothing else.' },
      ],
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
      t: 'why',
      problem: 'You know what you want the program to do, and you start typing. Ten minutes later you are fixing brackets and have forgotten the idea.',
      first: 'Think and type at the same time, in C++ or Java.',
      hurts: 'Two hard things at once: finding the steps, and spelling them the way a compiler wants. A mistake in the first hides behind errors in the second.',
      idea: 'Split them. First write the steps in plain words, exact enough that nobody could misread them. Then turning them into code is translation, one line at a time.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Pseudocode', md: 'Steps written in plain words with the shape of code. No compiler reads it, so spelling does not matter.' },
        { term: 'Condition', md: 'A question whose answer is yes or no, such as "is marks at least 90?"' },
        { term: 'Branch', md: 'The part that runs only when its condition is true.' },
        { term: 'Loop', md: 'Steps that are repeated, a known number of times or until a condition changes.' },
      ],
    },
    { t: 'viz', algo: 'st-conductor', caption: 'One rule, asked in the same order for every passenger.' },
    {
      t: 'think',
      items: [
        { ask: 'How would I explain the job to a new helper?', md: 'Say it aloud: "For each passenger, look at the age and say the fare." That sentence already holds a **repeat** and a **question**.' },
        { ask: 'What could the helper misunderstand?', md: '"Children pay half." Is 12 a child? Is 4? Put numbers at every border: under 5, under 12.' },
        { ask: 'In which order do I ask?', md: 'If "under 12" came first, a child of 4 would pay half. The narrower group has to be asked first.' },
        { ask: 'Which small thing did I leave out?', md: 'The total must start at 0, and be told at the end. Start, repeat, decide, answer: write these lines down and you have **pseudocode**.' },
      ],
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
      t: 'steps',
      title: 'From words to steps: marks = 78',
      items: [
        { title: 'Say the wish', md: '"Give A for 90 and above, B for 75 and above, C for 60, D for 40, F below."' },
        { title: 'Ask one question at a time', md: 'Is 78 at least 90? No. Go to the next question.' },
        { title: 'Stop at the first yes', md: 'Is 78 at least 75? Yes, so the grade is B. The questions after it are never asked.' },
        { title: 'See why the order matters', md: 'Ask "at least 40?" first, and 78 gets a D. The highest limit has to come first.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Leap year',
          ask: 'Write the rule: divisible by 4, but full hundreds only if divisible by 400. Test 2024, 1900 and 2000.',
          work: ['if year mod 400 = 0: yes. Else if year mod 100 = 0: no. Else if year mod 4 = 0: yes. Else: no.', '2024: the third question says yes. 1900: the second says no. 2000: the first says yes.'],
          answer: '2024 yes, 1900 no, 2000 yes',
        },
        {
          title: 'A phone lock',
          ask: 'Three wrong codes lock the phone. Put it into steps.',
          work: ['wrong ← 0', 'repeat: read a code; if it is right, open and stop', 'else wrong ← wrong + 1; if wrong = 3, lock and stop'],
          answer: 'a box, a repeat, and two ways to stop',
        },
        {
          title: 'Wrong order',
          ask: 'Marks 95. The rule asks "60 or more? C" first, then "75 or more? B", then "90 or more? A". Which grade comes out?',
          work: ['95 is 60 or more, so the first question fits.', 'The others are never asked.'],
          answer: 'C; ask the highest border first',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Textbooks and papers', md: 'Algorithms are published in pseudocode, so readers of any language can use them.' },
        { place: 'Interviews', md: 'Agreeing on the steps in words first saves you from coding the wrong idea.' },
        { place: 'Team design', md: 'A few lines of steps are easy to correct. Three hundred lines of code are not.' },
      ],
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
      t: 'why',
      problem: 'Your method is right and your code is clean. The judge still says "Time Limit Exceeded", or worse, "Wrong Answer" on test 9.',
      first: 'Read the story, understand what is asked, start coding.',
      hurts: 'The story hides three facts that decide everything: how the numbers arrive, how big they get, and how many there are. Missing one costs the whole problem.',
      idea: 'Read it like a contract. Three passes: what comes in, what must go out, and how large it can be. The sizes already tell you which methods are fast enough.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Constraint', md: 'A promise about the size of the input, such as n ≤ 2·10⁵.' },
        { term: 'Token', md: 'One piece of input between spaces or line breaks.' },
        { term: '64-bit integer', md: 'A box for whole numbers up to about 9·10¹⁸. It is `long long` in C and C++, `long` in Java.' },
        { term: 'n log n', md: 'A little more work than n itself. For n = 2·10⁵ it is about 35 lakh steps.' },
      ],
    },
    { t: 'viz', algo: 'st-slip', caption: 'A row of numbers means nothing until the text says what each one is.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I get?', md: 'Go through the text with a pencil and mark every value that comes in, and in which order. "First n, then n integers."' },
        { ask: 'What do they want back?', md: 'One number, a list, or YES and NO? Write down the answer for the given example by hand. If yours differs, you misread something.' },
        { ask: 'How large can it get?', md: '2·10⁵ numbers of up to 10⁹ add up to 2·10¹⁴. That does not fit in 32 bits, so the text just told me which type to take.' },
        { ask: 'How fast must it be?', md: 'With n = 2·10⁵, all pairs would be 4·10¹⁰ steps, far too many. The limits already rule out methods, before I have had a single idea.' },
      ],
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
      t: 'steps',
      title: 'Three passes over one statement',
      items: [
        { title: 'Input', md: '"The first line has n, the second has n integers." So read one number, then that many more.' },
        { title: 'Output', md: '"Print their sum." One number and nothing else. No "Sum =", or the judge calls it wrong.' },
        { title: 'Size of the answer', md: '2·10⁵ numbers of up to 10⁹ add up to 2·10¹⁴. An int stops near 2·10⁹, so use 64 bits.' },
        { title: 'Size of the work', md: 'One pass is 2·10⁵ steps. Comparing all pairs would be about 2·10¹⁰, which is far too slow.' },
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
    {
      t: 'examples',
      items: [
        {
          title: 'Find the parts',
          ask: '"The first line has t, the number of tests. Each test has two numbers a and b. For each test print the larger." Input: 2, then 5 9, then 7 3. What is printed?',
          work: ['t = 2, so read two pairs.', 'Of 5 and 9 it is 9. Of 7 and 3 it is 7.'],
          answer: '9 and 7, each on its own line',
        },
        {
          title: 'Which type?',
          ask: 'n is up to 10⁵ and each value up to 10⁶. Does the sum fit in a 32-bit int?',
          work: ['The largest sum is 10⁵ · 10⁶ = 10¹¹.', 'An int ends near 2.1 · 10⁹.'],
          answer: 'no, take a 64-bit type',
        },
        {
          title: 'Hidden cases',
          ask: '"Print the largest of n integers, each from −10⁹ to 10⁹." Which start value is wrong: 0 or the first integer?',
          work: ['If all are negative, 0 is larger than all of them.', 'Then the program prints 0, which was never in the input.'],
          answer: '0 is wrong; start with the first integer',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Contests and online tests', md: 'The constraints line is a hint about the method the setter had in mind.' },
        { place: 'Real systems', md: 'Engineers ask the same thing first: how many users, how many rows, how big is one record?' },
        { place: 'File formats', md: 'A CSV reader has to know exactly what separates one value from the next.' },
      ],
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
