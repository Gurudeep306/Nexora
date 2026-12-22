import type { Page } from '@/learn/types'

/* Construct, copy, move, destroy: the shared words. The C++ is in in/cpp.ts. */

const life: Page = {
  id: 'life',
  title: 'Born in order, gone in reverse',
  summary: 'The destructor runs by itself, at a place you can point to.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-lif-life', caption: 'This is why C++ needs no garbage collector and no "finally".' },
    { t: 'syntax', id: 'destructor', title: 'The one with the wave' },
    {
      t: 'lab',
      id: 'order',
      title: 'In which order?',
      ask: {
        q: 'What does the last line of the output say?',
        options: ['bye a', 'bye b', 'work'],
        miss: ['', 'They go in reverse: b came last, so it goes first.', 'work comes before the end of the block, and both go after it.'],
        answer: 0,
        why: 'b was made after a, so b goes first and a last.',
      },
    },
    { t: 'breakit', id: 'no-name', title: 'Lock the door', say: 'It should print lock, work, unlock.' },
    { t: 'arrange', id: 'blocks', title: 'On and off', goal: 'Print: door open, light on, read, light off, walk, door closed.' },
    {
      t: 'make',
      id: 'tags',
      title: 'Tags that close themselves',
      task: 'Read words. Write `Tag`: its constructor prints `<word>`, its destructor `</word>`, each on its own line. `nest` puts each tag inside the one before.',
      tests: [
        { input: 'html body p\n', output: '<html>\n<body>\n<p>\n</p>\n</body>\n</html>\n' },
        { input: 'b\n', output: '<b>\n</b>\n' },
        { input: 'ul li\n', output: '<ul>\n<li>\n</li>\n</ul>\n' },
      ],
      hints: ['Tag keeps the word as a member, because the destructor needs it.', 'In `nest`, make the tag first and then call `nest` for the next word.', 'The tag needs a name, or it is gone at once: `Tag t(words[i]);`'],
      slips: [
        { id: 'closed-early', out: ['<html>\n</html>\n<body>\n</body>\n<p>\n</p>\n', '<b>\n</b>\n', '<ul>\n</ul>\n<li>\n</li>\n'], say: 'Each tag closes before the next one opens. Does your tag have a name? Without one, it lives for one line only.' },
        { id: 'no-slash', out: ['<html>\n<body>\n<p>\n<p>\n<body>\n<html>\n', '<b>\n<b>\n', '<ul>\n<li>\n<li>\n<ul>\n'], say: 'The tags close at the right time. Only the slash is missing in the destructor.' },
      ],
    },
    { t: 'check', ids: ['lif-li-when', 'lif-li-members', 'lif-li-heap'] },
    {
      t: 'deeper',
      title: 'The exact order',
      blocks: [
        {
          t: 'md',
          md: `Making an object: first its members, in the order of the class, then the body of the constructor. Destroying it is the mirror image: first the body of the destructor, then the members in reverse.

This also happens when a function returns early or an exception flies out. The chapter "Memory that frees itself" builds on that.

Read more: Stroustrup, *A Tour of C++*, chapter 6. C++ Core Guidelines [C.30](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor). [eel.is/c++draft/class.dtor](https://eel.is/c++draft/class.dtor).`,
        },
      ],
    },
  ],
}

const copy: Page = {
  id: 'copy',
  title: 'Copying',
  summary: 'In C++, = makes a second object. Nothing is shared.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-lif-copy', caption: 'A list in Python or Java behaves differently: there, both names share one list.' },
    { t: 'syntax', id: 'copy', title: 'Two ways to copy' },
    {
      t: 'lab',
      id: 'two-strings',
      title: 'Change the copy',
      ask: {
        q: 'What is printed?',
        options: ['tea! tea!', 'tea tea!', 'tea! tea'],
        miss: ['That would be so if b were a reference to a.', '', 'The change was made to b, not to a.'],
        answer: 1,
        why: 'b is its own string. The change to b leaves a as it was.',
      },
    },
    { t: 'breakit', id: 'deleted', title: 'One connection', say: 'It should print open.' },
    {
      t: 'make',
      id: 'undo',
      title: 'Save and back',
      task: 'Read words. `save` keeps a copy of the list so far. `back` returns to the **last copy** and uses it up; with none left, it does nothing. All other words join the list. Print it at the end.',
      tests: [
        { input: 'a b save c back d\n', output: 'a b d\n' },
        { input: 'x save y save z back back\n', output: 'x\n' },
        { input: 'a back b\n', output: 'a b\n' },
      ],
      hints: ['The list is a vector of strings. The copies are a vector of such lists.', '`saved.push_back(list);` copies the whole list.', 'For `back`: if `saved` is not empty, `list = saved.back();` and then `saved.pop_back();`'],
      slips: [
        { id: 'one-copy', out: ['a b d \n', 'x y \n', 'a b \n'], say: 'The second `back` changed nothing. After you have gone back, that copy is used up; the next one is older.' },
        { id: 'clears', out: ['d \n', '\n', 'b \n'], say: '`back` empties the list. It should bring back what was there at the last `save`.' },
      ],
    },
    { t: 'check', ids: ['lif-co-which', 'lif-co-count', 'lif-co-loop'] },
  ],
}

