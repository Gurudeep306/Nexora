import type { Page } from '@/learn/types'

/* Dynamic memory, for C and C++ readers. The programs are in in/c.ts and in/cpp.ts. */

const malloc: Page = {
  id: 'malloc',
  title: 'A block for as long as you like',
  summary: 'Ask, fill, use, give back.',
  blocks: [
    { t: 'viz', algo: 'pl-dyn-block' },
    { t: 'syntax', id: 'malloc', title: 'Asking and giving back' },
    {
      t: 'lab',
      id: 'size',
      title: 'How big is it?',
      ask: {
        q: 'a points to a block of 10 ints. What is sizeof a?',
        options: ['40', '10', '8'],
        miss: ['That is the block. a is only its address.', 'sizeof counts bytes, not items.', ''],
        answer: 2,
        why: 'Nothing in a says how long the block is. You keep the length yourself.',
      },
    },
    { t: 'breakit', id: 'copy', title: 'A copy to play with', say: 'The copy becomes xsha. name should stay asha.' },
    { t: 'arrange', id: 'squares', title: 'The whole life of a block', goal: 'Ask for it, fill it, print it, give it back. It prints 0 1 4 9.' },
    {
      t: 'make',
      id: 'evens',
      title: 'A new block with the even ones',
      task: 'Write `evens`: it hands back a new block with only the even numbers, and stores how many there are in `*count`.',
      tests: [
        { input: '3 4 8 5\n', output: '2: 4 8\n' },
        { input: '1 3\n', output: '0:\n' },
        { input: '2 2 7 6\n', output: '3: 2 2 6\n' },
      ],
      hints: ['There are never more than n of them, so ask for n.', 'Count with k: `out[k++] = a[i];`', 'At the end `*count = k;` and hand back out.'],
      slips: [
        { id: 'odds', out: ['2: 3 5\n', '2: 1 3\n', '1: 7\n'], say: 'Those are the odd ones.' },
        { id: 'untold', out: ['0:\n', '0:\n', '0:\n'], say: 'main thinks there are none. Who tells it how many?' },
      ],
    },
    { t: 'check', ids: ['dyn-mal-zero', 'dyn-mal-size', 'dyn-mal-pair'] },
    {
      t: 'deeper',
      title: 'And if there is none left?',
      blocks: [
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'malloc then hands back `NULL`. On a phone or in a small device that really happens, so ask each time.\n\nWrite `n * sizeof *a`, not `n * sizeof(int)`: if a becomes a `double *` one day, the line is still right. `calloc(n, sizeof *a)` fills the block with zeros, and it notices when n times the size is too big a number.\n\nRead more: Kernighan and Ritchie, *The C Programming Language*, 7.8.5. King, *C Programming: A Modern Approach*, 17.1 to 17.4. [malloc](https://en.cppreference.com/w/c/memory/malloc) on cppreference.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`new` never hands back null: it throws `std::bad_alloc`. `new int[n]()` with the two brackets fills the block with zeros.\n\nIn everyday C++ you write none of this. `std::vector<int> v(n);` asks, fills with zeros, knows its length, and gives the block back by itself. This chapter shows what happens inside.\n\nRead more: Stroustrup, *A Tour of C++*, chapters 5 and 6. Lippman, Lajoie and Moo, *C++ Primer*, 12.1.2 and 12.2.1. [new](https://en.cppreference.com/w/cpp/language/new) on cppreference.' }] },
      ],
    },
  ],
}

