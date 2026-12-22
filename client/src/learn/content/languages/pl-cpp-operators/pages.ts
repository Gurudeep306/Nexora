import type { Page } from '@/learn/types'

/* Operator overloading: the shared words. The C++ is in in/cpp.ts. */

const plus: Page = {
  id: 'plus',
  title: 'a + b is a call',
  summary: 'Your own types can use + just like int does.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ope-plus', caption: 'std::string has done this all along: "a" + "b".' },
    { t: 'syntax', id: 'plus', title: 'A function with an odd name' },
    {
      t: 'lab',
      id: 'steps',
      title: 'Two steps',
      ask: {
        q: 'What does a += b print, and then a + b?',
        options: ['4 6, then 4 6', '4 6, then 7 10', '1 2, then 4 6'],
        miss: ['+ gives a new object, and it adds b again.', '', '+= has changed a before it is printed.'],
        answer: 1,
        why: '+= changes a to 4 6. Then + adds b once more, to a new object.',
      },
    },
    { t: 'breakit', id: 'changes-left', title: 'Add two amounts', say: 'It should print 5 and 2: c is 5, and a is still 2.' },
    {
      t: 'make',
      id: 'fraction',
      title: 'Add two fractions',
      task: 'Read four numbers, `a b c d`. Write `operator+` for `Fraction`, and print a/b + c/d **in lowest terms**.',
      tests: [
        { input: '1 2 1 3\n', output: '5/6\n' },
        { input: '1 4 1 4\n', output: '1/2\n' },
        { input: '3 4 5 4\n', output: '2/1\n' },
      ],
      hints: ['a/b + c/d = (a · d + c · b) / (b · d)', 'Divide the top and the bottom by their greatest common divisor.', '`std::gcd` from the header `numeric` finds it.'],
      slips: [
        { id: 'not-reduced', out: ['5/6\n', '8/16\n', '32/16\n'], say: 'The value is right, but it can be written with smaller numbers. Divide both parts by what they share.' },
        { id: 'top-and-bottom', out: ['2/5\n', '1/4\n', '1/1\n'], say: 'You added the tops and the bottoms. A half and a third are more than a half; is yours?' },
      ],
    },
    { t: 'check', ids: ['ope-pl-call', 'ope-pl-which', 'ope-pl-sense'] },
    {
      t: 'deeper',
      title: 'Member or free function?',
      blocks: [
        {
          t: 'md',
          md: `Write \`+=\` as a member, because it changes the object. Write \`+\` as a free function that uses it:

\`\`\`cpp
Money operator+(Money a, const Money& b) {
    a += b;      // a is a copy already
    return a;
}
\`\`\`

A free function treats both sides alike. With a member, \`m + 5\` could work while \`5 + m\` does not.

You cannot invent new operators, and you cannot change which one binds tighter: \`*\` always goes before \`+\`.

Read more: C++ Core Guidelines [C.160 to C.168](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#SS-overload). Meyers, *Effective C++*, Item 24. [eel.is/c++draft/over.oper](https://eel.is/c++draft/over.oper).`,
        },
      ],
    },
  ],
}

const print: Page = {
  id: 'print',
  title: 'Print your own type',
  summary: 'Teach the stream what your object looks like.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ope-print', caption: 'The left side of << is always a stream. That is why it cannot be a member of Point.' },
    { t: 'syntax', id: 'print', title: 'Take the stream, hand it back' },
    {
      t: 'lab',
      id: 'to-text',
      title: 'Not only to the screen',
      ask: {
        q: 'The same operator writes into a string stream. What is printed?',
        options: ['The size 6', 'The size 0', 'It does not compile'],
        miss: ['', 'The stream was written to, just not the screen.', 'A string stream is a stream like cout.'],
        answer: 0,
        why: '(3, 4) has six characters. The operator writes to whatever stream it is given: screen, file or text.',
      },
    },
    { t: 'breakit', id: 'void', title: 'Print a point', say: 'It should print 3 4 and end the line.' },
    { t: 'arrange', id: 'operator', title: 'Write it yourself', goal: 'Print the two points: (1, 2) (3, 4).' },
    {
      t: 'make',
      id: 'opening',
      title: 'Opening hours',
      task: 'Read `h m h m`: when a shop opens and closes. Write `operator<<` for `Time`, so that the given line prints them like `9:05 - 17:30`.',
      tests: [
        { input: '9 5 17 30\n', output: '9:05 - 17:30\n' },
        { input: '0 0 23 59\n', output: '0:00 - 23:59\n' },
        { input: '10 10 12 9\n', output: '10:10 - 12:09\n' },
      ],
      hints: ['`std::ostream& operator<<(std::ostream& out, const Time& t)`', 'Print to `out`, and put a `0` before minutes below 10.', 'At the end: `return out;`'],
      slips: [
        { id: 'no-zero', out: ['9:5 - 17:30\n', '0:0 - 23:59\n', '10:10 - 12:9\n'], say: 'Five past nine is 9:05. Minutes below 10 need a zero.' },
        { id: 'own-newline', out: ['9:05\n - 17:30\n\n', '0:00\n - 23:59\n\n', '10:10\n - 12:09\n\n'], say: 'The line is broken in the middle. Leave the end of the line to the one who prints; your operator prints only the time.' },
      ],
    },
    { t: 'check', ids: ['ope-pr-return', 'ope-pr-friend', 'ope-pr-out'] },
  ],
}