const move: Page = {
  id: 'move',
  title: 'Moving',
  summary: 'When the old one is no longer needed, take what it has.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-lif-move', caption: 'The copy grew with the number of items. The move does not.' },
    { t: 'syntax', id: 'move', title: 'Permission to take' },
    {
      t: 'lab',
      id: 'which-one',
      title: 'Copy or move?',
      ask: {
        q: 'Three objects are made after the first. How are they made?',
        options: ['copy, move, move', 'copy, copy, copy', 'move, move, move'],
        miss: ['', 'std::move was written twice, and it allows taking.', 'The first one is made from a plain name, and a stays whole.'],
        answer: 0,
        why: 'a gave no permission, so it is copied. b and c may be taken from, and they are.',
      },
    },
    { t: 'breakit', id: 'moved-from', title: 'Count them again', say: 'It should print 3 and 3.' },
    { t: 'arrange', id: 'swap', title: 'Swap without copying', goal: 'Exchange two strings with three moves. It prints right left.' },
    {
      t: 'make',
      id: 'bag',
      title: 'Not one copy',
      task: 'Read words. Put each one into `bag` **without copying it**, and print it from there. The given code counts copies.',
      tests: [
        { input: 'pen cup key\n', output: 'pen\ncup\nkey\ncopies: 0\n' },
        { input: 'book\n', output: 'book\ncopies: 0\n' },
      ],
      hints: ['`bag.push_back(item)` copies, because item could still be needed.', 'Say that it is not needed any more: `std::move(item)`.', 'After the move, the word is in `bag.back()`, not in `item`.'],
      slips: [
        { id: 'copied', out: ['pen\ncup\nkey\ncopies: 3\n', 'book\ncopies: 1\n'], say: 'The words are right, but each one was copied. Tell push_back that it may take the item.' },
        { id: 'empty-lines', out: ['\n\n\ncopies: 0\n', '\ncopies: 0\n'], say: 'The lines are empty. You printed the item after its contents had moved out. Where is the word now?' },
      ],
    },
    { t: 'check', ids: ['lif-mo-does', 'lif-mo-state', 'lif-mo-const'] },
    {
      t: 'deeper',
      title: 'What && means',
      blocks: [
        {
          t: 'md',
          md: `\`std::move\` is only a cast. It turns a into something of type \`T&&\`, "you may take from this". The work is done by the **move constructor**, \`T(T&& other)\`, which takes the pointer and leaves the other one empty.

Mark your move operations \`noexcept\`. A vector that grows moves its items only if moving cannot fail; otherwise it copies them.

After a move, a standard object is **valid, but you do not know its value**. A moved-from vector is empty when it was moved into a new one; in general, assign something new before you read it.

Read more: Meyers, *Effective Modern C++*, Items 23 and 14. C++ Core Guidelines [C.66](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-move-noexcept).`,
        },
      ],
    },
  ],
}

