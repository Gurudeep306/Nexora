import type { Page } from '@/learn/types'

/* The STL in one picture: the shared words. The C++ is in in/cpp.ts. */

const parts: Page = {
  id: 'parts',
  title: 'Three parts that fit',
  summary: 'Containers hold. Algorithms work. Iterators join the two.',
  minutes: 9,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-stl-find', caption: 'The vector holds the items. find does the looking. begin and end are all it is told.' },
    { t: 'syntax', id: 'find', title: 'One line, three parts' },
    {
      t: 'lab',
      id: 'swap-container',
      title: 'Swap the container',
      ask: {
        q: 'The same call to find runs on a vector, a list and a set. What does it print?',
        options: ['vector', 'vector, list and set', 'It does not compile for the list'],
        answer: 1,
        why: 'find only steps from place to place, and every container can do that.',
      },
    },
    { t: 'breakit', id: 'member-find', title: 'Asking the vector', say: 'In many languages a list can search itself. Here is that habit in C++.' },
    {
      t: 'make',
      id: 'where',
      title: 'Where is it?',
      task: 'The program has read a number `x` and then a vector `v`. Print the position of the first `x`, counting from 0, or `none`.',
      tests: [
        { input: '9\n7 3 9 4 9\n', output: '2\n' },
        { input: '7\n7 3\n', output: '0\n' },
        { input: '5\n7 3 9\n', output: 'none\n' },
      ],
      hints: ['`std::find` hands back a place. Keep it: `auto it = …`.', 'If `it == v.end()`, the number is not there.', 'The position is how far the place is from the start: `it - v.begin()`.'],
    },
    { t: 'check', ids: ['stl-parts-match', 'stl-parts-end', 'stl-parts-why'] },
    {
      t: 'deeper',
      title: 'Why it is built this way',
      blocks: [
        {
          t: 'md',
          md: `Say a library has 10 containers and 60 algorithms. Written for each other directly, that is 600 functions. With iterators in between it is 10 + 60 = 70 pieces, and **your** container works with all 60 algorithms on the day you give it iterators.

Alexander Stepanov designed it so, and it joined standard C++ in the 1990s. "STL" is the old name of that library. Today it means the containers, iterators and algorithms of the C++ standard library.

Read more: Josuttis, *The C++ Standard Library*, chapter 6. Stroustrup, *A Tour of C++*, the chapters on containers and algorithms. The standard's own list of algorithms: [eel.is/c++draft/algorithms](https://eel.is/c++draft/algorithms).`,
        },
      ],
    },
  ],
}

const iterators: Page = {
  id: 'iterators',
  title: 'An iterator is a place',
  summary: 'Step with ++, read with *, stop at end.',
  minutes: 10,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-stl-walk', caption: 'Three moves are enough for every container: compare, read, step.' },
    { t: 'syntax', id: 'loop', title: 'The loop behind range-for' },
    {
      t: 'lab',
      id: 'half-open',
      title: 'Part of a container',
      ask: {
        q: 'It sorts from begin() + 1 to begin() + 4. What does it print?',
        options: ['1 2 3 5 9', '9 1 3 5 2', '9 1 2 3 5', '9 5 3 2 1'],
        answer: 1,
        why: 'Places 1, 2 and 3 get sorted. Place 4 is where it stops, so the 2 is not touched.',
      },
    },
    { t: 'breakit', id: 'sort-list', title: 'A sort that will not compile', say: 'find works on a list. Does sort?' },
    { t: 'arrange', id: 'by-hand', title: 'Walk it by hand', goal: 'Print the items of a list, each on its own line.' },
    {
      t: 'make',
      id: 'backwards',
      title: 'From the back',
      task: 'The program has read a vector of words. Print them from **last to first**, one on each line.',
      tests: [
        { input: 'red green blue\n', output: 'blue\ngreen\nred\n' },
        { input: 'one\n', output: 'one\n' },
        { input: '\n', output: '' },
      ],
      hints: ['Every container has a second pair of places, for walking backwards.', 'They are `rbegin()` and `rend()`. `++it` then steps towards the front.', '`for (auto it = words.rbegin(); it != words.rend(); ++it)`, and print `*it`.'],
    },
    { t: 'check', ids: ['stl-it-star', 'stl-it-count', 'stl-it-kinds'] },
    {
      t: 'deeper',
      title: 'Kinds of iterator',
      blocks: [
        {
          t: 'complexity',
          title: 'What each kind can do',
          rows: [
            { op: 'Forward', time: '++it', note: 'unordered_map, unordered_set, forward_list' },
            { op: 'Bidirectional', time: '++it, --it', note: 'list, map, set' },
            { op: 'Random access', time: 'it + 5, it1 - it2, it1 < it2', note: 'vector, deque, array, string' },
          ],
        },
        {
          t: 'md',
          md: `An algorithm asks for the weakest kind it can work with. find needs only ++. sort jumps around, so it needs random access.

A plain pointer into an array is a random access iterator too: \`std::sort(a, a + n)\` works on a C array.`,
        },
      ],
    },
  ],
}

