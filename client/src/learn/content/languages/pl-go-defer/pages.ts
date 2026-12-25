import type { Page } from '@/learn/types'

/* defer, panic and recover: the shared words. The Go is in in/go.ts. */

const orderPage: Page = {
  id: 'order',
  title: 'Later, but surely',
  summary: 'defer runs a call when the function ends.',
  plainWords: ['key'],
  blocks: [
    {
      t: 'start',
      title: 'Why cleaning up should not wait for your memory',
      scene: 'You open the fridge, take the milk, and the phone rings. The door stays open. A door that shuts by itself would not forget.',
      before: 'Without defer, you write the closing line before each way out of the function.',
      trouble: 'A function with four returns needs it four times. The fifth is added later, without it, and the file stays open.',
      idea: 'Say it **right after opening**: do this when the function ends. Go keeps the promise on every way out.',
      like: [
        ['door', 'Opening the door', '`os.Open`'],
        ['timer', '“Shut it when I leave”', '`defer f.Close()`'],
        ['tick', 'The door shuts by itself', 'the function **ends**'],
      ],
      terms: [
        ['defer', 'Puts off a call until the function ends.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-story-doors', caption: 'Let the phone ring after the first door, too: type 1.' },
    {
      t: 'reason',
      steps: [
        ['When do I know that a door has to be shut?', 'At the moment when I open it. Later I think of other things.'],
        ['When should it be shut?', 'Not now. When I leave the kitchen, for whatever reason.'],
        ['How many reasons are there to leave?', 'Many: I am done, the phone rings, something is wrong. And tomorrow somebody adds one more.'],
        ['Can I write “shut it” at every way out?', 'I can. But one day I will forget one of them.'],
        ['So what do I want to say, and when?', 'Right at the opening: when this is over, shut it.'],
        ['Which word says that in Go?', '`defer f.Close()`. The call goes on a pile, and Go works off the pile when the function ends.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-order', caption: 'Which word is printed last?' },
    { t: 'syntax', id: 'defer', title: 'Open, and defer the closing' },
    {
      t: 'recipe',
      title: 'How to use defer',
      steps: [
        ['Open or take something, and look at the error.', 'If it did not open, there is nothing to close.'],
        ['On the next line, write `defer f.Close()`.', 'Opening and closing stand together, so you see that both are there.'],
        ['Go on, and return wherever you like.', 'The call runs at each return, and after a panic too.'],
        ['Several defers? The last one runs first.', 'What was opened last often needs what was opened before.'],
      ],
    },
    {
      t: 'lab',
      id: 'abc',
      title: 'Three lines',
      ask: {
        q: 'The lines are Print("a"), defer Print("b"), Print("c"). What comes out?',
        options: ['acb', 'abc', 'bac'],
        miss: ['', 'defer means: not now, but at the end.', 'A deferred call waits. It never runs earlier.'],
        answer: 0,
        why: 'b waits until the function ends. So c comes first.',
      },
    },
    {
      t: 'worked',
      title: 'Three letters, step by step',
      goal: 'See when the b comes.',
      lab: 'abc',
      rows: [
        { do: 'Print a.', now: { screen: 'a' } },
        { do: 'defer puts the b on a pile. Nothing is printed yet.', now: { screen: 'a', pile: 'b' } },
        { do: 'Print c.', now: { screen: 'ac', pile: 'b' } },
        { do: 'main ends, and the pile is worked off: b.', now: { screen: 'acb' }, out: 'acb' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Socks and shoes',
          ask: 'You defer a line that prints “socks off”, and then one that prints “shoes off”. What is printed first?',
          work: ['socks goes on the pile first, and shoes on top of it.', 'The function ends, and the top one goes first.'],
          answer: 'shoes off, then socks off. It is the only order that works with real feet, too.',
        },
        {
          title: 'Out through the middle',
          ask: 'A function opens a file, defers Close, finds that the file is empty, and returns at once. Is it closed?',
          work: ['The line with defer has run, so Close is on the pile.', 'return ends the function, and the pile is worked off.'],
          answer: 'Yes. Only a return above the defer line would have left the pile empty.',
        },
        {
          title: 'Other names',
          ask: 'The animation defers a, b and c. In which order do they come out?',
          algo: 'pl-go-de-order',
          input: { w: 'a b c' },
          answer: 'c, b, a. The names don’t matter, only when each one went on the pile.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files and connections', 'The closing stands beside the opening.'],
        ['Locks', '`defer mu.Unlock()` gives the key back on every way out.'],
      ],
      avoid: ['Inside a long loop. All the calls wait until the function ends. Put one round into a function of its own.'],
    },
    { t: 'breakit', id: 'doors', title: 'One door after the other', say: 'Each door should be closed before the next one opens.' },
    {
      t: 'recap',
      mistakes: [
        ['defer before the error is checked.', 'Close is called on a file that never opened.', 'Check err first, then defer.'],
        ['Leaving out the brackets: `defer f.Close`.', 'Go refuses: defer needs a call.', '`defer f.Close()`'],
      ],
      points: [
        'defer runs a call when the function ends.',
        'It runs at every return.',
        'Last in, first out.',
        'It waits for the function, not for the block.',
      ],
    },
    {
      t: 'make',
      id: 'tags',
      title: 'Open and close',
      task: 'Read names of tags. Print each one opened, like `<a>`, then all of them **closed** in the right order, like `</a>`. Use defer.',
      tests: [
        { input: 'ul li\n', output: '<ul>\n<li>\n</li>\n</ul>\n' },
        { input: 'p\n', output: '<p>\n</p>\n' },
        { input: 'a b c\n', output: '<a>\n<b>\n<c>\n</c>\n</b>\n</a>\n' },
      ],
      slips: [
        { id: 'same-order', out: ['<ul>\n<li>\n</ul>\n</li>\n', '<p>\n</p>\n', '<a>\n<b>\n<c>\n</a>\n</b>\n</c>\n'], say: 'The first tag is closed first. A tag that was opened last must be closed first.' },
        { id: 'at-once', out: ['<ul>\n</ul>\n<li>\n</li>\n', '<p>\n</p>\n', '<a>\n</a>\n<b>\n</b>\n<c>\n</c>\n'], say: 'Each tag is closed at once, so nothing stands inside it. The closing has to wait.' },
      ],
      hints: ['Print the opening tag in the loop, right away.', 'In the same round, defer the closing one.', '`defer fmt.Printf("</%s>\\n", w)`'],
    },
    { t: 'check', ids: ['de-or-when', 'de-or-return', 'de-or-lifo'] },
    {
      t: 'deeper',
      title: 'What defer is for',
      blocks: [
        {
          t: 'md',
          md: `Write the closing right under the opening:

\`\`\`go
f, err := os.Open(name)
if err != nil {
	return err
}
defer f.Close()
\`\`\`

However many returns follow, the file gets closed. Look at err first: if Open failed, there is no file to close.

When you **write** a file, Close can fail, for example if the disk is full. Then do not throw its error away.

A defer costs only a few nanoseconds today. \`os.Exit\` skips it, and so does \`log.Fatal\`, which calls it. So does a crash that begins in another goroutine.

Read more: the Go blog, [Defer, Panic, and Recover](https://go.dev/blog/defer-panic-and-recover). Donovan and Kernighan, 5.8. Bodner, *Learning Go*, chapter 5, “defer”.`,
        },
      ],
    },
  ],
}

const argsPage: Page = {
  id: 'args',
  title: 'What does it remember?',
  summary: 'Arguments are read at the defer, not at the end.',
  blocks: [
    {
      t: 'start',
      title: 'Why it matters when a value is read',
      scene: 'You leave a note for the evening: “You owe me 3.” During the day, two more are added. The note still says 3.',
      before: 'Without knowing this, you defer a line that should report the result.',
      trouble: 'It reports the number from the beginning, which is 0. And the line looks quite right.',
      idea: 'A deferred call **writes its note at once**. For the value at the end, defer a function that **looks at the end**.',
      like: [
        ['note', 'The note with a number on it', '`defer fmt.Println(n)`'],
        ['eye', '“Look in the evening”', '`defer func() { … }()`'],
        ['clock', 'The evening', 'the function ends'],
      ],
      terms: [
        ['Closure', 'A function that uses variables from around it. It sees them as they are when it runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-story-note', caption: 'Two notes on the fridge. Only one of them is still right in the evening.' },
    {
      t: 'reason',
      steps: [
        ['What stands on the first note?', 'A 3. That was true when I wrote it.'],
        ['What does the note do when two more are added?', 'Nothing. Paper does not change by itself.'],
        ['When does defer write its note?', 'At once. It works out the arguments on that very line, and keeps them.'],
        ['When do I want to know the number?', 'In the evening, when everything has been added.'],
        ['What should stand on the note, then?', 'Not the number, but what to do: look into the book, and say what stands there.'],
        ['How do I write down something to do?', 'As a function without arguments: `defer func() { fmt.Println(n) }()`. It looks at n only when it runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-args', caption: 'Look at the pile when x changes.' },
    { t: 'syntax', id: 'closure', title: 'Two ways to defer' },
    {
      t: 'recipe',
      title: 'How to choose',
      steps: [
        ['Is the value right already? `defer fmt.Println(n)`.', 'The arguments are read now and kept.'],
        ['Does it change later? `defer func() { … }()`.', 'n is read only when the function runs.'],
        ['Don’t forget the last brackets: `}()`.', 'They make a call of it.'],
        ['To see a result, give it a name in the header.', 'The function at the end can read it, and change it.'],
      ],
    },
    {
      t: 'lab',
      id: 'three-funcs',
      title: 'Three functions',
      ask: {
        q: 'for i := range 3 { defer func() { fmt.Print(i) }() }. What comes out at the end?',
        options: ['333', '210', '012'],
        miss: ['Since Go 1.22, each round has its own i.', '', 'The last one that was put there runs first.'],
        answer: 1,
        why: 'Each function has the i of its own round, and the pile is worked off from the top.',
      },
    },
    {
      t: 'worked',
      title: 'Three functions on the pile, step by step',
      goal: 'See which i each one prints.',
      lab: 'three-funcs',
      rows: [
        { do: 'Round 0: put a function on the pile. It uses this i.', now: { pile: '0' } },
        { do: 'Rounds 1 and 2 add theirs. Since Go 1.22, each round has its own i.', now: { pile: '0 1 2' } },
        { do: 'main ends. The top one runs first, and prints 2.', now: { pile: '0 1', screen: '2' } },
        { do: 'Then the others follow.', now: { screen: '210' }, out: '210' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How long did it take?',
          ask: 'The first line is `defer report(time.Now())`, and the function runs for 3 seconds. Which time does report get?',
          work: ['The argument is worked out at once, so it is the start.', 'report runs at the end, and looks at the clock again itself.'],
          answer: 'The start. The difference is 3 seconds. Here the early note is what you want.',
        },
        {
          title: 'Two notes',
          ask: 'x is 1. You defer `fmt.Println(x)`, set x to 5, and defer the same line again. What is printed?',
          work: ['The first note says 1, the second says 5.', 'The second lies on top of the pile.'],
          answer: '5, then 1.',
        },
        {
          title: 'Beginning with 0',
          ask: 'x starts at 0 in the animation. Which number does each of the two print?',
          algo: 'pl-go-de-args',
          input: { x: '0' },
          answer: 'The function looks at the end and prints 10. The plain call prints its old 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Measuring time', '`defer report(time.Now())` reads the start at once. This is just what you want.'],
        ['A report at the end', 'How many were read, on whichever way out.'],
      ],
      avoid: ['The function has one way out. Then an ordinary last line does the same, and is clearer.'],
    },
    { t: 'breakit', id: 'count', title: 'How many?', say: 'It should print: found 2.' },
    {
      t: 'recap',
      mistakes: [
        ['`defer fmt.Println(n)` for the final n.', 'The old value.', '`defer func() { fmt.Println(n) }()`'],
        ['`defer log(work())`.', 'work runs at once; only log waits.', 'Put both into a function.'],
      ],
      points: [
        'Arguments: read at the defer.',
        'A function without arguments: reads at the end.',
        'The final `()` makes the call.',
        'Each round of a loop has its own i.',
      ],
    },
    { t: 'arrange', id: 'trace', title: 'In and out', goal: 'Print `in work`, `working` and `out work`, with one line in work().' },
    {
      t: 'make',
      id: 'report',
      title: 'Always report',
      task: '`sum` adds up the numbers. If one is **above 100**, it returns -1 at once. Whichever way it ends, it should print how many numbers it has **read**. Use one defer.',
      tests: [
        { input: '3 4 5\n', output: 'read 3\n12\n' },
        { input: '7 200 1\n', output: 'read 2\n-1\n' },
        { input: '\n', output: 'read 0\n0\n' },
      ],
      slips: [
        { id: 'too-early', out: ['read 0\n12\n', 'read 0\n-1\n', 'read 0\n0\n'], say: 'It always says 0. The argument was read before the loop. Defer a `func() { … }()`.' },
        { id: 'one-way', out: ['read 3\n12\n', '-1\n', 'read 0\n0\n'], say: 'With 200 there is no report. It must also come at the early return.' },
      ],
      hints: ['Count in a variable n, and defer before the loop begins.', 'The deferred call must look at n at the end.', '`defer func() { fmt.Println("read", n) }()`'],
    },
    { t: 'check', ids: ['de-ar-value', 'de-ar-parens', 'de-ar-time'] },
    {
      t: 'deeper',
      title: 'A deferred function can change the result',
      blocks: [
        {
          t: 'md',
          md: `If a function names its results, a deferred function can still change them after the return:

\`\`\`go
func double(x int) (y int) {
	defer func() { y *= 2 }()
	return x
}
\`\`\`

\`double(4)\` gives 8. First \`return x\` puts 4 into y, then the deferred function runs, and then the caller gets y.

This is used to add words to an error on the way out, or to report the error of Close.

Read more: the Go spec, [Defer statements](https://go.dev/ref/spec#Defer_statements). Donovan and Kernighan, 5.8. Harsanyi, *100 Go Mistakes*, number 47, on arguments of defer.`,
        },
      ],
    },
  ],
}

const panicPage: Page = {
  id: 'panic',
  title: 'When it goes really wrong',
  summary: 'A panic goes down, floor by floor.',
  blocks: [
    {
      t: 'start',
      title: 'Why some mistakes must stop everything',
      scene: 'The cook runs out of eggs: a waiter tells the guest. But if the kitchen is on fire, everyone goes out, and turns off the gas on the way.',
      before: 'Without this difference, a program goes on after a mistake that should never happen.',
      trouble: 'It works with wrong numbers and saves them. Nobody notices until much later.',
      idea: 'What **can happen** is an **error**. What **must never happen** is a **panic**: it leaves floor by floor, and each floor cleans up.',
      like: [
        ['message', '“We have no eggs”', 'return an **error**'],
        ['alarm', 'The fire alarm', '**panic**'],
        ['steps', 'Out, floor by floor', 'function after function, with its **defers**'],
      ],
      terms: [
        ['Panic', 'Stops the function and then its caller, up to main. Then the program ends.'],
        ['Stack trace', 'The list of functions that were running, with file and line.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-story-fire', caption: 'Out, floor by floor. But nobody forgets the gas.' },
    {
      t: 'reason',
      steps: [
        ['Is “we have no eggs” an emergency?', 'No. It happens, and the guest chooses something else.'],
        ['Who decides what to do then?', 'Whoever ordered. So I hand the news back, as an error.'],
        ['Is a fire the same?', 'No. Nobody should go on cooking, and nobody has to be asked first.'],
        ['What is a fire in a program?', 'A place in a slice that does not exist, for example. The program itself is wrong, so its next results would be wrong, too.'],
        ['Is everything dropped at once?', 'Nearly. On the way down, each floor turns off its gas: the deferred calls still run.'],
        ['What is that called?', 'A **panic**. It leaves one function after the other, until the program ends and says why.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-panic', caption: 'Compare place 5 with place 1. Which lines run in both?' },
    { t: 'syntax', id: 'panic', title: 'Error or panic?' },
    {
      t: 'recipe',
      title: 'How to choose',
      steps: [
        ['Can it happen in normal life? Return an error.', 'A missing file is no fault of the program.'],
        ['Is it a mistake in the program? panic.', 'Going on would make it worse.'],
        ['Before `xs[i]` or `a / b`: check, if the value comes from outside.', 'Go panics there by itself.'],
        ['A panic came? Read the first lines.', 'They give the reason, and the line where it happened.'],
      ],
    },
    {
      t: 'lab',
      id: 'exit',
      title: 'Out through the window',
      ask: {
        q: 'defer Println("bye") stands first, then Println("hi"), then os.Exit(0). What is printed?',
        options: ['hi and bye', 'bye and hi', 'only hi'],
        miss: ['os.Exit does not leave through the door. It ends the program on the spot.', 'bye would come after hi, if at all.', ''],
        answer: 2,
        why: 'A panic runs the deferred calls. os.Exit does not.',
      },
    },
    {
      t: 'worked',
      title: 'A program that leaves at once, step by step',
      goal: 'See what os.Exit does with the pile.',
      lab: 'exit',
      rows: [
        { do: 'defer puts bye on the pile.', now: { pile: 'bye' } },
        { do: 'Print hi.', now: { pile: 'bye' }, out: 'hi' },
        { do: 'os.Exit ends the program on the spot. The pile is not worked off, so bye never comes.', now: { pile: 'thrown away' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Error or panic?',
          ask: 'A user types abc as an age. And your own code asks for weekday number 9. What does each deserve?',
          work: ['Users type anything, every day. That can happen.', 'Weekday 9 can only come from a mistake in your code.'],
          answer: 'An error for the user, a panic for the mistake.',
        },
        {
          title: 'The average of nothing',
          ask: '`average(xs)` divides by `len(xs)`. What happens with an empty slice?',
          work: ['len is 0.', 'An int divided by 0 is a panic.', 'But an empty list is nothing strange.'],
          answer: 'It panics. So look at len first, and return an error, as it is an ordinary case.',
        },
        {
          title: 'A place that exists',
          ask: 'The animation asks for shelf place 1. Which steps are different?',
          algo: 'pl-go-de-panic',
          input: { i: '1' },
          answer: 'take returns, the line after it runs, and the door is closed as well. defer works on the good way, too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Mistakes in the program', 'An impossible case in a switch.'],
        ['At the start of a program', '`regexp.MustCompile` panics if the pattern is wrong. You see it at once.'],
      ],
      avoid: ['A wrong input, a missing file, a slow network. Those are errors, and the caller decides.'],
    },
    { t: 'breakit', id: 'average', title: 'The average of nothing', say: 'It should print: no numbers.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking for the first item of an empty slice.', '“index out of range [0] with length 0”', 'Ask for `len(xs)` first.'],
        ['Ending with os.Exit in the middle.', 'No defer runs: files are not finished.', 'Return an error up to main.'],
      ],
      points: [
        'error: can happen. panic: must not happen.',
        'A panic runs the defers on its way.',
        'os.Exit runs none.',
        'Read the top of the message: reason and line.',
      ],
    },
    {
      t: 'make',
      id: 'at',
      title: 'Ask before you look',
      task: 'The first line holds numbers, the second holds places. Write `at(xs, i)`, which returns the item **and an error**, and never panics. Print the item or `no place 7`.',
      tests: [
        { input: '10 20 30\n0 2 3\n', output: '10\n30\nno place 3\n' },
        { input: '5\n-1 0\n', output: 'no place -1\n5\n' },
        { input: '1 2\n9\n', output: 'no place 9\n' },
      ],
      slips: [
        { id: 'below', out: ['10\n30\nno place 3\n', { stops: 'index out of range [-1]' }, 'no place 9\n'], say: 'Place −1 still makes it panic. A place can also be too small.' },
        { id: 'one-off', out: [{ stops: 'index out of range [3] with length 3' }, 'no place -1\n5\n', 'no place 9\n'], say: 'With three items, place 3 does not exist. The last one is `len(xs)-1`.' },
      ],
      hints: ['`func at(xs []int, i int) (int, error)`', 'Check both ends: `i < 0 || i >= len(xs)`.', '`fmt.Errorf("no place %d", i)` makes the error.'],
    },
    { t: 'check', ids: ['de-pa-which', 'de-pa-path', 'de-pa-read'] },
    {
      t: 'deeper',
      title: 'When may you panic yourself?',
      blocks: [
        {
          t: 'md',
          md: `Return an **error** for everything that can happen in a correct program: a file that is not there, a wrong input, a slow network.

**Panic** for mistakes in the program itself, when going on makes no sense. By custom, functions that begin with Must do so: \`regexp.MustCompile("[a-z]+")\` panics if the pattern is wrong. That is fine for a pattern that stands in your code.

The message shows the way from the panic back to main, one function after the other. Read it from the top. The first file that is yours is the place to look.

Read more: *Effective Go*, [Panic](https://go.dev/doc/effective_go#panic). Donovan and Kernighan, 5.9. Bodner, *Learning Go*, chapter 9, “panic and recover”.`,
        },
      ],
    },
  ],
}

const recoverPage: Page = {
  id: 'recover',
  title: 'Catch a panic',
  summary: 'Only a deferred function can do it.',
  blocks: [
    {
      t: 'start',
      title: 'Why one failure should not end everything',
      scene: 'A post office sorts parcels. One bursts open. It is put aside with a note, and the next one follows. The office does not close.',
      before: 'Without a way to catch it, one bad request ends the whole server.',
      trouble: 'Everyone else loses their connection, because of one mistake in one place.',
      idea: 'Put a **net** under the work: a deferred function that asks for a panic and turns it into an ordinary error.',
      like: [
        ['parcel', 'One parcel', 'one **job**'],
        ['grid', 'The net under it', 'a deferred function with **recover()**'],
        ['note', 'The note on it', 'an **error**'],
      ],
      terms: [
        ['recover', 'Stops a panic and returns what was given to it. Without a panic, it returns nil.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-story-parcels', caption: '1 is a good parcel, 0 bursts open. Let all of them burst.' },
    {
      t: 'reason',
      steps: [
        ['What should happen to a burst parcel?', 'It is put aside. The others have nothing to do with it.'],
        ['And if nobody takes care?', 'The panic leaves function after function, and in the end the whole program.'],
        ['Where could I stop it?', 'On its way out. And on the way out, only deferred functions run.'],
        ['So where does the net belong?', 'Into a deferred function that is set up before the work begins.'],
        ['What should the others hear about it?', 'An ordinary error, so that they can decide as they always do.'],
        ['How do I see whether something fell into the net?', 'With `recover()`. It stops the panic and gives the reason, or nil if nothing has happened.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-de-recover', caption: 'Share between 3 people. What does recover say?' },
    { t: 'syntax', id: 'recover', title: 'The usual shape' },
    {
      t: 'recipe',
      title: 'How to catch a panic',
      steps: [
        ['Give the error a name in the header: `(err error)`.', 'The deferred function must be able to set it.'],
        ['Write `defer func() { … }()` at the top.', 'Only deferred calls still run during a panic.'],
        ['Ask in it: `if r := recover(); r != nil`.', 'It stops the panic, and gives you the reason.'],
        ['Set err.', 'Now the caller sees an error, as usual.'],
      ],
    },
    {
      t: 'lab',
      id: 'no-panic',
      title: 'Nothing to catch',
      ask: {
        q: 'There is no panic at all, and you call fmt.Println(recover()). What is printed?',
        options: ['<nil>', 'An error', 'nothing'],
        miss: ['', 'To ask is always allowed.', 'Println does print something: the nil.'],
        answer: 0,
        why: 'nil means that there is no panic. That is why the code asks for r != nil.',
      },
    },
    {
      t: 'worked',
      title: 'Nothing went wrong, step by step',
      goal: 'See what recover says without a panic.',
      lab: 'no-panic',
      rows: [
        { do: 'The function goes on the pile.', now: { pile: '1' } },
        { do: 'Print the line. No panic comes.', now: { pile: '1' }, out: 'all is well' },
        { do: 'main ends. recover finds no panic, and returns nil.', now: { pile: '0' }, out: '<nil>' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One net for ten parcels',
          ask: 'One function has a net and a loop over 10 parcels. Number 3 bursts. What about the rest?',
          work: ['The panic leaves the loop and the function.', 'The net catches it, but the function is over.'],
          answer: 'They are never sorted. Put each parcel into a function of its own, with its own net.',
        },
        {
          title: 'A net beside the bridge',
          ask: 'Somebody writes `recover()` as an ordinary line, without defer. Does it catch a panic that comes later?',
          work: ['When that line runs, there is no panic yet. It returns nil.', 'When the panic comes, the lines below it never run.'],
          answer: 'No. Only a deferred function runs on the way out.',
        },
        {
          title: 'Four children',
          ask: 'The animation shares 12 sweets among 4. What does the net do?',
          algo: 'pl-go-de-recover',
          input: { n: '4' },
          answer: 'It runs and finds nothing: recover gives nil, and err stays nil.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Web servers', '`net/http` catches a panic in a request, and goes on with the others.'],
        ['Code of others', 'A plugin or a test may fail without ending the program.'],
      ],
      avoid: ['Ordinary failures. Return an error for those. Catching a panic does not repair wrong data.'],
    },
    { t: 'breakit', id: 'unnamed', title: 'Tell the caller', say: 'It should print: caught oops.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling recover without defer.', 'It returns nil, and the panic goes on.', 'Put it into a deferred function.'],
        ['Catching it, and saying nothing.', 'The mistake is there, and nobody knows.', 'Set err, or write it down.'],
      ],
      points: [
        'recover works only in a deferred function.',
        'It turns a panic into a value.',
        'With a named result, the caller gets an error.',
        'A net is for one goroutine only.',
      ],
    },
    { t: 'arrange', id: 'safe', title: 'A safe call', goal: 'Write `safe`: it runs any function and turns a panic into an error.' },
    {
      t: 'make',
      id: 'jobs',
      title: 'Go on after a failure',
      task: '`job(n)` can panic. Run it for every number. Print its result, or `failed:` and the reason, and **go on** with the next one. Do not change job.',
      tests: [
        { input: '5 0 -1 4\n', output: '20\nfailed: runtime error: integer divide by zero\nfailed: negative\n25\n' },
        { input: '-3 10\n', output: 'failed: negative\n10\n' },
        { input: '1\n', output: '100\n' },
      ],
      slips: [
        { id: 'stops-at-first', out: ['20\nfailed: runtime error: integer divide by zero\n', 'failed: negative\n', '100\n'], say: 'After the first failure, nothing follows. recover sits in main, and main is over then. Give each job its own function.' },
        { id: 'zero-as-well', out: ['20\nfailed: runtime error: integer divide by zero\n0\nfailed: negative\n0\n25\n', 'failed: negative\n0\n10\n', '100\n'], say: 'After a failure, a 0 is printed too. That is the empty result of the function. Print only when all went well.' },
      ],
      hints: ['Write `func run(n int)`, which calls job and prints.', 'In run, defer a function that asks `recover()`.', '`if r := recover(); r != nil { fmt.Println("failed:", r) }`'],
    },
    { t: 'check', ids: ['de-re-where', 'de-re-goon', 'de-re-use'] },
    {
      t: 'deeper',
      title: 'It is not try and catch',
      blocks: [
        {
          t: 'md',
          md: `In Java or Python, throwing and catching is the normal way to report an error. In Go it is not. Return an error. Recover belongs at a border, such as a web server that must survive one bad request, or a package that uses panic only inside and returns errors to the outside.

A panic in another goroutine cannot be caught from here. Each goroutine needs its own deferred recover. Without one, the whole program ends.

Some failures cannot be caught at all: two goroutines writing to one map, or no memory left.

Read more: the Go spec, [Handling panics](https://go.dev/ref/spec#Handling_panics). Donovan and Kernighan, 5.10. Bodner, *Learning Go*, chapter 9.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [orderPage, argsPage, panicPage, recoverPage]
