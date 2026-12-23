import type { Page } from '@/learn/types'

/* itertools and functools: the shared words. The Python is in in/python.ts. */

const lazy: Page = {
  id: 'lazy',
  title: 'Values on demand',
  summary: 'Nothing is made until someone asks.',
  blocks: [
    { t: 'viz', algo: 'pl-py-itt-lazy', caption: 'Without islice, list would never come back.' },
    { t: 'syntax', id: 'lazy', title: 'Four small machines' },
    {
      t: 'lab',
      id: 'goes-on',
      title: 'And the next two?',
      ask: {
        q: 'We take two, and then two more. What is printed?',
        options: ['[1, 2] [1, 2]', '[1, 2] [3, 4]', '[1, 2] []'],
        miss: ['It is the same count, and it does not go back.', '', 'islice is over, but count is not.'],
        answer: 1,
        why: 'count remembers where it is. The second islice goes on from there.',
      },
    },
    { t: 'breakit', id: 'cut', title: 'The first three', say: 'It should print 10 11 12.' },
    {
      t: 'make',
      id: 'turns',
      title: 'Whose turn is it?',
      task: 'The first line has names, the second has jobs. Give out the jobs in turn; after the last name, start again with the first. Print `job: name`.',
      tests: [
        { input: 'asha ravi\ndishes floor bins plants laundry\n', output: 'dishes: asha\nfloor: ravi\nbins: asha\nplants: ravi\nlaundry: asha\n' },
        { input: 'asha ravi meena\ndishes\n', output: 'dishes: asha\n' },
        { input: 'zoya\na b\n', output: 'a: zoya\nb: zoya\n' },
      ],
      hints: ['`cycle(names)` hands out the names for ever.', 'zip stops with the shorter one, so it stops when the jobs are over.', '`for job, name in zip(jobs, cycle(names)):`'],
      slips: [
        { id: 'runs-out', out: ['dishes: asha\nfloor: ravi\n', 'dishes: asha\n', 'a: zoya\n'], say: 'The names run out, and zip stops there. Who starts again after the last name?' },
        { id: 'everyone', out: ['dishes: asha\ndishes: ravi\nfloor: asha\nfloor: ravi\nbins: asha\nbins: ravi\nplants: asha\nplants: ravi\nlaundry: asha\nlaundry: ravi\n', 'dishes: asha\ndishes: ravi\ndishes: meena\n', 'a: zoya\nb: zoya\n'], say: 'Everyone does every job. You need both walks side by side, not one inside the other.' },
      ],
    },
    { t: 'check', ids: ['it-la-end', 'it-la-chain', 'it-la-match'] },
    {
      t: 'deeper',
      title: 'Why not just a list?',
      blocks: [
        {
          t: 'md',
          md: `\`a + b\` copies both lists. \`chain(a, b)\` copies nothing and walks through one after the other, even if they are files of many gigabytes.

The price: such a value can be used **once**. There is no length, no index and no way back. When you need the values twice, make a list.

\`takewhile(test, xs)\` stops at the first item that fails the test. Since Python 3.12, \`batched(xs, 10)\` hands out tuples of ten.

Read more: [itertools](https://docs.python.org/3/library/itertools.html), with a page of recipes. Ramalho, *Fluent Python*, chapter 17. Beazley and Jones, *Python Cookbook*, recipe 4.7.`,
        },
      ],
    },
  ],
}

