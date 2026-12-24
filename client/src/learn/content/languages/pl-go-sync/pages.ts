import type { Page } from '@/learn/types'

/*
 * select, context, locks and once: the shared words. The Go is in in/go.ts.
 * Each page: a scene, why the tool exists, the words, then use, limits and a recap.
 */

const selectPage: Page = {
  id: 'select',
  title: 'Whichever comes first',
  summary: 'You called two taxis. Take the first that comes.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sy-select', caption: 'Let both need the same time. Who wins?' },
    {
      t: 'md',
      md: `- **The problem:** \`<-red\` waits for red only, while blue stands at the door.
- **The idea:** name all channels, and go on with the first that is ready. Each is a *case*, as in switch.`,
    },
    { t: 'syntax', id: 'select', title: 'Several channels at once' },
    {
      t: 'lab',
      id: 'default',
      title: 'Look, but do not wait',
      ask: {
        q: 'look has a default case. ch gets one 5, and look is called three times. How often does it print nothing yet?',
        options: ['Twice', 'Once', 'Never: it waits'],
        miss: ['', 'The 5 is taken out at the second look. The third finds nothing again.', 'With default, select never waits.'],
        answer: 0,
        why: 'Before the 5 comes, and after it was taken.',
      },
    },
    { t: 'breakit', id: 'break', title: 'Leave the loop', say: 'stop is closed at the start. It should print only end.' },
    { t: 'arrange', id: 'until', title: 'Take what comes in 100 ms', goal: 'Print every value from ch. End when `timeout` fires.' },
    {
      t: 'make',
      id: 'fastest',
      title: 'Ask two servers',
      task: 'Read three times: left, right and limit. `server(name, time)` answers after its time. Print the **first** answer, or `too late` if none comes within the limit.',
      tests: [
        { input: '3 9 6\n', output: 'left\n' },
        { input: '9 2 6\n', output: 'right\n' },
        { input: '9 8 4\n', output: 'too late\n' },
      ],
      slips: [
        { id: 'no-limit', out: ['left\n', 'right\n', 'right\n'], say: 'Nobody watches the clock. Add a case for the limit.' },
        { id: 'only-left', out: ['left\n', 'too late\n', 'too late\n'], say: 'You ask only the left server. Give the right one a case too.' },
      ],
      hints: ['One select with three cases.', '`case a := <-server("left", left):`', 'The limit: `case <-time.After(ticks(limit)):`'],
    },
    {
      t: 'md',
      md: `- **Use it** for time limits, stop signals, and several sources.
- **Not needed** for one channel alone.
- **Remember:** one select takes one value. If several are ready, chance decides.`,
    },
    { t: 'check', ids: ['sy-se-both', 'sy-se-default', 'sy-se-empty'] },
    {
      t: 'deeper',
      title: 'nil channels, and why chance decides',
      blocks: [
        {
          t: 'md',
          md: `Why at random? If the first case always won, a busy channel at the top could keep the others waiting for ever.

A case on a nil channel is never ready. So you can switch a case off: when \`a\` is closed, set \`a = nil\`, and the loop goes on with \`b\` alone.

\`select {}\` without cases waits for ever.

Read more: the Go spec, [Select statements](https://go.dev/ref/spec#Select_statements). Donovan and Kernighan, 8.7. Cox-Buday, *Concurrency in Go*, chapter 3, “The select Statement”.`,
        },
      ],
    },
  ],
}

