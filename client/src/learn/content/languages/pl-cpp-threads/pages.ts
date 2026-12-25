import type { Page } from '@/learn/types'

/* Threads: the shared words. The C++ is in in/cpp.ts. */

const start: Page = {
  id: 'start',
  title: 'Start and join',
  summary: 'Two at the same time.',
  blocks: [
    {
      t: 'start',
      title: 'Why do two things at the same time',
      scene: 'One cook makes the rice, another the curry. Both work at the same time, and dinner starts when the slower one is ready.',
      before: 'With a single cook, the curry is started only when the rice is done.',
      trouble: 'While one long job runs, the rest of the program stands still: the window doesn’t even react to a click.',
      idea: 'Give the second job to a **thread**. Both run side by side, and at one point you wait for each other.',
      like: [
        ['person', 'The second cook', 'the **thread**'],
        ['food', 'The curry', 'the function it runs'],
        ['bell', 'Dinner starts when both are ready', '`join`'],
      ],
      but: 'Two cooks work at an even pace. Threads may pause at any moment, and nobody can say who is ahead.',
      terms: [
        ['Thread', 'A line of work inside a program. Several of them can run at the same time.'],
        ['Join', 'To wait until a thread has finished.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-story-cooks', caption: 'Make the curry as quick as the rice. Who waits then?' },
    {
      t: 'reason',
      steps: [
        ['Dinner takes 40 minutes. What could make it quicker?', 'Not cooking faster. But the rice and the curry don’t need each other, so both can cook at once.'],
        ['What do I need for that?', 'A second cook. One cook can only stir one pot at a time.'],
        ['When is dinner ready then?', 'When the slower dish is ready. The quicker cook has to wait.'],
        ['What if I serve as soon as my own dish is done?', 'Then there may be rice without curry. I have to wait before I use the result.'],
        ['What is the second cook in a program?', 'A **thread**: a second line of work with a function of its own to run.'],
        ['And the waiting?', '**`join`**. After it I know that the other one is finished, and I can use what it made.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-start', caption: 'Give main more work than t. Who waits then?' },
    { t: 'syntax', id: 'thread', title: 'Start one, wait for it' },
    {
      t: 'recipe',
      title: 'How to start one, and why each step is there',
      steps: [
        ['Put the job into a function or a lambda.', 'The thread needs something to run.'],
        ['Make the thread: `std::thread t(job);`.', 'It begins at once, not at some later call.'],
        ['Do your own share meanwhile.', 'Otherwise you only wait, and nothing is won.'],
        ['Call `t.join()` before t ends.', 'Without it, the program is stopped at the closing brace.'],
        ['Read the results only after that.', 'Before it, they may not be ready.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'Who prints first?',
      ask: {
        q: 't sleeps a moment, then prints A. main prints B, joins, prints C. What comes out?',
        options: ['A B C', 'B A C', 'B C A'],
        miss: ['main does not wait at the start of t. It goes on at once.', '', 'C comes after the join, so t has printed by then.'],
        answer: 1,
        why: 'B comes while t sleeps. join holds main back until A is there.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'One thread sleeps for a moment, and main goes on.',
      lab: 'order',
      rows: [
        { do: 'main starts t. t sleeps for a tenth of a second.' },
        { do: 'main doesn’t wait, and prints B at once.' },
        { do: 'main comes to `t.join()`, and stands there until t is done.' },
        { do: 't wakes up, prints A and ends.' },
        { do: 'join lets main go on. It prints C.', out: 'B A C' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How long?',
          ask: 'Three jobs take 4, 7 and 5 seconds. Three threads run them on three free cores. About how long do you wait?',
          work: ['All three start together.', 'The slowest one decides, not the sum of 16.', 'Starting the threads costs a very little more.'],
          answer: '7 seconds.',
        },
        {
          title: 'Joined too early',
          ask: '`std::thread a(f); a.join(); std::thread b(g); b.join();` f and g take 3 seconds each. How long does it take?',
          work: ['join waits until f is finished.', 'Only then is b started.', 'Start both, and join them after that.'],
          answer: '6 seconds: nothing was won.',
        },
        {
          title: 'Only main works on',
          ask: 'main has more to do than t. Does main still have to wait at join?',
          algo: 'pl-cpp-thr-start',
          input: { a: '1', b: '4' },
          answer: 'No. t is finished long before, so main goes straight on.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Windows that stay alive', 'The long job runs beside it, and the buttons still work.'],
        ['Large calculations', 'Four cores can work on four parts of a picture.'],
        ['Waiting for many', 'A server can talk to one visitor while it waits for another.'],
      ],
      avoid: [
        'The job takes less time than starting a thread. Just call the function.',
        'Each step needs the result of the one before. Then there is nothing to do at the same time.',
      ],
    },
    { t: 'breakit', id: 'no-join', title: 'A little work beside main', say: 'It should print started, and end quietly.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `join()` directly after the start, for each thread.', 'Everything is right, but one after the other.', 'Start all of them first, then join all.'],
        ['Passing a variable and hoping the thread changes it.', 'It does not compile, or it works on a copy.', 'Write `std::ref(x)`, or use a lambda with `[&]`.'],
      ],
      points: [
        'A thread starts as soon as it is made.',
        'Who goes first is not fixed.',
        'Join every thread before you use what it made.',
      ],
    },
    { t: 'arrange', id: 'two-halves', title: 'Two halves of a sum', goal: 't adds 1 to 50, main adds 51 to 100. It prints 5050.' },
    {
      t: 'make',
      id: 'halves',
      title: 'Share the work',
      task: 'The numbers are in `v`. Let a thread add up the first half and main the rest. Print both sums and the total. With an odd count, the middle one belongs to main.',
      tests: [
        { input: '1 2 3 4\n', output: '3 7 10\n' },
        { input: '5 1 1\n', output: '5 2 7\n' },
        { input: '9 0 0 1 10 2\n', output: '9 13 22\n' },
      ],
      hints: ['The middle is `v.size() / 2`.', '`std::thread t(add, std::cref(v), 0, mid, std::ref(left));`', 'Call `t.join()` before you read `left`.'],
      slips: [
        { id: 'same-half', out: ['3 3 6\n', '5 5 10\n', '9 9 18\n'], say: 'Both sums are the same: main added the first half too. Where should its part begin?' },
        { id: 'middle-out', out: ['3 4 7\n', '5 1 6\n', '9 12 21\n'], say: 'The second sum is too small. Its first number is left out: the end of one half is the start of the next.' },
      ],
    },
    { t: 'check', ids: ['thr-st-join', 'thr-st-ref', 'thr-st-time'] },
    {
      t: 'deeper',
      title: 'How many, and a safer thread',
      blocks: [
        {
          t: 'md',
          md: `Starting a thread takes far longer than calling a function. It pays only for work that takes much longer than that. \`std::thread::hardware_concurrency()\` tells how many can really run at once. More than that take turns.

An exception that leaves the function of a thread ends the **whole program**. To get a result or an exception back, use \`std::async\` and its \`get()\`.

\`std::jthread\` (C++20) joins in its destructor. It is RAII for threads, and the better choice where your compiler has it.

Read more: Meyers, *Effective Modern C++*, Items 35 to 37. Williams, *C++ Concurrency in Action*. C++ Core Guidelines [CP.25](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-joining_thread).`,
        },
      ],
    },
  ],
}

const race: Page = {
  id: 'race',
  title: 'A lost click',
  summary: 'n++ is not one step, but three.',
  blocks: [
    {
      t: 'start',
      title: 'How a count can get lost',
      scene: 'A board says 5. Two people read it at the same moment. Each adds one in their head, and each writes 6. Two came, but the board counts one.',
      before: 'With one thread, `n++` seems to be one step.',
      trouble: 'With two, one can come in between, and a click is lost. Most of the time all goes well, so tests see nothing.',
      idea: 'See `n++` as what it is: **read, add, write back**. Whoever comes in between works with an old number.',
      like: [
        ['eye', 'Look at the board', 'read n'],
        ['calculator', 'Add one in your head', 'n + 1'],
        ['pencil', 'Write the new number', 'write n'],
      ],
      but: 'People would see each other at the board. Threads know nothing of one another.',
      terms: [
        ['Data race', 'Two threads use the same variable at the same time, and at least one of them writes.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-story-board', caption: 'Nobody makes a mistake, and still the number is wrong.' },
    {
      t: 'reason',
      steps: [
        ['Om and Zoe both did everything right. So why is the board wrong?', 'Zoe wrote a number that was true a moment ago, but not any more.'],
        ['Where exactly can that happen?', 'Between reading and writing. In that gap, somebody else can write.'],
        ['Isn’t `n++` one single step?', 'It looks like one. The machine reads n, adds 1, and writes it back: three steps with two gaps.'],
        ['Why do my tests find nothing?', 'The gaps are tiny. Mostly nobody comes in between. With a million clicks, somebody does.'],
        ['What are the three things it takes?', 'The same variable, at the same time, and at least one who writes.'],
        ['What is it called, and what is the simplest way out?', 'A **data race**. The simplest way out: share nothing, let each count alone, and add up after `join`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-race', caption: 'Try AAABBB, then find another order that loses a click.' },
    { t: 'syntax', id: 'shared', title: 'What is shared, and what is not' },
    {
      t: 'recipe',
      title: 'How to find a race, and what to do about it',
      steps: [
        ['List what more than one thread can reach.', 'Only that is in danger. Local variables are safe.'],
        ['Is it only read? Then leave it.', 'Reading changes nothing, so nobody can disturb.'],
        ['Does one of them write? Then give each thread its own copy.', 'What isn’t shared needs no guard.'],
        ['Put the parts together after `join`.', 'From then on only one thread is working.'],
        ['If it must be shared, use a mutex or an atomic.', 'They are on the next two pages.'],
      ],
    },
    {
      t: 'lab',
      id: 'lost',
      title: 'Slow hands',
      ask: {
        q: 'Two threads read n, sleep a moment, then write back one more. What is n?',
        options: ['2', '0', '1'],
        miss: ['Both read 0 before anyone has written.', 'Both do write. They write the same number.', ''],
        answer: 2,
        why: 'Each one saw 0 and wrote 1. The sleep makes it happen every time; without it, only sometimes.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Two clicks at the same moment, step by step.',
      lab: 'lost',
      rows: [
        { do: 'Two threads, a and b, start with the same number.', now: { n: '0' } },
        { do: 'a reads n into its own r.', now: { n: '0', r: '0 in a' } },
        { do: 'a sleeps. b reads n too, and it is still 0.', now: { n: '0', r: '0 in b' } },
        { do: 'a wakes up and writes 0 + 1.', now: { n: '1' } },
        { do: 'b wakes up and also writes 0 + 1.', now: { n: '1' } },
        { do: 'Two clicks, but the count says one.', out: '1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is it a race?',
          ask: 'Two threads read the same vector. Each writes its sum into a variable of its own. Is that a race?',
          work: ['The vector is shared, but nobody writes to it.', 'The two sums are written, but each by one thread only.', 'One of the three things is missing each time.'],
          answer: 'No.',
        },
        {
          title: 'The smallest number',
          ask: 'Two threads each do `n++` twice, starting from 0. Four clicks. Can n be 3 at the end?',
          work: ['If nobody comes in between, n is 4.', 'If both read the same number once, one click is lost.', 'It can even be 2.'],
          answer: 'Yes. One lost click is enough.',
        },
        {
          title: 'One after the other',
          ask: 'A does all three steps, then B. What is n?',
          algo: 'pl-cpp-thr-race',
          input: { s: 'AAABBB' },
          answer: '2. This order goes well, and that is why tests often find nothing.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A machine that hurt people', 'Errors of this kind were among the causes of the Therac-25 radiation accidents, 1985 to 1987.'],
        ['Two buyers, one seat', 'Both see it free, and both pay.'],
        ['Everything that is counted', 'Visitors, likes, stock.'],
      ],
      avoid: [
        'Nothing is shared: each thread has its own data. Then there is no race.',
      ],
    },
    { t: 'breakit', id: 'too-soon', title: 'Work out, then print', say: 'It should print 42.' },
    {
      t: 'recap',
      mistakes: [
        ['Running it a thousand times and calling it right.', 'It fails at a customer, with another machine.', 'Build with `-fsanitize=thread`.'],
        ['Making the variable `volatile`.', 'The race is still there.', 'Use `std::atomic` or a mutex.'],
      ],
      points: [
        '`n++` is three steps.',
        'A race needs three things: shared, at the same time, one writes.',
        'In C++ it is undefined behaviour, not only a wrong number.',
      ],
    },
    {
      t: 'make',
      id: 'count-words',
      title: 'Count, then put together',
      task: 'Two threads count words, each half in a map of its own. So nothing is shared, and nothing gets lost. Put both maps together in `total`.',
      tests: [
        { input: 'tea milk tea egg\n', output: 'egg 1\nmilk 1\ntea 2\n' },
        { input: 'a a a a\n', output: 'a 4\n' },
        { input: 'x y\n', output: 'x 1\ny 1\n' },
      ],
      hints: ['Wait for both threads first: two joins.', 'Go through each map: `for (const auto& [word, n] : one)`.', 'A word can be in both maps, so add: `total[word] += n;`'],
      slips: [
        { id: 'overwritten', out: ['egg 1\nmilk 1\ntea 1\n', 'a 2\n', 'x 1\ny 1\n'], say: 'Words that are in both halves are counted too low. The second map replaced the count of the first.' },
        { id: 'first-half', out: ['milk 1\ntea 1\n', 'a 2\n', 'x 1\n'], say: 'Only the words of the first half are there. Whose map is missing?' },
      ],
    },
    { t: 'check', ids: ['thr-ra-steps', 'thr-ra-when', 'thr-ra-read'] },
    {
      t: 'deeper',
      title: 'Worse than a wrong number',
      blocks: [
        {
          t: 'md',
          md: `If two threads touch the same variable, at least one of them writes, and nothing orders them, that is a **data race**. In C++ a data race is undefined behaviour, not just a wrong count. The compiler may assume it never happens.

Such bugs hide: the program works a thousand times, then fails at a customer. Let a tool look for them: \`g++ -fsanitize=thread -g\` runs your program and reports each race with its two lines.

The best cure is to share nothing, as in the task above.

Read more: C++ Core Guidelines [CP.2](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-races). [eel.is/c++draft/intro.races](https://eel.is/c++draft/intro.races).`,
        },
      ],
    },
  ],
}

const mutex: Page = {
  id: 'mutex',
  title: 'mutex: one at a time',
  summary: 'Whoever has the lock may work.',
  plainWords: ['key'],
  blocks: [
    {
      t: 'start',
      title: 'Why one key solves it',
      scene: 'The café has one key for its bathroom, and it hangs at the counter. Whoever has the key goes in. The others wait until it hangs there again.',
      before: 'Without a key, two threads are in the same data at once.',
      trouble: 'Each finds it half changed by the other, and clicks, money or seats get lost.',
      idea: 'Let only the one who holds the **lock** touch the data. Everybody else waits at the door.',
      like: [
        ['key', 'The one key', 'the **mutex**'],
        ['hand', 'You have it in your hand', '`lock_guard`'],
        ['door', 'The bathroom', 'the lines that use the shared data'],
      ],
      but: 'Without the key, that door stays shut. A mutex locks nothing by itself: every thread has to ask for it.',
      terms: [
        ['Mutex', 'Short for "mutual exclusion". Only one thread can hold it at a time.'],
        ['Critical section', 'The lines that only one thread may run at a time.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-story-key', caption: 'Who is waiting, and what are they waiting for?' },
    {
      t: 'reason',
      steps: [
        ['I can’t always avoid sharing. What do I need then?', 'That nobody comes between reading and writing. One at a time.'],
        ['How does the café do it?', 'With one key. Not with a list, not by shouting: whoever has the key goes in.'],
        ['Why does that work?', 'There is only one key, and it can only be in one hand.'],
        ['What must everybody do?', 'Take the key **before** going in, and hang it back afterwards. Really everybody.'],
        ['What if someone runs off with the key?', 'Then all the others wait for ever. So giving it back must not depend on my memory.'],
        ['What are the key and the safe hand in C++?', 'The key is a **mutex**. `std::lock_guard` takes it, and gives it back at the brace, even on an exception.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-lock', caption: 'Try to make them lose a click now.' },
    { t: 'syntax', id: 'lock', title: 'A lock with a brace' },
    {
      t: 'recipe',
      title: 'How to guard data, and why each step is there',
      steps: [
        ['Put the mutex right beside the data.', 'So everyone sees that they belong together.'],
        ['Open a block, and in it make `std::lock_guard lock(m);`.', 'It takes the key, or waits for it.'],
        ['Ask **and** change inside the same block.', 'Otherwise somebody can come in between the two.'],
        ['Close the block as early as you can.', 'At the brace the key goes back, even on an exception.'],
        ['Do this everywhere the data is used.', 'One place without it is enough for a race.'],
      ],
    },
    {
      t: 'lab',
      id: 'free-again',
      title: 'After the brace',
      ask: {
        q: 'A lock_guard is made inside a block. After the block, try_lock asks for the mutex. What is printed?',
        options: ['free', 'taken', 'nothing, it hangs'],
        miss: ['', 'The guard is gone at the brace, and its destructor unlocks.', 'try_lock never waits. It answers at once.'],
        answer: 0,
        why: 'lock_guard is RAII: locked when it is made, unlocked at the brace.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Is the mutex free after the block?',
      lab: 'free-again',
      rows: [
        { do: 'A mutex m is made. Nobody holds it.' },
        { do: 'In the block, lock_guard is made and takes it.' },
        { do: 'The brace: lock_guard is destroyed, and gives it back.' },
        { do: '`try_lock` asks without waiting. It gets the mutex, so the answer is yes.' },
        { do: 'That is printed, and the mutex is unlocked by hand.', out: 'free' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is this safe?',
          ask: '`if (seats > 0) { std::lock_guard lock(m); seats--; }` There is one seat, and two buyers. What can go wrong?',
          work: ['Both look before they take the key, and both see 1.', 'Then they go in, one after the other, and each takes a seat.', 'Take the lock first, then ask, then change.'],
          answer: 'Both get it, and seats is -1.',
        },
        {
          title: 'Too long',
          ask: 'A thread locks, reads a large file for two seconds, and adds one number to the sum. What would you change?',
          work: ['The file is not shared. It needs no lock.', 'While one thread reads, all the others wait.', 'The lock belongs around the one line with the sum.'],
          answer: 'Read the file first, and lock only for the sum.',
        },
        {
          title: 'B comes first',
          ask: 'B begins this time, and A wants to come in too. Does the result change?',
          algo: 'pl-cpp-thr-lock',
          input: { s: 'BABA' },
          answer: 'No. The order changes, the 2 doesn’t.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Money and seats', 'Look whether there is enough, and take it, in one go.'],
        ['Lists used by several threads', 'One puts jobs in, others take them out.'],
        ['Writing to one file', 'So lines of two threads don’t get mixed.'],
      ],
      avoid: [
        'Only one number is shared. `std::atomic` is simpler, and usually quicker.',
        'Each thread has its own data. Then a lock only costs time.',
      ],
    },
    { t: 'breakit', id: 'last-seat', title: 'One seat, two buyers', say: 'One buyer gets the seat, and it should print 0 seats left.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the name: `std::lock_guard{m};`.', 'It locks and unlocks in the same line, and the rest is not guarded.', 'Give it a name: `lock`.'],
        ['Calling `m.lock()` and `m.unlock()` by hand.', 'An exception between them leaves it locked for ever.', 'Use `lock_guard`.'],
      ],
      points: [
        'One mutex, one thread at a time.',
        'lock_guard takes it, and the brace gives it back.',
        'The question and the change belong in the same block.',
        'It protects only if everybody uses it.',
      ],
    },
    { t: 'arrange', id: 'add', title: 'Safe to add', goal: 'Two threads call add, with 5 and with 7. It prints 12 every time.' },
    {
      t: 'make',
      id: 'shop',
      title: 'Everyone wants one',
      task: 'Read the money in the box, a price, and how many buyers there are. Each buyer is a thread and calls `pay`. If the money is not enough, count it as refused. Make `pay` safe.',
      tests: [
        { input: '10 5 3\n', output: '0 left, 1 refused\n' },
        { input: '10 5 2\n', output: '0 left, 0 refused\n' },
        { input: '3 5 2\n', output: '3 left, 2 refused\n' },
      ],
      hints: ['Looking and paying belong together: nobody may come between.', 'Make a `std::lock_guard lock(m);` at the start of `pay`.', 'First look: `if (money < price)`, count it and return. Then `slow()`, then take the money.'],
      slips: [
        { id: 'late-lock', out: ['-5 left, 0 refused\n', '0 left, 0 refused\n', '3 left, 2 refused\n'], say: 'The box is below zero. All three looked while there was still enough, and paid afterwards. Lock before you look.' },
        { id: 'no-lock', out: ['5 left, 0 refused\n', '5 left, 0 refused\n', '3 left, 2 refused\n'], say: 'Several paid, but the box went down only once. They all worked from the same old amount.' },
      ],
    },
    { t: 'check', ids: ['thr-mu-brace', 'thr-mu-two', 'thr-mu-size'] },
    {
      t: 'deeper',
      title: 'Hold it briefly',
      blocks: [
        {
          t: 'md',
          md: `Do as little as possible while you hold the lock. Read the file **before** you lock, and print **after**. All others stand still in between.

Keep the mutex next to what it protects: both private in one class, and every member function locks. Then nobody can forget it. Mark the mutex \`mutable\`, so that const functions can lock too.

To wait until something **happens**, use \`std::condition_variable\` with a condition, not a loop that keeps looking.

Read more: Meyers, *Effective Modern C++*, Item 16. C++ Core Guidelines [CP.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-raii) and [CP.42](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-wait).`,
        },
      ],
    },
  ],
}

const deadlock: Page = {
  id: 'deadlock',
  title: 'Two locks, and none',
  summary: 'Waiting for ever, and how not to.',
  blocks: [
    {
      t: 'start',
      title: 'How two can wait for ever',
      scene: 'Two people want to write. One holds the pen and waits for the ink. The other holds the ink and waits for the pen. Neither lets go.',
      before: 'With one lock this can’t happen: whoever has it can go on and give it back.',
      trouble: 'With two locks, taken in different orders, everything stands still. There is no error message, just silence.',
      idea: 'Take the locks **in the same order** everywhere, or all at once. For a single number, use none.',
      like: [
        ['pencil', 'The pen', 'the first mutex'],
        ['water', 'The ink', 'the second mutex'],
        ['people', 'Each holds one and wants the other', 'two threads'],
      ],
      but: 'People would talk and find a way. Threads wait without end.',
      terms: [
        ['Deadlock', 'Threads wait for each other in a ring, so none can go on.'],
        ['Atomic', 'In one step that can’t be cut in two. `std::atomic<int>` has such a `++`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-story-table', caption: 'Three people. Follow who waits for whom.' },
    {
      t: 'reason',
      steps: [
        ['Each of them did something sensible. Why does nobody write?', 'Each holds what another one needs, and waits. The waiting goes round in a ring.'],
        ['How could the ring be broken?', 'If one of them put something down. But nobody knows that they should.'],
        ['Can we arrange it so that no ring appears?', 'Yes: everyone takes the lower number first. Then somebody waits with empty hands.'],
        ['Why is that enough?', 'Whoever holds the highest number needs nothing higher. They can finish, and so free the next one.'],
        ['What does that mean for two mutexes?', 'All threads take them in the same order. Or I let `std::scoped_lock lock(a, b);` take both.'],
        ['What is it called when I forget?', 'A **deadlock**. And if it is only one number, I need no key at all: **`std::atomic`** does its `++` in one step.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-thr-dead', caption: 'Write `pen, then ink`. The same two threads, and no trouble.' },
    { t: 'syntax', id: 'atomic', title: 'All locks at once, or no lock' },
    {
      t: 'recipe',
      title: 'How to avoid it, and why it works',
      steps: [
        ['Ask whether you need a lock at all.', 'One number or flag: `std::atomic` is enough.'],
        ['Need two mutexes? Take both with `std::scoped_lock lock(a, b);`.', 'It gets both without a deadlock, or waits with none in its hand.'],
        ['If you can’t, fix an order: always a, then b.', 'A ring needs somebody who does it the other way round.'],
        ['Never call unknown code while you hold a lock.', 'It might want a lock as well.'],
      ],
    },
    {
      t: 'lab',
      id: 'atomic',
      title: 'Forty thousand clicks',
      ask: {
        q: 'Four threads add 1 to an atomic n, 10,000 times each. No mutex. What is printed?',
        options: ['a little less than 40000', '40000', 'something else each time'],
        miss: ['That is what a plain int does. For an atomic, ++ is one step.', '', 'The order changes each time, but the sum does not.'],
        answer: 1,
        why: 'For an atomic, n++ cannot be cut in three. No click gets lost.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Four threads count to 10,000 each, with no mutex.',
      lab: 'atomic',
      rows: [
        { do: 'n is an atomic int.', now: { n: '0' } },
        { do: 'Four threads are started. Each adds 1, ten thousand times.' },
        { do: 'When two of them add at the same moment, one is done first and the other after it.' },
        { do: 'So no click gets lost. All four are joined.' },
        { do: '4 × 10,000.', now: { n: '40000' }, out: '40000' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two accounts',
          ask: 'One thread sends money from X to Y, another from Y to X. Each locks its first account, then the second. What can happen?',
          work: ['The first one holds X and wants Y.', 'The second one holds Y and wants X.', '`std::scoped_lock lock(x.m, y.m);` takes both at once.'],
          answer: 'A deadlock.',
        },
        {
          title: 'Is atomic enough?',
          ask: '`sum` and `count` are both atomic. One thread adds 5 to sum, then 1 to count. Another prints `sum / count`. Always right?',
          work: ['Each of the two changes is safe on its own.', 'The other thread can read between them: a new sum, an old count.', 'They belong together, so take one mutex for both.'],
          answer: 'No.',
        },
        {
          title: 'The same order',
          ask: 'B takes the pen first, too. Does B have to wait?',
          algo: 'pl-cpp-thr-dead',
          input: { s: 'pen, then ink' },
          answer: 'Yes, but only until A has written. Then B gets both.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Databases', 'PostgreSQL notices a deadlock by itself, and ends one of the two so that the other can finish.'],
        ['Money from one account to another', 'Two accounts, two locks: take both at once.'],
        ['Counters and "stop" flags', 'An atomic is made for that.'],
      ],
      avoid: [
        'Several values must fit together, such as a sum and a count. Then use one mutex, not two atomics.',
      ],
    },
    { t: 'breakit', id: 'crossed', title: 'Pen and ink', say: 'Both should write, and then it prints 2 letters.' },
    {
      t: 'recap',
      mistakes: [
        ['Locking the same mutex twice in one thread.', 'It waits for itself: undefined behaviour, usually a standstill.', 'Lock once, outside, and call a function that doesn’t lock.'],
        ['Writing `n = n + 1` for an atomic n.', 'That is a read and a write, and a click can get lost between them.', 'Write `n++` or `n += 1`.'],
      ],
      points: [
        'A deadlock is a ring of waiting.',
        'Same order everywhere, or `std::scoped_lock`.',
        'An atomic does one operation on one value without a lock.',
      ],
    },
    {
      t: 'make',
      id: 'primes',
      title: 'Take the next number',
      task: 'Several threads look for primes from 2 up to, but without, `n`. Each takes the next number from the atomic `next`, tests it, and counts. Print how many there are.',
      tests: [
        { input: '30 4\n', output: '10\n' },
        { input: '3 2\n', output: '1\n' },
        { input: '14 3\n', output: '6\n' },
      ],
      hints: ['`int x = next++;` gives every thread another number.', 'Stop when `x >= n`.', 'found is atomic too, so `found++` is safe.'],
      slips: [
        { id: 'skips-two', out: ['9\n', '0\n', '5\n'], say: 'One prime is missing, and it is 2. `++next` hands back the number after the step.' },
        { id: 'end-too', out: ['10\n', '2\n', '6\n'], say: 'Below 3 there is only the prime 2. Your threads test n itself as well.' },
      ],
    },
    { t: 'check', ids: ['thr-de-order', 'thr-de-atomic', 'thr-de-which'] },
    {
      t: 'deeper',
      title: 'Which tool for which job',
      blocks: [
        {
          t: 'md',
          md: `| You have | Take |
|---|---|
| parts that do not touch each other | threads and join, nothing more |
| one number or flag that is shared | \`std::atomic\` |
| several values that belong together | \`std::mutex\` and \`std::lock_guard\` |
| two mutexes at once | \`std::scoped_lock\` |
| one result from work done elsewhere | \`std::async\` |

Two atomics are not one atomic step: between them, others can see a half-finished state. \`volatile\` has nothing to do with threads in C++.

Read more: Meyers, *Effective Modern C++*, Item 40. C++ Core Guidelines [CP.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-lock).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [start, race, mutex, deadlock]
