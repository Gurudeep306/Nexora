import type { Page } from '@/learn/types'

/* How objects live: the shared words. The Python is in in/python.ts. */

const names: Page = {
  id: 'names',
  title: 'Names point, they do not hold',
  summary: 'The one picture that explains most surprises in Python.',
  blocks: [
    { t: 'viz', algo: 'pl-py-obj-names', caption: 'append and = look alike. The arrows show the difference.' },
    { t: 'syntax', id: 'is', title: 'The same, or equal?' },
    {
      t: 'lab',
      id: 'argument',
      title: 'Into a function',
      ask: {
        q: 'What is printed?',
        options: ['[1, 2, 3]', '[1, 2]', '[9]'],
        miss: ['', 'append changes the one list that both names point to.', 'xs = [9] only moves the name inside.'],
        answer: 0,
        why: 'The function gets a pointer to the same list. append changes it. = then moves only its own name.',
      },
    },
    { t: 'breakit', id: 'rows', title: 'An empty board', say: 'It should print [[1, 0], [0, 0]].' },
    {
      t: 'make',
      id: 'without',
      title: 'Leave the old one alone',
      task: 'Write `without(xs, x)`: a **new** list without any x. The old list must not change. The program prints the new list, the old one, and whether they are the same object.',
      tests: [
        { input: '3 1 3 2 3\n3\n', output: '[1, 2] [3, 1, 3, 2, 3] False\n' },
        { input: '5 6\n7\n', output: '[5, 6] [5, 6] False\n' },
      ],
      hints: ['A comprehension always makes a new list.', '`[y for y in xs if y != x]`.', 'Do not call `xs.remove`: it changes the list of the caller.'],
      slips: [
        { id: 'in-place', out: ['[1, 2] [1, 2] True\n', '[5, 6] [5, 6] True\n'], say: 'The old list has changed as well, because it is the same one. Build a new list.' },
        { id: 'first-only', out: ['[1, 3, 2, 3] [3, 1, 3, 2, 3] False\n', '[5, 6] [5, 6] False\n'], say: 'Only the first 3 is gone. remove takes away one at a time.' },
      ],
    },
    { t: 'check', ids: ['ob-na-is', 'ob-na-kind', 'ob-na-plus'] },
    {
      t: 'deeper',
      title: 'Why x is 5 can surprise you',
      blocks: [
        {
          t: 'md',
          md: `Python keeps one object for each small number from −5 to 256, and shares some texts. So \`a is b\` can be True for equal small numbers and False for large ones. That is a detail of CPython, and may change.

The rule: \`==\` for values. \`is\` only for \`None\`, \`True\`, \`False\`, and for the question "is it the very same object?".

Numbers, texts and tuples cannot be changed. For them you never notice that they are shared. For lists, dicts and sets, you do.

Python hands arguments over neither "by value" nor "by reference", but **by assignment**: the parameter is one more name for the object.

Read more: Ned Batchelder, [Facts and Myths about Python Names and Values](https://nedbatchelder.com/text/names.html). [Objects, values and types](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types). Ramalho, *Fluent Python*, chapter 6.`,
        },
      ],
    },
  ],
}

