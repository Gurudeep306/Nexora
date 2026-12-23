import type { Page } from '@/learn/types'

/* Sorting and searching in C: function pointers, compare functions, qsort, two keys, bsearch. The C is in in/c.ts. */

const functions: Page = {
  id: 'functions',
  title: 'A function in a variable',
  summary: 'Hand one function to another.',
  blocks: [
    { t: 'viz', algo: 'pl-c-srt-fp' },
    { t: 'syntax', id: 'functions', title: 'Read it from the name outwards' },
    {
      t: 'lab',
      id: 'table',
      title: 'An array of functions',
      ask: {
        q: 'ops holds add, sub and mul. What does ops[2](6, 3) give?',
        options: ['3', '9', '18'],
        miss: ['That is sub, at place 1.', 'That is add, at place 0.', ''],
        answer: 2,
        why: 'ops[2] is mul, and the brackets after it call it. 6 × 3.',
      },
    },
    { t: 'breakit', id: 'evens', title: 'How many are even?', say: 'In 1, 2, 3, 4 there are two even numbers.' },
    {
      t: 'make',
      id: 'count-if',
      title: 'Count what passes the test',
      task: 'Write `count`: it hands back how many of the numbers pass the test it was given. main asks for the even ones, then for the big ones.',
      tests: [
        { input: '1 2 3 4\n', output: 'even 2\nbig 0\n' },
        { input: '15 20 7\n', output: 'even 1\nbig 2\n' },
        { input: '8\n', output: 'even 1\nbig 0\n' },
      ],
      hints: ['test is a function. Call it like any other.', 'Give it the number, not its place: `test(xs[i])`.', '`if (test(xs[i])) n++;` with a new name for your counter.'],
      slips: [
        { id: 'fixed', out: ['even 2\nbig 2\n', 'even 1\nbig 1\n', 'even 1\nbig 1\n'], say: 'Both lines count the even ones. You wrote is_even inside. Use the test you were given.' },
        { id: 'place', out: ['even 2\nbig 0\n', 'even 2\nbig 0\n', 'even 1\nbig 0\n'], say: '15 and 20 are big, and you found none. Did you test the numbers, or their places?' },
      ],
    },
    { t: 'check', ids: ['cso-fn-type', 'cso-fn-call', 'cso-fn-wrong'] },
    {
      t: 'deeper',
      title: 'Names for such types',
      blocks: [
        {
          t: 'md',
          md: `\`typedef int (*Test)(int);\` gives the type a name, and then \`int count(int xs[], int n, Test test)\` reads like any other line.

C has no closures: a function pointer is only an address, and carries no variables along. Libraries that need more take an extra \`void *\` and hand it back to your function with every call.

The whole shape must fit. Calling a function through a pointer of another shape is undefined behaviour, even if both seem to work.

Read more: Kernighan and Ritchie, *The C Programming Language*, 5.11 and 5.12. King, *C Programming: A Modern Approach*, 17.7. [Pointers to functions](https://en.cppreference.com/w/c/language/pointer) on cppreference.`,
        },
      ],
    },
  ],
}

const compare: Page = {
  id: 'compare',
  title: 'Minus, zero, plus',
  summary: 'A compare function answers one question.',
  blocks: [
    { t: 'viz', algo: 'pl-c-srt-cmp' },
    { t: 'syntax', id: 'compare', title: 'From an address to a number' },
    {
      t: 'lab',
      id: 'signs',
      title: 'Three pairs',
      ask: {
        q: 'cmp gets 3 and 7, then 5 and 5, then 7 and 3. What is printed?',
        options: ['1 0 -1', '-1 0 1', '-4 0 4'],
        miss: ['For 3 and 7: x > y is 0 and x < y is 1. 0 − 1 is −1.', '', 'That would be x − y. Here two comparisons are taken apart.'],
        answer: 1,
        why: 'A comparison in C is the number 0 or 1. So the result is −1, 0 or 1.',
      },
    },
    { t: 'breakit', id: 'minus', title: 'Short, and often seen', say: 'Smallest first: it should print −2000000000, 5, 2000000000.' },
    { t: 'arrange', id: 'best', title: 'The best one, whatever best means', goal: 'Find the largest number, asking only cmp. It prints 9.' },
    {
      t: 'make',
      id: 'even-first',
      title: 'Even numbers in front',
      task: 'Write `cmp`: the even numbers come first, then the odd ones. In each group the smaller one comes first.',
      tests: [
        { input: '5 2 8 1 4\n', output: '2 4 8 1 5\n' },
        { input: '3 1 2\n', output: '2 1 3\n' },
        { input: '6 4\n', output: '4 6\n' },
      ],
      hints: ['`x % 2` is 0 for an even number and 1 for an odd one (none is negative here).', 'If these two differ, their difference is the answer: `return x % 2 - y % 2;`', 'If not, compare x and y as in the box above.'],
      slips: [
        { id: 'rising', out: ['1 2 4 5 8\n', '1 2 3\n', '4 6\n'], say: 'Sorted, but even and odd are mixed. Ask first: is one even and the other odd?' },
        { id: 'no-tie', out: ['2 8 4 5 1\n', '2 3 1\n', '6 4\n'], say: 'The even ones are in front. But for two even numbers you always say equal.' },
      ],
    },
    { t: 'check', ids: ['cso-cm-minus', 'cso-cm-void', 'cso-cm-odd'] },
    {
      t: 'deeper',
      title: 'It must not contradict itself',
      blocks: [
        {
          t: 'md',
          md: `A compare function makes a promise: if a comes before b, then b comes after a. And if a comes before b, and b before c, then a comes before c. If it breaks the promise, qsort may put things anywhere, and in some libraries even read outside the array.

\`x - y\` breaks it for big numbers, because the difference does not fit into an int. For \`double\` it is worse still: 0.4 as an int is 0, and that says equal.

Read more: Kernighan and Ritchie, 5.11. SEI CERT C, [INT32-C](https://wiki.sei.cmu.edu/confluence/display/c/INT32-C.+Ensure+that+operations+on+signed+integers+do+not+result+in+overflow). Seacord, *Effective C*, chapter 3. The study "[Bug in qsort](https://www.openwall.com/lists/oss-security/2024/01/30/7)" by Qualys shows the damage.`,
        },
      ],
    },
  ],
}

