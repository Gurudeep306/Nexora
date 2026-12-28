import type { Page } from '@/learn/types'

/* vector, deque, list and array: the shared words. The C++ is in in/cpp.ts. */

const vector: Page = {
  id: 'vector',
  title: 'vector: one block',
  summary: 'Items side by side, with room to grow.',
  blocks: [
    {
      t: 'start',
      title: 'Why a vector makes more room than it needs',
      scene: 'A shop writes its orders in a notebook. When the last page is full, someone buys a thicker one and copies every order across.',
      before: 'Without a growing container, you fix the size when you write the program: say, 100 orders.',
      trouble: 'Order 101 does not fit. And 100 reserved places are wasted on a day with three orders.',
      idea: 'When the block is full, get one **twice** as large and move everything over. Then there is room for a long time.',
      like: [
        ['book', 'The notebook', 'the **block** in memory'],
        ['note', 'Orders written so far', '`size()`'],
        ['pages', 'All its pages', '`capacity()`'],
        ['copy', 'Copying into a thicker one', 'what a full `push_back` does'],
      ],
      but: 'Copying a notebook takes an evening. Copying a million numbers takes less than a thousandth of a second.',
      terms: [
        ['Block', 'A stretch of memory in which the items stand side by side.'],
        ['Size and capacity', 'How many items there are, and how many would fit without moving.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-story-book', caption: 'Follow the copying: it gets rarer as the book gets thicker.' },
    {
      t: 'reason',
      steps: [
        ['What happens when the book is full?', 'A new order needs a page, and there is none. A page can’t be glued into a finished book, so I need another book.'],
        ['What does that cost me?', 'Every order written so far has to be copied over. The more there are, the longer it takes.'],
        ['What if I buy a book with just one more page?', 'Then the next order fills it again, and I copy everything again. I would copy on every single order.'],
        ['What if the new book is twice as thick?', 'Then as many orders as I just copied fit in before it is full again. The copying gets rarer and rarer.'],
        ['What two numbers must I keep apart?', 'How many orders are written, and how many pages there are. Mixing them up means reading empty pages.'],
        ['What is such a book called?', 'A **vector**: one block, a `size` and a `capacity`, and a block twice as large when it is full.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-grow', caption: 'Most pushes cost one step. Now and then one of them moves everybody.' },
    { t: 'syntax', id: 'vector', title: 'The calls you use every day' },
    {
      t: 'recipe',
      title: 'How to fill a vector, and why each step is there',
      steps: [
        ['Start with an empty one: `std::vector<int> v;`', 'It makes no block yet, so it costs almost nothing.'],
        ['Add with `v.push_back(x)`.', 'It checks for room, grows when needed and counts the size up.'],
        ['If you know the number, call `v.reserve(n)` first.', 'One block is made at once, and nothing has to move later.'],
        ['Ask `v.size()` for the number of items.', 'The capacity says only how much room there is.'],
      ],
    },
    {
      t: 'lab',
      id: 'moves',
      title: 'How often does it move?',
      ask: {
        q: 'It adds 1000 items and counts how often the capacity changes. What does it print with GCC?',
        options: ['1000', '500', '11'],
        miss: ['It would, if the room grew by one each time. It doubles instead.', 'That is a growth of two at a time. The room grows by a factor.', ''],
        answer: 2,
        why: 'The room goes 1, 2, 4, 8 and so on up to 1024. That is 11 blocks for 1000 items.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Add 1000 numbers and count how often the block is replaced.',
      lab: 'moves',
      rows: [
        { do: 'The vector is empty and has no room.', now: { room: '0', changes: '0' } },
        { do: 'The first item finds no room. A block for one is made.', now: { i: '0', room: '1', changes: '1' } },
        { do: 'Full. A new block for two, and one item moves over.', now: { i: '1', room: '2', changes: '2' } },
        { do: 'Full again. Now there is room for four.', now: { i: '2', room: '4', changes: '3' } },
        { do: 'This one fits. Nothing moves.', now: { i: '3', room: '4', changes: '3' } },
        { do: 'So it goes on: 8, 16, 32, 64, 128, 256, 512.', now: { i: '256', room: '512', changes: '10' } },
        { do: 'Full once more. 1024 places are enough for all the rest.', now: { i: '512', room: '1024', changes: '11' } },
        { do: '1000 items, and only 11 new blocks.', out: '11' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One seat more each time',
          ask: 'A bus company replaces a full bus by one with a single seat more. 4 people come. How many times must someone change seats?',
          work: ['Person 1 sits down in a bus with 1 seat. Nobody changes.', 'Person 2: a bus with 2 seats. One person changes over.', 'Person 3: two change over. Person 4: three change over.', '0 + 1 + 2 + 3 = 6.'],
          answer: '6 times: 0 + 1 + 2 + 3. For 1000 people it would be 499,500. Doubling needs 1023.',
        },
        {
          title: 'Known beforehand',
          ask: '30 students will hand in a form. What do you do before the first one comes?',
          work: ['Without it, the room goes 1, 2, 4, 8, 16, 32: six blocks.', 'The number is known, so ask for all the room at once.', 'The size is still 0. Room is not the same as forms.'],
          answer: '`v.reserve(30)`. One block, and nothing moves.',
        },
        {
          title: 'Exactly full',
          ask: 'The animation stopped with free places. What does it look like after 8 pushes?',
          algo: 'pl-cpp-seq-grow',
          input: { n: '8' },
          answer: 'Size 8 and capacity 8: not one free place. The ninth push would move all eight.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Your first choice', 'The C++ Core Guidelines say: use a vector by default, unless you have a reason for something else.'],
        ['Reading an input of unknown length', 'One `push_back` for each number, however many come.'],
        ['Going over all items, again and again', 'They stand side by side, which is what a processor reads fastest.'],
      ],
      avoid: [
        'You often add or remove at the front. A deque does that without shifting.',
        'The number of items never changes and is known beforehand. `std::array` needs no extra block.',
      ],
    },
    { t: 'breakit', id: 'reserve-size', title: 'Three squares', say: 'It should say that there are 3 items.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `reserve` inside the loop, one more each time.', 'The program gets slow: it may move everything on every round.', 'Call it once, before the loop.'],
        ['Taking `capacity()` for the number of items.', 'Your count is too high: 1024, and not 1000.', 'Use `size()`.'],
      ],
      points: [
        'The items stand side by side in one block.',
        'A full block is replaced by a larger one, and all items move.',
        'Because the room grows by a factor, moves become rare.',
        '`reserve` makes room, never items.',
      ],
    },
    {
      t: 'make',
      id: 'undo',
      title: 'Type and undo',
      task: 'Read numbers. A number above 0 is added at the back. A **0 removes the last one**, if there is one. Print what is left, with a space after each.',
      tests: [
        { input: '5 8 0 3\n', output: '5 3 \n' },
        { input: '0 0 4\n', output: '4 \n' },
        { input: '1 2 0 0 0 7 9\n', output: '7 9 \n' },
      ],
      slips: [
        { id: 'keep-zero', out: ['5 8 0 3 \n', '0 0 4 \n', '1 2 0 0 0 7 9 \n'], say: 'The zeros are in the output. A 0 is an order to undo, not a number to keep.' },
        { id: 'from-front', out: ['8 3 \n', '4 \n', '7 9 \n'], say: 'The wrong one goes. Undo takes away the newest number, and that is at the back.' },
      ],
      hints: ['`push_back(x)` adds at the back and `pop_back()` removes from there.', 'pop_back on an empty vector is a bug. Ask `v.empty()` first.', 'In the loop: if x is 0, remove when not empty. Otherwise add. Print after the loop.'],
    },
    { t: 'check', ids: ['seq-vec-cap', 'seq-vec-reserve', 'seq-vec-at'] },
    {
      t: 'deeper',
      title: 'Why doubling is cheap',
      blocks: [
        {
          t: 'md',
          md: `The moves for n pushes add up to 1 + 2 + 4 + … , and the last block before the end was smaller than n. So the sum is below 2n: less than two moves for each push, **on average**. This is called amortised constant time.

Growing by a fixed 10 places instead would move 10 + 20 + 30 + … items, which grows like n².

The standard asks for the average, not for doubling. GCC and Clang double, Microsoft's library grows by half.

Read more: the DSA lesson on dynamic arrays. Meyers, *Effective STL*, Item 14, on reserve.`,
        },
      ],
    },
  ],
}

const middle: Page = {
  id: 'middle',
  title: 'What the middle costs',
  summary: 'Everything behind has to shift.',
  blocks: [
    {
      t: 'start',
      title: 'Why the middle is slow',
      scene: 'Ten people fill a bench. Someone wants the second seat. Everybody behind it moves up by one, and only then can the person sit down.',
      before: 'Without help, you move each item by hand, starting at the back, and then write the new one.',
      trouble: 'Start at the wrong end, and you copy one item over all the others.',
      idea: '`insert` and `erase` do the shifting for you. But the shifting still **costs** one move for each item behind.',
      like: [
        ['people', 'Everybody behind the seat', 'the items that shift'],
        ['plus', 'Someone sits down', '`insert`'],
        ['minus', 'Someone leaves, the rest close up', '`erase`'],
      ],
      but: 'People may leave a gap on a bench. A vector never does.',
      terms: [
        ['Shift', 'Move every item behind a place by one, to make a gap or to close one.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-story-bench', caption: 'Try seat 0, then the last seat. The counter shows what the place costs.' },
    {
      t: 'reason',
      steps: [
        ['Where does the new person want to sit?', 'In the second seat. Someone is sitting there already.'],
        ['Who has to move?', 'That person and everybody behind. Those in front don’t notice anything.'],
        ['In which order do they move?', 'From the back. If the second one moved first, they would sit on the third one’s lap.'],
        ['So what decides how long it takes?', 'Not how many sit there, but how many sit **behind** the place. At the end it is nobody.'],
        ['What if someone leaves instead?', 'The same, the other way round: everybody behind moves up by one, and the front one goes first.'],
        ['What are the two moves called?', '**`insert`** and **`erase`**. They get the order right for you, but the shifting still has to be done.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-shift', caption: 'Try position 0, then the end. Watch the counter.' },
    { t: 'syntax', id: 'insert', title: 'A place, then a value' },
    {
      t: 'recipe',
      title: 'How to insert or remove, and why each step is there',
      steps: [
        ['Write the place as an iterator: `v.begin() + 1`.', '`insert` and `erase` want a place, not a number.'],
        ['Insert with `v.insert(place, x)`.', 'All items from that place on shift back, then x is written.'],
        ['Remove with `v.erase(place)`.', 'The items behind shift forward, so no gap is left.'],
        ['Ask for places again afterwards.', 'Old iterators may point to another item, or to nothing.'],
      ],
    },
    {
      t: 'lab',
      id: 'insert-erase',
      title: 'One in, one out',
      ask: {
        q: 'v is 10 20 30. What is printed after the insert and the erase?',
        options: ['99 20 30', '10 99 30', '99 10 20 30'],
        miss: ['', 'That overwrites the 20. insert makes room, and nothing is lost.', 'Do not forget the erase: the first item goes.'],
        answer: 0,
        why: 'The insert gives 10 99 20 30. The erase takes away the first item, 10.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put 99 into the second place, then remove the first item.',
      lab: 'insert-erase',
      rows: [
        { do: 'Three items to begin with.', now: { v: '10 20 30' } },
        { do: 'The place `v.begin() + 1` is where the 20 stands.' },
        { do: '30 shifts back, then 20. Now there is a gap, and 99 goes in.', now: { v: '10 99 20 30' } },
        { do: 'Erase the first: 99, 20 and 30 shift forward by one.', now: { v: '99 20 30' } },
        { do: 'Print what is left.', out: '99 20 30' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Page 3 of 200',
          ask: 'You put a new sheet in as page 3 of a bound report with 200 pages. How many page numbers change?',
          work: ['Pages 1 and 2 stay as they are.', 'The old page 3 becomes 4, and so on up to page 200.', 'That is all pages from 3 to 200: 200 − 2 = 198.'],
          answer: '198. Put it in at the end, and none change.',
        },
        {
          title: 'Without keeping the order',
          ask: 'Six raffle tickets lie in a row. You take out number 2, and the order doesn’t matter. What is the cheapest way?',
          work: ['Closing the gap in order would shift the 4 tickets behind it.', 'But nobody needs the order here.', 'So take the last ticket, put it into the gap, and shorten the row by one.'],
          answer: 'Put the last one into the gap: one move, not four.',
        },
        {
          title: 'Insert at the end',
          ask: 'The vector has 3 items, and the new one goes to position 3. How many items shift?',
          algo: 'pl-cpp-seq-shift',
          input: { a: '10 20 30', k: '3' },
          answer: 'None. Nobody is behind that place, so it costs the same as a push_back.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Short lists', 'With a few dozen items, a shift is over before you notice.'],
        ['Lists that stay sorted', 'Put each new item in its place now and then, and read often.'],
      ],
      avoid: [
        'You do it for every item of a long list. Then n inserts cost about n² moves. Sort once at the end.',
        'The order does not matter. Put the last item into the gap and call `pop_back`: one move.',
      ],
    },
    { t: 'breakit', id: 'insert-index', title: '99 in second place', say: 'It should print 10 99 20 30.' },
    {
      t: 'recap',
      mistakes: [
        ['Erasing by position in a loop that counts up.', 'The item behind each erased one is skipped.', 'Don’t count up after an erase, or use `std::erase_if`.'],
        ['Calling `erase` on `v.end()`.', 'Anything may happen: there is no item at that place.', 'Compare with `v.end()` before you erase.'],
      ],
      points: [
        '`insert` and `erase` shift everything behind the place.',
        'Near the end that is cheap, at the front it is dear.',
        'Both want an iterator: `v.begin() + i`.',
      ],
    },
    { t: 'arrange', id: 'rotate', title: 'Last to the front', goal: 'Move the last item to the front: 1 2 3 4 becomes 4 1 2 3.' },
    {
      t: 'make',
      id: 'sorted-insert',
      title: 'Into its place',
      task: 'The program has read `x` and a vector `v` that is **already sorted**. Put `x` where it belongs, so that `v` stays sorted.',
      tests: [
        { input: '25\n10 20 30 40\n', output: '10 20 25 30 40 \n' },
        { input: '5\n10 20\n', output: '5 10 20 \n' },
        { input: '99\n10 20\n', output: '10 20 99 \n' },
        { input: '7\n\n', output: '7 \n' },
      ],
      slips: [
        { id: 'at-end', out: ['10 20 30 40 25 \n', '10 20 5 \n', '10 20 99 \n', '7 \n'], say: 'x is always at the end. Look for its place first, then insert there.' },
        { id: 'after', out: ['10 20 30 25 40 \n', '10 5 20 \n', '10 20 99 \n', '7 \n'], say: 'x lands one place too late. insert puts it **before** the place you give, so no + 1.' },
      ],
      hints: ['Walk with an iterator until you meet an item that is not smaller than x.', '`auto it = v.begin(); while (it != v.end() && *it < x) ++it;`', 'Then `v.insert(it, x);`. It also works when it is at end.'],
    },
    { t: 'check', ids: ['seq-mid-moves', 'seq-mid-erase', 'seq-mid-front'] },
    {
      t: 'deeper',
      title: 'Removing without the shift',
      blocks: [
        {
          t: 'lab',
          id: 'swap-pop',
          title: 'When the order does not matter',
          ask: { q: 'It removes the item at position 1 without a shift. What is left of 10 20 30 40?', options: ['10 30 40', '10 40 30', '40 10 30'], answer: 1, miss: ['That is what erase leaves, and it costs a shift.', '', 'The 40 goes to position 1, not to the front.'], why: 'The last item, 40, takes the empty place. One step instead of many, and the order is lost.' },
        },
      ],
    },
  ],
}

const deque: Page = {
  id: 'deque',
  title: 'deque: two open ends',
  summary: 'Fast at both ends, and d[i] works.',
  blocks: [
    {
      t: 'start',
      title: 'Why there is a container with two open ends',
      scene: 'At a bus stop most people join at the back. Someone with a baby is let in at the front, and nobody should have to step back.',
      before: 'With a vector, you insert at the front, and every item shifts by one.',
      trouble: 'With 100,000 people waiting, one person at the front costs 100,000 moves.',
      idea: 'Keep the items in several **small blocks**. When the front block is full, put another block before it. Nobody moves.',
      like: [
        ['people', 'The line', 'the deque'],
        ['swap', 'People join at both ends', '`push_front`, `push_back`'],
        ['boxes', 'Groups of people, standing apart', 'the **blocks**'],
        ['list', 'A sheet that says where each group stands', 'the **map of blocks**'],
      ],
      but: 'In a line you must count heads to find number 500. A deque works out the block and reads it at once.',
      terms: [
        ['Deque', 'Short for "double-ended queue", said like "deck".'],
        ['Map of blocks', 'A small list inside the deque that says where each block is. It has nothing to do with `std::map`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-story-stop', caption: 'Nobody who is waiting ever takes a step back.' },
    {
      t: 'reason',
      steps: [
        ['Who is the problem at the bus stop?', 'The person let in at the front. In one unbroken line, everybody would have to step back.'],
        ['Why is the back no problem?', 'Because the pavement is free there. Whoever comes last just stands behind.'],
        ['So what do I need at the front?', 'Free space before the first person, just as there is behind the last one.'],
        ['And when that space is used up?', 'Nobody has to move if a new group may start further ahead. The groups needn’t touch each other.'],
        ['How do I still find number 5?', 'I need a sheet with the groups in order. Every full group has the same size, so a small sum says which group.'],
        ['What is a line made of groups?', 'A **deque**: blocks of the same size, and a small list that says where they are.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-deque', caption: 'New blocks are added on either side, so no item ever has to move for them.' },
    { t: 'syntax', id: 'deque', title: 'Two ends, four calls' },
    {
      t: 'recipe',
      title: 'How to use both ends, and why it works',
      steps: [
        ['Add with `push_back` or `push_front`.', 'Each end has room of its own, or gets a new block.'],
        ['Take off with `pop_front` or `pop_back`.', 'Only that end changes, so nothing shifts.'],
        ['Read any item with `d[i]`.', 'A small sum gives the block and the place in it.'],
      ],
    },
    {
      t: 'lab',
      id: 'both-ends',
      title: 'Front and back',
      ask: {
        q: 'What is the final order?',
        options: ['2 1 3', '3 1 2', '1 2 3', '2 3 1'],
        miss: ['push_front puts it at the front, not at the back.', 'push_back puts it at the back, not at the front.', '', 'The 1 went in with push_front.'],
        answer: 2,
        why: 'Follow it: 2, then 2 3, then 1 2 3, then 0 1 2 3. pop_front takes the 0 away again.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Fill a deque from both ends, then take one off the front.',
      lab: 'both-ends',
      rows: [
        { do: '2 and 3 go in at the back.', now: { d: '2 3' } },
        { do: '1 goes in at the front. The 2 and the 3 stay where they are.', now: { d: '1 2 3' } },
        { do: '0 goes in before it.', now: { d: '0 1 2 3' } },
        { do: 'The front item is taken off, and that is the 0.', now: { d: '1 2 3' } },
        { do: 'Print the rest.', out: '1 2 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The last three calls',
          ask: 'A phone shows only the last 3 numbers: A, B, C. Then D calls. What happens at the two ends?',
          work: ['Newest first, the list is C, B, A.', 'D goes in at the front: D, C, B, A. That is one too many.', 'The one at the back, A, is taken off.'],
          answer: 'D goes in at one end, A drops out at the other. B and C don’t move.',
        },
        {
          title: 'A word that reads the same both ways',
          ask: 'Is "level" the same from both sides? Use a deque of its letters.',
          work: ['First l and last l: equal. Take both off.', 'First e and last e: equal. Take both off.', 'One letter is left, the v. There is nothing to compare it with.'],
          answer: 'Yes. Each round takes one letter off each end, and nothing shifts.',
        },
        {
          title: 'The very first item',
          ask: 'The animation read d[4]. How does the deque find d[0]?',
          algo: 'pl-cpp-seq-deque',
          input: { i: '0' },
          answer: 'In the first block, wherever that one begins. The first item need not stand at the start of its block.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside the library', '`std::stack` and `std::queue` keep their items in a deque unless you choose otherwise.'],
        ['The last few of many', 'Add at the back, drop at the front: the last ten readings, the last three words.'],
        ['Work from both sides', 'Compare the first and the last letter, take both off, go on.'],
      ],
      avoid: [
        'You only add at the back. A vector is simpler and faster to go through.',
        'You hand the items to code that wants one block of memory. A deque has several.',
      ],
    },
    { t: 'breakit', id: 'vector-front', title: '5 goes first', say: 'It should print 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `pop_front` on an empty deque.', 'Undefined behaviour: it may crash much later.', 'Ask `d.empty()` first.'],
        ['Expecting `pop_front` to hand you the item.', 'It does not compile: it gives back nothing.', 'Read `d.front()` first, then pop.'],
      ],
      points: [
        'A deque grows at both ends without moving an item.',
        'Its items live in several blocks.',
        '`d[i]` works, a little slower than in a vector.',
      ],
    },
    {
      t: 'make',
      id: 'last-k',
      title: 'Only the last few',
      task: 'Read `k`, then some numbers. Never keep more than **the last k** of them. Print them at the end, with a space after each.',
      tests: [
        { input: '3\n1 2 3 4 5\n', output: '3 4 5 \n' },
        { input: '2\n9\n', output: '9 \n' },
        { input: '1\n4 7 2\n', output: '2 \n' },
      ],
      slips: [
        { id: 'first-k', out: ['1 2 3 \n', '9 \n', '4 \n'], say: 'You kept the first k. The old ones have to leave: `pop_front`.' },
        { id: 'one-less', out: ['4 5 \n', '9 \n', '\n'], say: 'One too few are kept. Remove only when there are **more** than k.' },
      ],
      hints: ['New numbers come in at the back. Old ones have to leave at the front.', 'After each push_back, look at the size.', '`if (d.size() > k) d.pop_front();`'],
    },
    { t: 'check', ids: ['seq-deq-ends', 'seq-deq-block', 'seq-deq-pick'] },
  ],
}

const listPage: Page = {
  id: 'list',
  title: 'list: boxes and arrows',
  summary: 'Nothing moves, but you have to walk.',
  blocks: [
    {
      t: 'start',
      title: 'Why each item can say who comes next',
      scene: 'In a treasure hunt every note tells you where the next one hides. To add a stop, you change one note and write one new one.',
      before: 'In a vector, the order is the place in memory. To put something in between, others must shift.',
      trouble: 'With large items or long lists, all that moving is wasted: only one item is new.',
      idea: 'Let every item stand anywhere, and give it **arrows** to its neighbours. To insert, change the arrows.',
      like: [
        ['note', 'A note with a hint', 'a **node**: item and arrows'],
        ['route', '"The next one is under the bridge"', 'the pointer to the next node'],
        ['plus', 'One more stop', '`insert`'],
      ],
      but: 'Hints lead one way. A `std::list` also has arrows back, so you can walk in both directions.',
      terms: [
        ['Node', 'One box of a list: the item, and pointers to the box before and the box after.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-story-hunt', caption: 'Only one old note is changed, wherever the new stop goes.' },
    {
      t: 'reason',
      steps: [
        ['Why do places in a vector have to shift?', 'Because "comes next" means "stands right beside". For a new neighbour, somebody has to make room.'],
        ['Does "next" have to mean "beside"?', 'No. In the treasure hunt the next note can be anywhere. The note before it says where.'],
        ['What do I change for a new stop?', 'The note before it now names the new place, and the new note names the old one. The rest never hears of it.'],
        ['What do I lose?', 'I can’t go straight to stop 7. Only stop 6 knows where it is, so I walk from the start.'],
        ['When is that a good trade?', 'When I am at the place already, or when places must stay good while others come and go.'],
        ['What is it called?', 'A **linked list**. Each item with its arrows is a **node**, and `std::list` has arrows in both directions.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-list', caption: 'The insert touches the neighbours only. The walk before it is the slow part.' },
    { t: 'syntax', id: 'list', title: 'Insert before a place' },
    {
      t: 'recipe',
      title: 'How to insert between two items, and why nothing moves',
      steps: [
        ['Walk to the place: `++it`, as often as needed.', 'A list has no numbers, so there is no jump.'],
        ['Call `l.insert(it, x)`.', 'A new node is made, and x stands before `it`.'],
        ['Let the list set the arrows.', 'Two neighbours now point to the new node. No other node is touched.'],
        ['To move nodes over from another list, use `splice`.', 'It changes only arrows, so nothing is copied.'],
      ],
    },
    {
      t: 'lab',
      id: 'splice',
      title: 'Hand over the boxes',
      ask: {
        q: 'splice puts the boxes of b into a. What does it print?',
        options: ['1 8 9 2, and b has 2', '1 8 9 2, and b has 0', '1 2 8 9, and b has 0'],
        miss: ['Nothing is copied: the boxes leave b.', '', 'The boxes go in at the place you name, not in sorted order.'],
        answer: 1,
        why: 'No item is copied. The boxes change owner, so b is empty afterwards.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Hang the whole list b between two items of a.',
      lab: 'splice',
      rows: [
        { do: 'Two lists, each with two nodes.', now: { a: '1 2', b: '8 9' } },
        { do: '`std::next(a.begin())` is the place of the 2.' },
        { do: 'splice sets the arrows: 1 to 8, and 9 to 2. No item is copied.', now: { a: '1 8 9 2' } },
        { do: 'Walk through a and print it.', out: '1 8 9 2' },
        { do: 'The nodes belong to a now, so b is empty.', out: 'b has 0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Taking a carriage out',
          ask: 'A train has carriages A, B, C, D. C is taken out. What has to be changed, and what not?',
          work: ['C is coupled to B and to D. Undo both couplings.', 'Couple B to D.', 'A was not touched. In a list with a million items it would be the same.'],
          answer: 'Two couplings, and no carriage moves up a number. In a list that is `erase`.',
        },
        {
          title: 'Used most recently',
          ask: 'A menu shows the files A, B, C, D. You open C. How does it get to the front?',
          work: ['Take the node of C out: B now points to D.', 'Put it before A.', 'The node itself, with the name in it, stayed where it was in memory.'],
          answer: 'With one `splice`: C, A, B, D. The arrows change, and no name is copied.',
        },
        {
          title: 'An empty start',
          ask: 'The list has a single item, 10. Insert 30. Whose arrows change?',
          algo: 'pl-cpp-seq-list',
          input: { a: '10', x: '30' },
          answer: 'Only those around the new node. One neighbour or a thousand: the work is the same.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Items that change places often', '"Used most recently" goes to the front: one splice, no copy.'],
        ['Places that must stay good', 'An iterator to a list item is valid until that item is removed.'],
        ['Inside an operating system', 'The Linux kernel comes with linked lists of its own for its records.'],
      ],
      avoid: [
        'You go through all items or jump to one. A vector is far quicker, as its items stand side by side.',
        'The items are small, like numbers. The arrows then take more room than the items.',
      ],
    },
    { t: 'breakit', id: 'list-index', title: 'The second item', say: 'It should print 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking an insert in the middle is always quick.', 'The program is slow: walking to the place takes n steps.', 'Keep an iterator to the place, or take a vector.'],
        ['Comparing two places with `<`.', 'It does not compile.', 'Compare with `!=`, and only with places of the same list.'],
      ],
      points: [
        'Every item has a node of its own and never moves.',
        'Inserting changes a few arrows. Finding the place costs the time.',
        'No `l[i]`: walk, or choose another container.',
      ],
    },
    {
      t: 'make',
      id: 'pads',
      title: 'A mark after each negative',
      task: 'The program has read a list. Put a **0 after every negative** number. The program prints the list.',
      tests: [
        { input: '4 -2 7 -5\n', output: '4 -2 0 7 -5 0 \n' },
        { input: '1 2\n', output: '1 2 \n' },
        { input: '-1 -1\n', output: '-1 0 -1 0 \n' },
      ],
      slips: [
        { id: 'before', out: ['4 0 -2 7 0 -5 \n', '1 2 \n', '0 -1 0 -1 \n'], say: 'The 0 is in front of the negative. insert puts it before the place you give, so give the next one.' },
        { id: 'every', out: ['4 0 -2 0 7 0 -5 0 \n', '1 0 2 0 \n', '-1 0 -1 0 \n'], say: 'Every number got a 0. Only the ones below 0 should.' },
      ],
      hints: ['Walk with an iterator: `for (auto it = xs.begin(); it != xs.end(); ++it)`.', 'insert puts the item **before** a place. After it means before the next one: `std::next(it)`.', '`if (*it < 0) xs.insert(std::next(it), 0);`. The loop then sees the 0 and steps on.'],
    },
    { t: 'check', ids: ['seq-list-read', 'seq-list-stays', 'seq-list-memory'] },
  ],
}

const choose: Page = {
  id: 'choose',
  title: 'Which one?',
  summary: 'Start with vector. Leave it for a reason.',
  blocks: [
    {
      t: 'start',
      title: 'Why there are four and not one',
      scene: 'Two people pack for a trip. One needs a bag to reach into all day, the other a case that never opens. No single bag suits both.',
      before: 'Without knowing the costs, you take the container you know best, for everything.',
      trouble: 'It works with ten items. With 100,000, the wrong one can need thousands of times as many steps.',
      idea: 'Ask what you do **most often**. Then take the container that does this cheaply.',
      like: [
        ['bag', 'Reach in all day', 'many reads at any position'],
        ['swap', 'Things go in at both sides', 'adding at the front and at the back'],
        ['lock', 'Packed once, size fixed', '`std::array`'],
      ],
      but: 'A bag is chosen once. A container can be exchanged later, often by changing one line.',
      terms: [
        ['Constant time', 'It takes the same few steps, however many items there are.'],
        ['Linear time', 'The steps grow with the items: ten times the items, ten times the steps.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-story-pack', caption: 'Change how often you reach in. The best bag changes with it.' },
    {
      t: 'reason',
      steps: [
        ['Can I ask which bag is the best?', 'Not without the trip. The case is best for the flight and worst for the day in town.'],
        ['So what do I have to look at first?', 'What I do most often: reach in all day, or pack once and leave it shut.'],
        ['How do I compare two of them?', 'Count the steps of that one job, for each of them. Then the numbers decide, and not the habit.'],
        ['What if two jobs matter?', 'Multiply: how often I do it, times what it costs. A dear job that hardly ever comes does no harm.'],
        ['And if I don’t know yet?', 'Take the one that is good at most things, and leave the change for later. With containers it is often one line.'],
        ['Which one is that in C++?', '**`std::vector`**. The other three each have one job at which they beat it.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-seq-cost', caption: 'Small numbers win. Change the size and see which cells grow.' },
    { t: 'syntax', id: 'array', title: 'array: when the size never changes' },
    {
      t: 'recipe',
      title: 'How to choose, and why in this order',
      steps: [
        ['Start with `std::vector`.', 'It suits most programs, and its items stand side by side.'],
        ['Is the size fixed and known? Take `std::array`.', 'It keeps the items inside itself, with no extra block.'],
        ['Do you add or remove at the front all the time? Take `std::deque`.', 'A vector would shift everything each time.'],
        ['Must places stay good while others come and go? Take `std::list`.', 'Its nodes never move.'],
        ['Then measure.', 'Side by side in memory often beats fewer steps.'],
      ],
    },
    {
      t: 'lab',
      id: 'array-copy',
      title: 'b = a',
      ask: {
        q: 'b is made from a, then b[0] changes. What is a[0]?',
        options: ['9', '1', 'It does not compile'],
        miss: ['That would be so if b were another name for a. It is a copy.', '', 'That is a plain C array. `std::array` can be assigned.'],
        answer: 1,
        why: 'A std::array is a value. b = a copies all the items, unlike a plain C array, which cannot be assigned at all.',
      },
    },
    {
      t: 'worked',
      title: 'Count the steps for another size',
      goal: 'The same four jobs, now with 50 items.',
      algo: 'pl-cpp-seq-cost',
      input: { n: '50' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A playlist',
          ask: 'You often move songs up or down by hand, and there are 40 of them. List or vector?',
          work: ['Moving a song in a list changes a few arrows, but you walk to it first.', 'In a vector, at most 39 songs shift.', '39 small moves take less than a millionth of a second.'],
          answer: 'A vector. With 40 songs, nobody will ever notice the shifting.',
        },
        {
          title: 'The seven days',
          ask: 'A program keeps the hours worked on each weekday. Which container?',
          work: ['How many are there? Always 7.', 'What do you do most? Read and add to one day by its number.', 'Nothing is ever put in or taken out.'],
          answer: '`std::array<double, 7>`. The size is part of the type, and it needs no extra block.',
        },
        {
          title: 'Ten items only',
          ask: 'The table counted steps for 1000 items. How large are the differences with 10?',
          algo: 'pl-cpp-seq-cost',
          input: { n: '10' },
          answer: 'A few steps. With small numbers the choice hardly matters, so take the vector.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Marks, prices, names', 'A vector. You read much more often than you insert.'],
        ['The twelve months, a chess board', '`std::array`: the number never changes.'],
        ['Jobs that come at one end and leave at the other', 'A deque.'],
      ],
      avoid: [
        'You look things up by name or by key. None of the four is good at that: the next chapter has maps and sets.',
      ],
    },
    { t: 'breakit', id: 'at', title: 'Add up three', say: 'It should print 6.' },
    {
      t: 'recap',
      mistakes: [
        ['Choosing a list because "inserting is quick".', 'It is slower: the walk to the place is not free.', 'Count the walk too.'],
        ['Asking an empty vector for `front()`.', 'Undefined behaviour: there is no first item.', 'Check `empty()` first.'],
      ],
      points: [
        'Vector first, unless you can say why not.',
        'Array: fixed size. Deque: both ends. List: places that stay.',
        'Think of what you do most often, not of what you could do.',
      ],
    },
    { t: 'arrange', id: 'count-days', title: 'Seven counters', goal: 'Count the days 0 to 6 in a list, then print how often day 2 came.' },
    {
      t: 'make',
      id: 'dice',
      title: 'Dice counts',
      task: 'Read dice throws from 1 to 6. Print six numbers, one on each line: how often each side came up. Use a `std::array`.',
      tests: [
        { input: '3 6 3 1\n', output: '1\n0\n2\n0\n0\n1\n' },
        { input: '\n', output: '0\n0\n0\n0\n0\n0\n' },
        { input: '6 6 6\n', output: '0\n0\n0\n0\n0\n3\n' },
      ],
      slips: [
        { id: 'shifted', out: ['0\n1\n0\n2\n0\n0\n', '0\n0\n0\n0\n0\n0\n', '0\n0\n0\n0\n0\n0\n'], say: 'Everything is one line too low. Side 1 belongs to position 0, so use `d - 1`.' },
        { id: 'seen', out: ['1\n0\n1\n0\n0\n1\n', '0\n0\n0\n0\n0\n0\n', '0\n0\n0\n0\n0\n1\n'], say: 'You noted that a side came up, but not how often. Add 1 each time.' },
      ],
      hints: ['Six counters, all 0 at the start: `std::array<int, 6> count{};`', 'Side 1 belongs to position 0.', '`for (int d; std::cin >> d; ) count[d - 1]++;`, then print each one.'],
    },
    { t: 'check', ids: ['seq-ch-match', 'seq-ch-array', 'seq-ch-cache'] },
    {
      t: 'deeper',
      title: 'Why vector wins more often than the counts say',
      blocks: [
        {
          t: 'md',
          md: `The table counts items. A real machine does not read items, it reads **cache lines** of about 64 bytes. Walking a vector, one trip to memory brings the next 16 ints as well. In a list, each box may be anywhere, so each step can be a trip of its own.

That is why a vector often beats a list even at inserting in the middle: the list has to walk there first.

The C++ Core Guidelines say it in one rule, SL.con.2: prefer \`std::vector\` by default, unless you have a reason to use a different container.

Read more: Stroustrup, *A Tour of C++*, the chapter on containers. Josuttis, *The C++ Standard Library*, chapter 7.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [vector, middle, deque, listPage, choose]
