import type { Page } from '@/learn/types'

/* Channels: the shared words. The Go is in in/go.ts. */

const handoverPage: Page = {
  id: 'handover',
  title: 'From hand to hand',
  summary: 'A channel passes a value and makes both wait.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ch-handover', caption: 'Who waits the first time, and who the second?' },
    { t: 'syntax', id: 'channel', title: 'Make, send, receive' },
    {
      t: 'lab',
      id: 'done',
      title: 'A channel as a bell',
      ask: {
        q: 'The goroutine prints working and then sends true. main receives, and then prints over. What can come out?',
        options: ['Always working, over', 'Sometimes over comes first', 'Only over'],
        miss: ['', 'main cannot pass the receive before the send, and the send comes after the print.', 'main waits at the receive, so the goroutine gets its time.'],
        answer: 0,
        why: 'The channel puts the two in order. No WaitGroup is needed.',
      },
    },
    { t: 'breakit', id: 'alone', title: 'Send a seven', say: 'It should print 7.' },
    {
      t: 'make',
      id: 'even-odd',
      title: 'Two at work',
      task: 'Read numbers. One goroutine adds up the **even** ones, another the **odd** ones. Each sends its sum over its **own** channel. Print both.',
      tests: [
        { input: '1 2 3 4\n', output: 'even 6\nodd 4\n' },
        { input: '7\n', output: 'even 0\nodd 7\n' },
        { input: '10 -4 5 5\n', output: 'even 6\nodd 10\n' },
      ],
      slips: [
        { id: 'counted', out: ['even 2\nodd 2\n', 'even 0\nodd 1\n', 'even 2\nodd 2\n'], say: 'You count the numbers. Add them up.' },
        { id: 'swapped', out: ['even 4\nodd 6\n', 'even 7\nodd 0\n', 'even 10\nodd 6\n'], say: 'The two sums have changed places. Look at the condition, or at which channel you read first.' },
      ],
      hints: ['`evens, odds := make(chan int), make(chan int)`', 'Each goroutine adds up in a variable of its own, and sends once, at the end.', '`fmt.Println("even", <-evens)`'],
    },
    { t: 'check', ids: ['ch-ha-wait', 'ch-ha-arrow', 'ch-ha-dead'] },
    {
      t: 'deeper',
      title: 'Share by communicating',
      blocks: [
        {
          t: 'md',
          md: `A saying among Go programmers: *Do not communicate by sharing memory; share memory by communicating.* It means: do not let two goroutines use one variable. Hand the value over, and do not touch it afterwards.

The runtime notices only if **all** goroutines wait for ever. Then it says *all goroutines are asleep - deadlock!* If others still run, the one that waits stays there silently. This is a *goroutine leak*.

A nil channel, from \`var ch chan int\`, waits for ever, both when you send and when you receive.

Read more: *Effective Go*, [Channels](https://go.dev/doc/effective_go#channels). Donovan and Kernighan, 8.4. Cox-Buday, *Concurrency in Go*, chapter 3. Hoare, [Communicating Sequential Processes](https://www.cs.cmu.edu/~crary/819-f09/Hoare78.pdf), 1978.`,
        },
      ],
    },
  ],
}

