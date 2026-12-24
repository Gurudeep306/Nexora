import type { Page } from '../../../types'

/* Start here, lessons 6–9, the cheatsheet and the chapter test. */

export const firstJudgedProblem: Page = {
  id: 'first-judged-problem',
  title: 'Your first judged problem',
  summary: 'What happens when you press Submit, what each verdict means, and the overflow trap in a + b.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `Add two numbers. Easy, until one test sends 2,000,000,000 and 2,000,000,000. Press play and watch what the judge does with your program.`,
    },
    {
      t: 'why',
      problem: 'Your program works on the example in the question. How would anyone know that it works on every input?',
      first: 'Run it on the sample, see the right number, and call it done.',
      hurts: 'The sample is one small, friendly case. Bugs live in the others: the largest value, a negative, a single item.',
      idea: 'Let a machine try many hidden inputs and compare each answer, character by character. That machine is the **judge**, and its replies are short and always mean the same thing.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Test case', md: 'One input together with its correct output.' },
        { term: 'Verdict', md: 'The reply of the judge: Accepted, Wrong Answer, Time Limit Exceeded or Runtime Error.' },
        { term: 'Overflow', md: 'A number too big for its box. In C++ and Java an int silently wraps round to a wrong value.' },
        { term: 'Standard input and output', md: 'Where the judge types your input and reads your answer. No files, no prompts.' },
      ],
    },
    { t: 'viz', algo: 'st-odometer', caption: 'When the wheels run out, the counter goes on as if nothing had happened.' },
    {
      t: 'think',
      items: [
        { ask: 'It works for 2 and 3. Why does the judge say "wrong"?', md: 'The judge does not read my code. It only runs many inputs and compares what is printed. One of them must behave in another way.' },
        { ask: 'Which inputs did I not try?', md: 'The largest ones that the text allows. Also 0, 1 and negative numbers. Mistakes live at the borders.' },
        { ask: 'What happens at the largest one?', md: '2,000,000,000 + 2,000,000,000 is 4,000,000,000. My box ends at 2,147,483,647.' },
        { ask: 'What do I change?', md: 'Not the method, only the size of the box: a 64-bit type. From now on I look at the limits **before** I choose a type.' },
      ],
    },
    {
      t: 'viz',
      algo: 'st-judge',
      ask: [{ at: 'run', nth: 4, q: 'st-q-judge-int' }],
      caption: 'The judge runs your program once per test and compares its output with the expected answer. Type long instead of int and run it again.',
    },
    {
      t: 'idea',
      md: 'The judge runs your program on **hidden tests** and compares the output text exactly.',
      points: ['One wrong test means Wrong Answer', 'The samples only show the format', 'Too slow on one test means Time Limit Exceeded'],
    },
    {
      t: 'complexity',
      title: 'Verdicts and what to check',
      rows: [
        { op: 'Accepted (AC)', time: 'done', note: 'every test matched' },
        { op: 'Wrong Answer (WA)', time: 'logic', note: 'edge cases, overflow, output format' },
        { op: 'Time Limit (TLE)', time: 'speed', note: 'a better algorithm, faster input' },
        { op: 'Runtime Error (RE)', time: 'crash', note: 'index out of range, division by zero, deep recursion' },
        { op: 'Compilation Error (CE)', time: 'build', note: 'the right language, class Main in Java' },
      ],
    },
    {
      t: 'steps',
      title: 'By hand: a = b = 2,000,000,000',
      items: [
        { title: 'What we want', md: 'The sum is 4,000,000,000.' },
        { title: 'What an int can hold', md: 'At most 2,147,483,647. The sum is past the end.' },
        { title: 'What happens', md: 'The value wraps round and comes out as −294,967,296. No error is shown.' },
        { title: 'What the judge sees', md: 'Expected 4000000000, got −294967296: Wrong Answer. With a 64-bit box the same line of code is accepted.' },
      ],
    },
    {
      t: 'code',
      title: 'a + b, safe for big numbers',
      code: {
        cpp: `#include <iostream>
using namespace std;

int main() {
    long long a, b;          // 64 bits: no overflow up to about 9.2e18
    cin >> a >> b;
    cout << a + b << "\\n";
}`,
        java: `import java.util.Scanner;

public class Main {          // the class must be called Main
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        System.out.println(a + b);
    }
}`,
        python: `a, b = map(int, input().split())   # Python ints never overflow
print(a + b)`,
        js: `// BigInt is exact for any size; plain numbers are exact only up to 2^53
const [a, b] = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(BigInt);
console.log((a + b).toString());`,
        c: `#include <stdio.h>

int main(void) {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    printf("%lld\\n", a + b);
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Overflow is silent',
      md: 'In C, C++ and Java an int that goes past 2,147,483,647 wraps around to a negative number with no error. If values or answers can pass about 2·10⁹, use 64 bits.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which test breaks it?',
          ask: 'A program finds the largest number and starts with `best = 0`. Give a test that breaks it.',
          work: ['It goes wrong if no number is above 0.', 'Try −5 −2 −9: it prints 0.'],
          answer: 'any list with only negative numbers',
        },
        {
          title: 'Same answer, wrong output',
          ask: 'The expected output is `7`. You print `The sum is 7`. What does the judge say?',
          work: ['It compares the text that was printed.', '`The sum is 7` is not `7`.'],
          answer: 'wrong answer; print only what is asked',
        },
        {
          title: 'How big is the product?',
          ask: 'a and b are up to 10⁶. Does a · b fit in 32 bits?',
          work: ['10⁶ · 10⁶ = 10¹².', 'That is about 500 times more than an int can hold.'],
          answer: 'no, multiply in 64 bits',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Campus coding tests', md: 'The same thing with a timer: hidden tests decide the marks.' },
        { place: 'Automatic tests at work', md: 'Teams run hundreds of checks on every change before it reaches users.' },
        { place: 'Real overflow bugs', md: 'In 2014 YouTube moved its view counter to 64 bits, because a music video was about to pass 2,147,483,647 views.' },
      ],
    },
    { t: 'check', ids: ['st-q-verdicts', 'st-q-int-max', 'st-q-long-fit', 'st-q-crash-verdict', 'st-q-sample-pass'] },
    {
      t: 'deeper',
      title: 'Why the number wraps around',
      blocks: [
        {
          t: 'md',
          md: `A 32-bit int stores numbers from $-2^{31}$ to $2^{31} - 1$. The hardware adds as if on a clock with $2^{32}$ positions: going past the top comes back in at the bottom. So $2\\cdot10^9 + 2\\cdot10^9 = 4\\cdot10^9$ becomes $4\\cdot10^9 - 2^{32} = -294{,}967{,}296$.

In C and C++ signed overflow is formally *undefined behaviour*: the compiler may assume it never happens, which can break code in stranger ways than a wrong number. Java defines the wrap-around. Either way the fix is the same: pick a type large enough for the biggest possible value **before** you write the code.

JavaScript numbers are 64-bit floating point: whole numbers are exact up to $2^{53} \\approx 9\\cdot10^{15}$. Past that, use \`BigInt\`.`,
        },
      ],
    },
  ],
}

