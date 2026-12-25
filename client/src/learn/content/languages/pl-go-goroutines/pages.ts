import type { Page } from '@/learn/types'

/* Goroutines: the shared words. The Go is in in/go.ts. */

const startPage: Page = {
  id: 'start',
  title: 'Start one, and wait for it',
  summary: 'go starts a function and does not wait.',
  blocks: [
    {
      t: 'start',
      title: 'Why wait for one thing at a time?',
      scene: 'You put rice on, and while it cooks, you cut the vegetables. Before you serve, you look whether everything is ready.',
      before: 'Without this idea, a program asks one server, waits, then asks the next.',
      trouble: 'Three answers of one second each take three seconds. Most of that time, it does nothing.',
      idea: 'Start several works, let them run **side by side**, and **wait at the end** until all are done.',
      like: [
        ['people', 'Someone who does one work', 'a **goroutine**'],
        ['rocket', '“Please begin!”', 'the word **go**'],
        ['number', 'How many are still at work', 'a **WaitGroup**'],
      ],
      but: 'Goroutines are far cheaper than people. You can start thousands.',
      terms: [
        ['Goroutine', 'A function that runs on its own, beside the others.'],
        ['WaitGroup', 'A counter. Wait stops until it is 0.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-story-cook', caption: 'Make the rice slower. When does the whole meal get slower?' },
    {
      t: 'reason',
      steps: [
        ['What do I do while the rice cooks?', 'I could stand beside it. But the rice does not need me.'],
        ['Which works can overlap?', 'Those that don’t need the results of each other.'],
        ['How do I begin a work without staying with it?', 'I say “begin”, and go on with my own next line.'],
        ['What goes wrong if I only do that?', 'I come to the end and serve, and the rice is hard. When main ends, everything ends.'],
        ['What must I know at the end, then?', 'How many are still at work. I count up at each start and down at each end, and wait for 0.'],
        ['What are these two in Go?', '`go f()` starts a **goroutine**, and a `sync.WaitGroup` is the counter.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-start', caption: 'What is wg when the last worker has started?' },
    { t: 'syntax', id: 'go', title: 'go and a WaitGroup' },
    {
      t: 'recipe',
      title: 'How to start work and wait for it',
      steps: [
        ['Make a counter: `var wg sync.WaitGroup`.', 'main must know how many are still at work.'],
        ['Before each start, `wg.Add(1)`.', 'Inside the goroutine it could be too late: main may already be at Wait.'],
        ['Start with `go func() { … }()`, and `defer wg.Done()` as its first line.', 'It counts down on every way out.'],
        ['At the end, `wg.Wait()`.', 'When main ends, all the others end too.'],
      ],
    },
    {
      t: 'lab',
      id: 'who-first',
      title: 'Who is first?',
      ask: {
        q: 'go sleeps 30 ms and then prints A. main prints B right after the go line. What comes out?',
        options: ['A B', 'only B', 'B A'],
        miss: ['main does not wait for the goroutine at the go line.', 'Later in main there is a Wait, so A gets its time.', ''],
        answer: 2,
        why: 'main goes on at once and prints B. A comes 30 milliseconds later.',
      },
    },
    {
      t: 'worked',
      title: 'Who is first? Step by step',
      goal: 'Follow the counter and the two letters.',
      lab: 'who-first',
      rows: [
        { do: 'main adds one and starts the goroutine.', now: { counter: '1' } },
        { do: 'The goroutine sleeps for 30 ms. main goes on at once.', now: { counter: '1' }, out: 'B' },
        { do: 'main comes to Wait. The counter is 1, so it waits.', now: { counter: '1' } },
        { do: 'The goroutine wakes up, prints and counts down.', now: { counter: '0' }, out: 'A' },
        { do: 'Now Wait lets main go on, and the program ends.', now: { counter: '0' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three servers',
          ask: 'Their answers take 1, 3 and 2 seconds. How long do you wait, one by one and side by side?',
          work: ['One by one, the times add up: 1 + 3 + 2 is 6.', 'Side by side, all begin at 0.', 'The last one is there after 3.'],
          answer: '6 seconds, or 3. Side by side, only the slowest one counts.',
        },
        {
          title: 'Nobody waits',
          ask: 'main starts a goroutine that prints tea, and then main is at its end. What do you see?',
          work: ['The goroutine is started, but perhaps it has not run yet.', 'main ends, and the program with it.'],
          answer: 'Most of the time nothing. Wait is missing.',
        },
        {
          title: 'Only one worker',
          ask: 'The animation starts a single worker. Does main still have to wait?',
          algo: 'pl-go-gr-start',
          input: { n: '1' },
          answer: 'Yes. One that is not ready is enough to lose something.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Asking several servers', 'The waiting times overlap instead of adding up.'],
        ['Web servers', 'Each request gets its own goroutine.'],
      ],
      avoid: ['Very small work, such as adding two numbers. Starting a goroutine takes longer than the work.'],
    },
    { t: 'breakit', id: 'gone', title: 'Two greetings', say: 'It should print hello and then bye.' },
    {
      t: 'recap',
      mistakes: [
        ['wg.Add inside the goroutine.', 'main may see 0 and end too early.', 'Add before the go line.'],
        ['Counting on an order.', 'It is different in the next run.', 'Only Wait, or a channel, gives you an order.'],
      ],
      points: [
        'go starts and does not wait.',
        'When main ends, all end.',
        'Add before, Done inside, Wait at the end.',
        'The order is not fixed.',
      ],
    },
    { t: 'arrange', id: 'wait', title: 'Start three and wait', goal: 'Start three workers and wait for all. The last line printed is `all done`.' },
    {
      t: 'make',
      id: 'sleep-sort',
      title: 'Sort by sleeping',
      task: 'A joke, but it works: start a goroutine for each number. It sleeps **20 ms times the number**, then prints it. Wait for all of them.',
      tests: [
        { input: '3 1 2\n', output: '1\n2\n3\n' },
        { input: '5 4\n', output: '4\n5\n' },
        { input: '2\n', output: '2\n' },
      ],
      slips: [
        { id: 'no-wait', out: ['', '', ''], say: 'Nothing is printed. main was finished before the first one woke up.' },
        { id: 'one-by-one', out: ['3\n1\n2\n', '5\n4\n', '2\n'], say: 'They come in the order of the input, so each one waits for the one before. Wait **after** the loop, not inside it.' },
      ],
      hints: ['`var wg sync.WaitGroup`, and `wg.Add(1)` before each go.', 'In the goroutine: `defer wg.Done()`, then sleep, then print.', '`time.Sleep(time.Duration(n) * 20 * time.Millisecond)`'],
    },
    { t: 'check', ids: ['gr-st-main', 'gr-st-add', 'gr-st-order'] },
    {
      t: 'deeper',
      title: 'What does a goroutine cost?',
      blocks: [
        {
          t: 'md',
          md: `A thread of the operating system usually reserves megabytes for its stack. A goroutine begins with 2 KB, and its stack grows when it has to. So a hundred thousand of them are no problem.

There is no way to stop a goroutine from outside, and no number to call it by. You have to tell it to stop, and it has to listen.

Since Go 1.25, a WaitGroup can do the counting for you: \`wg.Go(func() { … })\`.

Read more: the package [sync](https://pkg.go.dev/sync#WaitGroup). Donovan and Kernighan, 8.1 and 8.5. Cox-Buday, *Concurrency in Go*, chapter 3. Bodner, *Learning Go*, chapter 12.`,
        },
      ],
    },
  ],
}

const schedulerPage: Page = {
  id: 'scheduler',
  title: 'Who runs when?',
  summary: 'A few processors share many goroutines.',
  blocks: [
    {
      t: 'start',
      title: 'Who does all this work?',
      scene: 'A bank has four counters and fifty visitors. Whoever must fill in a form steps aside, and the next one comes to the counter.',
      before: 'Without this idea, each work gets its own thread from the operating system.',
      trouble: 'A thread is large, and switching between them is slow. Ten thousand of them bring a computer to its limits.',
      idea: 'Go has a **few places to work** and shares them out. Whoever waits makes room.',
      like: [
        ['bank', 'A counter in the bank', 'a **processor**'],
        ['people', 'The visitors in line', '**goroutines** that are ready'],
        ['form', 'Filling in a form', 'waiting: Sleep, network, channel'],
      ],
      terms: [
        ['Scheduler', 'The part of Go that decides which goroutine runs where.'],
        ['Thread', 'A line of work that the operating system runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-story-bank', caption: 'A fills in a form. Watch the free place at the counter.' },
    {
      t: 'reason',
      steps: [
        ['What does a visitor do at the counter?', 'Talk for a while, and then fill in a form. For the form, nobody needs the counter.'],
        ['Who should stand there meanwhile?', 'The next one in the line.'],
        ['So does everyone need a counter of their own?', 'No. Four of them are enough for fifty visitors, if nobody blocks one.'],
        ['What if someone talks for an hour?', 'Then they are interrupted, so that the others get a turn.'],
        ['Who looks after all this?', 'Someone who knows who is waiting, who is ready, and which place is free.'],
        ['Who is that in Go?', 'The **scheduler**. It shares a few processors among many goroutines, and you never have to call it.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-scheduler', caption: 'Follow G1. When does it run again?' },
    { t: 'syntax', id: 'runtime', title: 'Ask the runtime' },
    {
      t: 'recipe',
      title: 'What the scheduler does',
      steps: [
        ['It gives each processor one goroutine.', 'A processor can do only one thing at a time.'],
        ['Does it wait for something? The next one gets the place.', 'Waiting costs no processor.'],
        ['Does one run for too long? It is interrupted.', 'Everyone gets a turn.'],
        ['Is the waiting over? It goes back into the line.', 'It goes on where it stopped, perhaps on another processor.'],
      ],
    },
    {
      t: 'lab',
      id: 'ten-thousand',
      title: 'Ten thousand sleepers',
      ask: {
        q: '10,000 goroutines are started, and each sleeps 50 ms. How long until all are done?',
        options: ['About 500 seconds', 'Less than a second', 'It runs out of memory'],
        miss: ['That would be one after the other. But they all sleep at the same time.', '', 'With 2 KB each, that is about 20 MB.'],
        answer: 1,
        why: 'A sleeping goroutine uses no processor. All of them wake up at nearly the same time.',
      },
    },
    {
      t: 'worked',
      title: 'Ten thousand sleepers, step by step',
      goal: 'See why it does not take 500 seconds.',
      lab: 'ten-thousand',
      rows: [
        { do: 'Start 10000 goroutines. Each one sleeps for 50 ms.', now: { asleep: '10000' } },
        { do: 'A sleeper needs no processor. So all of them sleep at the same time.', now: { asleep: '10000' } },
        { do: 'After about 50 ms, they wake up and count down.', now: { asleep: '0' } },
        { do: 'All together it took far less than a second.', now: { asleep: '0' }, out: 'less than a second: true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Ten downloads',
          ask: 'Each takes a second, and nearly all of that is waiting. There is one processor. How long do ten take, side by side?',
          work: ['Whoever waits does not need the processor.', 'So all ten can wait at the same time.'],
          answer: 'About a second.',
        },
        {
          title: 'Ten long sums',
          ask: 'Now each keeps a processor busy for a whole second, and there are 2 processors. How long do ten take?',
          work: ['Two of them run at a time.', 'That makes 5 rounds of a second.'],
          answer: 'About 5 seconds. More goroutines would not make it faster.',
        },
        {
          title: 'A short line',
          ask: 'The animation has only 3 goroutines for its 2 processors. Who has to stand in line?',
          algo: 'pl-go-gr-scheduler',
          input: { n: '3' },
          answer: 'Only G3 at first. And it gets its place as soon as G1 waits for an answer.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Work that waits', 'Files, networks, databases: thousands at once are fine.'],
        ['Work that calculates', 'As many goroutines as processors are enough.'],
      ],
      avoid: ['You want pure sums to go faster than your processors allow. More goroutines don’t help there.'],
    },
    { t: 'breakit', id: 'bad-guest', title: 'One bad guest', say: 'One job fails. It should print: job failed, and then: main goes on.' },
    {
      t: 'recap',
      mistakes: [
        ['A recover in main for all goroutines.', 'A panic in one of them ends the whole program.', 'Put a recover into the goroutine itself.'],
        ['Sleeping to get an order.', 'On a busy computer, it goes wrong.', 'Wait with a WaitGroup or a channel.'],
      ],
      points: [
        'Many goroutines share a few processors.',
        'Who waits, makes room.',
        'Sleep stops only this one goroutine.',
        'You don’t know who runs next.',
      ],
    },
    {
      t: 'make',
      id: 'schedule',
      title: 'Play the scheduler',
      task: 'Read the number of processors, then how long each job takes. The next job always goes to the processor that is **free first**. Print when **all** jobs are done. No goroutines needed.',
      tests: [
        { input: '2 3 1 2 2\n', output: '5\n' },
        { input: '1 4 4\n', output: '8\n' },
        { input: '3 5 1 1 1\n', output: '5\n' },
      ],
      slips: [
        { id: 'in-turn', out: ['5\n', '8\n', '6\n'], say: 'You deal the jobs out in turn, like cards. With 5 1 1 1, the fourth job should not wait for the long one.' },
        { id: 'evenly', out: ['4\n', '8\n', '3\n'], say: 'You divide all the work evenly. But one job cannot be cut into pieces.' },
      ],
      hints: ['Keep a slice `free`: for each processor, the time when it is free.', 'For each job, find the place of the smallest value in free.', 'Add the length of the job there. At the end: `slices.Max(free)`.'],
    },
    { t: 'check', ids: ['gr-sc-more', 'gr-sc-block', 'gr-sc-cpu'] },
    {
      t: 'deeper',
      title: 'G, M and P',
      blocks: [
        {
          t: 'md',
          md: `Inside the runtime, a goroutine is a **G**, a thread of the system is an **M**, and a **P** is the right to run Go code. There are as many Ps as processors, unless you set \`GOMAXPROCS\`.

Each P has a line of its own, up to 256 long. If it is empty, the P steals half of the line of another one. This is called *work stealing*.

A goroutine that computes for a long time is interrupted after about 10 ms, so that others get their turn.

If a goroutine waits in a system call, its M waits too, and the P goes on with another M.

Read more: the source of the Go runtime, [proc.go](https://go.dev/src/runtime/proc.go), has a long comment on top. Donovan and Kernighan, 9.8. Cox-Buday, *Concurrency in Go*, chapter 6.`,
        },
      ],
    },
  ],
}

const racePage: Page = {
  id: 'race',
  title: 'Two at the same number',
  summary: 'n++ is three steps. Another can come in between.',
  blocks: [
    {
      t: 'start',
      title: 'Why two at once can lose something',
      scene: 'Two people count visitors on one board. Both read 7. Both think: 8. Both write 8. Two came in, but the board has gone up by one.',
      before: 'Without protection, several goroutines do `n++` on the same number.',
      trouble: 'In a test it is right. In the shop, with many visitors, it is sometimes too small, and nobody can say why.',
      idea: 'Reading, adding and writing must be **one step** that nobody can come between.',
      like: [
        ['number', 'The board', 'a **shared** variable'],
        ['eye', 'Reading, then thinking', 'the first two steps of `n++`'],
        ['lock', 'Nobody comes between', '**atomic**'],
      ],
      terms: [
        ['Race', 'Two goroutines use the same variable at the same time, and at least one of them writes.'],
        ['Atomic', 'In one step. Others see it before or after, never halfway.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-story-board', caption: 'Then type 0: one after the other.' },
    {
      t: 'reason',
      steps: [
        ['What does each of the two do?', 'Read the board, add one in the head, and write the new number.'],
        ['How many steps are that?', 'Three. And between two steps, there is time.'],
        ['What can happen in that time?', 'The other one reads the same old number.'],
        ['Who made the mistake?', 'Neither. Each did it right. Only together they lost one.'],
        ['What would help?', 'If the three steps were a single one, with no gap for anybody to come between.'],
        ['Does Go have that?', 'Yes: `n.Add(1)` with an `atomic.Int64`. Without it, two who write at the same time are a **data race**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-race', caption: 'Find an order that gives 2.' },
    { t: 'syntax', id: 'atomic', title: 'A number that is safe to share' },
    {
      t: 'recipe',
      title: 'How to find and stop a race',
      steps: [
        ['Ask of each variable: who else writes it?', 'If only one goroutine uses it, all is well.'],
        ['One shared number? `atomic.Int64`, and `n.Add(1)`.', 'Read, add and write in one step.'],
        ['Read it with `n.Load()`.', 'Reading in between must be safe as well.'],
        ['Test with `go run -race .`.', 'It reports the races that happen in this run.'],
      ],
    },
    {
      t: 'lab',
      id: 'lost',
      title: 'Read, wait, write',
      ask: {
        q: 'Two goroutines each read n, sleep a little, and write back their value plus 1. n was 0. What is it now?',
        options: ['1', '2', '0'],
        miss: ['', 'Both read the 0 before anyone wrote.', 'Both wrote something. It was the same number twice.'],
        answer: 0,
        why: 'Both read 0, and both write 1. The sleep only makes sure that it always happens.',
      },
    },
    {
      t: 'worked',
      title: 'A visitor gets lost, step by step',
      goal: 'See why 1 comes out, and not 2.',
      lab: 'lost',
      rows: [
        { do: 'n is 0. Two goroutines start.', now: { n: '0' } },
        { do: 'Both read n, and both get 0.', now: { n: '0', 'x of A': '0', 'x of B': '0' } },
        { do: 'Both sleep. Neither knows of the other.', now: { n: '0', 'x of A': '0', 'x of B': '0' } },
        { do: 'One writes 0 + 1.', now: { n: '1', 'x of B': '0' } },
        { do: 'The other also writes 0 + 1. Nothing changes.', now: { n: '1' }, out: '1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The last seat',
          ask: 'One seat is free. Two goroutines do `if free > 0 { free-- }` and sell a ticket. What is the worst that can happen?',
          work: ['Both look: 1 is more than 0.', 'Both sell, and only then does each subtract.'],
          answer: 'Two tickets for one seat. Looking and taking belong together, so this needs a lock.',
        },
        {
          title: 'Only readers',
          ask: 'Ten goroutines read the same price list. Nobody changes it. Is that a race?',
          work: ['A race needs two at the same place, and at least one who writes.', 'Here nobody writes.'],
          answer: 'No. Reading together is safe.',
        },
        {
          title: 'One after the other',
          ask: 'In the animation, A does all three steps, and then B. What is n?',
          algo: 'pl-go-gr-race',
          input: { s: 'AAABBB' },
          answer: '2, as it should be. The program is still wrong: this order was only luck.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting requests', 'A shared atomic number.'],
        ['Finding old mistakes', 'Let your tests run with `-race`.'],
      ],
      avoid: ['Several values that must fit together, such as stock and price. One atomic number is not enough; use a lock.'],
    },
    { t: 'breakit', id: 'three', title: 'Three visitors', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['“It is only n++, that is one step.”', 'Numbers are missing, now and then.', '`n.Add(1)`'],
        ['“My test was right 100 times.”', 'A race needs the right moment.', 'Run it with `-race`.'],
      ],
      points: [
        'n++ is three steps.',
        'Shared, and one writes: that needs protection.',
        'atomic makes one step of it.',
        '-race sees only what happens in this run.',
      ],
    },
    {
      t: 'make',
      id: 'count-words',
      title: 'Count together',
      task: 'Start **one goroutine for each line**. It counts the words of its line and adds them to one shared total. Print the total.',
      tests: [
        { input: 'to be or\nnot to be\n', output: '6\n' },
        { input: 'one\n\ntwo three\n', output: '3\n' },
        { input: 'a b c d e\n', output: '5\n' },
      ],
      slips: [
        { id: 'too-soon', out: ['0\n', '0\n', '0\n'], say: 'The total is printed before anyone has added to it. Wait first.' },
        { id: 'lines', out: ['2\n', '3\n', '1\n'], say: 'You count the lines. Add the number of **words** in each line.' },
      ],
      hints: ['`var total atomic.Int64` can be used by many at once.', 'The words of a line: `len(strings.Fields(line))`.', '`total.Add(int64(…))` in the goroutine, `total.Load()` after the Wait.'],
    },
    { t: 'check', ids: ['gr-ra-what', 'gr-ra-detect', 'gr-ra-read'] },
    {
      t: 'deeper',
      title: 'Let the tool find it',
      blocks: [
        {
          t: 'md',
          md: `\`go run -race .\` and \`go test -race\` watch every access while the program runs. If two goroutines use the same variable without any order between them, and one of them writes, you get *WARNING: DATA RACE* with both lines. The program runs several times slower then, so use it in tests.

A race is not only a wrong sum. The Go memory model says that a program with a race may read a value that nobody wrote, for strings and slices for example. There are no harmless races.

A map stops by itself: *fatal error: concurrent map writes*.

Read more: [Data Race Detector](https://go.dev/doc/articles/race_detector) and [The Go Memory Model](https://go.dev/ref/mem). Donovan and Kernighan, 9.1 and 9.6. Harsanyi, *100 Go Mistakes*, number 58.`,
        },
      ],
    },
  ],
}

const ownPage: Page = {
  id: 'own',
  title: 'A place for everyone',
  summary: 'What is not shared needs no protection.',
  blocks: [
    {
      t: 'start',
      title: 'Why each one needs a place',
      scene: 'Four children paint one picture each. If all paint on one sheet, they fight over it. With a sheet for each, nobody waits.',
      before: 'Without places, all append their results to one slice.',
      trouble: 'The order is by chance. And two who append at the same moment overwrite each other.',
      idea: 'Prepare **as many places as there are works**. Each goroutine writes only into its own.',
      like: [
        ['people', 'One child', 'a **goroutine**'],
        ['page', 'A sheet for each', '`out[i]`'],
        ['eye', 'Looking at them at the end', 'main, after **Wait**'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-story-sheets', caption: 'They finish in any order. Do the sheets change places?' },
    {
      t: 'reason',
      steps: [
        ['What do the children fight over?', 'The single sheet. Not over the time, and not over the colours.'],
        ['What if each has a sheet?', 'Then nobody is in the way of anybody, and nobody has to wait.'],
        ['How many sheets do I need?', 'One for each child. I know that number before they begin.'],
        ['How do I know later whose picture it is?', 'The sheets have numbers, and each child has the same number as their sheet.'],
        ['When may I look at them?', 'When all are done. Before that, a picture may be only half finished.'],
        ['What is that in Go?', 'A slice with **a place for each goroutine**: `out[i] = …`, then `wg.Wait()`, and only then read.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gr-own', caption: 'Change the seconds. Does the last line change?' },
    { t: 'syntax', id: 'own', title: 'One place per goroutine' },
    {
      t: 'recipe',
      title: 'How to give everyone a place',
      steps: [
        ['Make the places first: `out := make([]int, len(xs))`.', 'Afterwards the slice no longer grows or moves.'],
        ['Start one goroutine for each i.', 'i says which place is its own.'],
        ['In it: `out[i] = f(x)`.', 'Nobody else writes there, so no lock is needed.'],
        ['Wait for all, then read.', 'Before that, some places may still be empty.'],
      ],
    },
    {
      t: 'lab',
      id: 'together',
      title: 'How long in all?',
      ask: {
        q: 'Three goroutines sleep 30, 60 and 90 ms. main waits for all three. How long does it take?',
        options: ['about 180 ms', 'about 30 ms', 'about 90 ms'],
        miss: ['That is one after the other.', 'The Wait does not end with the first one.', ''],
        answer: 2,
        why: 'They sleep at the same time. The slowest one decides.',
      },
    },
    {
      t: 'worked',
      title: 'Three waits at once, step by step',
      goal: 'See how long 30, 60 and 90 ms take together.',
      lab: 'together',
      rows: [
        { do: 'Start three goroutines.', now: { 'at work': '3' } },
        { do: 'After 30 ms, the first is done.', now: { 'at work': '2' } },
        { do: 'After 60 ms, the second.', now: { 'at work': '1' } },
        { do: 'After 90 ms, the third. The longest one decides, and not the sum of 180.', now: { 'at work': '0' }, out: 'true true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A million numbers',
          ask: 'Four goroutines add up a quarter each. Where do they put their sums?',
          work: ['Make `sums` with 4 places.', 'Goroutine i writes only into `sums[i]`.', 'After Wait, main adds the four numbers.'],
          answer: 'Each into its own place. No lock is needed, and main has only 4 numbers to add.',
        },
        {
          title: 'The same number twice',
          ask: 'By mistake, two goroutines both write into `out[0]`. What then?',
          work: ['Two of them write to one place.', 'The later one wins, and nobody knows which that is.'],
          answer: 'A race, as with a single variable. The idea works only if all numbers are different.',
        },
        {
          title: 'The first is ready first',
          ask: 'The three works take 1, 2 and 3 seconds. Is anything different in out?',
          algo: 'pl-go-gr-own',
          input: { ms: '1, 2, 3' },
          answer: 'No. out is the same, whoever finishes first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Loading ten pictures', 'Each goes into its own place, and the order is right by itself.'],
        ['Adding up a long list', 'One piece for each goroutine, and the parts are added at the end.'],
      ],
      avoid: ['The number of results is not known before. Then send them through a channel.'],
    },
    { t: 'breakit', id: 'append', title: 'Squares in order', say: 'It should print [1 4 9].' },
    {
      t: 'recap',
      mistakes: [
        ['Appending from several goroutines.', 'Results are lost or in the wrong order.', 'A place for each: `out[i] = …`'],
        ['Reading out before Wait.', 'Zeros in some places.', '`wg.Wait()` first.'],
      ],
      points: [
        'What is not shared needs no lock.',
        'Make all places before you start.',
        'Read only after Wait.',
        'The longest work decides how long it takes.',
      ],
    },
    { t: 'arrange', id: 'lengths', title: 'Lengths, all at once', goal: 'Compute the length of each word in its own goroutine, all at the same time. Print `[3 4 2] true`.' },
    {
      t: 'make',
      id: 'parts',
      title: 'Add up in parts',
      task: 'Read `k`, then numbers. Cut the numbers into pieces of **k**, and the last piece may be shorter. Add up each piece in its **own goroutine**. Print the sums of the pieces in order, and then the total.',
      tests: [
        { input: '2 1 2 3 4 5\n', output: '[3 7 5]\n15\n' },
        { input: '3 10 20 30\n', output: '[60]\n60\n' },
        { input: '1 7 8\n', output: '[7 8]\n15\n' },
      ],
      slips: [
        { id: 'no-rest', out: ['[3 7]\n10\n', '[60]\n60\n', '[7 8]\n15\n'], say: 'The 5 is lost. The last piece may be shorter than k.' },
        { id: 'running-sum', out: ['[3 10 15]\n15\n', '[60]\n60\n', '[7 15]\n15\n'], say: 'Each piece should be added up on its own, from 0.' },
      ],
      hints: ['`slices.Collect(slices.Chunk(xs, k))` gives you the pieces.', 'Make `sums := make([]int, len(pieces))` before you start.', 'Goroutine i writes only to `sums[i]`. After the Wait, add them up.'],
    },
    { t: 'check', ids: ['gr-ow-slot', 'gr-ow-speed', 'gr-ow-read'] },
    {
      t: 'deeper',
      title: 'How much faster is it?',
      blocks: [
        {
          t: 'md',
          md: `Waiting gets faster with goroutines, however many processors you have: a hundred downloads take about as long as the slowest one. Computing gets faster only up to the number of processors.

Tiny pieces make it slower. To start a goroutine and wait for it takes about as long as adding a few hundred numbers. So give each one a good piece of work.

And not all work can be shared out. If a tenth of it must be done in order, no number of processors makes it more than ten times faster. This is *Amdahl's law*.

If something may fail, look at \`errgroup\` in \`golang.org/x/sync\`: a WaitGroup that also keeps the first error.

Read more: [errgroup](https://pkg.go.dev/golang.org/x/sync/errgroup). Cox-Buday, *Concurrency in Go*, chapters 1 and 4. Donovan and Kernighan, 8.5.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [startPage, schedulerPage, racePage, ownPage]
