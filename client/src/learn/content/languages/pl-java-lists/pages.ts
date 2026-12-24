import type { Page } from '@/learn/types'

/* ArrayList and LinkedList: the shared words. The Java is in in/java.ts. */

const array: Page = {
  id: 'arraylist',
  title: 'ArrayList: side by side',
  summary: 'Fast to read, slow to squeeze in.',
  blocks: [
    { t: 'viz', algo: 'pl-java-li-shift', caption: 'Try position 0, then the last one.' },
    { t: 'syntax', id: 'by-position', title: 'Add, set, remove' },
    {
      t: 'lab',
      id: 'two-inserts',
      title: 'Two in a row',
      ask: {
        q: 'The list is [1, 2, 3]. First add(0, 9), then add(2, 8). What is printed?',
        options: ['[9, 1, 2, 8, 3]', '[9, 1, 8, 2, 3]', '[9, 8, 1, 2, 3]'],
        miss: ['By then the 9 is there, so the 2 stands at position 2. The 8 goes before it.', '', 'That would be position 1.'],
        answer: 1,
        why: 'After the 9, position 2 belongs to the 2. It makes room for the 8.',
      },
    },
    { t: 'breakit', id: 'room-for-three', title: 'Room for three', say: 'It should print [tea].' },
    { t: 'arrange', id: 'to-the-back', title: 'To the back', goal: 'Asha is first in the list. Move her to the end: [Ravi, Zoya, Asha].' },
    {
      t: 'make',
      id: 'stay-sorted',
      title: 'Always in order',
      task: 'Read numbers. Put each one into the list **at its place**, so that the list is sorted all the time. Print the list after every number.',
      tests: [
        { input: '5 2 8\n', output: '[5]\n[2, 5]\n[2, 5, 8]\n' },
        { input: '3 1 2\n', output: '[3]\n[1, 3]\n[1, 2, 3]\n' },
        { input: '4\n', output: '[4]\n' },
      ],
      hints: ['Look for the first item that is not smaller than x.', 'Count up: `while (i < xs.size() && xs.get(i) < x) i++;`', 'Then `xs.add(i, x)` moves the rest over.'],
      slips: [
        { id: 'at-end', out: ['[5]\n[5, 2]\n[5, 2, 8]\n', '[3]\n[3, 1]\n[3, 1, 2]\n', '[4]\n'], say: 'Each number went to the end. `add` can take a position as well.' },
        { id: 'descending', out: ['[5]\n[5, 2]\n[8, 5, 2]\n', '[3]\n[3, 1]\n[3, 2, 1]\n', '[4]\n'], say: 'It is sorted, but the largest comes first. Turn the comparison round.' },
      ],
    },
    { t: 'check', ids: ['li-ar-moves', 'li-ar-size', 'li-ar-set'] },
    {
      t: 'deeper',
      title: 'What each call costs',
      blocks: [
        {
          t: 'complexity',
          title: 'An ArrayList with n items',
          rows: [
            { op: 'get, set', time: '1 step', note: 'the place is worked out from the position' },
            { op: 'add at the end', time: '1 step on average', note: 'now and then all n move to a larger array' },
            { op: 'add or remove at i', time: 'n − i steps', note: 'the items behind it move over' },
            { op: 'contains, indexOf', time: 'up to n steps', note: 'it looks at one after another' },
          ],
        },
        {
          t: 'md',
          md: `When the array is full, OpenJDK takes one that is **half as large again**. If you know the size, \`new ArrayList<>(n)\` saves that work. It makes room, not items: the size is still 0.

Moving items is one block copy, and processors are very good at that. For a few thousand items you will not notice it.

Read more: Horstmann, *Core Java*, Volume I, the chapter on collections. The [ArrayList API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html).`,
        },
      ],
    },
  ],
}

