import type { Page } from '@/learn/types'

/*
 * Arrays and lists, in the seven-beat format (../AUTHORING.md): the shared
 * words. Everything written in a language is in in/<language>.ts.
 */

const fixed: Page = {
  id: 'fixed',
  title: 'A row of numbered places',
  summary: 'One name, many values. Positions start at 0.',
  blocks: [
    { t: 'viz', algo: 'pl-arr-index', caption: 'Side by side, all the same size. One sum finds any item.' },
    { t: 'syntax', id: 'fixed', title: 'Make it, change it, read it' },
    {
      t: 'lab',
      id: 'change',
      title: 'Change one, read another',
      ask: {
        q: 'a is 3, 1, 4, 1, 5. The program puts 9 in a[2]. What does a hold now?',
        options: ['3 9 4 1 5', '3 1 9 1 5', '3 1 9 4 1 5', '9 1 4 1 5'],
        answer: 1, miss: ['That is a[1], the second place. Counting starts at 0.', '', 'Writing replaces the 4. It does not push it along.', 'That is a[0], the first place.'],
        why: 'Position 2 is the third place, because counting starts at 0. The 4 is replaced and nothing moves.',
      },
    },
    { t: 'breakit', id: 'from-one', title: 'The sum of a list', say: 'The numbers are 3, 1, 4, 1, 5. It should print 14.' },
    { t: 'arrange', id: 'swap', title: 'Trade places', goal: 'Swap the first and the last item, then print both: 5, then 3.' },
    {
      t: 'make',
      id: 'backwards',
      title: 'Backwards',
      task: 'The program has read some numbers. Print them from last to first, one on each line.',
      tests: [
        { input: '3 1 4\n', output: '4\n1\n3\n' },
        { input: '7\n', output: '7\n' },
        { input: '10 20 30 40 50\n', output: '50\n40\n30\n20\n10\n' },
      ],
      hints: ['The last item is at the length minus 1. The first is at 0.', 'Count i down, from the length minus 1 to 0, with 0 included.', 'On each pass, print the item at position `i`.'],
      slips: [
        { id: 'stops-early', out: ['4\n1\n', '', '50\n40\n30\n20\n'], say: 'One number is missing each time. Which position does your loop never reach?' },
        { id: 'forwards', out: ['3\n1\n4\n', '7\n', '10\n20\n30\n40\n50\n'], say: 'The order has not changed. Where should i start, and which way should it go?' },
        { id: 'positions', out: ['2\n1\n0\n', '0\n', '4\n3\n2\n1\n0\n'], say: 'These are the positions, not the numbers that lie there.' },
        { id: 'last-lost', out: ['1\n3\n', '', '40\n30\n20\n10\n'], say: 'The last number is missing. At which position does it lie, when counting starts at 0?' },
      ],
    },
    {
      t: 'bridge',
      id: 'fixed',
      title: 'The same row in another language',
      rows: [
        { id: 'make', name: 'With these values' },
        { id: 'zeros', name: 'Five zeros' },
        { id: 'length', name: 'How many' },
        { id: 'last', name: 'The last one' },
        { id: 'copy', name: 'A second name' },
      ],
    },
    { t: 'check', ids: ['ar-fix-index', 'ar-fix-last', 'ar-fix-addr', 'ar-fix-second'] },
    {
      t: 'deeper',
      title: 'What is really in the boxes',
      blocks: [
        {
          t: 'only',
          langs: ['c', 'cpp', 'java', 'go', 'rust'],
          blocks: [{ t: 'md', md: 'The numbers themselves sit in the row, so each place has the size of one number. That is why every item must have the same type: with mixed sizes, one sum could not find them.' }],
        },
        {
          t: 'only',
          langs: ['python'],
          blocks: [{ t: 'md', md: 'A Python list holds **arrows**, not the values. Every arrow is 8 bytes, whatever it points at, so one list can mix numbers and words and the sum still works. For a million plain numbers, `array` or NumPy keeps the numbers themselves in the row and needs far less memory.' }],
        },
        {
          t: 'only',
          langs: ['js'],
          blocks: [{ t: 'md', md: 'JavaScript says how an array behaves, not how it is stored. Engines keep ordinary arrays as one row, like the picture. Leave big gaps (`a[100000] = 1` in a short array) and V8 switches to a slower table. For plain numbers in a fixed row, there is `Int32Array`.' }],
        },
        {
          t: 'only',
          langs: ['c'],
          blocks: [{ t: 'callout', kind: 'pitfall', title: 'A function does not see the length', md: 'Inside `void f(int a[])`, a is only the address of the first item. `sizeof a` gives the size of an address, not of the row. Pass the length too: `void f(int a[], int n)`.' }],
        },
      ],
    },
  ],
}