const pass: Page = {
  id: 'pass',
  title: 'Into a function and out again',
  summary: 'When a copy is made, and when not.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-lif-pass', caption: 'Returning a local vector is cheap. Do not be afraid to do it.' },
    { t: 'syntax', id: 'params', title: 'Which one do I write?' },
    {
      t: 'lab',
      id: 'count-copies',
      title: 'Count the copies',
      ask: {
        q: 'Three calls. How many copies does each of them make?',
        options: ['1 1 1', '1 0 0', '1 0 1'],
        miss: ['With `const &`, nothing is copied.', '', 'The local is handed over, not copied.'],
        answer: 1,
        why: 'Only the parameter without & is a new object. The returned one is built right where it is needed.',
      },
    },
    { t: 'breakit', id: 'lost', title: 'One more in the cart', say: 'It should print 3.' },
    {
      t: 'make',
      id: 'no-negatives',
      title: 'Clean and count',
      task: 'The program has read numbers. Write `fix`: it sets every **negative** number in the vector to 0 and returns how many it changed.',
      tests: [
        { input: '4 -2 0 -9\n', output: '4 0 0 0\nchanged: 2\n' },
        { input: '1 0\n', output: '1 0\nchanged: 0\n' },
        { input: '-1\n', output: '0\nchanged: 1\n' },
      ],
      hints: ['fix has to work on the vector of main, not on a copy.', 'Two & are needed: one at the parameter, one in the loop.', '`int fix(std::vector<int>& v)` and `for (int& x : v)`'],
      slips: [
        { id: 'on-a-copy', out: ['4 -2 0 -9 \nchanged: 2\n', '1 0 \nchanged: 0\n', '-1 \nchanged: 1\n'], say: 'The count is right, but the numbers in main are the old ones. Something worked on a copy.' },
        { id: 'zeros-too', out: ['4 0 0 0 \nchanged: 3\n', '1 0 \nchanged: 1\n', '0 \nchanged: 1\n'], say: 'Too many are counted. A 0 is not negative, and nothing changes there.' },
      ],
    },
    { t: 'check', ids: ['lif-pa-choose', 'lif-pa-return', 'lif-pa-local'] },
    {
      t: 'deeper',
      title: 'Why return needs no std::move',
      blocks: [
        {
          t: 'md',
          md: `\`return r;\` for a local r usually builds r right in the place of the caller, so there is not even a move. This is called **copy elision**; for unnamed results, C++17 guarantees it. If it is not possible, r is moved by itself.

\`return std::move(r);\` gets in the way of that and can only make it slower.

Read more: Meyers, *Effective Modern C++*, Item 25. C++ Core Guidelines [F.16](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-in) for parameters and [F.48](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-return-move-local) for return. [eel.is/c++draft/class.copy.elision](https://eel.is/c++draft/class.copy.elision).`,
        },
      ],
    },
  ],
}

const rules: Page = {
  id: 'rules',
  title: 'Write all of them, or none',
  summary: 'The rule of five, and why the rule of zero is better.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-lif-owner', caption: 'The compiler copies member by member. For a pointer, that is not enough.' },
    { t: 'syntax', id: 'five', title: 'The five that belong together' },
    {
      t: 'lab',
      id: 'zero',
      title: 'None at all',
      ask: {
        q: 'Playlist has a vector and none of the five. The copy gets one more song. What is printed?',
        options: ['3 3', '2 3', 'It stops with an error'],
        miss: ['The song went into the copy. The first one has a vector of its own.', '', 'That is for a plain pointer. A vector copies itself properly.'],
        answer: 1,
        why: 'The compiler copies the vector, and the vector knows how to copy itself. Nothing had to be written.',
      },
    },
    { t: 'breakit', id: 'double-free', title: 'Copy the buffer', say: 'It should print 1 and end quietly.' },
    {
      t: 'make',
      id: 'deep',
      title: 'A copy of its own',
      task: '`Box` keeps its int behind a pointer. Write its **copy constructor and destructor**, so that the copy has its own int. The input is a value for a, then a new one for b.',
      tests: [
        { input: '5 9\n', output: 'b starts with 5\n5 9\n' },
        { input: '-1 0\n', output: 'b starts with -1\n-1 0\n' },
        { input: '7 7\n', output: 'b starts with 7\n7 7\n' },
      ],
      hints: ['The copy needs a new int of its own, with the value of the other one.', '`Box(const Box& other) : p(new int(*other.p)) {}`', 'The destructor gives it back: `~Box() { delete p; }`'],
      slips: [
        { id: 'same-int', out: ['b starts with 5\n9 9\n', 'b starts with -1\n0 0\n', 'b starts with 7\n7 7\n'], say: 'Changing b changed a as well. Both still point to the same int.' },
        { id: 'value-lost', out: ['b starts with 0\n5 9\n', 'b starts with 0\n-1 0\n', 'b starts with 0\n7 7\n'], say: 'b has its own int, but it does not start with the value of a.' },
      ],
    },
    { t: 'check', ids: ['lif-ru-which', 'lif-ru-zero', 'lif-ru-default'] },
    {
      t: 'deeper',
      title: 'When do I need the five?',
      blocks: [
        {
          t: 'md',
          md: `Almost never. Only a class that manages one thing by hand, such as a file or a block from \`new\`, needs a destructor, and then the other four as well: copy constructor, copy assignment, move constructor, move assignment.

Everything else is built from such classes: \`std::vector\`, \`std::string\`, \`std::unique_ptr\`. The compiler then writes all five correctly. That is the **rule of zero**.

Read more: C++ Core Guidelines [C.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero) and [C.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-five). Meyers, *Effective Modern C++*, Item 17.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [life, copy, move, pass, rules]
