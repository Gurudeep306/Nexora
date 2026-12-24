import type { Page } from '@/learn/types'

/* defer, panic and recover: the shared words. The Go is in in/go.ts. */

const orderPage: Page = {
  id: 'order',
  title: 'Later, but surely',
  summary: 'defer runs a call when the function ends.',
  blocks: [
    { t: 'viz', algo: 'pl-go-de-order', caption: 'Which word is printed last?' },
    { t: 'syntax', id: 'defer', title: 'Open, and defer the closing' },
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
    { t: 'breakit', id: 'doors', title: 'One door after the other', say: 'Each door should be closed before the next one opens.' },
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

A defer costs only a few nanoseconds today. The only thing that skips it is \`os.Exit\`, and \`log.Fatal\`, which calls it.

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
    { t: 'viz', algo: 'pl-go-de-args', caption: 'Look at the pile when x changes.' },
    { t: 'syntax', id: 'closure', title: 'Two ways to defer' },
    {
      t: 'lab',
      id: 'three-funcs',
      title: 'Three functions',
      ask: {
        q: 'for i := range 3 { defer func() { fmt.Print(i) }() }. What comes out at the end?',
        options: ['333', '012', '210'],
        miss: ['Since Go 1.22, each round has its own i.', 'The last one that was put there runs first.', ''],
        answer: 2,
        why: 'Each function has the i of its own round, and the pile is worked off from the top.',
      },
    },
    { t: 'breakit', id: 'count', title: 'How many?', say: 'It should print: found 2.' },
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
    { t: 'viz', algo: 'pl-go-de-panic', caption: 'Compare place 5 with place 1. Which lines run in both?' },
    { t: 'syntax', id: 'panic', title: 'Error or panic?' },
    {
      t: 'lab',
      id: 'exit',
      title: 'Out through the window',
      ask: {
        q: 'defer Println("bye") stands first, then Println("hi"), then os.Exit(0). What is printed?',
        options: ['hi and bye', 'only hi', 'bye and hi'],
        miss: ['os.Exit does not leave through the door. It ends the program on the spot.', '', 'bye would come after hi, if at all.'],
        answer: 1,
        why: 'A panic runs the deferred calls. os.Exit does not.',
      },
    },
    { t: 'breakit', id: 'average', title: 'The average of nothing', say: 'It should print: no numbers.' },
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
    { t: 'viz', algo: 'pl-go-de-recover', caption: 'Share between 3 people. What does recover say?' },
    { t: 'syntax', id: 'recover', title: 'The usual shape' },
    {
      t: 'lab',
      id: 'no-panic',
      title: 'Nothing to catch',
      ask: {
        q: 'There is no panic at all, and you call fmt.Println(recover()). What is printed?',
        options: ['An error', '<nil>', 'nothing'],
        miss: ['To ask is always allowed.', '', 'Println does print something: the nil.'],
        answer: 1,
        why: 'nil means that there is no panic. That is why the code asks for r != nil.',
      },
    },
    { t: 'breakit', id: 'unnamed', title: 'Tell the caller', say: 'It should print: caught oops.' },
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
