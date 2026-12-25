import type { Page } from '@/learn/types'

/* heapq and bisect: the shared words. The Python is in in/python.ts. */

const heap: Page = {
  id: 'heap',
  title: 'heapq: smallest in front',
  summary: 'A plain list, kept in just enough order.',
  blocks: [
    {
      t: 'start',
      title: 'Why you don’t have to sort everything',
      scene: 'A hospital desk always needs the most urgent case next. New people keep coming. Sorting the whole pile of cards after each arrival would never end.',
      before: 'Without a heap, you sort the list again after every new item, or search all of it for the smallest.',
      trouble: 'Both look at everything, each time. But you only want one item: the smallest.',
      idea: 'A **heap** keeps just enough order. The smallest is always in front, and the rest is only roughly sorted.',
      like: [
        ['flag', 'The next case, on top', '`heap[0]`'],
        ['plus', 'A new card climbs to its place', '`heappush`'],
        ['hand', 'Take the top card', '`heappop`'],
      ],
      terms: [
        ['Heap', 'A list in which no item is larger than the two below it.'],
        ['Parent', 'The item one level above, when the list is drawn as a tree.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-story-desk', caption: 'Coming in costs one look. Where does the work hide?' },
    {
      t: 'reason',
      steps: [
        ['What does the desk ask for, again and again?', 'The most urgent card. Never the second or the fifth, only the top one.'],
        ['Is sorting everything too much, then?', 'Yes. It puts even the least urgent cards in order, and nobody asks for those.'],
        ['Is no order at all too little?', 'Yes. When the top card is taken, I must look at all the others.'],
        ['Is there something in between?', 'Give every card two below it, and one rule: nobody is more urgent than the one above. Then the top is right by itself.'],
        ['What does a new card do?', 'It starts at the bottom and looks only at the one above. More urgent? They change places. A thousand cards are only ten levels.'],
        ['What is this called?', 'A **heap**. Python keeps it in a plain list, and `heapq` holds the rule.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-push', caption: 'The number under a node is its place in the list.' },
    { t: 'syntax', id: 'heap', title: 'Functions, not methods' },
    {
      t: 'recipe',
      title: 'How to use a heap, and why',
      steps: [
        ['Start with a list, empty or full. For a full one, call `heapify` once.', 'A heap is a plain list, but its order has to be right first.'],
        ['Add with `heappush(heap, x)`, never with `append`.', 'The new item must climb, or the front is no longer the smallest.'],
        ['Take with `heappop(heap)`.', 'It gives the smallest and puts the next one in front.'],
        ['To only look, read `heap[0]`.', 'The front is the only place you can be sure of.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another newcomer, step by step',
      goal: 'Push 1 into the heap 4, 6, 9. Watch how far it climbs.',
      algo: 'pl-py-heap-push',
      input: { a: '4 6 9', x: '1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The three cheapest',
          ask: 'A shop has a million prices, and you want the three lowest. Must you sort them all?',
          work: ['`heapify` puts the list into heap order, in one go through it.', 'Three times `heappop`: the smallest, the next, the next.', 'The other prices never get into order.'],
          answer: 'No. `heapq.nsmallest(3, prices)` does it in one line.',
        },
        {
          title: 'Joining ropes',
          ask: 'Ropes of 2, 3 and 6 metres. Joining two costs their length together. What is the cheapest way to one rope?',
          work: ['Always join the two shortest: a heap gives them.', '2 and 3 cost 5. Put the 5 back.', '5 and 6 cost 11.', '5 + 11 = 16.'],
          answer: '16. Beginning with 3 and 6 would cost 9 + 11 = 20.',
        },
        {
          title: 'A new card that stays at the bottom',
          ask: 'Push 50 into 3, 5 and 7. How many times does it change places?',
          algo: 'pl-py-heap-push',
          input: { a: '3 5 7', x: '50' },
          answer: 'Never. The one above it is smaller, so one look is enough.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['What is due next?', 'The event loop of `asyncio` keeps its waiting timers in a heap, the earliest in front.'],
        ['The best few of many', '`Counter.most_common(k)` uses `heapq.nlargest`, so it need not sort everything.'],
        ['Shortest routes', 'Dijkstra’s method always goes on from the nearest place it hasn’t finished.'],
      ],
      avoid: [
        'You need everything in order, once. `sorted` is simpler.',
        'You look for items in the middle. A heap can’t find them quickly.',
      ],
    },
    { t: 'breakit', id: 'is-sorted', title: 'Prices, cheapest first', say: 'It should print 20 35 50 80.' },
    {
      t: 'recap',
      mistakes: [
        ['Adding with `heap.append(x)`.', 'Later, `heappop` may give a number that isn’t the smallest.', 'Use `heappush`, or `heapify` once after many appends.'],
        ['Writing `heap.heappush(x)`.', '`AttributeError`: a list has no such method.', 'They are functions of the module: `heapq.heappush(heap, x)`.'],
      ],
      points: [
        'The smallest is always `heap[0]`. The rest is not sorted.',
        'Push and pop take about log n steps: 20 for a million items.',
        'For the largest first, push the numbers with a minus sign.',
      ],
    },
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
    {
      t: 'start',
      title: 'When two are equally urgent',
      scene: 'In the waiting room, a red card goes before a yellow one. Two people hold yellow cards. Then the one who came first goes first.',
      before: 'You put just the priority and the task into the heap.',
      trouble: 'When two priorities are equal, Python compares the tasks. Dicts can’t be compared, so the program stops.',
      idea: 'Put a **tuple** into the heap: first how urgent, then a running number, then the thing itself. Tuples are compared from left to right.',
      like: [
        ['flag', 'The colour of the card', 'the **priority**'],
        ['ticket', 'The number drawn at the door', 'the **running number**'],
        ['person', 'The person', 'the **task**, never compared'],
      ],
      terms: [
        ['Tuple', 'A few values in a fixed order, such as `(2, 0, "tea")`.'],
        ['Priority', 'A number that says how urgent something is. Here 1 is the most urgent.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-story-room', caption: 'When does the ticket matter, and when doesn’t it?' },
    {
      t: 'reason',
      steps: [
        ['What decides first?', 'The colour. Red goes before yellow, whoever came first.'],
        ['When is the colour not enough?', 'When two people have the same one. Then “who is next?” has two answers.'],
        ['What would be fair?', 'The one who came first. So I need something that says who came first: a number from the door.'],
        ['Can two people still be equal?', 'No. The number goes up with everyone who comes in, so no two are the same.'],
        ['How do I put both into one comparison?', 'Side by side: `(colour, number, person)`. Python compares such a **tuple** from left to right, and stops at the first difference.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-tasks', caption: '1 is the most urgent.' },
    { t: 'syntax', id: 'tuple', title: 'Three parts, compared in order' },
    {
      t: 'recipe',
      title: 'How to build it, and why',
      steps: [
        ['Start a counter at 0.', 'It will never give the same number twice.'],
        ['Push `(priority, number, task)`.', 'The heap compares the parts in this order.'],
        ['Add 1 to the counter after each push.', 'Whoever came first keeps the smaller number.'],
        ['Pop, and use only the last part.', 'The first two have done their work.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other priorities, step by step',
      goal: 'tea has 3, exam and game have 2, bus has 1. Who comes out when?',
      algo: 'pl-py-heap-tasks',
      input: { p: '3 2 2 1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Homework by date',
          ask: 'Maths is due on day 5, art on day 3, music on day 5. They were written down in this order. What comes first?',
          work: ['The tuples: `(5, 0, "maths")`, `(3, 1, "art")`, `(5, 2, "music")`.', '3 is the smallest day: art.', 'Then two with 5. The numbers decide: 0 before 2.'],
          answer: 'art, maths, music.',
        },
        {
          title: 'The highest first',
          ask: 'In a game the highest score goes first: Asha 40, Om 70. A heap gives the smallest. What now?',
          work: ['Put a minus in front: −40 and −70.', '−70 is smaller than −40, so it comes out first.', 'Take the minus away again.'],
          answer: 'Om with 70. Push `(-score, number, name)`.',
        },
        {
          title: 'All the same',
          ask: 'All four tasks have priority 1. In which order do they come out?',
          algo: 'pl-py-heap-tasks',
          input: { p: '1 1 1 1' },
          answer: 'In the order they came. With equal priorities, it is an ordinary queue.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Running things at a set time', 'Python’s `sched` module keeps its events in a heap, by time and then by priority.'],
        ['Printers and support desks', 'Urgent work first, and in order of arrival within a level.'],
      ],
      avoid: [
        'Everything is equally urgent. Then a deque is a simpler queue.',
        'Priorities change all the time. A heap can’t find an entry in the middle.',
      ],
    },
    { t: 'breakit', id: 'dicts', title: 'Two jobs at once', say: 'It should print the job a.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the running number when tasks are dicts or objects.', 'It works until two priorities are equal, then a `TypeError`.', 'Always put a number between priority and task.'],
        ['Reading priorities from input as text.', '10 comes out before 9.', 'Turn them into numbers with `int`.'],
      ],
      points: [
        'Smaller number means more urgent.',
        'The running number ends every tie: first come, first served.',
        'The task itself is never compared.',
      ],
    },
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
    {
      t: 'start',
      title: 'Finding a page without leafing through',
      scene: 'You look for page 312 in a book. You open it in the middle, see 250, and forget the whole left half. Then you do it again.',
      before: 'You go through the list from the front until you find the place.',
      trouble: 'In a million items that is up to a million looks, for each search.',
      idea: 'In a **sorted** list, one look in the middle rules out half of what is left. `bisect` does this for you.',
      like: [
        ['book', 'The pages in order', 'the **sorted list**'],
        ['eye', 'One look in the middle', 'one comparison'],
        ['scissors', 'The half you forget', 'places never looked at again'],
      ],
      but: 'You stop when you see page 312. bisect goes on until it knows the place where x belongs, found or not.',
      terms: [
        ['Bisect', 'To cut into two halves.'],
        ['Position', 'The place in the list, counted from 0.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-story-book', caption: 'How many chapters are out after one look?' },
    {
      t: 'reason',
      steps: [
        ['What do I know about the pages?', 'They are in order. That is worth a lot, and going from the front makes no use of it.'],
        ['What does one look tell me?', 'If page 250 is before mine, so is every page in front of it. One look says something about many pages.'],
        ['Where should I look, so that it tells me the most?', 'In the middle. Then half is out, whichever way the answer goes.'],
        ['And then?', 'The same with the half that is left. A million places become 500,000, then 250,000. After about 20 looks, one is left.'],
        ['What if my value is not there?', 'I still end at one place: the one where it would belong. That is just as useful.'],
        ['What is this called?', 'Cutting in two: to **bisect**. The module `bisect` gives you the place.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-bisect', caption: 'Each look throws half of the rest away.' },
    { t: 'syntax', id: 'sides', title: 'In front of the equal ones, or behind' },
    {
      t: 'recipe',
      title: 'How to use it, and why',
      steps: [
        ['Make sure the list is sorted.', 'Otherwise the forgotten half may hold the answer.'],
        ['Choose the side: `bisect_left` in front of equal ones, `bisect_right` behind them.', 'It only matters when x is in the list.'],
        ['Read the result as a place, from 0 to `len(a)`.', 'It says where x would go, not whether it is there.'],
        ['To know whether it is there, compare `a[i]` with x.', 'First check that i is still inside the list.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another search, step by step',
      goal: 'Look for 25 in 5, 12, 18, 25, 31. Count the looks.',
      algo: 'pl-py-heap-bisect',
      input: { a: '5 12 18 25 31', x: '25' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The right cylinder',
          ask: 'Gas cylinders come in 2, 5, 10 and 19 kg. You need at least 7 kg. Which one?',
          work: ['The sizes are in order: 2, 5, 10, 19.', 'Where would 7 belong? Behind 5, so at place 2.', 'At place 2 stands 10.'],
          answer: '10 kg. `bisect_left(sizes, 7)` is 2.',
        },
        {
          title: 'How many between?',
          ask: 'The marks in order are 35, 40, 40, 62, 80. How many are from 40 to 70?',
          work: ['`bisect_left(marks, 40)`: one mark is below 40, so 1.', '`bisect_right(marks, 70)`: four marks are up to 70, so 4.', '4 − 1 = 3.'],
          answer: 'Three: 40, 40 and 62. Two short searches, and no counting.',
        },
        {
          title: 'Larger than all',
          ask: 'Look for 90 in 5, 12, 18 and 25. What place comes out?',
          algo: 'pl-py-heap-bisect',
          input: { a: '5 12 18 25', x: '90' },
          answer: '4, behind the last one. There is no `a[4]`, so check before you read it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Finding the change that broke a program', '`git bisect` halves the list of versions in the same way.'],
        ['How many lie between two values?', 'One search for each end, and subtract.'],
        ['The nearest one below', 'The item just in front of the place it finds.'],
      ],
      avoid: [
        'The list isn’t sorted, and you search only once. Then use `in`.',
        'You only ask “is it there?”, many times. A `set` is simpler and faster.',
      ],
    },
    { t: 'breakit', id: 'found', title: 'Is it in the list?', say: 'It should print no: there is no 25.' },
    {
      t: 'recap',
      mistakes: [
        ['Using it on an unsorted list.', 'A wrong place, and no error.', 'Sort first, or don’t use bisect.'],
        ['Reading `a[i]` when x is larger than everything.', '`IndexError`, because i is `len(a)`.', 'Check `i < len(a)` first.'],
      ],
      points: [
        'Each look halves what is left: 20 looks for a million.',
        'The list has to be sorted.',
        'Left gives the place in front of equal ones, right the place behind.',
        'The difference of the two is how many there are.',
      ],
    },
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
    {
      t: 'start',
      title: 'Which drawer does it belong in?',
      scene: 'Letters up to 20 grams cost one price, up to 50 grams another, and so on. The clerk looks at the limits and picks the right line.',
      before: 'You write a chain: `if`, `elif`, `elif`, one line for each range.',
      trouble: 'Every new limit is a new line of code. One `<` in place of `<=`, and a grade is wrong.',
      idea: 'Keep the **limits** in one sorted list and the **answers** in another. The number of limits reached is the place of the answer.',
      like: [
        ['ruler', 'The marks on the scale', 'the list of **limits**'],
        ['list', 'The price next to each range', 'the list of **answers**'],
        ['target', 'Where the weight falls', 'what `bisect` gives'],
      ],
      terms: [
        ['Limit', 'The number at which one range ends and the next one starts.'],
        ['Table', 'Data that takes the place of a row of `if` and `elif`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-story-post', caption: 'Try 20, and then 21. Which column is it?' },
    {
      t: 'reason',
      steps: [
        ['What does the clerk do with the weight?', 'Goes along the limits, and stops at the first one that is not passed.'],
        ['What matters about the limits?', 'Only how many are passed. None, one, two: each number has its own price.'],
        ['So what is the price, as a place?', 'The price at the place “number of limits passed”. Two lists side by side are enough.'],
        ['How many answers do I need for three limits?', 'Four. In front of the first, twice in between, and behind the last.'],
        ['Can I find that number without going along?', 'The limits are in order. So `bisect` tells me **how many** are passed.'],
        ['What about a value exactly on a limit?', '“Up to 20” keeps 20 below: `bisect_left`. “From 40 on” puts 40 above: `bisect_right`, which is `bisect`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-heap-grade', caption: 'Put a mark exactly on a limit and see what happens.' },
    { t: 'syntax', id: 'table', title: 'A table instead of elif' },
    {
      t: 'recipe',
      title: 'How to build such a table, and why',
      steps: [
        ['Write the limits in order.', 'bisect needs them sorted.'],
        ['Write one answer more than there are limits.', 'Below the first limit is a range too.'],
        ['Ask for each limit itself: does it belong to the upper range or the lower?', 'That decides between `bisect_right` and `bisect_left`.'],
        ['Test with a value exactly on a limit.', 'That is where such code goes wrong.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two other marks, step by step',
      goal: 'One mark below every limit, one exactly on a limit: 39 and 75.',
      algo: 'pl-py-heap-grade',
      input: { m: '39 75' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Tickets by age',
          ask: 'Under 6 is free, from 6 on 50 rupees, from 60 on 30. What does a 60-year-old pay?',
          work: ['Limits: 6, 60. Answers: 0, 50, 30.', '“From 60 on” means 60 itself belongs above. So take `bisect`.', '`bisect([6, 60], 60)` is 2.'],
          answer: '30 rupees, the answer at place 2.',
        },
        {
          title: 'Size of a shirt',
          ask: 'Up to 90 cm is S, up to 100 is M, up to 110 is L, more is XL. What is 100 cm?',
          work: ['“Up to” means the limit belongs below: `bisect_left`.', '`bisect_left([90, 100, 110], 100)` is 1.', 'The answers are S, M, L, XL.'],
          answer: 'M. With `bisect` it would have been L.',
        },
        {
          title: 'Exactly on two limits',
          ask: 'The marks are 40 and 90. Which grades do they get?',
          algo: 'pl-py-heap-grade',
          input: { m: '40 90' },
          answer: 'D and A. In this table a limit belongs to the better grade.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Grades from marks', 'The Python documentation of bisect shows this very table.'],
        ['Picking at random, some more often', '`random.choices` adds up the weights and finds the winner’s drawer with bisect.'],
        ['Tax slabs, postage, clothes sizes', 'New rules mean new numbers, and the code stays the same.'],
      ],
      avoid: [
        'There are only two cases. An `if` is easier to read.',
        'The ranges have gaps or overlap. Then write out the tests.',
      ],
    },
    { t: 'breakit', id: 'on-the-line', title: 'Exactly 60', say: 'With 60 you get a C. It should print C.' },
    {
      t: 'recap',
      mistakes: [
        ['As many answers as limits.', '`IndexError` for the highest values.', 'You need one answer more than limits.'],
        ['Changing the limits and forgetting the answers.', 'No error, but wrong grades.', 'Keep both lists next to each other, and test each edge.'],
      ],
      points: [
        'Limits and answers are data. The code is one line.',
        '“From 60 on” needs `bisect_right`, “up to 60” needs `bisect_left`.',
        '`insort` puts a new item in its place, so a list stays sorted.',
      ],
    },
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
