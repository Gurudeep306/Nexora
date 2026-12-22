import type { Page } from '@/learn/types'

/* The algorithms: the shared words. The C++ is in in/cpp.ts. */

const sort: Page = {
  id: 'sort',
  title: 'sort',
  summary: 'Two iterators in, the range between them in order.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-alg-sort', caption: 'Try a vector that is sorted already: a bad pivot costs more. The library picks better ones.' },
    { t: 'syntax', id: 'sort', title: 'All of it, or a part' },
    {
      t: 'lab',
      id: 'part',
      title: 'Only the first three',
      ask: {
        q: 'What is printed?',
        options: ['1 2 5 8 9', '5 8 9 1 2', '5 8 9 2 1'],
        miss: ['That sorts everything. The range ends after three items.', 'Nothing sorts the last two. They stay as they were.', ''],
        answer: 2,
        why: 'The end is the place after the third item. 2 and 1 are outside the range and stay.',
      },
    },
    { t: 'breakit', id: 'dedupe', title: 'Each number once', say: 'It should print 1 2 3.' },
    { t: 'arrange', id: 'median', title: 'The one in the middle', goal: 'Print the middle value of the marks, 60, and then the highest, 95.' },
    {
      t: 'make',
      id: 'closest',
      title: 'The closest two',
      task: 'Read at least two numbers. Print the **smallest difference** between any two of them.',
      tests: [
        { input: '30 5 20 90 23\n', output: '3\n' },
        { input: '4 9 4\n', output: '0\n' },
        { input: '100 1\n', output: '99\n' },
        { input: '-5 6 20 -1\n', output: '4\n' },
      ],
      hints: ['After sorting, the two closest numbers stand next to each other.', 'Sort, then look at each pair of neighbours `v[i] - v[i - 1]`.', 'Start the best with the first pair and use `std::min` to keep the smaller one.'],
      slips: [
        { id: 'unsorted', out: ['15\n', '5\n', '99\n', '11\n'], say: 'You compared neighbours in the order they were typed. The two closest may stand far apart until you sort.' },
        { id: 'largest', out: ['60\n', '5\n', '99\n', '14\n'], say: 'This is the largest gap between neighbours. The smallest one is asked for.' },
      ],
    },
    { t: 'check', ids: ['alg-so-range', 'alg-so-list', 'alg-so-cost'] },
    {
      t: 'deeper',
      title: 'What std::sort really does',
      blocks: [
        {
          t: 'md',
          md: `The standard only promises the result and at most about n · log n comparisons. The usual implementation, **introsort**, is three methods in one: splitting around a pivot as above, a switch to heapsort when the splits are bad, and insertion sort for short parts. The switch is why no input can make it slow.

For n = 1,000,000 that is about 20 million comparisons, against 500,000 million for comparing every pair.

Read more: [eel.is/c++draft/sort](https://eel.is/c++draft/sort). Josuttis, *The C++ Standard Library*, chapter 11. Meyers, *Effective STL*, Item 31: which sorting algorithm to choose.`,
        },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'Your own order',
  summary: 'Hand sort a small function that says who comes first.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-alg-order', caption: 'You never move anything. You only answer yes or no.' },
    { t: 'syntax', id: 'lambda', title: 'The question, written down' },
    {
      t: 'lab',
      id: 'marks',
      title: 'Highest marks first',
      ask: {
        q: 'Ravi and Meera both have 80. Who comes first?',
        options: ['Meera: M comes before R', 'Ravi: he was first in the vector', 'Nobody can say'],
        miss: ['The names are never compared.', '', 'That is plain sort. stable_sort promises more.'],
        answer: 1,
        why: 'stable_sort keeps equal items in their old order. With plain sort, nobody could say.',
      },
    },
    { t: 'breakit', id: 'whole', title: 'By age', say: 'It should print Zoya, the youngest.' },
    { t: 'arrange', id: 'two-keys', title: 'Two rules', goal: 'Most points first; equal points by name. It prints Asha, Zoya, Ravi.' },
    {
      t: 'make',
      id: 'last-digit',
      title: 'By the last digit',
      task: 'Read positive numbers. Print them ordered by their **last digit**, smallest first. When the last digits are equal, the **larger number** comes first.',
      tests: [
        { input: '21 40 13 91 7\n', output: '40 91 21 13 7\n' },
        { input: '5 15 25\n', output: '25 15 5\n' },
        { input: '9 8 7\n', output: '7 8 9\n' },
        { input: '30\n', output: '30\n' },
      ],
      hints: ['`x % 10` is the last digit.', 'If the last digits differ, compare those.', 'If they are the same: `return a > b;`.'],
      slips: [
        { id: 'one-key', out: ['40 21 91 13 7 \n', '5 15 25 \n', '7 8 9 \n', '30 \n'], say: 'The last digits are in order, but numbers with the same last digit are not. Your rule needs a second part.' },
        { id: 'and', out: ['40 21 91 13 7 \n', '5 15 25 \n', '9 8 7 \n', '30 \n'], say: 'Both rules at once never fit all pairs. Ask the second question only when the first one is a tie.' },
      ],
    },
    { t: 'check', ids: ['alg-or-strict', 'alg-or-says', 'alg-or-proj'] },
    {
      t: 'deeper',
      title: 'Why <= is a bug',
      blocks: [
        {
          t: 'md',
          md: `sort relies on three promises: no item comes before itself, a before b means b is not before a, and the order carries over from a to b to c. The standard calls this a **strict weak ordering**.

With \`a <= b\`, an item comes before itself, and the first two promises break. sort may then run past the end of the vector: undefined behaviour, often only with many equal items, so tests miss it.

Read more: Meyers, *Effective STL*, Item 21: always have comparison functions return false for equal values.`,
        },
      ],
    },
  ],
}

