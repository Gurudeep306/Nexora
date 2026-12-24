import type { Page } from '@/learn/types'

/* The collections module: the shared words. The Python is in in/python.ts. */

const ends: Page = {
  id: 'ends',
  title: 'deque: two open ends',
  summary: 'Fast at both ends.',
  blocks: [
    {
      t: 'start',
      title: 'Why a queue needs two open ends',
      scene: 'A ticket counter. People join at the back and leave at the front, all day long. Nobody wants to shuffle forward each time one person leaves.',
      before: 'Without a deque, you keep the people in a list and take the first one out with `pop(0)`.',
      trouble: 'A list leaves no gap at the front, so everyone behind moves up. With a million waiting, one person leaving means a million moves.',
      idea: 'A **deque** is a row that is open at both ends. Working at an end costs the same, however long it is.',
      like: [
        ['people', 'The queue at the counter', 'the **deque**'],
        ['plus', 'Someone joins at the back', '`append(x)`'],
        ['door', 'Someone leaves at the front', '`popleft()`'],
      ],
      terms: [
        ['deque', 'Short for double-ended queue, said “deck”.'],
        ['Module', 'A file of ready-made code. `collections` is one that comes with Python.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-col-front', caption: 'Say it "deck". Count the moves, then think of a million people.' },
    { t: 'syntax', id: 'deque', title: 'Left and right' },
    {
      t: 'recipe',
      title: 'How to run a queue, and why each step is there',
      steps: [
        ['Import `deque` from `collections`.', 'It comes with Python, but a program has to ask for it.'],
        ['Make one deque before the loop starts.', 'It must last from one person to the next.'],
        ['Put new ones in with `append`.', 'The right end is the back of the queue.'],
        ['Check that someone is there, then call `popleft`.', 'On an empty deque, `popleft` stops the program with an error.'],
      ],
    },
    {
      t: 'lab',
      id: 'both-ends',
      title: 'In and out',
      ask: {
        q: 'What is printed?',
        options: ['deque([0, 1, 2])', 'deque([1, 2, 3])', 'deque([0, 1, 2, 3])'],
        miss: ['', 'pop takes from the right, and appendleft puts 0 in front.', 'pop took the 3 away.'],
        answer: 0,
        why: 'appendleft puts 0 in front, and pop takes the last one, 3.',
      },
    },
    {
      t: 'worked',
      title: 'A shorter queue, step by step',
      goal: 'Three people wait. Count what moves in the list, then in the deque.',
      algo: 'pl-py-col-front',
      input: { a: '2 8 4' },
    },
    {
      t: 'use',
      good: [
        ['Handing work from one part of a program to another', 'Python’s own `queue.Queue` and `asyncio.Queue` keep their items in a deque.'],
        ['Searching level by level', 'Take the oldest place out at the front, put its neighbours in at the back.'],
      ],
      avoid: [
        'You often need an item from the middle. `d[i]` is slow there; use a list.',
        'You only add and take at the end. A list does that just as fast.',
      ],
    },
    { t: 'breakit', id: 'wrong-end', title: 'First come, first served', say: 'It should serve asha first.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `popleft()` when nobody is waiting.', '`IndexError: pop from an empty deque`', 'Ask `if queue:` first. An empty deque counts as false.'],
        ['Putting several in front with `extendleft([1, 2, 3])`.', 'They stand there as 3, 2, 1.', 'Each one goes in front of the one before. Reverse the list first.'],
      ],
      points: [
        '`append` and `pop` work at the right end, `appendleft` and `popleft` at the left.',
        'In at the back, out at the front: that is a queue.',
        'At both ends the cost stays the same. In the middle it grows.',
      ],
    },
    { t: 'arrange', id: 'counter', title: 'A ticket counter', goal: 'Asha and Ravi wait. Meena may go to the front, one is served, and we see who is left.' },
    {
      t: 'make',
      id: 'queue',
      title: 'The queue at the counter',
      task: 'Each line is `join NAME`, `vip NAME` (goes to the very front) or `serve`. For each serve, print who leaves the front, or `nobody`.',
      tests: [
        { input: 'join asha\njoin ravi\nserve\nvip meena\nserve\nserve\n', output: 'asha\nmeena\nravi\n' },
        { input: 'serve\njoin kabir\nserve\n', output: 'nobody\nkabir\n' },
        { input: 'join a\nvip b\nvip c\nserve\nserve\nserve\nserve\n', output: 'c\nb\na\nnobody\n' },
      ],
      hints: ['join is `append`, vip is `appendleft`.', 'serve is `popleft`, but only if someone is there.', 'An empty deque counts as false: `queue.popleft() if queue else "nobody"`.'],
      slips: [
        { id: 'last-first', out: ['ravi\nasha\nmeena\n', 'nobody\nkabir\n', 'a\nb\nc\nnobody\n'], say: 'The one who came last leaves first. That is a stack. Which method takes from the front?' },
        { id: 'vip-behind', out: ['asha\nravi\nmeena\n', 'nobody\nkabir\n', 'a\nb\nc\nnobody\n'], say: 'The VIPs stand at the end like everybody else. They go to the left end.' },
      ],
    },
    { t: 'check', ids: ['col-en-cost', 'col-en-index', 'col-en-which'] },
    {
      t: 'deeper',
      title: 'Why it is fast, and what it costs',
      blocks: [
        {
          t: 'md',
          md: `A list is one row in memory that starts at a fixed place. Taking the first item means moving all the others: $n - 1$ moves. Emptying a list of $n$ items this way takes about $n^2/2$ moves.

A deque is a chain of small blocks, 64 places each in today's CPython. Both ends keep their position, so adding and taking there costs the same however long it is. The price: \`d[i]\` in the **middle** has to walk along the blocks.

Both ends are safe to use from several threads: \`append\` and \`popleft\` each happen as one step.

Read more: [collections.deque](https://docs.python.org/3/library/collections.html#collections.deque). Ramalho, *Fluent Python*, chapter 2. Beazley and Jones, *Python Cookbook*, recipe 1.3.`,
        },
      ],
    },
  ],
}

