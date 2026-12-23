import type { Page } from '@/learn/types'

/* Threads: the shared words. The C++ is in in/cpp.ts. */

const start: Page = {
  id: 'start',
  title: 'Start and join',
  summary: 'Two at the same time.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-thr-start', caption: 'Give main more work than t. Who waits then?' },
    { t: 'syntax', id: 'thread', title: 'Start one, wait for it' },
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
    { t: 'breakit', id: 'no-join', title: 'A little work beside main', say: 'It should print started, and end quietly.' },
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
    { t: 'viz', algo: 'pl-cpp-thr-race', caption: 'Try AAABBB, then find another order that loses a click.' },
    { t: 'syntax', id: 'shared', title: 'What is shared, and what is not' },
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
    { t: 'breakit', id: 'too-soon', title: 'Work out, then print', say: 'It should print 42.' },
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
  blocks: [
    { t: 'viz', algo: 'pl-cpp-thr-lock', caption: 'Try to make them lose a click now.' },
    { t: 'syntax', id: 'lock', title: 'A lock with a brace' },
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
    { t: 'breakit', id: 'last-seat', title: 'One seat, two buyers', say: 'One buyer gets the seat, and it should print 0 seats left.' },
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
    { t: 'viz', algo: 'pl-cpp-thr-dead', caption: 'Write `pen, then ink`. The same two threads, and no trouble.' },
    { t: 'syntax', id: 'atomic', title: 'All locks at once, or no lock' },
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
    { t: 'breakit', id: 'crossed', title: 'Pen and ink', say: 'Both should write, and then it prints 2 letters.' },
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