const combos: Page = {
  id: 'combos',
  title: 'All pairs, all orders',
  summary: 'No more loops inside loops.',
  blocks: [
    { t: 'viz', algo: 'pl-py-itt-pairs', caption: 'Watch the partners: always to the right.' },
    { t: 'syntax', id: 'three', title: 'Which one?' },
    {
      t: 'lab',
      id: 'how-many',
      title: 'Three letters, two places',
      ask: {
        q: 'combinations, permutations, product: how many of each?',
        options: ['3 6 9', '3 3 9', '6 6 6'],
        miss: ['', 'For permutations, AB and BA are two.', 'Only one of them counts both orders without doubles.'],
        answer: 0,
        why: 'AB AC BC are 3. Both orders make 6. With AA, BB and CC there are 9.',
      },
    },
    { t: 'breakit', id: 'dice', title: 'Two dice', say: 'Three throws add up to 4: 1+3, 2+2 and 3+1. It should print 3.' },
    { t: 'arrange', id: 'menu', title: 'Every menu', goal: 'Each drink with each snack. It prints tea-bun, tea-roll, milk-bun, milk-roll.' },
    {
      t: 'make',
      id: 'voucher',
      title: 'Use up the voucher',
      task: 'The first line is a voucher, the second a list of prices. In how many ways can you pick **two different items** that cost exactly that much together?',
      tests: [
        { input: '50\n20 30 25 25 10\n', output: '2\n' },
        { input: '10\n5 1 8\n', output: '0\n' },
        { input: '6\n3 3 3\n', output: '3\n' },
      ],
      hints: ['Go through all pairs of items.', 'Each pair should come once, and no item with itself: `combinations(prices, 2)`.', '`sum(a + b == voucher for a, b in …)` counts the hits.'],
      slips: [
        { id: 'both-orders', out: ['4\n', '0\n', '6\n'], say: 'Everything is counted twice. Item 1 with item 2 is the same choice as 2 with 1.' },
        { id: 'itself', out: ['6\n', '1\n', '9\n'], say: 'One 5 is not 5 + 5. An item was paired with itself, and pairs came in both orders.' },
      ],
    },
    { t: 'check', ids: ['it-co-kind', 'it-co-count', 'it-co-words'] },
    {
      t: 'deeper',
      title: 'How many are coming?',
      blocks: [
        {
          t: 'md',
          md: `For n items and pairs: $n(n-1)/2$ combinations, $n(n-1)$ permutations, $n^2$ products. All orders of n items: $n!$, which is 3,628,800 for only 10.

They are made one by one, so memory is no problem. Time is. Before you loop over them, work out how many there are: \`math.comb(n, k)\` and \`math.perm(n, k)\`.

They work by **position**, not by value: \`combinations([3, 3], 2)\` has one pair, (3, 3).

Read more: [combinatoric iterators](https://docs.python.org/3/library/itertools.html#itertools.combinations). Beazley and Jones, *Python Cookbook*, recipe 4.9. Ramalho, *Fluent Python*, chapter 17.`,
        },
      ],
    },
  ],
}

const groups: Page = {
  id: 'groups',
  title: 'groupby: equal neighbours',
  summary: 'A new group wherever it changes.',
  blocks: [
    { t: 'viz', algo: 'pl-py-itt-runs', caption: 'The a comes back at the end. What does that mean for the groups?' },
    { t: 'syntax', id: 'groupby', title: 'A key and its items' },
    {
      t: 'lab',
      id: 'by-length',
      title: 'Grouped by length',
      ask: {
        q: 'The words are grouped by their length. How many lines are printed?',
        options: ['2', '3', '4'],
        miss: ['cat and pen both have 3 letters, but mango stands between them.', '', 'to and be stand side by side, so they share one group.'],
        answer: 1,
        why: 'Lengths 2 2, then 5, then 3: three groups.',
      },
    },
    { t: 'breakit', id: 'unsorted', title: 'Cities by state', say: 'It should print MH 2, then KA 1.' },
    { t: 'arrange', id: 'streak', title: 'The longest streak', goal: 'W is a win, L a loss. Print the most wins in a row: 3.' },
    {
      t: 'make',
      id: 'squeeze',
      title: 'Squeeze a text',
      task: 'Read a word. Write each **run** of equal letters as the letter and its length, with spaces between.',
      tests: [
        { input: 'aaabccd\n', output: 'a3 b1 c2 d1\n' },
        { input: 'abab\n', output: 'a1 b1 a1 b1\n' },
        { input: 'zzzz\n', output: 'z4\n' },
      ],
      hints: ['groupby gives the letter and the items of the run.', 'The items have no length: `len(list(run))`.', '`" ".join(…)` puts the pieces together.'],
      slips: [
        { id: 'all-together', out: ['a3 b1 c2 d1\n', 'a2 b2\n', 'z4\n'], say: 'You counted each letter in the whole word. abab has four runs of one letter.' },
        { id: 'no-one', out: ['a3 b c2 d\n', 'a b a b\n', 'z4\n'], say: 'The task wants the number behind every letter, even when it is 1.' },
      ],
    },
    { t: 'check', ids: ['it-gr-count', 'it-gr-sort', 'it-gr-later'] },
    {
      t: 'deeper',
      title: 'A group does not wait',
      blocks: [
        {
          t: 'md',
          md: `The group is not a list. It reads from the same source as groupby itself, so when you go on to the next group, the old one is **empty**. Turn it into a list at once if you need it later.

For one group per key, sort by the same key first: \`groupby(sorted(xs, key=f), key=f)\`. If the order does not matter, a \`defaultdict(list)\` needs no sorting and is often simpler.

Read more: [groupby](https://docs.python.org/3/library/itertools.html#itertools.groupby). Beazley and Jones, *Python Cookbook*, recipe 1.15.`,
        },
      ],
    },
  ],
}