const bufferPage: Page = {
  id: 'buffer',
  title: 'A channel with places',
  summary: 'The sender waits only when all places are full.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ch-buffer', caption: 'Try 1 place and 3 places. When does the sender stop?' },
    { t: 'syntax', id: 'buffered', title: 'How many places?' },
    {
      t: 'lab',
      id: 'len-cap',
      title: 'What is inside?',
      ask: {
        q: 'ch has 3 places. main sends twice and receives once. What are len(ch) and cap(ch)?',
        options: ['1 and 3', '2 and 3', '1 and 1'],
        miss: ['', 'One value was taken out again.', 'cap is the number of places. It never changes.'],
        answer: 0,
        why: 'Two went in and one came out. The number of places stays 3.',
      },
    },
    { t: 'breakit', id: 'one-place', title: 'Two letters', say: 'It should print a b.' },
    { t: 'arrange', id: 'collect', title: 'Collect three results', goal: 'Three goroutines each send one number. Add them up and print 60.' },
    {
      t: 'make',
      id: 'last-k',
      title: 'Only the last ones',
      task: 'Read `k`, then numbers. Keep the **last k** in a channel with k places: if it is full, take the oldest one out first. Print what is left, one per line.',
      tests: [
        { input: '2 5 6 7 8\n', output: '7\n8\n' },
        { input: '3 1 2\n', output: '1\n2\n' },
        { input: '1 9 8 7\n', output: '7\n' },
      ],
      slips: [
        { id: 'first-k', out: ['5\n6\n', '1\n2\n', '9\n'], say: 'These are the first ones. If the channel is full, throw out the oldest, not the new one.' },
        { id: 'gets-stuck', out: [{ stops: 'deadlock' }, '1\n2\n', { stops: 'deadlock' }], say: 'It gets stuck when the channel is full. Make room before you send.' },
      ],
      hints: ['`ch := make(chan int, k)`', 'It is full if `len(ch) == cap(ch)`. Then `<-ch` takes the oldest one out.', 'At the end: `for len(ch) > 0 { fmt.Println(<-ch) }`.'],
    },
    { t: 'check', ids: ['ch-bu-when', 'ch-bu-order', 'ch-bu-size'] },
    {
      t: 'deeper',
      title: 'Which size is right?',
      blocks: [
        {
          t: 'md',
          md: `Begin with 0 or 1. A larger buffer needs a reason, for example: exactly n goroutines send one result each. With n places, none of them can ever get stuck.

A buffer smooths out short bursts. If the receiver is slower all the time, every buffer is full sooner or later.

A channel with k places can also limit how many work at the same time: put a token in before you start, and take one out when you are done. Then at most k are inside.

Read more: the Go spec, [Channel types](https://go.dev/ref/spec#Channel_types). Donovan and Kernighan, 8.4.4 and 8.6. Bodner, *Learning Go*, chapter 12, “Know When to Use Buffered and Unbuffered Channels”.`,
        },
      ],
    },
  ],
}

const closePage: Page = {
  id: 'close',
  title: 'The end of a channel',
  summary: 'The sender closes. Then range knows when to stop.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ch-close', caption: 'Look at the two zeros. How do they differ?' },
    { t: 'syntax', id: 'close', title: 'close, ok and range' },
    {
      t: 'lab',
      id: 'after-close',
      title: 'Ask a closed channel',
      ask: {
        q: 'ch is closed and empty. What does v, ok := <-ch give, for a chan string?',
        options: ['It waits for ever', '"" and false', 'It stops with a panic'],
        miss: ['That is an open, empty channel. A closed one answers at once.', '', 'Only sending to a closed channel is a panic.'],
        answer: 1,
        why: 'You get the zero value of the type, and false.',
      },
    },
    { t: 'breakit', id: 'no-end', title: 'Two numbers, then the end', say: 'It should print 1, 2 and end.' },
    { t: 'arrange', id: 'count', title: 'A source of numbers', goal: 'Write `count`: it returns a channel that gives 1 to n and then ends. Print 1 2 3.' },
    {
      t: 'make',
      id: 'pipeline',
      title: 'Three stations',
      task: 'Build a line: the first goroutine sends the numbers, the second lets only those **above 0** through, the third **doubles** them. main prints what arrives. Use a channel between each two.',
      tests: [
        { input: '3 -1 4\n', output: '6\n8\n' },
        { input: '0 -5\n', output: '' },
        { input: '1 2 3\n', output: '2\n4\n6\n' },
      ],
      slips: [
        { id: 'never-closed', out: [{ stops: 'deadlock' }, { stops: 'deadlock' }, { stops: 'deadlock' }], say: 'The end never comes, so somebody waits for ever. Each station must close its own output when its input ends.' },
        { id: 'zero-too', out: ['6\n8\n', '0\n', '2\n4\n6\n'], say: '0 came through. Only numbers above 0 may pass.' },
      ],
      hints: ['A station: `func double(in <-chan int) <-chan int`.', 'It makes `out`, starts a goroutine that ranges over `in`, and returns `out` at once.', 'In that goroutine: `defer close(out)`.'],
    },
    { t: 'check', ids: ['ch-cl-who', 'ch-cl-send', 'ch-cl-need'] },
    {
      t: 'deeper',
      title: 'Close is a message to everybody',
      blocks: [
        {
          t: 'md',
          md: `A value goes to **one** receiver. The end goes to **all** of them: everyone who waits at a closed channel goes on at once. So \`close(stop)\` is a good way to tell many goroutines that it is over.

You do not have to close a channel to free its memory. Close it only if the receiver needs to know the end.

\`<-chan int\` in a header means: here you can only receive. \`chan<- int\` means: only send. The compiler watches over it, and only a sender may close.

Read more: the Go blog, [Go Concurrency Patterns: Pipelines and cancellation](https://go.dev/blog/pipelines). Donovan and Kernighan, 8.4.2 and 8.4.3. Cox-Buday, *Concurrency in Go*, chapter 4, “Pipelines”.`,
        },
      ],
    },
  ],
}

