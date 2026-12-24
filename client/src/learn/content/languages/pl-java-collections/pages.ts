import type { Page } from '@/learn/types'

/* The collections family tree: the shared words. The Java is in in/java.ts. */

const family: Page = {
  id: 'family',
  title: 'Four families',
  summary: 'List, Set, Queue, and Map beside them.',
  blocks: [
    { t: 'viz', algo: 'pl-java-col-tree', caption: 'Try all four needs. Most programs get by with these four classes.' },
    { t: 'syntax', id: 'four', title: 'One of each' },
    {
      t: 'lab',
      id: 'same-adds',
      title: 'The same three adds',
      ask: {
        q: 'tea, milk and tea go into a list and into a set. Which sizes are printed?',
        options: ['3 3', '3 2', '2 2'],
        miss: ['The set has tea already when it comes again.', '', 'A list takes everything, repeats too.'],
        answer: 1,
        why: 'The list keeps all three. The set turns the second tea away.',
      },
    },
    { t: 'breakit', id: 'walk-map', title: 'Who is how old?', say: 'It should print Asha 21.' },
    { t: 'arrange', id: 'guests', title: 'Who came?', goal: 'Asha rings twice. Print `true` for the first time, `false` for the second, then the number of guests, 1.' },
    {
      t: 'make',
      id: 'words',
      title: 'All, and different',
      task: 'Read words until the input ends. Print how many there are, then how many **different** ones.',
      tests: [
        { input: 'tea milk tea\n', output: '3 2\n' },
        { input: 'a a a a\n', output: '4 1\n' },
        { input: 'one two\n', output: '2 2\n' },
      ],
      hints: ['One collection keeps everything, another keeps each word once.', 'Add each word to a `List<String>` and to a `Set<String>`.', 'Then print `list.size()` and `set.size()`.'],
      slips: [
        { id: 'both-lists', out: ['3 3\n', '4 4\n', '2 2\n'], say: 'Both numbers count every word. Which family refuses what it already has?' },
        { id: 'swapped', out: ['2 3\n', '1 4\n', '2 2\n'], say: 'The right numbers in the wrong order. All words come first.' },
      ],
    },
    { t: 'check', ids: ['col-fa-map', 'col-fa-pick', 'col-fa-class'] },
    {
      t: 'deeper',
      title: 'Why Map stands alone',
      blocks: [
        {
          t: 'md',
          md: `A \`Collection\` holds single items: \`add(item)\`. A map needs two things at once, \`put(key, value)\`, so its methods don't fit. It can still be looked at as collections: \`map.keySet()\`, \`map.values()\` and \`map.entrySet()\`.

Since Java 21 there is a level in between, \`SequencedCollection\`: everything with a fixed order. It gives lists, deques and linked sets the same \`getFirst()\`, \`getLast()\` and \`reversed()\`.

Read more: Horstmann, *Core Java*, Volume I, the chapter on collections. The [overview of the collections framework](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html) in the official documentation.`,
        },
      ],
    },
  ],
}

const plug: Page = {
  id: 'interface',
  title: 'Say what, not how',
  summary: 'The interface on the left, the class on the right.',
  blocks: [
    { t: 'viz', algo: 'pl-java-col-plug', caption: 'Now hand over a HashSet.' },
    { t: 'syntax', id: 'declare', title: 'Two names in one line' },
    {
      t: 'lab',
      id: 'equal-lists',
      title: 'Two kinds of list',
      ask: {
        q: 'An ArrayList and a LinkedList hold the same items. What does a.equals(b) say?',
        options: ['false: they are different classes', 'It does not compile', 'true'],
        miss: ['Both are Lists, and a list is compared by its items.', 'equals takes any object.', ''],
        answer: 2,
        why: 'List promises: two lists are equal if they have the same items in the same order. The class plays no part.',
      },
    },
    { t: 'breakit', id: 'new-list', title: 'An empty shopping list', say: 'It should print [tea].' },
    {
      t: 'make',
      id: 'total',
      title: 'One method for both',
      task: 'main has the numbers in a list and in a set, and calls `total` for each. Finish `total`, so that it takes **both** and gives the sum.',
      tests: [
        { input: '5 3 5\n', output: '13 8\n' },
        { input: '2 2 2 2\n', output: '8 2\n' },
        { input: '7\n', output: '7 7\n' },
      ],
      hints: ['List and Set have a parent. Ask for that one.', 'The parameter is a `Collection<Integer> xs`.', 'Walk it with `for (int x : xs)` and add up. Every collection can be walked.'],
      slips: [
        { id: 'counts', out: ['3 2\n', '4 1\n', '1 1\n'], say: 'You counted the items. Add up their values.' },
        { id: 'last', out: ['5 5\n', '2 2\n', '7 7\n'], say: 'Only one item is left in the sum. Does `sum = x` keep what was there before?' },
      ],
    },
    { t: 'check', ids: ['col-in-left', 'col-in-method', 'col-in-swap'] },
    {
      t: 'deeper',
      title: 'How general should it be?',
      blocks: [
        {
          t: 'md',
          md: `Ask for the least you need. \`Collection\` if you only walk the items, \`List\` if you use positions, \`ArrayList\` almost never. Then callers are free to choose, and so are you, later.

The other way round, the name on the left decides what you may call. \`List<String> xs = new LinkedList<>()\` has no \`getMiddle\` and no way to ask for a node, even if the object could do more.

Read more: Bloch, *Effective Java*, Item 64: refer to objects by their interfaces.`,
        },
      ],
    },
  ],
}