const grow: Page = {
  id: 'grow',
  title: 'A block that grows',
  summary: 'When it is full, take twice as much.',
  blocks: [
    { t: 'viz', algo: 'pl-dyn-grow' },
    { t: 'syntax', id: 'grow', title: 'Move into a larger one' },
    {
      t: 'lab',
      id: 'copies',
      title: 'Twice as much, or ten more?',
      ask: {
        q: '1000 numbers, one by one. Ten more places each time makes 49 500 copies. And doubling?',
        options: ['about 25 000', 'about 1000', '10'],
        miss: ['Much fewer: it is full only ten times.', '', 'It grows about ten times, but each time copies all it has.'],
        answer: 1,
        why: '1 + 2 + 4 + … + 512 is 1023. Each step costs as much as all before it together.',
      },
    },
    { t: 'breakit', id: 'push', title: 'Three numbers go in', say: 'It should print 3.' },
    {
      t: 'make',
      id: 'push',
      title: 'Your own growing list',
      task: 'Write `push`: put x at the end, and double the block when it is full. main prints count, cap and the numbers.',
      tests: [
        { input: '1 2 3\n', output: '3 of 4: 1 2 3\n' },
        { input: '7\n', output: '1 of 2: 7\n' },
        { input: '9 8 7 6 5\n', output: '5 of 8: 9 8 7 6 5\n' },
      ],
      hints: ['First ask: is `count == cap`?', 'If so, get a block for `cap * 2` and keep its address in items.', 'In any case: `items[count] = x;` and count goes up by one.'],
      slips: [
        { id: 'one-more', out: ['3 of 3: 1 2 3\n', '1 of 2: 7\n', '5 of 5: 9 8 7 6 5\n'], say: 'It works, but the block grows by one place each time, and copies everything each time.' },
        { id: 'uncounted', out: ['0 of 2:\n', '0 of 2:\n', '0 of 2:\n'], say: 'The list says it is empty. Who counts the new one?' },
      ],
    },
    { t: 'check', ids: ['dyn-grw-copies', 'dyn-grw-fail', 'dyn-grw-why'] },
    {
      t: 'deeper',
      title: 'Everybody does it this way',
      blocks: [
        { t: 'md', md: 'The list of Python, the ArrayList of Java, the slices of Go and the vectors of C++ and Rust all grow like this. Some take one and a half times as much, not twice, to waste less.\n\nWhen the block moves, every old pointer into it dangles. Keep places, `items[3]`, not addresses.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'realloc may stretch the block where it is, or move it. If it fails, it hands back `NULL`, and the old block is still there. With `p = realloc(p, …)` you would lose it, so catch the answer in a second pointer.\n\nRead more: King, 17.3. Seacord, *Effective C*, chapter 6. Cormen and others, *Introduction to Algorithms*, dynamic tables. [realloc](https://en.cppreference.com/w/c/memory/realloc) on cppreference.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'If you know the size, `v.reserve(1000)` asks once, and nothing is ever copied.\n\nRead more: Meyers, *Effective STL*, items 13 and 14. Stroustrup, *A Tour of C++*, 12.2. Cormen and others, *Introduction to Algorithms*, dynamic tables. [std::vector](https://en.cppreference.com/w/cpp/container/vector) on cppreference.' }] },
      ],
    },
  ],
}

const objects: Page = {
  id: 'objects',
  title: 'Whose is it?',
  summary: 'One owner gives it back. The others only look.',
  blocks: [
    { t: 'viz', algo: 'pl-dyn-own' },
    { t: 'syntax', id: 'objects', title: 'One struct on the heap' },
    {
      t: 'lab',
      id: 'copy',
      title: 'Copy, then free',
      ask: {
        q: '*b = *a copies a Point into a second block. Then a is freed. What does b hold?',
        options: ['nothing, it is gone too', 'the Point'],
        miss: ['Only the block of a went back.', ''],
        answer: 1,
        why: 'With stars, the Points are copied. b = a would have copied the address only.',
      },
    },
    { t: 'breakit', id: 'make', title: 'Two Points', say: 'It should print 1 2.' },
    { t: 'arrange', id: 'life', title: 'Make, change, print, give back', goal: 'Put the lines of main in order. It prints 5 2.' },
    {
      t: 'make',
      id: 'mirror',
      title: 'A mirrored one',
      task: 'Write `mirror`: it makes a **new** Point with x and y swapped. The first one stays as it is.',
      tests: [
        { input: '1 2\n', output: '1 2\n2 1\n' },
        { input: '5 0\n', output: '5 0\n0 5\n' },
        { input: '-3 4\n', output: '-3 4\n4 -3\n' },
      ],
      hints: ['Ask for a new Point first.', 'Its x is the old y, and its y the old x.', 'Hand back the address of the new one. main frees both.'],
      slips: [
        { id: 'same', out: ['1 2\n1 2\n', '5 0\n5 0\n', '-3 4\n-3 4\n'], say: 'A good copy, but not mirrored.' },
        { id: 'in-place', out: ['2 1\n2 1\n', '0 5\n0 5\n', '4 -3\n4 -3\n'], say: 'The first one changed as well. How many Points did you make?' },
      ],
    },
    { t: 'check', ids: ['dyn-obj-match', 'dyn-obj-who', 'dyn-obj-star'] },
    {
      t: 'deeper',
      title: 'Say who owns it',
      blocks: [
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'C has only words for this. Good libraries use them: "The caller must free the result", or names in pairs, `file_open` and `file_close`. `strdup` hands you a block to free. `getenv` does not. Nothing in the types tells you, so read the manual.\n\n[Object style in C](/courses/languages/pl-c-objects) builds such pairs.\n\nRead more: King, 19.1 to 19.4. Seacord, *Effective C*, chapter 6. SEI CERT C, [MEM00-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM00-C.+Allocate+and+free+memory+in+the+same+module%2C+at+the+same+level+of+abstraction).' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`new Point` also runs the constructor, and `delete` the destructor. That is why malloc and free are wrong for C++ objects.\n\nC++ can put the owner into the type: `std::unique_ptr<Point>` owns it and deletes it, and a plain `Point*` only looks. [RAII and smart pointers](/courses/languages/pl-cpp-raii) goes on from here.\n\nRead more: Meyers, *Effective C++*, items 13 to 16. Stroustrup, *A Tour of C++*, 15.2. The [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines), R.3 and R.11.' }] },
      ],
    },
  ],
}

const bugs: Page = {
  id: 'bugs',
  title: 'What can go wrong',
  summary: 'Too late, twice, too short, or never.',
  blocks: [
    { t: 'viz', algo: 'pl-dyn-dangle' },
    { t: 'syntax', id: 'bugs', title: 'Four mistakes, four habits' },
    {
      t: 'lab',
      id: 'again',
      title: 'The same place again',
      ask: {
        q: 'A block goes back, and one of the same size is asked for. Is it the same place?',
        options: ['never', 'very often'],
        miss: ['Blocks are used again. Why look for a new place?', ''],
        answer: 1,
        why: 'It is quick, and the place is still warm. No rule promises it, though.',
      },
    },
    { t: 'breakit', id: 'twice', title: 'One block, two names', say: 'It should print chai and then done.' },
    { t: 'arrange', id: 'change', title: 'Out with the old', goal: 'p gets a new block, and nothing is lost. It prints 1 and 2.' },
    {
      t: 'make',
      id: 'join',
      title: 'Two words in one block',
      task: 'Write `join`: a new block with both texts, one behind the other. main frees it.',
      tests: [
        { input: 'chai wala\n', output: 'chaiwala\n' },
        { input: 'a b\n', output: 'ab\n' },
        { input: 'rain bow\n', output: 'rainbow\n' },
      ],
      hints: ['How many bytes? Both lengths, and one more for the end sign.', 'Copy the first word to the start with strcpy.', 'The second goes to `out + strlen(a)`.'],
      slips: [
        { id: 'over', out: ['wala\n', 'b\n', 'bow\n'], say: 'The second word lies on top of the first. Where should it start?' },
        { id: 'turned', out: ['walachai\n', 'ba\n', 'bowrain\n'], say: 'Both are there, in the wrong order.' },
      ],
    },
    { t: 'check', ids: ['dyn-bug-which', 'dyn-bug-leak', 'dyn-bug-string'] },
    {
      t: 'deeper',
      title: 'Why it is worse than a crash',
      blocks: [
        {
          t: 'md',
          md: `The list of free blocks lies in the free blocks themselves. If a program writes there, or gives a block back twice, two later requests may get the same place. Attackers use exactly that, and most serious holes in browsers begin with a use after free.

Microsoft and Google both report that about 70 in 100 of their serious security bugs are mistakes with memory.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Read more: Bryant and O\'Hallaron, *Computer Systems*, 9.11. Seacord, *Secure Coding in C and C++*, chapter 4. SEI CERT C, [MEM30-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM30-C.+Do+not+access+freed+memory) and [MEM31-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM31-C.+Free+dynamically+allocated+memory+when+no+longer+needed). [Memory safety](https://www.chromium.org/Home/chromium-security/memory-safety/) at Chromium.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Containers and smart pointers remove most of these. What stays: pointers and iterators into a vector that has grown since.\n\nRead more: Bryant and O\'Hallaron, *Computer Systems*, 9.11. Seacord, *Secure Coding in C and C++*, chapter 4. The [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines), section R. [Memory safety](https://www.chromium.org/Home/chromium-security/memory-safety/) at Chromium.' }] },
      ],
    },
  ],
}

const tools: Page = {
  id: 'tools',
  title: 'Tools that see it',
  summary: 'Let the computer count for you.',
  blocks: [
    { t: 'viz', algo: 'pl-dyn-leak' },
    { t: 'syntax', id: 'tools', title: 'What to type' },
    {
      t: 'lab',
      id: 'quiet',
      title: 'Lost, and nobody says so',
      ask: {
        q: 'This program loses 1000 blocks, and then it ends. What do you see?',
        options: ['a warning', 'nothing special', 'a crash'],
        miss: ['Neither the compiler nor the system looks for it.', '', 'There was enough memory for all of them.'],
        answer: 1,
        why: 'The system takes everything back at the end. In a server that runs for months, there is no end.',
      },
    },
    { t: 'project', id: 'asan', title: 'Read a report', say: 'main has a use after free. The first run says nothing. Find the three lines in the second.' },
    {
      t: 'breakit',
      id: 'back',
      title: 'Every block back',
      say: 'Short words are not printed. At the end it should say 0 left.',
    },
    {
      t: 'make',
      id: 'release',
      title: 'Take a table down',
      task: 'A table is one block of pointers, and one block for each row. Write `release`: give all of it back with `give`, which counts.',
      tests: [
        { input: '3\n', output: '4 taken, 4 back\n' },
        { input: '1\n', output: '2 taken, 2 back\n' },
        { input: '0\n', output: '1 taken, 1 back\n' },
      ],
      hints: ['The rows are `rows[0]` to `rows[n - 1]`.', 'Give back each row in a loop.', 'The table itself comes last: before that, you still need it to find the rows.'],
      slips: [
        { id: 'rows', out: ['4 taken, 3 back\n', '2 taken, 1 back\n', '1 taken, 0 back\n'], say: 'One block is still taken, even with no rows at all. Which one?' },
        { id: 'table', out: ['4 taken, 1 back\n', '2 taken, 1 back\n', '1 taken, 1 back\n'], say: 'The table is back, and its rows are lost. Who knew where they were?' },
      ],
    },
    { t: 'check', ids: ['dyn-tool-read', 'dyn-tool-seems', 'dyn-tool-match'] },
    {
      t: 'deeper',
      title: 'What each one costs',
      blocks: [
        {
          t: 'md',
          md: `**AddressSanitizer** is built into gcc and clang. The program runs about half as fast, and stops at the first bad access. **Valgrind** needs no new build, but runs 10 to 50 times slower. Use one of them with all your tests, every day, not only when something breaks.

They see only what happens in that run. A path that no test takes stays dark.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`gcc -fanalyzer` reads the code without running it, and finds some leaks and double frees.\n\nRead more: Seacord, *Effective C*, chapter 11. Bryant and O\'Hallaron, *Computer Systems*, 9.11. [AddressSanitizer](https://github.com/google/sanitizers/wiki/AddressSanitizer), and the [Valgrind quick start](https://valgrind.org/docs/manual/quick-start.html).' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`clang-tidy` reads the code without running it, and points at every `new` that has no owner.\n\nRead more: Gregg, *Systems Performance*, chapter 7. Bryant and O\'Hallaron, *Computer Systems*, 9.11. [AddressSanitizer](https://github.com/google/sanitizers/wiki/AddressSanitizer), and the [Valgrind quick start](https://valgrind.org/docs/manual/quick-start.html).' }] },
      ],
    },
  ],
}

export const pages: Page[] = [malloc, grow, objects, bugs, tools]