const linked: Page = {
  id: 'linkedlist',
  title: 'LinkedList: from node to node',
  summary: 'Fast at both ends, slow to find.',
  blocks: [
    { t: 'viz', algo: 'pl-java-li-walk', caption: 'Which position takes the longest?' },
    { t: 'syntax', id: 'ends', title: 'Both ends, and a cursor' },
    {
      t: 'lab',
      id: 'steps',
      title: 'A loop with get(i)',
      ask: {
        q: 'A LinkedList has 1000 items. A loop calls get(i) for each. How many arrows are followed in all?',
        options: ['1000', 'About 250 000', '1 000 000'],
        miss: ['Each get starts again from an end. It does not remember where it was.', '', 'It starts from the nearer end, so it is never more than half the way.'],
        answer: 1,
        why: 'On average 250 arrows for each of the 1000 calls. A for-each loop follows 999.',
      },
    },
    { t: 'breakit', id: 'poll-list', title: 'Who is next?', say: 'It should print Asha.' },
    {
      t: 'make',
      id: 'after-stop',
      title: 'Wait after each stop',
      task: 'Read words. After **every** `stop`, put in the word `wait`. Print the list.',
      tests: [
        { input: 'go stop go\n', output: '[go, stop, wait, go]\n' },
        { input: 'stop stop\n', output: '[stop, wait, stop, wait]\n' },
        { input: 'go go\n', output: '[go, go]\n' },
      ],
      hints: ['A `ListIterator` can add while it walks.', '`ListIterator<String> it = xs.listIterator();` and then the usual `while (it.hasNext())`.', '`if (it.next().equals("stop")) it.add("wait");` puts it right behind.'],
      slips: [
        { id: 'before', out: ['[go, wait, stop, go]\n', '[wait, stop, wait, stop]\n', '[go, go]\n'], say: 'wait stands before stop. It should come right after it.' },
        { id: 'once', out: ['[go, stop, wait, go]\n', '[stop, wait, stop]\n', '[go, go]\n'], say: 'Only the first stop got its wait. `indexOf` finds just one; you need to walk through all.' },
      ],
    },
    { t: 'check', ids: ['li-ln-pick', 'li-ln-middle', 'li-ln-node'] },
    {
      t: 'deeper',
      title: 'Do you ever need it?',
      blocks: [
        {
          t: 'md',
          md: `Rarely. "Inserting in the middle is cheap" is true only once you **are** there, and getting there is the slow part. Each node is also an object of its own with two references, spread over the memory.

For a queue or a stack, \`ArrayDeque\` is faster. For everything else, start with \`ArrayList\`. A LinkedList pays off when one long walk adds or removes many items on its way, with a ListIterator.

Read more: the [LinkedList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html) and [ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html) API pages. The second one says that it is likely to be faster than LinkedList as a queue.`,
        },
      ],
    },
  ],
}

const removing: Page = {
  id: 'removing',
  title: 'Removing while you walk',
  summary: 'The loop notices, and stops.',
  blocks: [
    { t: 'viz', algo: 'pl-java-li-mod', caption: 'Now try 1 4 5. The mistake is the same, and nothing warns you.' },
    { t: 'syntax', id: 'remove-if', title: 'Two ways that work' },
    {
      t: 'lab',
      id: 'lucky',
      title: 'It seems to work',
      ask: {
        q: 'The loop prints each x of [1, 2, 3], and removes the 2. What does it print before the list?',
        options: ['1 2 3', 'An error, after 1 2', '1 2'],
        miss: ['After the 2 leaves, two items remain, and the loop has seen two. It believes it is done.', 'That is the usual end. Here the 2 is the last but one, and the check never runs.', ''],
        answer: 2,
        why: 'The size is 2 now, and two items were seen, so the loop ends. The 3 is never looked at.',
      },
    },
    { t: 'breakit', id: 'in-loop', title: 'Only words with four letters or more', say: 'It should print [milk, rice].' },
    {
      t: 'make',
      id: 'no-minus',
      title: 'Below zero',
      task: 'Read numbers into a list. Remove **every negative** number from that list, and print it.',
      tests: [
        { input: '5 -1 -2 8\n', output: '[5, 8]\n' },
        { input: '-3 4 -3\n', output: '[4]\n' },
        { input: '0 7\n', output: '[0, 7]\n' },
        { input: '-1 -1 -1\n', output: '[]\n' },
      ],
      hints: ['No for-each loop here: it does not allow changes.', '`removeIf` takes a test, and removes every item that passes it.', '`xs.removeIf(x -> x < 0);`'],
      slips: [
        { id: 'skips', out: ['[5, -2, 8]\n', '[4]\n', '[0, 7]\n', '[-1]\n'], say: 'Of two negatives in a row, one stays. After `remove(i)`, the next item is at i already, and `i++` jumps over it.' },
        { id: 'zero-too', out: ['[5, 8]\n', '[4]\n', '[7]\n', '[]\n'], say: 'The 0 is gone as well. It is not negative.' },
      ],
    },
    { t: 'check', ids: ['li-re-why', 'li-re-iterator', 'li-re-backwards'] },
    {
      t: 'deeper',
      title: 'Why such a strict loop?',
      blocks: [
        {
          t: 'md',
          md: `A loop that went on after a change could skip an item or visit one twice, and you would never hear of it. Stopping at once is called **fail-fast**. As the animation showed, it is a help and not a promise: the API says it is done on a best-effort basis.

"Concurrent" sounds like threads, but one thread is enough: your loop and your \`remove\`.

\`removeIf\` is also the fast way. It moves each item that stays only once, while \`remove(i)\` in a loop moves the whole rest every time.

Read more: the [ConcurrentModificationException API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html).`,
        },
      ],
    },
  ],
}

