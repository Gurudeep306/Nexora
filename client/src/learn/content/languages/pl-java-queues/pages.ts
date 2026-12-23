import type { Page } from '@/learn/types'

/* ArrayDeque and PriorityQueue: the shared words. The Java is in in/java.ts. */

const deque: Page = {
  id: 'arraydeque',
  title: 'First come, first served',
  summary: 'ArrayDeque: nobody has to move up.',
  blocks: [
    { t: 'viz', algo: 'pl-java-q-ring', caption: 'Watch tail come round to the front again.' },
    { t: 'syntax', id: 'queue', title: 'In at the back, out at the front' },
    {
      t: 'lab',
      id: 'empty',
      title: 'Ask an empty queue',
      ask: {
        q: 'The queue is empty. What do poll, peek and size give?',
        options: ['0 0 0', 'null null 0', 'It stops at poll'],
        miss: ['No number is stored there. "Nothing" is null in Java.', '', 'That is remove. poll is the quiet one.'],
        answer: 1,
        why: 'poll and peek say null if there is nothing. Their strict twins, remove and element, throw.',
      },
    },
    { t: 'breakit', id: 'one-more', title: 'Serve everyone', say: 'It should print Asha, then Ravi, and end.' },
    {
      t: 'make',
      id: 'counter',
      title: 'At the counter',
      task: 'Read words. `next` serves whoever has waited longest: print the name, or **nobody** if no one is waiting. Every other word is a name that joins the queue.',
      tests: [
        { input: 'asha ravi next meera next next\n', output: 'asha\nravi\nmeera\n' },
        { input: 'next asha next next\n', output: 'nobody\nasha\nnobody\n' },
        { input: 'z y x next\n', output: 'z\n' },
      ],
      hints: ['`offer` joins at the back. `poll` takes from the front.', '`poll` gives null if nobody is waiting.', '`String who = line.poll();` then `System.out.println(who == null ? "nobody" : who);`'],
      slips: [
        { id: 'newest', out: ['ravi\nmeera\nasha\n', 'nobody\nasha\nnobody\n', 'x\n'], say: 'The one who came last is served first. `push` puts in at the front; use `offer`.' },
        { id: 'null-name', out: ['asha\nravi\nmeera\n', 'null\nasha\nnull\n', 'z\n'], say: 'null is what poll says when the queue is empty. Print nobody then.' },
      ],
    },
    { t: 'check', ids: ['q-de-remove', 'q-de-null', 'q-de-why'] },
    {
      t: 'deeper',
      title: 'Which queue to take',
      blocks: [
        {
          t: 'complexity',
          title: 'With n items',
          rows: [
            { op: 'ArrayDeque: both ends', time: '1 step', note: 'now and then it grows and copies' },
            { op: 'ArrayDeque: search, remove(x)', time: 'n steps' },
            { op: 'PriorityQueue: offer, poll', time: 'about log₂ n steps', note: 'peek takes 1' },
          ],
        },
        {
          t: 'md',
          md: `Declare it as \`Deque\` (both ends) or \`Queue\` (offer, poll, peek), and make an \`ArrayDeque\`. The API says it is likely to be faster than \`LinkedList\` as a queue: the items lie side by side in memory.

null can't go in, as null is how poll says "empty".

If several threads share a queue, take an \`ArrayBlockingQueue\`. It lets the taker wait until something comes.

Read more: the [ArrayDeque API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html). Sedgewick and Wayne, *Algorithms*, section 1.3, builds such a ring from nothing.`,
        },
      ],
    },
  ],
}

