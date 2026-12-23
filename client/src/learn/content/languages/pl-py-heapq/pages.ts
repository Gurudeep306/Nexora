import type { Page } from '@/learn/types'

/* heapq and bisect: the shared words. The Python is in in/python.ts. */

const heap: Page = {
  id: 'heap',
  title: 'heapq: smallest in front',
  summary: 'A plain list, kept in just enough order.',
  blocks: [
    { t: 'viz', algo: 'pl-py-heap-push', caption: 'The number under a node is its place in the list.' },
    { t: 'syntax', id: 'heap', title: 'Functions, not methods' },
    {
      t: 'lab',
      id: 'pops',
      title: 'In, then out',
      ask: {
        q: 'In which order do they come out?',
        options: ['5 1 4', '4 1 5', '1 4 5'],
        miss: ['That is the order in which they went in.', 'That is a stack.', ''],
        answer: 2,
        why: 'heappop always takes the smallest one that is left.',
      },
    },
    { t: 'breakit', id: 'is-sorted', title: 'Prices, cheapest first', say: 'It should print 20 35 50 80.' },
    { t: 'arrange', id: 'three', title: 'The three cheapest', goal: 'Turn the list into a heap and take the three smallest out of it. It prints 1 2 3.' },
    {
      t: 'make',
      id: 'ropes',
      title: 'Tying ropes',
      task: 'Tying two ropes costs their **length together**, and gives one longer rope. Tie all of them into one. Print the smallest total cost.',
      tests: [
        { input: '4 4 4 4\n', output: '32\n' },
        { input: '1 2 3 4\n', output: '19\n' },
        { input: '5\n', output: '0\n' },
      ],
      hints: ['Always tie the two shortest ropes you have now.', 'The new rope goes back into the heap. It may be one of the shortest later.', 'While there is more than one: pop two, add their sum to the cost, push the sum.'],
      slips: [
        { id: 'keeps-going', out: ['36\n', '19\n', '0\n'], say: 'You always go on with the rope you just made. With 4 4 4 4, two short ones may be waiting.' },
        { id: 'length', out: ['16\n', '10\n', '5\n'], say: 'This is the length of the last rope. Add up what each knot costs.' },
      ],
    },
    { t: 'check', ids: ['hp-he-list', 'hp-he-top', 'hp-he-max'] },
    {
      t: 'deeper',
      title: 'What it costs, and what else is there',
      blocks: [
        {
          t: 'md',
          md: `The tree has about $\\log_2 n$ levels, so a push or a pop needs at most that many steps: 20 for a million items. \`heapify\` turns a whole list into a heap in $O(n)$.

For the k smallest of a list, \`heapq.nsmallest(k, a)\` does it in one call, and \`nlargest\` takes the largest. \`heapq.merge\` walks through several sorted lists as if they were one.

Python's heaps have the **smallest** on top. For the largest, people store \`-x\`. Python 3.14 adds \`heappush_max\` and its friends.

Read more: [heapq](https://docs.python.org/3/library/heapq.html), with the theory at its end. Beazley and Jones, *Python Cookbook*, recipe 1.4.`,
        },
      ],
    },
  ],
}