const window: Page = {
  id: 'window',
  title: 'maxlen: only the last few',
  summary: 'A deque that forgets the oldest by itself.',
  blocks: [
    {
      t: 'start',
      title: 'When only the last few matter',
      scene: 'A thermometer reports every minute. The wall display shows only the last three readings. When a new one comes, the oldest has to go.',
      before: 'You append each new item to a list, and delete the first one when the list gets too long.',
      trouble: 'Two lines to keep in step. Forget the second, and the list grows until the program ends.',
      idea: 'Give the deque a **largest size**. When it is full and a new item comes in, the oldest falls out by itself.',
      like: [
        ['thermometer', 'A new reading', '`append(x)`'],
        ['grid', 'Three places on the display', '`maxlen=3`'],
        ['bin', 'The oldest one disappears', 'done by the deque'],
      ],
      terms: [
        ['Window', 'The last few items of a long row, moving along with it.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-col-window', caption: 'Nobody ever writes "remove the oldest".' },
    { t: 'syntax', id: 'maxlen', title: 'A fixed number of places' },
    {
      t: 'recipe',
      title: 'How to keep a window, and why',
      steps: [
        ['Decide how many items to keep, and write `deque(maxlen=k)`.', 'The size is part of the deque, so no line can forget to check it.'],
        ['Append every new item, without an `if`.', 'When all places are taken, the item at the other end leaves.'],
        ['Look at the whole window after each append.', 'At the start it holds fewer than k items, and that is fine.'],
      ],
    },
    {
      t: 'lab',
      id: 'rotate',
      title: 'Round and round',
      ask: {
        q: 'What does rotate(1) do?',
        options: ['deque([2, 3, 4, 1])', 'deque([4, 1, 2, 3])', 'deque([4, 3, 2, 1])'],
        miss: ['That is rotate(-1), to the left.', '', 'That is reverse().'],
        answer: 1,
        why: 'Everyone moves one place to the right, and the last one comes round to the front.',
      },
    },
    {
      t: 'worked',
      title: 'Two places only, step by step',
      goal: 'Keep the last 2 of the readings 5, 1, 7 and 3.',
      algo: 'pl-py-col-window',
      input: { a: '5 1 7 3', k: '2' },
    },
    {
      t: 'use',
      good: [
        ['The end of a long file', 'The Python documentation builds the `tail` command this way: one deque, and it reads the file once.'],
        ['Moving averages', 'The mean of the last few prices or temperatures, renewed with every reading.'],
        ['Recently used', 'The last ten files you opened, with no line that deletes the eleventh.'],
      ],
      avoid: [
        'Nothing may be lost. A full deque drops the oldest without an error.',
        'You need the largest of a very big window again and again. Looking through it each time is slow.',
      ],
    },
    { t: 'breakit', id: 'left-out', title: 'The last three pages', say: 'It should print the last three: c d e.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the size later with `last.maxlen = 5`.', 'An `AttributeError`: it can only be read.', 'Make a new one: `deque(last, maxlen=5)`.'],
        ['Using `appendleft` on a full deque and expecting the left one to go.', 'The item at the right end is gone.', 'A full deque drops from the other end.'],
      ],
      points: [
        '`maxlen` is set once, when the deque is made.',
        'A full deque makes room by itself, at the opposite end.',
        '`list(last)` gives a plain list when you need slices.',
      ],
    },
    {
      t: 'make',
      id: 'average',
      title: 'The last few temperatures',
      task: 'The first number is k. After each reading that follows, print the **largest of the last k** readings.',
      tests: [
        { input: '3\n30 28 27 25 26\n', output: '30\n30\n30\n28\n27\n' },
        { input: '1\n5 2 8\n', output: '5\n2\n8\n' },
        { input: '2\n9 10 1 4\n', output: '9\n10\n10\n4\n' },
      ],
      hints: ['`last = deque(maxlen=k)`', 'Append each reading, then look at the whole window.', '`max(last)` works on a deque as on a list.'],
      slips: [
        { id: 'all-time', out: ['30\n30\n30\n30\n30\n', '5\n5\n8\n', '9\n10\n10\n10\n'], say: 'This is the largest of all so far. Old readings never leave your window.' },
        { id: 'waits', out: ['30\n28\n27\n', '5\n2\n8\n', '10\n10\n4\n'], say: 'The first readings have no answer. Print one even while the window is still filling.' },
        { id: 'as-text', out: ['30\n30\n30\n28\n27\n', '5\n2\n8\n', '9\n9\n10\n4\n'], say: 'The window is right, but 9 counts as larger than 10. Texts are compared letter by letter. Make numbers first.' },
      ],
    },
    { t: 'check', ids: ['col-wi-full', 'col-wi-left', 'col-wi-tail'] },
    {
      t: 'deeper',
      title: 'The last lines of a file',
      blocks: [
        {
          t: 'md',
          md: `\`deque(lines, maxlen=10)\` runs through a file of any size and keeps ten lines in memory. That is what the \`tail\` command prints.

\`max(last)\` looks at all k items each time, which is fine for small windows. For large ones there is a trick with a deque of positions that needs only one look at each reading: the sliding window maximum in the DSA course.

A full deque drops from the **other** end: \`append\` drops on the left, \`appendleft\` on the right.

Read more: [deque recipes](https://docs.python.org/3/library/collections.html#deque-recipes). Beazley and Jones, *Python Cookbook*, recipe 1.3.`,
        },
      ],
    },
  ],
}

