import type { Page } from '@/learn/types'

/* Threads in Java: the shared words. The Java is in in/java.ts. */

const pool: Page = {
  id: 'pool',
  title: 'Many hands',
  summary: 'A pool of threads, and futures.',
  blocks: [
    {
      t: 'start',
      title: 'Three cooks and a rail of orders',
      scene: 'Three cooks work in a kitchen. Orders hang on a rail, and whoever is free takes the next. Nobody hires a new cook for each order.',
      before: 'With one thread, everything waits in line. One slow job holds up all the others.',
      trouble: 'With a new thread for each job, 10 000 jobs mean 10 000 threads, and each needs memory of its own.',
      idea: 'Keep **a few threads**, and give them **many tasks**. For each task, you get a ticket for the result.',
      like: [
        ['people', 'The three cooks', 'the threads of the pool'],
        ['note', 'An order on the rail', 'a task, handed in with `submit`'],
        ['ticket', 'Your number at the counter', 'the `Future`'],
      ],
      terms: [
        ['Thread', 'One line of work. Several can go on at the same time.'],
        ['Task', 'A piece of work, written as a lambda.'],
        ['Pool', 'A few threads that take one task after another.'],
        ['Future', 'A ticket for a result that is still to come.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-story-kitchen', caption: 'Give 5 orders to 1 cook, then to 3. What does the third cook change?' },
    {
      t: 'reason',
      steps: [
        ['Why not one cook?', 'Because everyone waits for the slowest dish. Three hobs are free, and nobody stands at them.'],
        ['Why not one cook for each order?', 'A hundred cooks in one kitchen: each needs room and wages, and there are still only a few hobs.'],
        ['How many are right?', 'About as many as can work at the same time. The number depends on the kitchen, not on the orders.'],
        ['Who gets which order?', 'Nobody has to plan that. Orders hang on a rail, and whoever is free takes the next.'],
        ['And how do I get my dish?', 'I get a number, and ask with it later. The cooks are a **thread pool**, the number is a `Future`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-pool', caption: 'Four tasks of length 1. When are they done?' },
    { t: 'syntax', id: 'executor', title: 'Hand in work, get a ticket' },
    {
      t: 'recipe',
      title: 'How to share out work',
      steps: [
        ['Cut the work into tasks that don’t need each other.', 'Otherwise they wait, and nothing is won.'],
        ['Make a pool, in the brackets of a try.', 'At the end it waits for all tasks, and shuts down.'],
        ['`submit` all of them first.', 'Now they can run side by side.'],
        ['Only then ask each ticket with `get()`.', '`get` waits. Asked too early, it makes them run one by one.'],
      ],
    },
    {
      t: 'lab',
      id: 'run-start',
      title: 'run or start?',
      ask: {
        q: 'The thread t is called helper, and prints the name of who is running it. main calls `t.run()`. What is printed?',
        options: ['helper', 'main', 'Both names'],
        miss: ['No thread was started yet. Look at the second line for that.', '', 'The task runs once per call.'],
        answer: 1,
        why: 'run() is an ordinary method call. Only start() makes a new thread, which then calls run().',
      },
    },
    {
      t: 'worked',
      title: 'run, or start?',
      goal: 'Let a thread print its own name, in two ways.',
      lab: 'run-start',
      rows: [
        { do: 'Make a thread called helper. It is not running yet.' },
        { do: '`t.run()` is a plain call. The one who calls does the work, and that is main.', now: { 'who works': 'main' }, out: 'main' },
        { do: '`t.start()` lets the new thread go. Now it does the work itself.', now: { 'who works': 'helper' }, out: 'helper' },
        { do: '`t.join()` waits until the helper is done.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How long does it take?',
          ask: 'Six tasks of one second each, and three threads. When is everything done?',
          work: ['Second 1: three tasks are done.', 'Second 2: the other three.'],
          answer: 'After about 2 seconds. With one thread it is 6, and with six threads 1, if there are six cores.',
        },
        {
          title: 'Asked too early',
          ask: 'A loop does `pool.submit(task).get()` for each task. Why is it no faster than one thread?',
          work: ['`submit` hands in the task.', '`get()` waits until it is done.', 'Only then is the next one handed in.'],
          answer: 'There is never more than one at work. Hand in all of them first, then ask.',
        },
        {
          title: 'All alike',
          ask: 'In the animation, give four tasks of length 1. When are they done?',
          algo: 'pl-java-th-pool',
          input: { s: '1 1 1 1' },
          answer: 'After two rounds: two threads take two each.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Heavy work on many cores', 'A thousand photos to shrink: one task for each.'],
        ['Servers', 'A pool answers many visitors at the same time.'],
      ],
      avoid: [
        'Tiny tasks. Handing them in costs more than doing them.',
        'Tasks that mostly wait: virtual threads are better.',
      ],
    },
    { t: 'breakit', id: 'future', title: 'Six times seven', say: 'It should print 43.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `pool.submit(task).get()` in a loop.', 'Each one is finished before the next one starts.', 'First submit all, then get all.'],
        ['A task throws, and you never ask its Future.', 'Nobody hears of the error.', 'Call `get()`: it brings the exception.'],
      ],
      points: [
        'Few threads, many tasks.',
        'submit hands in, get waits.',
        '`start()`, never `run()`.',
      ],
    },
    { t: 'arrange', id: 'halves', title: 'Two halves at once', goal: 'Two tasks, each with half of the sum. Print 5050.' },
    {
      t: 'make',
      id: 'primes',
      title: 'Count primes, all at once',
      task: '`primes(n)` counts the primes up to n. Give each number to the pool as a task of its own. Then print the results, **in the order of the input**.',
      tests: [
        { input: '10 100 1000\n', output: '4\n25\n168\n' },
        { input: '7 2\n', output: '4\n1\n' },
        { input: '50000 10 3\n', output: '5133\n4\n2\n' },
      ],
      hints: ['`pool.submit(() -> primes(n))` gives you a Future<Integer>.', 'Keep all the futures in the list `results`.', 'The rest is done for you: after the try, all are finished, and main asks each one for its result.'],
      slips: [
        { id: 'only-last', out: ['168\n', '1\n', '2\n'], say: 'Only the last result is there. Each task needs its own future in the list.' },
        { id: 'backwards', out: ['168\n25\n4\n', '1\n4\n', '2\n4\n5133\n'], say: 'The results are back to front. Add each future at the end of the list.' },
      ],
    },
    { t: 'check', ids: ['th-po-size', 'th-po-get', 'th-po-order'] },
  ],
}

const race: Page = {
  id: 'race',
  title: 'A race',
  summary: 'Two threads, one variable.',
  blocks: [
    {
      t: 'start',
      title: 'Five left on the shelf',
      scene: 'Two shop assistants read the same note: “5 left”. Each sells one, and each writes 4. Two were sold, but the note has gone down by one.',
      before: 'With one thread, the lines run one after another, and nobody comes in between.',
      trouble: 'With two, `sold++` can go wrong. It passes a hundred tests, and fails on the busy day.',
      idea: '`sold++` is **three steps**: read, add, write. Someone else can slip in between them.',
      like: [
        ['note', 'The note on the shelf', 'the shared field `sold`'],
        ['eye', 'Both read “5”', 'two threads read the old value'],
        ['pencil', 'Both write “4”', 'one update is lost'],
      ],
      terms: [
        ['Shared', 'More than one thread can reach it.'],
        ['Race', 'The result depends on who is faster.'],
        ['Lost update', 'One writes over what the other has just written.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-story-note', caption: 'Try A A B B. The same people, the same moves, and all is well.' },
    {
      t: 'reason',
      steps: [
        ['Did anybody make a mistake?', 'No. Each read the note correctly, and each wrote one less than they had read.'],
        ['So where is the fault?', 'Between reading and writing. In that moment the number in the head grew old, and nobody noticed.'],
        ['When does it go well?', 'Whenever one has finished before the other begins. In a quiet shop that is nearly always so.'],
        ['Why don’t tests find it?', 'Because a test is a quiet shop. The unlucky order needs two people in the very same moment.'],
        ['How do I find it, then?', 'By reading. Is something shared, and does somebody read and then write it? Then there is a **race**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-race', caption: 'Find an order of moves that ends with 2.' },
    { t: 'syntax', id: 'shared', title: 'What is shared, and what is not' },
    {
      t: 'recipe',
      title: 'How to find a race by reading',
      steps: [
        ['Look for what several threads can reach.', 'Fields and static fields. Local variables belong to one call.'],
        ['Of these, which are changed?', 'If all only read, nothing can go wrong.'],
        ['Look for read, then write.', '`++`, `+=`, “if it’s missing, put it in”.'],
        ['Ask: what if another thread runs right here?', 'If that breaks it, it is a race, even if the test is green.'],
      ],
    },
    {
      t: 'lab',
      id: 'by-hand',
      title: 'The race, by hand',
      ask: {
        q: 'Both read count first. Then both write back what they read, plus one. What is count at the end?',
        options: ['2', '1', '0'],
        miss: ['For that, the second would have to read after the first has written.', '', 'Both do write something.'],
        answer: 1,
        why: 'Both read 0 and write 1. With real threads this happens now and then, which makes it so hard to find.',
      },
    },
    {
      t: 'worked',
      title: 'By hand, without threads',
      goal: 'Play two threads yourself. Each one adds 1 to count.',
      lab: 'by-hand',
      rows: [
        { do: 'Nothing counted yet.', now: { count: '0' } },
        { do: 'The first one reads 0.', now: { count: '0', a: '0' } },
        { do: 'The second one reads too, before the first has written.', now: { count: '0', a: '0', b: '0' } },
        { do: 'The first one writes 0 + 1.', now: { count: '1', a: '0', b: '0' } },
        { do: 'The second one also writes 0 + 1. The first update is lost.', now: { count: '1', a: '0', b: '0' } },
        { do: 'Two have counted, and the sum is one.', now: { count: '1' }, out: '1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The last seat',
          ask: 'Two people book at once. The code: `if (free > 0) free--;`. free is 1. How can both get the seat?',
          work: ['Asha’s thread looks: 1 is above 0.', 'Before it goes on, Ravi’s thread looks: still 1.', 'Now both take one off.'],
          answer: 'free ends at −1, and one seat is sold twice. Looking and taking must not be split.',
        },
        {
          title: 'Is this one safe?',
          ask: 'Ten threads read the same `List.of(…)`, and none of them changes it. Is there a race?',
          work: ['It is shared, that is true.', 'But nobody writes.'],
          answer: 'No. Only shared **and** changed is dangerous.',
        },
        {
          title: 'One after the other',
          ask: 'In the animation, let A make all its moves first: `A A A B B B`. What is the count?',
          algo: 'pl-java-th-race',
          input: { s: 'A A A B B B' },
          answer: '2, as it should be. B begins with what A has written.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading code', 'Each field that two threads can reach is a question to ask.'],
        ['A true story', 'In the Therac-25, a radiation machine, two tasks shared data. A quick change by the operator went unseen, and people were hurt.'],
      ],
      avoid: [
        'Nothing is shared: each thread works on its own part. Then there is no race.',
      ],
    },
    { t: 'breakit', id: 'too-early', title: 'Is it ready?', say: 'A thread works out the answer. It should print 42.' },
    {
      t: 'recap',
      mistakes: [
        ['You ran it ten times, and it was right.', 'A race is a matter of luck. Another computer has other luck.', 'Find it by reading.'],
        ['You make the list `final`, to be safe.', 'Only the variable is fixed. All threads still change the same list.', 'Lock it, or share nothing.'],
      ],
      points: [
        'Shared and changed: look twice.',
        '`count++` is three steps.',
        'A green test proves nothing.',
      ],
    },
    {
      t: 'make',
      id: 'simulate',
      title: 'Play it through',
      task: 'Threads A and B run `count++` over and over. Each letter of the input is one move: first **read**, then **add**, then **write**, then again from the start. Print count at the end.',
      tests: [
        { input: 'AAABBB\n', output: '2\n' },
        { input: 'ABABAB\n', output: '1\n' },
        { input: 'AAABBAAAB\n', output: '2\n' },
      ],
      hints: ['Each thread has its own copy: `has[t]`. And it knows how many moves it has made: `moves[t]`.', 'What to do now depends on `moves[t] % 3`.', '`switch (moves[t]++ % 3) { case 0 -> has[t] = count; case 1 -> has[t]++; default -> count = has[t]; }`'],
      slips: [
        { id: 'never-lost', out: ['2\n', '2\n', '3\n'], say: 'You count the writes. But a thread writes what it read long ago, not count + 1.' },
        { id: 'one-copy', out: ['2\n', '2\n', '2\n'], say: 'A and B share one copy here. Each needs its own: that is where the trouble comes from.' },
      ],
    },
    { t: 'check', ids: ['th-ra-which', 'th-ra-test', 'th-ra-see'] },
  ],
}

const lock: Page = {
  id: 'lock',
  title: 'One at a time',
  summary: 'synchronized and Atomic.',
  blocks: [
    {
      t: 'start',
      title: 'One key for one bathroom',
      scene: 'A flat has one bathroom and one key on a hook. Whoever has the key goes in. The others wait until it hangs there again.',
      before: 'Two threads read, add and write at the same time, and updates get lost.',
      trouble: 'It can’t be repaired afterwards: nobody knows what is missing.',
      idea: 'Whoever changes the shared data must hold **the one key**. Then the three steps can’t be split.',
      like: [
        ['key', 'The key', 'the `lock` object'],
        ['door', 'The bathroom', 'the lines in `synchronized (lock)`'],
        ['people', 'Those who wait outside', 'the other threads'],
      ],
      terms: [
        ['Lock', 'A key that only one thread can hold at a time.'],
        ['synchronized', 'Take the key, do these lines, put it back.'],
        ['Atomic', 'In one step that nobody can split.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What was the trouble with the note?', 'Someone came in between reading and writing. If that can’t happen, all is well.'],
        ['Can I make them faster?', 'That only makes it rarer. The moment gets shorter, but it is still there.'],
        ['What works for a bathroom?', 'One key. Whoever has it is alone in there, for as long as they need.'],
        ['Does it matter who holds which key?', 'Very much. If there are two keys to the same door, two people can be inside.'],
        ['What does that look like in Java?', 'One object is the key, and each part that uses the data asks for that same one: a **lock**, with `synchronized`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-lock', caption: 'Now let B lock another object. What goes wrong?' },
    { t: 'syntax', id: 'locks', title: 'Three ways to be safe' },
    {
      t: 'recipe',
      title: 'How to protect shared data',
      steps: [
        ['Name what is shared, and give it one lock.', 'One set of data, one key.'],
        ['Take that lock everywhere: to read as well as to write.', 'One place without it, and the rest is useless.'],
        ['Put check and change into the same block.', 'Otherwise it may have changed in between.'],
        ['Keep the block short.', 'All others are waiting outside.'],
        ['Only a counter? `AtomicInteger`.', 'It needs no key at all.'],
      ],
    },
    {
      t: 'lab',
      id: 'atomic',
      title: 'Four threads, one counter',
      ask: {
        q: 'Four tasks count to 100 000 each, all with the same AtomicInteger. What is printed?',
        options: ['400000, every time', 'Mostly a little less', '100000'],
        miss: ['', 'That is what a plain int would give.', 'All four use the same counter.'],
        answer: 0,
        why: 'incrementAndGet reads, adds and writes as one step. Nobody can get in between.',
      },
    },
    {
      t: 'worked',
      title: 'Two different keys',
      goal: 'Each thread locks, but with another object. Does it help?',
      algo: 'pl-java-th-lock',
      input: { s: 'another object' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Only half locked',
          ask: '`add` takes the lock, `read` doesn’t. Is that enough?',
          work: ['While `add` is at work, `read` may walk in.', 'It sees a half-finished change, or an old value.'],
          answer: 'No. A lock helps only if everyone who uses the data asks for it.',
        },
        {
          title: 'Two keys, two people',
          ask: 'Asha moves money from account 1 to 2, Ravi from 2 to 1. Each locks the first account, then the second. What can happen?',
          work: ['Asha holds 1, and waits for 2.', 'Ravi holds 2, and waits for 1.', 'Neither gives back what they hold.'],
          answer: 'Both wait for ever: a **deadlock**. Always take the locks in the same order, say, the smaller number first.',
        },
        {
          title: 'Is a lock needed?',
          ask: 'Several threads only add 1 to a counter. Must you write `synchronized`?',
          work: ['It is one number, and one small step.', 'There is a ready class that does this step in one go.'],
          answer: 'No. `AtomicInteger` with `incrementAndGet()` is enough.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['An account', 'Is there enough? Then take it away. Both in one block.'],
        ['Counting visitors', '`AtomicInteger`, or `merge` on a ConcurrentHashMap.'],
      ],
      avoid: [
        'Slow work while you hold the key, such as a call over the network. Everyone waits with you.',
        'Data that never changes needs no lock.',
      ],
    },
    { t: 'breakit', id: 'lock-int', title: 'Lock the counter', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `synchronized (new Object())`.', 'Everyone has a new key, so all get in at once.', 'One `final` object for all.'],
        ['Two threads take two locks, in a different order.', 'Each holds what the other needs, and both wait for ever.', 'Always take them in the same order.'],
      ],
      points: [
        'It protects only if all use the same key.',
        'Check and change belong together.',
        'Hold it for a short time.',
      ],
    },
    { t: 'arrange', id: 'all-done', title: 'Count what is done', goal: 'Run 100 tasks, and wait for all. Print 100.' },
    {
      t: 'make',
      id: 'last-money',
      title: 'Nobody overdraws',
      task: 'Several people take the same amount from one account at the same time. Asking the bank is slow: call `slow()` between checking and subtracting. Write `take` so that the balance **never goes below 0**.',
      tests: [
        { input: '100 80 3\n', output: '1 got it, 20 left\n' },
        { input: '100 50 3\n', output: '2 got it, 0 left\n' },
        { input: '30 10 2\n', output: '2 got it, 10 left\n' },
      ],
      hints: ['Check, slow(), subtract: these three belong together.', 'Put all of them into one `synchronized (lock) { … }`.', '`synchronized (lock) { if (balance < amount) return false; slow(); balance -= amount; return true; }`'],
      slips: [
        { id: 'no-lock', out: ['3 got it, -140 left\n', '3 got it, -50 left\n', '2 got it, 10 left\n'], say: 'All of them checked before the first one had paid. Nobody may come in between check and pay.' },
        { id: 'not-the-last', out: ['1 got it, 20 left\n', '1 got it, 50 left\n', '2 got it, 10 left\n'], say: 'The lock is right. But someone may take exactly what is left.' },
      ],
    },
    { t: 'check', ids: ['th-lo-same', 'th-lo-dead', 'th-lo-map'] },
    {
      t: 'deeper',
      title: 'Better than a lock',
      blocks: [
        {
          t: 'md',
          md: `The safest shared data is data that never changes. Hand records and \`List.of\` around, and no lock is needed.

Next best: let each task work out its own part, and put the results together at the end. That is what futures are for, and \`parallelStream()\`.

If you do need shared data, take what is there: \`ConcurrentHashMap\`, \`BlockingQueue\`, \`AtomicLong\`, \`LongAdder\`.

A \`volatile\` field is always seen fresh by all threads. But \`count++\` on it is still three steps.

Read more: Goetz and others, *Java Concurrency in Practice*, chapters 2 to 5. Bloch, *Effective Java*, Items 78 to 81.`,
        },
      ],
    },
  ],
}

const virtual: Page = {
  id: 'virtual',
  title: 'Virtual threads',
  summary: 'A million that wait.',
  blocks: [
    {
      t: 'start',
      title: 'One waiter, twenty tables',
      scene: 'One waiter looks after twenty tables. That works, because most tables are eating or reading the menu. Nobody stands beside one table and waits.',
      before: 'Until Java 21, each waiting task held a real thread of the operating system.',
      trouble: 'A few thousand, and the memory was gone, though nearly all of them only waited.',
      idea: 'A **virtual thread steps aside** while it waits. Its real thread goes on with another one.',
      like: [
        ['person', 'The waiter', 'the real thread, the carrier'],
        ['table', 'A table', 'a virtual thread'],
        ['clock', 'They are eating', 'waiting for a file, a server, a `sleep`'],
      ],
      terms: [
        ['Blocking', 'Waiting for an answer, and doing nothing else.'],
        ['Virtual thread', 'A thread made by Java. It costs very little.'],
        ['Carrier', 'The real thread that it runs on just now.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-story-waiter', caption: 'Take 5 tables. How many minutes does the waiter really work?' },
    {
      t: 'reason',
      steps: [
        ['What does a table need from the waiter?', 'One minute for the order. After that it needs the kitchen, and time.'],
        ['What if a waiter stayed at each table?', 'Twenty tables would need twenty waiters, and nearly all of them would only stand there.'],
        ['What do most tasks on a server do?', 'The same: ask the database, then wait. Working takes a moment, and waiting takes long.'],
        ['Why was waiting so dear?', 'Each waiting task kept a real thread, with a lot of memory, though it did nothing with it.'],
        ['What if it let go of the thread while it waits?', 'Then a few real threads are enough for thousands of tasks. Such a task runs on a **virtual thread**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-th-virtual', caption: 'Run it on a pool of 1. How much of the time is wasted?' },
    { t: 'syntax', id: 'cheap', title: 'One for each task' },
    {
      t: 'recipe',
      title: 'How to use them',
      steps: [
        ['Ask: do my tasks mostly wait?', 'Only then do they help.'],
        ['Take `newVirtualThreadPerTaskExecutor()`.', 'It makes a new one for every task. You don’t keep them in a pool.'],
        ['Write each task from top to bottom, and just wait inside.', 'No tricks are needed: waiting is cheap now.'],
        ['Limit what must be limited, with a `Semaphore`.', 'The database may stand only 20 at a time.'],
      ],
    },
    {
      t: 'lab',
      id: 'ten-thousand',
      title: '10 000 at once',
      ask: {
        q: '10 000 tasks wait for 0.1 seconds each, every one on its own virtual thread. How long does it take?',
        options: ['About 1000 seconds', 'A second or so', 'It crashes: too many threads'],
        miss: ['That is one after the other.', '', 'With ordinary threads it might. Virtual ones are small objects on the heap.'],
        answer: 1,
        why: 'They all wait at the same time. While one waits, it needs no real thread.',
      },
    },
    {
      t: 'worked',
      title: 'Ten thousand that wait',
      goal: 'Start 10 000 tasks that each wait for a tenth of a second.',
      lab: 'ten-thousand',
      rows: [
        { do: 'Look at the clock, and set the counter to 0.', now: { done: '0' } },
        { do: 'Hand in 10 000 tasks. Each gets a virtual thread of its own.', now: { done: '0' } },
        { do: 'Each one waits, and steps aside. So they all wait at the same time.', now: { done: '0' } },
        { do: 'They wake up, and each adds one. The try waits for the last.', now: { done: '10000' } },
        { do: 'One after another, it would have taken over 16 minutes.', now: { done: '10000' }, out: '10000 done, under 10 seconds: true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A thousand answers',
          ask: 'You ask 1000 servers, and each answers after one second. How long does it take with 10 real threads? And with virtual ones?',
          work: ['Ten at a time: 100 rounds of one second.', 'Virtual: all 1000 wait at the same time.'],
          answer: 'About 100 seconds, against a little more than one.',
        },
        {
          title: 'A thousand sums',
          ask: 'Now 1000 tasks each calculate for one second, on 10 cores. Do virtual threads help?',
          work: ['No task ever waits, so none steps aside.', 'Ten cores can do ten sums at a time.'],
          answer: 'No. It takes about 100 seconds either way. They help with waiting only.',
        },
        {
          title: 'Everything on one',
          ask: 'In the animation, use `a pool of 1`. For how much of the time does the thread do nothing?',
          algo: 'pl-java-th-virtual',
          input: { s: 'a pool of 1' },
          answer: 'For half of it. The other tasks could have used that time.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Web servers', 'Each visitor gets a thread, and most of the time it waits for the database.'],
        ['Asking many services', 'A hundred answers at once, in simple code.'],
      ],
      avoid: [
        'Heavy computing. They add no cores: take a pool as large as the number of cores.',
      ],
    },
    { t: 'breakit', id: 'daemon', title: 'Nothing comes', say: 'It should print sent.' },
    {
      t: 'recap',
      mistakes: [
        ['You put virtual threads into a fixed pool.', 'You limit what costs nothing.', 'A new one for each task.'],
        ['Your main ends right after `startVirtualThread`.', 'Nothing is printed: the program doesn’t wait for them.', '`join()`, or an executor in a try.'],
      ],
      points: [
        'Waiting costs almost nothing.',
        'One new virtual thread for each task.',
        'They help with waiting, not with computing.',
      ],
    },
    {
      t: 'make',
      id: 'fetch-all',
      title: 'Ask them all at once',
      task: '`fetch(i)` asks shop i for a price. It takes 0.1 seconds. Ask shops **1 to n** at the same time, and print the sum. If that takes more than 2 seconds, main says too slow.',
      tests: [
        { input: '3\n', output: '14 in time\n' },
        { input: '40\n', output: '22140 in time\n' },
        { input: '1\n', output: '1 in time\n' },
      ],
      hints: ['Open the pool in a try: `Executors.newVirtualThreadPerTaskExecutor()`.', 'Submit one task for each shop, and keep the futures.', 'After the try, all are done: `for (var f : prices) sum += f.resultNow();`'],
      slips: [
        { id: 'one-by-one', out: ['14 in time\n', '22140 too slow\n', '1 in time\n'], say: 'The sum is right, but you wait for each shop before you ask the next.' },
        { id: 'last-missing', out: ['5 in time\n', '20540 in time\n', '0 in time\n'], say: 'It is fast, but shop n was never asked.' },
      ],
    },
    { t: 'check', ids: ['th-vi-cpu', 'th-vi-pool', 'th-vi-pick'] },
    {
      t: 'deeper',
      title: 'What happens below',
      blocks: [
        {
          t: 'md',
          md: `A few real threads, about one for each processor core, carry all the virtual ones. When a virtual thread waits, its stack is put away on the heap, and its carrier takes the next one.

So the plainest style works again: one thread for each request, with ordinary, blocking code. No callbacks.

Up to Java 23, a virtual thread that waits inside \`synchronized\` keeps its carrier busy. From Java 24 on, that is mended.

If you want to limit how many call a database at once, use a \`Semaphore\`, not a pool of virtual threads.

Read more: [JEP 444: Virtual Threads](https://openjdk.org/jeps/444). Horstmann, *Core Java*, Volume I, on concurrency.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [pool, race, lock, virtual]