const cache: Page = {
  id: 'cache',
  title: 'functools: remember it',
  summary: 'One line, and nothing is worked out twice.',
  blocks: [
    { t: 'viz', algo: 'pl-py-itt-cache', caption: 'fib(0) is 0, fib(1) is 1. Every other one is the sum of the two before it.' },
    { t: 'syntax', id: 'tools', title: 'Three from functools' },
    {
      t: 'lab',
      id: 'once',
      title: 'How often does it work?',
      ask: {
        q: 'square is called with 4, 5 and 4 again. What is printed?',
        options: ['work work work 16', 'work work 16', 'work 16'],
        miss: ['The second 4 is answered from the cache.', '', '5 is a different number, so it runs for 5, too.'],
        answer: 1,
        why: 'It runs once for each different number.',
      },
    },
    { t: 'breakit', id: 'lists', title: 'The sum of a list', say: 'It should print 6.' },
    {
      t: 'make',
      id: 'stairs',
      title: 'Climbing stairs',
      task: 'You climb n stairs, taking **1 or 2** at a time. In how many ways can you do it? For 3 stairs: 1+1+1, 1+2, 2+1. It must be fast for 50.',
      tests: [
        { input: '3\n', output: '3\n' },
        { input: '5\n', output: '8\n' },
        { input: '50\n', output: '20365011074\n' },
      ],
      hints: ['The last move was 1 stair or 2. So `ways(n)` is the sum of two smaller ones.', 'There is one way to climb 0 stairs, and one for 1 stair.', 'Without `@cache` above the function, 50 would take many minutes.'],
      slips: [
        { id: 'one-behind', out: ['2\n', '5\n', '12586269025\n'], say: 'One step behind: 2 stairs can be climbed in two ways. Check your smallest cases.' },
        { id: 'no-order', out: ['2\n', '3\n', '26\n'], say: '1+2 and 2+1 are two different ways. You counted them as one.' },
        { id: 'slow', out: ['3\n', '8\n', null], say: 'Right, but it never finishes for 50. The same numbers are worked out again and again. What keeps an answer?' },
      ],
    },
    { t: 'check', ids: ['it-ca-when', 'it-ca-key', 'it-ca-partial'] },
    {
      t: 'deeper',
      title: 'What the cache costs',
      blocks: [
        {
          t: 'md',
          md: `\`cache\` keeps every answer for as long as the program runs. \`lru_cache(maxsize=1000)\` keeps the last thousand and forgets the ones not used for longest.

Only cache functions whose answer depends on nothing but their arguments. A function that reads the clock or a file would give yesterday's answer.

\`partial(f, 2)\` is a new function with the first argument already filled in. \`reduce(f, xs)\` puts a list together two by two; for sums use \`sum\`, and otherwise a loop is often easier to read.

Read more: [functools](https://docs.python.org/3/library/functools.html). Ramalho, *Fluent Python*, chapters 7 and 9. Beazley and Jones, *Python Cookbook*, recipe 7.8.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [lazy, combos, groups, cache]
