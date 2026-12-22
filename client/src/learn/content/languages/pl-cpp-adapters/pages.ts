import type { Page } from '@/learn/types'

/* stack, queue and priority_queue: the shared words. The C++ is in in/cpp.ts. */

const stack: Page = {
  id: 'stack',
  title: 'stack: last in, first out',
  summary: 'One end only. You see the top, and nothing else.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ada-stack', caption: 'Try `([)]`: each kind is balanced, and it is still wrong.' },
    { t: 'syntax', id: 'stack', title: 'Four calls, and that is all' },
    {
      t: 'lab',
      id: 'reverse',
      title: 'In, then out',
      ask: {
        q: 'The letters of "stop" go in, then all come out. What is printed?',
        options: ['stop', 'pots', 'p'],
        miss: ['That is the order they went in. A stack turns it round.', '', 'The loop goes on until the stack is empty.'],
        answer: 1,
        why: 'The last letter that went in is on top, so it comes out first.',
      },
    },
    { t: 'breakit', id: 'pop-value', title: 'Take the top one', say: 'It should print 9.' },
    { t: 'arrange', id: 'binary', title: 'Turn it round', goal: 'Print 6 in binary, 110. The remainders come out backwards, so a stack turns them round.' },
    {
      t: 'make',
      id: 'balanced',
      title: 'Do the brackets fit?',
      task: 'The program has read a text. Print `yes` if every bracket of `()`, `[]` and `{}` is closed in the right order, or else `no`. Skip all other characters.',
      tests: [
        { input: 'f(a[1])\n', output: 'yes\n' },
        { input: '([)]\n', output: 'no\n' },
        { input: '(()\n', output: 'no\n' },
        { input: '())\n', output: 'no\n' },
        { input: 'hello\n', output: 'yes\n' },
      ],
      hints: ['An opening bracket goes on the stack.', 'A closing one must fit the top. Check `empty()` first: there may be no top.', 'After the text, the stack must be empty. If it is not, something was never closed.'],
      slips: [
        { id: 'count-only', out: ['yes\n', 'yes\n', 'no\n', 'no\n', 'yes\n'], say: 'Counting is not enough: `([)]` has as many closing as opening ones, but in the wrong order.' },
        { id: 'left-open', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'yes\n'], say: 'Something stays open at the end of `(()`. Look at the stack once more after the loop.' },
      ],
    },
    { t: 'check', ids: ['ada-st-top', 'ada-st-empty', 'ada-st-use'] },
    {
      t: 'deeper',
      title: 'What an adapter is',
      blocks: [
        {
          t: 'md',
          md: `\`std::stack\` stores nothing itself. It holds a deque and shows you only part of it: push is push_back, top is back, pop is pop_back. This is why it is called an **adapter**. You can choose what is inside: \`std::stack<int, std::vector<int>>\`.

Why pop hands nothing back: if copying the item failed on its way to you, it would be gone from the stack and never have reached you. Two calls, top and then pop, avoid that.

Read more: [eel.is/c++draft/container.adaptors](https://eel.is/c++draft/container.adaptors). Josuttis, *The C++ Standard Library*, chapter 12.`,
        },
      ],
    },
  ],
}

const queue: Page = {
  id: 'queue',
  title: 'queue: first in, first out',
  summary: 'In at the back, out at the front, like people waiting.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ada-queue', caption: 'This is how an operating system can share one processor.' },
    { t: 'syntax', id: 'queue', title: 'Two ends, two names' },
    {
      t: 'lab',
      id: 'mixed',
      title: 'Who is next?',
      ask: {
        q: 'Asha, Ravi and Zoya wait. One is served, then Meera comes. Who is at the front, and who at the back?',
        options: ['Asha and Meera', 'Ravi and Meera', 'Meera and Zoya'],
        miss: ['Asha was served, so she is gone.', '', 'New people join at the back, not at the front.'],
        answer: 1,
        why: 'Asha was first and has gone. Ravi moves up. Meera joins behind Zoya.',
      },
    },
    { t: 'breakit', id: 'size-loop', title: 'Serve everybody', say: 'It should print 1 2 3 4.' },
    {
      t: 'make',
      id: 'last-one',
      title: 'Out of the circle',
      task: 'Read `n` and `k`. Children 1 to n stand in a circle and count from child 1. Every **k-th** child leaves, and counting goes on with the next. Print the last one left.',
      tests: [
        { input: '5 2\n', output: '3\n' },
        { input: '1 3\n', output: '1\n' },
        { input: '6 1\n', output: '6\n' },
        { input: '7 3\n', output: '4\n' },
      ],
      hints: ['Put 1 to n into a queue. The front is the child who counts now.', 'A child who counts but does not leave goes to the back: push the front, then pop.', 'Do that k − 1 times, then pop once without pushing. Repeat while more than one is left.'],
      slips: [
        { id: 'k-times', out: ['4\n', '1\n', '5\n', '2\n'], say: 'You skip k children and remove the one after. The k-th child itself has to go, so skip only k − 1.' },
        { id: 'restart', out: ['1\n', '1\n', '6\n', '2\n'], say: 'Child 1 starts counting again after each round. Counting has to go on after the one who left.' },
      ],
    },
    { t: 'check', ids: ['ada-q-front', 'ada-q-order', 'ada-q-vector'] },
  ],
}