const contextPage: Page = {
  id: 'context',
  title: 'Stop in time',
  summary: 'The guest has left. Tell the kitchen.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sy-context', caption: 'Give the cook more time than needed. What changes?' },
    {
      t: 'md',
      md: `- **The problem:** a visitor closes the page, and the server works on for nobody.
- **Before:** each program had its own stop channel.
- **The idea:** one value, *ctx*, goes along and says when to stop.`,
    },
    { t: 'syntax', id: 'context', title: 'A limit, and how to see it' },
    {
      t: 'lab',
      id: 'child',
      title: 'Parent and child',
      ask: {
        q: 'child is made from parent and may run for an hour. We cancel parent. What does child.Err() say?',
        options: ['nil: it has an hour left', 'context canceled', 'deadline exceeded'],
        miss: ['A child never lives longer than its parent.', '', 'Its own hour is not over yet.'],
        answer: 1,
        why: 'The signal goes down to all children. It never goes up.',
      },
    },
    { t: 'breakit', id: 'deaf', title: 'Stop after 100 ms', say: 'Each step takes 40 ms. It should print step 0, step 1, stopped.' },
    {
      t: 'make',
      id: 'kitchen',
      title: 'As many dishes as possible',
      task: 'Read the limit, then the time of each dish. Cook them one after another and print each time when it is done. At the limit, print `stopped, N left`; otherwise `all done`.',
      tests: [
        { input: '10 3 4 6\n', output: '3\n4\nstopped, 1 left\n' },
        { input: '9 2 2 2\n', output: '2\n2\n2\nall done\n' },
        { input: '3 6 1\n', output: 'stopped, 2 left\n' },
      ],
      slips: [
        { id: 'deaf', out: ['3\n4\n6\nall done\n', '2\n2\n2\nall done\n', '6\n1\nall done\n'], say: 'The cook never looks at ctx. Wait for the dish and for ctx.Done() together.' },
        { id: 'one-less', out: ['3\n4\nstopped, 0 left\n', '2\n2\n2\nall done\n', 'stopped, 1 left\n'], say: 'The dish you were cooking is not finished either. Count it too.' },
      ],
      hints: ['`ctx, cancel := context.WithTimeout(context.Background(), ticks(limit))`', 'For each dish, a select: `time.After(ticks(d))` or `ctx.Done()`.', 'Dish i is not finished: `len(dishes) - i` are left.'],
    },
    {
      t: 'md',
      md: `- **Used in** web servers, database calls and everything that asks over a network.
- **Not for** passing ordinary values. Those are arguments.
- **Remember:** ctx only asks. The work must look.`,
    },
    { t: 'check', ids: ['sy-cx-force', 'sy-cx-cancel', 'sy-cx-place'] },
    {
      t: 'deeper',
      title: 'Customs around ctx',
      blocks: [
        {
          t: 'md',
          md: `ctx is the **first** argument, by custom named \`ctx\`, and does not go into a struct. Each web request brings its own: \`r.Context()\`. It ends when the visitor goes away.

Always call \`cancel\`, best with defer. Otherwise the timer and the link to the parent stay until the time is up. \`go vet\` warns you.

\`errors.Is(err, context.DeadlineExceeded)\` tells a time limit from a cancel.

Read more: the Go blog, [Go Concurrency Patterns: Context](https://go.dev/blog/context). Bodner, *Learning Go*, chapter 14. Harsanyi, *100 Go Mistakes*, 60: “Misunderstanding Go contexts”.`,
        },
      ],
    },
  ],
}

const mutexPage: Page = {
  id: 'mutex',
  title: 'One at a time',
  summary: 'One key, so only one is with the money.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sy-mutex', caption: 'Try 50. May both pay now?' },
    {
      t: 'md',
      md: `- **The problem:** two look at the same 100 rupees, and both spend them.
- **The idea:** a room with one key. Change things while you hold it.
- **The word:** *mutex* is short for mutual exclusion: one inside, others outside.`,
    },
    { t: 'syntax', id: 'mutex', title: 'Lock and Unlock' },
    {
      t: 'lab',
      id: 'held',
      title: 'How long does it take?',
      ask: {
        q: 'Three goroutines start together. Each holds the same lock for 40 ms. When are all of them done?',
        options: ['After about 80 ms', 'After about 40 ms', 'After about 120 ms'],
        miss: ['Then two of them would share a turn.', 'That would be so without a lock. Here only one can be inside.', ''],
        answer: 2,
        why: 'They go one after another. So hold a lock only as long as you need it.',
      },
    },
    { t: 'breakit', id: 'key-kept', title: 'Three in stock', say: 'Take 5, then take 1. It should print false, then true.' },
    { t: 'arrange', id: 'add', title: 'A counter for everybody', goal: 'Five goroutines call `add`. `one()` takes a while. Print 5.' },
    {
      t: 'make',
      id: 'accounts',
      title: 'Many payments, one map',
      task: 'Each line has a name and an amount. Handle each line in **its own goroutine**: let `check` look at the amount, then add it to one map. Print names, sorted, with their sums.',
      tests: [
        { input: 'ravi 2\nasha 5\nasha 3\n', output: 'asha 8\nravi 2\n' },
        { input: 'meera 7\n', output: 'meera 7\n' },
        { input: 'dev 1\ndev 1\ndev 2\nasha 9\n', output: 'asha 9\ndev 4\n' },
      ],
      slips: [
        { id: 'no-wait', out: ['', '', ''], say: 'main prints before the goroutines are done. Wait for them first.' },
        { id: 'counted', out: ['asha 2\nravi 1\n', 'meera 1\n', 'asha 1\ndev 3\n'], say: 'You count the lines. Add up the amounts.' },
      ],
      hints: ['One `sync.Mutex` beside the map, and one `sync.WaitGroup`.', 'Call `check` before you lock, so that the checks run side by side.', 'Only this line needs the lock: `sums[name] += n`.'],
    },
    {
      t: 'md',
      md: `- **Use it** when many share one map or counter.
- **Better a channel** when a value moves on to someone else.
- **Remember:** everyone must lock, readers too. Put \`defer mu.Unlock()\` right after Lock.`,
    },
    { t: 'check', ids: ['sy-mu-what', 'sy-mu-twice', 'sy-mu-copy'] },
    {
      t: 'deeper',
      title: 'Many readers, and deadlocks',
      blocks: [
        {
          t: 'md',
          md: `\`sync.RWMutex\` has two kinds of lock: many can read at the same time with \`RLock\`, but a writer is alone. It pays only if there are many more readers than writers, and each reads for a while. Measure first.

Two locks can block each other: one goroutine holds A and wants B, the other holds B and wants A. The cure: everybody takes them in the same order.

A lock belongs beside what it protects: \`type shop struct { mu sync.Mutex; stock map[string]int }\`.

Read more: Donovan and Kernighan, 9.2 and 9.3. Harsanyi, *100 Go Mistakes*, 70 and 74. The package [sync](https://pkg.go.dev/sync).`,
        },
      ],
    },
  ],
}