export const toolkit: Page = {
  id: 'toolkit',
  title: 'The toolkit in your language',
  summary: 'The three tools you will use in almost every problem: a growable list, sorting, and a hash map.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'A canteen notes every order of the day: tea, dosa, tea, samosa, tea, dosa. In the evening the owner asks three things. What was ordered, in what order would a sorted menu show it, and **how many of each**? You need a list, a sort and a tally sheet.',
    },
    {
      t: 'why',
      problem: 'Nearly every program has to collect items without knowing how many will come, put them in order, and look one up by name.',
      first: 'Build each of these yourself, every time, with a fixed array and loops.',
      hurts: 'You write the same fifty lines again and again, with the same small bugs. In a one-hour test there is no time for it.',
      idea: 'Your language ships all three, tested and fast: a list that grows, a sort, and a map from name to value. Learn what they are called and what they cost.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Growable list', md: 'An array that makes itself bigger when it is full: `vector`, `ArrayList`, `list`, `Array`.' },
        { term: 'Map', md: 'A table from a key to a value, like a tally sheet from a dish to its count.' },
        { term: 'Key and value', md: 'The key is what you look up. The value is what you find there.' },
        { term: 'O(1), O(log n)', md: 'Short names for cost. O(1): the same work however much is stored. O(log n): a few more steps each time the data doubles.' },
      ],
    },
    { t: 'viz', algo: 'st-gate', caption: 'The guard asks the same question for each guest: have I seen this number?' },
    {
      t: 'think',
      items: [
        { ask: 'What will I ask the data, again and again?', md: 'The canteen owner asks three things: what was ordered, in sorted order, and how many of each. Three questions, so maybe three tools.' },
        { ask: 'Do I need the order in which things came?', md: 'Then keep a **list**: it only grows at the end. Everything stays as it came.' },
        { ask: 'Do I only ask "is it there"?', md: 'Then a **set** is enough. It keeps each value once and finds it at once.' },
        { ask: 'Does each thing have something belonging to it?', md: 'Tea → 3, dosa → 2. A **map** goes from a key to its value. Learn to hear these questions in the text, and the right tool names itself.' },
      ],
    },
    {
      t: 'viz',
      algo: 'st-push-sort',
      ask: [{ at: 'push', nth: 3, q: 'st-q-capacity' }],
      caption: 'The faint slots are room reserved behind the scenes. When it runs out, the list doubles its room, so appending stays fast.',
    },
    {
      t: 'viz',
      algo: 'st-word-count',
      ask: [{ at: 'read', nth: 5, q: 'st-q-word-to' }],
      caption: 'A map links each key to a value. Here each word is a key and its count is the value.',
    },
    {
      t: 'idea',
      md: 'A growable list, a sort and a hash map solve a huge share of problems.',
      points: ['Append: O(1) on average', 'Sort: O(n log n)', 'Map lookup: O(1) on average (hash), O(log n) if sorted'],
    },
    {
      t: 'steps',
      title: 'By hand: tea, dosa, tea, samosa, tea, dosa',
      items: [
        { title: 'Collect', md: 'Append each order to a list. Nobody had to say in advance that there would be six.' },
        { title: 'Tally with a map', md: 'tea → 1, dosa → 1, tea → 2, samosa → 1, tea → 3, dosa → 2. A new dish starts at 0 and then gets 1.' },
        { title: 'Sort the dishes', md: 'dosa, samosa, tea.' },
        { title: 'Read the answer', md: 'dosa 2, samosa 1, tea 3. The counts add up to 6, the number of orders.' },
      ],
    },
    {
      t: 'code',
      title: 'List, sort and map: count each value, print in sorted order',
      code: {
        cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> v;                       // growable list
    for (int i = 0; i < n; i++) { int x; cin >> x; v.push_back(x); }
    sort(v.begin(), v.end());            // sort
    map<int, int> cnt;                   // sorted map (unordered_map: hash)
    for (int x : v) cnt[x]++;
    for (auto& [x, c] : cnt) cout << x << " " << c << "\\n";
}`,
        java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        ArrayList<Integer> v = new ArrayList<>();     // growable list
        for (int i = 0; i < n; i++) v.add(sc.nextInt());
        Collections.sort(v);                          // sort
        TreeMap<Integer, Integer> cnt = new TreeMap<>();   // sorted map (HashMap: hash)
        for (int x : v) cnt.merge(x, 1, Integer::sum);
        StringBuilder sb = new StringBuilder();
        cnt.forEach((x, c) -> sb.append(x).append(' ').append(c).append('\\n'));
        System.out.print(sb);
    }
}`,
        python: `import sys
data = sys.stdin.read().split()
n = int(data[0])
v = [int(x) for x in data[1:1 + n]]    # list
v.sort()                               # sort
cnt = {}                               # dict: a hash map
for x in v:
    cnt[x] = cnt.get(x, 0) + 1
for x in sorted(cnt):
    print(x, cnt[x])`,
        js: `const d = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = d[0];
const v = d.slice(1, 1 + n);           // array
v.sort((x, y) => x - y);               // sort numbers: always pass a compare function
const cnt = new Map();                 // hash map
for (const x of v) cnt.set(x, (cnt.get(x) ?? 0) + 1);
const out = [];
for (const [x, c] of [...cnt].sort((p, q) => p[0] - q[0])) out.push(x + ' ' + c);
console.log(out.join('\\n'));`,
        c: `#include <stdio.h>
#include <stdlib.h>

/* C has no built-in list or map: sort, then count runs of equal values. */
static int cmp(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n; scanf("%d", &n);
    int *v = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &v[i]);
    qsort(v, n, sizeof(int), cmp);
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && v[j] == v[i]) j++;
        printf("%d %d\\n", v[i], j - i);
        i = j;
    }
    free(v);
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The JavaScript sort',
      md: '`[10, 9, 1].sort()` gives `[1, 10, 9]`: without a compare function JavaScript sorts as text. Write `a.sort((x, y) => x - y)`.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Pick the tool',
          ask: 'A teacher calls names, and wants to know if anybody was called twice. List, set or map?',
          work: ['The question for each name: was it called before?', 'No count and no order is needed.'],
          answer: 'a set',
        },
        {
          title: 'Votes',
          ask: 'Votes: Riya, Aman, Riya, Riya, Aman, Zoya. Who wins? Do the tally with a map.',
          work: ['Riya 1, Aman 1, Riya 2, Riya 3, Aman 2, Zoya 1.', 'The largest value is 3.'],
          answer: 'Riya, with 3 votes',
        },
        {
          title: 'Two tools together',
          ask: 'Print the different words of "to be or not to be" in alphabetical order.',
          work: ['Put them in a set: to, be, or, not.', 'Copy it to a list and sort: be, not, or, to.'],
          answer: 'be, not, or, to',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A shopping cart', md: 'A growable list: nobody knows how many things you will add.' },
        { place: 'Word counts and trending topics', md: 'A map from each word to how often it appeared.' },
        { place: 'A results page', md: 'A sort by marks, with a rule for equal marks.' },
      ],
    },
    { t: 'check', ids: ['st-q-append-names', 'st-q-js-sort', 'st-q-map-cost', 'st-q-sorted-keys'] },
    {
      t: 'deeper',
      title: 'The names in every language',
      blocks: [
        {
          t: 'compare',
          title: 'Everyday tools',
          rows: [
            { aspect: 'Growable list', cells: { cpp: '`vector<T>`', java: '`ArrayList<T>`', python: '`list`', js: '`Array`', c: 'array + `realloc`' } },
            { aspect: 'Append', cells: { cpp: '`v.push_back(x)`', java: '`v.add(x)`', python: '`v.append(x)`', js: '`v.push(x)`', c: '`v[n++] = x`' } },
            { aspect: 'Sort', cells: { cpp: '`sort(v.begin(), v.end())`', java: '`Collections.sort(v)`', python: '`v.sort()`', js: '`v.sort((a, b) => a - b)`', c: '`qsort(v, n, size, cmp)`' } },
            { aspect: 'Hash map', cells: { cpp: '`unordered_map<K, V>`', java: '`HashMap<K, V>`', python: '`dict`', js: '`Map`', c: 'none built in' } },
            { aspect: 'Sorted map', cells: { cpp: '`map<K, V>`', java: '`TreeMap<K, V>`', python: '`sorted(d)` when needed', js: 'sort the keys', c: 'none built in' } },
            { aspect: 'Set', cells: { cpp: '`unordered_set`, `set`', java: '`HashSet`, `TreeSet`', python: '`set`', js: '`Set`', c: 'none built in' } },
          ],
        },
        {
          t: 'md',
          md: `**Why append is O(1) on average.** When the list doubles from room $k$ to $2k$ it copies $k$ values. Over $n$ appends the copies add up to at most $1 + 2 + 4 + \\dots < 2n$, so each append costs a constant amount on average. The Arrays chapter proves this properly (it is called *amortised* cost).`,
        },
      ],
    },
  ],
}

export const loopsAndPatterns: Page = {
  id: 'loops-and-patterns',
  title: 'Loops and patterns',
  summary: 'Nested loops, drawn on a screen: triangles and pyramids, and how to find the formula for each row.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Print a triangle of stars: one on the first row, two on the second, up to n. Pattern questions open many campus coding tests, and they train the most important loop skill: **what does row i need?**`,
    },
    {
      t: 'why',
      problem: 'Print a triangle of stars that is 5 rows high. Then 50. Then as high as the user asks.',
      first: 'Write one print line for each row.',
      hurts: 'Five lines work for 5 rows only. The program must know the shape for **any** n, and you cannot type a line for every possible n.',
      idea: 'Find what changes from row to row and write it as a formula of the row number. One loop picks the row, a second loop draws it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Outer loop', md: 'Runs once for each row.' },
        { term: 'Inner loop', md: 'Runs through the places inside one row. It starts afresh for every row.' },
        { term: 'i and n', md: 'i is the number of the row being drawn, n the number of rows.' },
      ],
    },
    { t: 'viz', algo: 'st-calendar', caption: 'A calendar is a pattern too: some empty places, then numbers, then a new row.' },
    {
      t: 'think',
      items: [
        { ask: 'The whole picture looks hard. What is one row?', md: 'Cover everything but one row. Row 3 of the pyramid with n = 4 has 1 space, then 5 stars. That is easy to print.' },
        { ask: 'What changes from row to row?', md: 'Make a small table. Row 1: 3 and 1. Row 2: 2 and 3. Row 3: 1 and 5. Row 4: 0 and 7.' },
        { ask: 'What is the rule in terms of the row number i?', md: 'The spaces go down by 1: n − i. The stars go up by 2: 2i − 1. Check with row 4: 0 and 7. Right.' },
        { ask: 'So where do the loops go?', md: 'The outer loop walks through the rows. For each row, inner loops print n − i spaces and 2i − 1 stars. Every pattern falls to the same three questions.' },
      ],
    },
    {
      t: 'viz',
      algo: 'st-triangle',
      ask: [{ at: 'row', nth: 3, q: 'st-q-tri-total' }],
      caption: 'The outer loop picks the row; the inner loop prints that row. Watch how far the inner loop goes on each row.',
    },
    {
      t: 'idea',
      md: 'For any pattern, write **what row i contains** as a formula in i and n, then loop over rows and print exactly that.',
      points: ['Triangle: i stars', 'Pyramid: n − i spaces, then 2i − 1 stars', 'Check the formula on row 1 and row n'],
    },
    {
      t: 'steps',
      title: 'By hand: a pyramid with n = 4',
      items: [
        { title: 'Look at each row', md: 'Row 1 is 3 spaces and 1 star. Row 2 is 2 spaces and 3 stars. Row 3 is 1 and 5. Row 4 is 0 and 7.' },
        { title: 'Find the rule for spaces', md: '3, 2, 1, 0 goes down by one: `n − i`.' },
        { title: 'Find the rule for stars', md: '1, 3, 5, 7 goes up by two: `2i − 1`.' },
        { title: 'Test the rule at both ends', md: 'Row 1: 4 − 1 = 3 spaces and 1 star. Row 4: 0 spaces and 7 stars. Both are right, so write the loops.' },
      ],
    },
    {
      t: 'viz',
      algo: 'st-pyramid',
      ask: [{ at: 'row', nth: 4, q: 'st-q-pyr-row' }],
      caption: 'Faded dots are spaces. Each row is one space shorter on the left and two stars wider.',
    },
    {
      t: 'code',
      title: 'The pyramid',
      code: {
        cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int n; cin >> n;
    for (int i = 1; i <= n; i++)
        cout << string(n - i, ' ') << string(2 * i - 1, '*') << "\\n";
}`,
        java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++)
            sb.append(" ".repeat(n - i)).append("*".repeat(2 * i - 1)).append('\\n');
        System.out.print(sb);
    }
}`,
        python: `n = int(input())
for i in range(1, n + 1):
    print(' ' * (n - i) + '*' * (2 * i - 1))`,
        js: `const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
for (let i = 1; i <= n; i++) out.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
console.log(out.join('\\n'));`,
        c: `#include <stdio.h>

int main(void) {
    int n; scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        for (int s = 0; s < n - i; s++) putchar(' ');
        for (int k = 0; k < 2 * i - 1; k++) putchar('*');
        putchar('\\n');
    }
    return 0;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A triangle standing on its head',
          ask: 'n = 4. Row 1 has 4 stars, row 4 has 1. How many stars are in row i?',
          work: ['Table: 4, 3, 2, 1.', 'It goes down by 1, and starts at n: n − i + 1. Check row 4: 4 − 4 + 1 = 1.'],
          answer: 'n − i + 1',
        },
        {
          title: 'Counting the stars',
          ask: 'How many stars has a triangle with rows 1, 2, … , 10?',
          work: ['1 + 2 + … + 10.', 'Pair them: 1 + 10, 2 + 9, … are five pairs of 11.'],
          answer: '55',
        },
        {
          title: 'A chessboard',
          ask: '8 rows, 8 columns. Square (r, c) is dark in a simple rule. Which one, if (0, 0) is dark?',
          work: ['(0, 0) dark, (0, 1) light, (1, 0) light, (1, 1) dark.', 'Dark when r + c is even.'],
          answer: 'print dark if (r + c) mod 2 = 0',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Screens and images', md: 'A picture is rows of pixels, drawn by a loop inside a loop.' },
        { place: 'Spreadsheets', md: 'Every cell is reached by row, then by column.' },
        { place: 'Seat maps', md: 'A cinema hall is printed row by row, and rows may differ in length.' },
      ],
    },
    { t: 'check', ids: ['st-q-pyr-spaces', 'st-q-nested-count', 'st-q-inverted-fill', 'st-q-pattern-predict'] },
    {
      t: 'deeper',
      title: 'Finding the formula for any pattern',
      blocks: [
        {
          t: 'steps',
          title: 'Four steps',
          items: [
            { title: 'Draw rows 1, 2, 3 and n', md: 'Count spaces and symbols on each.' },
            { title: 'Look for a straight line', md: 'If a count grows by the same amount each row, it is a·i + b. Two rows give a and b.' },
            { title: 'Split the row into parts', md: 'Spaces, then stars, then perhaps spaces and stars again.' },
            { title: 'Check row 1 and row n', md: 'Most pattern bugs are off by one at an end.' },
          ],
        },
        {
          t: 'md',
          md: `**Why the pyramid's numbers work.** The last row is $2n - 1$ wide, so every row is centred in that width. Row $i$ has $2i - 1$ stars, leaving $(2n - 1) - (2i - 1) = 2(n - i)$ columns, $n - i$ on each side. We print only the left ones; trailing spaces are invisible and judges ignore them.

The total work is the number of characters printed: about $n^2$, so pattern programs are $O(n^2)$.`,
        },
      ],
    },
  ],
}

export const howToPractise: Page = {
  id: 'how-to-practise',
  title: 'How to practise',
  summary: 'A routine for any new problem: understand, examples, brute force, improve, code, test.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `You have ₹10 to spend and must buy exactly two sweets. The prices are 1, 3, 4, 6, 7 and 9. How many pairs cost exactly ₹10? Don't look for the clever trick first. **Write the obvious answer, see why it is slow, then make it fast.**`,
    },
    {
      t: 'why',
      problem: 'You read a solution, it makes perfect sense, and a week later you cannot solve the same problem.',
      first: 'Read more solutions. Solve 500 problems as fast as possible.',
      hurts: `Following someone else's steps is not the same as finding them. Without a way to start, every new problem feels like the first one.`,
      idea: 'Use one routine for every problem: understand, examples, brute force, improve, code, test. It always gives you a next move, even when no idea comes.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Brute force', md: 'Trying every possibility. Slow, but correct and easy to write.' },
        { term: 'Two pointers', md: 'Two positions that move towards each other through sorted data.' },
        { term: 'Pair', md: 'Two items at different positions. (3, 7) and (7, 3) are the same pair.' },
      ],
    },
    { t: 'viz', algo: 'st-handshakes', caption: 'Small cases in a row show the rule that the big case hides.' },
    {
      t: 'think',
      items: [
        { ask: 'I have no idea. What can I always do?', md: 'Solve a tiny case by hand. Six prices, target 10: 1 + 9, 3 + 7, 4 + 6. Now watch what your own hand did.' },
        { ask: 'What would a patient but simple person do?', md: 'Try all pairs. That is right, though slow. A slow right answer is something to improve. A blank page is not.' },
        { ask: 'What does the slow way do for nothing?', md: '9 + 3 is above 10 already. It still tries 9 + 4, 9 + 6 and 9 + 7, which are larger still.' },
        { ask: 'Which fact would let me skip that?', md: 'The prices are **in order**. If the smallest and largest are too much together, the largest fits with nobody. So drop it, and move in from both ends.' },
        { ask: 'And after it works?', md: 'Write one line: "Sorted, and I need a pair: walk in from both ends." That line is what helps you next month.' },
      ],
    },
    {
      t: 'viz',
      algo: 'st-pairs-brute',
      ask: [{ at: 'pair', q: 'st-q-brute-pairs' }],
      caption: 'Every pair is tried. The counter under the array is the work done.',
    },
    {
      t: 'viz',
      algo: 'st-pairs-fast',
      ask: [{ at: 'left', nth: 1, q: 'st-q-why-inward' }],
      caption: 'After sorting, each step rules out one number for good. Compare the step count with the brute force.',
    },
    {
      t: 'idea',
      md: 'Solve every problem the same way: **understand, examples, brute force, improve, code, test.**',
      points: ['A brute force is a correct answer to check against', 'Ask what the brute force repeats, and remove it', 'Constraints tell you how fast you must be'],
    },
    {
      t: 'steps',
      title: 'By hand: 1 3 4 6 7 9, pairs that add up to 10',
      items: [
        { title: 'Brute force', md: 'Six prices make 15 pairs. Trying them all finds 1 + 9, 3 + 7 and 4 + 6.' },
        { title: 'See the waste', md: 'Once 9 is found too big beside 3, trying 9 with 4, 6 and 7 is pointless. They are bigger still.' },
        { title: 'Improve', md: 'The prices are in order. Start at both ends: 1 + 9 = 10, count it and move both inwards.' },
        { title: 'Go on', md: '3 + 7 = 10, then 4 + 6 = 10. The pointers meet. Three looks instead of 15, and the same answer.' },
      ],
    },
    {
      t: 'code',
      title: 'Count pairs that add up to k (sort and two pointers)',
      code: {
        cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; long long k; cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    long long count = 0;
    int l = 0, r = n - 1;
    while (l < r) {
        long long s = a[l] + a[r];
        if (s < k) l++;
        else if (s > k) r--;
        else if (a[l] == a[r]) { long long m = r - l + 1; count += m * (m - 1) / 2; break; }
        else {
            long long cl = 1, cr = 1;
            while (l + 1 < r && a[l + 1] == a[l]) { l++; cl++; }
            while (r - 1 > l && a[r - 1] == a[r]) { r--; cr++; }
            count += cl * cr; l++; r--;
        }
    }
    cout << count << "\\n";
}`,
        java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(); long k = sc.nextLong();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        Arrays.sort(a);
        long count = 0;
        int l = 0, r = n - 1;
        while (l < r) {
            long s = a[l] + a[r];
            if (s < k) l++;
            else if (s > k) r--;
            else if (a[l] == a[r]) { long m = r - l + 1; count += m * (m - 1) / 2; break; }
            else {
                long cl = 1, cr = 1;
                while (l + 1 < r && a[l + 1] == a[l]) { l++; cl++; }
                while (r - 1 > l && a[r - 1] == a[r]) { r--; cr++; }
                count += cl * cr; l++; r--;
            }
        }
        System.out.println(count);
    }
}`,
        python: `import sys
d = sys.stdin.read().split()
n, k = int(d[0]), int(d[1])
a = sorted(map(int, d[2:2 + n]))
count, l, r = 0, 0, n - 1
while l < r:
    s = a[l] + a[r]
    if s < k: l += 1
    elif s > k: r -= 1
    elif a[l] == a[r]:
        m = r - l + 1; count += m * (m - 1) // 2; break
    else:
        cl = cr = 1
        while l + 1 < r and a[l + 1] == a[l]: l += 1; cl += 1
        while r - 1 > l and a[r - 1] == a[r]: r -= 1; cr += 1
        count += cl * cr; l += 1; r -= 1
print(count)`,
        js: `const d = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = d[0], k = d[1];
const a = d.slice(2, 2 + n).sort((x, y) => x - y);
let count = 0, l = 0, r = n - 1;
while (l < r) {
  const s = a[l] + a[r];
  if (s < k) l++;
  else if (s > k) r--;
  else if (a[l] === a[r]) { const m = r - l + 1; count += m * (m - 1) / 2; break; }
  else {
    let cl = 1, cr = 1;
    while (l + 1 < r && a[l + 1] === a[l]) { l++; cl++; }
    while (r - 1 > l && a[r - 1] === a[r]) { r--; cr++; }
    count += cl * cr; l++; r--;
  }
}
console.log(String(count));`,
        c: `#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n; long long k; scanf("%d %lld", &n, &k);
    long long *a = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long count = 0;
    int l = 0, r = n - 1;
    while (l < r) {
        long long s = a[l] + a[r];
        if (s < k) l++;
        else if (s > k) r--;
        else if (a[l] == a[r]) { long long m = r - l + 1; count += m * (m - 1) / 2; break; }
        else {
            long long cl = 1, cr = 1;
            while (l + 1 < r && a[l + 1] == a[l]) { l++; cl++; }
            while (r - 1 > l && a[r - 1] == a[r]) { r--; cr++; }
            count += cl * cr; l++; r--;
        }
    }
    printf("%lld\\n", count);
    free(a);
    return 0;
}`,
      },
    },
    {
      t: 'steps',
      title: 'When you are stuck',
      items: [
        { title: 'Twenty minutes, honestly', md: 'Examples by hand, a brute force, then what it repeats.' },
        { title: 'Take one hint', md: 'Open the first section of the solution only, then try again.' },
        { title: 'Read, then close it', md: 'Understand the idea, close the solution, write the code yourself.' },
        { title: 'Solve it again later', md: 'Come back in three days and solve it from a blank page.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Walk in from both ends',
          ask: 'Prices 2, 5, 8, 11, 14. Which two cost 19?',
          work: ['2 + 14 = 16: too little, so drop the 2.', '5 + 14 = 19.'],
          answer: '5 and 14, after 2 looks',
        },
        {
          title: 'Small cases first',
          ask: 'In how many ways can you climb 5 stairs, taking 1 or 2 at a time?',
          work: ['1 stair: 1 way. 2 stairs: 2. 3 stairs: 3. 4 stairs: 5.', 'Each is the sum of the two before it: the last step was a 1 or a 2.', '5 stairs: 3 + 5.'],
          answer: '8',
        },
        {
          title: 'What is repeated?',
          ask: 'For each day you add all sales from day 1 again. What do you do for nothing?',
          work: ['The sum up to yesterday is worked out once more each day.', 'Keep it in a box and add only today.'],
          answer: 'one running total is enough',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Interviews', md: 'Saying the brute force first shows that you understood the problem. Then you improve it together.' },
        { place: 'Work', md: 'Engineers write the simple version, measure it, and make only the slow part clever.' },
        { place: 'Checking yourself', md: 'The brute force stays useful: run both on small random inputs and compare the answers.' },
      ],
    },
    { t: 'check', ids: ['st-q-routine', 'st-q-stuck', 'st-q-brute-big', 'st-q-review'] },
    {
      t: 'deeper',
      title: 'Why the two pointers never miss a pair',
      blocks: [
        {
          t: 'md',
          md: `Sort the numbers. Keep $l$ and $r$ with this promise: **every pair not yet counted lies inside $[l, r]$**.

- If $a_l + a_r < k$: every partner of $a_l$ inside the range is at most $a_r$, so every sum with $a_l$ is less than $k$. $a_l$ is in no pair: drop it ($l$ + 1).
- If $a_l + a_r > k$: by the same argument $a_r$ is in no pair: drop it ($r$ − 1).
- If $a_l + a_r = k$: count every copy of $a_l$ times every copy of $a_r$ (or $\\binom{m}{2}$ when they are the same value), then drop both runs.

Each step drops at least one number, so the walk takes at most $n$ steps. With the sort, the total is $O(n \\log n)$ instead of $O(n^2)$.`,
        },
        {
          t: 'md',
          md: `**The practice ladder.** Each chapter's problems climb four rungs: warm-up, core, interview classics and challenge. Do every warm-up and core problem; aim for most classics; treat challenges as stretch goals. Mix in a few problems from earlier chapters each week, because interviews never tell you which chapter a question is from.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: Start here',
  summary: 'Everything from this level on one page.',
  minutes: 4,
  blocks: [
    {
      t: 'md',
      md: `The whole level on one page. Come back to it before your first contest or test.`,
    },
    {
      t: 'complexity',
      title: 'Read a problem',
      rows: [
        { op: 'n ≤ 20', time: 'O(2ⁿ)', note: 'try all subsets' },
        { op: 'n ≤ 5,000', time: 'O(n²)', note: 'every pair' },
        { op: 'n ≤ 2·10⁵', time: 'O(n log n)', note: 'sort, or a smarter pass' },
        { op: 'values or sums past 2·10⁹', time: '64-bit', note: 'long long, long; BigInt in JS past 9·10¹⁵' },
        { op: 'output', time: 'exact text', note: 'nothing extra, right capitals' },
      ],
    },
    {
      t: 'steps',
      title: 'The routine',
      items: [
        { title: 'Understand', md: 'Restate it; note input, output, constraints.' },
        { title: 'Examples', md: 'Two by hand, plus one edge case.' },
        { title: 'Brute force', md: 'The obvious correct answer.' },
        { title: 'Improve', md: 'What does it repeat? Sort, a map, or halving often removes it.' },
        { title: 'Code and test', md: 'Samples, then edges: n = 1, equal values, negatives, the largest values.' },
      ],
    },
    {
      t: 'complexity',
      title: 'Bugs to look for first',
      rows: [
        { op: 'Starting value', time: 'max/min', note: 'start at a[0], not 0' },
        { op: 'Loop bounds', time: 'off by one', note: 'check the first and last turn' },
        { op: 'Overflow', time: 'silent', note: 'int stops at 2,147,483,647' },
        { op: 'Negative remainder', time: '-3 % 2 = -1', note: 'test odd with != 0' },
        { op: 'Many test cases', time: 'leftovers', note: 'reset variables per case' },
        { op: 'JS sort', time: 'as text', note: 'pass (a, b) => a - b' },
      ],
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: Start here',
  summary: 'Fifteen mixed questions on the whole level. Aim for 12 or more before moving on.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `Fifteen questions from the whole level, mixed up. Answer without scrolling back. If you get 12 or more right, you are ready for Foundations.`,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'st-q-t-trace',
        'st-q-t-double-odd',
        'st-q-halving-64',
        'st-q-t-tle',
        'st-q-trace-while',
        'st-q-t-digits',
        'st-q-match-n',
        'st-q-t-pyramid',
        'st-q-odd-negative',
        'st-q-t-submit',
        'st-q-long-fit',
        'st-q-t-testcases',
        'st-q-js-sort',
        'st-q-why-inward',
        'st-q-t-algo-multi',
      ],
    },
  ],
}