const qsort: Page = {
  id: 'qsort',
  title: 'Let qsort do the work',
  summary: 'It sorts anything, if you can compare it.',
  blocks: [
    { t: 'viz', algo: 'pl-c-srt-qsort' },
    { t: 'syntax', id: 'qsort', title: 'Where, how many, how big, which order' },
    {
      t: 'lab',
      id: 'only-three',
      title: 'Not the whole array',
      ask: {
        q: 'xs is 9 7 5 3 1, and qsort is told: 3 items. What is printed?',
        options: ['5 7 9 3 1', '1 3 5 7 9', '1 3 5 9 7'],
        miss: ['', 'It sorts what you say: three items from the start.', 'It takes the first three, not the smallest three.'],
        answer: 0,
        why: 'qsort sees an address and a count. It cannot know that the array goes on.',
      },
    },
    { t: 'breakit', id: 'inside', title: 'Sort it in a function', say: 'It should print 1 2 3 4 5 6.' },
    { t: 'arrange', id: 'doubles', title: 'Prices', goal: 'Sort three prices, the smallest first. It prints 0.5 9.9 12.0.' },
    {
      t: 'make',
      id: 'different',
      title: 'How many different ones?',
      task: 'Count how many different numbers there are. Sort first: then equal ones stand side by side.',
      tests: [
        { input: '3 1 3 2 1\n', output: '3\n' },
        { input: '5 5 5\n', output: '1\n' },
        { input: '4 9\n', output: '2\n' },
      ],
      hints: ['`qsort(xs, n, sizeof xs[0], cmp);`', 'Walk along: a number is new if it differs from the one before it.', 'The very first one has nobody before it, and is always new.'],
      slips: [
        { id: 'not-sorted', out: ['5\n', '1\n', '2\n'], say: 'You count a change at every place, because equal numbers are not side by side yet.' },
        { id: 'first', out: ['2\n', '0\n', '1\n'], say: 'Always one less than it should be. Who counts the first number?' },
      ],
    },
    { t: 'check', ids: ['cso-qs-args', 'cso-qs-name', 'cso-qs-equal'] },
    {
      t: 'deeper',
      title: 'What qsort does not promise',
      blocks: [
        {
          t: 'md',
          md: `Despite its name, it need not be quicksort. The standard says neither how it sorts nor how fast, nor whether equal items keep their order. In practice all common ones need about n log n comparisons.

If the old order of equal items matters, put it into the compare function: give each record its number, and compare that last.

In C++, \`std::sort\` is often faster, because the compiler can put the comparison right into the loop. qsort has to call it through a pointer every time.

Read more: King, 17.7 and 26.2. Bentley and McIlroy, "[Engineering a Sort Function](https://cs.fit.edu/~pkc/classes/writing/papers/bentley93engineering.pdf)". [qsort](https://en.cppreference.com/w/c/algorithm/qsort) on cppreference.`,
        },
      ],
    },
  ],
}

