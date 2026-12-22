import type { Page } from '@/learn/types'

/* vector, deque, list and array: the shared words. The C++ is in in/cpp.ts. */

const vector: Page = {
  id: 'vector',
  title: 'vector: one block that grows',
  summary: 'Items side by side, with some free room at the end.',
  minutes: 10,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-seq-grow', caption: 'Most pushes cost one step. Now and then one of them moves everybody.' },
    { t: 'syntax', id: 'vector', title: 'The calls you use every day' },
    {
      t: 'lab',
      id: 'moves',
      title: 'How often does it move?',
      ask: {
        q: 'It adds 1000 items and counts how often the capacity changes. What does it print with GCC?',
        options: ['1000', '500', '11'],
        answer: 2,
        why: 'The room goes 1, 2, 4, 8 and so on up to 1024. That is 11 blocks for 1000 items.',
      },
    },
    { t: 'breakit', id: 'reserve-size', title: 'Room is not items', say: 'reserve(3) makes room for three. Then three items are written.' },
    {
      t: 'make',
      id: 'undo',
      title: 'Type and undo',
      task: 'Read numbers. A number above 0 is added at the back. A **0 removes the last one**, if there is one. Print what is left, with a space after each.',
      tests: [
        { input: '5 8 0 3\n', output: '5 3 \n' },
        { input: '0 0 4\n', output: '4 \n' },
        { input: '1 2 0 0 0 7 9\n', output: '7 9 \n' },
      ],
      hints: ['`push_back(x)` adds at the back and `pop_back()` removes from there.', 'pop_back on an empty vector is a bug. Ask `v.empty()` first.', 'In the loop: if x is 0, remove when not empty. Otherwise add. Print after the loop.'],
    },
    { t: 'check', ids: ['seq-vec-cap', 'seq-vec-reserve', 'seq-vec-at'] },
    {
      t: 'deeper',
      title: 'Why doubling is cheap',
      blocks: [
        {
          t: 'md',
          md: `The moves for n pushes add up to 1 + 2 + 4 + … , and the last block before the end was smaller than n. So the sum is below 2n: less than two moves for each push, **on average**. This is called amortised constant time.

Growing by a fixed 10 places instead would move 10 + 20 + 30 + … items, which grows like n².

The standard asks for the average, not for doubling. GCC and Clang double, Microsoft's library grows by half.

Read more: the DSA lesson on dynamic arrays. Meyers, *Effective STL*, Item 14, on reserve.`,
        },
      ],
    },
  ],
}

const middle: Page = {
  id: 'middle',
  title: 'What the middle costs',
  summary: 'insert and erase shift everything behind them.',
  minutes: 9,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-seq-shift', caption: 'Try position 0, then the end. Watch the counter.' },
    { t: 'syntax', id: 'insert', title: 'A place, then a value' },
    {
      t: 'lab',
      id: 'insert-erase',
      title: 'One in, one out',
      ask: {
        q: 'v is 10 20 30. What is printed after the insert and the erase?',
        options: ['99 20 30', '10 99 30', '99 10 20 30'],
        answer: 0,
        why: 'The insert gives 10 99 20 30. The erase takes away the first item, 10.',
      },
    },
    { t: 'breakit', id: 'insert-index', title: 'A position is not a place', say: 'Insert 99 at position 1.' },
    { t: 'arrange', id: 'rotate', title: 'Last to the front', goal: 'Move the last item to the front: 1 2 3 4 becomes 4 1 2 3.' },
    {
      t: 'make',
      id: 'sorted-insert',
      title: 'Into its place',
      task: 'The program has read `x` and a vector `v` that is **already sorted**. Put `x` where it belongs, so that `v` stays sorted.',
      tests: [
        { input: '25\n10 20 30 40\n', output: '10 20 25 30 40 \n' },
        { input: '5\n10 20\n', output: '5 10 20 \n' },
        { input: '99\n10 20\n', output: '10 20 99 \n' },
        { input: '7\n\n', output: '7 \n' },
      ],
      hints: ['Walk with an iterator until you meet an item that is not smaller than x.', '`auto it = v.begin(); while (it != v.end() && *it < x) ++it;`', 'Then `v.insert(it, x);`. It also works when it is at end.'],
    },
    { t: 'check', ids: ['seq-mid-moves', 'seq-mid-erase', 'seq-mid-front'] },
    {
      t: 'deeper',
      title: 'Removing without the shift',
      blocks: [
        {
          t: 'lab',
          id: 'swap-pop',
          title: 'When the order does not matter',
          ask: { q: 'It removes the item at position 1 without a shift. What is left of 10 20 30 40?', options: ['10 30 40', '10 40 30', '40 10 30'], answer: 1, why: 'The last item, 40, takes the empty place. One step instead of many, and the order is lost.' },
        },
      ],
    },
  ],
}

