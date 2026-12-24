import type { Page } from '@/learn/types'

/* Threads: the shared words. The Rust is in in/rust.ts. */

const spawn: Page = {
  id: 'spawn',
  title: 'Two at the same time',
  summary: 'spawn starts a thread, move gives it values, join waits.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-thr-spawn' },
    { t: 'syntax', id: 'spawn', title: 'Start, and wait' },
    {
      t: 'lab',
      id: 'scope',
      title: 'Borrow instead of move',
      ask: {
        q: 'Inside thread::scope, two threads borrow halves of v, without move. What happens?',
        options: ['The compiler refuses it: v is only borrowed', 'It prints 10', 'It prints 3 or 7, whoever is faster'],
        miss: ['scope waits for its threads, so the borrow is safe.', '', 'Both results are joined and added.'],
        answer: 1,
        why: 'scope ends only when all its threads have. So v is sure to live long enough.',
      },
    },
    { t: 'breakit', id: 'borrow', title: 'Greetings from a thread', say: 'It should print hello Om.' },
    {
      t: 'make',
      id: 'halves',
      title: 'Split the work',
      task: 'Write `halves`: one thread adds up the first half of v, another one the second. Cut at `v.len() / 2`. main prints both sums and the total.',
      tests: [
        { input: '1 2 3 4\n', output: '3 7 10\n' },
        { input: '5 1 1\n', output: '5 2 7\n' },
        { input: '9 8\n', output: '9 8 17\n' },
      ],
      hints: ['`let (a, b) = v.split_at(v.len() / 2);` gives two slices.', 'In `thread::scope(|s| { … })`: `let x = s.spawn(|| a.iter().sum::<i32>());`', 'Spawn both first. Then `(x.join().unwrap(), y.join().unwrap())`.'],
      slips: [
        { id: 'same', out: ['3 3 6\n', '5 5 10\n', '9 9 18\n'], say: 'Both threads add up the first half. The second one should take the other slice.' },
        { id: 'whole', out: ['10 10 20\n', '7 7 14\n', '17 17 34\n'], say: 'Each thread adds up everything. Give each one half.' },
      ],
    },
    { t: 'check', ids: ['thr-sp-move', 'thr-sp-join', 'thr-sp-order'] },
    {
      t: 'deeper',
      title: 'How many threads?',
      blocks: [
        {
          t: 'md',
          md: `About as many as the machine has cores: \`thread::available_parallelism()\` tells. More of them only take turns. A thread costs some memory and about ten microseconds to start, so it is worth it only for real work.

The crate **rayon** does the splitting for you: \`v.par_iter().sum()\`. For thousands of connections that mostly wait, take \`async\` with **tokio** instead of threads.

If a thread panics, the others go on. \`join\` then gives an \`Err\`.

Read more: *The Rust Programming Language*, [Threads](https://doc.rust-lang.org/book/ch16-01-threads.html). [thread::scope](https://doc.rust-lang.org/std/thread/fn.scope.html). Mara Bos, [Rust Atomics and Locks](https://marabos.nl/atomics/), chapter 1. Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 19.`,
        },
      ],
    },
  ],
}