const sub: Page = {
  id: 'sublist',
  title: 'A window: subList',
  summary: 'Part of a list, without a copy.',
  blocks: [
    { t: 'viz', algo: 'pl-java-li-sub', caption: 'One line clears a whole range.' },
    { t: 'syntax', id: 'sub', title: 'From here, up to there' },
    {
      t: 'lab',
      id: 'sort-part',
      title: 'Sort the window',
      ask: {
        q: 'xs is [5, 4, 3, 2, 1]. Only xs.subList(1, 4) is sorted. What is xs then?',
        options: ['[5, 2, 3, 4, 1]', '[5, 4, 3, 2, 1]', '[1, 2, 3, 4, 5]', '[2, 3, 4]'],
        miss: ['', 'That would be true for a copy. The window is part of xs.', 'Only positions 1 to 3 are in the window.', 'That is the window. xs still has all five.'],
        answer: 0,
        why: 'Positions 1, 2 and 3 are sorted in place. The 5 and the 1 are outside.',
      },
    },
    { t: 'breakit', id: 'old-window', title: 'The first two', say: 'It should print [1, 2].' },
    { t: 'arrange', id: 'drop-two', title: 'Without the first two', goal: 'Throw away the first two items, then print what is left: [30, 40].' },
    {
      t: 'make',
      id: 'rotate',
      title: 'The first k go to the back',
      task: 'Read `k`, then a list with at least k items. Move the first k items to the end, in the same order. Print the list.',
      tests: [
        { input: '2\n1 2 3 4 5\n', output: '[3, 4, 5, 1, 2]\n' },
        { input: '1\n7 8 9\n', output: '[8, 9, 7]\n' },
        { input: '0\n4 6\n', output: '[4, 6]\n' },
      ],
      hints: ['The first k items are `xs.subList(0, k)`.', 'Copy them first: `List<Integer> head = new ArrayList<>(xs.subList(0, k));`', 'Then clear the window, and `xs.addAll(head)`.'],
      slips: [
        { id: 'lost', out: ['[3, 4, 5]\n', '[8, 9]\n', '[4, 6]\n'], say: 'The first k are gone for good. Copy them before you clear the window, then add them.' },
        { id: 'other-way', out: ['[4, 5, 1, 2, 3]\n', '[9, 7, 8]\n', '[4, 6]\n'], say: 'You moved the last k to the front. The first k should go to the back.' },
      ],
    },
    { t: 'check', ids: ['li-su-size', 'li-su-aslist', 'li-su-copy'] },
    {
      t: 'deeper',
      title: 'Another window: Arrays.asList',
      blocks: [
        {
          t: 'md',
          md: `\`Arrays.asList(array)\` makes an array look like a list. It is a window too: \`set\` changes the array, and \`add\` is refused, because an array can't grow.

With an \`int[]\` it does something you didn't want: a list with **one** item, the array itself. An \`int\` can't be in a list, but an array can. Use \`Arrays.stream(a).boxed().toList()\`.

Read more: the [List API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#subList(int,int)), subList: "any operation that expects a list can be used as a range operation".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [array, linked, removing, sub]