const counter: Page = {
  id: 'counter',
  title: 'Counter: count in one go',
  summary: 'A dict that counts, and starts at 0.',
  blocks: [
    {
      t: 'start',
      title: 'When the question is “how many of each?”',
      scene: 'The votes for class captain are in the box. You open them one by one and make a stroke next to each name.',
      before: 'You keep a dict and ask for each item: is it in there already? If not, start at 0.',
      trouble: 'Four lines for a simple count. And for the winner you still have to sort.',
      idea: 'A **Counter** is that sheet of paper: a dict from each thing to how often it came. It makes the strokes for you.',
      like: [
        ['checklist', 'The sheet with the names', 'the **Counter**'],
        ['pencil', 'One more stroke', '+1 for that key'],
        ['trophy', 'Who has the most?', '`most_common(1)`'],
      ],
      but: 'On paper, a name without votes is missing. A Counter answers 0 for it.',
      terms: [
        ['Key', 'What you look something up by, here the name.'],
        ['Count', 'The number stored under that key.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-col-counter', caption: 'The loop from Maps and sets, ready made.' },
    { t: 'syntax', id: 'count', title: 'Count, then ask' },
    {
      t: 'recipe',
      title: 'How to count, and why',
      steps: [
        ['Hand over all the items at once: `Counter(votes)`.', 'It walks through them, so you write no loop and no `if`.'],
        ['For names and words, give it a list.', 'A text is walked letter by letter.'],
        ['Ask with `c[name]`.', 'A name that never came gives 0 and no error.'],
        ['For the winners, use `most_common(k)`.', 'You get pairs, the largest count first.'],
      ],
    },
    {
      t: 'lab',
      id: 'missing',
      title: 'Never seen',
      ask: {
        q: 'There is no z in the word. What is printed?',
        options: ['KeyError', '0 False', '0 True'],
        miss: ['A plain dict would do that.', '', 'Asking does not add the key.'],
        answer: 1,
        why: 'A missing item counts 0, and looking does not put it in.',
      },
    },
    {
      t: 'worked',
      title: 'Another word, step by step',
      goal: 'Count the letters of noon.',
      algo: 'pl-py-col-counter',
      input: { w: 'noon' },
    },
    {
      t: 'use',
      good: [
        ['The most common value', '`statistics.mode`, which finds it, is built on a Counter.'],
        ['Do two words have the same letters?', 'Compare two Counters with `==`. The order plays no part.'],
        ['What is still missing?', 'Take one Counter away from another.'],
      ],
      avoid: [
        'You only want to know which things came, not how often. A `set` says that.',
        'You add up amounts of money by name. A `defaultdict(int)` says more clearly what happens.',
      ],
    },
    { t: 'breakit', id: 'update', title: 'Votes from a second box', say: 'It should print 3 votes for asha.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting `need - have` to show what is too much.', 'Counts of 0 and below are missing from the result.', '`need.subtract(have)` keeps them, with a minus.'],
        ['Writing `del c["z"]` to set a count to 0, then checking with `in`.', 'The key is gone, though `c["z"]` still answers 0.', '`in` asks for the key. Ask `c["z"] > 0` if you mean the count.'],
      ],
      points: [
        '`Counter(items)` counts in one go.',
        'A missing key counts as 0, and asking doesn’t add it.',
        '`most_common(k)` gives pairs, highest first.',
        'Counters can be added, subtracted and compared.',
      ],
    },
    { t: 'arrange', id: 'top', title: 'The two winners', goal: 'Count the votes and print the two with the most, one per line.' },
    {
      t: 'make',
      id: 'basket',
      title: 'What is still missing?',
      task: 'The first line is a shopping list, the second is what is in the bag. Items may repeat. Print each **missing** item and how many, sorted by name, or `all there`.',
      tests: [
        { input: 'egg egg egg milk rice\negg milk egg\n', output: 'egg 1\nrice 1\n' },
        { input: 'tea milk\nmilk tea sugar\n', output: 'all there\n' },
        { input: 'soap soap\nrice\n', output: 'soap 2\n' },
      ],
      hints: ['Make one Counter for each line.', '`need - have` keeps only what is above 0.', '`sorted(missing.items())` goes through them by name.'],
      slips: [
        { id: 'as-sets', out: ['rice 1\n', 'all there\n', 'soap 2\n'], say: 'One egg in the bag does not make three. Look at how many, not only whether there is one.' },
        { id: 'the-extra', out: ['all there\n', 'sugar 1\n', 'rice 1\n'], say: 'That is what is too much in the bag. Take the bag away from the list, not the list from the bag.' },
      ],
    },
    { t: 'check', ids: ['col-co-minus', 'col-co-most', 'col-co-anagram'] },
    {
      t: 'deeper',
      title: 'Counting with signs',
      blocks: [
        {
          t: 'md',
          md: `\`need - have\` drops every count that is 0 or less. \`need.subtract(have)\` keeps them, so you can see what is too much: \`Counter({'rice': 1, 'sugar': -1})\`.

\`+\` adds two counters, \`&\` takes the smaller count of each item and \`|\` the larger one.

When two items have the same count, \`most_common\` keeps the order in which they were first seen. \`most_common(k)\` uses a heap, so it does not sort everything for a small k. The next chapter shows how.

Read more: [collections.Counter](https://docs.python.org/3/library/collections.html#collections.Counter). Beazley and Jones, *Python Cookbook*, recipe 1.12.`,
        },
      ],
    },
  ],
}