const mutex: Page = {
  id: 'mutex',
  title: 'Share it: Arc and Mutex',
  summary: 'The value lies inside the lock, so nobody can go round it.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-thr-mutex' },
    { t: 'syntax', id: 'both', title: 'Arc around, Mutex inside' },
    {
      t: 'lab',
      id: 'thousand',
      title: 'Ten times a hundred',
      ask: {
        q: 'Ten threads add 1 a hundred times each, always with a lock. What is printed?',
        options: ['Something below 1000, each time another number', 'The compiler refuses it: n is shared', '1000'],
        miss: ['That would be so without the lock. And then it would not build.', 'It is shared through an Arc, and changed through a Mutex. That is allowed.', ''],
        answer: 2,
        why: 'No step gets lost, because reading, adding and writing happen under one lock.',
      },
    },
    { t: 'breakit', id: 'loop', title: 'Three threads, one counter', say: 'It should print 3.' },
    { t: 'arrange', id: 'count', title: 'Five threads count', goal: 'Each thread gets its own Arc and adds 1. It prints 5.' },
    {
      t: 'make',
      id: 'word',
      title: 'Count a word',
      task: 'The first line is a word, the others are texts. One thread per text counts how often the word is in it, as a whole word, and adds that to the shared total.',
      tests: [
        { input: 'tea\ntea or tea\ncoffee\nsteam tea\n', output: '3\n' },
        { input: 'a\na b a\nba\n', output: '2\n' },
        { input: 'x\nno\n', output: '0\n' },
      ],
      hints: ['`text.split_whitespace()` gives the words. Count those that are equal to `word`.', '`.filter(|w| *w == word).count()`', '`*total.lock().unwrap() += n;` Count first and lock afterwards. So the threads hardly wait.'],
      slips: [
        { id: 'texts', out: ['2\n', '1\n', '0\n'], say: 'You count the texts that have the word. It may be in one of them twice.' },
        { id: 'part', out: ['4\n', '3\n', '0\n'], say: 'steam has tea in it, but it is not the word tea. Compare whole words.' },
      ],
    },
    { t: 'check', ids: ['thr-mu-arc', 'thr-mu-guard', 'thr-mu-dead'] },
    {
      t: 'deeper',
      title: 'Locks: what can go wrong?',
      blocks: [
        {
          t: 'md',
          md: `Rust rules out the *data race*: two threads at one value at once, and one of them writes. It does not rule out these:

- **Deadlock**: A has lock 1 and wants 2, B has 2 and wants 1. Take several locks always in the same order.
- **Held too long**: the guard lives until its scope ends. Keep that short, or call \`drop(guard)\`.
- **Poisoned**: a thread panicked while it had the lock. Then \`lock()\` gives an \`Err\`. That is why there is an \`unwrap\`.

\`RwLock\` lets many readers in at once. For a single number, \`AtomicU32\` with \`fetch_add\` is faster and needs no lock.

Read more: *The Rust Programming Language*, [Shared state](https://doc.rust-lang.org/book/ch16-03-shared-state.html). [std::sync::Mutex](https://doc.rust-lang.org/std/sync/struct.Mutex.html). *Rust Atomics and Locks*, chapters 1 and 2. *Programming Rust* (2e), chapter 19, "Shared mutable state".`,
        },
      ],
    },
  ],
}

const channel: Page = {
  id: 'channel',
  title: 'Send it: channels',
  summary: 'Values move from thread to thread, one owner at a time.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-thr-channel' },
    { t: 'syntax', id: 'channel', title: 'Two ends' },
    {
      t: 'lab',
      id: 'many',
      title: 'Three senders',
      ask: {
        q: 'Three threads send 1, 2 and 3, each through its own clone of tx. main drops its tx and adds up what comes. What is printed?',
        options: ['6', 'Nothing, the loop never ends', '1, since the others come too late'],
        miss: ['', 'It would be so without drop(tx): then one sender is still there.', 'The loop goes on as long as there is a sender.'],
        answer: 0,
        why: 'The order may differ each time, but the sum does not.',
      },
    },
    { t: 'breakit', id: 'after', title: 'Send, then print', say: 'It should print sent: tea.' },
    { t: 'arrange', id: 'three', title: 'Receive in a loop', goal: 'The thread sends 1, 2 and 3. main prints them: 1 2 3.' },
    {
      t: 'make',
      id: 'order',
      title: 'Back in order',
      task: 'One thread per number squares it and sends the place and the result. They arrive in any order. Put them back, so that main prints the squares in the order of the input.',
      tests: [
        { input: '3 1 2\n', output: '9 1 4\n' },
        { input: '5\n', output: '25\n' },
        { input: '2 3\n', output: '4 9\n' },
      ],
      hints: ['The tuple `(i, y)` tells you the place and the result.', '`out` has a cell for each number already.', 'In the loop: `out[i] = y;`'],
      slips: [
        { id: 'sorted', out: ['1 4 9\n', '25\n', '4 9\n'], say: 'They are sorted by size. They should stand in the order of the input: use i.' },
        { id: 'plain', out: ['3 1 2\n', '5\n', '2 3\n'], say: 'The places are right, but these are not the squares yet.' },
      ],
    },
    { t: 'check', ids: ['thr-ch-end', 'thr-ch-own', 'thr-ch-pick'] },
    {
      t: 'deeper',
      title: 'Share or send?',
      blocks: [
        {
          t: 'md',
          md: `\`mpsc\` means *multiple producer, single consumer*: many may send, one receives.

- **Send** when work flows from one stage to the next. Each value has one owner, and there is nothing to lock.
- **Share** when many need the same state, such as a cache.

Go is known for the saying "Do not communicate by sharing memory; share memory by communicating". Rust lets you do both, and checks both.

\`channel()\` never makes the sender wait, so the queue may grow without end. \`sync_channel(10)\` has room for 10, and then the sender waits. That is called *backpressure*.

Read more: *The Rust Programming Language*, [Message passing](https://doc.rust-lang.org/book/ch16-02-message-passing.html). [std::sync::mpsc](https://doc.rust-lang.org/std/sync/mpsc/). [Effective Go](https://go.dev/doc/effective_go#sharing). *Programming Rust* (2e), chapter 19, "Channels". *Rust Atomics and Locks*, chapter 5.`,
        },
      ],
    },
  ],
}