const priority: Page = {
  id: 'priority',
  title: 'A queue with priorities',
  summary: 'Tuples: how urgent, a number, the thing.',
  blocks: [
    { t: 'viz', algo: 'pl-py-heap-tasks', caption: '1 is the most urgent.' },
    { t: 'syntax', id: 'tuple', title: 'Three parts, compared in order' },
    {
      t: 'lab',
      id: 'tie',
      title: 'Equally urgent',
      ask: {
        q: 'There is no running number here. What is printed first?',
        options: ['ravi', 'asha', 'TypeError'],
        miss: ['Coming first does not count: nothing in the tuple says so.', '', 'Two texts can be compared.'],
        answer: 1,
        why: 'Both are 1, so the names are compared, and asha comes first in the alphabet.',
      },
    },
    { t: 'breakit', id: 'dicts', title: 'Two jobs at once', say: 'It should print the job a.' },
    {
      t: 'make',
      id: 'doctor',
      title: 'The doctor’s waiting room',
      task: 'Lines are `add P NAME` or `next`. A **smaller P is more urgent**; among equals, the one who came first. For each next, print who goes in, or `nobody`.',
      tests: [
        { input: 'add 2 ravi\nadd 1 asha\nadd 2 kabir\nnext\nnext\nnext\n', output: 'asha\nravi\nkabir\n' },
        { input: 'next\nadd 3 zoya\nadd 3 anil\nnext\nnext\n', output: 'nobody\nzoya\nanil\n' },
        { input: 'add 5 a\nnext\nadd 10 b\nadd 9 c\nnext\n', output: 'a\nc\n' },
      ],
      hints: ['Push `(p, number, name)`, with p as an int.', 'The number grows by one with each person: `itertools.count()` or a variable.', '`p, number, name = heapq.heappop(heap)`, but only if the heap is not empty.'],
      slips: [
        { id: 'by-name', out: ['asha\nkabir\nravi\n', 'nobody\nanil\nzoya\n', 'a\nc\n'], say: 'Among equals, the alphabet decided. Put something between priority and name.' },
        { id: 'least', out: ['ravi\nkabir\nasha\n', 'nobody\nzoya\nanil\n', 'a\nb\n'], say: 'The least urgent goes in first. A smaller number should come out earlier.' },
        { id: 'as-text', out: ['asha\nravi\nkabir\n', 'nobody\nzoya\nanil\n', 'a\nb\n'], say: '10 went in before 9. As texts, "10" is smaller than "9". Turn the priority into a number.' },
      ],
    },
    { t: 'check', ids: ['hp-pr-order', 'hp-pr-why', 'hp-pr-change'] },
    {
      t: 'deeper',
      title: 'Changing your mind',
      blocks: [
        {
          t: 'md',
          md: `A heap cannot find an item in the middle. To change a priority, push the task **again** with the new number, and skip the old entry when it comes out. The heapq page shows this recipe in full, and Dijkstra's shortest path uses the same trick.

For several threads, \`queue.PriorityQueue\` puts a lock around the same heap.

Read more: [Priority queue notes](https://docs.python.org/3/library/heapq.html#priority-queue-implementation-notes). Beazley and Jones, *Python Cookbook*, recipe 1.5.`,
        },
      ],
    },
  ],
}

const bisect: Page = {
  id: 'bisect',
  title: 'bisect: halve, not search',
  summary: 'Twenty looks for a million items.',
  blocks: [
    { t: 'viz', algo: 'pl-py-heap-bisect', caption: 'Each look throws half of the rest away.' },
    { t: 'syntax', id: 'sides', title: 'In front of the equal ones, or behind' },
    {
      t: 'lab',
      id: 'between',
      title: 'Left and right',
      ask: {
        q: 'There are three 20s. What is printed?',
        options: ['1 1', '1 4', '1 3'],
        miss: ['The second one looks behind the equal ones.', '', '3 is the last 20. The place behind it is 4.'],
        answer: 1,
        why: 'In front of the first 20 is place 1, behind the last one is place 4. The difference is how many there are.',
      },
    },
    { t: 'breakit', id: 'found', title: 'Is it in the list?', say: 'It should print no: there is no 25.' },
    {
      t: 'make',
      id: 'budget',
      title: 'Within the budget',
      task: 'The first line is a **sorted** list of prices. Each line after it has a low and a high price. Print how many prices lie between them, both included.',
      tests: [
        { input: '10 20 20 30 40\n20 30\n', output: '3\n' },
        { input: '1 3 5\n2 4\n6 9\n', output: '1\n0\n' },
        { input: '5 5 5\n5 5\n1 4\n', output: '3\n0\n' },
      ],
      hints: ['How many are below low? How many are not above high? Subtract.', '`bisect_left(prices, low)` is the first place.', '`bisect_right(prices, high)` is the place behind the last one.'],
      slips: [
        { id: 'both-left', out: ['2\n', '1\n0\n', '0\n0\n'], say: 'Prices equal to the high end are not counted. Which side of them do you need?' },
        { id: 'both-right', out: ['1\n', '1\n0\n', '0\n0\n'], say: 'Prices equal to the low end are not counted. Which side of them do you need?' },
      ],
    },
    { t: 'check', ids: ['hp-bi-looks', 'hp-bi-end', 'hp-bi-unsorted'] },
    {
      t: 'deeper',
      title: 'When is it worth it?',
      blocks: [
        {
          t: 'md',
          md: `Only when the list **is** sorted and you ask often. Sorting first costs more than one plain search.

To ask only "is it there?", a set is simpler and faster. bisect can do what a set cannot: the nearest price below, how many lie in a range.

Since Python 3.10 there is \`key=\`: \`bisect_left(people, 30, key=lambda p: p.age)\`. The x is compared with the keys, not with the people.

Read more: [bisect](https://docs.python.org/3/library/bisect.html). Ramalho, *Fluent Python*, calls it managing ordered sequences, on the book's website.`,
        },
      ],
    },
  ],
}

