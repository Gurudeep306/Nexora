import type { Page } from '@/learn/types'

/*
 * Escape analysis and garbage collection: the shared words. The Go is in in/go.ts.
 * Each page: a scene, why it matters, the words, then use, limits and a recap.
 */

const escapePage: Page = {
  id: 'escape',
  title: 'Stack or heap?',
  summary: 'A desk that is cleared at once, or a shelf that somebody must tidy.',
  blocks: [
    { t: 'viz', algo: 'pl-go-gc-escape', caption: 'Let build return s instead. What stays empty?' },
    {
      t: 'md',
      md: `- **The question:** where does a value lie, and who clears it away?
- **Stack:** cleared by itself when the function ends.
- **Heap:** for what lives longer. Tidying it takes time.`,
    },
    { t: 'syntax', id: 'escape', title: 'Ask the compiler' },
    {
      t: 'lab',
      id: 'allocs',
      title: 'Count the trips to the heap',
      ask: {
        q: 'One function uses &x only inside. The other stores &x in a global variable. How often does each use the heap?',
        options: ['1 and 1', '0 and 1', '0 and 0'],
        miss: ['& alone does not send x to the heap.', '', 'The global variable outlives the function, so x must too.'],
        answer: 1,
        why: 'What counts is whether the address gets out.',
      },
    },
    { t: 'breakit', id: 'sum', title: 'A sum without the heap', say: 'Adding up needs no heap. It should print 0.' },
    {
      t: 'make',
      id: 'largest',
      title: 'Return values, not addresses',
      task: 'Write `largest(xs) (int, bool)`: the largest number, and whether there is one. Print it, or `none`.',
      tests: [
        { input: '3 9 2\n', output: '9\n' },
        { input: '', output: 'none\n' },
        { input: '-5 -2\n', output: '-2\n' },
      ],
      slips: [
        { id: 'from-zero', out: ['9\n', 'none\n', '0\n'], say: '0 is not in the list. Start with the first number.' },
        { id: 'no-look', out: ['9\n', { stops: 'index out of range' }, '-2\n'], say: 'An empty list has no first number. Look at the length before.' },
      ],
      hints: ['`if len(xs) == 0 { return 0, false }`', 'Start with `best := xs[0]`.', '`if v, ok := largest(xs); ok { … }`'],
    },
    {
      t: 'md',
      md: `- **Use this** in code that runs millions of times.
- **Ignore it** elsewhere. Both ways are correct.
- **Remember:** you do not choose. The compiler decides, and it is always safe.`,
    },
    { t: 'check', ids: ['gc-es-safe', 'gc-es-new', 'gc-es-tool'] },
    {
      t: 'deeper',
      title: 'What else escapes?',
      blocks: [
        {
          t: 'md',
          md: `Often on the heap: what goes into an interface (as with \`fmt.Println\`), what a goroutine or a kept closure uses, slices whose size is known only at run time, and very large values.

\`go build -gcflags=-m\` explains each decision: *moved to heap: s*, *does not escape*. The rules change from version to version, so measure instead of guessing: \`go test -bench . -benchmem\` counts the allocations.

A goroutine starts with a stack of 2 KB. If it needs more, Go moves it to a larger one. So a Go stack never *overflows* early, as it can in C.

Read more: the Go FAQ, [How do I know whether a variable is allocated on the heap or the stack?](https://go.dev/doc/faq#stack_or_heap) Donovan and Kernighan, 2.3.4. Bodner, *Learning Go*, chapter 6.`,
        },
      ],
    },
  ],
}

