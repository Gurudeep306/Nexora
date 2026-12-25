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
    {
      t: 'start',
      title: 'Who clears up after you?',
      scene: 'Your desk at work is cleared every evening in one go. What you still need tomorrow goes to the store. But somebody must tidy the store.',
      before: 'Without knowing this, all values look alike, and a slow program gives no hint why.',
      trouble: 'A function that runs a million times puts a million things in the store. The tidying then takes more time than the work.',
      idea: 'What is needed **only during the function** stays on the **desk**. What **lives longer** goes to the **store**.',
      like: [
        ['house', 'The desk', 'the **stack**'],
        ['boxes', 'The store', 'the **heap**'],
        ['steps', 'Carrying it over', 'the value **escapes**'],
      ],
      terms: [
        ['Stack', 'Memory for the running functions. It is cleared by itself when a function ends.'],
        ['Heap', 'Memory for what lives longer. The garbage collector tidies it.'],
        ['Escape', 'A value escapes if it may still be needed after its function has ended.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-story-desk', caption: '1 is needed tomorrow, 0 is not. What if nothing is needed?' },
    {
      t: 'reason',
      steps: [
        ['What happens to the desk in the evening?', 'All that is on it goes, in one sweep. Nobody looks at the single things.'],
        ['When would that be wrong?', 'When I need one of them tomorrow.'],
        ['What has to be decided for each thing, then?', 'Whether it is still needed after this evening.'],
        ['Who can know that beforehand?', 'Whoever has read the plan for the whole day. For a program, that is the compiler.'],
        ['What does the compiler look for?', 'Whether an address gets out: it is returned, stored somewhere outside, or given to a goroutine.'],
        ['And what does it do then?', 'The value **escapes**: its place is on the heap, and not on the stack.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-escape', caption: 'Let build return s instead. What stays empty?' },
    { t: 'syntax', id: 'escape', title: 'Ask the compiler' },
    {
      t: 'recipe',
      title: 'How to find out where a value goes',
      steps: [
        ['Follow its address. Does it leave the function?', 'If yes, the value must live on, so it goes to the heap.'],
        ['Ask the compiler: `go build -gcflags=-m`.', 'It writes a line for each value that escapes.'],
        ['Is that line in code that runs very often?', 'Only there is it worth a change.'],
        ['Return a small value itself, not its address.', 'A copy on the stack costs almost nothing.'],
      ],
    },
    {
      t: 'lab',
      id: 'allocs',
      title: 'Count the trips to the heap',
      ask: {
        q: 'One function uses &x only inside. The other stores &x in a global variable. How often does each use the heap?',
        options: ['1 and 1', '0 and 0', '0 and 1'],
        miss: ['& alone does not send x to the heap.', 'The global variable outlives the function, so x must too.', ''],
        answer: 2,
        why: 'What counts is whether the address gets out.',
      },
    },
    {
      t: 'worked',
      title: 'Two functions, step by step',
      goal: 'Count the trips to the heap.',
      lab: 'allocs',
      rows: [
        { do: 'inside makes x and uses &x. The address does not leave the function.', now: { 'x lies': 'on the stack' } },
        { do: 'So 100 calls make no trip to the heap.', now: { 'x lies': 'on the stack' }, out: '0' },
        { do: 'kept puts &x into a global variable. x must live on.', now: { 'x lies': 'on the heap' } },
        { do: 'So each call makes one trip.', now: { 'x lies': 'on the heap' }, out: '1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A copy goes out',
          ask: 'A function makes a point p. It ends with `return p`, not with `return &p`. Where can p lie?',
          work: ['The caller gets a copy of the two numbers.', 'Nobody needs the p of the function any more.'],
          answer: 'On the stack. Its place is free at once, without any tidying.',
        },
        {
          title: 'A rule from C',
          ask: 'In C, you must never return the address of a local variable. Is it a mistake in Go, too?',
          work: ['In C, the place is gone when the function ends.', 'In Go, the compiler sees that the address gets out, and puts the value on the heap.'],
          answer: 'No, it is safe. It only costs some tidying later.',
        },
        {
          title: 'Without the address',
          ask: 'The animation now returns s itself, a copy. Where does s live?',
          algo: 'pl-go-gc-escape',
          input: { back: 's' },
          answer: 'On the stack of build. The collector never hears of it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Code that runs millions of times', 'One trip less in the inner loop can be worth it.'],
        ['Reading what a tool tells you', '“escapes to heap” is no error, only a hint.'],
      ],
      avoid: ['Everywhere else. Both ways are correct, so write what is easy to read.'],
    },
    { t: 'breakit', id: 'sum', title: 'A sum without the heap', say: 'Adding up needs no heap. It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['“A pointer is always faster than a copy.”', 'It may send the value to the heap.', 'Copy small values, and measure.'],
        ['“Returning &x is dangerous, as in C.”', 'In Go it is safe: x simply goes to the heap.', 'Use it when you need it.'],
      ],
      points: [
        'Stack: cleared by itself. Heap: needs tidying.',
        'The compiler decides, and it is always safe.',
        'An address that leaves takes its value along.',
        'Measure before you change anything.',
      ],
    },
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
    {
      t: 'start',
      title: 'How do you know what is rubbish?',
      scene: 'A cellar is full. You take a list of all who live in the house, and ask each one what is theirs. What belongs to nobody can go.',
      before: 'In C, you give back every value by hand.',
      trouble: 'Once too early, and another part of the program breaks. Never, and the memory fills up.',
      idea: 'Start at what the program **holds**, and follow **every pointer**. What you never reach, nobody can use.',
      like: [
        ['people', 'Who lives in the house', 'the **roots**'],
        ['link', '“This is mine”', 'a **pointer**'],
        ['cross', 'Belongs to nobody', '**garbage**'],
      ],
      terms: [
        ['Garbage', 'Values that the program can no longer reach.'],
        ['Root', 'Where the search begins: global variables, and variables of running functions.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-story-cellar', caption: 'Then type 1: now somebody owns the box, too.' },
    {
      t: 'reason',
      steps: [
        ['How do I see that something belongs to nobody?', 'I can’t. Nothing says of itself that it is garbage.'],
        ['What can I find out, then?', 'What does belong to someone. I ask everybody in the house, and mark what they name.'],
        ['And if a thing belongs to a thing, like the pump to the bicycle?', 'Then I go on from there: from the bicycle to the pump.'],
        ['When am I done?', 'When no mark leads to anything new.'],
        ['What about two things that only belong to each other?', 'Nobody named them, so neither gets a mark. Both can go.'],
        ['What is this method called?', '**Mark and sweep**: mark what can be reached from the roots, and clear away the rest.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-mark', caption: 'Let main point to D. Who goes now?' },
    { t: 'syntax', id: 'measure', title: 'Look at the heap' },
    {
      t: 'recipe',
      title: 'How the collector works',
      steps: [
        ['It marks everything the roots point to.', 'The program can reach this directly.'],
        ['From there, it follows each pointer and marks further.', 'Reachable in two steps is reachable, too.'],
        ['It stops when nothing new turns up.', 'A mark also stops it from going round in circles.'],
        ['What has no mark is garbage.', 'Its memory is free for new values.'],
      ],
    },
    {
      t: 'lab',
      id: 'ring',
      title: 'A ring of two',
      ask: {
        q: 'Two boxes of 8 MB point to each other. Then first, the only other pointer, becomes nil. What does mb() print before and after?',
        options: ['16 and 16', '16 and 0', '16 and 8'],
        miss: ['They hold each other, but the program cannot reach them.', '', 'If one can go, the other can too.'],
        answer: 1,
        why: 'Nobody comes to them from outside. So both are garbage.',
      },
    },
    {
      t: 'worked',
      title: 'A ring of two, step by step',
      goal: 'See that a ring does not save itself.',
      lab: 'ring',
      rows: [
        { do: 'a and b point to each other. first points to a.', now: { first: 'a' } },
        { do: 'From first to a, from a to b: both are reached. 8 MB each.', now: { first: 'a' }, out: '16' },
        { do: 'first lets go.', now: { first: 'nil' } },
        { do: 'No way leads to the ring any more. That they hold each other does not help.', now: { first: 'nil' }, out: '0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Who stays?',
          ask: 'main points to A, and A points to B. C points to B as well, but nothing points to C. What goes?',
          work: ['From main you reach A, and from A you reach B.', 'No way leads to C. That it points somewhere does not help.'],
          answer: 'Only C.',
        },
        {
          title: 'One link is cut',
          ask: 'main points to A, A to B, and B to C. Now A lets go of B. What happens?',
          work: ['From main, only A can be reached.', 'B still points to C, but nobody comes to B.'],
          answer: 'B and C both go. One nil can free a whole chain.',
        },
        {
          title: 'Another beginning',
          ask: 'In the animation, main holds D, and not A. What is garbage now?',
          algo: 'pl-go-gc-mark',
          input: { root: 'D' },
          answer: 'A, B and C. D and E stay, though they point to each other: this time a way leads there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In Go, Java, C# and JavaScript', 'You make values, and never free them.'],
        ['Finding out why something stays', 'Ask: from which root does a way lead to it?'],
      ],
      avoid: ['Files and connections. The collector knows only memory. Close those yourself.'],
    },
    { t: 'breakit', id: 'still-seen', title: 'Free the box', say: 'After the end, no box should be in use. It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Setting a variable to nil, while a list still holds the value.', 'The memory stays in use.', 'Take it out of the list as well.'],
        ['Calling `runtime.GC()` to be fast.', 'The program only gets slower.', 'Let Go choose the moment.'],
      ],
      points: [
        'Reachable: stays. Not reachable: garbage.',
        'The search starts at the roots.',
        'Rings are no problem.',
        'One forgotten pointer keeps all that is behind it.',
      ],
    },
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
    {
      t: 'start',
      title: 'How often should you tidy?',
      scene: 'You could wash up after each cup, or only when no cup is left. The first takes all day, the second needs many cups.',
      before: 'Without a rule, the collector would run too often or too late.',
      trouble: 'Marking takes time, even if there is hardly any garbage. But if you wait, the memory grows.',
      idea: 'Wait until the heap **has grown by a share** of what was in use last time. Normal is 100 percent: twice as much.',
      like: [
        ['boxes', 'The cups in use', 'the **live** heap'],
        ['ruler', 'How many more you allow', '**GOGC**'],
        ['cone', 'No more room in the kitchen', '**GOMEMLIMIT**'],
      ],
      terms: [
        ['Live', 'What was still reachable after the last cleaning.'],
        ['GOGC', 'How much the heap may grow until the next cleaning, in percent.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-story-cups', caption: 'How often do you wash up, and how many cups do you need?' },
    {
      t: 'reason',
      steps: [
        ['What does washing up cost?', 'A walk to the sink and hot water, for one cup as well as for ten.'],
        ['And what does it cost to wait?', 'Room. The used cups stand around.'],
        ['So when is a good moment?', 'When enough of them have come together, so that the walk is worth it.'],
        ['Is “enough” always the same number?', 'No. With ten people in the house it is more than with two. It depends on how many cups are in use.'],
        ['What rule follows from that?', 'Wait until as many have been added as were in use after the last time.'],
        ['Where can I change this share?', 'With **GOGC**. 100 is this rule, 200 waits for twice as many, 50 for half as many.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-pace', caption: 'Set GOGC to 200. What do you win, and what do you pay?' },
    { t: 'syntax', id: 'pace', title: 'Two settings' },
    {
      t: 'recipe',
      title: 'What to do when the collector takes too much time',
      steps: [
        ['Measure first.', 'Often the time is lost somewhere else.'],
        ['Make less garbage: `make([]int, 0, n)`.', 'Asking for the room once saves many trips.'],
        ['Use a slice again: `xs[:0]`.', 'The array stays, only the length begins at 0.'],
        ['Only then change GOGC.', 'A larger number: less work, but more memory.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Room for 1000, step by step',
      goal: 'Compare the trips to the heap.',
      lab: 'room',
      rows: [
        { do: 'With make and 1000 places: one trip, then all 1000 fit.', now: { 'with room': '1' } },
        { do: 'Without room, append must move again and again to a larger array.', now: { 'with room': '1', without: 'more than 5' } },
        { do: 'Print the first number, and whether the second is above 5.', now: { 'with room': '1', without: 'more than 5' }, out: '1 true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Half as many',
          ask: 'After cleaning, 10 MB are in use, and GOGC is 50. When does the collector run again?',
          work: ['50 percent of 10 MB are 5 MB.', '10 plus 5 is 15.'],
          answer: 'At about 15 MB.',
        },
        {
          title: 'A container with a wall',
          ask: '300 MB are in use, GOGC is 100, and the container allows 500 MB. What can go wrong?',
          work: ['The next goal is 600 MB.', 'The container ends the program at 500.'],
          answer: 'The program is stopped before the collector starts. GOMEMLIMIT, a little below 500, makes it run earlier.',
        },
        {
          title: 'More in use, more room',
          ask: 'The animation has 8 MB in use, and GOGC is 200. Where is the goal?',
          algo: 'pl-go-gc-pace',
          input: { live: '8', gogc: '200' },
          answer: 'At 24 MB: the 8, and twice as much on top.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A server in a container', 'GOMEMLIMIT a little below the limit of the container.'],
        ['A short program', 'With GOGC=off it never cleans, if the memory is enough.'],
      ],
      avoid: ['Small programs. The normal setting is good, and you will notice nothing.'],
    },
    { t: 'breakit', id: 'pieces', title: 'A text of 100 pieces', say: 'At most 10 trips to the heap would do. It should print true.' },
    {
      t: 'recap',
      mistakes: [
        ['Building a text with += in a loop.', 'Each round makes a new text, and garbage.', '`strings.Builder`'],
        ['Taking GOMEMLIMIT for a wall.', 'The program can still use more.', 'Leave some room, and make less garbage.'],
      ],
      points: [
        'Less garbage helps more than any setting.',
        'GOGC=100: clean when the heap has doubled.',
        'Larger GOGC: less work, more memory.',
        'Know the size? Ask for the room at once.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a program can still grow and grow',
      scene: 'You keep one photo from each old magazine. But you never cut it out, so you keep all the magazines. Every year there is less room.',
      before: 'Many think: Go has a collector, so memory can’t run out.',
      trouble: 'A server needs a little more each day. After three weeks it stops in the middle of the night.',
      idea: 'The collector takes only what **nobody holds**. So look for what you **still hold without need**.',
      like: [
        ['book', 'The whole magazine', 'the large **array**'],
        ['star', 'The one photo', 'a small **slice** of it'],
        ['pencil', 'Cutting it out', '`slices.Clone`'],
      ],
      terms: [
        ['Leak', 'Memory that is no longer needed, but still held by something.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-story-magazines', caption: 'Then type 1: cut the photo out each year.' },
    {
      t: 'reason',
      steps: [
        ['Who holds on to the magazine?', 'I do. Nobody else would keep it.'],
        ['Do I want it?', 'No, only one photo. But the photo is a part of the magazine.'],
        ['Can whoever tidies up know that?', 'No. They see that I hold it, and leave it alone.'],
        ['So what has to change?', 'Not the tidying. What I hold.'],
        ['How do I hold only the photo?', 'I cut it out. It is a small thing of its own, and I let go of the rest.'],
        ['What is that in Go?', '`title = slices.Clone(file[:2])`. What is held but no longer needed is called a **leak**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-gc-leak', caption: 'Type clone. What is different at the end?' },
    { t: 'syntax', id: 'let-go', title: 'Let go' },
    {
      t: 'recipe',
      title: 'How to let go',
      steps: [
        ['Need only a small part? `slices.Clone(big[:2])`.', 'The small copy has its own array, and big can go.'],
        ['Took something out of a queue? `queue[0] = nil` first.', 'The array still has that place, even if the slice does not see it.'],
        ['A map that only grows? Delete old keys.', 'A map never forgets by itself.'],
        ['Give each goroutine a way to end.', 'One that waits for ever holds all that it uses.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two bytes of a large file, step by step',
      goal: 'See how much two bytes can hold.',
      lab: 'two-bytes',
      rows: [
        { do: 'file is a slice of 8 MB.', now: { 'in use': '8 MB' } },
        { do: 'title sees only the first two bytes, but in the same array.', now: { 'in use': '8 MB' } },
        { do: 'file lets go. title still points into the array.', now: { 'in use': '8 MB' } },
        { do: 'An array is freed as a whole or not at all.', now: { 'in use': '8 MB' }, out: '2 8' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A thousand previews',
          ask: 'You read 1000 files of 2 MB, and keep the first 100 bytes of each as a slice. How much memory stays in use?',
          work: ['Each slice holds its whole array: 2 MB.', 'A thousand of them make 2 GB.', 'With Clone, it is 1000 times 100 bytes.'],
          answer: '2 GB. With `slices.Clone`, only about 100 KB.',
        },
        {
          title: 'One who waits for ever',
          ask: 'Each request starts a goroutine that waits for a value, and nobody ever sends it. What is there after 10,000 requests?',
          work: ['A goroutine that waits is still there, with a stack of a few KB.', 'The collector does not end it.'],
          answer: '10,000 goroutines, and some 20 MB or more. Give each one a way out, such as `ctx.Done()`.',
        },
        {
          title: 'Cut out',
          ask: 'The animation now takes a clone. What can go when the function ends?',
          algo: 'pl-go-gc-leak',
          input: { how: 'clone' },
          answer: 'The whole 8 MB. The two bytes have an array of their own.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Servers that run for weeks', 'A little each day becomes a lot.'],
        ['Stores of results', 'Set a limit, and throw out the oldest.'],
      ],
      avoid: ['Programs that run for a second. At the end, the system takes back everything.'],
    },
    { t: 'breakit', id: 'queue', title: 'A line of large boxes', say: 'Three boxes of 8 MB, and two are taken out. It should print 8.' },
    {
      t: 'recap',
      mistakes: [
        ['`queue = queue[1:]` and nothing else.', 'The array still holds the first one.', 'Set the place to nil before.'],
        ['A goroutine that waits at a channel nobody uses.', 'It stays until the program ends.', 'A context, or close the channel.'],
      ],
      points: [
        'The collector frees only what nobody holds.',
        'A small slice keeps its whole array.',
        'Maps and queues must let go by themselves.',
        'Memory rises each day? Ask who still holds it, with pprof.',
      ],
    },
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
      hints: ['A map for the question, and a slice `order` for who came first.', 'Before you put one in: `if len(order) == k { … }`.', 'Throw out: `delete(store, order[0])`. Then `order[0] = ""`, so that the array lets go of the word, and `order = order[1:]`.'],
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