const ends: Page = {
  id: 'stack-queue',
  title: 'Stack or queue? You choose',
  summary: 'One class, two ways to use it.',
  blocks: [
    { t: 'viz', algo: 'pl-java-q-ends', caption: 'Try push push push pop, then offer offer offer poll.' },
    { t: 'syntax', id: 'stack', title: 'The same class as a stack' },
    {
      t: 'lab',
      id: 'print-both',
      title: 'Print a stack',
      ask: {
        q: 'a, b and c are pushed onto a Deque and onto an old Stack. How are the two printed?',
        options: ['[c, b, a] [a, b, c]', '[a, b, c] [a, b, c]', '[c, b, a] [c, b, a]'],
        miss: ['', 'A Deque pushes at the front, so c is the first in line.', 'The old Stack is a list. Its top is the end of the list.'],
        answer: 0,
        why: 'A Deque shows the top first. Stack shows it last. Both pop c.',
      },
    },
    { t: 'breakit', id: 'backwards', title: 'Spell it backwards', say: 'For java, it should print avaj.' },
    { t: 'arrange', id: 'undo', title: 'Undo', goal: 'Remember each word, take back the last one, and print the word that is then on top: rice.' },
    {
      t: 'make',
      id: 'brackets',
      title: 'Do the brackets fit?',
      task: 'Read one line of brackets: `( ) [ ] { }`. Print **yes** if each closing one fits the **last one still open**, and none is left over. Otherwise print **no**.',
      tests: [
        { input: '([]){}\n', output: 'yes\n' },
        { input: '([)]\n', output: 'no\n' },
        { input: '((\n', output: 'no\n' },
        { input: ')(\n', output: 'no\n' },
      ],
      hints: ['Put each open one on a stack. The last one is the first that has to be closed.', 'A trick: for `(`, push the `)` you are now waiting for.', 'At a closing one: `ok = !wait.isEmpty() && wait.pop() == c`. At the end, the stack has to be empty.'],
      slips: [
        { id: 'only-counting', out: ['yes\n', 'yes\n', 'no\n', 'no\n'], say: '([)] has as many open as closed ones, but in the wrong order. Compare each with the last one still open.' },
        { id: 'left-open', out: ['yes\n', 'no\n', 'yes\n', 'no\n'], say: '(( was never closed. After the last bracket, is the stack empty?' },
      ],
    },
    { t: 'check', ids: ['q-en-match', 'q-en-out', 'q-en-stack'] },
    {
      t: 'deeper',
      title: 'What is wrong with Stack',
      blocks: [
        {
          t: 'md',
          md: `\`java.util.Stack\` is from 1996. It **is a** \`Vector\`, that is, a list. So anyone can put something into the middle of it, and every call takes a lock that you rarely need. Its own API page tells you to use a \`Deque\`.

It can't be repaired, as old programs depend on it. *Effective Java* takes it as an example of inheritance used in the wrong place.

Read more: Bloch, *Effective Java*, Item 18. The [Deque API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html) lists all twelve calls in a table.`,
        },
      ],
    },
  ],
}