const ranges: Page = {
  id: 'ranges',
  title: 'Drawers with limits',
  summary: 'Grades, slabs, sizes: which range?',
  blocks: [
    { t: 'viz', algo: 'pl-py-heap-grade', caption: 'Put a mark exactly on a limit and see what happens.' },
    { t: 'syntax', id: 'table', title: 'A table instead of elif' },
    {
      t: 'lab',
      id: 'insort',
      title: 'Always sorted',
      ask: {
        q: 'insort puts each number in. What is printed?',
        options: ['[50, 20, 40]', '[20, 40, 50]', '[50, 40, 20]'],
        miss: ['append would do that.', '', 'Smallest first, as in sorted.'],
        answer: 1,
        why: 'bisect finds the place, and insert puts it there. The list is sorted after every step.',
      },
    },
    { t: 'breakit', id: 'on-the-line', title: 'Exactly 60', say: 'With 60 you get a C. It should print C.' },
    { t: 'arrange', id: 'size', title: 'What size?', goal: 'Up to 90 cm is S, up to 100 is M, up to 110 is L, above that XL. For 100 it prints M.' },
    {
      t: 'make',
      id: 'parcel',
      title: 'Sending a parcel',
      task: 'First the weight limits, then the prices (one more than limits), then the parcels. A parcel **up to** a limit pays that price; above the last one, the last price. Print each price.',
      tests: [
        { input: '100 500 1000\n10 25 40 80\n100 101 2000 50\n', output: '10\n25\n80\n10\n' },
        { input: '20\n5 9\n20 21\n', output: '5\n9\n' },
        { input: '1 2 3\n7 8 9 10\n3 4 1\n', output: '9\n10\n7\n' },
      ],
      hints: ['How many limits are **below** the weight? That is the place in the prices.', 'A weight equal to a limit still pays the lower price.', 'So use `bisect_left(limits, w)`.'],
      slips: [
        { id: 'too-strict', out: ['25\n25\n80\n10\n', '9\n9\n', '10\n10\n8\n'], say: 'A parcel of exactly the limit pays too much. "Up to" includes the limit.' },
        { id: 'one-less', out: ['80\n10\n40\n80\n', '9\n5\n', '8\n9\n10\n'], say: 'The prices are one place off, and position -1 is the last one. No need to subtract 1.' },
      ],
    },
    { t: 'check', ids: ['hp-ra-side', 'hp-ra-insort', 'hp-ra-tool'] },
    {
      t: 'deeper',
      title: 'insort is only half fast',
      blocks: [
        {
          t: 'md',
          md: `Finding the place takes $\\log_2 n$ looks. Then \`insert\` moves everything behind it, which takes up to $n$ moves. For some thousand items you won't notice.

If you only ever need the smallest, a heap is better: it does not keep more order than you ask for. If you add everything first and ask later, \`append\` and sort once.

| You need | Use |
|---|---|
| the smallest, again and again | \`heapq\` |
| positions and ranges in a sorted list | \`bisect\` |
| everything in order, once | \`sorted\` |

Read more: [bisect, examples](https://docs.python.org/3/library/bisect.html#examples), where the grades come from. Slatkin, *Effective Python*, on bisect and heapq.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [heap, priority, bisect, ranges]
