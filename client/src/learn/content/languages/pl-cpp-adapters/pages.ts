import type { Page } from '@/learn/types'

/* stack, queue and priority_queue: the shared words. The C++ is in in/cpp.ts. */

const stack: Page = {
  id: 'stack',
  title: 'stack: last in, first out',
  summary: 'One end only: you see the top.',
  blocks: [
    {
      t: 'start',
      title: 'Why only the top may be touched',
      scene: 'Plates stand in a pile. The next one goes on top, and you also take from the top. Pull one from below, and the pile falls over.',
      before: 'With a vector, any part of the program may read or change any item.',
      trouble: 'For some jobs only the last item counts. One wrong index, and the order is lost without a sound.',
      idea: 'Close every way in **but one**. What went in last comes out first, always.',
      like: [
        ['layers', 'The pile of plates', 'the **stack**'],
        ['plus', 'Put one on top', '`push`'],
        ['eye', 'See the top one', '`top`'],
        ['minus', 'Take the top one off', '`pop`'],
      ],
      but: 'You can see how high a pile is and count the plates. A stack tells its size, but shows only the top.',
      terms: [
        ['Last in, first out', 'The item that came last leaves first.'],
        ['Adapter', 'A thin cover over another container that shows only a few of its calls.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-story-plates', caption: 'Whatever you put on last is what you get first. Try one plate.' },
    {
      t: 'reason',
      steps: [
        ['Which plate can I take without trouble?', 'Only the top one. Everything below carries something.'],
        ['Which plate is that?', 'The one that was put there last. So the pile remembers the order of coming, just backwards.'],
        ['When is "backwards" what I want?', 'When I have to finish the newest thing before I may go on with the older one: the last bracket, the last change, the last call.'],
        ['What could go wrong if I may take from anywhere?', 'I take one from the middle by mistake, and the order is gone. Nothing would tell me.'],
        ['So what do I allow?', 'Put on top, look at the top, take the top off. And a question: is there anything left?'],
        ['What is that called?', 'A **stack**. It isn’t a new way of keeping items, only a cover over one, with a single way in and out.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-stack', caption: 'Try `([)]`: each kind is balanced, and it is still wrong.' },
    { t: 'syntax', id: 'stack', title: 'Four calls, and that is all' },
    {
      t: 'recipe',
      title: 'How to use a stack, and why each step is there',
      steps: [
        ['Put items in with `s.push(x)`.', 'The newest is always the one on top.'],
        ['Ask `s.empty()` before you look.', 'An empty stack has no top. Reading it is undefined behaviour.'],
        ['Look with `s.top()`.', 'It shows the item and leaves it there.'],
        ['Take it off with `s.pop()`.', 'It only removes, so look first if you still need the item.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put the letters of "stop" in, then take all out.',
      lab: 'reverse',
      rows: [
        { do: 's, t, o and p go in, one by one. p came last, so it is on top.' },
        { do: 'p comes off first. Below it is the o.' },
        { do: 'Then o, then t.' },
        { do: 's was the first in, so it is the last out. The stack is empty.' },
        { do: 'The loop asks empty, gets a yes and ends. The line reads:', out: 'pots' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Steps back in a browser',
          ask: 'You open the pages A, B and C, then press Back twice. Where are you?',
          work: ['A, B and C lie on the stack, with C on top.', 'Back: C is taken off, and B is on top.', 'Back again: B is taken off.'],
          answer: 'On page A. Each press takes the newest page off.',
        },
        {
          title: 'Can it come out like this?',
          ask: '1, 2, 3 go in in this order, with pops in between. Can they come out as 2, 3, 1? As 3, 1, 2?',
          work: ['For 2, 3, 1: push 1, push 2, pop 2. Push 3, pop 3. Pop 1.', 'For 3, 1, 2: to get 3 first, all three must be in.', 'Then 2 is on top of 1, so 1 can’t come out before it.'],
          answer: '2, 3, 1 yes; 3, 1, 2 no. The 1 is always below the 2.',
        },
        {
          title: 'Never closed',
          ask: 'The text is `([`. No bracket is wrong so far. What does the animation say at the end?',
          algo: 'pl-cpp-ada-stack',
          input: { s: '([' },
          answer: 'Not balanced. Both are still on the stack, waiting for a partner that never came.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'Every change goes on the stack. Undo takes back the last one.'],
        ['Function calls', 'The computer keeps its open calls on a stack: the last one called returns first.'],
        ['Brackets', 'A compiler must check that the bracket opened last is closed first.'],
      ],
      avoid: [
        'You need an item further down, or want to walk through all. Use a vector: it has `back` and `pop_back` too.',
        'The first to come should be first to go. That is a queue, on the next page.',
      ],
    },
    { t: 'breakit', id: 'pop-value', title: 'Take the top one', say: 'It should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `top()` on an empty stack.', 'Undefined behaviour: a crash, or a value out of nowhere.', 'Ask `empty()` first.'],
        ['Forgetting `pop()` in the loop.', 'It never ends: the same item stays on top.', 'Each round: `top`, then `pop`.'],
      ],
      points: [
        'Last in, first out.',
        '`top` looks, `pop` removes.',
        'A stack is a container with all doors shut but one.',
      ],
    },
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
  summary: 'In at the back, out at the front.',
  blocks: [
    {
      t: 'start',
      title: 'Why the order of coming matters',
      scene: 'At a ticket counter, whoever came first is served first. New people join at the back. Nobody jumps the line, and nobody is forgotten.',
      before: 'With a stack, the last to come would be served first.',
      trouble: 'On a busy day the first one waits for ever.',
      idea: 'Put in at one end and take out at the **other**. Then the waiting time is fair.',
      like: [
        ['people', 'The line', 'the **queue**'],
        ['plus', 'Join at the back', '`push`'],
        ['ticket', 'Next, please', '`front`'],
        ['minus', 'Served and gone', '`pop`'],
      ],
      but: 'People get tired and walk away from the middle. From a queue, only the front one can leave.',
      terms: [
        ['First in, first out', 'The item that came first leaves first.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-story-counter', caption: 'One more person joins while you serve. They wait like everybody else.' },
    {
      t: 'reason',
      steps: [
        ['Who should be served next?', 'The one who has waited longest. Anything else, and somebody could wait for ever.'],
        ['Do I have to ask people how long they have waited?', 'No. If everybody joins at the back, whoever stands at the front has waited longest.'],
        ['So what must nobody do?', 'Join in the middle, or leave from it. Then the front always tells the truth.'],
        ['What may still happen while I am serving?', 'New people come. They stand behind all the others, so nothing I know about the front changes.'],
        ['When may I close?', 'When nobody is waiting. I look at the line after each person, for I can’t know the number in the morning.'],
        ['What is a line with one way in and one way out called?', 'A **queue**: `push` at the back, `front` and `pop` at the other end.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-queue', caption: 'This is how an operating system can share one processor.' },
    { t: 'syntax', id: 'queue', title: 'Two ends, two names' },
    {
      t: 'recipe',
      title: 'How to serve a queue, and why each step is there',
      steps: [
        ['Put new work in with `q.push(x)`.', 'It goes behind everything that waits already.'],
        ['Loop while the queue is not empty.', 'The number changes as you work, so ask again each time.'],
        ['Read `q.front()`, then call `q.pop()`.', '`pop` gives nothing back, just as in a stack.'],
        ['If the work is not done, push it again.', 'It goes to the back, and the others get their turn.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three people wait, one is served, one more comes.',
      lab: 'mixed',
      rows: [
        { do: 'Asha, Ravi and Zoya join, in this order. Asha is at the front.' },
        { do: 'One pop: the front one leaves, and that is Asha.' },
        { do: 'Ravi moves up. Zoya is behind.' },
        { do: 'Meera joins, and stands behind Zoya. Now look at both ends.', out: 'Ravi and Meera' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two printers, one line',
          ask: 'Jobs A, B, C and D wait. Printer 1 is free, then printer 2, then printer 1 again. Who prints what?',
          work: ['Printer 1 takes the front one: A.', 'Printer 2 takes the next front one: B.', 'Printer 1 is free again and takes C.'],
          answer: 'Printer 1 gets A and C, printer 2 gets B. D is now at the front.',
        },
        {
          title: 'News from friend to friend',
          ask: 'Asha tells Ravi and Zoya. Ravi tells Om, Zoya tells Mia. A queue decides who tells next. Who hears it when?',
          work: ['Asha is in the queue. Take Asha out; Ravi and Zoya go in.', 'Take Ravi out; Om goes in behind Zoya.', 'Take Zoya out; Mia goes in behind Om.'],
          answer: 'Asha, Ravi, Zoya, Om, Mia: first all near ones, then all far ones.',
        },
        {
          title: 'One job alone',
          ask: 'A single job needs 3 seconds, and nobody else waits. What happens to it after each second?',
          algo: 'pl-cpp-ada-queue',
          input: { a: '3' },
          answer: 'It goes to the back, and is at the front again at once. The rule needs no special case.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Jobs waiting for one machine', 'A printer takes the pages in the order they were sent.'],
        ['Shortest way in a maze', 'First all places one step away, then all two steps away. This is called breadth-first search.'],
        ['Between two workers', 'One puts work in, the other takes it out, each at its own speed.'],
      ],
      avoid: [
        'Some jobs are more urgent than others. The priority queue is on the next page.',
        'You need to look into the middle. Take a deque: a queue is one with its doors shut.',
      ],
    },
    { t: 'breakit', id: 'size-loop', title: 'Serve everybody', say: 'It should print 1 2 3 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `q.top()`.', 'It does not compile: a queue has `front` and `back`.', 'Read `q.front()`.'],
        ['Taking `back()` for the next one to be served.', 'The newest is served first, and the others wait.', 'The next one is `front()`.'],
      ],
      points: [
        'First in, first out.',
        '`push` works at the back, `front` and `pop` at the front.',
        'Loop with `while (!q.empty())`, not by counting.',
      ],
    },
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
  title: 'priority_queue',
  summary: 'The largest is always on top.',
  blocks: [
    {
      t: 'start',
      title: 'Why the most urgent goes first',
      scene: 'In a clinic, a broken arm goes before a sore throat, whoever came first. The nurse only has to know one thing: who is the most urgent now?',
      before: 'You could sort all patients again each time one comes in.',
      trouble: 'With thousands waiting, that is a lot of work to find just one person.',
      idea: 'Keep them only **half** in order: the largest on top, and nobody above someone larger. That is quick to repair.',
      like: [
        ['person', 'The most urgent patient', '`top`'],
        ['plus', 'Someone new comes in', '`push`: climbs while it is larger'],
        ['stamp', 'How urgent it is', 'the value that is compared'],
      ],
      but: 'For two equal cases, a nurse would ask who came first. A priority queue promises nothing about equal items.',
      terms: [
        ['Priority', 'How early something is to be served. Here, the larger value comes first.'],
        ['Heap', 'A tree in which no item is larger than the one above it. The largest is on top.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-story-clinic', caption: 'The new patient compares with a few people only. Try 1, then 9.' },
    {
      t: 'reason',
      steps: [
        ['What does the nurse need to know?', 'One thing: who is the most urgent now. Who is fifth doesn’t matter yet.'],
        ['What would sorting everybody give me?', 'The fifth and the fiftieth as well. That is work for answers nobody has asked for.'],
        ['How little order is enough?', 'Let everyone have at most two people below them, both less urgent. Then the one at the top is the most urgent of all.'],
        ['What if someone new comes in?', 'They start at the bottom. While they are more urgent than the one above, the two change places.'],
        ['And when the top one goes in to the doctor?', 'Someone from the very bottom takes the free place, and sinks until nobody below is more urgent.'],
        ['What is this half-ordered tree called?', 'A **heap**. The container built on it is the `priority_queue`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-heap', caption: 'Push 90, then push 5. Count the trades.' },
    { t: 'syntax', id: 'priority', title: 'The same names as a stack' },
    {
      t: 'recipe',
      title: 'What happens inside, and why it is quick',
      steps: [
        ['`push` puts the new item at the end.', 'There it costs nothing and leaves the tree full.'],
        ['It trades places with the one above while it is larger.', 'It climbs one path only, about 20 steps for a million items.'],
        ['`top` reads the first item.', 'Nothing can be larger, so no search is needed.'],
        ['`pop` puts the last item on top and lets it sink.', 'It trades with the larger child, so that one comes up.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put five numbers in, then take them out one by one.',
      lab: 'pops',
      rows: [
        { do: '4, 9, 2, 9 and 7 go in. A 9 is on top.' },
        { do: 'Take it off. The heap mends itself, and the other 9 comes up.' },
        { do: 'Take that off too. Now 7 is the largest.' },
        { do: 'Then 4, and at last 2.' },
        { do: 'Everything came out from large to small.', out: '9 9 7 4 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How many trades?',
          ask: 'A heap holds 1000 items on ten levels. A new item is the largest of all. How many trades does it need?',
          work: ['It starts on the lowest level, the tenth.', 'Each trade brings it up by one level.', 'From level ten to level one there are nine trades.'],
          answer: 'Nine at most. For a million items, about twenty.',
        },
        {
          title: 'Is this a heap?',
          ask: 'On top is 9, below it 4 and 7. Below the 4 are 5 and 1.',
          work: ['9 is larger than 4 and 7. Good.', 'Below the 4 is a 5, and it is larger. That breaks the rule.', 'The 1 is fine.'],
          answer: 'No. 5 and 4 have to change places. The fact that 7 is lower on paper than 9 is fine.',
        },
        {
          title: 'The smallest of all',
          ask: 'The animation pushed 50, and it climbed. What does a 1 do?',
          algo: 'pl-cpp-ada-heap',
          input: { x: '1' },
          answer: 'Nothing: it stays where it was put. Being small costs no trade at all.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The shortest route on a map', 'Dijkstra’s method always goes on from the nearest place not yet done.'],
        ['What happens next', 'A simulation takes the earliest event, and new ones may come in at any time.'],
        ['The best few', 'The ten highest scores out of millions, without sorting them all.'],
      ],
      avoid: [
        'All items are there from the start and you want all of them in order. Sort once.',
        'You must find, change or remove one in the middle. A `std::set` can do that.',
      ],
    },
    { t: 'breakit', id: 'walk', title: 'Show the queue', say: 'It should print 9 5 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting equal items in the order they came.', 'They come out in any order.', 'Store a running number too, and compare it second.'],
        ['Changing something outside that the order depends on.', 'The top is no longer the right one.', 'Push the item again with its new value.'],
      ],
      points: [
        'The largest is always on top.',
        '`push` and `pop` mend one path, never the whole tree.',
        'You see the top and nothing else.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why turn the order round',
      scene: 'Your homework is due on different days. What is due first has to be done first. So the smallest number must come out on top, not the largest.',
      before: 'A priority queue puts the largest on top. The task due on day 9 would come before the one due on day 2.',
      trouble: 'Storing negative numbers would turn it round, but then every reader has to know the trick.',
      idea: 'Give the queue **your own order**. It asks "is a less than b?", and you say what "less" means.',
      like: [
        ['calendar', 'Due day', 'the value you compare'],
        ['flag', 'Due first', 'on **top**'],
        ['ruler', 'How you compare', 'the third type in the brackets'],
      ],
      but: 'You can look over all your homework at once. The queue only ever shows what is on top.',
      terms: [
        ['Comparison', 'A function that gets two items and answers: does the first come before the second?'],
        ['`std::greater`', 'A ready comparison that uses `>` where the queue would use `<`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-story-homework', caption: 'Change the day of the art homework, and see what comes out first.' },
    {
      t: 'reason',
      steps: [
        ['Which homework do I do first?', 'The one that is due first, so the one with the smallest day.'],
        ['What does my queue put on top?', 'The largest. For urgency that was right. For days it is exactly the wrong end.'],
        ['Do I need another kind of queue?', 'No. It works with any order. It only ever asks one question about two items: is a less than b?'],
        ['What if I answer that question the other way round?', 'Then the small ones count as large, and the smallest day comes up to the top.'],
        ['When else is the smallest on top useful?', 'When I keep the best three. The weakest of them must be easy to find, because it has to go when a better one comes.'],
        ['How do I tell the queue?', 'With the third part of its type, the comparison: **`std::greater`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ada-keep', caption: 'To keep the largest, put the smallest on top. It is the next to go.' },
    { t: 'syntax', id: 'greater', title: 'Three parts in the brackets' },
    {
      t: 'recipe',
      title: 'How to write the type, and why it has three parts',
      steps: [
        ['First the item: `int`, or a type of your own.', 'The queue has to know what it holds.'],
        ['Then the container inside: `std::vector<int>`.', 'It is the usual one, but it must be written to reach the third part.'],
        ['Then the order: `std::greater<int>`.', 'Now the smallest is on top.'],
        ['For pairs, put the value to compare first.', 'Pairs compare their first parts first.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Keep the best two',
      goal: 'The two best of five marks, with never more than three in the queue.',
      algo: 'pl-cpp-ada-keep',
      input: { a: '48 91 66 30 85', k: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Alarms',
          ask: 'Alarms are set for 730, 615 and 900. Which one rings first, with `std::greater` and without it?',
          work: ['Without it, the largest number is on top: 900.', 'With it, the smallest is on top: 615.', 'After it rang, pop, and 730 comes up.'],
          answer: 'With it 615, which is right. Without it 900, and you would oversleep.',
        },
        {
          title: 'Words, shortest first',
          ask: 'You want the shortest word on top: plum, fig, banana. What does your comparison have to say?',
          work: ['The queue puts on top whatever is "largest" in your order.', 'So the shortest has to count as the largest.', 'Of plum and fig, plum must come first, for it is longer. Then fig ends up on top.'],
          answer: '"a is longer than b". The one that comes last in the order is on top.',
        },
        {
          title: 'Keep only one',
          ask: 'The animation keeps a single mark out of 30, 80 and 50. What is left at the end?',
          algo: 'pl-cpp-ada-keep',
          input: { a: '30 80 50', k: '1' },
          answer: 'The largest, 80. Keeping the best one is the smallest case of keeping the best k.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The best k of very many', 'Keep k items, with the smallest on top. It is the first to go.'],
        ['Earliest first', 'Alarms, deadlines, the next bus from any stop.'],
        ['Joining sorted files', 'The smallest line of all the files is on top. Take it, and read the next line of that file.'],
      ],
      avoid: [
        'You want the largest on top. Then `std::priority_queue<int>` is enough, with no third part.',
      ],
    },
    { t: 'breakit', id: 'deadline', title: 'What is due first?', say: 'It should print the task that is due on day 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the middle part: `std::priority_queue<int, std::greater<int>>`.', 'It does not compile.', 'Write `std::vector<int>` between them.'],
        ['Keeping the k largest with the largest on top.', 'You throw away the best one each time.', 'Put the smallest on top.'],
      ],
      points: [
        'The item that comes last in the order is on top.',
        '`std::greater` puts the smallest on top.',
        'To keep the k largest, let the smallest of them go first.',
      ],
    },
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
