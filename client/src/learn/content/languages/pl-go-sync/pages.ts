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
    {
      t: 'start',
      title: 'Why you can’t wait at one door only',
      scene: 'You have called two taxis, a red one and a blue one. You stand where you can see both, and take the first that comes.',
      before: 'Without select, you wait at one channel: `<-red`.',
      trouble: 'Blue stands at the door, and you don’t see it. And if red never comes, you wait for ever.',
      idea: 'Name **all** the channels you are waiting for. Go on with **the first one that is ready**.',
      like: [
        ['car', 'A taxi', 'a **channel**'],
        ['eye', 'Watching both', '**select**'],
        ['timer', '“Ten minutes, then I walk”', '`time.After(…)`'],
      ],
      terms: [
        ['select', 'Looks like a switch, but each case is a channel.'],
        ['default', 'The case for “nothing is ready now”. With it, select never waits.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-story-taxis', caption: 'Then let both take more than 6 minutes.' },
    {
      t: 'reason',
      steps: [
        ['What if I wait at the front door only?', 'I see a taxi there. If the other one stands at the back door, I miss it.'],
        ['Does it matter which one comes?', 'No. The first one is as good as the other.'],
        ['So where do I stand?', 'Where I can see both doors.'],
        ['What do I do when one is there?', 'I stop waiting and get in. What comes next may depend on which one it is.'],
        ['And if none of them comes?', 'After some minutes, I want to walk. So the clock is a third thing that I wait for.'],
        ['How do I wait for all of them at once?', 'With **select**: one case for each channel, and the first one that is ready runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-select', caption: 'Let both need the same time. Who wins?' },
    { t: 'syntax', id: 'select', title: 'Several channels at once' },
    {
      t: 'recipe',
      title: 'How to wait for several',
      steps: [
        ['Write `select {` and a case for each channel.', 'It waits for all of them at once.'],
        ['Add a time limit: `case <-time.After(…)`.', 'Otherwise you may wait for ever.'],
        ['Want to look only, and not wait? Add default.', 'It runs when nothing is ready.'],
        ['For more than one value, put a for around it.', 'One select takes one value.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Look three times, step by step',
      goal: 'See when default runs.',
      lab: 'default',
      rows: [
        { do: 'ch is empty. No case is ready, so default runs.', now: { ch: 'empty' }, out: 'nothing yet' },
        { do: 'Now a 5 goes in.', now: { ch: '5' } },
        { do: 'Look again: the case is ready. It takes the 5 out.', now: { ch: 'empty' }, out: 'got 5' },
        { do: 'Look once more. It is empty again.', now: { ch: 'empty' }, out: 'nothing yet' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Both at the same moment',
          ask: 'Two channels are ready when select looks. Which case runs?',
          work: ['Both could go on.', 'Go takes one of them by chance, so that none is always the second.'],
          answer: 'You can’t know. So both cases must be right at any time.',
        },
        {
          title: 'A game must not stand still',
          ask: '60 times a second, a game asks: was a key pressed? If not, it goes on drawing. What do you write?',
          work: ['`<-keys` alone would wait for a key.', 'A select with default does not wait.'],
          answer: 'A select with `case k := <-keys` and an empty default.',
        },
        {
          title: 'Red is faster now',
          ask: 'In the animation, red takes 2 minutes and blue 4. Does the program have to change?',
          algo: 'pl-go-sy-select',
          input: { a: '2', b: '4' },
          answer: 'No. Whoever is first is taken first, wherever the case stands.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Time limits', 'The answer, or “too late”.'],
        ['Stop signals', 'Go on with the work, or end when somebody says so.'],
      ],
      avoid: ['One channel alone. `<-ch` says the same in fewer words.'],
    },
    { t: 'breakit', id: 'break', title: 'Leave the loop', say: 'stop is closed at the start. It should print only end.' },
    {
      t: 'recap',
      mistakes: [
        ['A for loop with a default that does nothing.', 'One processor runs at 100 percent.', 'Leave default out, and wait.'],
        ['Thinking the top case comes first.', 'If several are ready, chance decides.', 'Ask for the important one first, in its own select.'],
      ],
      points: [
        'Several channels, one wait.',
        'The first one ready wins.',
        'default means: don’t wait.',
        'One select takes one value.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why work must be able to stop',
      scene: 'A guest has ordered and then leaves. In the kitchen, three people go on cooking for nobody. Someone should tell them.',
      before: 'Without it, each program had its own stop channel, and handed it on in its own way.',
      trouble: 'A package you use doesn’t know your channel. So it works on, although nobody is waiting.',
      idea: 'One value goes **along with the order**, through all hands. Everyone can see on it: **still wanted, or not?**',
      like: [
        ['ticket', 'The slip of the order', 'the **context**, ctx'],
        ['timer', 'The time on it', '`WithTimeout`'],
        ['cross', '“Guest has left”', '`cancel()`'],
      ],
      but: 'Nobody takes the pan out of your hand. The slip only tells you.',
      terms: [
        ['Context', 'Goes along with a piece of work and says when it should stop.'],
        ['Cancel', 'To say that the result is no longer needed.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-story-slip', caption: 'Let the guest leave later: type 4.' },
    {
      t: 'reason',
      steps: [
        ['Who should hear that the guest has left?', 'Everyone who works for this guest: the waiter, the cook, and whoever fetches the wine.'],
        ['Can the guest tell each of them?', 'No. The guest only knows the waiter.'],
        ['What goes through all these hands?', 'The slip with the order. Everyone who works on it has it.'],
        ['So where should the news appear?', 'On the slip. Whoever looks at it sees whether the order is still wanted.'],
        ['Does the cook stop by itself, then?', 'Only if the cook looks. So every longer work looks at the slip between two steps.'],
        ['What is the slip in Go?', 'A **context**. It is handed on as the first argument, and `<-ctx.Done()` says that it is over.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-context', caption: 'Give the cook more time than needed. What changes?' },
    { t: 'syntax', id: 'context', title: 'A limit, and how to see it' },
    {
      t: 'recipe',
      title: 'How to work with ctx',
      steps: [
        ['Make one: `context.WithTimeout(parent, 2*time.Second)`.', 'It ends when the time is up, or when parent ends.'],
        ['Write `defer cancel()` on the next line.', 'It gives the timer back if you are done earlier.'],
        ['Hand ctx on as the first argument.', 'Each function can pass it further.'],
        ['In the work: `select` with `<-ctx.Done()`.', 'ctx only asks. The work itself must look.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Parent and child, step by step',
      goal: 'See what the child notices.',
      lab: 'child',
      rows: [
        { do: 'Make a parent, and from it a child with one hour.', now: { parent: 'runs', child: 'runs' } },
        { do: 'Ask the child: nothing is wrong.', now: { parent: 'runs', child: 'runs' }, out: '<nil>' },
        { do: 'Cancel the parent. This also ends all that were made from it.', now: { parent: 'ended', child: 'ended' } },
        { do: 'Ask again. The hour is not over, but the child has ended.', now: { parent: 'ended', child: 'ended' }, out: 'context canceled' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two seconds for everything',
          ask: 'ctx has a limit of 2 seconds. The first step takes 1.5. How much is left for the second?',
          work: ['Both steps get the same ctx.', 'Its time began when it was made, not at each step.'],
          answer: 'Half a second. The limit is for the whole way.',
        },
        {
          title: 'Parent and child',
          ask: 'You make `child` from `parent`, and cancel only the child. Does the work with parent stop?',
          work: ['A cancel goes to everything that was made from it.', 'It never goes the other way.'],
          answer: 'No. But if you cancel the parent, the child ends as well.',
        },
        {
          title: 'The food is in time',
          ask: 'In the animation, you wait 5 minutes, and the cook needs 2. Which case runs?',
          algo: 'pl-go-sy-context',
          input: { limit: '5', work: '2' },
          answer: 'The one with the food. Afterwards, `defer cancel()` clears away the clock that is still running.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Web servers', 'The visitor leaves, and the search in the database stops.'],
        ['Everything over a network', 'A time limit for the whole way, not for each step.'],
      ],
      avoid: ['Passing ordinary values, such as a name or a price. Those are arguments.'],
    },
    { t: 'breakit', id: 'deaf', title: 'Stop after 100 ms', say: 'Each step takes 40 ms. It should print step 0, step 1, stopped.' },
    {
      t: 'recap',
      mistakes: [
        ['Sleeping with time.Sleep inside the work.', 'It can’t hear the stop.', 'A select with `time.After` and `ctx.Done()`.'],
        ['Making a new Background inside.', 'The stop of the caller never arrives.', 'Use the ctx you were given.'],
      ],
      points: [
        'ctx goes along, as the first argument.',
        'It ends by time, by cancel, or with its parent.',
        'The work must look at Done.',
        'Always call cancel, best with defer.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why only one may be inside',
      scene: 'Two cards, one account with 100 rupees. Both look at the same moment: 100, enough. Both take out 80.',
      before: 'Without a lock, looking and taking are two steps, and another can come between.',
      trouble: 'More was paid out than was there. It happens seldom, and only with many visitors.',
      idea: 'Put **one key** at the door. Whoever has it looks and takes in peace. All others wait outside.',
      like: [
        ['key', 'The only key', 'the **mutex**'],
        ['door', 'Going in', '`mu.Lock()`'],
        ['undo', 'Coming out, with the key back', '`mu.Unlock()`'],
      ],
      terms: [
        ['Mutex', 'Short for mutual exclusion: one is inside, the others are kept out.'],
        ['Deadlock', 'All wait for each other, and nobody can go on.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-story-key', caption: 'First without a key: type 0. Then with it.' },
    {
      t: 'reason',
      steps: [
        ['What did the two at the machine do wrong?', 'Each of them nothing. Looked: 100, enough. Then took 80.'],
        ['Where is the gap, then?', 'Between looking and taking. In that time, what I saw can become wrong.'],
        ['What must not happen in the gap?', 'That somebody else looks, or takes.'],
        ['How do I keep all others out?', 'With one single key. Without it, nobody goes to the money.'],
        ['When do I give it back?', 'When I am done, even if there was not enough money. Otherwise all others wait for ever.'],
        ['What is the key in Go?', 'A **mutex**: `mu.Lock()`, and on the next line `defer mu.Unlock()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-mutex', caption: 'Try 50. May both pay now?' },
    { t: 'syntax', id: 'mutex', title: 'Lock and Unlock' },
    {
      t: 'recipe',
      title: 'How to protect something',
      steps: [
        ['Put the mutex beside the data, in one struct.', 'Everybody sees what it protects.'],
        ['First line of the method: `mu.Lock()`.', 'Look only when nobody else can change it.'],
        ['Second line: `defer mu.Unlock()`.', 'The key comes back on every way out.'],
        ['Do the same when you only read.', 'Otherwise you may read in the middle of a change.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three at one door, step by step',
      goal: 'See why it takes 120 ms.',
      lab: 'held',
      rows: [
        { do: 'Three goroutines want the lock. One gets it.', now: { inside: '1', waiting: '2' } },
        { do: 'After 40 ms, it gives the lock back. The next one goes in.', now: { inside: '1', waiting: '1' } },
        { do: 'After 80 ms, the last one.', now: { inside: '1', waiting: '0' } },
        { do: 'After 120 ms, all are done: one after the other. The program asks: was it at least 120?', now: { inside: '0', waiting: '0' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Goods and money',
          ask: 'A sale takes 1 from the stock and adds 30 to the till. Someone reads both numbers in between. What do they see?',
          work: ['The stock is lower already, and the till is still the old one.', 'The two numbers belong together.'],
          answer: 'A shop that lost a pen. One lock around both changes, and also around the reading, prevents it.',
        },
        {
          title: 'The key is in your own pocket',
          ask: 'deposit locks mu and then calls balance, which also locks mu. What happens?',
          work: ['deposit has the key, and will give it back at its end.', 'balance waits for the key.', 'So deposit never comes to its end.'],
          answer: 'A deadlock. Lock in the outer method only, or let both call an inner one without a lock.',
        },
        {
          title: 'Enough for both',
          ask: 'Both want to pay 40 now. Does the second one still have to wait?',
          algo: 'pl-go-sy-mutex',
          input: { n: '40' },
          answer: 'Yes. Only then does Ravi see the right balance, 60, and it is enough.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Shared maps', 'A map that several goroutines write into needs a lock.'],
        ['Several values that belong together', 'Balance and history change in one go.'],
      ],
      avoid: ['A value simply moves on to somebody else. A channel says that better.'],
    },
    { t: 'breakit', id: 'key-kept', title: 'Three in stock', say: 'Take 5, then take 1. It should print false, then true.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling Lock again while you hold it.', 'It waits for itself, for ever.', 'A small inner function that takes no lock.'],
        ['Slow work while you hold the lock.', 'Everyone else waits.', 'Work first, then lock, and store the result.'],
      ],
      points: [
        'One lock, one inside.',
        'Look and change under the same lock.',
        'Readers lock as well.',
        'Unlock with defer, right after Lock.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why the first one does it for all',
      scene: 'Three cooks come in the morning. The oven must be hot, but only one should switch it on. The others wait until it is ready.',
      before: 'Without this idea, you load a slow list at the start of the program, or each time.',
      trouble: 'At the start it may be for nothing. Each time, everybody waits again.',
      idea: '**The first who asks** does the work. All others wait for it, and use **the same result**.',
      like: [
        ['people', 'The first cook', 'the first **caller**'],
        ['thermometer', 'The hot oven', 'the **result**'],
        ['tick', '“It is on already”', '**sync.Once**'],
      ],
      terms: [
        ['sync.Once', 'Remembers whether its work was done, and does it only one time.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-story-oven', caption: 'Three cooks come at different times. Who waits how long?' },
    {
      t: 'reason',
      steps: [
        ['Should somebody heat the oven beforehand?', 'No. Perhaps nobody bakes today.'],
        ['Then the first one who needs it?', 'Yes. But the second one comes a moment later, and it is not hot yet.'],
        ['Should the second one heat it, too?', 'No. The second one waits for the same heat.'],
        ['And the tenth, an hour later?', 'Just uses it. There is nothing to do, and nothing to wait for.'],
        ['What must someone remember for that?', 'Whether it was switched on, and whether it is hot.'],
        ['Who remembers it for me?', '`sync.OnceValue(read)`. The first call runs read, and all others get **the same result**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sy-once', caption: 'Take 4 cooks. How many wait, and how many heat?' },
    { t: 'syntax', id: 'once', title: 'Once, with and without a result' },
    {
      t: 'recipe',
      title: 'How to load something once',
      steps: [
        ['Write a function that does the slow work: `read`.', 'It knows nothing of once.'],
        ['Wrap it, outside of all functions: `var prices = sync.OnceValue(read)`.', 'It must live as long as the result is needed.'],
        ['Call `prices()` wherever you need it.', 'The first call works, the others get the same.'],
        ['Nothing to return? `once.Do(load)`.', 'The same idea without a result.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two functions, one once, step by step',
      goal: 'See which of them runs.',
      lab: 'two-functions',
      rows: [
        { do: 'once has done nothing yet.', now: { done: 'no' } },
        { do: 'Do gets the function for tea. It is the first call, so it runs.', now: { done: 'yes' }, out: 'tea' },
        { do: 'Do gets another function. But once only knows that its one time is over.', now: { done: 'yes' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three calls',
          ask: '`prices := sync.OnceValue(read)`, and read prints “reading”. You call `prices()` three times. How often is it printed?',
          work: ['The first call runs read, and keeps the result.', 'The other two get what was kept.'],
          answer: 'Once.',
        },
        {
          title: 'The first try fails',
          ask: '`once.Do(load)` runs while the network is down, and load gives up. What does the next `once.Do(load)` do?',
          work: ['once only remembers that load has run.', 'Whether it went well, it does not know.'],
          answer: 'Nothing. If you want a second try, use a lock, and keep only a good result.',
        },
        {
          title: 'A small kitchen',
          ask: 'Only 2 cooks are in the animation. Is there still one who waits?',
          algo: 'pl-go-sy-once',
          input: { n: '2' },
          answer: 'Yes, the second one. The oven is heated once, however many there are.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings and tables', 'Loaded only when somebody asks.'],
        ['One connection for all', 'The first request opens it.'],
      ],
      avoid: ['Something that can fail and should be tried again. once does not try twice.'],
    },
    { t: 'breakit', id: 'new-once', title: 'Load the menu', say: 'menu is called twice. It should print loading once.' },
    {
      t: 'recap',
      mistakes: [
        ['Making the once inside the function.', 'Each call has a new one, and the work runs each time.', 'Put it outside.'],
        ['Calling once.Do again inside its own work.', 'It waits for itself: a deadlock.', 'Keep the work simple.'],
      ],
      points: [
        'The first caller works, the rest wait.',
        'All get the same result.',
        'once lives outside the function.',
        'It counts itself, not the functions.',
      ],
    },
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
