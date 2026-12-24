import type { Page } from '@/learn/types'

/* Goroutines: the shared words. The Go is in in/go.ts. */

const startPage: Page = {
  id: 'start',
  title: 'Start one, and wait for it',
  summary: 'go starts a function and does not wait.',
  blocks: [
    { t: 'viz', algo: 'pl-go-gr-start', caption: 'What is wg when the last worker has started?' },
    { t: 'syntax', id: 'go', title: 'go and a WaitGroup' },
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
    { t: 'breakit', id: 'gone', title: 'Two greetings', say: 'It should print hello and then bye.' },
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
    { t: 'viz', algo: 'pl-go-gr-scheduler', caption: 'Follow G1. When does it run again?' },
    { t: 'syntax', id: 'runtime', title: 'Ask the runtime' },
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
    { t: 'breakit', id: 'bad-guest', title: 'One bad guest', say: 'One job fails. It should print: job failed, and then: main goes on.' },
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
    { t: 'viz', algo: 'pl-go-gr-race', caption: 'Find an order that gives 2.' },
    { t: 'syntax', id: 'atomic', title: 'A number that is safe to share' },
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
    { t: 'breakit', id: 'three', title: 'Three visitors', say: 'It should print 3.' },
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
    { t: 'viz', algo: 'pl-go-gr-own', caption: 'Change the seconds. Does the last line change?' },
    { t: 'syntax', id: 'own', title: 'One place per goroutine' },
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
    { t: 'breakit', id: 'append', title: 'Squares in order', say: 'It should print [1 4 9].' },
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