const boundsPage: Page = {
  id: 'bounds',
  title: 'One step past the end',
  summary: 'Five items: 0 to 4. What happens at 5?',
  blocks: [
    { t: 'viz', algo: 'pl-arr-bounds', caption: 'Try 4, then −1.' },
    { t: 'syntax', id: 'safe', title: 'Look before you read' },
    {
      t: 'lab',
      id: 'safe',
      title: 'Is there a number 5?',
      stdin: '5\n',
      ask: {
        q: 'There are 5 items and the input is 5. What does it print?',
        options: ['the last item', 'no item 5', 'an error message'],
        answer: 1, miss: ['The last item is at position 4.', '', 'The test stops the bad read before it happens.'],
        why: '5 is not below 5, so the program never tries to read. The last item is at position 4.',
      },
    },
    { t: 'breakit', id: 'too-far', title: 'All five', say: 'It should print the five items, 3, 1, 4, 1, 5, and nothing else.' },
    { t: 'arrange', id: 'steps', title: 'From one to the next', goal: 'For 5, 9, 2, 8, print how much each item is above the one before it: 4, −7, 6.' },
    {
      t: 'make',
      id: 'lookup',
      title: 'Ask the list',
      task: 'The program has read a position `i` and then a list. Print the item at that position, or `none` if there isn’t one. Watch out for −1.',
      tests: [
        { input: '1 10 20 30\n', output: '20\n' },
        { input: '3 10 20 30\n', output: 'none\n' },
        { input: '-1 10 20 30\n', output: 'none\n' },
        { input: '0 7\n', output: '7\n' },
      ],
      hints: ['Two things can be wrong: `i` is too big, or `i` is below 0.', 'The position is good when it is at least 0 **and** below the length.', 'Test both in one `if`. Print the item there, and `none` in the `else`.'],
      slips: [
        { id: 'from-one', out: ['10\n', '30\n', 'none\n', 'none\n'], say: 'Position 1 gave the first item. At which number does counting start?' },
        { id: 'last-missing', out: ['20\n', 'none\n', 'none\n', 'none\n'], say: 'In a list with one item, position 0 is the last one. Your test leaves the last one out.' },
        { id: 'from-the-end', out: ['20\n', 'none\n', '30\n', '7\n'], say: 'For −1 you got the last item. Python counts from the end there, so test both sides.', langs: ['python'] },
        { id: 'undefined', out: ['20\n', 'undefined\n', 'undefined\n', '7\n'], say: 'undefined means: there is no such position. Ask before you read.', langs: ['js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'safe',
      title: 'The missing item in another language',
      rows: [
        { id: 'past', name: 'Position 5 of 5 items' },
        { id: 'minus', name: 'Position −1' },
        { id: 'checked', name: 'Ask, then read' },
      ],
    },
    { t: 'check', ids: ['ar-bnd-three', 'ar-bnd-inside', 'ar-bnd-test', 'ar-bnd-next'] },
    {
      t: 'deeper',
      title: 'Why some languages don’t check',
      blocks: [
        {
          t: 'md',
          md: `A check is one extra question on every read. C, made in the early 1970s for small machines, leaves it to you, and C++ kept that for \`a[i]\`.

The price is real. Writing past the end of a block (a *buffer overflow*) has been one of the most common security holes for decades. In 1988 the Morris worm used one to spread to thousands of machines.

Compilers can often prove a position is safe, in a for-each loop for example, and then leave the check out.`,
        },
        {
          t: 'only',
          langs: ['c', 'cpp'],
          blocks: [{ t: 'callout', kind: 'tip', title: 'Let a tool catch it', md: 'While testing, compile with `-fsanitize=address`. The program then stops at the exact line that leaves the array.' }],
        },
      ],
    },
  ],
}

const lists: Page = {
  id: 'lists',
  title: 'Lists that grow',
  summary: 'The end is cheap, the front is not.',
  blocks: [
    { t: 'viz', algo: 'pl-arr-insert', caption: 'Everything after the new item makes room. Try inserting at 4.' },
    { t: 'syntax', id: 'ops', title: 'Five things to do with a list' },
    {
      t: 'lab',
      id: 'follow',
      title: 'Follow the list',
      ask: {
        q: 'Start with 10, 20, 30. Insert 15 at position 1, remove the first, add 40 at the end. What is left?',
        options: ['10 15 20 30 40', '15 20 30 40', '20 15 30 40', '15 10 20 30'],
        answer: 1, miss: ['The 10 was removed.', '', '15 goes to position 1, in front of the 20.', 'The 10 is removed, and 40 is still to come.'],
        why: '10 15 20 30, then 15 20 30, then 15 20 30 40.',
      },
    },
    { t: 'breakit', id: 'slip', title: 'A small change', say: 'Every language has its own classic. Read what the program wants to do, then look for the line that does something else.' },
    { t: 'arrange', id: 'pile', title: 'Add, add, take, add', goal: 'Add 4, then 8. Take the last one out, then add 6. Print what is left: 4 and 6.' },
    {
      t: 'make',
      id: 'undo',
      title: 'Undo',
      task: 'The program has read some numbers. Add each one to a new list, but a **0** means undo: remove the last one added, if there is one. Print what is left, one on each line.',
      tests: [
        { input: '5 8 0 3\n', output: '5\n3\n' },
        { input: '1 2 3 0 0\n', output: '1\n' },
        { input: '0 4\n', output: '4\n' },
        { input: '9 0\n', output: '' },
        { input: '1 2 3 4 0\n', output: '1\n2\n3\n' },
      ],
      hints: ['Start with an empty list, `kept`. Walk the numbers one by one.', 'If the number is 0, remove the last of `kept`. Otherwise add the number to the end.', 'An undo with nothing in `kept` must do nothing: check that its length is above 0 first.'],
      slips: [
        { id: 'only-skips', out: ['5\n8\n3\n', '1\n2\n3\n', '4\n', '9\n', '1\n2\n3\n4\n'], say: 'The zeros are gone, but the number each one should undo is still there.' },
        { id: 'from-the-front', out: ['8\n3\n', '3\n', '4\n', '', '2\n3\n4\n'], say: 'The first number went. Undo takes back the last one.' },
        { id: 'empties', out: ['3\n', '', '4\n', '', ''], say: 'One 0 threw everything away. It should take back one number only.' },
        { id: 'two-gone', out: ['3\n', '', '4\n', '', '1\n2\n'], say: 'Each 0 took two numbers away. How many should one undo take?' },
        { id: 'keeps-zero', out: ['5\n3\n', '1\n', '0\n4\n', '', '1\n2\n3\n'], say: 'A 0 with nothing to undo landed in the list. It is a command, not a number to keep.' },
      ],
    },
    {
      t: 'bridge',
      id: 'ops',
      title: 'The same five in another language',
      rows: [
        { id: 'empty', name: 'An empty list' },
        { id: 'add', name: 'Add at the end' },
        { id: 'insert', name: 'Insert at 1' },
        { id: 'remove', name: 'Remove at 1' },
        { id: 'pop', name: 'Remove the last' },
        { id: 'value', name: 'Remove the value 7' },
      ],
    },
    { t: 'check', ids: ['ar-lst-follow', 'ar-lst-cost', 'ar-lst-moves', 'ar-lst-add'] },
    {
      t: 'deeper',
      title: 'What each one costs',
      blocks: [
        {
          t: 'md',
          md: `Count the items that move in a list of n:

| | Items moved |
|---|---|
| Read or change any position | 0 |
| Add or remove at the end | 0 |
| Insert or remove at the front | all of them |
| Insert or remove in the middle | about half |

So a loop that removes the first item again and again gets slow quickly: 100,000 items mean about 5 billion moves. When you need both ends, use a double-ended queue. Your language's Library track shows it.`,
        },
      ],
    },
  ],
}

const growth: Page = {
  id: 'growth',
  title: 'A full list moves house',
  summary: 'When a list runs out of room, it moves.',
  blocks: [
    { t: 'viz', algo: 'pl-arr-grow', caption: '**Length** is how many items there are. **Capacity** is how many fit.' },
    { t: 'syntax', id: 'reserve', title: 'Ask for the room first' },
    {
      t: 'lab',
      id: 'copies',
      title: 'Ten items, how many copies?',
      ask: {
        q: 'The list starts with no room and doubles each time it is full: 1, 2, 4, 8, 16. Ten items are added. How many copies are made on the way?',
        options: ['10', '15', '45', '100'],
        answer: 1, miss: ['That counts the ten items going in, not the old ones moving.', '', 'That would be a move for every single item. Doubling makes moves rare.', 'That is ten times ten. No move copies more than 8.'],
        why: '1 + 2 + 4 + 8 = 15. Fewer than two for each item added.',
      },
    },
    { t: 'breakit', id: 'one-more', title: 'A hundred items', say: 'It adds 100 items to a list. With the rule from above, it should copy only 127 along the way.' },
    { t: 'arrange', id: 'rule', title: 'The growing rule', goal: 'Start with room for 1. Add 5 items, doubling the room whenever it is full. Print the capacity: 8.' },
    {
      t: 'make',
      id: 'room',
      title: 'How big did it get?',
      task: 'A list starts with room for **4** and doubles when it is full. Read n. Print its capacity after n items are added.',
      tests: [
        { input: '3\n', output: '4\n' },
        { input: '4\n', output: '4\n' },
        { input: '5\n', output: '8\n' },
        { input: '100\n', output: '128\n' },
        { input: '1\n', output: '4\n' },
      ],
      hints: ['You don’t need a list. Two numbers are enough: n and the capacity.', 'While n items don’t fit, double the capacity.', 'n items fit when the capacity is **at least** n, so go on while it is below n.'],
      slips: [
        { id: 'too-early', out: ['4\n', '8\n', '8\n', '128\n', '4\n'], say: '4 items fit into 4 places. Only the fifth needs more room.' },
        { id: 'adds-four', out: ['4\n', '4\n', '8\n', '100\n', '4\n'], say: 'Small lists look right, but 100 does not. By how much does your room grow each time?' },
        { id: 'is-n', out: ['3\n', '4\n', '5\n', '100\n', '1\n'], say: 'That is n itself. The capacity only ever goes 4, 8, 16, …' },
        { id: 'once', out: ['4\n', '4\n', '8\n', '8\n', '4\n'], say: '8 places are not enough for 100 items. How often may the list double?' },
        { id: 'from-one', out: ['4\n', '4\n', '8\n', '128\n', '1\n'], say: 'With one item you say 1. How much room does the list start with?' },
      ],
    },
    {
      t: 'bridge',
      id: 'reserve',
      title: 'Spare room in another language',
      rows: [
        { id: 'see', name: 'See the capacity' },
        { id: 'ask', name: 'Room for 1000' },
        { id: 'factor', name: 'When it is full' },
      ],
    },
    { t: 'check', ids: ['ar-gro-copies', 'ar-gro-cap', 'ar-gro-why', 'ar-gro-none'] },
    {
      t: 'deeper',
      title: 'Why doubling is cheap',
      blocks: [
        {
          t: 'md',
          md: `Say the last move copied n items. The one before copied n/2, the one before that n/4, and so on. Together:

$$n + \\frac{n}{2} + \\frac{n}{4} + \\dots < 2n$$

So the copying never adds up to more than two per item. One addition may be slow, but the average is constant. This is called **amortised O(1)**.

With one more place each time, the copies are 1 + 2 + 3 + … + (n − 1), about n²/2. That is the difference between 127 and 4950 above.`,
        },
        {
          t: 'only',
          langs: ['c', 'cpp', 'rust', 'go'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'The old address is stale',
              md: 'After a move, an old pointer into the list points at the old block. In C and C++ using it is undefined. Rust refuses to compile it. In Go, the old slice still reads the old block and stops seeing changes.',
            },
          ],
        },
        { t: 'door', topic: 'pl-dynamic-memory', langs: ['c', 'cpp'], say: 'How a program asks for a block and gives it back:' },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for arrays and lists',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Thomas Cormen, Charles Leiserson, Ronald Rivest and Clifford Stein, *Introduction to Algorithms*, 3rd edition, section 17.4: tables that grow.
- Brian Kernighan and Dennis Ritchie, *The C Programming Language*, 2nd edition, sections 1.6 and 5.3: arrays, and pointers into them.
- Joshua Bloch, *Effective Java*, 3rd edition, item 28: prefer lists to arrays.
- The official pages: [Python](https://docs.python.org/3/tutorial/datastructures.html), [Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections), [C](https://en.cppreference.com/c/language/array), [C++](https://en.cppreference.com/cpp/container/vector), [Go](https://go.dev/blog/slices-intro), [Rust](https://doc.rust-lang.org/book/ch08-01-vectors.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [fixed, boundsPage, lists, growth]