const boxes: Page = {
  id: 'boxes',
  title: 'Numbers in boxes',
  summary: 'int outside, Integer inside.',
  blocks: [
    { t: 'viz', algo: 'pl-java-col-box', caption: 'Try 127, then 128.' },
    { t: 'syntax', id: 'boxing', title: 'In and out of the box' },
    {
      t: 'lab',
      id: 'two-ways',
      title: 'Two hundreds, two thousands',
      ask: {
        q: 'The list holds 100, 100, 1000, 1000. What do the two == say?',
        options: ['true true', 'true false', 'false false'],
        miss: ['The two 1000s sit in two different boxes.', '', '100 is small: Java hands out the same box twice.'],
        answer: 1,
        why: 'Boxes for −128 to 127 are shared. All others are made new, and == compares boxes.',
      },
    },
    { t: 'breakit', id: 'remove-ten', title: 'Without the 10', say: 'It should print [20, 30].' },
    { t: 'arrange', id: 'same-number', title: 'First and last', goal: 'Print `same` if the first and the last number of the list are equal. Here they are.' },
    {
      t: 'make',
      id: 'take-out',
      title: 'Take one out',
      task: 'Read `x`, then a list. Remove the **first number that is x**, and print the list.',
      tests: [
        { input: '2\n7 2 4 9\n', output: '[7, 4, 9]\n' },
        { input: '3\n3 5 3 8\n', output: '[5, 3, 8]\n' },
        { input: '1\n6 4 1\n', output: '[6, 4]\n' },
      ],
      hints: ['There are two `remove`: one takes a position, one takes an object.', 'An `int` picks the one with the position.', '`xs.remove(Integer.valueOf(x))` hands over a box, so it looks for the value.'],
      slips: [
        { id: 'position', out: ['[7, 2, 9]\n', '[3, 5, 3]\n', '[6, 1]\n'], say: 'The item at position x is gone, not the number x. An `int` means a position here.' },
        { id: 'all', out: ['[7, 4, 9]\n', '[5, 8]\n', '[6, 4]\n'], say: 'Every x is gone. Only the first one should leave.' },
      ],
    },
    { t: 'check', ids: ['col-bo-null', 'col-bo-which', 'col-bo-range'] },
    {
      t: 'deeper',
      title: 'What a box costs',
      blocks: [
        {
          t: 'md',
          md: `An \`int\` takes 4 bytes. An \`Integer\` is an object with a header, usually 16 bytes, and the list keeps a reference to it as well. For millions of numbers, an \`int[]\` is far smaller and faster.

Boxing in a loop is easy to miss: with \`Long sum = 0L; sum += i;\`, every round makes a new box. Write \`long sum\`.

The shared boxes for −128 to 127 are promised by the language itself: [JLS 5.1.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7). A JVM may share more.

Read more: Bloch, *Effective Java*, Item 61: prefer primitive types to boxed primitives.`,
        },
      ],
    },
  ],
}

const readonly: Page = {
  id: 'read-only',
  title: 'Read only: view or copy?',
  summary: 'Who can still change it?',
  blocks: [
    { t: 'viz', algo: 'pl-java-col-view', caption: 'A window shows what happens behind it. A photo stays as it was.' },
    { t: 'syntax', id: 'three-ways', title: 'Three lists you can’t change' },
    {
      t: 'lab',
      id: 'final-list',
      title: 'A final list',
      ask: {
        q: 'xs is final. Does adding to it work?',
        options: ['Yes, it prints [1, 2]', 'It does not compile', 'It stops with an error'],
        miss: ['', 'Only `xs = …` would be refused. The line changes the list, not xs.', 'An ArrayList can always grow.'],
        answer: 0,
        why: 'final locks the variable, not the object: xs will always lead to this list, and the list may change.',
      },
    },
    { t: 'breakit', id: 'list-of', title: 'One more colour', say: 'It should print [red, blue, green].' },
    {
      t: 'make',
      id: 'keep-order',
      title: 'Sorted, and as before',
      task: 'Read numbers. Print them from small to large. Then print them **in the order they came**.',
      tests: [
        { input: '5 1 4\n', output: '[1, 4, 5]\n[5, 1, 4]\n' },
        { input: '3 2\n', output: '[2, 3]\n[3, 2]\n' },
        { input: '1 9\n', output: '[1, 9]\n[1, 9]\n' },
      ],
      hints: ['Sorting changes the list itself.', 'So sort a copy: `new ArrayList<>(xs)` takes over all items.', '`Collections.sort(copy)`, then print `copy` and `xs`.'],
      slips: [
        { id: 'both-sorted', out: ['[1, 4, 5]\n[1, 4, 5]\n', '[2, 3]\n[2, 3]\n', '[1, 9]\n[1, 9]\n'], say: 'The old order is lost. `copy = xs` makes a second name for the same list, not a copy.' },
        { id: 'never-sorted', out: ['[5, 1, 4]\n[5, 1, 4]\n', '[3, 2]\n[3, 2]\n', '[1, 9]\n[1, 9]\n'], say: 'Neither line is sorted. Sort the copy before you print it.' },
      ],
    },
    { t: 'check', ids: ['col-ro-match', 'col-ro-deep', 'col-ro-final'] },
    {
      t: 'deeper',
      title: 'Give out copies, take in copies',
      blocks: [
        {
          t: 'md',
          md: `If a class returns its own list, everybody can change the inside of the object. \`return List.copyOf(items);\` keeps it safe. The same goes for a list that comes **in**: the caller still holds it.

\`List.copyOf\` costs nothing when its argument is already such a list: it hands back the same object. None of the \`of\` and \`copyOf\` methods accept \`null\`.

Read more: Bloch, *Effective Java*, Item 50: make defensive copies when needed. The API pages of [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), "Unmodifiable Lists".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [family, plug, boxes, readonly]