const algorithms: Page = {
  id: 'algorithms',
  title: 'Bring your own question',
  summary: 'Hand an algorithm a small function, and it does the loop.',
  minutes: 9,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-stl-count', caption: 'The lambda sees one mark at a time. It knows nothing about the loop.' },
    { t: 'syntax', id: 'count-if', title: 'An algorithm and a lambda' },
    {
      t: 'lab',
      id: 'capture',
      title: 'A limit from outside',
      ask: {
        q: 'limit is captured by value, then changed to 0. How many are above it?',
        options: ['2', '4', '0'],
        answer: 0,
        why: 'The lambda took its own copy of limit, 50, on the day it was made.',
      },
    },
    { t: 'breakit', id: 'no-capture', title: 'It cannot see limit', say: 'The square brackets are empty here.' },
    { t: 'arrange', id: 'three-lines', title: 'Sort, then ask', goal: 'Print the smallest number and how many are even: 2, then 3.' },
    {
      t: 'make',
      id: 'long-words',
      title: 'Long words',
      task: 'The program has read a vector of words. Print how many have **more than 4** letters. Use `std::count_if`.',
      tests: [
        { input: 'I like small programs\n', output: '2\n' },
        { input: 'four five\n', output: '0\n' },
        { input: 'apple mango\n', output: '2\n' },
      ],
      hints: ['The range is `words.begin(), words.end()`.', 'The question takes one word: `[](const std::string& w) { … }`.', 'Inside: `return w.size() > 4;`. Print what count_if returns.'],
    },
    { t: 'check', ids: ['stl-alg-pick', 'stl-alg-capture', 'stl-alg-loop'] },
    {
      t: 'deeper',
      title: 'The short form in C++20',
      blocks: [
        {
          t: 'lab',
          id: 'ranges',
          title: 'No begin, no end',
          ask: { q: 'What does it print?', options: ['3', '4', 'begin and end are missing, so nothing'], answer: 0, why: 'The algorithms in std::ranges take the whole container and find begin and end themselves.' },
        },
        { t: 'md', md: 'Both forms are common in real code. The chapter on pair, tuple, optional and ranges has more.' },
      ],
    },
  ],
}

const valid: Page = {
  id: 'valid',
  title: 'When a place goes stale',
  summary: 'Change the container, and old iterators may point nowhere.',
  minutes: 11,
  blocks: [
    { t: 'viz', algo: 'pl-cpp-stl-stale', caption: 'Nothing warns you. The old iterator looks as good as before.' },
    { t: 'syntax', id: 'erase', title: 'erase hands you a fresh place' },
    {
      t: 'lab',
      id: 'list-stays',
      title: 'A list does not move',
      ask: {
        q: 'it points at 20 in a list. Then items are added at both ends. What is *it?',
        options: ['10', '20', 'Nobody can say'],
        answer: 1,
        why: 'Each list item has its own box, and a box never moves. In a vector this would be a bug.',
      },
    },
    { t: 'breakit', id: 'moved', title: 'Writing into the old block', say: 'first is a reference to v[0]. It should change v[0] to 99.' },
    { t: 'arrange', id: 'erase-odd', title: 'Remove while walking', goal: 'Remove every odd number from 1, 3, 4, 7, 8.' },
    {
      t: 'make',
      id: 'no-doubles',
      title: 'Drop the repeats',
      task: 'The program has read a list of numbers. Remove every number that **equals the one before it**, then the program prints the rest.',
      tests: [
        { input: '4 4 7 7 7 4\n', output: '4 7 4 \n' },
        { input: '1 2 3\n', output: '1 2 3 \n' },
        { input: '5 5 5 5\n', output: '5 \n' },
      ],
      hints: ['Keep two places: the item you are at, and the one before it. `std::prev(it)` gives the one before.', 'Start at the second item. An empty list has none, so check that first.', 'If the two are equal, `it = xs.erase(it)`. Otherwise `++it`.'],
    },
    { t: 'check', ids: ['stl-val-which', 'stl-val-erase', 'stl-val-reserve'] },
    {
      t: 'deeper',
      title: 'Who stays valid?',
      blocks: [
        {
          t: 'complexity',
          title: 'After adding or removing an item',
          rows: [
            { op: 'vector, string', time: 'all, if the block moved', note: 'otherwise the ones at and after the change' },
            { op: 'deque', time: 'all, for a change in the middle', note: 'adding at an end keeps references, but not iterators' },
            { op: 'list, map, set', time: 'only the removed item', note: 'everything else stays valid' },
            { op: 'unordered_map, unordered_set', time: 'all, after a rehash', note: 'references to the items stay valid' },
          ],
        },
        {
          t: 'md',
          md: `These bugs are quiet. Two tools make them loud: \`-D_GLIBCXX_DEBUG\` with GCC checks every iterator, and \`-fsanitize=address\` stops at the first read of freed memory.

Read more: Meyers, *Effective STL*, Item 9, on the ways to erase. The exact rule for each container is in the standard: [eel.is/c++draft/containers](https://eel.is/c++draft/containers).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [parts, iterators, algorithms, valid]
