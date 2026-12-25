import type { Page } from '@/learn/types'

/* Threads: the shared words. The Rust is in in/rust.ts. */

const spawn: Page = {
  id: 'spawn',
  title: 'Two at the same time',
  summary: 'spawn starts a thread, move gives it values, join waits.',
  blocks: [
    {
      t: 'start',
      title: 'Two cooks, one dinner',
      scene: 'You cook the sauce while a friend cuts the vegetables. You give your friend the vegetables, and before serving you wait until they’re done.',
      before: 'One thing after the other. A long calculation keeps everything else waiting.',
      trouble: 'In C++ a second thread may go on using a variable whose function has already ended.',
      idea: '`spawn` starts a **thread** with its own work. `move` gives it what it needs, and `join` **waits** for its result.',
      like: [
        ['person', 'The friend', 'a **thread**'],
        ['parcel', 'Here, take the vegetables', '`move`'],
        ['clock', 'Wait before serving', '`join()`'],
      ],
      terms: [
        ['Thread', 'A line of work in the program. Several of them run at the same time.'],
        ['Core', 'A part of the processor that can do one line of work at a time.'],
        ['Handle', 'What `spawn` gives you, so that you can wait for the thread.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-thr-story-kitchen', caption: 'Alone, or with a friend. When can dinner be served?' },
    {
      t: 'reason',
      steps: [
        ['Which work can be done at the same time?', 'Work that doesn’t need the other’s result. The sauce doesn’t wait for the vegetables.'],
        ['What does my friend need from me?', 'The vegetables. And I must not cut them as well at the same moment.'],
        ['Could I leave the kitchen meanwhile?', 'Only if my friend has everything they need. If they use my knife, I can’t just go home with it.'],
        ['When do I need the result?', 'Before serving. If I get there first, I have to wait.'],
        ['How long does it all take, then?', 'As long as the longer of the two jobs, not both added up.'],
        ['What are the three steps called?', '**`spawn`** starts the helper, **`move`** hands over what is needed, **`join`** waits for the result.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-thr-spawn' },
    { t: 'syntax', id: 'spawn', title: 'Start, and wait' },
    {
      t: 'recipe',
      title: 'How to give work away',
      steps: [
        ['Find a piece of work that can stand alone.', 'Two threads that wait for each other all the time gain nothing.'],
        ['Start it: `thread::spawn(move || { … })`.', 'With `move`, the values belong to the thread, so they can’t end too soon.'],
        ['Go on with something else.', 'This is where you win time.'],
        ['Call `join()` before you need the result.', 'It waits, and hands you what the closure gave back.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'The list 2, 9, 4 is added up by the other thread. Who owns it when?',
      algo: 'pl-rust-thr-spawn',
      input: { a: '2 9 4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three downloads',
          ask: 'They take 4, 6 and 5 seconds. How long one after the other, and how long with a thread for each?',
          work: ['One after the other: 4 + 6 + 5.', 'At the same time, the slowest one decides.'],
          answer: '15 seconds against about 6, if the line is fast enough for all three.',
        },
        {
          title: 'Joined too early',
          ask: '`for part in parts { let t = thread::spawn(…); t.join().unwrap(); }` Why is that no faster?',
          work: ['The first is started, and at once waited for.', 'Only then does the second start.', 'So never do two run at the same time.'],
          answer: 'Start all of them first and keep the handles in a list. Then join them.',
        },
        {
          title: 'A list with one number',
          ask: 'v is only [7]. Is the thread worth it?',
          algo: 'pl-rust-thr-spawn',
          input: { a: '7' },
          answer: 'It gives the right answer, 7. But starting it took far longer than adding.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Large calculations', 'Cut the work into as many parts as there are cores.'],
        ['Not blocking', 'The window still reacts while something is being loaded.'],
        ['Several inputs', 'One thread listens, another works.'],
      ],
      avoid: [
        'Tiny jobs. Starting a thread costs more than adding ten numbers.',
        'Thousands of open connections that mostly wait. Async is made for that.',
      ],
    },
    { t: 'breakit', id: 'borrow', title: 'Greetings from a thread', say: 'It should print hello Om.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `join`.', 'The program ends, and the thread’s output is missing.', 'When `main` ends, all threads end. Keep the handle and call `join`.'],
        ['Reading the order of the prints as fixed.', 'Another order today than yesterday.', 'Only `join` and locks fix an order.'],
      ],
      points: [
        'spawn starts, move gives, join waits.',
        'When main ends, everything ends.',
        '`thread::scope` lets threads borrow, since it waits for them.',
      ],
    },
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
    {
      t: 'start',
      title: 'One key for one room',
      scene: 'Two people write at the same moment on the same line of a list. Afterwards nobody can read it. One key for the room would have been enough.',
      before: 'The lock lies next to the data. Everyone has to remember to take it first.',
      trouble: 'Someone forgets. In 2003 two processes wrote at once in a control room. The alarm failed silently, before a huge blackout.',
      idea: 'In Rust the value lies **inside** the lock. Only whoever holds the lock gets to it. The way past the lock doesn’t exist.',
      like: [
        ['lock', 'The room with one key', '`Mutex<T>`'],
        ['key', 'You hold the key', 'the guard from `lock()`'],
        ['people', 'Everyone knows the room', '`Arc`, shared by the threads'],
      ],
      terms: [
        ['Mutex', 'Short for mutual exclusion: only one at a time.'],
        ['Guard', 'What `lock()` gives you: the way to the value. When it ends, the lock opens.'],
        ['Arc', 'Like Rc, but with a count that is safe between threads.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-thr-story-board', caption: 'Two people add one each. Try it without the key, then with it.' },
    {
      t: 'reason',
      steps: [
        ['What does “add one” consist of?', 'Three things: read the number, work out the next, write it down.'],
        ['What can happen in between?', 'Someone else reads the old number as well. Then both write the same, and one of the two is lost.'],
        ['What would help?', 'That nobody can come between the first and the last of the three.'],
        ['How do people manage that with a room?', 'There is one key. Whoever has it is alone inside, and the others wait at the door.'],
        ['What if someone goes in without the key?', 'Then it was no use. So it mustn’t be possible: the number lies **in** the room, not beside it.'],
        ['What is that room called?', 'A **`Mutex`**. `lock()` gives you the key, and when it goes out of scope the door is open again.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-thr-mutex' },
    { t: 'syntax', id: 'both', title: 'Arc around, Mutex inside' },
    {
      t: 'recipe',
      title: 'How to share a changing value',
      steps: [
        ['Put it in: `Arc::new(Mutex::new(0))`.', 'Mutex for one at a time, Arc for several owners.'],
        ['Give each thread a clone of the Arc.', 'All of them lead to the same lock.'],
        ['`let mut g = n.lock().unwrap();`', 'Here a thread waits until it’s its turn.'],
        ['Change it: `*g += 1;`.', 'You have the value for yourself now.'],
        ['Let the guard end soon, at a `}`.', 'The others are waiting.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'B comes first, step by step',
      goal: 'This time B gets the lock first. Is the result another one?',
      algo: 'pl-rust-thr-mutex',
      input: { s: 'B' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The bank transfer',
          ask: 'There are 100 in the account. Two machines pay out 80 at the same moment. Both check first. What must one lock cover?',
          work: ['With a lock for each step, both read 100 and both say: enough.', 'So checking and taking off belong together, under one lock.'],
          answer: 'Both steps. Then the second one sees 20 and refuses.',
        },
        {
          title: 'Locked twice',
          ask: '`let a = m.lock().unwrap(); let b = m.lock().unwrap();` in the same thread. What happens?',
          work: ['a has the key and keeps it up to the brace.', 'The second `lock` waits for that key.', 'But the only one who could give it back is waiting.'],
          answer: 'It never goes on, or it panics. Rust doesn’t find this for you. Let a go first: `drop(a);`',
        },
        {
          title: 'Why Arc as well?',
          ask: 'Two threads need one `Mutex`. Why is `move` alone not enough?',
          work: ['`move` gives the Mutex to the first thread.', 'Nothing is left for the second one.', 'Each needs an owner of its own for the same room.'],
          answer: '`Arc` counts the owners, so each thread gets one. The `Mutex` sees to it that they take turns.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Shared counters and lists', 'Visits to a page, jobs that are done.'],
        ['One connection for many', 'Only one may speak at a time.'],
        ['`RwLock`', 'Many readers or one writer, when reading is much more frequent.'],
      ],
      avoid: [
        'Only a number is counted. `AtomicI32` does that without a lock.',
        'You could send the values instead. The next page shows how.',
      ],
    },
    { t: 'breakit', id: 'loop', title: 'Three threads, one counter', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Locking twice in the same thread.', 'The program stands still forever, or stops.', 'Let the first guard end: a block of its own, or `drop(g)`.'],
        ['Thread 1 takes lock A then B, thread 2 takes B then A.', 'Both wait for each other: a deadlock.', 'Take locks in the same order everywhere.'],
      ],
      points: [
        'The value lies inside the lock.',
        'The guard’s end opens it, by itself.',
        'Hold it only as long as you need.',
      ],
    },
    { t: 'arrange', id: 'count', title: 'Five threads count', goal: 'Each thread gets its own Arc and adds 1. It prints 5.' },
    {
      t: 'make',
      id: 'word',
      title: 'Count a word',
      task: 'The first line is a word, the others are texts. `count` says how often the word is in a text. Let one thread per text do that, and add it to a total that all of them share.',
      tests: [
        { input: 'tea\ntea or tea\ncoffee\nsteam tea\ntea tea\n', output: '5\n' },
        { input: 'a\na b a\nba\n', output: '2\n' },
        { input: 'x\nno\n', output: '0\n' },
      ],
      hints: ['At the top `use std::sync::{Arc, Mutex};` and `use std::thread;`. Then `let total = Arc::new(Mutex::new(0));`, and in the loop a clone of it and of the word.', 'In the thread, count first, and then `*total.lock().unwrap() += n;`. So the threads hardly wait.', 'Keep what `thread::spawn` gives you in a list, and `join` all of them before you print.'],
      slips: [
        { id: 'ones', out: ['4\n', '2\n', '1\n'], say: 'You add 1 for each text. Add the n that was counted in it.' },
        { id: 'own-total', out: ['0\n', '0\n', '0\n'], say: 'Each thread had a total of its own. Make one before the loop, and clone the Arc.' },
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
    {
      t: 'start',
      title: 'The conveyor belt',
      scene: 'In a kitchen, plates go on a belt. One person puts them on, another takes them off at the far end. Nobody reaches for the same plate.',
      before: 'Both write into one shared list, with a flag that says: something new is there.',
      trouble: 'Who clears the flag? And who may still change a plate that’s already on its way?',
      idea: 'A **channel** passes values from thread to thread. After `send` the value is no longer yours, so it has **one owner** at any time.',
      like: [
        ['hand', 'Put it on the belt', '`tx.send(x)`'],
        ['route', 'The belt', 'the channel'],
        ['inbox', 'Take it off at the end', '`for x in rx`'],
      ],
      terms: [
        ['Channel', 'A line between threads: put in here, take out there, in the same order.'],
        ['Sender, receiver', 'The two ends, often called `tx` and `rx`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Where does trouble begin with two people and one plate?', 'When both have their hands on it at the same time.'],
        ['Do they have to?', 'No. First the one has it, then the other. In between it is on its way.'],
        ['What must the first one do after putting it down?', 'Let go. Whoever still salts a plate on the belt ruins it for the other.'],
        ['Does the second one have to ask when something comes?', 'No. They stand at the end of the belt and wait for the next plate.'],
        ['How do they know that nothing more will come?', 'When nobody is left who could put something on the belt.'],
        ['What is this belt called?', 'A **channel**. `send` gives the value away for good, and `recv` gets it at the other end.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-thr-channel' },
    { t: 'syntax', id: 'channel', title: 'Two ends' },
    {
      t: 'recipe',
      title: 'How to build a channel',
      steps: [
        ['`let (tx, rx) = mpsc::channel();`', 'You get both ends at once.'],
        ['Give the sender to the thread, with `move`.', 'There it ends when the work is done.'],
        ['Several senders? `tx.clone()` for each.', 'Many may send, one receives.'],
        ['Receive with `for x in rx`.', 'It waits for the next, and ends when no sender is left.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three other numbers, step by step',
      goal: '8, 3 and 5 go over the belt. When does main know that nothing more comes?',
      algo: 'pl-rust-thr-channel',
      input: { a: '8 3 5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A long list on the belt',
          ask: 'A thread sends a `Vec` with a million numbers. How much is copied?',
          work: ['`send` moves the Vec, just as `=` does.', 'A move takes its address, length and capacity along.', 'The numbers stay where they are on the heap.'],
          answer: 'Three numbers, 24 bytes, and not the million. From now on the receiver owns the list.',
        },
        {
          title: 'Who is first?',
          ask: 'Thread A sends 1 and 2, thread B sends 10. Which orders are possible in main?',
          work: ['What one thread sends stays in its order: 1 before 2.', 'When B gets its turn is open.'],
          answer: '1 2 10, 1 10 2, or 10 1 2. Never the 2 before the 1.',
        },
        {
          title: 'Three times the same',
          ask: '5, 5 and 5 are sent. Does main get three values, or one?',
          algo: 'pl-rust-thr-channel',
          input: { a: '5 5 5' },
          answer: 'Three. A channel passes on every value that was sent, and compares nothing.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Jobs and results', 'Workers send what they’ve finished, and one thread collects it.'],
        ['A log', 'Many threads send lines, one writes them into the file.'],
        ['Slowing down', '`sync_channel(10)` lets the sender wait when ten things are lying there.'],
      ],
      avoid: [
        'All threads need the same value, again and again. Then share it.',
      ],
    },
    { t: 'breakit', id: 'after', title: 'Send, then print', say: 'It should print sent: tea.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `rx.recv()` once, although several values come.', 'Only the first one arrives, the others are lost.', '`for x in rx` takes them all.'],
        ['Expecting an order between two senders.', 'The values come mixed.', 'Only what one sender sends stays in order. Send a number along.'],
      ],
      points: [
        'send moves the value.',
        'The loop over rx ends with the last sender.',
        'Many senders, one receiver.',
      ],
    },
    { t: 'arrange', id: 'three', title: 'Receive in a loop', goal: 'The thread sends 1, 2 and 3. main prints them: 1 2 3.' },
    {
      t: 'make',
      id: 'order',
      title: 'Back in order',
      task: 'One thread per number squares it and sends the place and the result. They arrive in any order. main puts them back into the order of the input. Write the threads, and let the loop end.',
      tests: [
        { input: '3 1 2\n', output: '9 1 4\n' },
        { input: '5\n', output: '25\n' },
        { input: '2 3\n', output: '4 9\n' },
      ],
      hints: ['Each thread needs a sender of its own: `let tx = tx.clone();`', '`thread::spawn(move || tx.send((i, x * x)).unwrap());`, with `use std::thread;` at the top.', '`try_iter` takes only what is there already. `for (i, y) in rx` waits, and ends when no sender is left: `drop(tx);` before it.'],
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
    {
      t: 'start',
      title: 'May this go on the plane?',
      scene: 'At the airport, a sign on a parcel says whether it may fly. Nobody opens each one and thinks about it. The sign decides.',
      before: 'In the manual it says “not safe for threads”. Or it doesn’t say anything.',
      trouble: 'You read it too late, and the mistake shows up once in a thousand runs.',
      idea: 'Two marks on each **type**: `Send`, it may go to another thread; `Sync`, several may look at it at once. The compiler **checks them**.',
      like: [
        ['tag', '“May fly”', '`Send`'],
        ['people', '“Several may look at once”', '`Sync`'],
        ['shield', 'The check at the gate', 'the bound `F: Send` at `spawn`'],
      ],
      terms: [
        ['Send', 'The mark: a value of this type may move to another thread.'],
        ['Sync', 'The mark: references to it may be used by several threads at once.'],
        ['Atomic', 'In one step that nobody can interrupt.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What two things can a thread do with a value?', 'Get it for itself. Or look at it together with others.'],
        ['Is every value fit for both?', 'No. A counter that isn’t protected goes wrong as soon as two people count.'],
        ['Who knows that?', 'Whoever built the type. Those who use it shouldn’t have to find out by themselves.'],
        ['How does the knowledge get to the user?', 'Not through a manual that nobody reads. It must stick to the type, like a sign on a parcel.'],
        ['And who reads the sign?', 'The gate: `spawn` lets nothing through that lacks it. So a mistake shows before the program runs.'],
        ['What are the signs called?', '**`Send`**: may go to another thread. **`Sync`**: several may look at it at once.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-thr-safe' },
    { t: 'syntax', id: 'traits', title: 'Two traits without methods' },
    {
      t: 'recipe',
      title: 'How to read such an error',
      steps: [
        ['Find the type it names.', 'Often it lies deep in a struct, and the message shows the way there.'],
        ['`Rc`? Take `Arc`.', 'Its count is atomic.'],
        ['`RefCell`? Take `Mutex`.', 'It lets the others wait, instead of counting without protection.'],
        ['Don’t write the marks yourself.', 'The compiler works them out from the fields.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other types, step by step',
      goal: 'Arc, Rc and Mutex at the gate: who may pass?',
      algo: 'pl-rust-thr-safe',
      input: { s: 'Arc Rc Mutex' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What sticks to a struct?',
          ask: '`struct Job { id: i32, name: Rc<String> }`. May a Job go to another thread?',
          work: ['i32 may.', '`Rc` may not: its count isn’t made for two threads.', 'One field without the sign is enough.'],
          answer: 'No. With `Arc<String>` instead, it may.',
        },
        {
          title: 'Read the message',
          ask: '`Rc<i32>` cannot be sent between threads safely. What do you do?',
          work: ['An `Rc` was taken into a `move ||`.', 'What you want is one value with several owners, over threads.'],
          answer: 'Take `Arc` instead of `Rc`. The two are used in the same way.',
        },
        {
          title: 'Arc around a RefCell',
          ask: 'Is an `Arc<RefCell<i32>>` fit for two threads? Look at both parts.',
          algo: 'pl-rust-thr-safe',
          input: { s: 'Arc RefCell' },
          answer: 'No. An `Arc` is only as good as what is in it, and a `RefCell` may not be looked at by several. Take `Arc<Mutex<i32>>`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Making old code parallel', 'Firefox computes the styles of a page on several cores, in Rust. Two attempts in C++ had failed.'],
        ['Libraries', 'You needn’t ask whether a type is made for threads. Try it, and the compiler answers.'],
        ['Your own structs', 'If all fields are fit, the struct is too.'],
      ],
      avoid: [
        'Don’t write `unsafe impl Send` to quiet the message. That’s a promise you’d have to prove.',
      ],
    },
    { t: 'breakit', id: 'rc', title: 'Print it elsewhere', say: 'It should print Goa.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking that it prevents every mistake with threads.', 'A deadlock, or a sum in the wrong order.', 'It prevents data races. The order of the work is yours to think about.'],
        ['Taking `Arc<RefCell<T>>`.', '`cannot be shared between threads safely`', 'Arc protects only its own count. Take `Arc<Mutex<T>>`.'],
      ],
      points: [
        'Send: may go. Sync: may be looked at together.',
        'Both are worked out by the compiler.',
        'No data race gets through, but a deadlock can.',
      ],
    },
    {
      t: 'make',
      id: 'helpers',
      title: 'Make it fit for threads',
      task: 'This adds up numbers, all in one thread. Give each job a thread of its own: `thread::spawn(job)`. The compiler will refuse a type. Find the ones that fit. main prints the sum, and how many jobs ran in a helper thread.',
      tests: [
        { input: '3 8 5\n', output: '16 3\n' },
        { input: '7\n', output: '7 1\n' },
        { input: '0 0\n', output: '0 2\n' },
      ],
      hints: ['Read the message: which type “cannot be sent between threads safely”?', '`Rc` becomes `Arc`, and `RefCell` becomes `Mutex`. `borrow_mut()` then is `lock().unwrap()`, and `borrow()` too.', 'Keep what `spawn` gives you in a list, and `join` all of them before you print.'],
      slips: [
        { id: 'alone', out: ['16 0\n', '7 0\n', '0 0\n'], say: 'The sum is right, but main did all the work. Give each job to thread::spawn.' },
        { id: 'own-tally', out: ['0 0\n', '0 0\n', '0 0\n'], say: 'Each thread had a tally of its own. All of them need a clone of the same Arc.' },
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