const records: Page = {
  id: 'records',
  title: 'Sort records and words',
  summary: 'On a tie, ask the next question.',
  blocks: [
    { t: 'viz', algo: 'pl-c-srt-keys' },
    { t: 'syntax', id: 'records', title: 'Two keys' },
    {
      t: 'lab',
      id: 'words',
      title: 'An array of texts',
      ask: {
        q: 'tea, Rice and milk are sorted with strcmp. What is printed?',
        options: ['Rice milk tea', 'milk Rice tea', 'tea Rice milk'],
        miss: ['', 'strcmp compares the codes of the letters, and R is 82, m is 109.', 'That is the order they started in.'],
        answer: 0,
        why: 'Capital letters have the smaller codes, so they come first.',
      },
    },
    { t: 'breakit', id: 'one-star', title: 'It compiles without a word', say: 'It should print idli milk tea.' },
    {
      t: 'make',
      id: 'board',
      title: 'The leaderboard',
      task: 'Print the names: highest marks first. With the same marks, by the alphabet.',
      tests: [
        { input: 'ravi 85\nasha 85\nmeena 91\n', output: 'meena\nasha\nravi\n' },
        { input: 'om 40\nira 70\n', output: 'ira\nom\n' },
        { input: 'zoya 60\nkabir 60\nanu 50\n', output: 'kabir\nzoya\nanu\n' },
      ],
      hints: ['`const Student *p = a, *q = b;`', 'Highest first: if `p->marks > q->marks`, p comes first, so answer −1.', 'On a tie: `return strcmp(p->name, q->name);`'],
      slips: [
        { id: 'no-tie', out: ['meena\nravi\nasha\n', 'ira\nom\n', 'zoya\nkabir\nanu\n'], say: 'Marks are right. But asha and ravi both have 85, and they stand as they came in.' },
        { id: 'lowest', out: ['asha\nravi\nmeena\n', 'om\nira\n', 'anu\nkabir\nzoya\n'], say: 'The lowest marks are on top. Which one should come first when p has more?' },
      ],
    },
    { t: 'check', ids: ['cso-re-stars', 'cso-re-tie', 'cso-re-index'] },
    {
      t: 'deeper',
      title: 'Sort the pointers instead',
      blocks: [
        {
          t: 'md',
          md: `For a \`char *words[]\` the items are pointers. qsort hands over the address of an item, so the address of a pointer: one star to get the pointer, and then strcmp. With \`char words[][20]\` the item is the text itself, and \`strcmp(a, b)\` is right.

qsort moves whole items. If a record is large, make an array of pointers to the records and sort that. Only small pointers move, and the records stay where they are. So one list can be kept in several orders at the same time.

Read more: Kernighan and Ritchie, 5.6 and 5.11. King, 17.7. [strcmp](https://en.cppreference.com/w/c/string/byte/strcmp) on cppreference.`,
        },
      ],
    },
  ],
}

const search: Page = {
  id: 'search',
  title: 'Find it with bsearch',
  summary: 'Sorted once, found in a few steps.',
  blocks: [
    { t: 'viz', algo: 'pl-c-srt-bsearch', caption: 'Try a number that is not there.' },
    { t: 'syntax', id: 'search', title: 'It gives an address, or NULL' },
    {
      t: 'lab',
      id: 'million',
      title: 'One in a million',
      ask: {
        q: 'xs has a million numbers. About how often is cmp called to find one?',
        options: ['a million times', '1000 times', '20 times'],
        miss: ['Only if it looked at each one in turn.', 'It halves each time. How often can you halve a million?', ''],
        answer: 2,
        why: 'A million halved twenty times is less than one.',
      },
    },
    { t: 'breakit', id: 'shelf', title: 'It is there, I can see it', say: 'xs holds 40, so it should print found.' },
    {
      t: 'make',
      id: 'price',
      title: 'What does it cost?',
      task: 'The last word of the input is what someone wants. Print its price, or `not sold`. The list comes in any order.',
      tests: [
        { input: '3 tea 10 milk 28 rice 60 tea\n', output: '10\n' },
        { input: '3 tea 10 milk 28 rice 60 pen\n', output: 'not sold\n' },
        { input: '2 salt 20 dal 90 salt\n', output: '20\n' },
      ],
      hints: ['Sort the items by name. bsearch can use the same `by_name`.', 'The key is an Item too: `Item key = {.price = 0};` and copy the word into `key.name`.', 'bsearch gives `Item *p`. Ask whether it is NULL before you use `p->price`.'],
      slips: [
        { id: 'not-sorted', out: ['not sold\n', 'not sold\n', 'not sold\n'], say: 'tea is on the list, and you say not sold. bsearch needs the list in order.' },
        { id: 'no-null', out: ['10\n', { stops: 'Segmentation' }, '20\n'], say: 'Nobody sells a pen, so bsearch gave NULL. You looked for a price there.' },
      ],
    },
    { t: 'check', ids: ['cso-se-order', 'cso-se-place', 'cso-se-once'] },
    {
      t: 'deeper',
      title: 'When it pays',
      blocks: [
        {
          t: 'md',
          md: `Sorting costs more than one search from front to back. It pays when you search often. For a single search, a plain loop is simpler and faster.

If the key is there more than once, bsearch may find any of them, not always the first. To find the first one, or the place where a new one belongs, write the loop yourself: [Binary search](/courses/dsa/binary-search) shows how to get it right.

Read more: Kernighan and Ritchie, 3.3 and 6.4. King, 26.2. Bentley, *Programming Pearls*, column 4, on how many people get it wrong. [bsearch](https://en.cppreference.com/w/c/algorithm/bsearch) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [functions, compare, qsort, records, search]