const safe: Page = {
  id: 'safe',
  title: 'Why the compiler can check it',
  summary: 'Send and Sync say which types are fit for threads.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-thr-safe' },
    { t: 'syntax', id: 'traits', title: 'Two traits without methods' },
    {
      t: 'lab',
      id: 'atomic',
      title: 'Without a lock',
      ask: {
        q: 'Four threads call fetch_add(1) on one AtomicI32, a thousand times each. What is printed?',
        options: ['4000', 'Less than 4000', 'The compiler refuses it: n is not mut'],
        miss: ['', 'fetch_add reads, adds and writes in one step that cannot be split.', 'An atomic may be changed through a &. It is Sync.'],
        answer: 0,
        why: 'The processor has an instruction for it. For one number, this is the fastest safe way.',
      },
    },
    { t: 'breakit', id: 'rc', title: 'Print it elsewhere', say: 'It should print Goa.' },
    {
      t: 'make',
      id: 'transfer',
      title: 'From one account to the other',
      task: 'Write `transfer`: n goes from a to b. If there is not enough in a, nothing happens. The input has a, b and n.',
      tests: [
        { input: '100 50 30\n', output: '70 80\n' },
        { input: '10 0 20\n', output: '10 0\n' },
        { input: '5 5 5\n', output: '0 10\n' },
      ],
      hints: ['Lock both first: `let mut x = a.lock().unwrap();` and the same for b.', 'Look and take under the same lock. Otherwise someone could come between.', '`if *x >= n { *x -= n; *y += n; }`'],
      slips: [
        { id: 'below', out: ['70 80\n', '-10 20\n', '0 10\n'], say: 'There were only 10 in a, and 20 were taken. Look before you take.' },
        { id: 'edge', out: ['70 80\n', '10 0\n', '5 5\n'], say: '5 out of 5 is just enough. Use >= and not >.' },
      ],
    },
    { t: 'check', ids: ['thr-sa-which', 'thr-sa-race', 'thr-sa-own'] },
    {
      t: 'deeper',
      title: 'Fearless, but not careless',
      blocks: [
        {
          t: 'md',
          md: `\`thread::spawn\` asks for \`F: Send + 'static\`: all that goes into the thread must be Send, and may not be borrowed from someone who could end earlier. That is all the magic. The rest is ownership, which you know.

- \`&T\` is Send exactly when \`T\` is Sync.
- A struct is Send if all its fields are. One \`Rc\` in it, and it is not.
- Raw pointers are neither. Who writes \`unsafe impl Send\` promises to have checked it.

What stays open: deadlocks, and the order in which things happen. Two threads that each print a line may do it either way round.

Read more: *The Rust Programming Language*, [Send and Sync](https://doc.rust-lang.org/book/ch16-04-extensible-concurrency-sync-and-send.html). [Rustonomicon: Send and Sync](https://doc.rust-lang.org/nomicon/send-and-sync.html). *Rust Atomics and Locks*, chapters 1 to 3. *Rust for Rustaceans*, chapter 10.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [spawn, mutex, channel, safe]