const markPage: Page = {
  id: 'mark',
  title: 'What is garbage?',
  summary: 'Whatever the program can no longer reach.',
  blocks: [
    { t: 'viz', algo: 'pl-go-gc-mark', caption: 'Let main point to D. Who goes now?' },
    {
      t: 'md',
      md: `- **Before:** in C, you free every value by hand. Once too early, and the program breaks; never, and memory runs out.
- **The idea:** follow all pointers from the program. The rest is garbage.`,
    },
    { t: 'syntax', id: 'measure', title: 'Look at the heap' },
    {
      t: 'lab',
      id: 'ring',
      title: 'A ring of two',
      ask: {
        q: 'Two boxes of 8 MB point to each other. Then first, the only other pointer, becomes nil. What does mb() print before and after?',
        options: ['16 and 16', '16 and 8', '16 and 0'],
        miss: ['They hold each other, but the program cannot reach them.', 'If one can go, the other can too.', ''],
        answer: 2,
        why: 'Nobody comes to them from outside. So both are garbage.',
      },
    },
    { t: 'breakit', id: 'still-seen', title: 'Free the box', say: 'After the end, no box should be in use. It should print 0.' },
    { t: 'arrange', id: 'mark', title: 'Write the marker', goal: '`mark` marks x and everything that can be reached from it. Print 3.' },
    {
      t: 'make',
      id: 'garbage',
      title: 'Find the garbage',
      task: 'Read pairs: `a b` means that a points to b. The program starts at `main`. Print, sorted, everything that main **cannot** reach, or `nothing`.',
      tests: [
        { input: 'main a\na b\nc d\n', output: 'c d\n' },
        { input: 'main a\na main\n', output: 'nothing\n' },
        { input: 'main x\na b\nb a\n', output: 'a b\n' },
      ],
      slips: [
        { id: 'one-step', out: ['b c d\n', 'nothing\n', 'a b\n'], say: 'You go only one step from main. What a reaches is reached too.' },
        { id: 'counting', out: ['c\n', 'nothing\n', 'nothing\n'], say: 'You look for things without an arrow to them. Follow the arrows from main instead.' },
      ],
      hints: ['`links[a] = append(links[a], b)`, and remember every name.', 'A function `mark(x)`: marked already? Then return. Otherwise mark it, and call mark for all in links[x].', 'Call `mark("main")`. Then print the names without a mark.'],
    },
    {
      t: 'md',
      md: `- **Used in** Go, Java, C# and JavaScript.
- **Not for** files and connections. Close those yourself.
- **Remember:** one forgotten pointer keeps everything behind it.`,
    },
    { t: 'check', ids: ['gc-ma-what', 'gc-ma-ring', 'gc-ma-file'] },
    {
      t: 'deeper',
      title: 'Three colours, while the program runs',
      blocks: [
        {
          t: 'md',
          md: `The books speak of three colours. White: not met yet. Grey: met, but its pointers are still to be followed. Black: finished. At the end there is no grey, and white is garbage.

Go marks while your program runs on. If the program changes a pointer in the meantime, a small piece of extra code, the *write barrier*, tells the collector. The program stands still only for very short moments, at the beginning and at the end of marking.

The idea of marking is from John McCarthy, 1960, for Lisp. The three colours are from Dijkstra and others, 1978.

Read more: [A Guide to the Go Garbage Collector](https://go.dev/doc/gc-guide). Jones, Hosking and Moss, *The Garbage Collection Handbook*, chapter 2. Bodner, *Learning Go*, chapter 6, “Reducing the Garbage Collector’s Workload”.`,
        },
      ],
    },
  ],
}

const pacePage: Page = {
  id: 'pace',
  title: 'When does it run?',
  summary: 'Clean too often, and you waste time. Too rarely, and you need more room.',
  blocks: [
    { t: 'viz', algo: 'pl-go-gc-pace', caption: 'Set GOGC to 200. What do you win, and what do you pay?' },
    {
      t: 'md',
      md: `- **The problem:** marking takes time, even if there is little garbage.
- **The idea:** wait until it is worth it, as with dishes.
- **GOGC:** how much the heap may grow, in percent.`,
    },
    { t: 'syntax', id: 'pace', title: 'Two settings' },
    {
      t: 'lab',
      id: 'room',
      title: 'Ask for room once',
      ask: {
        q: 'We append 1000 numbers. Once we ask for room for 1000 first, once we do not. How many trips to the heap?',
        options: ['1, and more than 5', '1000 each', '1 each'],
        miss: ['', 'append takes more room than it needs, so it does not go each time.', 'Without room, append must move to a larger array several times.'],
        answer: 0,
        why: 'The best help for the collector is less garbage.',
      },
    },
    { t: 'breakit', id: 'pieces', title: 'A text of 100 pieces', say: 'At most 10 trips to the heap would do. It should print true.' },
    {
      t: 'make',
      id: 'in-place',
      title: 'Use the same array again',
      task: 'Read numbers into xs. Keep those **above 0**, in order, **in the array of xs**, without a new one. Print them, and whether `cap` is still the same.',
      tests: [
        { input: '3 -1 4\n', output: '[3 4] true\n' },
        { input: '-1 -2\n', output: '[] true\n' },
        { input: '1 2 3 -4 5\n', output: '[1 2 3 5] true\n' },
      ],
      slips: [
        { id: 'new-one', out: ['[3 4] false\n', '[] false\n', '[1 2 3 5] false\n'], say: 'The numbers are right, but they lie in a new array. Begin with a slice of xs that has length 0.' },
        { id: 'behind', out: ['[3 -1 4 3 4] false\n', '[-1 -2] true\n', '[1 2 3 -4 5 1 2 3 5] false\n'], say: 'You append behind the old numbers. Begin with length 0.' },
      ],
      hints: ['`kept := xs[:0]` has length 0 and the array of xs.', 'append writes to the front of the same array. It never overtakes the reading.', '`fmt.Println(kept, cap(kept) == cap(xs))`'],
    },
    {
      t: 'md',
      md: `- **Change GOGC** only after you have measured.
- **Set GOMEMLIMIT** where memory is limited, as in a container.
- **Remember:** less garbage helps more than any setting.`,
    },
    { t: 'check', ids: ['gc-pa-goal', 'gc-pa-less', 'gc-pa-limit'] },
    {
      t: 'deeper',
      title: 'The exact rule',
      blocks: [
        {
          t: 'md',
          md: `The guide gives it so: *Target heap memory = Live heap + (Live heap + GC roots) × GOGC / 100*. The roots are the stacks of the goroutines and the global variables. Our picture leaves them out. A very small heap is left in peace until 4 MB.

\`GODEBUG=gctrace=1 ./prog\` prints one line for each cleaning. \`sync.Pool\` keeps used values ready for the next one; that pays only if you make very many of the same kind.

\`GOMEMLIMIT\` came with Go 1.19. Near this limit, the collector runs more often. It is a wish, not a wall: the program does not stop there.

Read more: [A Guide to the Go Garbage Collector](https://go.dev/doc/gc-guide#GOGC). Harsanyi, *100 Go Mistakes*, 99: “Not understanding how the GC works”. Bodner, *Learning Go*, chapter 6, “Tuning the Garbage Collector”.`,
        },
      ],
    },
  ],
}