const deque: Page = {
  id: 'deque',
  title: 'deque: open at both ends',
  summary: 'Fast at the front and at the back, and d[i] still works.',
  minutes: 8,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-seq-deque', caption: 'New blocks are added on either side, so no item ever has to move for them.' },
    { t: 'syntax', id: 'deque', title: 'Two ends, four calls' },
    {
      t: 'lab',
      id: 'both-ends',
      title: 'Front and back',
      ask: {
        q: 'What is the final order?',
        options: ['2 1 3', '3 1 2', '1 2 3', '2 3 1'],
        answer: 2,
        why: 'Follow it: 2, then 2 3, then 1 2 3, then 0 1 2 3. pop_front takes the 0 away again.',
      },
    },
    { t: 'breakit', id: 'vector-front', title: 'The call that is missing', say: 'Add 5 at the front of a vector.' },
    {
      t: 'make',
      id: 'last-k',
      title: 'Only the last few',
      task: 'Read `k`, then some numbers. Never keep more than **the last k** of them. Print them at the end, with a space after each.',
      tests: [
        { input: '3\n1 2 3 4 5\n', output: '3 4 5 \n' },
        { input: '2\n9\n', output: '9 \n' },
        { input: '1\n4 7 2\n', output: '2 \n' },
      ],
      hints: ['New numbers come in at the back. Old ones have to leave at the front.', 'After each push_back, look at the size.', '`if (d.size() > k) d.pop_front();`'],
    },
    { t: 'check', ids: ['seq-deq-ends', 'seq-deq-block', 'seq-deq-pick'] },
  ],
}

const listPage: Page = {
  id: 'list',
  title: 'list: boxes and arrows',
  summary: 'Nothing ever moves, but every item has to be walked to.',
  minutes: 9,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-seq-list', caption: 'The insert touches the neighbours only. The walk before it is the slow part.' },
    { t: 'syntax', id: 'list', title: 'Insert before a place' },
    {
      t: 'lab',
      id: 'splice',
      title: 'Hand over the boxes',
      ask: {
        q: 'splice puts the boxes of b into a. What does it print?',
        options: ['1 8 9 2, and b has 2', '1 8 9 2, and b has 0', '1 2 8 9, and b has 0'],
        answer: 1,
        why: 'No item is copied. The boxes change owner, so b is empty afterwards.',
      },
    },
    { t: 'breakit', id: 'list-index', title: 'No square brackets', say: 'Print the second item.' },
    {
      t: 'make',
      id: 'pads',
      title: 'A mark after each negative',
      task: 'The program has read a list. Put a **0 after every negative** number. The program prints the list.',
      tests: [
        { input: '4 -2 7 -5\n', output: '4 -2 0 7 -5 0 \n' },
        { input: '1 2\n', output: '1 2 \n' },
        { input: '-1 -1\n', output: '-1 0 -1 0 \n' },
      ],
      hints: ['Walk with an iterator: `for (auto it = xs.begin(); it != xs.end(); ++it)`.', 'insert puts the item **before** a place. After it means before the next one: `std::next(it)`.', '`if (*it < 0) xs.insert(std::next(it), 0);`. The loop then sees the 0 and steps on.'],
    },
    { t: 'check', ids: ['seq-list-read', 'seq-list-stays', 'seq-list-memory'] },
  ],
}

const choose: Page = {
  id: 'choose',
  title: 'Which one?',
  summary: 'Start with vector. Leave it for a reason you can name.',
  minutes: 10,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-seq-cost', caption: 'Small numbers win. Change the size and see which cells grow.' },
    { t: 'syntax', id: 'array', title: 'array: when the size never changes' },
    {
      t: 'lab',
      id: 'array-copy',
      title: 'b = a',
      ask: {
        q: 'b is made from a, then b[0] changes. What is a[0]?',
        options: ['9', '1', 'It does not compile'],
        answer: 1,
        why: 'A std::array is a value. b = a copies all the items, unlike a plain C array, which cannot be assigned at all.',
      },
    },
    { t: 'breakit', id: 'at', title: 'One too far', say: 'Three items, and a loop that ends too late. at() checks the position.' },
    { t: 'arrange', id: 'count-days', title: 'Seven counters', goal: 'Count the days 0 to 6 in a list, then print how often day 2 came.' },
    {
      t: 'make',
      id: 'dice',
      title: 'Dice counts',
      task: 'Read dice throws from 1 to 6. Print six numbers, one on each line: how often each side came up. Use a `std::array`.',
      tests: [
        { input: '3 6 3 1\n', output: '1\n0\n2\n0\n0\n1\n' },
        { input: '\n', output: '0\n0\n0\n0\n0\n0\n' },
        { input: '6 6 6\n', output: '0\n0\n0\n0\n0\n3\n' },
      ],
      hints: ['Six counters, all 0 at the start: `std::array<int, 6> count{};`', 'Side 1 belongs to position 0.', '`for (int d; std::cin >> d; ) count[d - 1]++;`, then print each one.'],
    },
    { t: 'check', ids: ['seq-ch-match', 'seq-ch-array', 'seq-ch-cache'] },
    {
      t: 'deeper',
      title: 'Why vector wins more often than the counts say',
      blocks: [
        {
          t: 'md',
          md: `The table counts items. A real machine does not read items, it reads **cache lines** of about 64 bytes. Walking a vector, one trip to memory brings the next 16 ints as well. In a list, each box may be anywhere, so each step can be a trip of its own.

That is why a vector often beats a list even at inserting in the middle: the list has to walk there first.

The C++ Core Guidelines say it in one rule, SL.con.2: prefer \`std::vector\` by default, unless you have a reason to use a different container.

Read more: Stroustrup, *A Tour of C++*, the chapter on containers. Josuttis, *The C++ Standard Library*, chapter 7.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [vector, middle, deque, listPage, choose]
