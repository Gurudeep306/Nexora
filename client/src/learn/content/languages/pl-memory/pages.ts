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
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['list', 'What you can do already', 'Give values a name, put them in lists, and cut the work into functions.'],
        ['question', 'What is missing', 'Where do all these values **live** while the program runs? And how long?'],
        ['alarm', 'Why it matters', 'A list changes behind your back. A program grows for a week, then stops. Both start here.'],
        ['form', 'Making your own types', 'A student is a name **and** a mark. You will put them in one record.'],
      ],
      stops: [
        ['Stack and heap', 'You can say where a value is, who else can change it, and when it goes.'],
        ['Records and enums', 'You can build a type for the thing your program is about.'],
      ],
    },
    {
      t: 'start',
      title: 'Why every call gets its own room',
      scene: 'A shopkeeper adds up one bill after another on a small slate. Every bill must start at 0 again.',
      before: 'Without rooms of their own, all functions would write on one shared board.',
      trouble: 'Two of them use the name `total`, and one wipes out the other’s number.',
      idea: 'Give every call its **own small room**, from its start to its end.',
      like: [
        ['shop', 'One customer', 'one **call**'],
        ['note', 'The slate for this bill', 'the **frame** of the call'],
        ['repeat', 'The next customer, the same slate', 'the next call, **the same place**'],
      ],
      but: 'The shopkeeper wipes the slate. A call that ends wipes nothing: the next one writes over it.',
      terms: [
        ['Memory', 'Where a running program keeps its values: one long row of numbered places, like the lockers at a station.'],
        ['Local variable', 'A variable made inside a function. It belongs to one call.'],
        ['Frame', 'The room of one call: a slot for each of its local variables.'],
        ['Stack', 'The memory for frames, the newest on top.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-story-slate', caption: 'The shopkeeper’s slate. Follow what stands on it when the second customer comes.' },
    {
      t: 'reason',
      steps: [
        ['What does one bill need while it is added up?', 'A place for its sum, starting at 0. Nobody else may write there.'],
        ['Could all bills share one place at the same time?', 'No. If a bill is interrupted by another one, their numbers would mix.'],
        ['How long does a bill need its place?', 'Only until the sum is told. After that the place is of no use to anyone.'],
        ['Then who can have the place next?', 'The next bill. It writes its own numbers over the old ones, so little room serves thousands of bills.'],
        ['And if one job starts another before it is finished?', 'The first keeps its place and waits. The new one gets the place above it. When it ends, the first goes on.'],
        ['Which place is free again first?', 'Always the newest. So they lie like plates in a pile: a **stack**, with one **frame** for each call.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-stack', caption: 'A call takes the next free slots. When it returns, the next call uses them again.' },
    { t: 'syntax', id: 'stack', title: 'What lands in the frame' },
    {
      t: 'recipe',
      title: 'How to follow the calls, and why',
      steps: [
        ['A call starts: put a new frame on top.', 'It needs its own slots, even for names used elsewhere.'],
        ['Work only with the slots of the top frame.', 'That call is running. The ones below it wait.'],
        ['It calls another function: leave its frame, and add one on top.', 'It isn’t finished, so its values must stay.'],
        ['A call returns: hand its value down, and take its frame away.', 'Nobody needs its locals now. The next call may have the place.'],
      ],
    },
    {
      t: 'lab',
      id: 'stack',
      title: 'In and out',
      ask: { q: 'quarter calls half twice. What is the fourth line?', options: ['half out', 'half in', 'quarter out', 'quarter in'], answer: 1, miss: ['That came just before: it was the third line.', '', 'quarter leaves only after both calls.', 'quarter entered first. That was line one.'], why: 'The first half is finished and its frame is gone. The second half now starts, in the same place.' },
    },
    {
      t: 'worked',
      title: 'The same program, frame by frame',
      goal: 'Follow `quarter(12)`. Watch how `n` means another number in each frame.',
      lab: 'stack',
      rows: [
        { do: '`quarter` starts. Its frame has an `n` of its own.', now: { n: '12' }, out: 'quarter in' },
        { do: 'It calls `half`. A second frame goes on top, with another `n`.', now: { n: '12' }, out: 'half in' },
        { do: '`half` puts 12 / 2 into its slot `r`.', now: { n: '12', r: '6' }, out: 'half out' },
        { do: 'It hands back 6, and its frame is gone. `quarter` calls `half` again, in the same place.', now: { n: '6' }, out: 'half in' },
        { do: 'This time `r` gets 6 / 2.', now: { n: '6', r: '3' }, out: 'half out' },
        { do: 'Only `quarter` is left. Its own `n` was never touched, and its `r` gets the 3.', now: { n: '12', r: '3' }, out: 'quarter out' },
        { do: '`quarter` hands back 3, and its frame goes too. The program prints it.', out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A phone call in the middle of cooking',
          ask: 'You cook. The phone rings. While you talk, someone is at the door. What ends first?',
          work: ['Cooking starts: the pile holds cooking.', 'The phone goes on top. Cooking waits, with the pan as it is.', 'The door goes on top. Now two things wait.', 'The door is done, then the call. Cooking goes on where it was.'],
          answer: 'The door, which came last. Started last, finished first.',
        },
        {
          title: 'How many frames at most?',
          ask: '`main` calls `a`. `a` calls `b`, waits for it, then calls `c`. How many frames lie there at the most?',
          work: ['`main`, then `a` on top: 2 frames.', '`a` calls `b`: 3 frames.', '`b` returns, so its frame goes: 2 again.', '`a` calls `c`, which gets the place `b` had: 3.'],
          answer: '3, not 4. `b` and `c` were never there together.',
        },
        {
          title: 'The animation with a 7',
          ask: 'The animation started with 3. Start it with 7: which numbers change, and which places?',
          algo: 'pl-mem-stack',
          input: { a: '7' },
          answer: 'Only the numbers. The frames come and go in the same places as before.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Values for one job', 'A sum or a counter that nobody needs after the call.'],
        ['Reading a crash report', { any: 'It lists the calls that were waiting. Python heads that list with “Traceback”. It is the stack.', c: 'A debugger such as gdb lists the calls that were waiting. That is the stack.', cpp: 'A debugger such as gdb lists the calls that were waiting. That is the stack.' }],
        ['Stopping a web page', 'Chrome’s developer tools freeze a page and show its waiting calls. The pane is called “Call Stack”.'],
      ],
      avoid: ['A list that must live on after the call: the next page has another kind of memory for that.'],
    },
    { t: 'breakit', id: 'stack', title: 'One number from a call', say: { any: 'It adds 1, 2 and 3. It should print `6`.', c: 'make hands its number to main. It should print `42`.', cpp: 'make hands its number to main. It should print `42`.', rust: 'make hands its number to main. It should print `42`.', go: 'It looks for the smallest of 7, 3 and 9. It should print `3`.' } },
    {
      t: 'recap',
      mistakes: [
        ['Expecting a local to remember its value from the last call.', 'A counter says 1 every time.', 'Hand it in, and take the new one back.'],
        ['Using a function’s local variable outside the function.', 'An error: the name is not known there.', 'Return the value instead.'],
      ],
      points: [
        'Every call gets a frame of its own.',
        'The last call to start is the first to finish.',
        'A local ends with its call, and the next call uses the place.',
      ],
    },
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
    { t: 'check', ids: ['mem-stk-order', 'mem-stk-local', 'mem-stk-reuse', 'mem-stk-frames'] },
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
  ],
}

export const heap: Page = {
  id: 'heap',
  title: 'The heap',
  summary: 'Memory that outlives the call.',
  blocks: [
    {
      t: 'start',
      title: 'When a value must outlive the call',
      scene: 'A helper writes a countdown on a card: 5, 4, 3, 2, 1. Then the helper goes home. The card has to stay on the wall.',
      before: 'With the stack alone, everything a call makes ends with the call.',
      trouble: 'The list would be gone before you could read it.',
      idea: 'Use a second part of memory, the **heap**. What lies there stays when the call ends, and an **arrow** says where it is.',
      like: [
        ['person', 'The helper who goes home', 'the **call** that ends'],
        ['note', 'The card', 'a **block** on the heap'],
        ['place', 'Knowing where it hangs', 'the **arrow** in your variable'],
      ],
      but: {
        any: 'A card hangs until someone takes it down. Here the language does that by itself.',
        python: 'A card hangs until someone takes it down. Python does that by itself, when no arrow is left.',
        c: 'Someone may tidy the wall one day. In C nobody will: you take the card down yourself.',
        cpp: 'A card hangs until someone takes it down. Here the block goes by itself when its vector ends.',
        rust: 'A card hangs until someone takes it down. Here the block goes by itself when its owner ends.',
      },
      terms: [
        ['Heap', 'The memory for values that outlive a call.'],
        ['Block', 'One piece of the heap.'],
        ['Arrow', { any: 'Our picture for “the block is there”. Its real name is a **reference**.', c: 'Our picture for “the block is there”. Its real name is a **pointer**.', cpp: 'Our picture for “the block is there”. Its real name is a **pointer**.', go: 'Our picture for “the block is there”. Its real name is a **pointer**.', rust: 'Our picture for “the block is there”. Its real name is a **pointer**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-mem-story-card', caption: 'The same countdown, written in two places. Only one of them stays.' },
    {
      t: 'reason',
      steps: [
        ['What do I want from the helper?', 'A countdown that I can read **after** the helper has gone.'],
        ['Where does a call keep what it makes?', 'In its frame. But the frame ends with the call, like the notebook that goes home.'],
        ['Could I just keep the frame a little longer?', 'No. The next call takes its place and writes over it.'],
        ['So where must the list be instead?', 'In a part of memory that no call takes away when it ends.'],
        ['How do I find it there?', 'The call hands back one small thing: where the list is. That fits in any variable.'],
        ['What do I call this?', 'The place is the **heap**, one piece of it is a **block**, and “where it is” is the **arrow**.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-heap', caption: 'A list made in a function can outlive it, because it is not in the frame.' },
    { t: 'syntax', id: 'heap', title: 'Asking for a block' },
    {
      t: 'recipe',
      title: 'How to hand back a whole list, and why',
      steps: [
        [{ any: 'Make a new list inside the function.', c: 'Ask `malloc` for the room, and check that you got it.' }, { any: 'Every call then has its own list.', c: 'With none left you get `NULL`, and writing there ends the program.' }],
        ['Fill it.', { any: 'A new list has nothing useful in it yet.', c: 'The block holds old bytes until you write to it.' }],
        ['Return it.', 'Only the arrow is handed over. The numbers stay where they are.'],
        ['Keep the result in a variable.', { any: 'The block stays as long as something leads to it.', c: 'You need the address to use the block, and later to `free` it.', cpp: 'That variable owns the block now. When it ends, the block goes.', rust: 'That variable owns the block now. When it ends, the block goes.' }],
      ],
    },
    {
      t: 'lab',
      id: 'heap',
      title: 'Two calls, two blocks',
      ask: { q: 's[0] is changed to 100. What does the second line, t, print?', options: ['100 1 4', '0 1 4', '100 1 4 9', '0 1 4 9'], answer: 1, miss: ['The 100 went into the other block.', '', 'Nothing was added, and the 100 is in the other block.', 'squares(3) makes three numbers: 0, 1 and 4.'], why: 'Every call of squares makes a block of its own. Changing one cannot touch the other.' },
    },
    {
      t: 'worked',
      title: 'The same program, block by block',
      goal: 'Two calls make two lists. Follow which one the 100 goes into.',
      lab: 'heap',
      rows: [
        { do: '`squares(4)` makes a block and fills it.', now: { xs: '0 1 4 9' } },
        { do: 'It returns. Its frame is gone, the block is still there, and `s` leads to it.', now: { s: '0 1 4 9' } },
        { do: '`squares(3)` makes a second block, in another place. `t` leads to that one.', now: { s: '0 1 4 9', t: '0 1 4' } },
        { do: '`s[0]` becomes 100. That is a place in the first block.', now: { s: '100 1 4 9', t: '0 1 4' } },
        { do: 'Print the block of `s`.', now: { s: '100 1 4 9', t: '0 1 4' }, out: '100 1 4 9' },
        { do: 'Print the block of `t`. Nobody touched it.', now: { s: '100 1 4 9', t: '0 1 4' }, out: '0 1 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which part of memory?',
          ask: 'A function counts the vowels in a word and hands back the number. Does it need the heap?',
          work: ['The counter is one number.', 'It is needed only while the word is read.', 'At the end the number itself is handed back, not a place.'],
          answer: 'No. A local counter is enough, and it is quicker.',
        },
        {
          title: 'Search results',
          ask: 'A function looks for “tea” in 1000 messages and hands back all that match. Stack or heap?',
          work: ['How many match? Nobody knows before it has looked.', 'The list must still be there when the function has returned.', 'Each search needs a list of its own, or two searches would mix.'],
          answer: 'The heap. Each search makes a new block and hands back the arrow.',
        },
        {
          title: 'A list of one',
          ask: 'The animation made 3 numbers. Ask for 1. Does the block still outlive the call?',
          algo: 'pl-mem-heap',
          input: { n: '1' },
          answer: 'Yes. What counts is where the list lies, not how long it is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A size you learn while running', 'The messages of a chat, the lines of a file.'],
        ['Results for others', 'A function finds all matches and hands the list back.'],
        ['Large data', 'An open photo of 12 megapixels takes about 36 MB. The stack usually has 8 MB on Linux.'],
      ],
      avoid: ['One number that only this call needs. A local variable is simpler.'],
    },
    { t: 'breakit', id: 'heap', title: 'Store a 5', say: 'It should put 5 at place 0 and print it.' },
    {
      t: 'recap',
      mistakes: [
        ['Using one list outside the function for the results of every call.', 'Numbers of the last call turn up in this one.', 'Make a new list inside the function.'],
        ['Writing to place n of a list with n places.', { any: 'The program stops: the index is out of range.', c: 'Often nothing at first. Later something else is wrong, or the program crashes.', cpp: 'Often nothing at first. Later something else is wrong, or the program crashes.', js: 'No error: the list quietly gets longer.' }, 'The places go from 0 to n − 1.'],
      ],
      points: [
        'The frame goes when the call ends. The block stays.',
        'The variable leads to the block, and the numbers are in the block.',
        'Every call that makes a list makes a new block.',
      ],
    },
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
    { t: 'check', ids: ['mem-heap-outlive', 'mem-heap-who', 'mem-heap-where', 'mem-heap-two'] },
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
  ],
}

export const objects: Page = {
  id: 'objects',
  title: 'One list or two?',
  summary: 'What b = a really copies when a is a list.',
  blocks: [
    {
      t: 'start',
      title: 'One sheet or two?',
      scene: 'A teacher adds 10 to every mark and still wants to see the old marks. Written on the same sheet, the old ones are gone.',
      before: 'Without knowing which line copies, you change a list and hope.',
      trouble: { any: 'The old marks are gone, and no error tells you.', cpp: 'The old marks are gone, or your change never arrives. No error tells you.', rust: 'The compiler refuses a line, and you don’t see why.' },
      idea: {
        any: '`b = a` gives the same list a **second name**. Do you want two lists? Then ask for a **copy**.',
        cpp: '`b = a` makes a **copy**. Do you want one list with a second name? Then make b with `&`.',
        rust: '`b = a` **moves** the list, and only b may use it then. Do you want two? Then ask for a `clone`.',
      },
      like: [
        ['page', 'The sheet of marks', 'the **list** on the heap'],
        ['tag', 'A name for that sheet', 'a **variable** that leads to it'],
        ['copy', 'A photocopy', 'a **copy**, a list of its own'],
      ],
      but: { any: 'Two sheets on a desk are easy to see. In a program, two names look the same whether there is one list or two.', rust: 'Anyone may write on a sheet. In Rust a list has one owner, and others may only borrow it.' },
      terms: [
        ['Share', 'Two names lead to one block.'],
        ['Copy', 'Make a second block with the same values.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-story-sheet', caption: 'Ten marks more for everyone, done twice. Watch the old marks.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'One list of marks. I want the new marks, and the old ones too.'],
        ['What is in the variable, really?', { any: 'Only the arrow to the list. The numbers are in the block.', cpp: 'The vector: it leads to a block and owns it.' }],
        ['So what can `b = a` do?', { any: 'It could copy the arrow, or the whole block. Here it copies the arrow: one list, two names.', cpp: 'It could copy the arrow, or the whole block. C++ copies the block: two lists.', rust: 'It could copy the arrow, or the whole block. Rust hands the arrow over: one list, and only `b` has it.' }],
        ['Why would a language choose that?', { any: 'Copying a million numbers takes time, and most of the time one list is enough.', cpp: 'Then a change to one never surprises the other. When that is too slow, you ask for `&`.', rust: 'No number is copied, and there is still only one that may change the list.' }],
        ['Which one do I need here?', 'The old marks must survive, so I need two lists. The copy comes before the first change.'],
        ['What do I call the two ways?', 'One list with two names is **shared**. A second list with the same values is a **copy**.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-copy', caption: 'The same line, b = a, shares in some languages, copies in C++ and moves in Rust.' },
    { t: 'syntax', id: 'objects', title: 'The same list, and a new one' },
    {
      t: 'recipe',
      title: 'Share or copy? How to decide, and why',
      steps: [
        ['Ask: should a change show under both names?', 'Yes means one list. No means two.'],
        [{ any: 'For one list, write `b = a`.', cpp: 'For one list, make b with `&`.', go: 'For one list, write `b := a`.', rust: 'For one list, borrow it: `&a` to read, `&mut a` to change.' }, 'No number is copied, so it is quick for a list of any length.'],
        ['For two lists, copy **before** you change anything.', 'After the change, the old values are gone.'],
        ['Not sure? Change one and print both.', 'If the change shows twice, there is only one list.'],
      ],
    },
    {
      t: 'lab',
      id: 'objects',
      title: 'Three names',
      ask: { q: 'b is a, c is a copy of a. b[0] becomes 9, c[1] becomes 7. What does the first line, a, print?', options: ['1 2 3', '9 7 3', '9 2 3', '1 7 3'], answer: 2, miss: ['b is the same list, so its change shows here.', 'The 7 went into c, which is separate.', '', 'It is the 9 that lands in a, not the 7.'], why: 'a and b are one list, so the 9 shows in both. c is a list of its own, so the 7 stays there.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three names, two lists. Find out which name leads where.',
      lab: 'objects',
      rows: [
        { do: 'Make the list and call it `a`.', now: { a: '1 2 3' } },
        { do: '`b` leads to the list of `a`. `c` is a copy, a second list. They all look the same.', now: { a: '1 2 3', b: '1 2 3', c: '1 2 3' } },
        { do: '`b[0]` becomes 9. `a` and `b` are one list, so it shows under both.', now: { a: '9 2 3', b: '9 2 3', c: '1 2 3' } },
        { do: '`c[1]` becomes 7. That list has only one name.', now: { a: '9 2 3', b: '9 2 3', c: '1 7 3' } },
        { do: { any: 'Print `a`: the 9 is there, though no line says `a[0]`.', rust: 'Print `b`: the 9 is there.' }, out: '9 2 3' },
        { do: { any: 'Print `b`: the same list, so the same line.', rust: 'Print `a`: the same list, so the same line.' }, out: '9 2 3' },
        { do: 'Print `c`: it has its own 7, and it never saw the 9.', out: '1 7 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A shared shopping list',
          ask: 'Two phones show one family’s list. Dad adds milk. Should Mum see it?',
          work: ['Should a change show for both? Yes.', 'So it must be one list, and both phones lead to it.', 'With a copy on each phone, Mum would come home without milk.'],
          answer: 'Share it.',
        },
        {
          title: 'The highest score on top',
          ask: 'You want to show the scores sorted, but the game still needs them in the order they were made.',
          work: ['Sorting moves the items of the list.', 'Should the game see that? No.', 'So copy the list, and sort the copy.'],
          answer: 'Copy first, then sort the copy.',
        },
        {
          title: 'The value that is there already',
          ask: 'In the animation, a place of the list is changed. Write a 5 this time. Does it show under one name or two?',
          algo: 'pl-mem-copy',
          input: { x: '5' },
          answer: { any: 'It ends as before: the number doesn’t matter. One list changes under both names, a copy doesn’t.', cpp: 'It ends as before: `b` is a list of its own, so only `b` changes.', rust: 'It ends as before: the number doesn’t matter. There is one list, and its owner changes it.' },
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sharing: a long list for a function', { any: 'Only the arrow is handed over, so a million numbers cost no more than one.', cpp: 'With `const std::vector<int>&` nothing is copied, so a million numbers cost no more than one.', rust: 'With `&` nothing is copied, so a million numbers cost no more than one.' }],
        ['Sharing: tables of numbers', 'In NumPy, a slice of a table is only a view. Change the slice, and the table changes too.'],
        ['Copying: undo', 'The game in React’s tutorial copies its board before every move. So it can jump back to any earlier one.'],
      ],
      avoid: ['Don’t copy a long list in every round of a loop “to be safe”. Each copy takes time and room.'],
    },
    { t: 'breakit', id: 'objects', title: 'A change in the right place', say: { any: 'Only the first row should change. It should print `1 0`, and under it `0 0`.', cpp: 'Every mark should go up by 10. It should print `80 90 100`.', rust: 'Only b should change. It should print `1 9`.' } },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Thinking that a function gets a copy of your list.', cpp: 'Thinking that a function changes your vector when you pass it plainly.', rust: 'Passing your list to a function and then using it again.' },
          { any: 'After the call, your own list has changed.', cpp: 'After the call, your own vector is as before.', rust: 'The compiler refuses: the list has moved.' },
          { any: 'Copy it first, or let the function build a new list.', cpp: 'Write `&` behind the type when it should change yours.', rust: 'Lend it with `&` when you still need it.' },
        ],
        ['Making the copy after the change.', 'Both lists show the new values.', 'Copy first, then change.'],
      ],
      points: [
        { any: '`b = a` copies the arrow, not the list.', cpp: '`b = a` copies the whole list. `&` shares it.', rust: '`b = a` moves the list. `&` lends it, `clone` copies it.' },
        'One list with two names: a change shows under both.',
        'A copy is a second block. It changes alone.',
      ],
    },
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
    { t: 'check', ids: ['mem-obj-out', 'mem-obj-which', 'mem-obj-copy', 'mem-obj-num'] },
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
  ],
}

export const cleanup: Page = {
  id: 'cleanup',
  title: 'Giving it back',
  summary: 'By hand, by a brace, or by a collector.',
  blocks: [
    {
      t: 'start',
      title: 'Why blocks must go back',
      scene: 'A clinic keeps the newest three reports on a small desk. A fourth one comes in. If nothing goes, the desk soon disappears under paper.',
      before: 'Without giving anything back, a program keeps every report it ever made.',
      trouble: 'It grows until the computer has no memory left.',
      idea: {
        any: 'A block that nobody can reach is **taken away for you**. Your part is to let go of what you don’t need.',
        c: 'In C you say when a block is no longer needed: one `free` for each `malloc`.',
        cpp: 'Let a variable **own** the block. When the variable ends, the block goes with it.',
        rust: 'Every block has one **owner**. When the owner ends, the block goes with it.',
      },
      like: [
        ['page', 'A report on the desk', 'a **block** on the heap'],
        ['hand', 'Someone still needs it', 'an **arrow** leads to it'],
        ['bin', 'Clearing it away', '**freeing** the block'],
      ],
      but: 'You can see a full desk. A program says nothing until the memory runs out.',
      terms: [
        ['Free', 'Give a block back, so that its room can be used again.'],
        ['Leak', 'A block that nobody needs and nobody gives back.'],
        [{ any: 'Collector', python: 'Reference count', c: 'Double free', cpp: 'Owner', rust: 'Owner' }, { any: 'The part of the language that frees blocks no arrow leads to.', python: 'How many arrows lead to a block. At 0, Python frees it.', c: 'Giving the same block back twice. It is an error.', cpp: 'The variable that has to free the block. There is one for each block.', rust: 'The variable that has to free the block. There is one for each block.' }],
      ],
    },
    { t: 'viz', algo: 'pl-mem-story-desk', caption: 'A small desk, and reports that keep coming.' },
    {
      t: 'reason',
      steps: [
        ['What happens if nothing is ever cleared?', 'Each report is small. But there is one more every day, and the desk doesn’t grow.'],
        ['Which report may go?', 'One that nobody will ask for again. Clear a needed one, and someone looks at an empty place.'],
        ['How can a program know that nobody will ask?', 'You can only read a block through an arrow. No arrow leads to it any more: nobody can ask.'],
        ['Who looks after that?', { any: 'The language does. It finds such blocks and frees them by itself.', c: 'In C, you. The language keeps no list of who still needs a block.', cpp: 'One variable, the owner. When it ends, its block is freed.', rust: 'One variable, the owner. When it ends, its block is freed.' }],
        ['Then what is left for me to do?', { any: 'Not to hold on to things. A list that only ever grows keeps every block alive.', c: 'Know the last use, and call `free` right after it. Once.', cpp: 'Choose the owner well, and don’t let a long-living list grow for ever.', rust: 'Choose the owner well, and don’t let a long-living list grow for ever.' }],
        ['What do I call it when this goes wrong?', 'A block that is never given back is a **leak**.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-free', caption: 'Someone has to give each block back. Who that is depends on the language.' },
    { t: 'syntax', id: 'cleanup', title: 'The line that lets go' },
    {
      t: 'recipe',
      title: 'How to let go at the right time, and why',
      steps: [
        ['Ask who still needs the block.', 'Too early is a mistake, and so is never.'],
        [
          { any: 'When nobody does, let go of every arrow.', c: 'After the last use, call `free` once.', cpp: 'Keep it in a vector or a string, not in a bare pointer.', rust: 'Let the owner end where the block is no longer needed.' },
          { any: 'One arrow is enough to keep a block.', c: 'Never means a leak. Twice is an error that can end the program.', cpp: 'They free it once, at the closing brace. You can’t forget it.', rust: 'Rust frees it there, once. You can’t forget it.' },
        ],
        ['Look at the lists that live as long as the program.', 'Whatever they hold stays. Take the old items out.'],
      ],
    },
    {
      t: 'lab',
      id: 'cleanup',
      title: 'Which blocks are still held?',
      ask: { q: 'Four rounds make a block each. Only even rounds are kept. How many are held at the end?', options: ['0', '1', '4', '2'], answer: 3, miss: ['kept still leads to some of them.', 'Two rounds are even: 2 and 4.', 'The blocks of the odd rounds have no arrow left.', ''], why: 'kept still leads to the blocks of rounds 2 and 4. The other two were let go in their own round.' },
    },
    {
      t: 'worked',
      title: 'The same program, round by round',
      goal: 'Four blocks are made. Follow which of them something still leads to.',
      lab: 'cleanup',
      rows: [
        { do: { any: 'Round 1 makes a block. 1 is odd, so `kept` doesn’t get it, and it may go.', c: 'Round 1 makes a block. 1 is odd, so `free` gives it back at once.' }, now: { kept: 'nothing' } },
        { do: 'Round 2 makes a block. 2 is even, so `kept` holds it.', now: { kept: 'block 2' } },
        { do: { any: 'Round 3: odd again. This block may go too.', c: 'Round 3: odd again. This block goes back too.' }, now: { kept: 'block 2' } },
        { do: 'Round 4: even. `kept` holds two blocks now.', now: { kept: 'block 2, block 4' } },
        { do: { any: 'Print how many are held.', c: 'Print how many are held. After that, each of them gets its own `free`.' }, now: { kept: 'block 2, block 4' }, out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A chat that runs for a month',
          ask: 'A program keeps every message in one list, 1000 a day, each about 500 bytes. How much after 30 days?',
          work: ['One day: 1000 times 500 bytes is about half a megabyte.', '30 days: about 15 megabytes.', 'Nobody scrolls back that far on the screen.', 'So keep the newest 200 in memory, and the rest in a file.'],
          answer: 'About 15 MB, and growing. With the limit it stays at 0.1 MB for ever.',
        },
        {
          title: 'Two names, one let go',
          ask: '`a` and `b` lead to one block. `a` now leads to something else. May the block go?',
          work: ['Count the arrows to the block: 2.', '`a` lets go: 1 is left.', '`b` can still read it.'],
          answer: 'No. The last arrow decides, not the first.',
        },
        {
          title: 'Three rounds',
          ask: 'The animation went round twice. With three rounds, how many blocks are there at the same time?',
          algo: 'pl-mem-free',
          input: { rounds: '3' },
          answer: {
              any: 'One. Each block goes back before the next is made, so more rounds need no more room.',
              java: 'Three, for a while: one from each round. Then the collector comes and frees them all.',
              js: 'Three, for a while: one from each round. Then the collector comes and frees them all.',
              go: 'Three, for a while: one from each round. Then the collector comes and frees them all.',
            },
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Programs that never stop', 'A web server that keeps a little from every request fills its memory in the end.'],
        ['Only the newest', 'Linux keeps its own messages in a place of fixed size. New ones write over the oldest.'],
        ['Browsers', 'In a count of Chromium’s serious security bugs, 70% were mistakes with memory. Half of those used a block after it was freed.'],
      ],
      avoid: [
        { any: 'Don’t wait for the collector to close a file. Close files yourself, at a line you can point to.', python: 'Don’t rely on this to close a file. Use `with`, so that you can point to the line.', c: 'Don’t use a block after its `free`. Even reading it is an error.', cpp: 'Don’t write `new` and `delete` yourself where a vector or a string does the job.', rust: 'You rarely need to call `drop` yourself. The closing brace does it.' },
      ],
    },
    { t: 'breakit', id: 'cleanup', title: 'Blocks in and out', say: { any: 'Only the newest page is needed. It should print `pages held: 1`.', c: 'It should print `hi`, give the block back, and end quietly.', cpp: 'It should print `hi`, give the block back, and end quietly.', rust: 'It should give the list back and print `done`.' } },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Emptying one variable, and thinking the block is gone.', c: 'Pointing a variable somewhere else before calling `free`.', cpp: 'Keeping a reference to an item while the vector grows.', rust: 'Thinking that Rust can’t leak: a list that only grows still fills the memory.' },
          { any: 'The memory stays in use: another arrow still leads there.', c: 'The old block has no address any more, so nobody can free it.', cpp: 'The numbers may have moved to a larger block. The reference leads to the old one.', rust: 'No error, only more and more memory in use.' },
          { any: 'Look for the other arrow: a list, a map, another variable.', c: 'Free the old block first, then use the variable again.', cpp: 'Take the reference again after adding, or use the position.', rust: 'Take old items out of lists that live long.' },
        ],
        ['Testing only a short run.', 'All is well today, and next week the program is out of memory.', 'Print how many items you hold.'],
      ],
      points: [
        'A block goes back once, and only when nobody needs it.',
        { any: 'Here the language frees it, once no arrow is left.', c: 'In C you do it, with `free`.', cpp: 'In C++ the owner does it, at its closing brace.', rust: 'In Rust the owner does it, at its closing brace.' },
        { any: 'One forgotten arrow keeps a block for ever.', c: 'A block without an address can’t be freed any more.', cpp: 'What a long-lived vector holds stays with it.', rust: 'What a long-lived list holds stays with it.' },
        'A leak gives no error message. You only see memory growing.',
      ],
    },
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
    { t: 'check', ids: ['mem-cln-match', 'mem-cln-leak', 'mem-cln-gc', 'mem-cln-after'] },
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
  ],
}

export const depth: Page = {
  id: 'depth',
  title: 'When the stack is full',
  summary: 'What happens one call too many.',
  blocks: [
    {
      t: 'start',
      title: 'Why waiting has a limit',
      scene: 'In Recursion you saw it stop after too many calls. Here is why. Children in a row add up numbers: each asks the one before, and waits.',
      before: 'Without a limit in mind, you let every child ask the next one.',
      trouble: 'With ten children that is fine. With a million, there is no room to stand.',
      idea: 'A waiting call keeps its frame, and the stack has an end. Keep the waiting **short**, or use a **loop**.',
      like: [
        ['person', 'A child who waits', 'a **frame** on the stack'],
        ['question', 'Asking the next child', 'the function **calling itself**'],
        ['flag', 'The child who asks nobody', 'the **stop**: no further call'],
      ],
      but: {
        any: 'Without room, one more child waits outside. A program can’t do that: the call fails.',
        go: 'A room stays as it is. Go moves the stack to a larger one, up to a limit.',
      },
      terms: [
        ['Depth', 'How many calls are waiting at the same time.'],
        ['Stack overflow', 'The stack is full, and one more call finds no room.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-story-row', caption: 'Count how many children wait at the longest moment.' },
    {
      t: 'reason',
      steps: [
        ['How can the last child know the sum?', 'It knows its own number. The rest is the sum of a shorter row, and the child before can tell it.'],
        ['What does the child do while it asks?', 'It waits, and must remember its own number. So it needs its place all that time.'],
        ['How many wait at the longest moment?', 'All but the first. The place needed grows with the row.'],
        ['Is there room for any number?', { any: 'No. The stack has a fixed size, often a few megabytes.', python: 'No. The stack has a fixed size, and Python stops even earlier, at 1000 calls.', go: 'No. Go’s stack grows, but only to a limit: 1 GB on 64-bit computers.' }],
        ['Can it be done without anybody waiting?', 'Yes. One child walks along the row and adds as it goes. One sum, one place: that is a loop.'],
        ['What do I call the number that wait?', 'The **depth**. More than the stack can hold is a **stack overflow**.'],
      ],
    },
    { t: 'viz', algo: 'pl-mem-depth', caption: 'Every call that waits keeps its frame. Too many waiting calls, and the stack is full.' },
    { t: 'syntax', id: 'depth', title: 'The line that keeps a frame waiting' },
    {
      t: 'recipe',
      title: 'How to tell if a depth is safe, and why',
      steps: [
        ['Find the case that makes no further call.', 'Without it the calls never stop.'],
        ['Check that every start gets there.', 'A step of 2 can jump over a stop at 0.'],
        ['Count how many calls wait at the deepest point.', 'Each holds a frame. Calls that have returned cost nothing.'],
        ['Compare that with the room. Does it grow with the input? Write a loop.', { any: 'Thousands of frames usually fit. A million often doesn’t.', python: 'Python stops at 1000 calls, unless you change the limit.', go: 'A loop needs only one frame.' }],
      ],
    },
    {
      t: 'worked',
      title: 'A run that fits',
      goal: 'The same small stack with n = 1. Count the frames at the deepest point.',
      algo: 'pl-mem-depth',
      input: { n: '1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A family tree',
          ask: 'A function calls itself for each parent. 20 generations back there are a million people. How deep does it get?',
          work: ['It goes to one parent and waits there, then to the next.', 'A branch that is finished has given its frames back.', 'So only one line of people waits at a time: one for each generation.'],
          answer: 'About 20, not a million. Count who waits, not who is called.',
        },
        {
          title: 'Folders in folders',
          ask: 'You list all files with a function that calls itself for each folder. Is that safe for a big disk?',
          work: ['Each folder inside another adds one waiting call.', 'People rarely nest folders more than 20 or 30 deep.', 'The depth depends on the nesting, not on how many files there are.'],
          answer: 'Yes, normally. A list of a million items, one call each, would not be.',
        },
        {
          title: 'One call deeper',
          ask: 'The animation used n = 2. What does n = 3 do on the same small stack?',
          algo: 'pl-mem-depth',
          input: { n: '3' },
          answer: { any: 'One more frame has to fit. Watch which call finds no room.', go: 'One more frame has to fit. Watch the stack move to a larger place.' },
        },
      ],
    },
    {
      t: 'lab',
      id: 'depth',
      title: 'Half each time, in bytes',
      ask: { q: 'You know this one from Recursion: 20 calls for a million. Say one frame takes 100 bytes. How much stack is that at the deepest point?', options: ['About 100 bytes', 'About 2,000 bytes', 'About 8 million bytes, the whole stack', 'About 100 million bytes'], answer: 1, miss: ['That is one frame. The others wait under it.', '', 'It is nowhere near full.', 'That would be one frame for each number up to a million.'], why: '20 frames of 100 bytes. One call for each number would need 100 million bytes. Depth that halves is safe; depth that grows with n is not.' },
    },
    {
      t: 'use',
      good: [
        ['Folders inside folders', 'The depth is how far they are nested.'],
        ['Halving', 'Finding a word among a million sorted ones takes about 20 halvings.'],
        ['Data inside data', '`serde_json`, a JSON reader for Rust, stops at 128 levels, so that no input can fill the stack.'],
      ],
      avoid: ['Walking a long list with one call per item. The depth is the length of the list: use a loop.'],
    },
    { t: 'breakit', id: 'depth', title: 'Down by twos', say: 'It should take 2 off each time and then stop.' },
    {
      t: 'recap',
      mistakes: [
        ['Trying it with small numbers only.', { any: 'It works for 10, and stops for a million.', c: 'It works for 10, and may crash for a million.', cpp: 'It works for 10, and may crash for a million.', rust: 'It works for 10, and may crash for a million.', go: 'For a million it takes far more memory than a loop.' }, 'Try the largest input the task allows.'],
        ['Making the stack larger instead of changing the method.', 'It fails again, only later.', 'Halve the work in each call, or use a loop.'],
      ],
      points: [
        'Every waiting call keeps its frame.',
        'What counts is how many wait at the same time.',
        'Depth that halves is safe. Depth that grows with the input is not.',
        'A loop needs one frame for any number of rounds.',
      ],
    },
    {
      t: 'make',
      id: 'fits',
      title: 'Will it fit?',
      task: 'The input is three whole numbers: the bytes of the **stack**, the bytes of one **frame**, and how many **calls** wait at the deepest point. Print how many frames fit, then `fits` or `too deep`.',
      tests: [
        { input: '1000 100 7\n', output: '10\nfits\n' },
        { input: '1000 100 10\n', output: '10\nfits\n' },
        { input: '1000 300 4\n', output: '3\ntoo deep\n' },
        { input: '8000000 80 1000000\n', output: '100000\ntoo deep\n' },
        { input: '8000000 80 20\n', output: '100000\nfits\n' },
      ],
      hints: ['How often does one frame go into the stack? That is a division.', 'Half a frame is no use to a call, so what is left over does not count.', 'Compare the calls with the frames that fit. If they are equal, there is just enough room.'],
      slips: [
        { id: 'full', out: ['10\nfits\n', '10\ntoo deep\n', '3\ntoo deep\n', '100000\ntoo deep\n', '100000\nfits\n'], say: 'Ten frames fit, and ten calls wait. Is there one too many?' },
        { id: 'one-more', out: ['11\nfits\n', '11\nfits\n', '4\nfits\n', '100001\ntoo deep\n', '100001\nfits\n'], say: 'You count one frame too many. The last one would stand partly outside the stack.' },
        { id: 'bytes', out: ['10\nfits\n', '10\nfits\n', '3\nfits\n', '100000\nfits\n', '100000\nfits\n'], say: 'A million calls are said to fit. Did you compare the calls with the bytes, or with the frames?' },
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
    { t: 'check', ids: ['mem-dep-why', 'mem-dep-catch', 'mem-dep-half', 'mem-dep-frames'] },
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
  ],
}