const copies: Page = {
  id: 'copies',
  title: 'Copies: one level, or all the way down',
  summary: 'A copy of a list of lists shares the lists inside.',
  blocks: [
    { t: 'viz', algo: 'pl-py-obj-copy', caption: 'Write deepcopy and compare the arrows.' },
    { t: 'syntax', id: 'copy', title: 'Ways to copy' },
    {
      t: 'lab',
      id: 'slice',
      title: 'Copied with [:]',
      ask: {
        q: 'What is printed?',
        options: ['[[1, 5], [2]]', '[[1], [2]]', '[[1, 5], [2], [3]]'],
        miss: ['', 'The inner lists are shared.', 'The [3] goes only into b, whose outer list is its own.'],
        answer: 0,
        why: 'The outer lists are two, the inner ones are shared.',
      },
    },
    { t: 'breakit', id: 'default', title: 'Each one a new list', say: "It should print ['om'] on the second line." },
    { t: 'arrange', id: 'backup', title: 'Keep the old state', goal: 'Save the board, change it, and go back. It prints [[1, 2], [3, 4]].' },
    {
      t: 'make',
      id: 'history',
      title: 'Undo',
      task: 'A board has 2 × 2 zeros. `r c v` writes v, `undo` takes back the **last** change, if there is one. Print the board at the end.',
      tests: [
        { input: '0 0 5\n1 1 7\nundo\n', output: '[[5, 0], [0, 0]]\n' },
        { input: 'undo\n0 1 3\n0 1 4\nundo\n', output: '[[0, 3], [0, 0]]\n' },
      ],
      hints: ['Before each change: put a copy of the board into `history`.', 'The board has lists inside: `copy.deepcopy(board)`.', '`undo`: `if history: board = history.pop()`.'],
      slips: [
        { id: 'shallow', out: ['[[5, 0], [0, 7]]\n', '[[0, 4], [0, 0]]\n'], say: 'undo has no effect: the saved boards share their rows with the real one. Copy the rows, too.' },
        { id: 'to-start', out: ['[[0, 0], [0, 0]]\n', '[[0, 0], [0, 0]]\n'], say: 'undo goes back to the very beginning. Take back only the last change.' },
      ],
    },
    { t: 'check', ids: ['ob-co-which', 'ob-co-times', 'ob-co-tuple'] },
    {
      t: 'deeper',
      title: 'What does it cost?',
      blocks: [
        {
          t: 'md',
          md: `\`deepcopy\` goes through everything and remembers what it has copied already, so that rings and shared parts stay right. For large data that is slow. If you know the shape, \`[row[:] for row in board]\` is far faster.

Often the best copy is none: if nothing is changed, everything may be shared. That is why tuples and frozen dataclasses are so pleasant.

If a function keeps a list it was given, copy it: \`self.items = list(items)\`. Then the caller can go on using theirs. As a bonus, it accepts tuples and generators.

Read more: [copy](https://docs.python.org/3/library/copy.html). Ramalho, *Fluent Python*, chapter 6. Slatkin, *Effective Python*, "Use None and Docstrings to Specify Dynamic Default Arguments".`,
        },
      ],
    },
  ],
}

const count: Page = {
  id: 'count',
  title: 'When does an object go?',
  summary: 'Each one counts its names. At 0 it is gone.',
  blocks: [
    { t: 'viz', algo: 'pl-py-obj-count', caption: 'The count is kept inside each object.' },
    { t: 'syntax', id: 'life', title: 'Watch it live and go' },
    {
      t: 'lab',
      id: 'del-name',
      title: 'del',
      ask: {
        q: 'What is printed?',
        options: ['[1, 2]', 'NameError', '[]'],
        miss: ['', 'a is gone, but b is asked for.', 'del a does not touch the list.'],
        answer: 0,
        why: 'del takes away the name a, not the list. b still points to it.',
      },
    },
    { t: 'breakit', id: 'keeps', title: 'Only the last two', say: 'It should print 2.' },
    {
      t: 'make',
      id: 'weak',
      title: 'Who is still there?',
      task: 'The program keeps pictures in a dict while somebody uses them. `open x` starts using x, `close x` ends it. After each line print how many pictures are **alive**. Use a WeakValueDictionary for the cache.',
      tests: [
        { input: 'open a\nopen b\nclose a\nopen b\n', output: '1\n2\n1\n1\n' },
        { input: 'open a\nclose a\n', output: '1\n0\n' },
      ],
      hints: ['`cache = WeakValueDictionary()` holds pictures without counting.', '`in_use[name] = cache[name]` is a real pointer, which counts.', 'close: `del in_use[name]`. No other name may point to it, not even `pic`.'],
      slips: [
        { id: 'strong', out: ['1\n2\n2\n2\n', '1\n1\n'], say: 'Closed pictures stay alive, because the cache itself holds on to them. A normal dict counts.' },
        { id: 'leftover', out: ['1\n2\n1\n1\n', '1\n1\n'], say: 'The last picture stays alive. Another name, pic, still points to it.' },
      ],
    },
    { t: 'check', ids: ['ob-cn-count', 'ob-cn-del', 'ob-cn-close'] },
    {
      t: 'deeper',
      title: 'Do not rely on the moment',
      blocks: [
        {
          t: 'md',
          md: `Counting is how **CPython** does it, the usual Python. Others, such as PyPy, clean up later. So never count on a file being closed because its name is gone. Write \`with\`.

\`sys.getrefcount(x)\` shows the count, always one more than you think: its own parameter points to x as well. Objects such as None are "immortal" since Python 3.12, and their count no longer changes.

\`__del__\` runs just before an object goes. You hardly ever need it. \`weakref.finalize\` is safer.

If a program grows and grows, something still points to the objects: a cache, a global list, a closure. \`tracemalloc\` shows where they were made.

Read more: [Reference counting](https://docs.python.org/3/glossary.html#term-reference-count), [weakref](https://docs.python.org/3/library/weakref.html). Ramalho, *Fluent Python*, chapter 6. Beazley and Jones, *Python Cookbook*, recipe 8.23.`,
        },
      ],
    },
  ],
}