const defaults: Page = {
  id: 'defaults',
  title: 'defaultdict: no first time',
  summary: 'Group, and never ask for the key.',
  blocks: [
    {
      t: 'start',
      title: 'When the first one always needs extra care',
      scene: 'You sort letters into pigeonholes by street. Each time a street comes up for the first time, you must stop and set up a new box.',
      before: 'You write `if key not in groups: groups[key] = []` before each append.',
      trouble: 'It stands in every such loop. Leave it out once, and the first new key stops the program with a `KeyError`.',
      idea: 'A **defaultdict** sets up the box by itself. You tell it once what a new box looks like.',
      like: [
        ['warehouse', 'The wall of boxes', 'the **defaultdict**'],
        ['tag', 'The name of a street', 'the **key**'],
        ['box', 'A new, empty box', 'what `list` makes'],
      ],
      terms: [
        ['Factory', 'The function that makes the first value of a new key.'],
        ['Group', 'All items that share a key, collected in one list.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-col-default', caption: 'You hand over `list`, the function itself, without brackets.' },
    { t: 'syntax', id: 'factory', title: 'What to make for a new key' },
    {
      t: 'recipe',
      title: 'How to group things, and why',
      steps: [
        ['Choose what a new key begins with: `list` to collect, `int` to count from 0.', 'It is called for each new key, so every key gets its own.'],
        ['Hand it over without brackets: `defaultdict(list)`.', 'With brackets you would hand over one finished list.'],
        ['Work out the key of each item, and append to `groups[key]`.', 'The first time and the hundredth time are the same line.'],
        ['To only look, use `in` or `get`.', 'The square brackets would make the key.'],
      ],
    },
    {
      t: 'lab',
      id: 'looking',
      title: 'Only looking',
      ask: {
        q: 'We only look at stock["pen"]. How many keys are there afterwards?',
        options: ['0', '1', 'KeyError'],
        miss: ['The brackets make the missing key. That is their job here.', '', 'A plain dict would do that.'],
        answer: 1,
        why: 'Reading with brackets makes the key. Use `in` or `get` when you only want to look.',
      },
    },
    {
      t: 'worked',
      title: 'Other words, step by step',
      goal: 'Group red, blue, rose and bird by their first letter.',
      algo: 'pl-py-col-default',
      input: { w: 'red blue rose bird' },
    },
    {
      t: 'use',
      good: [
        ['Grouping', 'Orders by customer, marks by student, files by ending.'],
        ['Adding up by key', '`defaultdict(int)` starts every total at 0.'],
        ['Inside Python itself', 'The `statistics` module adds up fractions by their denominator in a `defaultdict(int)`.'],
      ],
      avoid: [
        'A missing key is a mistake you want to hear about. A plain dict raises `KeyError`.',
        'You only count. A `Counter` can do that, and knows the highest too.',
      ],
    },
    { t: 'breakit', id: 'called', title: 'Friends of friends', say: 'It should print the list of asha: ravi.' },
    {
      t: 'recap',
      mistakes: [
        ['Checking with `if groups[key]:` whether a key exists.', 'Afterwards it does exist, with an empty list.', 'Ask `if key in groups:`.'],
        ['Using `get` and expecting the default.', '`groups.get("x")` gives `None`.', 'Only square brackets call the factory.'],
      ],
      points: [
        '`defaultdict(list)` makes a new list for each new key.',
        'You hand over the function, without brackets.',
        'Reading with `[ ]` makes a missing key. `in` and `get` don’t.',
      ],
    },
    {
      t: 'make',
      id: 'marks',
      title: 'Marks by student',
      task: 'Each line has a name and a mark. Print each name with the **average** of their marks, one decimal, in order of first appearance.',
      tests: [
        { input: 'asha 80\nravi 70\nasha 90\n', output: 'asha 85.0\nravi 70.0\n' },
        { input: 'zoya 50\nanil 61\nzoya 51\nanil 60\nzoya 52\n', output: 'zoya 51.0\nanil 60.5\n' },
        { input: 'meena 100\n', output: 'meena 100.0\n' },
      ],
      hints: ['`marks = defaultdict(list)`, then append each mark as a number.', 'Go through `marks.items()`: each value is a list.', '`sum(m) / len(m)`, printed with `:.1f`.'],
      slips: [
        { id: 'last-mark', out: ['asha 90.0\nravi 70.0\n', 'zoya 52.0\nanil 60.0\n', 'meena 100.0\n'], say: 'Only the last mark of each name is left. Collect them; do not overwrite.' },
        { id: 'by-name', out: ['asha 85.0\nravi 70.0\n', 'anil 60.5\nzoya 51.0\n', 'meena 100.0\n'], say: 'You sorted by name. A dict already keeps the order in which the keys came.' },
      ],
    },
    { t: 'check', ids: ['col-de-factory', 'col-de-get', 'col-de-choose'] },
    {
      t: 'deeper',
      title: 'Three ways to the same dict',
      blocks: [
        {
          t: 'md',
          md: `\`d.setdefault(key, []).append(x)\` does the same with a plain dict. It builds an empty list each time, even if the key is there. Good for one line, clumsy for many.

A defaultdict stays one. Before you hand it to other code, \`dict(groups)\` turns it into a plain dict that raises \`KeyError\` again.

The module has two more: \`namedtuple\`, a tuple whose places have names, and \`ChainMap\`, several dicts searched one after the other. For records, *Properties and dataclasses* shows the modern way.

Read more: [collections.defaultdict](https://docs.python.org/3/library/collections.html#collections.defaultdict). Ramalho, *Fluent Python*, chapter 3. Slatkin, *Effective Python*, on defaultdict and setdefault.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [ends, window, counter, defaults]
