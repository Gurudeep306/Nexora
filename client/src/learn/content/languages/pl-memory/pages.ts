import type { Page } from '@/learn/types'

/*
 * Stack and heap: the beats and the words every language shares. Code, outputs
 * and messages are in in/<language>.ts.
 */

export const stack: Page = {
  id: 'stack',
  title: 'The stack',
  summary: 'Why a local variable ends with its call.',
  blocks: [
    { t: 'viz', algo: 'pl-mem-stack', caption: 'A call takes the next free slots. When it returns, the next call uses them again.' },
    { t: 'syntax', id: 'stack', title: 'What lands in the frame' },
    {
      t: 'make',
      id: 'digits',
      title: 'Every call starts at 0',
      task: 'Finish `digit_sum`: it adds the digits of n, so 472 gives 13. The program calls it once for each number it reads.',
      tests: [
        { input: '3\n472 8 90\n', output: '13\n8\n9\n' },
        { input: '1\n5\n', output: '5\n' },
        { input: '2\n11 11\n', output: '2\n2\n' },
        { input: '3\n0 999 70\n', output: '0\n27\n7\n' },
      ],
      hints: ['You need a sum of your own in each call, starting at 0.', 'n % 10 is the last digit. Dividing n by 10 drops it.', 'While n is above 0: add n % 10 to the sum, then divide n by 10.'],
      slips: [
        { id: 'carries-over', out: ['13\n21\n30\n', '5\n', '2\n4\n', '0\n27\n34\n'], say: 'The first answer is right, then they grow. Where does the sum start in the second call?', langs: ['c', 'cpp', 'java', 'python', 'js', 'go'] },
        { id: 'first-digit', out: ['9\n0\n0\n', '0\n', '1\n1\n', '0\n18\n0\n'], say: 'The first digit of each number is missing. When does your loop stop?' },
        { id: 'counts', out: ['3\n1\n2\n', '1\n', '2\n2\n', '0\n3\n2\n'], say: 'That is how many digits there are. The task wants them added.' },
        { id: 'last-digit', out: ['2\n8\n0\n', '5\n', '1\n1\n', '0\n9\n0\n'], say: 'Only the last digit was added. What has to happen again and again until n is 0?' },
      ],
    },
    {
      t: 'bridge',
      id: 'stack',
      title: 'A local without a value',
      rows: [
        { id: 'make', name: 'Made, but not filled' },
        { id: 'read', name: 'Reading it too early' },
      ],
    },
    {
      t: 'lab',
      id: 'stack',
      title: 'In and out',
      ask: { q: 'quarter calls half twice. What is the fourth line?', options: ['half out', 'half in', 'quarter out', 'quarter in'], answer: 1, miss: ['That came just before: it was the third line.', '', 'quarter leaves only after both calls.', 'quarter entered first. That was line one.'], why: 'The first half is finished and its frame is gone. The second half now starts, in the same place.' },
    },
    { t: 'breakit', id: 'stack', title: 'One number from a call', say: 'A call works out one number and hands it back. The program prints it.' },
    {
      t: 'deeper',
      title: 'Why the stack is so quick',
      blocks: [
        { t: 'md', md: 'The processor keeps one number, the **stack pointer**. Starting a call moves it by the size of the frame; returning moves it back. Nothing is searched for and nothing is cleaned.\n\nThe picture grows to the right. On most real machines the stack grows towards lower addresses, which changes nothing about the idea.' },
        { t: 'only', langs: ['c', 'cpp', 'rust', 'go'], blocks: [{ t: 'md', md: 'A whole record or a fixed-size array can sit in the frame itself. The compiler knows its size, so it knows how far to move the pointer. With optimisation on, many locals never reach memory at all: they stay in the processor\'s registers.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A Java frame holds numbers, booleans and references. Every object and array is on the heap, and the frame keeps the arrow to it.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'Here every variable in a frame is an arrow to a value kept elsewhere. Small numbers may be stored in place by the engine, but your program cannot tell.' }] },
        { t: 'md', md: "**Sources.** Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective*, §3.7; Nystrom, *Crafting Interpreters*, ch. 24; each language's own reference on local variables." },
      ],
    },
    { t: 'check', ids: ['mem-stk-order', 'mem-stk-local', 'mem-stk-reuse', 'mem-stk-frames'] },
  ],
}

export const heap: Page = {
  id: 'heap',
  title: 'The heap',
  summary: 'Memory that outlives the call.',
  blocks: [
    { t: 'viz', algo: 'pl-mem-heap', caption: 'A list made in a function can outlive it, because it is not in the frame.' },
    { t: 'syntax', id: 'heap', title: 'Asking for a block' },
    {
      t: 'lab',
      id: 'heap',
      title: 'Two calls, two blocks',
      ask: { q: 's[0] is changed to 100. What does the second line, t, print?', options: ['100 1 4', '0 1 4', '100 1 4 9', '0 1 4 9'], answer: 1, miss: ['The 100 went into the other block.', '', 'Nothing was added, and the 100 is in the other block.', 'squares(3) makes three numbers: 0, 1 and 4.'], why: 'Every call of squares makes a block of its own. Changing one cannot touch the other.' },
    },
    { t: 'breakit', id: 'heap', title: 'Store a 5', say: 'It should put 5 at place 0 and print it.' },
    { t: 'arrange', id: 'doubles', title: 'Make it, fill it, hand it back', goal: 'Build a function that hands back the doubles of 1 to n. The program prints 2 4 6.' },
    {
      t: 'make',
      id: 'countdown',
      title: 'Write countdown',
      task: 'Finish `countdown` so it hands back a new list: n, n − 1, and so on down to 1.',
      tests: [
        { input: '5\n', output: '5 4 3 2 1\n' },
        { input: '1\n', output: '1\n' },
        { input: '3\n', output: '3 2 1\n' },
        { input: '8\n', output: '8 7 6 5 4 3 2 1\n' },
      ],
      hints: ['The list needs n numbers. The first is n, the last is 1.', 'At position i, counting from 0, the number is n − i.', 'Loop i from 0 up to n, not including n, and store n − i.'],
      slips: [
        { id: 'up', out: ['1 2 3 4 5\n', '1\n', '1 2 3\n', '1 2 3 4 5 6 7 8\n'], say: 'The right numbers, but they go up. What belongs at position 0?' },
        { id: 'to-zero', out: ['4 3 2 1 0\n', '0\n', '2 1 0\n', '7 6 5 4 3 2 1 0\n'], say: 'Every number is one too small. At position 0, what should n − i give?' },
        { id: 'places', out: ['0 1 2 3 4\n', '0\n', '0 1 2\n', '0 1 2 3 4 5 6 7\n'], say: 'These are the positions themselves, 0, 1, 2. What should stand at position 0?' },
        { id: 'behind', out: ['0 0 0 0 0 5 4 3 2 1\n', '0 1\n', '0 0 0 3 2 1\n', '0 0 0 0 0 0 0 0 8 7 6 5 4 3 2 1\n'], say: 'The zeros are still there. Did you fill the places you have, or add new ones behind them?', langs: ['cpp', 'python', 'js', 'go', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'heap',
      title: 'Asking for a block elsewhere',
      rows: [
        { id: 'make', name: 'A block of n numbers' },
        { id: 'fresh', name: 'What is in it at first' },
        { id: 'back', name: 'Giving it back' },
      ],
    },
    { t: 'door', topic: 'pl-pointers', langs: ['c', 'cpp'], say: 'The arrow is a value of its own in C and C++: a pointer.' },
    {
      t: 'deeper',
      title: 'What a block costs',
      blocks: [
        { t: 'md', md: 'The allocator has to find a free piece of the right size and remember it, so a block costs more than a few stack slots. Use the heap when the size is only known while running, when the data is large, or when it must outlive the call.' },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go decides for you. **Escape analysis** keeps a value in the frame when it can prove nobody needs it after the call, and moves it to the heap otherwise. `go build -gcflags=-m` prints each decision.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'malloc hands back NULL when there is no memory, so check before you write. Its block holds whatever was there before; calloc gives one filled with zeros.' }] },
        { t: 'only', langs: ['cpp', 'rust'], blocks: [{ t: 'md', md: 'The vector itself is three small values in the frame: an arrow to the block, how many items there are, and how many would fit. Returning it moves those three. The numbers stay where they are.' }] },
        { t: 'only', langs: ['java', 'python', 'js'], blocks: [{ t: 'md', md: 'You never say "heap" here: every list and object is there. That is why a function can hand back whatever it makes without a second thought.' }] },
        { t: 'md', md: "**Sources.** Kernighan & Ritchie, *The C Programming Language*, §7.8.5; Bryant & O'Hallaron, *Computer Systems*, §9.9; the Go FAQ, \"How do I know whether a variable is allocated on the heap or the stack?\"" },
      ],
    },
    { t: 'check', ids: ['mem-heap-outlive', 'mem-heap-who', 'mem-heap-where', 'mem-heap-two'] },
  ],
}

export const objects: Page = {
  id: 'objects',
  title: 'One list or two?',
  summary: 'What b = a really copies when a is a list.',
  blocks: [
    { t: 'viz', algo: 'pl-mem-copy', caption: 'The same line, b = a, shares in some languages, copies in C++ and moves in Rust.' },
    { t: 'syntax', id: 'objects', title: 'The same list, and a new one' },
    {
      t: 'lab',
      id: 'objects',
      title: 'Three names',
      ask: { q: 'b is a, c is a copy of a. b[0] becomes 9, c[1] becomes 7. What does the first line, a, print?', options: ['1 2 3', '9 7 3', '9 2 3', '1 7 3'], answer: 2, miss: ['b is the same list, so its change shows here.', 'The 7 went into c, which is separate.', '', 'It is the 9 that lands in a, not the 7.'], why: 'a and b are one list, so the 9 shows in both. c is a list of its own, so the 7 stays there.' },
    },
    { t: 'breakit', id: 'objects', title: 'A change in the right place', say: 'Every change should land, and nothing else should move.' },
    { t: 'arrange', id: 'own', title: 'A copy of its own', goal: 'Copy the list, change only the copy, then print both.' },
    {
      t: 'make',
      id: 'raised',
      title: 'Leave the original alone',
      task: 'Finish `raised` so it hands back a **new** list with 10 added to each mark. The old list must not change.',
      tests: [
        { input: '3\n70 80 90\n', output: '70 80 90\n80 90 100\n' },
        { input: '1\n5\n', output: '5\n15\n' },
        { input: '4\n0 -10 33 2\n', output: '0 -10 33 2\n10 0 43 12\n' },
      ],
      hints: ['The first line printed is the old list. It must come out untouched.', 'Make a new list first, then fill it.', 'Each new number is the old one plus 10, at the same position.'],
      slips: [
        { id: 'shared', out: ['80 90 100\n80 90 100\n', '15\n15\n', '10 0 43 12\n10 0 43 12\n'], say: 'The old list changed too. Is the one you hand back a list of its own?' },
        { id: 'copy-only', out: ['70 80 90\n70 80 90\n', '5\n5\n', '0 -10 33 2\n0 -10 33 2\n'], say: 'Both lines are the same. The copy is there, but nobody added anything.' },
        { id: 'wrong-list', out: ['80 90 100\n70 80 90\n', '15\n5\n', '10 0 43 12\n0 -10 33 2\n'], say: 'The two lists are the wrong way round: the old one got the 10. Which list do you change?' },
      ],
    },
    {
      t: 'bridge',
      id: 'objects',
      title: 'b = a elsewhere',
      rows: [
        { id: 'assign', name: 'b = a' },
        { id: 'copy', name: 'A separate list' },
        { id: 'same', name: 'Is it the same block?' },
      ],
    },
    { t: 'door', topic: 'pl-rust-ownership', langs: ['rust'], say: 'One owner at a time is the idea Rust is built on.' },
    {
      t: 'deeper',
      title: 'Copies that go only one level down',
      blocks: [
        { t: 'only', langs: ['python', 'js', 'java'], blocks: [{ t: 'md', md: 'A copy of a list copies its arrows. If the items are lists themselves, both copies lead to the same inner ones: a **shallow** copy. `copy.deepcopy(a)` in Python and `structuredClone(a)` in JavaScript copy all the way down. In Java you copy each inner array yourself.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A slice is a small header: an arrow, a length and a capacity. `b := a` copies the header. An `append` may then write into the shared array or move to a new one, so two slices can drift apart without warning. `slices.Clone` makes the intent clear.\n\nA Go **array**, `[3]int`, is different: assigning it copies all its numbers.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Assigning a pointer copies an address. To copy the numbers, get a second block and use `memcpy(c, a, n * sizeof *a);`. Each block then needs its own free.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`auto& b = a;` shares, and `auto b = std::move(a);` hands the block over without copying a single number, as Rust does by default. A plain `auto b = a;` always copies.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Numbers, booleans and characters are **Copy**: `let y = x;` leaves both usable. A Vec or String owns a block, so it moves. `&a` lends the list without giving it away.' }] },
        { t: 'md', md: '**Sources.** Ramalho, *Fluent Python*, ch. 6; the Go blog, "Go Slices: usage and internals"; Klabnik & Nichols, *The Rust Programming Language*, ch. 4; Stroustrup, *A Tour of C++*, ch. 6.' },
      ],
    },
    { t: 'check', ids: ['mem-obj-out', 'mem-obj-which', 'mem-obj-copy', 'mem-obj-num'] },
  ],
}

export const cleanup: Page = {
  id: 'cleanup',
  title: 'Giving it back',
  summary: 'By hand, by a brace, or by a collector.',
  blocks: [
    { t: 'viz', algo: 'pl-mem-free', caption: 'Someone has to give each block back. Who that is depends on the language.' },
    { t: 'syntax', id: 'cleanup', title: 'The line that lets go' },
    {
      t: 'make',
      id: 'remember',
      title: 'Hold only three pages',
      task: 'Each number makes a page of 1000 values. Finish `remember` so only the **newest three** pages are held, and the oldest is let go.',
      tests: [
        { input: '5\n1 2 3 4 5\n', output: '3 4 5\n' },
        { input: '2\n7 8\n', output: '7 8\n' },
        { input: '3\n4 4 6\n', output: '4 4 6\n' },
        { input: '4\n9 1 2 3\n', output: '1 2 3\n' },
      ],
      hints: ['The new page is already stored at the end.', 'If more than three are held now, the first one is the oldest.', 'Take out the page at position 0, and only when there are more than three.'],
      slips: [
        { id: 'keeps-all', out: ['1 2 3 4 5\n', '7 8\n', '4 4 6\n', '9 1 2 3\n'], say: 'Every page is still held. This program would grow for as long as it runs.' },
        { id: 'keeps-first', out: ['1 2 3\n', '7 8\n', '4 4 6\n', '9 1 2\n'], say: 'Three pages, but the oldest ones. Which end of the list did you take from?' },
        { id: 'one-short', out: ['4 5\n', '7 8\n', '4 6\n', '2 3\n'], say: 'Only two pages are left. Three are allowed: look at your test.' },
      ],
    },
    {
      t: 'bridge',
      id: 'cleanup',
      title: 'Who does it elsewhere',
      rows: [
        { id: 'who', name: 'Who frees the block' },
        { id: 'when', name: 'When' },
        { id: 'early', name: 'Letting go early' },
      ],
    },
    {
      t: 'lab',
      id: 'cleanup',
      title: 'Which blocks are still held?',
      ask: { q: 'Four rounds make a block each. Only even rounds are kept. How many are held at the end?', options: ['0', '1', '4', '2'], answer: 3, miss: ['kept still leads to some of them.', 'Two rounds are even: 2 and 4.', 'The blocks of the odd rounds have no arrow left.', ''], why: 'kept still leads to the blocks of rounds 2 and 4. The other two were let go in their own round.' },
    },
    { t: 'breakit', id: 'cleanup', title: 'Blocks in and out', say: 'Each block should go back once, as soon as nobody needs it.' },
    {
      t: 'deeper',
      title: 'How a collector knows',
      blocks: [
        { t: 'only', langs: ['java', 'js', 'go'], blocks: [{ t: 'md', md: 'The collector starts from what the program can name: the frames on the stack and the shared variables. It follows every arrow and marks what it reaches. The rest is free. It runs when it likes, so it is wrong for files and connections, which need closing at a known moment.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'CPython counts the arrows to each object and frees it when the count reaches 0. Two objects that point at each other never reach 0, so a second collector looks for such rings now and then. Other Pythons may free later: use `with` for files.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Tying a block to a variable\'s room is called **RAII**. In modern C++ you rarely write new or delete: a vector, a string or a `std::unique_ptr` owns the block and frees it, also when an exception passes through.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'When an owner leaves its room, Rust calls its **drop**. Variables go in the reverse order they were made. The compiler checks that nothing still borrows the block.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Tools find what the eye misses: `gcc -fsanitize=address -g` stops at the exact line of a double free, a use after free or a write past the end, and lists leaks at the end.' }] },
        { t: 'md', md: "**Sources.** Jones, Hosking & Moss, *The Garbage Collection Handbook*, ch. 2 and 5; Stroustrup, *A Tour of C++*, ch. 6; Python's docs for the gc module; the Go garbage collector guide." },
      ],
    },
    { t: 'check', ids: ['mem-cln-match', 'mem-cln-leak', 'mem-cln-gc', 'mem-cln-after'] },
  ],
}

export const depth: Page = {
  id: 'depth',
  title: 'When the stack is full',
  summary: 'What happens one call too many.',
  blocks: [
    { t: 'viz', algo: 'pl-mem-depth', caption: 'Every call that waits keeps its frame. Too many waiting calls, and the stack is full.' },
    { t: 'syntax', id: 'depth', title: 'The line that keeps a frame waiting' },
    {
      t: 'lab',
      id: 'depth',
      title: 'Half each time',
      ask: { q: 'steps calls itself with half of n until n is 1. How many calls for 1,000,000?', options: ['1000000', '20', '1000', '500000'], answer: 1, miss: ['That would be one step at a time. Here n halves.', '', 'That is far more than halving needs.', 'That is n after the first halving.'], why: 'Halving gets to 1 in no time: 20 frames at most. Depth that halves is safe; depth that grows with n is not.' },
    },
    { t: 'breakit', id: 'depth', title: 'Down by twos', say: 'It should take 2 off each time and then stop.' },
    {
      t: 'make',
      id: 'total',
      title: 'No waiting frames',
      task: 'Finish `total` with a **loop**: add 1 to n. It must also work for a million.',
      tests: [
        { input: '10\n', output: '55\n' },
        { input: '1\n', output: '1\n' },
        { input: '0\n', output: '0\n' },
        { input: '1000000\n', output: '500000500000\n' },
      ],
      hints: ['One variable collects the sum, so no call has to wait.', 'Start at 0 and add each number from 1 to n.', 'The last answer is larger than two billion, so the sum needs the wide number type already in the code.'],
      slips: [
        { id: 'stops-early', out: ['45\n', '0\n', '0\n', '499999500000\n'], say: 'The answer is too small by exactly n. Does the loop reach n itself?' },
        { id: 'only-last', out: ['10\n', '1\n', '0\n', '1000000\n'], say: 'This is just n. Does each number get added, or does it replace the sum?' },
        { id: 'narrow', out: ['55\n', '1\n', '0\n', '1784293664\n'], say: 'Right for small n, wrong for a million. How large a number fits in an int?', langs: ['java'] },
        { id: 'waits', out: ['55\n', '1\n', '0\n', { stops: { python: 'RecursionError', js: 'call stack', java: 'StackOverflowError' } }], say: 'It stops at a million: every call waits for the next one, and the stack is full. How many frames does a loop need?', langs: ['python', 'js', 'java'] },
      ],
    },
    {
      t: 'bridge',
      id: 'depth',
      title: 'One call too many elsewhere',
      rows: [
        { id: 'says', name: 'What you see' },
        { id: 'room', name: 'Usual room' },
        { id: 'catch', name: 'Can the program carry on?' },
      ],
    },
    {
      t: 'deeper',
      title: 'How much room is there?',
      blocks: [
        { t: 'md', md: 'A plain frame takes some tens of bytes to a few hundred. On Linux the main stack is usually 8 MB, so tens of thousands of waiting calls are fine and millions are not. When the depth grows with the input, as in walking a long chain, use a loop with a list of your own as the stack: it lives on the heap, where there is far more room.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python counts calls itself and stops at 1000 by default. `sys.setrecursionlimit` raises the limit.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`java -Xss16m Main` gives each new thread a 16 MB stack.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A goroutine starts with a few kilobytes. When they are used up, the runtime moves the stack to a larger place and fixes the pointers into it. The limit is 1 GB on 64-bit machines, which is why the example sets a smaller one.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'New threads get 2 MB. `std::thread::Builder::new().stack_size(…)` asks for more.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'A large local array fills the stack without any recursion: `int grid[2000][2000];` is 16 MB. Put it on the heap.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The limit depends on the engine and on the size of each frame: about ten thousand calls in Node.' }] },
        { t: 'md', md: "**Sources.** Bryant & O'Hallaron, *Computer Systems*, §3.7 and §9.9; Python's docs for sys.setrecursionlimit; the Go docs for debug.SetMaxStack; the Rust docs for std::thread." },
      ],
    },
    { t: 'check', ids: ['mem-dep-why', 'mem-dep-catch', 'mem-dep-half', 'mem-dep-frames'] },
  ],
}