const oncePage: Page = {
  id: 'once',
  title: 'Just once',
  summary: 'Heat the oven for the first cook, and never again.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sy-once', caption: 'Take 4 cooks. How many wait, and how many heat?' },
    {
      t: 'md',
      md: `- **The problem:** a price list loads slowly. At the start, it may be a waste; each time, it is slow.
- **The idea:** the first who asks loads it. All others get the same one.`,
    },
    { t: 'syntax', id: 'once', title: 'Once, with and without a result' },
    {
      t: 'lab',
      id: 'two-functions',
      title: 'Same once, other function',
      ask: {
        q: 'once.Do gets a function that prints tea, and then one that prints milk. What comes out?',
        options: ['only tea', 'only milk', 'tea and milk'],
        miss: ['', 'The first call wins, not the last.', 'once counts its own calls. It does not compare the functions.'],
        answer: 0,
        why: 'This once is used up after the first Do.',
      },
    },
    { t: 'breakit', id: 'new-once', title: 'Load the menu', say: 'menu is called twice. It should print loading once.' },
    {
      t: 'make',
      id: 'memo',
      title: 'Never work out twice',
      task: 'Read numbers and get the square of **each in its own goroutine**, with `slow`. For the same number, `slow` may run only **once**. Print the squares in input order, then `calls` and how often `slow` ran.',
      tests: [
        { input: '3 3 4\n', output: '[9 9 16]\ncalls 2\n' },
        { input: '2\n', output: '[4]\ncalls 1\n' },
        { input: '5 5 5\n', output: '[25 25 25]\ncalls 1\n' },
      ],
      slips: [
        { id: 'every-time', out: ['[9 9 16]\ncalls 3\n', '[4]\ncalls 1\n', '[25 25 25]\ncalls 3\n'], say: 'slow runs again for a number you had before. Keep one OnceValue for each number.' },
        { id: 'one-for-all', out: ['[9 9 9]\ncalls 1\n', '[4]\ncalls 1\n', '[25 25 25]\ncalls 1\n'], say: 'All numbers share one result. Each different number needs its own OnceValue.' },
      ],
      hints: ['A map from the number to its function: `map[int]func() int`.', 'Before the goroutines start: `square[x] = sync.OnceValue(func() int { return slow(x) })`, if x is new.', 'In the goroutine: `out[i] = square[x]()`.'],
    },
    {
      t: 'md',
      md: `- **Use it** for settings, connections and tables that only some runs need.
- **Not for** what can fail and should be tried again.
- **Remember:** once must live outside the function.`,
    },
    { t: 'check', ids: ['sy-on-wait', 'sy-on-panic', 'sy-on-why'] },
    {
      t: 'deeper',
      title: 'Why not simply ask if it is nil?',
      blocks: [
        {
          t: 'md',
          md: `\`if list == nil { list = load() }\` works with one goroutine. With two, both can see nil, and both load. Worse: one could see a list that is only half written.

\`sync.OnceValue\` and \`sync.OnceValues\` came with Go 1.21. The second is for functions that return a result and an error. The error is kept as well, so there is no second try.

What is needed in every run is simpler as a package variable, or in \`main\`.

Read more: Donovan and Kernighan, 9.5. [sync.OnceValue](https://pkg.go.dev/sync#OnceValue). Bodner, *Learning Go*, chapter 12, “Run Code Exactly Once”.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [selectPage, contextPage, mutexPage, oncePage]