const leakPage: Page = {
  id: 'leak',
  title: 'Memory that never comes back',
  summary: 'The collector cannot take what you still hold.',
  blocks: [
    { t: 'viz', algo: 'pl-go-gc-leak', caption: 'Type clone. What is different at the end?' },
    {
      t: 'md',
      md: `- **The problem:** a server runs for weeks and needs a little more every day. One night it stops.
- **The cause:** something still points to what nobody uses. That is a *leak*.`,
    },
    { t: 'syntax', id: 'let-go', title: 'Let go' },
    {
      t: 'lab',
      id: 'two-bytes',
      title: 'Two bytes of 8 MB',
      ask: {
        q: 'title is file[:2], and file is 8 MB. Nothing else is kept. How much is in use?',
        options: ['About 8 MB', '2 bytes', 'Nothing'],
        miss: ['', 'The collector never frees a part of an array.', 'title is still there.'],
        answer: 0,
        why: 'With slices.Clone, only the two bytes would stay.',
      },
    },
    { t: 'breakit', id: 'queue', title: 'A line of large boxes', say: 'Three boxes of 8 MB, and two are taken out. It should print 8.' },
    { t: 'arrange', id: 'take', title: 'Take one out, and let go', goal: 'Take the first box out of `queue`. The array must not hold it any longer. Print true, then 2 true 16.' },
    {
      t: 'make',
      id: 'cache',
      title: 'A store that does not grow for ever',
      task: 'Read k, then words. Is the word in the store? Print `hit`. Otherwise print `miss` and put it in. The store holds at most **k** words: first throw out the one that has been **in there the longest**.',
      tests: [
        { input: '2 a b a c a b\n', output: 'miss\nmiss\nhit\nmiss\nmiss\nmiss\n' },
        { input: '1 a a b a\n', output: 'miss\nhit\nmiss\nmiss\n' },
        { input: '3 x y z x\n', output: 'miss\nmiss\nmiss\nhit\n' },
      ],
      slips: [
        { id: 'never-out', out: ['miss\nmiss\nhit\nmiss\nhit\nhit\n', 'miss\nhit\nmiss\nhit\n', 'miss\nmiss\nmiss\nhit\n'], say: 'Your store only grows. Throw one out when it holds k words.' },
        { id: 'by-use', out: ['miss\nmiss\nhit\nmiss\nhit\nmiss\n', 'miss\nhit\nmiss\nmiss\n', 'miss\nmiss\nmiss\nhit\n'], say: 'A hit must not move the word to the back. The time of coming in counts.' },
      ],
      hints: ['A map for the question, and a slice `order` for who came first.', 'Before you put one in: `if len(order) == k { … }`.', 'Throw out: `delete(store, order[0])`, then `order = order[1:]`.'],
    },
    {
      t: 'md',
      md: `- **Look at** maps that only grow, goroutines that wait for ever, and small slices of large arrays.
- **Remember:** if memory rises day by day, ask who still holds it. The tool *pprof* shows you.`,
    },
    { t: 'check', ids: ['gc-le-which', 'gc-le-goroutine', 'gc-le-map'] },
    {
      t: 'deeper',
      title: 'Find a leak with pprof',
      blocks: [
        {
          t: 'md',
          md: `Add \`import _ "net/http/pprof"\` to a server. Then \`go tool pprof http://localhost:6060/debug/pprof/heap\` shows which lines made the memory that is still in use. Take two pictures an hour apart, and compare. \`/debug/pprof/goroutine\` does the same for goroutines.

A map never gives back the room of its table, even if you delete every key. It uses it again for new ones. If it was once very large, make a new map.

Strings have the same trap as slices: \`s[:2]\` keeps all of s. \`strings.Clone\` helps.

Read more: the Go blog, [Profiling Go Programs](https://go.dev/blog/pprof). Harsanyi, *100 Go Mistakes*, 26, 28 and 62. Donovan and Kernighan, 11.5.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [escapePage, markPage, pacePage, leakPage]
