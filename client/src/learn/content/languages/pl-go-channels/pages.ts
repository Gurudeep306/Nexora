import type { Page } from '@/learn/types'

/* Channels: the shared words. The Go is in in/go.ts. */

const handoverPage: Page = {
  id: 'handover',
  title: 'From hand to hand',
  summary: 'A channel passes a value and makes both wait.',
  blocks: [
    {
      t: 'start',
      title: 'Why goroutines need to meet',
      scene: 'One washes the plates, the other dries them. They pass each plate from hand to hand. Whoever is early holds out a hand and waits.',
      before: 'Without this, both use one variable: one writes the value, the other looks whether it is there.',
      trouble: 'How often should it look? And if it looks while the other is still writing, it reads nonsense.',
      idea: 'Hand the value over **directly**. Both must be there. So they also know of each other: now it is done.',
      like: [
        ['hand', 'From hand to hand', 'a **channel**'],
        ['parcel', 'Holding out a plate', '`ch <- 7`'],
        ['eye', 'Taking it', '`<-ch`'],
      ],
      terms: [
        ['Channel', 'A pipe between goroutines, for values of one type.'],
        ['Unbuffered', 'Without places: a value goes over only when both are there.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-story-plates', caption: 'Then type 0: now the one who dries is early.' },
    {
      t: 'reason',
      steps: [
        ['What has to be passed on?', 'A plate. And also the news that it is ready.'],
        ['Could I just put it down somewhere?', 'Then the other one has to look again and again, and may take it while I am still washing it.'],
        ['What if I am early?', 'I hold out the plate, and wait.'],
        ['And if the other one is early?', 'Then there is an empty hand waiting for me.'],
        ['What do we both know afterwards?', 'That the plate has changed hands. Nobody had to look, and nobody had to count.'],
        ['What is that in Go?', 'A **channel**. `ch <- 7` holds a value out, and `x := <-ch` takes it.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-handover', caption: 'Who waits the first time, and who the second?' },
    { t: 'syntax', id: 'channel', title: 'Make, send, receive' },
    {
      t: 'recipe',
      title: 'How to hand something over',
      steps: [
        ['Make the channel: `ch := make(chan int)`.', 'It must be made. A nil channel waits for ever.'],
        ['Start the sender as a goroutine.', 'One goroutine cannot give and take at the same time.'],
        ['Send in it: `ch <- 7`.', 'It waits here until someone takes it.'],
        ['Receive: `x := <-ch`.', 'It waits here until something comes.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Wait until it is done, step by step',
      goal: 'See who waits for whom.',
      lab: 'done',
      rows: [
        { do: 'main makes the channel and starts the goroutine.', now: { main: 'runs' } },
        { do: 'main wants to receive. There is nothing yet, so it waits.', now: { main: 'waits' } },
        { do: 'The goroutine prints its line.', now: { main: 'waits' }, out: 'working' },
        { do: 'It sends true. main takes it, and both can go on.', now: { main: 'runs' }, out: 'over' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Nobody on the other side',
          ask: 'main makes a channel and writes `ch <- 7`. There is no other goroutine. What happens?',
          work: ['The value needs a hand that takes it.', 'The only one who could do that is main, and main stands at this line.'],
          answer: 'Everything stands still. Go sees that and stops with “all goroutines are asleep - deadlock!”.',
        },
        {
          title: 'Two who send',
          ask: 'One goroutine sends 1, another sends 2, on the same channel. main receives twice and adds. What comes out?',
          work: ['Who comes first is not certain.', 'Each value is handed over exactly once.'],
          answer: 'Always 3. The order is by chance, but a sum does not mind.',
        },
        {
          title: 'A zero is a value',
          ask: 'The animation sends 0 and then 5. Does the 0 arrive?',
          algo: 'pl-go-ch-handover',
          input: { xs: '0, 5' },
          answer: 'Yes, like any other value. A channel hands over whatever it gets.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Getting a result back', 'A goroutine sends its sum when it is ready.'],
        ['Saying “I am done”', 'The value does not matter, only the moment.'],
      ],
      avoid: ['Only a number is counted. An atomic number is simpler.'],
    },
    { t: 'breakit', id: 'alone', title: 'Send a seven', say: 'It should print 7.' },
    {
      t: 'recap',
      mistakes: [
        ['Sending and receiving in the same goroutine.', '“all goroutines are asleep - deadlock!”', 'One of the two goes into a goroutine.'],
        ['Nobody ever receives.', 'The sender waits for ever and keeps its memory.', 'Give the channel a place, or make sure that somebody takes it.'],
      ],
      points: [
        'Send and receive wait for each other.',
        'The arrow shows which way the value goes.',
        'A channel has one type.',
        'After the handover, both know that it happened.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a shelf helps',
      scene: 'The cook puts plates on a shelf, and the waiter takes them from there. If the waiter is away, the cook goes on, until the shelf is full.',
      before: 'Without a shelf, both must be there for each plate.',
      trouble: 'If one is sometimes quick and sometimes slow, the other stands still again and again.',
      idea: 'Give the channel some **places**. Small delays no longer matter.',
      like: [
        ['archive', 'The shelf', 'a **buffered** channel'],
        ['ruler', 'How many plates fit', '`cap(ch)`'],
        ['number', 'How many are on it now', '`len(ch)`'],
      ],
      terms: [
        ['Buffered', 'With places. Sending waits only when all are full.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-story-shelf', caption: 'How far does the cook get with 1 place, and with 3?' },
    {
      t: 'reason',
      steps: [
        ['Why does the cook wait when there is no shelf?', 'Each plate needs the waiter at that very moment.'],
        ['Is the waiter too slow?', 'No. On the whole, both are equally fast. Only not at the same moment.'],
        ['What is missing between them?', 'A place where a few plates can stand.'],
        ['What if this place is full?', 'Then the cook waits. That is good, or the plates would pile up without end.'],
        ['And if it is empty?', 'Then the waiter waits, as before.'],
        ['How do I get that in Go?', 'I give the channel some places: `make(chan int, 3)`. It is now **buffered**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-buffer', caption: 'Try 1 place and 3 places. When does the sender stop?' },
    { t: 'syntax', id: 'buffered', title: 'How many places?' },
    {
      t: 'recipe',
      title: 'How to use one',
      steps: [
        ['Give the number of places: `make(chan int, 3)`.', 'It never grows.'],
        ['Send. While there is a place, nobody waits.', 'The value lies there until somebody takes it.'],
        ['Receive. The oldest one comes first.', 'A channel keeps the order.'],
        ['Choose a number with a reason.', 'For example: one place for each result that will come.'],
      ],
    },
    {
      t: 'lab',
      id: 'len-cap',
      title: 'What is inside?',
      ask: {
        q: 'ch has 3 places. main sends twice and receives once. What are len(ch) and cap(ch)?',
        options: ['2 and 3', '1 and 3', '1 and 1'],
        miss: ['One value was taken out again.', '', 'cap is the number of places. It never changes.'],
        answer: 1,
        why: 'Two went in and one came out. The number of places stays 3.',
      },
    },
    {
      t: 'worked',
      title: 'Three places, step by step',
      goal: 'Count what is inside.',
      lab: 'len-cap',
      rows: [
        { do: 'Make a channel with 3 places.', now: { len: '0', cap: '3' } },
        { do: 'Send 1 and 2. Both find a place, so main need not wait.', now: { len: '2', cap: '3' } },
        { do: 'Take one out: the 1, which came first.', now: { len: '1', cap: '3' } },
        { do: 'Print both numbers.', now: { len: '1', cap: '3' }, out: '1 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The third one',
          ask: 'A channel has 2 places, and nobody receives. A goroutine sends 1, 2 and 3. How far does it get?',
          work: ['1 goes into the first place, 2 into the second.', 'For 3 there is no place.'],
          answer: 'It stands still at the 3, until somebody takes the 1.',
        },
        {
          title: 'A cook who is always faster',
          ask: 'The cook makes 3 plates a minute, and the waiter takes 2. The shelf has 10 places. Does it help?',
          work: ['Each minute, one plate more stays on the shelf.', 'After 10 minutes, all places are taken.'],
          answer: 'Only for 10 minutes. A shelf helps with short delays, not against a side that is too slow.',
        },
        {
          title: 'One place more',
          ask: 'The animation gets 3 places for its 4 values. How often does the sender wait?',
          algo: 'pl-go-ch-buffer',
          input: { c: '3' },
          answer: 'Once, at the 4. After that a place is free, and it can go on.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Work that comes in bursts', 'Many orders at noon, and few after it.'],
        ['A limit', 'With 5 places, only 5 can be at work: put one in at the start, take it out at the end.'],
      ],
      avoid: ['To get rid of a deadlock. A larger number only hides it until the day it is full.'],
    },
    { t: 'breakit', id: 'one-place', title: 'Two letters', say: 'It should print a b.' },
    {
      t: 'recap',
      mistakes: [
        ['Hoping that the receiver has it already.', 'It only lies on the shelf.', 'Use no places if you must know.'],
        ['Asking `len(ch)` before you receive.', 'A moment later, it may be wrong.', 'Just receive, or use select.'],
      ],
      points: [
        'With places: send now, take later.',
        'Full: the sender waits. Empty: the receiver waits.',
        'First in, first out.',
        'The number of places never changes.',
      ],
    },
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
    {
      t: 'start',
      title: 'How to say “that was all”',
      scene: 'Boxes come down a belt. The last one has gone, but the packer doesn’t know, and stands there. Someone has to call: “That was all!”',
      before: 'Without an end, you send a special number, such as 0 or -1.',
      trouble: 'One day, a real 0 comes. The receiver stops, and the rest is lost.',
      idea: 'The sender **closes** the channel. What is on the belt still arrives, and then the receiver knows.',
      like: [
        ['person', 'Who puts the boxes on', 'the **sender**'],
        ['loud', '“That was all!”', '`close(ch)`'],
        ['tick', 'Is this a real box?', '**ok**'],
      ],
      terms: [
        ['close', 'Says that no more values will come. It throws nothing away.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-story-belt', caption: 'A box with 0 in it is still a box.' },
    {
      t: 'reason',
      steps: [
        ['Why does the packer still stand there?', 'An empty belt can mean two things: nothing yet, or nothing more.'],
        ['Could one special box mean “the end”?', 'Only if no real box ever looks like that. With numbers, any of them may be real.'],
        ['Who knows that there is nothing more?', 'Whoever puts the boxes on the belt. Not the packer.'],
        ['So who has to say it?', 'The sender, once, after the last box.'],
        ['What about the boxes that are still on their way?', 'They arrive first. Only after them comes the end.'],
        ['How do I say it in Go?', 'With `close(ch)`. Then `for v := range ch` stops by itself, and with `v, ok := <-ch`, ok is false.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-close', caption: 'Look at the two zeros. How do they differ?' },
    { t: 'syntax', id: 'close', title: 'close, ok and range' },
    {
      t: 'recipe',
      title: 'How to end cleanly',
      steps: [
        ['The sender calls `close(ch)` after its last value.', 'Only it knows that nothing more will come.'],
        ['The receiver writes `for v := range ch`.', 'It takes all values, and ends by itself.'],
        ['For one single value: `v, ok := <-ch`.', 'ok is false when it is closed and empty.'],
        ['Write the direction into the header: `<-chan int`.', 'Go then makes sure that a receiver never closes.'],
      ],
    },
    {
      t: 'lab',
      id: 'after-close',
      title: 'Ask a closed channel',
      ask: {
        q: 'ch is closed and empty. What does v, ok := <-ch give, for a chan string?',
        options: ['It waits for ever', 'It stops with a panic', '"" and false'],
        miss: ['That is an open, empty channel. A closed one answers at once.', 'Only sending to a closed channel is a panic.', ''],
        answer: 2,
        why: 'You get the zero value of the type, and false.',
      },
    },
    {
      t: 'worked',
      title: 'After the end, step by step',
      goal: 'Take two values from a channel that had one.',
      lab: 'after-close',
      rows: [
        { do: 'Put tea in, and close. The tea stays inside.', now: { inside: 'tea' } },
        { do: 'Receive: tea comes out, and ok is true.', now: { inside: 'empty' }, out: '"tea" true' },
        { do: 'Receive again. Nothing is there, and nothing will come: the zero value, and ok is false.', now: { inside: 'empty' }, out: '"" false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One more after the end',
          ask: 'The sender calls `close(ch)` and then sends another 5. What happens?',
          work: ['close was a promise: nothing more will come.', 'The 5 breaks it.'],
          answer: 'A panic: send on closed channel. So close comes after the very last value.',
        },
        {
          title: 'Two who send',
          ask: 'Two goroutines send on one channel. Which of them calls close?',
          work: ['If the first one closes when it is done, the other one panics.', 'Neither of them knows when both are done.'],
          answer: 'Neither. A third one waits for both with a WaitGroup, and then closes.',
        },
        {
          title: 'Only a zero',
          ask: 'The animation sends a single 0 and closes. How do you tell it from the zero at the end?',
          algo: 'pl-go-ch-close',
          input: { xs: '0' },
          answer: 'Only with ok: true for the one that was sent, false for the other.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lines of stations', 'Each station ends when the one before it closes.'],
        ['Telling everyone', 'All who wait at a channel wake up when it is closed.'],
      ],
      avoid: ['Nobody waits for the end. A channel need not be closed; the collector clears it away.'],
    },
    { t: 'breakit', id: 'no-end', title: 'Two numbers, then the end', say: 'It should print 1, 2 and end.' },
    {
      t: 'recap',
      mistakes: [
        ['The receiver closes the channel.', 'The sender panics: “send on closed channel”.', 'Only the sender closes.'],
        ['Closing twice.', 'A panic as well.', 'One place closes, once.'],
      ],
      points: [
        'The sender closes, never the receiver.',
        'What is inside still comes out.',
        'range ends when it is closed and empty.',
        'ok tells a real 0 from the end.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why not one goroutine for each job?',
      scene: 'A thousand letters are to be stamped, and there are three stamps. Three people sit down at one pile. Whoever is ready takes the next letter.',
      before: 'Without this idea, you start one goroutine for each of a thousand jobs.',
      trouble: 'All thousand open a file or ask the same server at once. The files run out, or the server refuses.',
      idea: 'A **few workers**, **one pile**. Who is free takes the next job. So a slow job holds up only one.',
      like: [
        ['people', 'Three people', 'three **goroutines**'],
        ['pages', 'The pile', 'the channel **jobs**'],
        ['boxes', 'The finished letters', 'the channel **results**'],
      ],
      terms: [
        ['Worker pool', 'A fixed number of goroutines that share the jobs of one channel.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-story-stamps', caption: 'Who takes most of the letters? Give one of them a 9.' },
    {
      t: 'reason',
      steps: [
        ['Why not a thousand people for a thousand letters?', 'There are only three stamps. All the others would stand around, in the way.'],
        ['Then a third of the pile for each of the three?', 'One may get all the slow letters. The other two are done early and sit there.'],
        ['How does nobody sit there idle?', 'Everybody takes the next letter only when the last one is done.'],
        ['Where do they take it from?', 'From one pile that belongs to all.'],
        ['How do they know that it is over?', 'The pile is empty, and nobody will put anything on it any more.'],
        ['What is that in Go?', 'The pile is a channel that is closed at the end. A few goroutines loop with `for j := range jobs`: a **worker pool**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ch-workers', caption: 'Make the first job 9 seconds long. Who does the rest?' },
    { t: 'syntax', id: 'pool', title: 'Jobs in, results out' },
    {
      t: 'recipe',
      title: 'How to build it',
      steps: [
        ['Make two channels: jobs and results.', 'One brings the work, the other takes it away.'],
        ['Start the workers. Each one: `for j := range jobs`.', 'It takes jobs until the channel is closed and empty.'],
        ['Send all jobs, then `close(jobs)`.', 'Now the workers know when to go home.'],
        ['One extra goroutine waits for all, then closes results.', 'Only then is it sure that nobody will send.'],
      ],
    },
    {
      t: 'lab',
      id: 'as-finished',
      title: 'In which order?',
      ask: {
        q: 'Two workers get the jobs 90, 30 and 30, in milliseconds. Each result is printed when it comes. What is the output?',
        options: ['30 30 90', '90 30 30', '30 90 30'],
        miss: ['', 'The first job starts first, but it takes the longest.', 'The second worker does both short ones, in 60 ms.'],
        answer: 0,
        why: 'One worker is busy for 90 ms. The other has finished both short jobs by then.',
      },
    },
    {
      t: 'worked',
      title: 'Three jobs, two workers, step by step',
      goal: 'See why 90 comes last.',
      lab: 'as-finished',
      rows: [
        { do: 'Three jobs lie in the channel.', now: { jobs: '90 30 30' } },
        { do: 'Worker A takes the 90, worker B the first 30.', now: { jobs: '30', A: '90', B: '30' } },
        { do: 'After 30 ms, B is done, and takes the last job.', now: { jobs: 'empty', A: '90', B: '30' } },
        { do: 'After 60 ms, B is done again.', now: { jobs: 'empty', A: '90' } },
        { do: 'After 90 ms, A is done. main has all three.', now: { jobs: 'empty' }, out: '30 30 90' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One pile, or two halves?',
          ask: 'The jobs take 4, 1, 1, 1 and 1 minutes, for two workers. How long does it take with one pile?',
          work: ['A takes the 4.', 'B takes the 1s, one after the other: also 4 minutes.', 'With fixed parts, one would have 4, 1, 1: that is 6 minutes.'],
          answer: '4 minutes.',
        },
        {
          title: 'The right order',
          ask: 'Job 1 takes 3 seconds and job 2 takes 1. The results come as 2, then 1. How do you put them in order?',
          work: ['Send the number of the job along with its result.', 'main puts each result into the place with that number.'],
          answer: 'With `out[r.i] = r.value`. It does not matter who was faster.',
        },
        {
          title: 'Three equal jobs',
          ask: 'The animation gets 2, 2 and 2 seconds for its two workers. When is all done?',
          algo: 'pl-go-ch-workers',
          input: { xs: '2, 2, 2' },
          answer: 'After 4 seconds. One of the two has nothing to do at the end, because a job can’t be cut in two.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Downloads and pictures', 'Never more than, say, 8 at a time.'],
        ['Work for the processor', 'As many workers as there are processors.'],
      ],
      avoid: ['Ten small jobs. One goroutine for each is simpler, and does no harm.'],
    },
    { t: 'breakit', id: 'two-closers', title: 'Close the results', say: 'Two workers send 1 and 2. It should print both.' },
    {
      t: 'recap',
      mistakes: [
        ['Never closing jobs.', 'The workers wait for ever.', '`close(jobs)` after the last job.'],
        ['Expecting the order of the input.', 'They come as they are finished.', 'Send the place along with the result.'],
      ],
      points: [
        'The number of workers is your limit.',
        'Whoever is free takes the next job.',
        'Close jobs when all are sent.',
        'Close results when all workers are done.',
      ],
    },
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
