import type { Page } from '@/learn/types'

/* ArrayList and LinkedList: the shared words. The Java is in in/java.ts. */

const array: Page = {
  id: 'arraylist',
  title: 'ArrayList: side by side',
  summary: 'Fast to read, slow to squeeze in.',
  blocks: [
    {
      t: 'start',
      title: 'Friends on a bench',
      scene: 'Three friends sit side by side on a bench. A fourth wants to sit at the very front, so all the others move over by one.',
      before: 'An array has a fixed length. For one more item you made a longer one, and copied everything by hand.',
      trouble: 'It is easy to forget one, or to write past the end.',
      idea: 'An ArrayList keeps its items **side by side** in an array, and moves and copies for you.',
      like: [
        ['number', 'The seat number', 'the position, from 0'],
        ['people', 'Everybody moves over', '`add(0, x)`'],
        ['ruler', 'The bench has room for more', 'the capacity'],
        ['people', 'Three are sitting', 'the size'],
      ],
      but: 'When the bench is full, Java takes a longer one, and all move there.',
      terms: [
        ['Position', 'The number of an item, counted from 0.'],
        ['Size', 'How many items are in the list.'],
        ['Capacity', 'How many would fit before it needs a longer array.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-story-bench', caption: 'Try seat 0, then seat 4. The seat decides how much has to be moved.' },
    {
      t: 'reason',
      steps: [
        ['What do I want from a list?', 'To find place 500 at once, and to have room for one more.'],
        ['What finds a place at once?', 'Seats side by side, all of the same width. Place 500 lies 500 widths from the start, so I need not search.'],
        ['And what does that cost?', 'There are no gaps. Whoever sits down in the middle needs everyone behind to move over.'],
        ['What if the bench is full?', 'Then take a longer bench, and everybody changes over once. If it is much longer, that happens seldom.'],
        ['Must I do all this by hand?', 'With an array, yes. An **ArrayList** is such a row of seats, and does the moving and changing over for you.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-shift', caption: 'Try position 0, then the last one.' },
    { t: 'syntax', id: 'by-position', title: 'Add, set, remove' },
    {
      t: 'recipe',
      title: 'Which call, and what it costs',
      steps: [
        ['Add at the end: `add(x)`.', 'Nobody has to move, so it is quick.'],
        ['Read or replace: `get(i)`, `set(i, x)`.', 'Position 500 is found at once, without counting.'],
        ['Squeeze in or take out: `add(i, x)`, `remove(i)`.', 'All items after i move by one place, so near the front it costs most.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two friends squeeze in',
      goal: 'Follow each move when 9 goes to position 0, and 8 to position 2.',
      lab: 'two-inserts',
      rows: [
        { do: 'Three items at positions 0, 1 and 2.', now: { xs: '[1, 2, 3]' } },
        { do: '`add(0, 9)`: all three move over, then 9 sits down in front.', now: { xs: '[9, 1, 2, 3]' } },
        { do: '`add(2, 8)`: position 2 is now the 2. It and the 3 move over.', now: { xs: '[9, 1, 8, 2, 3]' } },
        { do: 'Print the list. The second add counted in the new list, not in the old one.', now: { xs: '[9, 1, 8, 2, 3]' }, out: '[9, 1, 8, 2, 3]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The front of the queue',
          ask: 'A list has 1000 items. How many move when you call `remove(0)`?',
          work: ['Item 0 leaves a gap at the front.', 'There are no gaps in an ArrayList.', 'So items 1 to 999 each move back by one.'],
          answer: '999. With `remove(999)`, the last one, nobody moves.',
        },
        {
          title: 'Two adds in a row',
          ask: 'The list is a, b. First `add(1, "x")`, then `add(1, "y")`. What is it now?',
          work: ['x goes to position 1, and b moves over: a, x, b.', 'y goes to position 1 too, and x moves over: a, y, x, b.'],
          answer: 'a, y, x, b. The later one stands in front.',
        },
        {
          title: 'At the very end',
          ask: 'In the animation, put the new item at position 5, behind the last one. Who moves?',
          algo: 'pl-java-li-shift',
          input: { i: '5' },
          answer: 'Nobody. That is why `add(x)`, without a position, is quick.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Almost every list', 'Results of a search, lines of a file, items in a basket.'],
        ['Jumping to a place', 'The API promises that `get` and `set` take the same time in a long list as in a short one.'],
      ],
      avoid: [
        'Adding or removing at the front again and again. An ArrayDeque does that without moving anyone.',
      ],
    },
    { t: 'breakit', id: 'room-for-three', title: 'Room for three', say: 'It should print [tea].' },
    {
      t: 'recap',
      mistakes: [
        ['You read `xs.get(xs.size())`.', 'An IndexOutOfBoundsException: the last position is one less.', '`xs.get(xs.size() - 1)`, or `xs.getLast()`.'],
        ['You remove by position while counting up.', 'The next item moves into the gap, and is skipped.', 'Count down, or use `removeIf`.'],
      ],
      points: [
        'Items lie side by side, so any position is found at once.',
        'At the end it is cheap, at the front everyone moves.',
        'Positions run from 0 to size − 1.',
      ],
    },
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
    {
      t: 'start',
      title: 'A treasure hunt',
      scene: 'On a treasure hunt, each note tells you only where the next one is. To reach note 500, you have to follow all those before it.',
      before: 'In a row of seats, one more person at the front makes everyone move.',
      trouble: 'With a thousand items, that is a thousand moves for one newcomer.',
      idea: 'A LinkedList lets each item **know its neighbours**. Joining is cheap. Finding a place is a walk.',
      like: [
        ['note', 'One note', 'a node: the item and two links'],
        ['route', 'Where to go next', 'the link to the next node'],
        ['flag', 'Start and finish are known', '`addFirst` and `addLast`'],
      ],
      but: 'These notes lead both ways, so Java starts from the nearer end.',
      terms: [
        ['Node', 'A small object that holds one item and the links to its neighbours.'],
        ['Link', 'A reference from one node to another.'],
        ['Iterator', 'A helper that walks along, and remembers where it is.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-story-hunt', caption: 'Note 4 is no further away than note 1, but you don’t know that.' },
    {
      t: 'reason',
      steps: [
        ['What was the trouble with the bench?', 'One newcomer at the front, and everybody moves. They all sit side by side, so a place has to be made.'],
        ['Must neighbours sit side by side?', 'Only if I find them by counting seats. If each one tells me where the next one is, they can be anywhere.'],
        ['How does somebody join, then?', 'Two or three notes are rewritten: “after me comes the new one”. Nobody else notices.'],
        ['What have I lost?', 'The numbers of the seats. To find the 500th, I have to ask 499 others on the way.'],
        ['When is that a good bargain?', 'When I walk along anyway, and change things where I stand. Items with links from one to the next are a **linked list**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-walk', caption: 'Which position takes the longest?' },
    { t: 'syntax', id: 'ends', title: 'Both ends, and a cursor' },
    {
      t: 'recipe',
      title: 'How to use one well',
      steps: [
        ['Work at the ends: `addFirst`, `removeLast`.', 'Both ends are known, so each is one step.'],
        ['Walk it with for-each or an iterator.', 'The walk goes from link to link and never starts again.'],
        ['Change it where the iterator stands.', 'You are there already, and only the neighbours’ links change.'],
        ['Never write `get(i)` in a loop.', 'Each call begins a new walk from an end.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Counting the links',
      goal: 'Visit 1000 items, once with get(i) and once in a single walk.',
      lab: 'steps',
      rows: [
        { do: 'Nothing visited yet.', now: { i: '0', arrows: '0' } },
        { do: '`get(0)` is at the start: no link to follow.', now: { i: '0', arrows: '0' } },
        { do: '`get(1)` follows one link, `get(2)` two more.', now: { i: '2', arrows: '3' } },
        { do: '`get(499)` follows 499. The way gets longer up to the middle.', now: { i: '499', arrows: '124750' } },
        { do: 'After the middle, Java starts from the back, and the way gets shorter again.', now: { i: '999', arrows: '249500' } },
        { do: 'That was the cost of `get(i)`.', now: { arrows: '249500' }, out: 'with get(i): 249500' },
        { do: 'One walk only follows the links between 1000 items.', out: 'with for-each: 999' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The shorter way',
          ask: 'A LinkedList has 8 items. How many links to `get(6)`?',
          work: ['The list knows both ends.', 'From the front: 0, 1, 2 … 6, that is 6 links.', 'From the back: 7, then 6. That is 1 link.'],
          answer: 'One link, from the back. The middle is the furthest away.',
        },
        {
          title: 'Two new neighbours',
          ask: 'Between b and c you want x. Which links change?',
          work: ['b must say: after me comes x.', 'c must say: before me comes x.', 'x gets links to both of them.'],
          answer: 'The links of b, c and x. All the others stay as they are.',
        },
        {
          title: 'The last one',
          ask: 'In the animation, ask for `get(5)`, the last of six. How far is the walk?',
          algo: 'pl-java-li-walk',
          input: { i: '5' },
          answer: 'No walk at all: the list knows its last node.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside LinkedHashMap', 'Links from entry to entry keep the order in which the keys came.'],
        ['One long walk with changes', 'A `ListIterator` adds and removes where it stands, without moving the rest.'],
      ],
      avoid: [
        'Almost everywhere else: an ArrayList reads faster and takes less memory.',
        'As a queue: the API itself calls ArrayDeque likely faster.',
      ],
    },
    { t: 'breakit', id: 'poll-list', title: 'Who is next?', say: 'It should print Asha.' },
    {
      t: 'recap',
      mistakes: [
        ['You choose it because you add in the middle.', 'It is still slow: finding the middle is a walk.', 'Take an ArrayList, unless an iterator stands there already.'],
        ['You walk it with `get(i)`.', 'Fine with ten items, very slow with a million.', 'Use for-each.'],
      ],
      points: [
        'Each node knows only its neighbours.',
        'Both ends are one step away, the middle is a walk.',
        'In doubt, take an ArrayList.',
      ],
    },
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
    {
      t: 'start',
      title: 'They leave while you count',
      scene: 'You count the people in a queue, and somebody walks away in the middle of it. Is your count still right? You can’t be sure.',
      before: 'Without a check, the walk just goes on after a removal.',
      trouble: 'It skips someone, and nobody notices.',
      idea: 'So the list **counts its changes**, and the walk compares. If someone else changed the list, it stops with an error.',
      like: [
        ['people', 'The queue of people', 'the list'],
        ['hand', 'You, counting along', 'the iterator'],
        ['loud', '“Stop, something changed!”', 'ConcurrentModificationException'],
      ],
      terms: [
        ['Iterator', 'The helper that walks through a list. For-each uses one, unseen.'],
        ['Exception', 'An error that stops the program, unless you catch it.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-story-count', caption: 'Let place 3 leave. All is well, and that is what makes this mistake so hard to find.' },
    {
      t: 'reason',
      steps: [
        ['What do I remember while I walk?', 'Only the place I am at. “I have done places 0 and 1, so next is 2.”'],
        ['What does a removal change?', 'Everyone behind moves up by one. Place 2 now holds somebody else.'],
        ['Who gets hurt?', 'The one who moved from place 2 to place 1. I am past that place, so I never look at them.'],
        ['Can I notice it myself?', 'Hardly: the walk looks normal. But the list could count its changes, and the walk could compare the count.'],
        ['And who may remove, then?', 'Whoever does the walking, because they know their place. That is `removeIf`, or the `remove` of the **iterator**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-mod', caption: 'Now try 1 4 5. The mistake is the same, and nothing warns you.' },
    { t: 'syntax', id: 'remove-if', title: 'Two ways that work' },
    {
      t: 'recipe',
      title: 'How to remove safely',
      steps: [
        ['Say which items go: `xs.removeIf(x -> x < 0)`.', 'The list does the walk itself, so nothing gets out of step.'],
        ['Need more than a test? Take the iterator, and call `it.remove()`.', 'It removes, and knows about it.'],
        ['Never call `xs.remove` inside a for-each over xs.', 'The hidden iterator does not hear of it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Why no error came',
      goal: 'Remove 2 while walking over 1, 2, 3, and watch what is missed.',
      lab: 'lucky',
      rows: [
        { do: 'The walk starts at position 0 and reads 1.', now: { x: '1', xs: '[1, 2, 3]' } },
        { do: 'It reads 2. That is the one to remove.', now: { x: '2', xs: '[1, 3]' } },
        { do: 'The walk has seen two items, and the list now has two. So it thinks it is done.', now: { x: '2', xs: '[1, 3]' } },
        { do: '3 was never looked at, and no error came. That is luck, and a trap.', now: { xs: '[1, 3]' }, out: '1 2 [1, 3]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Sold out',
          ask: 'The stock is 3, 0, 0, 5. You want every 0 out. Which line?',
          work: ['The rule for one item: `x == 0`.', '`xs.removeIf(x -> x == 0)` asks each item once.', 'Two zeros side by side are no trouble: the list does the walk itself.'],
          answer: '`removeIf`, and 3, 5 are left.',
        },
        {
          title: 'Counting backwards',
          ask: 'Someone walks from the last position to the first, and calls `remove(i)`. Is anyone skipped?',
          work: ['Remove position 3, and only items after 3 move.', 'Those have been looked at already.', 'Position 2 is still the same item.'],
          answer: 'Nobody is skipped. It works, but `removeIf` says it more clearly.',
        },
        {
          title: 'The silent one',
          ask: 'In the animation, take 1 4 5. Is there an error?',
          algo: 'pl-java-li-mod',
          input: { a: '1 4 5' },
          answer: 'No error, and still 5 was never looked at. Quiet does not mean right.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Old entries', 'Remove every session that ran out: one `removeIf` with one test.'],
        ['Maps too', '`map.values().removeIf(…)` takes out the whole pairs.'],
      ],
      avoid: [
        'You also need the old list. Then build a new one from the items that stay.',
      ],
    },
    { t: 'breakit', id: 'in-loop', title: 'Only words with four letters or more', say: 'It should print [milk, rice].' },
    {
      t: 'recap',
      mistakes: [
        ['You see no error, so you think it is right.', 'Removing the last but one item ends the walk early.', 'Use `removeIf`, and test with several matches.'],
        ['You call `it.remove()` before `it.next()`.', 'An IllegalStateException: there is no current item yet.', 'First `next()`, then `remove()`.'],
      ],
      points: [
        'Never change a list behind the back of its walk.',
        '`removeIf` for a test, `it.remove()` for the rest.',
        'No error does not mean that it worked.',
      ],
    },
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
    {
      t: 'start',
      title: 'A frame on a row of photos',
      scene: 'Five photos lie in a row. You lay a cardboard frame over three of them. The frame holds no photos of its own: it only shows some.',
      before: 'Without it, you copy the part you need, change it, and copy it back.',
      trouble: 'Two loops for one small part, and each can be off by one.',
      idea: '`subList` gives you a **window** onto the same list. What you do in the window happens in the list.',
      like: [
        ['square', 'The frame', 'the object that `subList` returns'],
        ['pages', 'The photos below it', 'the items of `xs`'],
        ['ruler', 'Where the frame starts and ends', '`from` and `to`'],
      ],
      terms: [
        ['from', 'The first position in the window.'],
        ['to', 'The first position after it. It is not included.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I want to work on?', 'Three photos in the middle of five. The others should stay as they are.'],
        ['What if I take them out first?', 'Then I have two rows. After the work, I must put everything back at the right places.'],
        ['Do I need photos of my own?', 'No. I want to change those that lie there. So all I need is to know where my part starts and ends.'],
        ['How do I say that?', 'With two positions: the first one in, and the first one out. Their difference is the length.'],
        ['And who works on it?', 'Anything that works on a list. The frame behaves like a list of its own: a **window**, made by `subList`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-li-sub', caption: 'One line clears a whole range.' },
    { t: 'syntax', id: 'sub', title: 'From here, up to there' },
    {
      t: 'recipe',
      title: 'How to cut a window',
      steps: [
        ['Give the first position you want.', 'It is included.'],
        ['Give the first one you don’t want.', 'So the length is simply `to - from`.'],
        ['Use it at once: sort it, clear it, walk it.', 'After the list itself grows or shrinks, the window is no longer valid.'],
        ['To keep the part, copy it: `new ArrayList<>(window)`.', 'The copy has its own items.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Sort only the middle',
      goal: 'Leave the first and last item where they are, and sort the three between.',
      lab: 'sort-part',
      rows: [
        { do: 'Five items, from large to small.', now: { xs: '[5, 4, 3, 2, 1]' } },
        { do: '`subList(1, 4)` shows positions 1, 2 and 3.', now: { xs: '[5, 4, 3, 2, 1]', window: '[4, 3, 2]' } },
        { do: 'Sort the window. The items change places in the list itself.', now: { xs: '[5, 2, 3, 4, 1]', window: '[2, 3, 4]' } },
        { do: 'Print the whole list. 5 and 1 never moved.', now: { xs: '[5, 2, 3, 4, 1]' }, out: '[5, 2, 3, 4, 1]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Page 3',
          ask: 'A shop shows 10 results per page. Which window is page 3?',
          work: ['Page 1 is `subList(0, 10)`, page 2 is `subList(10, 20)`.', 'Each page begins where the last one ended.', 'So page 3 begins at 20.'],
          answer: '`subList(20, 30)`, if there are that many. Otherwise, end at `size()`.',
        },
        {
          title: 'The last two',
          ask: 'How do you get the last two items of a list `xs`?',
          work: ['The end is `xs.size()`, because the end is left out.', 'Two items: so the start is two before that.'],
          answer: '`xs.subList(xs.size() - 2, xs.size())`.',
        },
        {
          title: 'The whole list',
          ask: 'In the animation, take from 0 to 5. What does `clear` leave?',
          algo: 'pl-java-li-sub',
          input: { from: '0', to: '5' },
          answer: 'Nothing. The window covered all five items.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Page 2 of the results', 'Ten to a page: `subList(10, 20)`, with the end cut to the size.'],
        ['Removing a stretch', '`xs.subList(a, b).clear()`, the way the API itself shows.'],
      ],
      avoid: [
        'Keeping a small part for long: the window holds on to the whole list. Copy it.',
      ],
    },
    { t: 'breakit', id: 'old-window', title: 'The first two', say: 'It should print [1, 2].' },
    {
      t: 'recap',
      mistakes: [
        ['You give the last position as `to`.', 'The last item is missing.', '`to` is one past the last.'],
        ['You ask for `subList(10, 20)` of 14 items.', 'An IndexOutOfBoundsException.', '`Math.min(20, xs.size())` as the end.'],
      ],
      points: [
        'A window, not a copy.',
        '`from` is in, `to` is out.',
        'Use it at once, or copy it.',
      ],
    },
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