const search: Page = {
  id: 'search',
  title: 'Search by halving',
  summary: 'In a sorted range, twenty looks find one in a million.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-alg-bound', caption: 'Look for 35, which is not there. The answer is where it would go.' },
    { t: 'syntax', id: 'bounds', title: 'Three questions' },
    {
      t: 'lab',
      id: 'count-equal',
      title: 'How many are equal?',
      ask: {
        q: 'What is printed for 2?',
        options: ['1 and 4, so 3 of them', '1 and 3, so 2 of them', '2 and 4, so 2 of them'],
        miss: ['', 'Place 3 still holds a 2. upper_bound goes one further.', 'Place 1 is the first 2, counting from 0.'],
        answer: 0,
        why: 'lower_bound finds the first 2, at place 1. upper_bound finds the first item after them, at place 4.',
      },
    },
    { t: 'breakit', id: 'not-sorted', title: 'Is 9 there?', say: 'It should print yes.' },
    {
      t: 'make',
      id: 'rank',
      title: 'Your place in the list',
      task: 'Read `n` and `n` scores, then more scores until the input ends. For each of those, print its **rank**: 1 plus how many of the n scores are higher.',
      tests: [
        { input: '5\n70 90 80 90 60\n85 90 10\n', output: '3\n1\n6\n' },
        { input: '1\n50\n50 51 49\n', output: '1\n1\n2\n' },
        { input: '3\n5 5 5\n5 4\n', output: '1\n4\n' },
      ],
      hints: ['Sort the n scores once, before the questions.', 'The higher ones are all items from `upper_bound` to the end.', '`v.end() - std::upper_bound(v.begin(), v.end(), x) + 1`'],
      slips: [
        { id: 'lower', out: ['3\n3\n6\n', '2\n1\n2\n', '4\n4\n'], say: 'An equal score is counted as higher. Skip the equal ones too: one of the two bounds stops behind them.' },
        { id: 'from-front', out: ['4\n6\n1\n', '2\n2\n1\n', '4\n1\n'], say: 'You counted the lower scores. Rank 1 is the best, so count from the other end.' },
      ],
    },
    { t: 'check', ids: ['alg-se-looks', 'alg-se-found', 'alg-se-which'] },
    {
      t: 'deeper',
      title: 'What it costs',
      blocks: [
        {
          t: 'complexity',
          title: 'Looking for one of n items',
          rows: [
            { op: 'find', time: 'n', note: 'any range, any order' },
            { op: 'binary_search, lower_bound', time: 'log n', note: 'sorted, and with jumps: vector, deque, array' },
            { op: 'sort first, then search', time: 'n log n', note: 'worth it when you search many times' },
          ],
        },
        { t: 'md', md: 'On a `std::set`, call the member `s.lower_bound(x)`. The free `std::lower_bound` works too, but it has to walk the set step by step. See Meyers, *Effective STL*, Item 44: prefer member functions to algorithms with the same names.' },
      ],
    },
  ],
}