const priority: Page = {
  id: 'priority',
  title: 'priority_queue: the largest first',
  summary: 'It does not matter who came first. The largest is always on top.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ada-heap', caption: 'Push 90, then push 5. Count the trades.' },
    { t: 'syntax', id: 'priority', title: 'The same names as a stack' },
    {
      t: 'lab',
      id: 'pops',
      title: 'Pop them all',
      ask: {
        q: '4, 9, 2, 9 and 7 go in. In which order do they come out?',
        options: ['7 9 2 9 4', '9 9 7 4 2', '9 7 4 2', '2 4 7 9 9'],
        miss: ['That is a stack: last in, first out. Here the size decides.', '', 'Both nines went in, and both come out.', 'That is smallest first. Without std::greater the largest is on top.'],
        answer: 1,
        why: 'Largest first, and equal ones all stay. This is a way to sort.',
      },
    },
    { t: 'breakit', id: 'walk', title: 'Show the queue', say: 'It should print 9 5 3.' },
    {
      t: 'make',
      id: 'doctor',
      title: 'Most urgent first',
      task: 'Read numbers. A number above 0 is a patient with that urgency. A **0 means the doctor is free**: print the most urgent patient waiting and let them go, or print `nobody`.',
      tests: [
        { input: '3 8 0 5 0 0 0\n', output: '8\n5\n3\nnobody\n' },
        { input: '0 4 0\n', output: 'nobody\n4\n' },
        { input: '2 2 0\n', output: '2\n' },
      ],
      hints: ['Patients go into a `std::priority_queue<int>`.', 'On 0, ask `empty()` first.', 'Print `top()`, then call `pop()`.'],
      slips: [
        { id: 'fifo', out: ['3\n8\n5\nnobody\n', 'nobody\n4\n', '2\n'], say: 'Patients are seen in the order they came. The most urgent one should go first, whenever they came.' },
        { id: 'no-pop', out: ['8\n8\n8\n8\n', 'nobody\n4\n', '2\n'], say: 'The same patient comes again and again. top only looks; call pop to let them go.' },
      ],
    },
    { t: 'check', ids: ['ada-pq-steps', 'ada-pq-walk', 'ada-pq-valid'] },
    {
      t: 'deeper',
      title: 'What it costs',
      blocks: [
        {
          t: 'complexity',
          title: 'With n items inside',
          rows: [
            { op: 'top', time: '1', note: 'the largest is already on top' },
            { op: 'push, pop', time: 'log n', note: 'one path between top and bottom' },
            { op: 'from a whole range', time: 'n', note: 'pq(v.begin(), v.end()) is faster than n pushes' },
            { op: 'find or change an item inside', time: 'not offered', note: 'use a std::set when you need it' },
          ],
        },
        { t: 'md', md: 'There is no real tree in memory. A heap fits in a plain vector: the two items below position i are at 2i + 1 and 2i + 2. The DSA lesson on heaps works this out.' },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'The smallest first',
  summary: 'Turn the order round, or bring your own.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ada-keep', caption: 'To keep the largest, put the smallest on top. It is the next to go.' },
    { t: 'syntax', id: 'greater', title: 'Three parts in the brackets' },
    {
      t: 'lab',
      id: 'nearest',
      title: 'By distance',
      ask: {
        q: 'Which place is on top?',
        options: ['school, 5', 'lake, 2', 'market, 9'],
        miss: ['It went in early, but the order of arrival does not count.', '', 'That is the largest. std::greater turns the order round.'],
        answer: 1,
        why: 'Pairs compare their first part first. With std::greater the smallest distance is on top.',
      },
    },
    { t: 'breakit', id: 'deadline', title: 'What is due first?', say: 'It should print the task that is due on day 2.' },
    { t: 'arrange', id: 'min-heap', title: 'Three smallest', goal: 'Print the three smallest numbers of the vector: 1, 2, 4.' },
    {
      t: 'make',
      id: 'kth',
      title: 'The k-th largest',
      task: 'Read `k`, then at least k numbers. Print the **k-th largest**. Never keep more than k + 1 numbers.',
      tests: [
        { input: '2\n7 3 9 5\n', output: '7\n' },
        { input: '1\n4 8 6\n', output: '8\n' },
        { input: '3\n5 5 1 5\n', output: '5\n' },
        { input: '4\n4 1 3 2\n', output: '1\n' },
      ],
      hints: ['Keep the k largest so far, with the smallest of them on top.', '`std::priority_queue<int, std::vector<int>, std::greater<int>> best;`', 'Push each number. When the size is above k, pop. At the end, the answer is `best.top()`.'],
      slips: [
        { id: 'max-heap', out: ['5\n', '4\n', '5\n', '4\n'], say: 'You threw the largest ones away. By default the largest is on top; here the smallest has to be.' },
        { id: 'too-few', out: ['9\n', '4\n', '5\n', '2\n'], say: 'One too few are kept, so this is the next larger one. Pop only when the size is **above** k.' },
      ],
    },
    { t: 'check', ids: ['ada-ord-type', 'ada-ord-pairs', 'ada-ord-flip'] },
    {
      t: 'deeper',
      title: 'Why "less" puts the largest on top',
      blocks: [
        {
          t: 'md',
          md: `The comparison answers "does a come before b?", and the item that comes **last** in that order is on top. With less, the last one is the largest. With greater, the last one is the smallest. So a priority queue reads the other way round than sort does.

For your own order, a lambda works too:

\`\`\`cpp
auto later = [](const Task& a, const Task& b) { return a.day > b.day; };
std::priority_queue<Task, std::vector<Task>, decltype(later)> tasks;
\`\`\`

A task that is later "comes before", so the earliest one is on top.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [stack, queue, priority, order]