const workersPage: Page = {
  id: 'workers',
  title: 'A few workers, many jobs',
  summary: 'One channel hands out the work.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ch-workers', caption: 'Make the first job 9 seconds long. Who does the rest?' },
    { t: 'syntax', id: 'pool', title: 'Jobs in, results out' },
    {
      t: 'lab',
      id: 'as-finished',
      title: 'In which order?',
      ask: {
        q: 'Two workers get the jobs 90, 30 and 30, in milliseconds. Each result is printed when it comes. What is the output?',
        options: ['90 30 30', '30 30 90', '30 90 30'],
        miss: ['The first job starts first, but it takes the longest.', '', 'The second worker does both short ones, in 60 ms.'],
        answer: 1,
        why: 'One worker is busy for 90 ms. The other has finished both short jobs by then.',
      },
    },
    { t: 'breakit', id: 'two-closers', title: 'Close the results', say: 'Two workers send 1 and 2. It should print both.' },
    {
      t: 'make',
      id: 'pool',
      title: 'Your own team',
      task: 'Read `k`, then numbers. Start **k workers**. They take the numbers from a channel and call `slow`, which gives the square. Print all the squares in the order of the **input**.',
      tests: [
        { input: '3 1 2 3\n', output: '[1 4 9]\n' },
        { input: '1 4 2\n', output: '[16 4]\n' },
        { input: '2 1 4\n', output: '[1 16]\n' },
      ],
      slips: [
        { id: 'as-they-come', out: ['[9 4 1]\n', '[16 4]\n', '[16 1]\n'], say: 'The results stand in the order in which they were finished. Send the place along with each job.' },
        { id: 'one-each', out: ['[1 4 9]\n', '[16 0]\n', '[1 16]\n'], say: 'Each worker does one job and goes home. It should take jobs until the channel is closed.' },
      ],
      hints: ['Send places, not numbers: `jobs <- i`.', 'A worker: `for i := range jobs { out[i] = slow(xs[i]) }`.', 'After all jobs are sent: `close(jobs)`, then `wg.Wait()`.'],
    },
    { t: 'check', ids: ['ch-wo-end', 'ch-wo-many', 'ch-wo-close'] },
    {
      t: 'deeper',
      title: 'Why not a goroutine for each job?',
      blocks: [
        {
          t: 'md',
          md: `Goroutines are cheap. What they use may not be. A database allows perhaps 20 connections, and a server gets angry about 1000 questions at once. A fixed number of workers keeps that in bounds.

For computing, more workers than processors bring nothing. \`runtime.NumCPU()\` is a good number. For waiting, it can be many more.

The usual end of a pool: main closes \`jobs\`. The workers finish their loops. A small goroutine waits for them with \`wg.Wait()\` and then closes \`results\`. So main can simply range over the results.

Read more: [Go by Example: Worker Pools](https://gobyexample.com/worker-pools). Donovan and Kernighan, 8.6. Cox-Buday, *Concurrency in Go*, chapter 4, “Fan-Out, Fan-In”.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [handoverPage, bufferPage, closePage, workersPage]