const remove: Page = {
  id: 'remove',
  title: 'remove, then erase',
  summary: 'Why taking items out needs two steps, and how to write it in one.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-alg-remove', caption: 'One walk, and each item moves at most once.' },
    { t: 'syntax', id: 'erase', title: 'The old way and the short way' },
    {
      t: 'lab',
      id: 'leftovers',
      title: 'Only remove',
      ask: {
        q: 'The zeros are removed, with no erase. What are the size and the first three items?',
        options: ['3, and 5 8 2', '5, and 5 8 2', '5, and 5 0 8'],
        miss: ['The size changes only with erase.', '', 'The zeros in front are gone: 8 moved up.'],
        answer: 1,
        why: 'The items to keep are at the front. The vector itself never became shorter.',
      },
    },
    { t: 'breakit', id: 'only-remove', title: 'Away with the zeros', say: 'It should print 5 8 2.' },
    { t: 'arrange', id: 'unique', title: 'Each one once', goal: 'Print every number once, in order: 1 3 7. unique removes only equal neighbours.' },
    {
      t: 'make',
      id: 'clean',
      title: 'Clean the readings',
      task: 'The program has read numbers. Take out all that are **below 0 or above 100**. Print how many were taken out, then the rest on one line, or `none`.',
      tests: [
        { input: '50 -3 101 0 100\n', output: '2\n50 0 100\n' },
        { input: '-1 -1 200\n', output: '3\nnone\n' },
        { input: '7\n', output: '0\n7\n' },
      ],
      hints: ['`std::erase_if` takes the vector and a function that says which items go.', 'It hands back how many it took out.', '`[](int x) { return x < 0 || x > 100; }`'],
      slips: [
        { id: 'keep', out: ['3\n-3 101 \n', '0\n-1 -1 200 \n', '1\nnone\n'], say: 'The good ones went and the bad ones stayed. The function says who has to **go**.' },
        { id: 'edges', out: ['4\n50 \n', '3\nnone\n', '0\n7 \n'], say: '0 and 100 are allowed, and you took them out. Look at the signs at the two edges.' },
      ],
    },
    { t: 'check', ids: ['alg-re-size', 'alg-re-unique', 'alg-re-loop'] },
    {
      t: 'deeper',
      title: 'Why remove cannot do it alone',
      blocks: [
        {
          t: 'md',
          md: `An algorithm knows a range only by its two iterators. It can move items, but it cannot reach the container that owns them. So remove does its half and hands back the new end; the container's own erase does the other.

This is called the **erase-remove idiom**. Since C++20, \`std::erase(v, x)\` and \`std::erase_if(v, test)\` do both for every standard container.

Read more: Meyers, *Effective STL*, Item 32: follow remove-like algorithms by erase. [eel.is/c++draft/alg.remove](https://eel.is/c++draft/alg.remove).`,
        },
      ],
    },
  ],
}

const whole: Page = {
  id: 'whole',
  title: 'One call instead of a loop',
  summary: 'Add up, count, change and find the best, each by its name.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-alg-whole', caption: 'The start value can be anything, and it decides the type of the sum.' },
    { t: 'syntax', id: 'whole', title: 'The name says what it does' },
    {
      t: 'lab',
      id: 'report',
      title: 'Three at once',
      ask: {
        q: 'The marks are 72, 35, 90 and 58. What is printed?',
        options: ['3 passed, best 90, sum 255', '3 passed, best 3, sum 255', '1 passed, best 90, sum 255'],
        miss: ['', 'That is a place, not a mark. The code uses the star.', '1 is how many failed.'],
        answer: 0,
        why: 'max_element hands back a place, and the star reads the item there.',
      },
    },
    { t: 'breakit', id: 'cut', title: 'The bill', say: 'It should print 6.75.' },
    {
      t: 'make',
      id: 'below',
      title: 'Below the average',
      task: 'The program has read at least one number. Print how many are **below the average** of them all.',
      tests: [
        { input: '1 2 6\n', output: '2\n' },
        { input: '1 2\n', output: '1\n' },
        { input: '5 5 5\n', output: '0\n' },
        { input: '1 1 2 2 3\n', output: '2\n' },
      ],
      hints: ['First the sum with `std::accumulate`, then the average.', 'Start with `0.0`, so that the average keeps its decimals.', '`std::count_if` with a function that captures the average: `[=](int x) { return x < avg; }`.'],
      slips: [
        { id: 'whole-average', out: ['2\n', '0\n', '0\n', '0\n'], say: 'The average was cut to a whole number: for 1 1 2 2 3 it is 1.8. Look at the type of your start value.' },
        { id: 'equal-too', out: ['2\n', '1\n', '3\n', '2\n'], say: 'Numbers equal to the average are counted too. Below means less.' },
      ],
    },
    { t: 'check', ids: ['alg-wh-type', 'alg-wh-match', 'alg-wh-empty'] },
  ],
}

export const pages: Page[] = [sort, order, search, remove, whole]