const heap: Page = {
  id: 'priorityqueue',
  title: 'The smallest first',
  summary: 'PriorityQueue: it always knows.',
  blocks: [
    { t: 'viz', algo: 'pl-java-q-heap', caption: 'How many numbers are looked at, out of all?' },
    { t: 'syntax', id: 'pq', title: 'Same calls, another order' },
    {
      t: 'lab',
      id: 'print-pq',
      title: 'Print it, then poll it',
      ask: {
        q: '3, 1 and 2 are added. What do print and three polls show?',
        options: ['[1, 2, 3], then 1 2 3', '[1, 3, 2], then 1 2 3', '[3, 1, 2], then 3 1 2'],
        miss: ['Printing shows the heap as it lies in memory. That isn’t sorted.', '', 'It is no plain queue: the order of the adds does not count.'],
        answer: 1,
        why: '1 is on top, 3 and 2 lie below it. Only poll brings them out in order.',
      },
    },
    { t: 'breakit', id: 'walk-it', title: 'From small to large', say: 'It should print 1, 2, 3 and 4.' },
    {
      t: 'make',
      id: 'ropes',
      title: 'Tie the ropes',
      task: 'Read `n` and n lengths. Tying two ropes costs the sum of their lengths, and makes one rope of that length. Always tie the **two shortest**, until one is left. Print the total cost.',
      tests: [
        { input: '4\n4 3 2 6\n', output: '29\n' },
        { input: '3\n1 2 10\n', output: '16\n' },
        { input: '1\n7\n', output: '0\n' },
        { input: '4\n5 5 5 5\n', output: '40\n' },
      ],
      hints: ['The new rope goes back to the others, and may soon be among the shortest again.', 'Work as long as `ropes.size() > 1`.', '`int both = ropes.poll() + ropes.poll();` then add both to the total, and `ropes.offer(both)`.'],
      slips: [
        { id: 'longest', out: ['38\n', '25\n', '0\n', '45\n'], say: 'This ties the longest ones first. A PriorityQueue gives the smallest unless you reverse it.' },
        { id: 'not-back', out: ['15\n', '3\n', '0\n', '20\n'], say: 'The new rope never goes back into the queue, so it is never tied to the others.' },
        { id: 'same-rope', out: ['29\n', '16\n', '0\n', '45\n'], say: 'Every rope is tied to the one you just made. With 5 5 5 5, the other two fives are shorter than that 10.' },
      ],
    },
    { t: 'check', ids: ['q-pq-only', 'q-pq-ties', 'q-pq-change', 'q-pq-array'] },
    {
      t: 'deeper',
      title: 'A tree without pointers',
      blocks: [
        {
          t: 'md',
          md: `Inside is just an array. The children of place \`i\` are at \`2*i + 1\` and \`2*i + 2\`, so the tree needs no pointers.

With a million items, \`offer\` and \`poll\` walk one path of at most 20 levels. Both take about log₂ n steps.

\`new PriorityQueue<>(list)\` builds the heap at once in about n steps, which is faster than n offers.

Two equal items come out in any order. If the first should go first, give each one a number as it comes in, and compare that as well.

Read more: Sedgewick and Wayne, *Algorithms*, section 2.4. The [PriorityQueue API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html).`,
        },
      ],
    },
  ],
}

const topk: Page = {
  id: 'top-k',
  title: 'Your order, your top k',
  summary: 'Say what “first” means.',
  blocks: [
    { t: 'viz', algo: 'pl-java-q-topk', caption: 'To keep the largest, the smallest has to be on top.' },
    { t: 'syntax', id: 'orders', title: 'Tell it how to compare' },
    {
      t: 'lab',
      id: 'jobs',
      title: 'The shortest job first',
      ask: {
        q: 'print takes 9 minutes, scan 2, mail 5. The order is reversed. Which job comes first?',
        options: ['scan', 'print', 'mail'],
        miss: ['Without reversed, yes.', '', 'Alphabetical order plays no part. The minutes do.'],
        answer: 1,
        why: 'comparingInt puts the fewest minutes first. reversed turns that round.',
      },
    },
    { t: 'breakit', id: 'no-order', title: 'Which job is next?', say: 'It should print scan.' },
    { t: 'arrange', id: 'two-best', title: 'The two best marks', goal: 'Keep the two largest numbers in the queue, and print the smaller one of them: 8.' },
    {
      t: 'make',
      id: 'k-largest',
      title: 'The k largest',
      task: 'Read `k`, then numbers to the end of the input. Print the **k largest**, one per line, the **smallest of them first**. Never keep more than k + 1 numbers.',
      tests: [
        { input: '2\n4 9 2 7 8\n', output: '8\n9\n' },
        { input: '3\n5 5 1 6\n', output: '5\n5\n6\n' },
        { input: '1\n-3 -1 -2\n', output: '-1\n' },
      ],
      hints: ['Keep a queue with the smallest on top: that one leaves first.', 'Offer each number. If there are now more than k, poll once.', 'At the end, `while (!best.isEmpty()) System.out.println(best.poll());`'],
      slips: [
        { id: 'smallest', out: ['4\n2\n', '5\n5\n1\n', '-3\n'], say: 'These are the smallest ones. With the largest on top, poll throws out exactly what you wanted to keep.' },
        { id: 'one-less', out: ['9\n', '5\n6\n', ''], say: 'One too few is left. Poll only when there are more than k, not when there are k.' },
      ],
    },
    { t: 'check', ids: ['q-tk-which', 'q-tk-median', 'q-tk-cost'] },
  ],
}

export const pages: Page[] = [deque, ends, heap, topk]