const ring: Page = {
  id: 'ring',
  title: 'Rings, and who collects them',
  summary: 'What counting alone can never clean up.',
  blocks: [
    { t: 'viz', algo: 'pl-py-obj-ring', caption: 'Two arrows in a circle.' },
    { t: 'syntax', id: 'gc', title: 'The collector' },
    {
      t: 'lab',
      id: 'self-list',
      title: 'A list in itself',
      ask: {
        q: 'What is printed?',
        options: ['[1, [...]]', 'It never ends', 'RecursionError'],
        miss: ['', 'Python notices the ring while printing.', 'It is found before that.'],
        answer: 0,
        why: 'The list contains a pointer to itself. Python prints [...] in place of the ring.',
      },
    },
    { t: 'breakit', id: 'walk', title: 'How many friends?', say: 'It should print 3.' },
    { t: 'arrange', id: 'parent', title: 'A child that knows its parent', goal: 'The child points to its parent only weakly, so there is no ring. It prints Asha None.' },
    {
      t: 'make',
      id: 'sizes',
      title: 'How many objects?',
      task: 'Write `count(x)`: how many **different** lists hang together, starting with x and following the lists inside. The same list counts **once**, and rings must not trouble you.',
      tests: [
        { input: 'ring\n', output: '2\n' },
        { input: 'shared\n', output: '3\n' },
        { input: 'flat\n', output: '1\n' },
      ],
      hints: ['Keep a set of the ids you have seen: `id(x)`.', 'Lists have no hash, so x itself cannot go into a set.', 'Take one from a list `todo`, and put in every list inside it that is not known yet.'],
      slips: [
        { id: 'twice', out: ['2\n', '4\n', '1\n'], say: 'In "shared" one list is counted twice. Two pointers can lead to the same object.' },
        { id: 'equal', out: ['2\n', '2\n', '1\n'], say: 'Two lists that only look the same were taken for one. Compare with id, not with their contents.' },
      ],
    },
    { t: 'check', ids: ['ob-ri-count', 'ob-ri-who', 'ob-ri-weak'] },
    {
      t: 'deeper',
      title: 'How the collector finds a ring',
      blocks: [
        {
          t: 'md',
          md: `It looks only at objects that can hold others: lists, dicts, your own classes. For each it takes the count and subtracts the pointers that come **from inside** the group. If something is left, somebody outside needs it. What ends at 0 can only be reached from the ring itself, and is removed.

New objects are looked at often, old ones seldom, because most objects die young.

You need not break rings by hand. It matters only when there are millions, or when something should go at once. Then let one side point **weakly**, with \`weakref\`.

Read more: [gc](https://docs.python.org/3/library/gc.html), [Garbage collector design](https://github.com/python/cpython/blob/main/InternalDocs/garbage_collector.md) by the people who wrote it. Beazley and Jones, *Python Cookbook*, recipe 8.23.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [names, copies, count, ring]