const compare: Page = {
  id: 'compare',
  title: 'Compare: == and <=>',
  summary: 'Two short lines give you all six comparisons.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ope-three', caption: 'People call <=> the spaceship.' },
    { t: 'syntax', id: 'default', title: 'Let the compiler write it' },
    {
      t: 'lab',
      id: 'member-order',
      title: 'In which order?',
      ask: {
        q: 'Card has rank first, then suit. Which card is the largest?',
        options: ['9 of clubs', '9 of spades', '2 of spades'],
        miss: ['The ranks are equal, so the suits decide.', '', 'The rank counts first, and 2 is less than 9.'],
        answer: 1,
        why: 'The members are compared in the order of the class: first the rank, then the suit.',
      },
    },
    { t: 'breakit', id: 'no-equal', title: 'Are they the same?', say: 'It should print same.' },
    {
      t: 'make',
      id: 'newest',
      title: 'The newest version',
      task: 'Read versions such as `2.10.1` until the input ends. Give `Version` its comparisons, and print the **newest** one.',
      tests: [
        { input: '1.9.0\n1.10.0\n1.2.7\n', output: '1.10.0\n' },
        { input: '3.0.1\n3.0.0\n', output: '3.0.1\n' },
        { input: '0.0.1\n', output: '0.0.1\n' },
      ],
      hints: ['Three ints as members: major, minor, patch, in this order.', '`auto operator<=>(const Version&) const = default;`', 'Now `std::max` and `std::max_element` work with your type.'],
      slips: [
        { id: 'as-text', out: ['1.9.0\n', '3.0.1\n', '0.0.1\n'], say: 'Compared as text, 1.9 comes after 1.10. The parts have to be numbers.' },
        { id: 'oldest', out: ['1.2.7\n', '3.0.0\n', '0.0.1\n'], say: 'This is the oldest one. Look at which end you take.' },
      ],
    },
    { t: 'check', ids: ['ope-co-default', 'ope-co-needs', 'ope-co-equal'] },
    {
      t: 'deeper',
      title: 'Before C++20',
      blocks: [
        {
          t: 'md',
          md: `Older code writes \`operator<\` and \`operator==\` by hand, and often the other four as well. \`std::sort\`, \`std::set\` and \`std::map\` need only \`<\`.

The result of \`<=>\` is not a bool but an order, and you can compare it with 0: \`(a <=> b) < 0\` means a is less. For doubles there is a fourth answer, *unordered*, because NaN is neither less than, equal to nor greater than anything.

Read more: Josuttis, *C++20 – The Complete Guide*, chapter 1. [eel.is/c++draft/class.compare](https://eel.is/c++draft/class.compare). C++ Core Guidelines [C.161](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Ro-symmetric).`,
        },
      ],
    },
  ],
}

const index: Page = {
  id: 'index',
  title: '[ ] and ( )',
  summary: 'Make your object feel like a vector, or like a function.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-ope-grid', caption: 'Images, game boards and matrices are stored like this.' },
    { t: 'syntax', id: 'index', title: 'Hand back the cell, not its value' },
    {
      t: 'lab',
      id: 'adder',
      title: 'An object you can call',
      ask: {
        q: 'What is printed?',
        options: ['1 2 3', '1 3 6', '6 6 6'],
        miss: ['That is what came in. The object adds them up.', '', 'Each sum is stored as it was at that moment.'],
        answer: 1,
        why: 'The object keeps its sum between the calls. A function alone could not do that so simply.',
      },
    },
    { t: 'breakit', id: 'by-value', title: 'Write into the row', say: 'It should print 5.' },
    { t: 'arrange', id: 'grid', title: 'A small grid', goal: 'Write to row 1, column 0 of a grid with 3 columns. It prints 0 0 0 7 0 0.' },
    {
      t: 'make',
      id: 'from-the-end',
      title: 'Count from the end',
      task: 'Read `n` and n numbers, then places until the input ends. Write `operator[]` so that **negative places count from the end**: -1 is the last item. Print each item asked for.',
      tests: [
        { input: '4\n10 20 30 40\n0 -1 -4 2\n', output: '10\n40\n10\n30\n' },
        { input: '1\n5\n-1 0\n', output: '5\n5\n' },
        { input: '3\n7 8 9\n-2\n', output: '8\n' },
      ],
      hints: ['When `i` is negative, add the size to it.', 'With 4 items, -1 becomes 3. That is the last place.', '`if (i < 0) i += v.size();`'],
      slips: [
        { id: 'mirrored', out: ['10\n20\n10\n30\n', '5\n5\n', '9\n'], say: '-1 gave the second item. You only dropped the minus; the count should start at the end.' },
        { id: 'first-for-all', out: ['10\n10\n10\n30\n', '5\n5\n', '7\n'], say: 'Every negative place gives the first item. Each of them needs its own.' },
      ],
    },
    { t: 'check', ids: ['ope-in-ref', 'ope-in-pair', 'ope-in-call'] },
  ],
}

export const pages: Page[] = [plus, print, compare, index]
