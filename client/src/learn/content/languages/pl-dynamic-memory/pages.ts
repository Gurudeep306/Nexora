import type { Page } from '@/learn/types'

/* Dynamic memory, for C and C++ readers. The programs are in in/c.ts and in/cpp.ts. */

const malloc: Page = {
  id: 'malloc',
  title: 'A block for as long as you like',
  summary: 'Ask, fill, use, give back.',
  blocks: [
    {
      t: 'start',
      title: 'How many chairs?',
      scene: 'You plan a wedding. How many guests will come? You know only on the day. So you rent a hall of the right size, and give it back afterwards.',
      before: 'Without it, you fix the size when you write the program: `int a[1000]`.',
      trouble: { any: 'With ten numbers, 990 places are wasted. With 1001, the program breaks. And a local array is gone when its function ends.' },
      idea: { any: 'Ask for memory **while the program runs**, as much as you need. It is yours until you give it back.' },
      like: [
        ['question', 'How many guests?', '`n`, known only now'],
        ['key', 'The key of the hall', 'the address you get'],
        ['again', 'Giving back the key', { any: '`free(a)`', cpp: '`delete[] a`' }],
      ],
      terms: [
        ['Stack', 'Where local variables live. They go when the function ends.'],
        ['Heap', 'Memory you ask for, and give back yourself.'],
        ['Block', 'The piece you get.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-story-hall', caption: 'Then let only 2 guests come.' },
    {
      t: 'reason',
      steps: [
        ['What do I know when I write the program?', 'That there will be numbers. Not how many: that is known only when somebody types it in.'],
        ['Why not take an array that is surely large enough?', 'Nothing is surely large enough. And most of the time, nearly all of it would lie empty.'],
        ['When is the right moment to decide on the size?', 'While the program runs, as soon as n is known.'],
        ['Can a function make such an array and hand it on?', 'Not a local one. It goes when the function ends. The memory has to belong to nobody’s call.'],
        ['Then who decides when it goes?', 'I do. Nobody else can know when I have finished with it.'],
        ['What is that kind of memory called?', { any: 'The **heap**. `malloc` asks for a block and gives its address, `free` hands it back.', cpp: 'The **heap**. `new[]` asks for a block and gives its address, `delete[]` hands it back.' }],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-block' },
    { t: 'syntax', id: 'malloc', title: 'Asking and giving back' },
    {
      t: 'recipe',
      title: 'How to borrow memory, and why',
      steps: [
        [{ any: 'Ask: `malloc(n * sizeof *a)`.', cpp: 'Ask: `new int[n]`.' }, { any: 'malloc counts bytes, so multiply by the size of one item.', cpp: 'C++ knows the size of one item. You only say how many.' }],
        [{ any: 'Check for `NULL`.', cpp: 'No check for null.' }, { any: 'It means that there was no room.', cpp: 'If there is no room, new throws an error.' }],
        ['Fill it before you read it.', 'It holds whatever was there before.'],
        [{ any: 'Give it back with `free(a)`, once.', cpp: 'Give it back with `delete[] a`, once.' }, 'Nobody does it for you.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A smaller block, step by step',
      goal: 'Ask for 2 numbers. Watch who lives longer: the variable, or the block?',
      algo: 'pl-dyn-block',
      input: { n: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A photo',
          ask: 'A photo is 1200 wide and 800 high, with 3 bytes for each dot. How large is the block?',
          work: [
            '1200 × 800 = 960000 dots.',
            '960000 × 3 bytes.',
            'The next photo has another size, so it is worked out for each.',
          ],
          answer: '2880000 bytes, known only when the file is opened.',
        },
        {
          title: 'Bytes or items?',
          ask: 'You need room for 50 doubles of 8 bytes. What do you ask for?',
          work: [
            '50 × 8 is 400 bytes.',
            { any: 'malloc counts in bytes, so the size of one item belongs in the call.', cpp: 'new[] counts in items, and works out the bytes itself.' },
          ],
          answer: { any: '`malloc(50 * sizeof(double))`. With only 50, there is room for six of them.', cpp: '`new double[50]`. The 400 is not your business.' },
        },
        {
          title: 'Room for one',
          ask: 'Is it worth it for a single number?',
          algo: 'pl-dyn-block',
          input: { n: '1' },
          answer: 'The steps are the same for one. For a single int you would rather take a variable.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sizes from outside', 'How many lines has the file? How large is the picture?'],
        ['Results that outlive the function', 'A function makes a text, and the caller keeps it.'],
        ['Very large arrays', 'The stack is small, often 8 MB. The heap is not.'],
      ],
      avoid: [
        'A small, fixed size: a normal array is simpler and quicker.',
        { any: 'The number is known when you write it: `int a[12]`.', cpp: 'Everyday C++: `std::vector` does all of this for you.' },
      ],
    },
    { t: 'breakit', id: 'copy', title: 'A copy to play with', say: 'The copy becomes xsha. name should stay asha.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Writing `malloc(n)` for n ints.', cpp: 'Writing `delete a` for an array.' }, { any: 'Room for a quarter of them. The rest is written over other data.', cpp: 'Undefined: it may seem to work.' }, { any: '`n * sizeof *a`.', cpp: '`delete[]` belongs to `new …[n]`.' }],
        ['Reading the new block at once.', 'Old rubbish, or zeros by luck.', { any: 'Fill it, or use `calloc`.', cpp: 'Fill it, or write `new int[n]()`.' }],
      ],
      points: [
        'Ask, fill, use, give back.',
        { any: 'malloc wants bytes.', cpp: 'new wants a type and a number.' },
        'The block stays when the function ends.',
        'sizeof the pointer is not the size of the block.',
      ],
    },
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
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'malloc then hands back `NULL`. In a small device that really happens, so ask each time.\n\nWrite `n * sizeof *a`, not `n * sizeof(int)`: if a becomes a `double *` one day, the line is still right. `calloc(n, sizeof *a)` fills the block with zeros, and it notices when n times the size is too big a number.\n\nRead more: Kernighan and Ritchie, *The C Programming Language*, 7.8.5. King, *C Programming: A Modern Approach*, 17.1 to 17.4. [malloc](https://en.cppreference.com/w/c/memory/malloc) on cppreference.' }] },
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
    {
      t: 'start',
      title: 'Moving to a larger flat',
      scene: 'The family grows, and the flat is full. You can’t build on. You rent a larger one, carry everything over, and give back the old key.',
      before: 'You could ask for a very large block, to be safe.',
      trouble: 'Mostly it is wasted. And one day somebody comes with one item more.',
      idea: 'When the block is full, ask for one **twice as large**, move everything, and go on. That is seldom, so it is cheap.',
      like: [
        ['house', 'The flat and its size', '`cap`, the capacity'],
        ['people', 'How many live there', '`count`'],
        ['truck', 'Moving', { any: '`realloc`', cpp: 'a new block, a copy, `delete[]`' }],
      ],
      terms: [
        ['Capacity', 'How many items there is room for.'],
        ['Count', 'How many are in use.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-story-moving', caption: 'Watch the last column.' },
    {
      t: 'reason',
      steps: [
        ['What do I do when I don’t even know n while the program runs?', 'Begin with a small block, and see what comes.'],
        ['What if it is full?', 'A block can’t simply be made longer: something else may lie behind it. So I need another one.'],
        ['What does moving cost?', 'Every item has to be copied. With 1000 items, 1000 copies.'],
        ['One place more each time: is that good?', 'Then I move with every single item. The copies add up: 1 + 2 + 3 and so on.'],
        ['How do I move less often?', 'By taking more room than I need just now. If I take twice as much, the next move is far away.'],
        ['What is that called?', 'A **growing array**. C++ calls it `vector`, Java `ArrayList`, and a Python list grows in much the same way.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-grow' },
    { t: 'syntax', id: 'grow', title: 'Move into a larger one' },
    {
      t: 'recipe',
      title: 'How to add an item, and why',
      steps: [
        ['Is `count` the same as `cap`?', 'Only then is there no room.'],
        ['If so, get a block twice as large.', 'With one place more each time, everything would move each time.'],
        [{ any: 'Catch the answer in a second pointer.', cpp: 'Copy the items over, then delete the old block.' }, { any: 'If realloc fails, the old block is still there. Don’t lose its address.', cpp: 'The other way round, they would be gone.' }],
        ['Store the item at `a[count]`, then add 1 to count.', 'The first free place has the number count.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three items, step by step',
      goal: 'Put in only 3. How many moves are there, and how much room at the end?',
      algo: 'pl-dyn-grow',
      input: { n: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Full at eight',
          ask: 'The block has 8 places, and 8 are taken. Number 9 comes. What happens?',
          work: [
            'count is cap, so there is no room.',
            'A block for 16, and 8 copies.',
            'Then number 9 goes to place 8.',
          ],
          answer: '8 copies once. The next 7 numbers cost none.',
        },
        {
          title: 'When no memory is left',
          ask: { any: 'You write `a = realloc(a, more);`. What is lost if it gives NULL?', cpp: 'In which order: `delete[] a`, copy, `new int[more]`?' },
          work: [
            { any: 'When realloc fails, the old block stays as it was.', cpp: 'The copy needs both blocks at the same time.' },
            { any: 'But a holds NULL now, so its address is gone.', cpp: 'So the new one has to be there first, and the old one goes last.' },
          ],
          answer: { any: 'All of it. Put the answer into a second variable, and check it first.', cpp: 'New block, copy, then `delete[] a`, then `a` gets the new address.' },
        },
        {
          title: 'It never got full',
          ask: 'What does the animation copy for two numbers?',
          algo: 'pl-dyn-grow',
          input: { n: '2' },
          answer: 'Nothing. Room for two was there from the start.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists in other languages', 'Python’s list and Java’s ArrayList grow in this way.'],
        ['Reading to the end', 'A file with an unknown number of lines.'],
        ['Building a text', 'Piece by piece, in a block that grows.'],
      ],
      avoid: [
        'You know the number: ask for that size at once.',
        { any: 'Others hold addresses into the block: after a move, they dangle.', cpp: 'In everyday code: `std::vector` does exactly this.' },
      ],
    },
    { t: 'breakit', id: 'push', title: 'The block grows, and then?', say: 'Three numbers go in, and the block has grown to 4 places. It should print 3 of 4.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Writing `a = realloc(a, …)`.', cpp: 'Deleting the old block before the copy.' }, { any: 'If it fails, a is NULL and the old block is lost.', cpp: 'The numbers are read from memory that is gone.' }, { any: 'A second pointer first, then a.', cpp: 'New block, copy, delete, in this order.' }],
        ['Keeping `&a[0]` over a push.', 'After a move it leads to the old place.', 'Keep the number of the item.'],
      ],
      points: [
        'Two numbers: in use, and room.',
        'Doubling: seldom a move, about 2 copies an item at most.',
        'After growing, old addresses are worthless.',
      ],
    },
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
    {
      t: 'start',
      title: 'Who brings the book back?',
      scene: 'You borrow a book and show it to three friends. All may read it. But who takes it back? If nobody knows, it stays away, or two go.',
      before: 'Without a rule, each function decides for itself whether to give the block back.',
      trouble: 'One day nobody does, and memory runs out. Or two do, and the program crashes.',
      idea: 'Every block has **one owner** who gives it back. All others only look.',
      like: [
        ['book', 'The book', 'the block'],
        ['id', 'The one with the library card', 'the **owner**'],
        ['eye', 'Friends who read along', 'other pointers to it'],
      ],
      terms: [
        ['Owner', { any: 'The part of the program that must call free.', cpp: 'The part of the program that must call delete.' }],
        ['Borrow', 'To use an address without giving the memory back.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-story-book', caption: 'How many hold the book, and how many take it back?' },
    {
      t: 'reason',
      steps: [
        ['What has to happen to every block?', 'It has to be given back, exactly once.'],
        ['How many pointers can lead to one block?', 'As many as you like. Each call that gets the address has one.'],
        ['Can the computer tell which of them has to give it back?', 'No. All of them hold the same number, and nothing is written beside it.'],
        ['What if each of them does it?', 'Then it is given back twice. And if each waits for another, never.'],
        ['So what do I need?', 'A rule that everybody who reads the program knows: one is responsible, the others only look.'],
        ['What is that called?', '**Ownership**. The owner gives it back, all others borrow. Write in a comment who it is.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-own' },
    { t: 'syntax', id: 'objects', title: 'One struct on the heap' },
    {
      t: 'recipe',
      title: 'How to make and hand over a thing, and why',
      steps: [
        [{ any: 'Ask for room: `Point *p = malloc(sizeof *p);`', cpp: 'Make it: `Point* p = new Point{3, 4};`' }, { any: '`sizeof *p` is the size of one Point.', cpp: 'It gets its values at once.' }],
        [{ any: 'Fill all the fields.', cpp: 'Use it with `p->x`.' }, { any: 'They hold anything before.', cpp: 'p is an address.' }],
        ['Return the address, and say so in a comment.', 'The caller is the new owner, and must know it.'],
        [{ any: 'The owner calls `free(p)` at the end.', cpp: 'The owner calls `delete p` at the end.' }, 'Once, and after the last use.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another point, step by step',
      goal: 'Make the point 1, 2. Who has its address, and who gives it back?',
      algo: 'pl-dyn-own',
      input: { x: '1', y: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A greeting',
          ask: '`char *greeting(const char *name)` hands back a new block with a text. Who gives it back?',
          work: [
            'greeting is over, so it can’t.',
            'The caller is the only one who has the address.',
          ],
          answer: 'The caller. The comment above the function should say: “the caller gives it back”.',
        },
        {
          title: 'A song in two playlists',
          ask: 'Two playlists point to the same song. One playlist is deleted. Does the song go too?',
          work: [
            'The other playlist still leads to it.',
            'If the song goes, that one leads to nothing.',
          ],
          answer: 'No. Neither playlist owns it. Let one place own all the songs, and the playlists only point.',
        },
        {
          title: 'An empty point',
          ask: 'Does a Point with 0 and 0 have to be given back?',
          algo: 'pl-dyn-own',
          input: { x: '0', y: '0' },
          answer: 'Yes. What counts is that the block was asked for, not what is in it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Making things', 'A function reads an order, and hands it to you.'],
        [{ any: '`strdup`', cpp: 'Smart pointers' }, { any: 'It copies a text into a new block. You are the owner.', cpp: '`std::unique_ptr` writes the owner into the type.' }],
      ],
      avoid: [
        'A small struct: return it by value. There is nothing to give back.',
      ],
    },
    { t: 'breakit', id: 'make', title: 'Two Points', say: 'It should print 1 2.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Calling free on something you only borrowed.', cpp: 'Calling delete on something you only borrowed.' }, 'It is given back twice, or used after it is gone.', 'Only the owner does it.'],
        ['Losing the last address.', 'The block can never be given back: a leak.', 'Give it back, or hand it on, before p changes.'],
      ],
      points: [
        'One block, one owner.',
        'Whoever returns a new block says so.',
        '`*b = *a` copies the thing, `b = a` only the address.',
        'No owner: a leak. Two owners: a crash.',
      ],
    },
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
    { t: 'check', ids: ['dyn-obj-back', 'dyn-obj-who', 'dyn-obj-star'] },
    {
      t: 'deeper',
      title: 'Say who owns it',
      blocks: [
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'C has only words for this. Good libraries use them: "The caller must free the result", or names in pairs, `file_open` and `file_close`. `strdup` hands you a block to free. `getenv` does not. Nothing in the types tells you, so read the manual.\n\n[Object style in C](/learn/languages/pl-c-objects) builds such pairs.\n\nRead more: King, 19.1 to 19.4. Seacord, *Effective C*, chapter 6. SEI CERT C, [MEM00-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM00-C.+Allocate+and+free+memory+in+the+same+module%2C+at+the+same+level+of+abstraction).' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`new Point` also runs the constructor, and `delete` the destructor. That is why malloc and free are wrong for C++ objects.\n\nC++ can put the owner into the type: `std::unique_ptr<Point>` owns it and deletes it, and a plain `Point*` only looks. [RAII and smart pointers](/learn/languages/pl-cpp-raii) goes on from here.\n\nRead more: Meyers, *Effective C++*, items 13 to 16. Stroustrup, *A Tour of C++*, 15.2. The [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines), R.3 and R.11.' }] },
      ],
    },
  ],
}

const bugs: Page = {
  id: 'bugs',
  title: 'What can go wrong',
  summary: 'Too late, twice, too short, or never.',
  blocks: [
    {
      t: 'start',
      title: 'The old key still fits',
      scene: 'You have moved out, but kept a key. It still fits. One evening you walk in and sit down, and another family is at the table.',
      before: { any: 'You could try your program, and call it right when it works.' },
      trouble: 'With memory, a wrong program often works for months, and then fails somewhere else.',
      idea: 'After you give memory back, the address still **looks** right. Soon someone else’s data lives there.',
      like: [
        ['key', 'The old key', '`p` after it was given back'],
        ['people', 'The new family', 'another block, at the same place'],
        ['cross', 'Throwing the key away', { any: '`p = NULL`', cpp: '`p = nullptr`' }],
      ],
      terms: [
        ['Use after free', 'Reading or writing a block that was given back.'],
        ['Double free', 'Giving it back twice.'],
        ['Leak', 'Never giving it back.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-story-key', caption: 'Then come back on day 1. Is that better, or worse?' },
    {
      t: 'reason',
      steps: [
        ['What does giving back really do?', 'The block is marked as free. The address in my pointer stays, and so do the bytes, for now.'],
        ['So what do I see if I look again?', 'Perhaps the old value. It looks as if all were well.'],
        ['When does it go wrong?', 'When the place is given to somebody else. That may be in the next line, or next week.'],
        ['Why is the fault so hard to find?', 'Because it shows somewhere else: another part of the program finds its number changed.'],
        ['What can I do about it?', 'Not hold on to old addresses. After giving back, put null into the pointer.'],
        ['What are the names of these faults?', '**Use after free**, **double free**, **overflow** and **leak**: too late, twice, too short, never.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-dangle' },
    { t: 'syntax', id: 'bugs', title: 'Four mistakes, four habits' },
    {
      t: 'recipe',
      title: 'Four questions for each block, and why',
      steps: [
        ['Is it large enough?', 'For a text: letters plus one, for the end mark.'],
        ['Is it still there?', 'After it was given back, nobody may use any address into it.'],
        ['Is it given back exactly once?', 'Twice destroys the list of free blocks.'],
        ['Is it given back on **every** way out?', 'An early `return` easily jumps over it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'The first block holds 8. What does the old address show later?',
      algo: 'pl-dyn-dangle',
      input: { v: '8' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One place too few',
          ask: { any: 'You ask for `malloc(strlen(s))` and copy `chai` into it. What goes wrong?', cpp: 'You ask for `new char[strlen(s)]` and copy `chai` into it. What goes wrong?' },
          work: [
            'strlen says 4.',
            'With the end mark, five characters are copied.',
            'The fifth lands behind the block.',
          ],
          answer: 'An overflow of one byte. Ask for `strlen(s) + 1`.',
        },
        {
          title: 'A slow leak',
          ask: 'A server loses 200 bytes for each request, and gets 100 requests a second. How much is that in a day?',
          work: [
            '200 × 100 is 20000 bytes a second.',
            'A day has 86400 seconds.',
            '20000 × 86400 = 1728000000.',
          ],
          answer: 'About 1.7 gigabytes a day. In a short test, nobody would have noticed.',
        },
        {
          title: 'A different number',
          ask: 'Does it depend on the value whether the fault shows?',
          algo: 'pl-dyn-dangle',
          input: { v: '1' },
          answer: 'No, it depends on whether somebody has got the place meanwhile.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading other people’s code', 'Go to each block with the four questions.'],
        ['A program that grows and grows', 'Look for ways out that skip the last line.'],
        ['Security', 'About 70 of 100 serious holes in Chromium are memory mistakes. Half of those are use after free.'],
      ],
      avoid: [
        { any: 'Don’t hunt by eye alone: the tools on the next page see more.', cpp: 'Don’t manage it by hand if a container can: `std::vector`, `std::string`.' },
      ],
    },
    { t: 'breakit', id: 'twice', title: 'One block, two names', say: 'It should print chai and then done.' },
    {
      t: 'recap',
      mistakes: [
        ['“It works, so it is right.”', 'Memory that was given back may keep its old values for a while, or lose them at once.', 'Ask the four questions, and let a tool check.'],
        ['Setting p to null, but not the other pointers.', 'The others still lead to the old place.', 'Know all who hold the address.'],
      ],
      points: [
        'Too short, too late, twice, never.',
        'An old address can’t be told from a good one.',
        'The damage often shows somewhere else.',
        'Null after giving back, one owner, one way out.',
      ],
    },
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
    {
      t: 'start',
      title: 'Count the chairs',
      scene: 'Before the party you lend out 40 chairs. Afterwards you count 38. Nobody saw it happen. But you know that two are missing, and you ask who had them.',
      before: 'You could read the code and count what is taken and given back.',
      trouble: 'In a hundred lines you may find it. In ten thousand, with many ways through, you won’t.',
      idea: 'Let a tool note **every block that is taken and given back**. At the end it tells what is missing, and who took it.',
      like: [
        ['list', 'The list of who took chairs', 'the tool’s notes'],
        ['checked', 'Counting afterwards', 'the report at the end'],
        ['person', '“These two were yours”', 'file and line'],
      ],
      terms: [
        ['Sanitizer', 'Checks that the compiler builds into your program.'],
        ['Debug information', 'With `-g`, a report can name your lines.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-story-chairs', caption: 'Then let nobody forget.' },
    {
      t: 'reason',
      steps: [
        ['Can I see a fault of this kind when I run the program?', 'Often not. The output is right, and a leak never shows at all.'],
        ['Can I find it by reading?', 'In a small program. In a large one, the place where it is taken and the place where it is given back are far apart.'],
        ['What would I have to know?', 'For every block: who took it, and whether it came back.'],
        ['Who could write that down without getting tired?', 'The program itself, if every taking and giving goes through a list.'],
        ['Do I have to write that list?', 'No. The compiler has one ready: I switch it on with a flag, and run my program as always.'],
        ['What is it called?', '**AddressSanitizer**, with `-g -fsanitize=address`. It names the fault, and the lines in your program.'],
      ],
    },
    { t: 'viz', algo: 'pl-dyn-leak' },
    { t: 'syntax', id: 'tools', title: 'What to type' },
    {
      t: 'recipe',
      title: 'How to use them, and why',
      steps: [
        ['Compile with `-Wall -Wextra`.', 'The cheapest check: it does not even need a run.'],
        ['Compile with `-g -fsanitize=address`, and run your tests.', 'It stops at the first bad access. On Windows do it in WSL: MinGW and valgrind can’t do it there.'],
        ['Read the report from the top.', 'First what happened, then where, then where the block came from.'],
        ['Repair the first fault, and run again.', 'The others are often only its results.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'When the first one is kept',
      goal: { any: 'The same program, with `true` instead of `false`. What is still there at the end?' },
      algo: 'pl-dyn-leak',
      input: { first: 'true' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Reading a report',
          ask: 'It says: 40 bytes leaked, in 1 object, allocated in main, line 7. What do you know?',
          work: [
            '40 bytes may be ten ints of 4 bytes.',
            'Line 7 is where the block was **taken**.',
            'Where it was lost, the report does not say.',
          ],
          answer: 'Go to line 7, and follow that address until nobody gives it back.',
        },
        {
          title: 'Half a table',
          ask: 'A table: one block of 3 pointers, and 3 rows of 16 bytes. Only the pointers are given back. What is lost?',
          work: [
            'With it went the only addresses of the rows.',
            'Three rows of 16 bytes are left.',
          ],
          answer: '48 bytes in 3 blocks. The rows go first, and the pointers last.',
        },
        {
          title: 'No report at all',
          ask: 'You run the program once, and the tool says nothing. Is it free of faults?',
          work: [
            'It sees only what really happened in this run.',
            'A fault in a branch that was not taken stays hidden.',
          ],
          answer: 'Not for sure. Run your tests with it: empty input, one item, many items, wrong input.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every test run', 'A leak of today is found today, not in a year.'],
        ['Large programs', 'Google wrote AddressSanitizer, and Chromium is tested with it.'],
        ['Learning', 'It explains crashes that say only “Segmentation fault”.'],
      ],
      avoid: [
        'The finished program for others: it would be about half as fast, and need more memory.',
      ],
    },
    { t: 'project', id: 'asan', title: 'Read a report', say: 'main has a use after free. The first run says nothing. Find the three lines in the second.' },
    {
      t: 'breakit',
      id: 'back',
      title: 'Every block back',
      say: 'Short words are not printed. At the end it should say 0 left.',
    },
    {
      t: 'recap',
      mistakes: [
        ['Testing only the way that works.', 'The leak sits in the way that fails.', 'Test wrong input as well.'],
        ['Reading only the last line of a report.', 'You see the crash, not its cause.', 'Start at the top: the first line in your own file.'],
      ],
      points: [
        'Warnings, then a sanitizer, then valgrind.',
        'They see only what the run does.',
        { any: 'As many frees as mallocs.', cpp: 'As many deletes as news.' },
        'Leave them on in all your tests.',
      ],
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
