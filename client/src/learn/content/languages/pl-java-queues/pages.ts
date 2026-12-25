import type { Page } from '@/learn/types'

/* ArrayDeque and PriorityQueue: the shared words. The Java is in in/java.ts. */

const deque: Page = {
  id: 'arraydeque',
  title: 'First come, first served',
  summary: 'ArrayDeque: nobody has to move up.',
  blocks: [
    {
      t: 'start',
      title: 'Nobody moves up',
      scene: 'At the bank you draw a number and sit down. Nobody moves up a seat. Only the sign “now serving” moves on.',
      before: 'A queue made from an ArrayList takes the first one out with `remove(0)`.',
      trouble: 'Then everybody else moves up by one. With 10 000 waiting, that is 10 000 moves for one customer.',
      idea: 'Leave everyone in their place. Move only **two marks**: who is first, and where the next one sits down.',
      like: [
        ['ticket', 'Now serving', 'the head, moved by `poll`'],
        ['square', 'The next free seat', 'the tail, moved by `offer`'],
        ['repeat', 'After the last seat, the first again', 'the ring'],
      ],
      terms: [
        ['Queue', 'A line: whoever came first goes first.'],
        ['Head and tail', 'The front end and the back end.'],
        ['Ring', 'After the last place, it goes on at the first.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-story-bank', caption: 'Serve all five. In a line that moves up, how much walking would that be?' },
    {
      t: 'reason',
      steps: [
        ['What makes a queue fair?', 'Whoever came first goes first. New ones go to the back.'],
        ['Where is the work in a normal line?', 'In moving up. One is served, and all others take a step.'],
        ['Do they have to move?', 'No. It is enough to know who is next. If the sign moves on, people can stay in their seats.'],
        ['And the empty seats at the front?', 'New people can sit there, once the row is at its end. So the row becomes a ring.'],
        ['What do I have to remember?', 'Two marks only: who is first, and the next free seat. An array used like this is an **ArrayDeque**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-ring', caption: 'Watch tail come round to the front again.' },
    { t: 'syntax', id: 'queue', title: 'In at the back, out at the front' },
    {
      t: 'recipe',
      title: 'How to work through a queue',
      steps: [
        ['Make one: `Queue<String> line = new ArrayDeque<>()`.', 'As a Queue, it only lets you do what a queue should.'],
        ['Let them join with `offer`.', 'It goes to the back.'],
        ['Take the next with `poll`.', 'It gives the front one and removes it, or gives null.'],
        ['Go on until `isEmpty()`.', 'New ones may join while you work. The loop sees them too.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another line',
      goal: 'Four are waiting. Serve three, then let three more in. Where do they sit?',
      algo: 'pl-java-q-ring',
      input: { a: '1 2 3 4', k: '3', b: '5 6 7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The printer',
          ask: 'Three pages wait: A, B, C. The printer takes one, then D is sent. What comes next, in which order?',
          work: ['`poll` gives A.', 'D joins at the back: B, C, D.'],
          answer: 'B, C, D. Nobody jumps the queue.',
        },
        {
          title: 'Hot potato',
          ask: 'Asha, Ravi and Dev stand in a ring. Every second one leaves. Who stays?',
          work: ['Count one: take the front one, and put them back at the end.', 'Asha goes to the back, Ravi leaves. The queue is Dev, Asha.', 'Dev goes to the back, Asha leaves.'],
          answer: 'Dev. `offer(poll())` is all you need to go round.',
        },
        {
          title: 'Everyone is served',
          ask: 'In the animation, serve all four before the others come. Where do head and tail stand?',
          algo: 'pl-java-q-ring',
          input: { a: '10 20 30 40', k: '4', b: '50' },
          answer: 'They meet on one seat, and then the new one sits down there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Work in the order it came', 'Print jobs, orders, messages.'],
        ['Searching level by level', 'Friends first, then friends of friends: a queue holds who comes next.'],
      ],
      avoid: [
        'Several threads at once: take a BlockingQueue, as Java’s own thread pools do.',
        'An ArrayDeque takes no null, because `poll` uses null for “empty”.',
      ],
    },
    { t: 'breakit', id: 'one-more', title: 'Serve everyone', say: 'It should print Asha, then Ravi, and end.' },
    {
      t: 'recap',
      mistakes: [
        ['You put a new one in with `push`.', 'It goes to the front, and jumps the queue.', 'For a queue, stay with `offer`, `peek` and `poll`.'],
        ['You count up to `q.size()` while polling.', 'The size shrinks as you go, and half of them stay.', 'Loop while it is not empty.'],
      ],
      points: [
        '`offer` at the back, `poll` from the front.',
        'Only two marks move, so each step is quick.',
        'Empty: `poll` and `peek` give null.',
      ],
    },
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
    {
      t: 'start',
      title: 'A pile, or a line',
      scene: 'In the canteen, plates come off the top of a pile: last on, first off. The people wait in a line: first come, first served.',
      before: 'Java’s first class for piles was `Stack`. It is built on an old kind of list.',
      trouble: 'So anyone can reach into the middle of the pile, and it prints upside down.',
      idea: 'One class, `ArrayDeque`, has **two open ends**. Which ends you use makes it a pile or a line.',
      like: [
        ['layers', 'The pile of plates', '`push` and `pop`, both in front'],
        ['people', 'The line', '`offer` at the back, `poll` in front'],
      ],
      terms: [
        ['Stack', 'A pile: the last one in is the first one out.'],
        ['Deque', 'Say “deck”: a queue with two open ends.'],
        ['Top', 'The item you would take next.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-story-canteen', caption: 'Take all three. The two orders are exact mirror images.' },
    {
      t: 'reason',
      steps: [
        ['What is the same for plates and people?', 'They come one after another, and leave one after another. Nothing is taken from the middle.'],
        ['What is different?', 'Only the end where they leave. Plates leave where they came. People leave at the other end.'],
        ['When do I want the newest first?', 'When I go back the way I came: undo, or the last bracket still open.'],
        ['When the oldest?', 'When it should be fair, or when things must happen in the order they came.'],
        ['Do I need two classes for that?', 'No. A row with **two open ends** can do both: an `ArrayDeque`. The methods I call make it a **stack or a queue**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-ends', caption: 'Try push push push pop, then offer offer offer poll.' },
    { t: 'syntax', id: 'stack', title: 'The same class as a stack' },
    {
      t: 'recipe',
      title: 'How to choose the ends',
      steps: [
        ['Ask: who goes first, the newest or the oldest?', 'The newest means a stack, the oldest a queue.'],
        ['Stack: `push`, `peek`, `pop`.', 'All three work on the front.'],
        ['Queue: `offer`, `peek`, `poll`.', 'In at the back, out at the front.'],
        ['Don’t mix the two sets.', '`offer` with `pop` is a queue, though it sounds like a stack.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same pile, printed twice',
      goal: 'Push a, b and c onto both classes. Compare what they print and what they pop.',
      lab: 'print-both',
      rows: [
        { do: 'a goes onto both.', now: { deque: '[a]', old: '[a]' } },
        { do: 'b on top. ArrayDeque writes the top first, Stack writes it last.', now: { deque: '[b, a]', old: '[a, b]' } },
        { do: 'c on top.', now: { deque: '[c, b, a]', old: '[a, b, c]' } },
        { do: 'Print both.', now: { deque: '[c, b, a]', old: '[a, b, c]' }, out: '[c, b, a] [a, b, c]' },
        { do: 'Pop both. The top is c in either.', now: { deque: '[b, a]', old: '[a, b]' }, out: 'c c' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The Back button',
          ask: 'You visit home, news, sport. You press Back twice. Which pages do you see?',
          work: ['You are on sport. The pages behind you: home, then news on top.', 'Back takes the top one: news.', 'Back again: home.'],
          answer: 'news, then home. The last one left behind comes back first: a stack.',
        },
        {
          title: 'Orders in a kitchen',
          ask: 'Orders come in: tea, dosa, juice. Which should be made first? What if you used a stack?',
          work: ['The guest with the tea has waited longest.', 'A stack would give the juice first.', 'If new orders keep coming, the tea never gets its turn.'],
          answer: 'Tea: a queue. On a stack, the first one could wait for ever.',
        },
        {
          title: 'Only pushes',
          ask: 'In the animation, try `push push push pop`. Which one leaves?',
          algo: 'pl-java-q-ends',
          input: { s: 'push push push pop' },
          answer: 'The last one pushed. It went in at the front, and leaves there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo and Back', 'The last thing you did is the first to be taken back.'],
        ['Matching brackets', 'Each closing bracket must fit the one opened last.'],
        ['Calls of methods', 'Java itself keeps the open calls on a stack.'],
      ],
      avoid: [
        '`java.util.Stack` in new code. Its own API page points you to Deque.',
      ],
    },
    { t: 'breakit', id: 'backwards', title: 'Spell it backwards', say: 'For java, it should print avaj.' },
    {
      t: 'recap',
      mistakes: [
        ['You call `pop` on an empty stack.', 'A NoSuchElementException.', 'Ask `isEmpty()` first, or use `poll`, which gives null.'],
        ['You walk an ArrayDeque and expect the oldest first.', 'After pushes, the newest comes first.', '`descendingIterator()` walks from the other end.'],
      ],
      points: [
        'Stack: in and out at the same end.',
        'Queue: in at the back, out at the front.',
        'One class for both: ArrayDeque.',
      ],
    },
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
    {
      t: 'start',
      title: 'The most urgent first',
      scene: 'In an emergency room, the most urgent patient goes first, not the one who came first. New ones arrive all the time.',
      before: 'With a sorted list, each new patient means finding the place, and moving all behind it.',
      trouble: 'You keep everyone in full order, though you only ever ask for the next one.',
      idea: 'Keep only **the next one** ready. The others are half in order, and that is enough.',
      like: [
        ['bell', 'The most urgent patient', 'the root, given by `poll`'],
        ['people', 'The rest, roughly ordered', 'the heap'],
        ['tag', 'How urgent', 'what is compared'],
      ],
      terms: [
        ['Heap', 'A tree in which no item is larger than the two below it.'],
        ['Parent and child', 'An item, and the two right below it.'],
        ['Priority', 'What decides who goes first. Here: the smaller number.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-story-urgent', caption: 'A 1 that comes last is still called first.' },
    {
      t: 'reason',
      steps: [
        ['What does the doctor ask?', 'Always the same: who is the most urgent one now? Never: what is the order of all of them?'],
        ['Why not sort the patients?', 'I could. But each new patient has to be put in the right place, and most of that order is never looked at.'],
        ['Why not search each time?', 'With 1000 patients, that is 1000 looks for each one called.'],
        ['Is there something in between?', 'Half an order: each one is at least as urgent as the two below. Then the most urgent is surely at the top.'],
        ['And when the top one leaves?', 'Only one path from top to bottom has to be repaired. That half order is a **heap**, and the class is **PriorityQueue**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-heap', caption: 'How many numbers are looked at, out of all?' },
    { t: 'syntax', id: 'pq', title: 'Same calls, another order' },
    {
      t: 'recipe',
      title: 'How to use one',
      steps: [
        ['Make it, and `offer` everything.', 'Each newcomer rises past larger parents, and stops.'],
        ['Look with `peek`, take with `poll`.', 'The smallest is always at the root.'],
        ['Loop on `poll` to get them in order.', 'After each one, the next smallest rises.'],
        ['Largest first? Hand over `Comparator.reverseOrder()`.', 'It only turns the comparing round.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Printed, and polled',
      goal: 'Offer 3, 1 and 2. See why printing shows another order than polling.',
      lab: 'print-pq',
      rows: [
        { do: '3 goes in. It is alone, so it is the root.', now: { pq: '[3]' } },
        { do: '1 is smaller than its parent 3, so they swap.', now: { pq: '[1, 3]' } },
        { do: '2 goes below 1. That is fine, so it stays.', now: { pq: '[1, 3, 2]' } },
        { do: 'Printing shows the heap as it lies there: not sorted.', now: { pq: '[1, 3, 2]' }, out: '[1, 3, 2]' },
        { do: 'poll takes the root. 2 becomes the new one.', now: { pq: '[2, 3]' }, out: '1' },
        { do: 'poll again.', now: { pq: '[3]' }, out: '2' },
        { do: 'And the last one.', now: { pq: '[]' }, out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What to do first',
          ask: 'Homework is due in 5, 2 and 9 days. What do three calls of `poll` give?',
          work: ['The smallest number is the nearest day: 2.', 'Of 5 and 9, the smaller one is 5.', '9 is left.'],
          answer: '2, 5, 9. Whatever order you put them in.',
        },
        {
          title: 'A late arrival',
          ask: 'A queue holds 4 and 6. You poll once, offer 1, and poll again. What came out?',
          work: ['The first poll gives 4. 6 is left.', '1 is offered, and rises to the top.', 'The second poll gives 1.'],
          answer: '4, then 1. It never knows what is still to come, only what is there.',
        },
        {
          title: 'Sorted already',
          ask: 'In the animation, add 1 2 3 4, and poll once. Who is on top then?',
          algo: 'pl-java-q-heap',
          input: { a: '1 2 3 4' },
          answer: '2. First the 4 jumps to the top, then it sinks below the smaller child.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Timers', 'Java’s `Timer` keeps its tasks in such a heap: the next one due is on top.'],
        ['Shortest way', 'Map apps can go on from the nearest place reached so far.'],
      ],
      avoid: [
        'You need all of them sorted, once. Then just sort a list.',
        'Equal ones may come in any order. If that matters, compare the time of arrival too.',
      ],
    },
    { t: 'breakit', id: 'walk-it', title: 'From small to large', say: 'It should print 1, 2, 3 and 4.' },
    {
      t: 'recap',
      mistakes: [
        ['You change an item’s urgency while it is inside.', 'It stays where it was, and comes out at the wrong time.', 'Take it out, change it, offer it again.'],
        ['You expect `contains` to be quick.', 'It walks through everything.', 'Keep a HashSet beside it.'],
      ],
      points: [
        '`poll` gives the smallest, every time.',
        'Inside, it is a heap, not a sorted list.',
        'Offer and poll are quick, even with many items.',
      ],
    },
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
    {
      t: 'start',
      title: 'Three chairs on the stage',
      scene: 'A talent show has three chairs for the best. A better singer arrives. Who has to go? The worst of the three, not the best.',
      before: 'You could keep every singer, sort them all, and take the first three.',
      trouble: 'With millions of values, you store and sort all of them for the sake of three.',
      idea: 'Keep only k. To hold the **largest**, keep an eye on the **smallest** of them: that one goes first.',
      like: [
        ['star', 'Three chairs', 'k, the size you allow'],
        ['door', 'The worst one sitting there', 'the root, taken by `poll`'],
      ],
      terms: [
        ['Comparator', 'An object that says which of two comes first.'],
        ['Top k', 'The k largest, for example the 10 best scores.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-story-show', caption: 'Look at who is compared: always the weakest, never the best.' },
    {
      t: 'reason',
      steps: [
        ['Do I have to keep every singer?', 'No. Whoever is not among the best three now can never be again: later ones only push them further down.'],
        ['So what do I keep?', 'Three chairs. When a fourth good one comes, one of the three has to go.'],
        ['Which one?', 'The weakest of the three. So that is the one I must find quickly, each time.'],
        ['What finds the smallest quickly?', 'A PriorityQueue. It has the smallest on top, and I never look at the rest.'],
        ['Isn’t that the wrong way round?', 'It looks like it. But to keep the largest, I must throw out the smallest: that is **top k** with the smallest on top.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-q-topk', caption: 'To keep the largest, the smallest has to be on top.' },
    { t: 'syntax', id: 'orders', title: 'Tell it how to compare' },
    {
      t: 'recipe',
      title: 'How to keep the k largest',
      steps: [
        ['Make a PriorityQueue with the smallest first.', 'Then the one to send home is always at the root.'],
        ['Offer each value.', 'It may be one of the best. We can’t know yet.'],
        ['Larger than k now? Poll once.', 'The smallest leaves, and k are left.'],
        ['At the end, the queue holds the answer.', 'It never held more than k + 1 values.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Five other scores',
      goal: 'Find the two best of 61, 48, 75, 52 and 90.',
      algo: 'pl-java-q-topk',
      input: { a: '61 48 75 52 90', k: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The cheapest two',
          ask: 'You want the two **cheapest** of 30, 10, 50, 20. Which one should be on top?',
          work: ['You keep two, and throw one out when a third comes.', 'The one to throw out is the dearest.', 'So the dearest must be on top: `reverseOrder()`.'],
          answer: 'The largest on top. 10 and 20 are left.',
        },
        {
          title: 'A million values',
          ask: 'You want the 10 largest of a million. How many values are in memory at once?',
          work: ['At most ten stay.', 'The new one is added before one is thrown out.'],
          answer: 'Eleven, for a moment. Sorting would hold the whole million.',
        },
        {
          title: 'Only one chair',
          ask: 'In the animation, set k to 1. What does the queue do?',
          algo: 'pl-java-q-topk',
          input: { k: '1' },
          answer: 'It keeps the largest so far. For one value, a simple `if` does the same.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The first page of a search', 'Lucene, the engine in many search servers, collects its best hits in a priority queue.'],
        ['Streams without an end', 'The ten slowest requests today, without storing the rest.'],
      ],
      avoid: [
        'k is nearly as large as n. Then sort everything: it is simpler, and as fast.',
      ],
    },
    { t: 'breakit', id: 'no-order', title: 'Which job is next?', say: 'It should print scan.' },
    {
      t: 'recap',
      mistakes: [
        ['You put the largest on top to find the largest.', 'You send the best one home.', 'For the k largest, the smallest goes on top.'],
        ['You poll before you offer.', 'A weak newcomer pushes out a better one.', 'First offer, then poll.'],
      ],
      points: [
        'k largest: smallest on top. k smallest: largest on top.',
        'Offer, and poll when there are more than k.',
        'Memory for k values only.',
      ],
    },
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
